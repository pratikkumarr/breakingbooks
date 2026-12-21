import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Flashcards } from "@/components/study/Flashcards";
import { buttonStyles } from "@/components/ui/button-styles";
import { getPublicLesson } from "@/lib/lesson-data";
import { getLessonNotes, getLessonQuestions } from "@/lib/study-data";
import { keyTerms, parseNotes } from "@/lib/notes";

type Props = { params: Promise<{ slug: string; lessonId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, lessonId } = await params;
  const data = await getPublicLesson(slug, lessonId);
  if (!data) return { title: "Flashcards not found", robots: { index: false } };
  return {
    title: `${data.lesson.title}: Flashcards`,
    description: `Key terms and definitions for ${data.lesson.title} as flip cards for quick revision.`,
    alternates: { canonical: `/courses/${encodeURIComponent(slug)}/lessons/${encodeURIComponent(lessonId)}/flashcards` },
  };
}

export default async function FlashcardsPage({ params }: Props) {
  const { slug, lessonId } = await params;
  const data = await getPublicLesson(slug, lessonId);
  if (!data) notFound();
  const [notes, questions] = await Promise.all([getLessonNotes(lessonId), getLessonQuestions(lessonId)]);
  const terms = keyTerms(parseNotes(notes));
  if (terms.length < 4) notFound();
  const lessonHref = `/courses/${slug}/lessons/${lessonId}`;

  return (
    <div className="w-full bg-marigold-soft">
      <Container width="prose" className="py-8 md:py-12">
        <Breadcrumb items={[{ label: data.course.title, href: `/courses/${slug}` }, { label: data.lesson.title, href: lessonHref }, { label: "Flashcards" }]} />
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Flashcards: {data.lesson.title}</h1>
        <p className="mt-2 text-marigold-ink">Say the meaning out loud, then flip to check. Mark the ones you know.</p>
        <div className="mt-8">
          <Flashcards terms={terms} storageKey={`bb:flash:${lessonId}`} />
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={`${lessonHref}#notes`} className={buttonStyles({ variant: "secondary" })}>Back to the notes</Link>
          {questions.length > 0 && <Link href={`${lessonHref}/quiz`} className={buttonStyles()}>Take the quiz</Link>}
        </div>
      </Container>
    </div>
  );
}
