import { Fragment, type ReactNode } from "react";

/** Renders **bold**, *italic* and `code` inside a line of notes text. */
export function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(<Fragment key={k++}>{text.slice(last, m.index)}</Fragment>);
    if (m[2] !== undefined) parts.push(<strong key={k++} className="font-bold text-ink">{m[2]}</strong>);
    else if (m[3] !== undefined) parts.push(<em key={k++}>{m[3]}</em>);
    else parts.push(<code key={k++} className="rounded bg-sand px-1.5 py-0.5 font-mono text-[0.9em]">{m[4]}</code>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(<Fragment key={k++}>{text.slice(last)}</Fragment>);
  return <>{parts}</>;
}
