const SUBJECT_NAMES: Record<string, string> = {
  it: "Information Technology",
  ai: "Artificial Intelligence",
  ip: "Informatics Practices",
  cs: "Computer Science",
};

export function subjectName(subject: string | null | undefined): string {
  if (!subject) return "";
  return SUBJECT_NAMES[subject.trim().toLowerCase()] ?? subject;
}

export const CLASS_LEVELS = ["9", "10", "11", "12"] as const;
