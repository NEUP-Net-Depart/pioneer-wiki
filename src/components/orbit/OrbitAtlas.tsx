"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { museumIntroduction, topicIntroductions } from "@/lib/periodic/introductions";
import { useI18n } from "@/lib/i18n/client";
import { ElementCard, ElementTile, tiles, type Tile } from "@/components/periodic/ElementDisplay";

export function OrbitAtlas({ children }: { children?: React.ReactNode }) {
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
  const introduction = selected ? topicIntroductions[selected.element.symbol] : museumIntroduction;

  useEffect(() => {
    if (!selected) return;
    if (focusCard.current) closer.current?.focus({ preventScroll: true });
    function dismiss(e: PointerEvent) {
      // Global controls (including the mobile menu used to reach language) operate alongside the open atlas.
      if (
        e.target instanceof Element &&
        !region.current?.contains(e.target) &&
        !e.target.closest(".orbit-nav, [data-museum-note]")
      ) {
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
    <>
      <div
        className="oc-scene oc-atlas element-display"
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
            <Link href="/museum#contents" className="oc-topic-link">
              {zh ? "完整周期表" : "Full periodic table"}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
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
                  <ElementTile
                    key={element.number}
                    tile={tile}
                    lang={lang}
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
                    onClick={(e) => {
                      opener.current = e.currentTarget;
                      focusCard.current = e.detail === 0;
                      setSelected(selected === tile ? null : tile);
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
        {selected && (
          <ElementCard
            key={selected.element.symbol}
            tile={selected}
            topicHref={`/museum?element=${selected.element.symbol}#contents`}
            lang={lang}
            id={id}
            onClose={close}
            closeRef={closer}
          />
        )}
      </div>
      <aside className="oc-note" data-museum-note>
        <p aria-live="polite" aria-atomic="true">
          {introduction[lang]}
        </p>
        {children}
      </aside>
    </>
  );
}
