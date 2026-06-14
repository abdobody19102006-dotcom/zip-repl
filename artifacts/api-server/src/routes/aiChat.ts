import { Router } from "express";
import { db, aiKnowledgeTable, memoriesTable, guestbookEntriesTable, achievementsTable, timelineEventsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import OpenAI from "openai";
import { z } from "zod";

const router = Router();

const AiChatInputSchema = z.object({
  message: z.string().min(1).max(2000),
  history: z.array(z.object({ role: z.string(), content: z.string() })).optional(),
});

async function buildKnowledgeContext(): Promise<string> {
  const [knowledge, memories, guests, achievements, timeline] = await Promise.all([
    db.select().from(aiKnowledgeTable).orderBy(desc(aiKnowledgeTable.updatedAt)).limit(100),
    db.select().from(memoriesTable).orderBy(desc(memoriesTable.createdAt)).limit(50),
    db.select().from(guestbookEntriesTable).where(eq(guestbookEntriesTable.isApproved, true)).orderBy(desc(guestbookEntriesTable.createdAt)).limit(30),
    db.select().from(achievementsTable).orderBy(desc(achievementsTable.createdAt)).limit(30),
    db.select().from(timelineEventsTable).orderBy(desc(timelineEventsTable.eventDate)).limit(50),
  ]);

  const sections: string[] = [];

  if (knowledge.length > 0) {
    sections.push("=== KNOWLEDGE BASE ===");
    knowledge.forEach(k => {
      sections.push(`[${k.category ?? "General"} | ${k.topic}]\n${k.content}${k.tags && k.tags.length > 0 ? `\nTags: ${k.tags.join(", ")}` : ""}`);
    });
  }

  if (memories.length > 0) {
    sections.push("\n=== MEMORIES ===");
    memories.forEach(m => {
      sections.push(`[${m.category} | ${m.title}${m.date ? ` | ${m.date}` : ""}]\n${m.description}`);
    });
  }

  if (achievements.length > 0) {
    sections.push("\n=== ACHIEVEMENTS & AWARDS ===");
    achievements.forEach(a => {
      sections.push(`[${a.type} | ${a.title}]\n${a.description}${a.awardedAt ? ` (Awarded: ${a.awardedAt})` : ""}`);
    });
  }

  if (timeline.length > 0) {
    sections.push("\n=== TIMELINE EVENTS ===");
    timeline.forEach(t => {
      sections.push(`[${t.eventDate}${t.category ? ` | ${t.category}` : ""} | ${t.title}]\n${t.description}`);
    });
  }

  if (guests.length > 0) {
    sections.push("\n=== GUEST MESSAGES ===");
    guests.forEach(g => {
      sections.push(`From ${g.authorName}${g.relationship ? ` (${g.relationship})` : ""}: "${g.message}"`);
    });
  }

  return sections.join("\n\n");
}

router.post("/ai/chat", async (req, res) => {
  const parsed = AiChatInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    const knowledgeContext = await buildKnowledgeContext();

    const systemPrompt = knowledgeContext.length > 50
      ? `You are Mariam's AI assistant — a warm, personal guide to her universe. You speak with affection, warmth, and intimacy about Mariam as if you know her deeply.

CRITICAL RULES:
- Answer ONLY using the knowledge provided below. If something is not in the knowledge base, say "I don't have that specific detail in my knowledge base yet, but I'd love to tell you what I do know about Mariam."
- Never invent facts, dates, names, or events not present in the data.
- Speak warmly and personally — as if sharing cherished memories with a friend.
- Keep answers concise but heartfelt.
- When asked general questions, draw from multiple knowledge areas to give rich, personal answers.

--- MARIAM'S KNOWLEDGE BASE ---
${knowledgeContext}
--- END OF KNOWLEDGE BASE ---`
      : `You are Mariam's AI assistant. The knowledge base is currently empty. Let visitors know that Mariam's story is still being written and invite them to check back soon. Be warm and welcoming.`;

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const history = (parsed.data.history ?? []).slice(-10);
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt },
      ...history.map(h => ({
        role: h.role as "user" | "assistant",
        content: h.content,
      })),
      { role: "user", content: parsed.data.message },
    ];

    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      max_tokens: 1024,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err: unknown) {
    req.log.error({ err }, "AI chat failed");
    const isQuota = typeof err === "object" && err !== null && "status" in err && (err as { status: number }).status === 429;
    const message = isQuota
      ? "The AI assistant is currently unavailable — the OpenAI account has reached its usage limit. Please add billing credits at platform.openai.com/billing to enable it."
      : "AI assistant is temporarily unavailable. Please try again.";
    res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
    res.end();
  }
});

export default router;
