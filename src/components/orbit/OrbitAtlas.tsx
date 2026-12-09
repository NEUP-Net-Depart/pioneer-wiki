"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Radiation, X } from "lucide-react";
import type { Lang, Localized } from "@/lib/model/types";
import { useI18n } from "@/lib/i18n/client";
import { families } from "@/lib/periodic/catalogue";
import { hasNoStableIsotope, lineColor, spectrumLines } from "@/lib/periodic/spectra";
import { moveElementFocus } from "@/components/periodic/moveElementFocus";

const tiles = families.flatMap((family) =>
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

type Tile = (typeof tiles)[number];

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

function ElementCard({
  tile,
  lang,
  id,
  onClose,
  closeRef,
}: {
  tile: Tile;
  lang: Lang;
  id: string;
  onClose: () => void;
  closeRef: React.RefObject<HTMLButtonElement | null>;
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
          <span className="oc-type" ref={glyph}>
            <span className="oc-plain-ink">{element.symbol}</span>
            <span className="oc-foil-ink" aria-hidden="true">
              {element.symbol}
            </span>
          </span>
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
        <h3 id={id + "-topic"}>
          <AtlasText lang={lang} text={element.topic} />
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

export function OrbitAtlas() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const region = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const focusCard = useRef(false);
  const id = useId();
  const [selected, setSelected] = useState<Tile | null>(null);
  const [preview, setPreview] = useState<Tile | null>(null);
  const [tabStop, setTabStop] = useState("H");
  const readout = selected ?? preview;

  useEffect(() => {
    if (!selected) return;
    if (focusCard.current) closer.current?.focus({ preventScroll: true });
    function dismiss(e: PointerEvent) {
      // Global controls (including the mobile menu used to reach language) operate alongside the open atlas.
      if (e.target instanceof Element && !region.current?.contains(e.target) && !e.target.closest(".orbit-nav")) {
        setSelected(null);
      }
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [selected]);

  function close() {
    setSelected(null);
    opener.current?.focus({ preventScroll: true });
  }

  return (
    <div
      className="oc-scene oc-atlas"
      ref={region}
      role="group"
      aria-label={zh ? "交互元素周期表" : "Interactive periodic table"}
      onKeyDown={(e) => {
        if (e.key === "Escape" && selected) {
          e.preventDefault();
          close();
        }
      }}
    >
      <div className="oc-atlas-back">
        <div className="oc-ui-head">
          <span>{zh ? "博物" : "Museum"}</span>
          <span>{zh ? "知识元素表" : "Periodic atlas"}</span>
        </div>
        <div className="oc-table-scroll">
          <div className="oc-mesh">
            {Array.from({ length: 18 }, (_, i) => (
              <span key={"g" + i} className="oc-axis" aria-hidden="true" style={{ gridColumn: i + 2, gridRow: 1 }}>
                {i + 1}
              </span>
            ))}
            {Array.from({ length: 7 }, (_, i) => (
              <span key={"p" + i} className="oc-axis" aria-hidden="true" style={{ gridColumn: 1, gridRow: i + 2 }}>
                {i + 1}
              </span>
            ))}
            <div className="oc-atlas-readout" aria-hidden="true" style={readout?.light}>
              {readout ? (
                <>
                  <span className="oc-readout-symbol">{readout.element.symbol}</span>
                  <div>
                    <small>{readout.element.name[lang]}</small>
                    <strong>{readout.element.topic[lang]}</strong>
                  </div>
                </>
              ) : (
                <div>
                  <strong>{zh ? "选择一个元素" : "Select an element"}</strong>
                  <small>{zh ? "查看对应的知识专题" : "Explore its knowledge topic"}</small>
                </div>
              )}
            </div>
            {["Ln", "An"].map((name, i) => (
              <span
                key={name}
                className="oc-series"
                aria-hidden="true"
                style={{ gridColumn: "2 / 4", gridRow: i + 10 }}
              >
                {name}
              </span>
            ))}
            {tiles.map((tile) => {
              const { element } = tile;
              return (
                <button
                  key={element.number}
                  type="button"
                  className="oc-tile"
                  style={{
                    ...tile.light,
                    gridColumn: element.column + 1,
                    gridRow: element.row + (element.row > 7 ? 2 : 1),
                  }}
                  data-symbol={element.symbol}
                  data-slot={element.column + "-" + element.row}
                  data-radioactive={tile.radioactive || undefined}
                  aria-label={
                    element.number +
                    " · " +
                    element.symbol +
                    " " +
                    element.name[lang] +
                    " · " +
                    element.topic[lang] +
                    (tile.radioactive ? (zh ? " · 放射性" : " · radioactive") : "")
                  }
                  aria-expanded={selected === tile}
                  aria-controls={selected === tile ? id : undefined}
                  tabIndex={tabStop === element.symbol ? 0 : -1}
                  onFocus={() => {
                    setTabStop(element.symbol);
                    setPreview(tile);
                  }}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "touch") setPreview(tile);
                  }}
                  onKeyDown={(e) => moveElementFocus(e, element)}
                  onClick={(e) => {
                    opener.current = e.currentTarget;
                    focusCard.current = e.detail === 0;
                    setSelected(selected === tile ? null : tile);
                  }}
                >
                  <small>{element.number}</small>
                  {tile.radioactive && <Radiation className="oc-tile-decay" aria-hidden="true" />}
                  <b>{element.symbol}</b>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      {selected && (
        <ElementCard
          key={selected.element.symbol}
          tile={selected}
          lang={lang}
          id={id}
          onClose={close}
          closeRef={closer}
        />
      )}
    </div>
  );
}
