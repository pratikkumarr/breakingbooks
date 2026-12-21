"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, Check, RotateCcw, Shuffle, X } from "lucide-react";
import type { QuizQuestion } from "@/lib/quiz";
import { saveQuizAttempt } from "@/app/courses/quiz-actions";
import { buttonStyles } from "@/components/ui/button-styles";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { QuizIllustration, TrophyIllustration } from "@/components/Illustrations";

type Phase = "setup" | "play" | "done";
type Answer = { questionId: string; chosen: number; correct: boolean };

const LETTERS = ["A", "B", "C", "D", "E", "F"];

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function QuizRunner({
  lessonId,
  questions,
  notesHref,
  loggedIn,
}: {
  lessonId: string;
  questions: QuizQuestion[];
  notesHref: string;
  loggedIn: boolean;
}) {
  const topics = useMemo(() => Array.from(new Set(questions.map((q) => q.topic).filter(Boolean))) as string[], [questions]);
  const [phase, setPhase] = useState<Phase>("setup");
  const [topic, setTopic] = useState<string>("all");
  const [length, setLength] = useState<number>(10);
  const [deck, setDeck] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saved" | "not-saved">("idle");
  const [, startTransition] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  const pool = topic === "all" ? questions : questions.filter((q) => q.topic === topic);
  const lengthOptions = Array.from(new Set([...[5, 10, 20].filter((n) => n < pool.length), pool.length]));
  const effective = Math.min(length, pool.length);

  function start(list: QuizQuestion[]) {
    setDeck(list);
    setIndex(0);
    setAnswers([]);
    setChosen(null);
    setSaveState("idle");
    setPhase("play");
  }

  const q = deck[index];
  const score = answers.filter((a) => a.correct).length;

  function choose(i: number) {
    if (chosen !== null || !q) return;
    setChosen(i);
    setAnswers((prev) => [...prev, { questionId: q.id, chosen: i, correct: i === q.correct_index }]);
  }

  function next() {
    if (index + 1 < deck.length) {
      setIndex(index + 1);
      setChosen(null);
    } else {
      setPhase("done");
    }
  }

  // Focus management: question heading on each new question, Next after answering.
  useEffect(() => { if (phase === "play") headingRef.current?.focus({ preventScroll: true }); }, [index, phase]);
  useEffect(() => {
    if (chosen === null) return;
    nextRef.current?.focus({ preventScroll: true });
    feedbackRef.current?.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [chosen]);

  // Keyboard: 1-6 / A-F to answer.
  useEffect(() => {
    if (phase !== "play") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toUpperCase();
      const i = /^[1-6]$/.test(k) ? Number(k) - 1 : LETTERS.indexOf(k);
      if (i >= 0 && q && i < q.options.length) choose(i);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Save the result once.
  useEffect(() => {
    if (phase !== "done" || !loggedIn || saveState !== "idle" || !deck.length) return;
    startTransition(async () => {
      const res = await saveQuizAttempt(lessonId, score, deck.length);
      setSaveState(res.saved ? "saved" : "not-saved");
    });
  }, [phase, loggedIn, saveState, deck.length, lessonId, score]);

  if (phase === "setup") {
    return (
      <div className="rounded-3xl bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
          <QuizIllustration className="w-40 shrink-0" />
          <div>
            <h2 className="text-2xl font-semibold">Ready when you are</h2>
            <p className="mt-1 text-muted">Pick a chapter and how many questions. You&apos;ll see the right answer after each one.</p>
          </div>
        </div>

        {topics.length > 1 && (
          <fieldset className="mt-8">
            <legend className="font-semibold">Chapter</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {[{ value: "all", label: `All chapters (${questions.length} questions)` }, ...topics.map((t) => ({ value: t, label: `${t} (${questions.filter((x) => x.topic === t).length})` }))].map((o) => (
                <label key={o.value} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl px-4 py-2 ring-1 ring-inset ${topic === o.value ? "bg-mint ring-brand" : "ring-line-strong hover:bg-sand"}`}>
                  <input type="radio" name="topic" value={o.value} checked={topic === o.value} onChange={() => setTopic(o.value)} className="h-5 w-5 accent-[var(--brand)]" />
                  <span className="font-semibold">{o.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="mt-6">
          <legend className="font-semibold">Number of questions</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {lengthOptions.map((n) => (
              <label key={n} className={`inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-5 font-semibold ring-1 ring-inset has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-brand ${n === effective ? "bg-brand text-on-brand ring-brand" : "ring-line-strong hover:bg-sand"}`}>
                <input type="radio" name="length" className="sr-only" checked={n === effective} onChange={() => setLength(n)} />
                {n === pool.length ? `All ${n}` : n}
              </label>
            ))}
          </div>
        </fieldset>

        <button type="button" onClick={() => start(shuffle(pool).slice(0, effective))} className={buttonStyles({ size: "lg", className: "mt-8 w-full sm:w-auto" })}>
          Start quiz <ArrowRight aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
    );
  }

  if (phase === "done") {
    const percent = Math.round((score / deck.length) * 100);
    const wrong = deck.filter((d) => answers.find((a) => a.questionId === d.id && !a.correct));
    const message =
      percent === 100 ? "Perfect score! You've mastered this." :
      percent >= 80 ? "Excellent work! You really know this." :
      percent >= 60 ? "Good effort! Review the ones you missed." :
      "Keep going! Read the notes again, then retry the ones you missed.";
    return (
      <div className="space-y-6">
        <section aria-live="polite" className="rounded-3xl bg-surface p-6 text-center shadow-[var(--shadow-card)] sm:p-10">
          {percent >= 80 ? <TrophyIllustration className="animate-pop mx-auto w-40" /> : null}
          <div className="mt-2 flex justify-center">
            <ProgressRing value={percent} size={140} stroke={12} label={`Score ${score} out of ${deck.length}`}>
              <span><span className="block font-display text-4xl">{score}/{deck.length}</span><span className="text-sm text-muted">{percent}%</span></span>
            </ProgressRing>
          </div>
          <h2 className="mt-5 text-3xl font-semibold">{message}</h2>
          <p className="mt-2 text-muted">
            {loggedIn
              ? saveState === "saved" ? "Your score is saved to your dashboard." : saveState === "not-saved" ? "Your score couldn't be saved this time." : "Saving your score..."
              : <>Want to keep your scores? <Link href="/signup" className="font-semibold text-brand underline underline-offset-4">Join free</Link>.</>}
          </p>
          <div className="mt-7 flex flex-col flex-wrap justify-center gap-3 md:flex-row [&>*]:whitespace-nowrap">
            {wrong.length > 0 && (
              <button type="button" onClick={() => start(shuffle(wrong))} className={buttonStyles({ size: "lg" })}>
                <RotateCcw aria-hidden="true" className="h-5 w-5" /> Retry {wrong.length} I got wrong
              </button>
            )}
            <button type="button" onClick={() => setPhase("setup")} className={buttonStyles({ variant: "secondary", size: "lg" })}>
              <Shuffle aria-hidden="true" className="h-5 w-5" /> New quiz
            </button>
            <Link href={notesHref} className={buttonStyles({ variant: "ghost", size: "lg" })}>Back to the notes</Link>
          </div>
        </section>

        {wrong.length > 0 && (
          <section aria-labelledby="review-title" className="rounded-3xl bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
            <h2 id="review-title" className="text-2xl font-semibold">Review your mistakes</h2>
            <ol className="mt-5 space-y-5">
              {wrong.map((w) => {
                const a = answers.find((x) => x.questionId === w.id)!;
                return (
                  <li key={w.id} className="rounded-2xl bg-cream p-4">
                    <QuestionText q={w} />
                    <p className="mt-3 flex gap-2 text-coral"><X aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" /><span><span className="sr-only">Your answer: </span>{w.options[a.chosen]}</span></p>
                    <p className="mt-1 flex gap-2 font-semibold text-success"><Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" /><span><span className="sr-only">Correct answer: </span>{w.options[w.correct_index]}</span></p>
                    {w.explanation && <p className="mt-2 text-sm text-muted">{w.explanation}</p>}
                  </li>
                );
              })}
            </ol>
          </section>
        )}
      </div>
    );
  }

  // Playing
  const answered = chosen !== null;
  const isRight = answered && chosen === q.correct_index;
  return (
    <section aria-label="Quiz" className="rounded-3xl bg-surface p-5 shadow-[var(--shadow-card)] sm:p-8">
      <div className="flex items-center justify-between gap-4 text-sm font-semibold text-muted">
        <span>Question {index + 1} of {deck.length}</span>
        <span className="rounded-full bg-mint px-3 py-1 text-brand-deep">Score {score}</span>
      </div>
      <div aria-hidden="true" className="mt-3 h-2 w-full overflow-hidden rounded-full bg-sand">
        <div className="h-full rounded-full bg-marigold" style={{ width: `${((index + (answered ? 1 : 0)) / deck.length) * 100}%`, transition: "width 300ms ease-out" }} />
      </div>
      {q.topic && <p className="mt-5 text-xs font-bold uppercase tracking-[0.12em] text-brand">{q.topic}</p>}
      <h2 ref={headingRef} tabIndex={-1} className="mt-2 font-sans text-xl font-semibold leading-snug focus:outline-none sm:text-2xl">
        <span className="sr-only">Question {index + 1}: </span>
        <QuestionText q={q} />
      </h2>

      <ul className="mt-6 space-y-3" aria-label="Options">
        {q.options.map((opt, i) => {
          const isCorrect = i === q.correct_index;
          const isChosen = i === chosen;
          let style = "bg-cream ring-line-strong hover:ring-brand hover:bg-mint";
          if (answered && isCorrect) style = "bg-success-soft ring-success ring-2";
          else if (answered && isChosen) style = "bg-coral-soft ring-coral ring-2";
          else if (answered) style = "bg-cream ring-line opacity-70";
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => choose(i)}
                disabled={answered}
                aria-pressed={isChosen}
                className={`flex w-full min-h-14 items-center gap-4 rounded-2xl px-4 py-3 text-left text-[1.0625rem] ring-1 ring-inset disabled:cursor-default ${style}`}
              >
                <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold ${answered && isCorrect ? "bg-success text-white" : answered && isChosen ? "bg-coral text-white" : "bg-surface ring-1 ring-line-strong"}`}>
                  {answered && isCorrect ? <Check className="h-5 w-5" /> : answered && isChosen ? <X className="h-5 w-5" /> : LETTERS[i]}
                </span>
                <span className="flex-1">{opt}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div ref={feedbackRef} aria-live="polite" className="min-h-0">
        {answered && (
          <div className={`animate-rise mt-5 rounded-2xl p-4 ${isRight ? "bg-success-soft text-success" : "bg-coral-soft text-coral"}`}>
            <p className="font-bold">{isRight ? "Correct!" : `Not quite. The answer is ${LETTERS[q.correct_index]}.`}</p>
            {!isRight && <p className="mt-1 text-ink">{q.options[q.correct_index]}</p>}
            {q.explanation && <p className="mt-1 text-ink">{q.explanation}</p>}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="hidden text-sm text-muted sm:block">Tip: press 1 to 4 to answer.</p>
        <button ref={nextRef} type="button" onClick={next} disabled={!answered} className={buttonStyles({ size: "lg", className: "ml-auto" })}>
          {index + 1 < deck.length ? "Next question" : "See my score"} <ArrowRight aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}

function QuestionText({ q }: { q: QuizQuestion }) {
  const lines = q.question.split("\n");
  if (q.kind === "ar") {
    return (
      <span className="block space-y-2">
        {lines.map((l, i) => {
          const m = l.match(/^(Assertion \(A\)|Reason \(R\)):\s*(.*)$/);
          return (
            <span key={i} className="block">
              {m ? <><span className="mr-1 rounded-md bg-marigold-soft px-1.5 font-bold text-marigold-ink">{m[1].startsWith("A") ? "A" : "R"}</span>{m[2]}</> : l}
            </span>
          );
        })}
      </span>
    );
  }
  return <>{lines.map((l, i) => <span key={i} className="block">{l}</span>)}</>;
}
