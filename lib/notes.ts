/**
 * Breaking Books notes format (used by the book source files and the admin editor).
 *
 *   # Chapter title            → chapter heading (shown in the contents list)
 *   ## Section heading         → section heading (shown in the contents list)
 *   ### Small heading
 *   - point                    → bullet; "- **Term**: meaning" also becomes a flashcard
 *   1. step                    → numbered list
 *   | A | B |                  → table row (first row is the header)
 *   |= 20,40,40                → optional column widths (ignored on the web)
 *   ![Caption](https://…)      → image with caption
 *   ~code line                 → code block (consecutive lines join)
 *   > **Exam tip**: text       → highlighted tip box
 *   anything else              → paragraph
 * Inline: **bold**, *italic*, `code`.
 */

export type NotesBlock =
  | { type: "heading"; level: 1 | 2 | 3; text: string; id: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; rows: string[][] }
  | { type: "image"; src: string; caption: string }
  | { type: "code"; lines: string[] }
  | { type: "tip"; text: string }
  | { type: "paragraph"; text: string };

export type TocEntry = { id: string; text: string; level: 1 | 2 };
export type KeyTerm = { term: string; meaning: string; topic: string | null };

export function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/\*\*|\*|`/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "section"
  );
}

export function parseNotes(body: string | null | undefined): NotesBlock[] {
  const lines = (body ?? "").replace(/\r\n?/g, "\n").split("\n");
  const blocks: NotesBlock[] = [];
  const usedIds = new Map<string, number>();
  const uniqueId = (text: string) => {
    const base = slugify(text);
    const n = usedIds.get(base) ?? 0;
    usedIds.set(base, n + 1);
    return n ? `${base}-${n + 1}` : base;
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    const last = blocks[blocks.length - 1];
    if (!line.trim()) continue;

    let m: RegExpMatchArray | null;
    if ((m = line.match(/^(#{1,3})\s+(.*)$/))) {
      const level = m[1].length as 1 | 2 | 3;
      blocks.push({ type: "heading", level, text: m[2].trim(), id: uniqueId(m[2]) });
    } else if (line.startsWith("|=")) {
      // column width hint — not needed on the web
    } else if (line.startsWith("|")) {
      const cells = line.replace(/^\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim());
      if (last?.type === "table") last.rows.push(cells);
      else blocks.push({ type: "table", rows: [cells] });
    } else if ((m = line.match(/^\s*[-•]\s+(.*)$/))) {
      if (last?.type === "list" && !last.ordered) last.items.push(m[1]);
      else blocks.push({ type: "list", ordered: false, items: [m[1]] });
    } else if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) {
      if (last?.type === "list" && last.ordered) last.items.push(m[1]);
      else blocks.push({ type: "list", ordered: true, items: [m[1]] });
    } else if ((m = line.match(/^!\[(.*?)\]\((\S+?)\)\s*$/))) {
      blocks.push({ type: "image", caption: m[1], src: m[2] });
    } else if (line.startsWith("~")) {
      const code = line.slice(1);
      if (last?.type === "code") last.lines.push(code);
      else blocks.push({ type: "code", lines: [code] });
    } else if ((m = line.match(/^>\s?(.*)$/))) {
      blocks.push({ type: "tip", text: m[1] });
    } else {
      blocks.push({ type: "paragraph", text: line.trim() });
    }
  }
  return blocks;
}

export function notesToc(blocks: NotesBlock[]): TocEntry[] {
  return blocks.flatMap((b) =>
    b.type === "heading" && b.level <= 2 ? [{ id: b.id, text: stripInline(b.text), level: b.level as 1 | 2 }] : []
  );
}

/** "- **Term**: meaning" bullets become flashcards. */
export function keyTerms(blocks: NotesBlock[]): KeyTerm[] {
  const terms: KeyTerm[] = [];
  let topic: string | null = null;
  for (const b of blocks) {
    if (b.type === "heading" && b.level === 1) topic = stripInline(b.text);
    if (b.type !== "list") continue;
    for (const item of b.items) {
      const m = item.match(/^\*\*(.+?)\*\*\s*:\s*(.+)$/);
      if (!m) continue;
      const term = m[1].trim();
      // Skip labels that are not concepts ("Example", "Step 1", "Result" …)
      if (/^(example|examples|e\.g\.|step\s*\d*|result|note|use|uses|tip)\b/i.test(term)) continue;
      if (m[2].length < 12) continue;
      terms.push({ term, meaning: m[2].trim(), topic });
    }
  }
  return terms;
}

export function stripInline(text: string) {
  return text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/`(.+?)`/g, "$1");
}

export function wordCount(body: string | null | undefined) {
  return (body ?? "").split(/\s+/).filter(Boolean).length;
}

/** Minutes to read, at a calm study pace. */
export function readingMinutes(body: string | null | undefined) {
  return Math.max(1, Math.round(wordCount(body) / 150));
}

/** First paragraph-like sentence, for meta descriptions. */
export function notesExcerpt(body: string | null | undefined, max = 155) {
  const text = stripInline(
    (body ?? "")
      .split("\n")
      .filter((l) => /^-\s|^[A-Za-z]/.test(l.trim()))
      .map((l) => l.replace(/^-\s+/, ""))
      .slice(0, 3)
      .join(" ")
  );
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
