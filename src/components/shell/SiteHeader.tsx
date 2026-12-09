"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode, type RefObject } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";
import { destinations } from "@/lib/orbit/projection";
import type { PartId } from "@/lib/parts";
import { useOrbitNavigation } from "@/components/orbit/useOrbitNavigation";
import { AppearanceToggle } from "./Appearance";
import { LanguageToggle } from "./LanguageToggle";
import { SearchTrigger } from "./SearchTrigger";

const AccountMenu = createContext<ReactNode>(null);

/** The home mounts its header beside the interactive planet. Inner pages use the docked header. */
export function SiteNavigationLayout({ accountMenu, children }: { accountMenu: ReactNode; children: ReactNode }) {
  const pathname = usePathname();
  return (
    <AccountMenu.Provider value={accountMenu}>
      {pathname !== "/" && <SiteHeader key={pathname} />}
      {children}
    </AccountMenu.Provider>
  );
}

export function SiteHeader({
  stage,
  active,
  onHighlight,
}: {
  stage?: RefObject<HTMLDivElement | null>;
  active?: PartId | null;
  onHighlight?: (id: PartId | null, locate?: boolean) => void;
}) {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const section = usePathname().split("/")[1];
  const currentPart = ["museum", "entries", "domains", "families", "categories", "editor"].includes(section)
    ? "wiki"
    : section;
  const accountMenu = useContext(AccountMenu);
  const navigation = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  useOrbitNavigation(navigation, stage);

  useEffect(() => {
    const close = (e: globalThis.PointerEvent) => {
      if (menu.current?.open && e.target instanceof Node && !menu.current.contains(e.target)) menu.current.open = false;
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  function quickLink(stop: (typeof destinations)[number]) {
    return (
      <Link
        key={stop.id}
        data-quick={stop.id}
        data-lit={active === stop.id || undefined}
        href={stop.href}
        aria-current={currentPart === stop.id ? "page" : undefined}
        onClick={() => {
          if (menu.current) menu.current.open = false;
        }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") onHighlight?.(stop.id, true);
        }}
        onPointerLeave={() => onHighlight?.(null)}
        onFocus={() => onHighlight?.(stop.id, true)}
        onBlur={() => onHighlight?.(null)}
      >
        {stop.name[lang]}
      </Link>
    );
  }

  return (
    <header
      className="orbit-nav"
      ref={navigation}
      data-inner={stage ? undefined : ""}
      data-reading-shell={stage ? undefined : ""}
      data-docked={stage ? undefined : ""}
    >
      <nav className="orbit-wing orbit-left" aria-label={zh ? "栏目目录" : "Directory"}>
        {destinations.slice(0, 3).map(quickLink)}
      </nav>
      <details
        className="orbit-mobile-menu"
        ref={menu}
        onKeyDown={(e) => {
          if (e.key === "Escape" && menu.current) {
            menu.current.open = false;
            menu.current.querySelector("summary")?.focus();
          }
        }}
      >
        <summary>
          <Menu size={18} />
          {zh ? "目录" : "Menu"}
        </summary>
        <nav aria-label={zh ? "栏目目录" : "Directory"}>
          {destinations.map(quickLink)}
          <LanguageToggle />
        </nav>
      </details>
      <div className="orbit-wing orbit-right">
        <nav aria-label={zh ? "社区栏目" : "Community"}>{destinations.slice(3).map(quickLink)}</nav>
        <div className="orbit-tools">
          <SearchTrigger compact />
          <AppearanceToggle />
          <LanguageToggle className="orbit-desktop-lang" />
          {accountMenu}
        </div>
      </div>
    </header>
  );
}
