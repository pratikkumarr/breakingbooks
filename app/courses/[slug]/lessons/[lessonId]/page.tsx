import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { cache } from "react";
import { toggleLessonProgress } from "@/app/courses/actions";
import { FileText, ArrowLeft, Circle, Play } from "lucide-react";
import { MarkCompleteButton } from "@/components/MarkCompleteButton";
import { BookLaunchBanner } from "@/components/BookLaunchBanner";
import { shouldRenderBookBanner } from "@/lib/campaigns";
import { isLessonStorageUrl, parseHttpsUrl } from "@/lib/lesson-resources";

type Resource = { url: URL; label: string };

/**
 * Parse the pdf_url column into a Resource array.
 * Handles three formats stored in the single column:
 *   - JSON array  (new)  : [{"url":"…","label":"…"}]
 *   - Plain URL   (legacy): "https://…"
 *   - Empty / null        : no resources
 */
function parseResources(raw: string | null | undefined): Resource[] {
  const trimmed = raw?.trim();
  if (!trimmed) return [];
  let resources: unknown = [{ url: trimmed, label: "" }];
  if (trimmed.startsWith("[")) {
    try {
      resources = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(resources)) return [];
  return resources.flatMap((resource) => {
    if (typeof resource?.url !== "string") return [];
    const url = parseHttpsUrl(resource.url);
    const label = typeof resource.label === "string" ? resource.label.trim() : "";
    return url ? [{ url, label }] : [];
  });
}

function getYouTubeVideo(raw: string | null) {
  if (!raw) return null;
  const url = parseHttpsUrl(raw);
  if (!url) return null;
  const [, format, pathId] = url.pathname.split("/");
  const host = url.hostname.replace(/^(www|m)\./, "");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = format;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (format === "watch") id = url.searchParams.get("v");
    if (["embed", "v", "shorts", "live"].includes(format)) id = pathId;
  }
  return id && /^[\w-]{11}$/.test(id) ? { id, url: url.href } : null;
}

const getPublicLesson = cache(async (slug: string, lessonId: string) => {
  const supabase = await createClient();
  const { data: course } = await supabase
    .from("courses")
    .select("id, class_level, subject")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (!course) return null;

  const { data: lesson } = await supabase
    .from("lessons")
    .select("id, title, youtube_url, pdf_url")
    .eq("id", lessonId)
    .eq("course_id", course.id)
    .maybeSingle();
  if (!lesson) return null;

  return { lesson, course };
});

type LessonProps = { params: Promise<{ slug: string; lessonId: string }> };

export async function generateMetadata({ params }: LessonProps): Promise<Metadata> {
  const { slug, lessonId } = await params;
  const data = await getPublicLesson(slug, lessonId);
  const lesson = data?.lesson;
  return {
    title: lesson?.title ?? "Lesson Not Found",
    alternates: lesson ? { canonical: `/courses/${encodeURIComponent(slug)}/lessons/${encodeURIComponent(lessonId)}` } : undefined,
    robots: { index: false, follow: true },
  };
}

export default async function LessonViewer({ params }: LessonProps) {
  const { slug, lessonId } = await params;
  const data = await getPublicLesson(slug, lessonId);
  if (!data) notFound();
  const { lesson, course } = data;

  const supabase = await createClient();
  // Check auth and progress
  const { data: { user } } = await supabase.auth.getUser();
  let isCompleted = false;

  if (user) {
    const { data: progress } = await supabase
      .from("lesson_progress")
      .select("completed")
      .eq("user_id", user.id)
      .eq("lesson_id", lessonId)
      .single();
    
    if (progress?.completed) {
      isCompleted = true;
    }
  }

  const handleToggleComplete = async (formData: FormData) => {
    "use server";
    const currentCompleted = formData.get("completed") === "true";
    await toggleLessonProgress(lessonId, !currentCompleted, `/courses/${slug}/lessons/${lessonId}`);
  };

  const video = getYouTubeVideo(lesson.youtube_url);
  const resources = parseResources(lesson.pdf_url);
  const showBookBanner = shouldRenderBookBanner("lessonPages", course);

  return (
    <div className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-8 pt-8">
      <div className="mb-6">
        <Link 
          href={`/courses/${slug}`}
          className="inline-flex items-center text-sm font-medium text-muted hover:text-accent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent rounded-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Course
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 flex flex-col gap-6">
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-background border border-border shadow-md relative group">
            {video ? (
              <a 
                href={video.url}
                target="_blank" 
                rel="noopener noreferrer"
                aria-label={`Watch ${lesson.title} on YouTube (opens in a new tab)`}
                className="block w-full h-full relative"
              >
                <Image
                  src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                  alt=""
                  fill
                  sizes="(max-width: 767px) 100vw, 65vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-colors duration-200">
                  <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center text-background shadow-lg group-hover:scale-110 transition-transform duration-200">
                    <Play className="w-8 h-8 ml-1" fill="currentColor" />
                  </div>
                </div>
              </a>
            ) : (
              <div className="flex items-center justify-center w-full h-full text-muted bg-surface">
                No video available for this lesson.
              </div>
            )}
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{lesson.title}</h1>
            
            {user ? (
              <form action={handleToggleComplete} className="flex items-center">
                <input type="hidden" name="completed" value={String(isCompleted)} />
                <MarkCompleteButton isCompleted={isCompleted} />
              </form>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md min-h-[44px] border border-border bg-background hover:bg-surface text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-200 cursor-pointer"
                title="Log in to track your progress"
              >
                <Circle className="w-5 h-5 text-muted" />
                <span className="text-foreground">Mark Complete</span>
              </Link>
            )}
          </div>
        </div>

        {(resources.length > 0 || showBookBanner) && (
          <div className="w-full md:w-80 shrink-0 flex flex-col gap-6">
            {resources.length > 0 && (
              <div className="bg-surface border border-border rounded-xl p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4">Resources</h2>
                {/* Each download is routed through /api/pdf-download so the browser
                    saves the file as "<label or lesson-title>.pdf" rather than the
                    UUID-based Supabase Storage filename. The `download` attribute
                    alone is ignored by browsers for cross-origin URLs. */}
                <div className="flex flex-col gap-2">
                  {resources.map((resource, i) => {
                    const cardTitle = resource.label || "Lesson PDF";
                    const downloadFilename = resource.label || lesson.title;
                    const canDownload = isLessonStorageUrl(resource.url);
                    const href = canDownload
                      ? `/api/pdf-download?url=${encodeURIComponent(resource.url.href)}&filename=${encodeURIComponent(downloadFilename)}`
                      : resource.url.href;
                    return (
                      <a
                        key={i}
                        href={href}
                        download={canDownload || undefined}
                        target={canDownload ? undefined : "_blank"}
                        rel={canDownload ? undefined : "noopener noreferrer"}
                        className="flex items-center gap-3 p-3 rounded-md border border-border bg-background hover:border-accent group transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <div className="flex items-center justify-center w-10 h-10 rounded bg-surface border border-border group-hover:border-accent group-hover:text-accent text-muted transition-colors duration-200 shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-medium text-foreground group-hover:text-accent transition-colors duration-200 truncate">{cardTitle}</span>
                          <span className="text-xs text-muted">{canDownload ? "Download Resource" : "Open Resource (new tab)"}</span>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}

            <BookLaunchBanner
              placement="lessonPages"
              course={course}
            />
          </div>
        )}

      </div>
    </div>
  );
}
