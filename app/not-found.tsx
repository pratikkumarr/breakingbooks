import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-h-[60vh]">
      <h1 className="text-4xl font-bold tracking-tight text-foreground mb-4">404 — Page not found</h1>
      <p className="text-muted text-lg mb-8 max-w-md">
        The page may have moved or been removed.
      </p>
      <Link 
        href="/" 
        className="inline-flex items-center justify-center rounded-md bg-accent px-6 py-3 text-sm font-medium text-background hover:opacity-90 transition-all duration-200"
      >
        Return Home
      </Link>
    </div>
  );
}
