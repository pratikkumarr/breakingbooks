"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Shuffle } from "lucide-react";
import type { KeyTerm } from "@/lib/notes";
import { buttonStyles } from "@/components/ui/button-styles";
import { Inline } from "@/components/notes/Inline";

/** Flip cards built from the notes' key terms. "Know it" is remembered in this browser. */
export function Flashcards({ terms, storageKey }: { terms: KeyTerm[]; storageKey: string }) {
  const [order, setOrder] = useState(() => terms.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<string>>(new Set());
  const [hideKnown, setHideKnown] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setKnown(new Set(JSON.parse(raw)));
    } catch { /* ignore */ }
  }, [storageKey]);

  const visible = useMemo(() => order.filter((i) => !hideKnown || !known.has(terms[i].term)), [order, hideKnown, known, terms]);
  const current = visible[Math.min(pos, visible.length - 1)];
  const card = current !== undefined ? terms[current] : null;

  function persist(next: Set<string>) {
    setKnown(next);
    try { localStorage.setItem(storageKey, JSON.stringify([...next])); } catch { /* ignore */ }
  }
  function go(delta: number) {
    setFlipped(false);
    setPos((p) => Math.max(0, Math.min(visible.length - 1, p + delta)));
  }
  function mark(isKnown: boolean) {
    if (!card) return;
    const next = new Set(known);
    if (isKnown) next.add(card.term); else next.delete(card.term);
    persist(next);
    setFlipped(false);
    if (!(hideKnown && isKnown)) setPos((p) => Math.min(visible.length - 1, p + 1));
  }

  const knownCount = terms.filter((t) => known.has(t.term)).length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold">
          {knownCount} of {terms.length} known
          <span className="ml-2 text-muted">· card {visible.length ? Math.min(pos, visible.length - 1) + 1 : 0} of {visible.length}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 ring-inset ring-line-strong">
            <input type="checkbox" checked={hideKnown} onChange={(e) => { setHideKnown(e.target.checked); setPos(0); setFlipped(false); }} className="h-4 w-4 accent-[var(--brand)]" />
            Hide cards I know
          </label>
          <button type="button" onClick={() => { setOrder((o) => [...o].sort(() => Math.random() - 0.5)); setPos(0); setFlipped(false); }} className={buttonStyles({ variant: "secondary", size: "sm" })}>
            <Shuffle aria-hidden="true" className="h-4 w-4" /> Shuffle
          </button>
        </div>
      </div>

      {card ? (
        <>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? `Meaning of ${card.term}. Press to show the term.` : `${card.term}. Press to show the meaning.`}
            className="mt-6 block w-full [perspective:1200px]"
          >
            <span className={`relative block min-h-72 w-full transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
              <span className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-brand-deep p-8 text-center text-white shadow-[var(--shadow-lift)] [backface-visibility:hidden]">
                {card.topic && <span className="text-xs font-bold uppercase tracking-[0.14em] text-marigold">{card.topic}</span>}
                <span className="mt-3 font-display text-3xl font-semibold sm:text-4xl">{card.term}</span>
                <span className="mt-6 text-sm text-[#CFE3D3]">Tap to see the meaning</span>
              </span>
              <span className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-surface p-8 text-center shadow-[var(--shadow-lift)] ring-2 ring-marigold [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <span className="text-sm font-bold text-brand">{card.term}</span>
                <span className="mt-3 text-lg leading-relaxed sm:text-xl"><Inline text={card.meaning} /></span>
              </span>
            </span>
          </button>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 [&>*]:whitespace-nowrap">
            <button type="button" onClick={() => go(-1)} disabled={pos === 0} className={buttonStyles({ variant: "secondary" })}><ArrowLeft aria-hidden="true" className="h-4 w-4" /> Back</button>
            <button type="button" onClick={() => mark(false)} className={buttonStyles({ variant: "secondary" })}><RotateCcw aria-hidden="true" className="h-4 w-4" /> Revise again</button>
            <button type="button" onClick={() => mark(true)} className={buttonStyles({ variant: "warm" })}><Check aria-hidden="true" className="h-4 w-4" /> I know it</button>
            <button type="button" onClick={() => go(1)} disabled={pos >= visible.length - 1} className={buttonStyles()}>Next <ArrowRight aria-hidden="true" className="h-4 w-4" /></button>
          </div>
        </>
      ) : (
        <div className="mt-6 rounded-3xl bg-surface p-10 text-center shadow-[var(--shadow-card)]">
          <p className="font-display text-2xl font-semibold">You know every card here!</p>
          <button type="button" onClick={() => { setHideKnown(false); setPos(0); }} className={buttonStyles({ variant: "secondary", className: "mt-5" })}>Show all cards</button>
        </div>
      )}
    </div>
  );
}
