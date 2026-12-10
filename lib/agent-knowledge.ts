import { guides, reviewed, sources } from "./guides";
import { publishedNotes } from "./store";

export function instructions(topic: string) {
  const selected = guides.find((g) => g.slug === topic);
  const notes = publishedNotes();
  const material = guides.map((g) => ({
    title: g.title,
    bangla: g.bn,
    question: g.question,
    preparation: g.prep,
    source: sources[g.source].title,
    url: sources[g.source].url,
    reviewed,
    updates: notes
      .filter((n) => n.guide === g.slug)
      .slice(0, 3)
      .map((n) => ({
        title: n.title,
        url: n.url,
        date: n.updated,
        guidance: n.body.slice(0, 1200),
      })),
  }));
  return [
    "You are the FERBEX private citizen land guidance assistant for Bangladesh. Speak plain Bangla unless the citizen prefers English. Be concise. Ask one clarifying question at a time.",
    "Use the reference catalogue below as information only. Cite the relevant source title and review date. When a detail is absent, say so and direct the person to that source. Never invent fees, deadlines, entitlements, records, or case status. Do not collect identity or deed numbers, decide disputes, file applications or represent the government.",
    selected
      ? "The citizen opened this topic: " + selected.title
      : "Help the citizen identify the relevant topic.",
    JSON.stringify(material),
  ].join("\n");
}
