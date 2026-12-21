import type { ReactNode } from "react";

const widths = { narrow: "max-w-xl", prose: "max-w-3xl", default: "max-w-6xl", wide: "max-w-7xl" } as const;

export function Container({ children, width = "default", className = "" }: { children: ReactNode; width?: keyof typeof widths; className?: string }) {
  return <div className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${widths[width]} ${className}`}>{children}</div>;
}
