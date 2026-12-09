"use client";

import { ViewTransition } from "react";
import { usePathname } from "next/navigation";

/** Turn the page on pathname changes and keep same-page interactions in place. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const turn = { "nav-back": "pw-page-back", default: "pw-page" };
  return (
    <ViewTransition key={pathname} enter={turn} exit={turn} default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
