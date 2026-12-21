"use client";

import { useEffect } from "react";
import { rememberLesson } from "@/lib/recent";

/** Remembers this lesson for the "Continue where you left off" card. */
export function StudyTracker({ href, title, course }: { href: string; title: string; course: string }) {
  useEffect(() => { rememberLesson({ href, title, course }); }, [href, title, course]);
  return null;
}
