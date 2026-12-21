import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/utils/supabase/server";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { QuizRunner } from "@/components/quiz/QuizRunner";
import { getPublicLesson } from "@/lib/lesson-data";
import { getLessonQuestions } from "@/lib/study-data";

type Props = { params: Promise<{ slug: string; lessonId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, lessonId } = await params;
  const data = await getPublicLesson(slug, lessonId);
  if (!data) return { title: "Quiz not found", robots: { index: false } };
  return {
    title: `${data.lesson.title}: Practice Quiz`,
    description: `Free MCQ and assertion-reason practice quiz for ${data.lesson.title} (${data.course.title}), with instant answers.`,
    alternates: { canonical: `/courses/${encodeURIComponent(slug)}/lessons/${encodeURIComponent(lessonId)}/quiz` },
  };
}

export default async function QuizPage({ params }: Props) {
  const { slug, lessonId } = await params;
  const data = await getPublicLesson(slug, lessonId);
  if (!data) notFound();
  const questions = await getLessonQuestions(lessonId);
  if (!questions.length) notFound();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const lessonHref = `/courses/${slug}/lessons/${lessonId}`;

  return (
    <div className="w-full bg-mint">
      <Container width="prose" className="py-8 md:py-12">
        <Breadcrumb items={[{ label: data.course.title, href: `/courses/${slug}` }, { label: data.lesson.title, href: lessonHref }, { label: "Quiz" }]} />
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Quiz: {data.lesson.title}</h1>
        <p className="mt-2 text-muted">{questions.length} questions · multiple choice and assertion-reason</p>
        <div className="mt-8">
          <QuizRunner lessonId={lessonId} questions={questions} notesHref={`${lessonHref}#notes`} loggedIn={Boolean(user)} />
        </div>
      </Container>
    </div>
  );
}
