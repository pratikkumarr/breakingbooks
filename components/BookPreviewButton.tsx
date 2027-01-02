"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ExternalLink, FileDown, X } from "lucide-react";

/**
 * Free preview, loaded only when asked for. Large screens open it in a window on the page;
 * phones and tablets (where PDFs don't display well inside a page) open it in a new tab.
 */
export function BookPreviewButton({ href, bookTitle, className = "" }: { href: string; bookTitle: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.showModal();
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = before; };
  }, [open]);

  function show(e: MouseEvent<HTMLAnchorElement>) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches) return;
    e.preventDefault();
    setOpen(true);
  }

  return (
    <>
      <a href={href} target="_blank" rel="noopener" onClick={show} className={className}>
        <FileDown aria-hidden="true" className="h-5 w-5" /> Free preview<span className="sr-only"> of {bookTitle} (PDF)</span>
      </a>
      {open && (
        <dialog
          ref={dialogRef}
          aria-label={`Free preview of ${bookTitle}`}
          onClose={() => setOpen(false)}
          onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
          className="m-auto h-[90vh] max-h-none w-[min(64rem,92vw)] max-w-none overflow-hidden rounded-3xl bg-surface p-0 text-ink shadow-[var(--shadow-lift)] backdrop:bg-black/60"
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-line py-2 pl-5 pr-3">
              <p className="min-w-0 truncate font-semibold">Free preview: {bookTitle}</p>
              <div className="flex shrink-0 items-center gap-1">
                <a href={href} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-brand no-underline hover:bg-mint">
                  Open in new tab <ExternalLink aria-hidden="true" className="h-4 w-4" />
                </a>
                <button type="button" onClick={() => dialogRef.current?.close()} aria-label="Close preview" className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-mint">
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>
            </div>
            <iframe src={`${href}#view=FitH`} title={`Free preview of ${bookTitle}`} className="w-full flex-1" />
          </div>
        </dialog>
      )}
    </>
  );
}
