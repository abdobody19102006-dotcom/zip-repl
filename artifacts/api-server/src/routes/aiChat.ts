import { Router } from "express";
import { db, aiKnowledgeTable, memoriesTable, guestbookEntriesTable, achievementsTable, timelineEventsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { z } from "zod/v4";

const router = Router();

const AiChatInputSchema = z.object({
  message: z.string().min(1).max(2000),
  history: z.array(z.object({ role: z.string(), content: z.string() })).optional(),
});

async function buildKnowledgeContext(): Promise<KnowledgeContext> {
  const [knowledge, memories, guests, achievements, timeline] = await Promise.all([
    db.select().from(aiKnowledgeTable).orderBy(desc(aiKnowledgeTable.updatedAt)).limit(100),
    db.select().from(memoriesTable).orderBy(desc(memoriesTable.createdAt)).limit(50),
    db.select().from(guestbookEntriesTable).where(eq(guestbookEntriesTable.isApproved, true)).orderBy(desc(guestbookEntriesTable.createdAt)).limit(30),
    db.select().from(achievementsTable).orderBy(desc(achievementsTable.createdAt)).limit(30),
    db.select().from(timelineEventsTable).orderBy(desc(timelineEventsTable.eventDate)).limit(50),
  ]);
  return { knowledge, memories, guests, achievements, timeline };
}

interface KnowledgeContext {
  knowledge: Array<{ topic: string; content: string; category: string | null; tags: string[] | null }>;
  memories: Array<{ title: string; description: string; category: string; date: string | null; isFavorite: boolean }>;
  achievements: Array<{ title: string; description: string; type: string; awardedAt: string | null }>;
  timeline: Array<{ title: string; description: string; eventDate: string; category: string | null }>;
  guests: Array<{ authorName: string; relationship: string | null; message: string }>;
}

function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function scoreText(text: string, keywords: string[]): number {
  const n = norm(text);
  return keywords.reduce((acc, kw) => acc + (n.includes(kw) ? 1 : 0), 0);
}

function buildResponse(question: string, ctx: KnowledgeContext): string {
  const q = norm(question);
  const words = q.split(" ").filter(w => w.length > 2);
  const isEmpty = ctx.knowledge.length === 0 && ctx.memories.length === 0 &&
    ctx.achievements.length === 0 && ctx.timeline.length === 0;

  if (isEmpty) {
    return "Mariam's universe is still being assembled. The admin hasn't added any knowledge or memories yet. Check back soon — every great story starts somewhere.";
  }

  if (/^(hi|hello|hey|greetings|salaam|salam)/.test(q)) {
    return "Hello! I'm the guide to Mariam's universe. You can ask me about her memories, achievements, timeline, or anything about her story. What would you like to know?";
  }
  if (/thank/.test(q)) {
    return "You're very welcome. Is there anything else you'd like to know about Mariam?";
  }
  if (/who are you|what are you|your name/.test(q)) {
    return "I'm the AI guide of The Mariam Universe — a space dedicated to celebrating Mariam's life and memories. Ask me anything about her and I'll share what I know.";
  }

  if (/achiev|award|win|won|prize|trophy|honor|recogni/.test(q)) {
    if (ctx.achievements.length === 0) return "No achievements have been added yet, but I'm sure there are many wonderful accomplishments to be shared soon.";
    const top = [...ctx.achievements].sort((a, b) => scoreText(b.title + " " + b.description, words) - scoreText(a.title + " " + a.description, words)).slice(0, 3);
    let out = `Mariam has ${ctx.achievements.length} recorded achievement${ctx.achievements.length > 1 ? "s" : ""}:\n\n`;
    top.forEach(a => { out += `**${a.title}** (${a.type})${a.awardedAt ? " — " + new Date(a.awardedAt).toLocaleDateString("en-US", { year: "numeric", month: "long" }) : ""}\n${a.description}\n\n`; });
    if (ctx.achievements.length > 3) out += `...and ${ctx.achievements.length - 3} more in the Achievements section.`;
    return out.trim();
  }

  if (/memor|story|stories|remember|moment|cherish/.test(q)) {
    if (ctx.memories.length === 0) return "No memories have been shared yet, but soon this space will be filled with Mariam's most cherished moments.";
    const faves = ctx.memories.filter(m => m.isFavorite);
    const pool = faves.length > 0 ? faves : ctx.memories;
    const top = [...pool].sort((a, b) => scoreText(b.title + " " + b.description, words) - scoreText(a.title + " " + a.description, words)).slice(0, 3);
    let out = faves.length > 0 ? "Here are some of Mariam's favorite memories:\n\n" : "Here are some of Mariam's memories:\n\n";
    top.forEach(m => { out += `**${m.title}**${m.date ? " — " + new Date(m.date).toLocaleDateString("en-US", { year: "numeric", month: "long" }) : ""}\n${m.description}\n\n`; });
    if (ctx.memories.length > 3) out += `There are ${ctx.memories.length} total memories in the collection.`;
    return out.trim();
  }

  if (/timeline|history|when|date|year|born|event|journey|life/.test(q)) {
    if (ctx.timeline.length === 0) return "The timeline hasn't been filled in yet. Mariam's journey through time is still being documented.";
    const top = [...ctx.timeline].sort((a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime()).slice(0, 4);
    let out = "Key moments from Mariam's timeline:\n\n";
    top.forEach(t => { out += `**${new Date(t.eventDate).toLocaleDateString("en-US", { year: "numeric", month: "long" })}** — ${t.title}\n${t.description}\n\n`; });
    return out.trim();
  }

  if (/guest|message|friend|people|say|wrote|word/.test(q)) {
    if (ctx.guests.length === 0) return "No guest messages have been approved yet. Be one of the first to leave a message in the Guestbook!";
    const sample = [...ctx.guests].sort(() => Math.random() - 0.5).slice(0, 3);
    let out = "Here's what people have said about Mariam:\n\n";
    sample.forEach(g => { out += `"${g.message}"\n— ${g.authorName}${g.relationship ? " (" + g.relationship + ")" : ""}\n\n`; });
    return out.trim();
  }

  if (/who is|tell me about|about mariam|describe|special|unique|personality/.test(q)) {
    const parts: string[] = [];
    if (ctx.knowledge.length > 0) ctx.knowledge.slice(0, 2).forEach(k => parts.push(k.content));
    if (ctx.achievements.length > 0) parts.push(`She has ${ctx.achievements.length} recorded achievements, including "${ctx.achievements[0].title}".`);
    if (ctx.memories.length > 0) parts.push(`Her story includes ${ctx.memories.length} cherished memories.`);
    return parts.length === 0 ? "Mariam is the heart of this universe. Her story is being lovingly documented — check back soon as more is added." : parts.join("\n\n");
  }

  const knowledgeHits = ctx.knowledge.map(k => ({ ...k, s: scoreText(k.topic + " " + k.content + " " + (k.tags?.join(" ") ?? ""), words) })).filter(k => k.s > 0).sort((a, b) => b.s - a.s);
  if (knowledgeHits.length > 0) return knowledgeHits.slice(0, 2).map(k => `**${k.topic}**\n${k.content}`).join("\n\n");

  const memHits = ctx.memories.map(m => ({ ...m, s: scoreText(m.title + " " + m.description + " " + m.category, words) })).filter(m => m.s > 0).sort((a, b) => b.s - a.s);
  if (memHits.length > 0) { let out = ""; memHits.slice(0, 2).forEach(m => { out += `**${m.title}**\n${m.description}\n\n`; }); return out.trim(); }

  const suggestions = [];
  if (ctx.achievements.length > 0) suggestions.push("her achievements");
  if (ctx.memories.length > 0) suggestions.push("her memories");
  if (ctx.timeline.length > 0) suggestions.push("her timeline");
  if (ctx.guests.length > 0) suggestions.push("what people say about her");
  const hint = suggestions.length > 0 ? ` You could ask me about ${suggestions.join(", ")}.` : "";
  return `I don't have specific information about that in my knowledge base yet.${hint} Is there something else I can help you with?`;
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
    const ctx = await buildKnowledgeContext();
    const response = buildResponse(parsed.data.message, ctx);

    const chunks = response.split(/(\s+)/);
    for (const chunk of chunks) {
      res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
      await new Promise(r => setTimeout(r, 20));
    }
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err: unknown) {
    req.log.error({ err }, "AI chat failed");
    res.write(`data: ${JSON.stringify({ error: "Something went wrong. Please try again." })}\n\n`);
    res.end();
  }
});

export default router;
