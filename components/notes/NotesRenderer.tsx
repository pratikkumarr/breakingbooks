import { Fragment, type ReactNode } from "react";
import { Lightbulb } from "lucide-react";
import type { NotesBlock } from "@/lib/notes";
import { Inline } from "./Inline";

/**
 * Renders parsed notes. Works on the server (public pages) and in the browser
 * (admin live preview). `afterChapter` lets pages insert content (e.g. an ad or a
 * quiz prompt) after the Nth chapter heading's section.
 */
export function NotesRenderer({
  blocks,
  afterChapter,
}: {
  blocks: NotesBlock[];
  afterChapter?: (chapterIndex: number) => ReactNode;
}) {
  let chapter = -1;
  return (
    <div className="notes text-[1.0625rem] leading-[1.75]">
      {blocks.map((b, i) => {
        let insert: ReactNode = null;
        if (b.type === "heading" && b.level === 1) {
          if (chapter >= 0 && afterChapter) insert = afterChapter(chapter);
          chapter += 1;
        }
        return (
          <Fragment key={i}>
            {insert}
            <Block block={b} first={i === 0} />
          </Fragment>
        );
      })}
      {afterChapter && chapter >= 0 ? afterChapter(chapter) : null}
    </div>
  );
}

function Block({ block: b, first }: { block: NotesBlock; first: boolean }) {
  switch (b.type) {
    case "heading":
      if (b.level === 1)
        return (
          <h2 id={b.id} className={`scroll-mt-28 rounded-2xl bg-brand-deep px-5 py-4 text-2xl font-semibold text-white sm:text-[1.75rem] ${first ? "" : "mt-14"}`}>
            <Inline text={b.text} />
          </h2>
        );
      if (b.level === 2)
        return (
          <h3 id={b.id} className={`scroll-mt-28 border-l-4 border-marigold pl-3 text-[1.375rem] font-semibold ${first ? "" : "mt-9"}`}>
            <Inline text={b.text} />
          </h3>
        );
      return <h4 id={b.id} className="mt-6 scroll-mt-28 font-sans text-lg font-bold"><Inline text={b.text} /></h4>;
    case "paragraph":
      return <p className="mt-3"><Inline text={b.text} /></p>;
    case "list": {
      const Tag = b.ordered ? "ol" : "ul";
      return (
        <Tag className={`mt-3 space-y-2 ${b.ordered ? "list-decimal pl-6 marker:font-bold marker:text-brand" : ""}`}>
          {b.items.map((item, i) =>
            b.ordered ? (
              <li key={i} className="pl-1"><Inline text={item} /></li>
            ) : (
              <li key={i} className="relative pl-6">
                <span aria-hidden="true" className="absolute left-1 top-[0.7em] h-2 w-2 rounded-full bg-brand" />
                <Inline text={item} />
              </li>
            )
          )}
        </Tag>
      );
    }
    case "table": {
      const [head, ...rows] = b.rows;
      return (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-surface" tabIndex={0} role="region" aria-label="Table (scrolls sideways on small screens)">
          <table className="w-full min-w-[480px] border-collapse text-[0.9375rem] leading-snug">
            <thead>
              <tr className="bg-mint">
                {head.map((c, i) => <th key={i} scope="col" className="px-3 py-2.5 text-left font-bold text-brand-deep"><Inline text={c} /></th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-line odd:bg-cream/50">
                  {r.map((c, j) => <td key={j} className={`px-3 py-2.5 align-top ${j === 0 ? "font-semibold" : ""}`}><Inline text={c} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "image":
      return (
        <figure className="mt-5 overflow-hidden rounded-2xl border border-line bg-surface p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.src} alt={b.caption || "Diagram"} loading="lazy" className="mx-auto max-h-[420px] w-auto max-w-full" />
          {b.caption && <figcaption className="mt-2 text-center text-sm font-semibold text-muted">{b.caption}</figcaption>}
        </figure>
      );
    case "code":
      return (
        <pre className="mt-3 overflow-x-auto rounded-2xl bg-ink p-4 font-mono text-[0.9rem] leading-relaxed text-[#E4F1E6]">
          <code>{b.lines.join("\n")}</code>
        </pre>
      );
    case "tip":
      return (
        <aside className="mt-4 flex gap-3 rounded-2xl bg-marigold-soft p-4 text-marigold-ink">
          <Lightbulb aria-hidden="true" className="mt-1 h-5 w-5 shrink-0" />
          <p><Inline text={b.text} /></p>
        </aside>
      );
  }
}
