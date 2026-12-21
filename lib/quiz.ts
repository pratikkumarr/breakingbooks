export type QuizKind = "mcq" | "ar";

export type QuizQuestion = {
  id: string;
  position: number;
  kind: QuizKind;
  topic: string | null;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string | null;
};

export type DraftQuestion = Omit<QuizQuestion, "id" | "position">;

export const AR_OPTIONS = [
  "Both A and R are true, and R is the correct explanation of A.",
  "Both A and R are true, but R is not the correct explanation of A.",
  "A is true, but R is false.",
  "A is false, but R is true.",
];

/**
 * Bulk-import formats accepted in the admin quiz editor.
 *
 * Format 1 (easy to type) — blocks separated by a blank line:
 *   Q: Which key opens the Styles panel?
 *   a) F5
 *   b) F11 *          ← a star marks the correct option
 *   c) F7
 *   d) F9
 *   Explanation: F11 toggles the Styles deck.   (optional)
 *   Topic: Chapter 1: Introduction to Styles    (optional)
 *
 * Format 2 (book source format) — one line each, correct option first:
 *   Q: Which key opens the Styles panel? ;; F11 ;; F5 ;; F7 ;; F9
 *   AR: Assertion text ;; Reason text ;; a
 */
export function parseBulkQuestions(input: string): { questions: DraftQuestion[]; errors: string[] } {
  const questions: DraftQuestion[] = [];
  const errors: string[] = [];
  const text = input.replace(/\r\n?/g, "\n");

  // Format 2 lines
  const remaining: string[] = [];
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (/^Q:.*;;/.test(t)) {
      const parts = t.slice(2).split(";;").map((s) => s.trim()).filter(Boolean);
      if (parts.length < 3) { errors.push(`Needs a question and at least 2 options: "${t.slice(0, 60)}"`); continue; }
      const [question, correct, ...wrong] = parts;
      const options = shuffle([correct, ...wrong]);
      questions.push({ kind: "mcq", topic: null, question, options, correct_index: options.indexOf(correct), explanation: null });
    } else if (/^AR:/.test(t)) {
      const parts = t.slice(3).split(";;").map((s) => s.trim());
      const key = (parts[2] ?? "").toLowerCase();
      if (parts.length !== 3 || !"abcd".includes(key) || !key) { errors.push(`AR line needs "assertion ;; reason ;; a|b|c|d": "${t.slice(0, 60)}"`); continue; }
      questions.push({
        kind: "ar", topic: null,
        question: `Assertion (A): ${parts[0]}\nReason (R): ${parts[1]}`,
        options: AR_OPTIONS, correct_index: "abcd".indexOf(key), explanation: null,
      });
    } else {
      remaining.push(line);
    }
  }

  // Format 1 blocks
  for (const block of remaining.join("\n").split(/\n\s*\n/)) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    const qLine = lines.findIndex((l) => /^Q[:.]/i.test(l));
    if (qLine < 0) { errors.push(`Could not find a "Q:" line in: "${lines[0].slice(0, 60)}"`); continue; }
    let question = lines[qLine].replace(/^Q[:.]\s*/i, "");
    const options: string[] = [];
    let correct = -1;
    let explanation: string | null = null;
    let topic: string | null = null;
    for (const l of lines.slice(qLine + 1)) {
      const opt = l.match(/^\(?([a-fA-F])[).]\s*(.+)$/);
      if (opt) {
        let value = opt[2].trim();
        if (/\*\s*$/.test(value)) { value = value.replace(/\s*\*\s*$/, ""); correct = options.length; }
        options.push(value);
      } else if (/^explanation:/i.test(l)) explanation = l.replace(/^explanation:\s*/i, "");
      else if (/^topic:/i.test(l)) topic = l.replace(/^topic:\s*/i, "");
      else if (/^answer:/i.test(l)) {
        const k = l.replace(/^answer:\s*\(?/i, "").charAt(0).toLowerCase();
        if ("abcdef".includes(k)) correct = "abcdef".indexOf(k);
      } else if (!options.length) question += `\n${l}`;
    }
    if (options.length < 2) { errors.push(`"${question.slice(0, 50)}" needs at least 2 options (a) b) …)`); continue; }
    if (correct < 0 || correct >= options.length) { errors.push(`"${question.slice(0, 50)}" has no correct option marked with *`); continue; }
    questions.push({ kind: "mcq", topic, question, options, correct_index: correct, explanation });
  }
  return { questions, errors };
}

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
