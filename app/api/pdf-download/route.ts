import { NextRequest, NextResponse } from "next/server";
import { isLessonStorageUrl, parseHttpsUrl } from "@/lib/lesson-resources";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const url = parseHttpsUrl(searchParams.get("url") ?? "");
  if (!url || !isLessonStorageUrl(url)) {
    return new NextResponse("A public lesson PDF URL is required", { status: 400 });
  }

  const storedFilename = decodeURIComponent(url.pathname.split("/").at(-1) ?? "");
  const cleanFilename = (searchParams.get("filename") || storedFilename)
    .replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, 180)
    .toWellFormed() || "lesson";
  const filename = /\.pdf$/i.test(cleanFilename) ? cleanFilename : cleanFilename + ".pdf";
  const fallback = filename.replace(/[^ -~]/g, "_");
  const encoded = encodeURIComponent(filename).replace(/['()*]/g, (char) =>
    "%" + char.charCodeAt(0).toString(16).toUpperCase(),
  );

  let response: Response;
  try {
    response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(30_000) });
  } catch {
    return new NextResponse("Could not retrieve the lesson PDF", { status: 502 });
  }

  if (!response.ok) return new NextResponse("Lesson PDF unavailable", { status: response.status === 404 ? 404 : 502 });

  const type = response.headers.get("content-type")?.split(";")[0];
  if (!response.body || (type !== "application/pdf" && type !== "application/octet-stream")) {
    return new NextResponse("The resource is not a PDF", { status: 502 });
  }

  return new NextResponse(response.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${fallback}"; filename*=UTF-8''${encoded}`,
      "Cache-Control": "private, max-age=60",
    },
  });
}
