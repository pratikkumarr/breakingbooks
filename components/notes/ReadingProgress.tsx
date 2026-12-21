"use client";

import { useEffect, useState } from "react";

/** Thin marigold bar under the header showing how far through the notes you are. */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const [p, setP] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = document.getElementById(targetId);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      setP(Math.max(0, Math.min(1, total > 0 ? -rect.top / total : 0)));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, [targetId]);
  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-[4.25rem] z-40 h-1 bg-transparent">
      <div className="h-full origin-left bg-marigold" style={{ transform: `scaleX(${p})` }} />
    </div>
  );
}
