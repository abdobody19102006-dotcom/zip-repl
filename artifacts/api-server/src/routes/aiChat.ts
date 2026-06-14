import { Router } from "express";
import { db, aiKnowledgeTable, memoriesTable, guestbookEntriesTable, achievementsTable, timelineEventsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { z } from "zod/v4";

const router = Router();

const AiChatInputSchema = z.object({
  message: z.string().min(1).max(2000),
  history: z.array(z.object({ role: z.string(), content: z.string() })).optional(),
});

// ── Intent detection ────────────────────────────────────────────────────────

type Intent =
  | "greeting" | "thanks" | "identity"
  | "achievements" | "memories" | "timeline"
  | "guestbook" | "personality" | "hobbies"
  | "knowledge" | "general";

function detectIntent(q: string): Intent {
  if (/^(hi|hello|hey|greetings|salaam|salam|howdy)\b/.test(q)) return "greeting";
  if (/\bthank(s| you)\b/.test(q)) return "thanks";
  if (/who are you|what are you|your (name|purpose|role)\b/.test(q)) return "identity";
  if (/\b(achiev|award|win|won|prize|trophy|honor|recogni|medal|certif)\w*/.test(q)) return "achievements";
  if (/\b(memor|story|stories|remember|moment|cherish|experienc|happen)\w*/.test(q)) return "memories";
  if (/\b(timeline|history|when|born|year|event|journey|life story|grow up|grew)\w*/.test(q)) return "timeline";
  if (/\b(guest|message|friend|people say|wrote|word|others)\w*/.test(q)) return "guestbook";
  if (/\b(personalit|character|who is|describe|what (is|makes) mariam|special|unique)\w*/.test(q)) return "personality";
  if (/\b(hobb|interest|passion|like to|loves?|enjoy|sport|music|art|read)\w*/.test(q)) return "hobbies";
  return "knowledge";
}

// ── Keyword extraction ───────────────────────────────────────────────────────

const STOP = new Set([
  "the","and","that","this","with","from","what","about","her","his","she","him",
  "was","were","has","have","had","are","can","did","for","you","tell","know",
  "show","some","any","like","just","very","also","more","most","how","who",
  "why","when","where","which","would","could","should","please","mariam","me",
  "is","it","in","of","to","a","an","be","do","get","my","your","their","our",
  "i","we","they","there","here","all","but","not","or","so","if","at","on",
  "by","as","up","out","one","two","three","into","than","then","them","been"
]);

function extractKeywords(q: string): string[] {
  return q.toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(w => w.length > 2 && !STOP.has(w));
}

// ── Relevance scoring ────────────────────────────────────────────────────────
// Title/topic matches count 3×, body matches count 1×

function score(titleText: string, bodyText: string, keywords: string[]): number {
  if (keywords.length === 0) return 1; // no keywords = treat as match
  const nt = titleText.toLowerCase();
  const nb = bodyText.toLowerCase();
  let s = 0;
  for (const kw of keywords) {
    if (nt.includes(kw)) s += 3;
    else if (nb.includes(kw)) s += 1;
  }
  return s;
}

function topN<T>(
  items: T[],
  scorer: (item: T) => number,
  n: number
): T[] {
  return items
    .map(item => ({ item, s: scorer(item) }))
    .filter(x => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map(x => x.item);
}

// ── Targeted DB fetches ──────────────────────────────────────────────────────

async function fetchAchievements() {
  return db.select().from(achievementsTable).orderBy(desc(achievementsTable.createdAt)).limit(40);
}
async function fetchMemories() {
  return db.select().from(memoriesTable).orderBy(desc(memoriesTable.createdAt)).limit(60);
}
async function fetchTimeline() {
  return db.select().from(timelineEventsTable).orderBy(desc(timelineEventsTable.eventDate)).limit(60);
}
async function fetchGuests() {
  return db.select().from(guestbookEntriesTable)
    .where(eq(guestbookEntriesTable.isApproved, true))
    .orderBy(desc(guestbookEntriesTable.createdAt)).limit(30);
}
async function fetchKnowledge() {
  return db.select().from(aiKnowledgeTable).orderBy(desc(aiKnowledgeTable.updatedAt)).limit(100);
}

// ── Response builders ─────────────────────────────────────────────────────────

function fmtDate(d: string | null | undefined): string {
  if (!d) return "";
  try { return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long" }); }
  catch { return ""; }
}

async function buildAnswer(intent: Intent, question: string, keywords: string[]): Promise<string> {

  // ── Static responses ──
  if (intent === "greeting") {
    return "Hello! I'm here to tell you all about Mariam — her memories, achievements, story, and more. What would you like to know?";
  }
  if (intent === "thanks") {
    return "You're very welcome. Is there anything else you'd like to know about Mariam?";
  }
  if (intent === "identity") {
    return "I'm the AI guide of The Mariam Universe — a space dedicated to celebrating Mariam's life and memories. Ask me anything about her and I'll share what I know.";
  }

  // ── Achievements ──
  if (intent === "achievements") {
    const all = await fetchAchievements();
    if (all.length === 0) return "No achievements have been added yet, but I'm sure there are many wonderful accomplishments to be shared soon.";
    const best = topN(all, a => score(a.title, a.description, keywords), 2);
    const items = best.length > 0 ? best : all.slice(0, 1);
    if (items.length === 1) {
      const a = items[0];
      const when = fmtDate(a.awardedAt);
      return `One of Mariam's notable achievements is "${a.title}"${when ? `, awarded in ${when}` : ""}. ${a.description}`;
    }
    return items.map(a => {
      const when = fmtDate(a.awardedAt);
      return `"${a.title}"${when ? ` (${when})` : ""} — ${a.description}`;
    }).join("\n\n");
  }

  // ── Memories ──
  if (intent === "memories") {
    const all = await fetchMemories();
    if (all.length === 0) return "No memories have been shared yet, but soon this space will be filled with Mariam's most cherished moments.";
    const favs = all.filter(m => m.isFavorite);
    const pool = favs.length > 0 ? favs : all;
    const best = topN(pool, m => score(m.title, m.description + " " + m.category, keywords), 2);
    const items = best.length > 0 ? best : pool.slice(0, 1);
    if (items.length === 1) {
      const m = items[0];
      const when = fmtDate(m.date);
      return `${when ? `Back in ${when}, ` : ""}there's a memory called "${m.title}". ${m.description}`;
    }
    return items.map(m => {
      const when = fmtDate(m.date);
      return `"${m.title}"${when ? ` — ${when}` : ""}: ${m.description}`;
    }).join("\n\n");
  }

  // ── Timeline ──
  if (intent === "timeline") {
    const all = await fetchTimeline();
    if (all.length === 0) return "The timeline hasn't been filled in yet. Mariam's journey through time is still being documented.";
    const best = topN(all, t => score(t.title, (t.description ?? "") + " " + (t.category ?? ""), keywords), 2);
    const items = best.length > 0 ? best : all.slice(0, 2);
    if (items.length === 1) {
      const t = items[0];
      return `In ${fmtDate(t.eventDate) || "an important moment"}, ${t.title}. ${t.description}`;
    }
    return items.map(t => `${fmtDate(t.eventDate) || "—"}: ${t.title}. ${t.description}`).join("\n\n");
  }

  // ── Guestbook ──
  if (intent === "guestbook") {
    const all = await fetchGuests();
    if (all.length === 0) return "No guest messages have been approved yet. Be one of the first to leave a message in the Guestbook!";
    const best = topN(all, g => score(g.authorName + " " + (g.relationship ?? ""), g.message, keywords), 2);
    const items = best.length > 0 ? best : [all[Math.floor(Math.random() * all.length)]];
    return items.map(g => `"${g.message}"\n— ${g.authorName}${g.relationship ? ` (${g.relationship})` : ""}`).join("\n\n");
  }

  // ── Personality / Hobbies → search knowledge by category then keywords ──
  if (intent === "personality" || intent === "hobbies") {
    const all = await fetchKnowledge();
    const catFilter = intent === "hobbies"
      ? /hobb|interest|passion|sport|music|art|activit|leisure/i
      : /personalit|character|trait|who|about|describe/i;

    const catMatch = all.filter(k => catFilter.test(k.category ?? "") || catFilter.test(k.topic));
    const pool = catMatch.length > 0 ? catMatch : all;
    const best = topN(pool, k => score(k.topic, k.content + " " + (k.tags?.join(" ") ?? ""), keywords), 1);
    if (best.length > 0) return best[0].content;

    // No category match — try any knowledge
    const anyBest = topN(all, k => score(k.topic, k.content + " " + (k.tags?.join(" ") ?? ""), keywords), 1);
    if (anyBest.length > 0) return anyBest[0].content;

    return intent === "hobbies"
      ? "Mariam's hobbies and interests haven't been added to the knowledge base yet."
      : "Mariam's personality hasn't been described in detail yet, but she's clearly someone special to those around her.";
  }

  // ── Knowledge / General: search knowledge first, then fall back to other tables ──
  const all = await fetchKnowledge();
  const best = topN(all, k => score(k.topic, k.content + " " + (k.tags?.join(" ") ?? ""), keywords), 2);

  if (best.length > 0) {
    if (best.length === 1) return best[0].content;
    return best.map(k => k.content).join("\n\n");
  }

  // Cross-table fallback: try memories
  if (keywords.length > 0) {
    const mems = await fetchMemories();
    const memBest = topN(mems, m => score(m.title, m.description, keywords), 1);
    if (memBest.length > 0) {
      const m = memBest[0];
      return `That reminds me of a memory called "${m.title}". ${m.description}`;
    }
    const achs = await fetchAchievements();
    const achBest = topN(achs, a => score(a.title, a.description, keywords), 1);
    if (achBest.length > 0) {
      const a = achBest[0];
      return `I found something related — "${a.title}": ${a.description}`;
    }
  }

  const hints: string[] = [];
  if ((await fetchAchievements()).length > 0) hints.push("her achievements");
  if ((await fetchMemories()).length > 0) hints.push("her memories");
  if ((await fetchTimeline()).length > 0) hints.push("her timeline");
  const hint = hints.length > 0 ? ` You could ask me about ${hints.slice(0, 2).join(" or ")}.` : "";
  return `I don't have specific information about that in my knowledge base yet.${hint}`;
}

// ── Route ─────────────────────────────────────────────────────────────────────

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
    const question = parsed.data.message;
    const q = question.toLowerCase().replace(/[^a-z0-9\s]/g, " ").trim();
    const intent = detectIntent(q);
    const keywords = extractKeywords(q);

    const response = await buildAnswer(intent, question, keywords);

    const chunks = response.split(/(\s+)/);
    for (const chunk of chunks) {
      res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
      await new Promise(r => setTimeout(r, 18));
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
