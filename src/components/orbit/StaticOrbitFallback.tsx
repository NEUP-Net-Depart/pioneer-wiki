"use client";

import { usePathname } from "next/navigation";
import { PARTS } from "@/lib/parts";
import type { Lang } from "@/lib/model/types";

/** React reveals streamed route segments with an inline script. A native directory
 * in the outer loading shell remains operable when that script cannot run. */
export function StaticOrbitFallback({ lang }: { lang: Lang }) {
  const pathname = usePathname();
  if (pathname !== "/dev/orbit") return null;
  const zh = lang === "zh";
  const link = (part: (typeof PARTS)[number]) => (
    <a href={part.id === "wiki" ? "/#contents" : part.href} key={part.id} data-quick={part.id}>
      {part.name[lang]}
    </a>
  );
  return (
    <noscript>
      <style>{`[data-archive-loading]{display:none!important}`}</style>
      <div className="orbit-demo orbit-static-cover">
        <div className="orbit-nav">
          <nav className="orbit-left orbit-wing" aria-label={zh ? "栏目目录" : "Directory"}>
            {PARTS.slice(0, 3).map(link)}
          </nav>
          <details className="orbit-mobile-menu">
            <summary>{zh ? "目录" : "Menu"}</summary>
            <nav>{PARTS.map(link)}</nav>
          </details>
          <div className="orbit-right orbit-wing">
            <nav>{PARTS.slice(3).map(link)}</nav>
            <a href="/search">{zh ? "检索" : "Search"}</a>
          </div>
        </div>
        <div className="orbit-stage" aria-hidden="true">
          <div className="orbit-fallback" />
        </div>
        <div className="orbit-brand">
          <h1 lang="en">
            Pioneer <em>Wiki</em>
          </h1>
          <p lang="zh-CN">先锋维基</p>
        </div>
        <nav className="orbit-static-directory" aria-label={zh ? "全站目录" : "Site directory"}>
          {PARTS.map(link)}
        </nav>
      </div>
    </noscript>
  );
}
