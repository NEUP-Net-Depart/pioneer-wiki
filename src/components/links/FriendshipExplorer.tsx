"use client";

import { createContext, useContext, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";
import { formatDate } from "@/lib/format";
import type { FriendLink } from "@/lib/model/types";
import type { TerritoryKind } from "@/lib/links/chart";

type Location = { x: number; y: number; grid: string };
type Territory = { seat: number; kind: TerritoryKind; link: FriendLink | null; wide: Location; tall: Location };

const ExplorerContext = createContext<{
  selected: number | null;
  inspect: (seat: number) => void;
  highlight: (seat: number | null) => void;
} | null>(null);

export function TerritoryButton({
  seat,
  kind,
  name,
  children,
}: {
  seat: number;
  kind: TerritoryKind;
  name: string;
  children: ReactNode;
}) {
  const explorer = useContext(ExplorerContext)!;
  const pressed = explorer.selected === seat;
  return (
    <g
      role="button"
      tabIndex={explorer.selected === null || pressed ? 0 : -1}
      data-slot={seat}
      data-kind={kind}
      className="pw-chart-place"
      aria-label={name}
      aria-pressed={pressed}
      onPointerEnter={(event) => event.pointerType === "mouse" && explorer.highlight(seat)}
      onPointerLeave={() => explorer.highlight(null)}
      onFocus={() => explorer.highlight(seat)}
      onBlur={() => explorer.highlight(null)}
      onClick={() => explorer.inspect(seat)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          explorer.inspect(seat);
        }
      }}
    >
      {children}
    </g>
  );
}

// Keep the pole at the centre unless that would push a sheet edge into the viewport.
function offset(fraction: number, scale: number) {
  return Math.max(1 - scale, Math.min(0, 0.5 - fraction * scale)) * 100 + "%";
}

export function FriendshipExplorer({
  territories,
  register,
  children,
}: {
  territories: Territory[];
  register: ReactNode;
  children: ReactNode;
}) {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [seat, setSeat] = useState<number | null>(null);
  const [hover, highlight] = useState<number | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const place = territories.find((t) => t.seat === seat);
  const link = place?.link;
  const scale = place ? 2.65 : 1;
  const close = () => {
    if (place) {
      const buttons = scene.current?.querySelectorAll<SVGElement>(`[role="button"][data-slot="${place.seat}"]`);
      Array.from(buttons ?? [])
        .find((button) => button.getClientRects().length)
        ?.focus({ preventScroll: true });
    }
    setSeat(null);
    highlight(null);
  };
  const inspect = (value: number) => {
    if (value === seat) close();
    else setSeat(value);
  };
  const count = territories.filter((t) => t.link).length;
  const intro = zh
    ? "从先锋维基的本港出发，沿海岸拜访我们的友邻。每一片着色的疆域，都通向一座独立的知识站点。"
    : "Set out from Pioneer Wiki’s home port and follow the coast to our neighbours. Each coloured territory leads to a different place to learn.";
  const description =
    link?.description[lang] ??
    (place?.kind === "home"
      ? zh
        ? "这里是先锋维基的本港。友邻从港边向外落脚，结识的先后也留在了这张海图上。"
        : "This is Pioneer Wiki’s home port. The territories spread out from here in the order our neighbours joined."
      : place?.kind === "next"
        ? zh
          ? "下一位与先锋维基互换友链的邻居，会在这片疆域落脚。"
          : "This territory is reserved for the next site to exchange links with Pioneer Wiki."
        : zh
          ? "这片海岸还没有站点入驻。随着新友邻到来，空白处会陆续添上地名。"
          : "This stretch of coast is still uncharted. New names will appear here as more neighbours arrive.");
  const name =
    link?.name[lang] ??
    (place?.kind === "home" ? (zh ? "先锋维基本港" : "Home port") : zh ? "未勘之地" : "Uncharted land");
  const cameraStyle = {
    "--map-scale": scale,
    "--wide-x": offset(place?.wide.x ?? 0.5, scale),
    "--wide-y": offset(place?.wide.y ?? 0.5, scale),
    "--tall-x": offset(place?.tall.x ?? 0.5, scale),
    "--tall-y": offset(place?.tall.y ?? 0.5, scale),
    ...(place && { [`--lit-${place.seat}`]: 1 }),
    ...(hover !== null && { [`--lit-${hover}`]: 1 }),
  } as CSSProperties;

  return (
    <ExplorerContext.Provider value={{ selected: place?.seat ?? null, inspect, highlight }}>
      <div
        ref={scene}
        className="oc-scene oc-friend-map"
        data-focused={!!place}
        style={cameraStyle}
        onKeyDown={(event) => {
          if (event.key === "Escape" && place) {
            event.preventDefault();
            close();
          }
        }}
      >
        <div className="oc-ui-head">
          <strong>{zh ? "友邻疆域" : "Friendly lands"}</strong>
          {place ? (
            <button type="button" onClick={close}>
              <ArrowUpLeft size={15} />
              {zh ? "返回全图" : "Full map"}
            </button>
          ) : (
            <span>
              {count} {zh ? "处友邻疆域" : "neighbouring territories"}
            </span>
          )}
        </div>
        <div className="oc-map-window" data-part="links">
          {children}
        </div>
        {place && (
          <div className="oc-map-record">
            <div>
              <small>
                {zh ? "图格" : "Square"} <span className="oc-grid-wide">{place.wide.grid}</span>
                <span className="oc-grid-tall">{place.tall.grid}</span>
              </small>
              <strong>{name}</strong>
            </div>
            {link ? (
              <div>
                <small>
                  {zh ? "结交于" : "Neighbours since"} <time dateTime={link.since}>{formatDate(link.since, lang)}</time>
                </small>
                <a href={link.url} target="_blank" rel="noreferrer">
                  {zh ? "访问站点" : "Visit site"} <ArrowUpRight size={15} />
                </a>
              </div>
            ) : (
              place.kind !== "home" && (
                <Link href="/forum">
                  {zh ? "申请友链" : "Suggest a site"} <ArrowUpRight size={15} />
                </Link>
              )
            )}
          </div>
        )}
      </div>
      <aside className="oc-note" data-friend-note="">
        <p aria-live="polite" aria-atomic="true">
          {place ? (
            <>
              {name}
              <span>{(zh ? "。" : " — ") + description}</span>
            </>
          ) : (
            intro
          )}
        </p>
        {register}
      </aside>
    </ExplorerContext.Provider>
  );
}
