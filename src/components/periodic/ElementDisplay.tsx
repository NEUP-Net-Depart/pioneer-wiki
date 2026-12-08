"use client";

import {
  useRef,
  type CSSProperties,
  type ComponentPropsWithoutRef,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Link from "next/link";
import { ArrowUpRight, Radiation, X } from "lucide-react";
import type { Lang, Localized } from "@/lib/model/types";
import { families } from "@/lib/periodic/catalogue";
import { hasNoStableIsotope, lineColor, spectrumLines } from "@/lib/periodic/spectra";
import { moveElementFocus } from "./moveElementFocus";
import "./element-display.css";

export const tiles = families.flatMap((family) =>
  family.elements.map((element) => {
    const lines = spectrumLines(element.symbol);
    const colors = lines.map(lineColor);
    const light = colors.length
      ? ({
          "--line-a": colors[0],
          "--line-b": colors[1] ?? colors[0],
          "--line-c": colors[2] ?? colors[1] ?? colors[0],
        } as CSSProperties)
      : {};
    return { element, family, lines, light, radioactive: hasNoStableIsotope(element.number) };
  }),
);

export type Tile = (typeof tiles)[number];

export const tileBySymbol = new Map(tiles.map((tile) => [tile.element.symbol, tile]));

export function ElementTile({
  tile,
  lang,
  className = "",
  ...button
}: {
  tile: Tile;
  lang: Lang;
} & ComponentPropsWithoutRef<"button">) {
  const { element, light, radioactive } = tile;
  return (
    <button
      {...button}
      type="button"
      className={className ? "oc-tile " + className : "oc-tile"}
      style={{ ...light, gridColumn: element.column + 1, gridRow: element.row + (element.row > 7 ? 2 : 1) }}
      data-symbol={element.symbol}
      data-slot={element.column + "-" + element.row}
      data-radioactive={radioactive || undefined}
      aria-label={`${element.number} · ${element.symbol} ${element.name[lang]} · ${element.topic[lang]}${radioactive ? (lang === "zh" ? " · 放射性" : " · radioactive") : ""}`}
      onKeyDown={(event) => moveElementFocus(event, element)}
    >
      <small>{element.number}</small>
      {radioactive && <Radiation className="oc-tile-decay" aria-hidden="true" />}
      <b>{element.symbol}</b>
    </button>
  );
}

// A few thick, nearly straight tracks and finer curved secondaries share an emission site.
const typeTracks = [
  "M 2 73 C 34 65 94 40 160 12",
  "M 7 72 Q 53 60 107 50 T 192 45",
  "M 11 73 C 56 72 94 79 123 92",
  "M 16 68 Q 46 55 65 32 T 81 7",
  "M 64 51 Q 86 40 102 23",
  "M 10 75 Q 38 79 63 92 T 93 101",
];
const edgeTracks = [
  "M 316 137 Q 336 125 351 105 T 358 90",
  "M 316 136 Q 336 133 353 125",
  "M 307 149 Q 331 151 344 161",
  "M 60 1 Q 48 -10 29 -21",
  "M 63 2 Q 62 -10 52 -25",
  "M 3 275 Q -12 284 -28 282",
];

function ChamberTracks({ origin }: { origin: "type" | "rim" | "edge" }) {
  const edge = origin === "edge";
  return (
    <svg
      className={"oc-tracks oc-" + origin + "-tracks"}
      aria-hidden="true"
      viewBox={edge ? "0 0 320 360" : "0 0 200 108"}
      preserveAspectRatio="none"
    >
      {(edge ? edgeTracks : typeTracks).map((d, i) => (
        <g
          key={d}
          className="oc-track"
          style={{ "--phase": [-0.6, -2.1, -3.6, -1.05, -3.2, -1.7][i] + "s" } as CSSProperties}
        >
          <path d={d} className="oc-drops" />
          <path d={d} className="oc-condensation" pathLength="1" />
          <path d={d} className="oc-particle-head" pathLength="1" />
        </g>
      ))}
    </svg>
  );
}

/** Both translations occupy one grid cell so longer lines reserve their space in either language. */
function AtlasText({ text, lang }: { text: Localized; lang: Lang }) {
  return (
    <span className="oc-localized">
      <span lang="zh-CN" aria-hidden={lang !== "zh"}>
        {text.zh}
      </span>
      <span lang="en" aria-hidden={lang !== "en"}>
        {text.en}
      </span>
    </span>
  );
}

export function ElementCard({
  tile,
  lang,
  id,
  onClose,
  closeRef,
  topicHref,
  headingRef,
  returnOnSymbol = false,
}: {
  tile: Tile;
  lang: Lang;
  id: string;
  onClose: () => void;
  closeRef?: React.RefObject<HTMLButtonElement | null>;
  topicHref?: string;
  returnOnSymbol?: boolean;
  headingRef?: React.RefObject<HTMLHeadingElement | null>;
}) {
  const { element, family, lines, light, radioactive } = tile;
  const zh = lang === "zh";
  const glyph = useRef<HTMLSpanElement>(null);

  function reflect(e: ReactPointerEvent<HTMLElement>) {
    const ink = glyph.current;
    if (
      !ink ||
      document.documentElement.dataset.appearance === "dark" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const card = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - card.left) / card.width));
    const y = Math.max(0, Math.min(1, (e.clientY - card.top) / card.height));
    ink.dataset.tilted = "";
    ink.style.setProperty("--foil-x", (14 + x * 72).toFixed(1) + "%");
    ink.style.setProperty("--foil-angle", (94 + y * 40).toFixed(1) + "deg");
  }

  const symbol = (
    <span className="oc-type" ref={glyph}>
      <span className="oc-plain-ink">{element.symbol}</span>
      <span className="oc-foil-ink" aria-hidden="true">
        {element.symbol}
      </span>
    </span>
  );

  return (
    <section
      id={id}
      aria-labelledby={id + "-topic"}
      className="oc-atlas-front"
      data-side={element.column > 10 ? "left" : "right"}
      data-element={element.symbol}
      onPointerMove={reflect}
      onPointerDown={reflect}
      data-radioactive={radioactive || undefined}
      style={light}
    >
      <span aria-hidden="true" className="oc-lit-rim" />
      {radioactive && <ChamberTracks origin="edge" />}
      <div className="oc-card-head">
        <AtlasText lang={lang} text={family.field} />
        <button ref={closeRef} type="button" onClick={onClose} aria-label={zh ? "收起元素卡" : "Close element card"}>
          <X size={17} aria-hidden="true" />
          <AtlasText lang={lang} text={{ zh: "收起", en: "Close" }} />
        </button>
      </div>
      <div className="oc-card-body">
        <div className="oc-atomic-line">
          <span>{element.number}</span>
          {radioactive && (
            <span className="oc-radioactive" title={zh ? "无稳定同位素" : "No stable isotopes"}>
              <Radiation size={16} aria-hidden="true" />
              <AtlasText lang={lang} text={{ zh: "放射性", en: "Radioactive" }} />
            </span>
          )}
        </div>
        <div className="oc-specimen">
          {returnOnSymbol ? (
            <button
              className="atlas-symbol-back"
              type="button"
              onClick={onClose}
              aria-label={zh ? `${element.symbol} · 回到家族` : `${element.symbol} · Return to family`}
            >
              {symbol}
            </button>
          ) : (
            symbol
          )}
          {radioactive && (
            <div className="oc-track-field">
              <ChamberTracks origin="type" />
              <ChamberTracks origin="rim" />
            </div>
          )}
        </div>
        <span className="oc-element-name">
          <AtlasText lang={lang} text={element.name} />
        </span>
        <h3 id={id + "-topic"} ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
          {topicHref ? (
            <Link className="oc-topic-link" href={topicHref}>
              <AtlasText lang={lang} text={element.topic} />
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          ) : (
            <AtlasText lang={lang} text={element.topic} />
          )}
        </h3>
        <p>
          <AtlasText lang={lang} text={element.section} />
        </p>
      </div>
      <div className="oc-spectrum">
        <AtlasText lang={lang} text={{ zh: "可见谱线", en: "Visible lines" }} />
        {lines.length ? (
          <span className="oc-wavelengths">
            {lines.map((nm) => (
              <span key={nm}>
                <i aria-hidden="true" style={{ backgroundColor: lineColor(nm) }} />
                {nm.toFixed(1)}
              </span>
            ))}{" "}
            nm
          </span>
        ) : (
          <AtlasText lang={lang} text={{ zh: "参考库暂无观测值", en: "No observations in source" }} />
        )}
      </div>
    </section>
  );
}
