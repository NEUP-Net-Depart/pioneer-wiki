import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { Lang } from "@/lib/model/types";
import { families, type AtlasFamily, type AtlasElement } from "@/lib/periodic/catalogue";

import { ElementTile, tileBySymbol } from "./ElementDisplay";

export interface Target {
  family: AtlasFamily;
  anchor: AtlasElement;
}

export interface Selection extends Target {
  pending?: AtlasElement;
  element?: AtlasElement;
}

export function groupLabel(family: AtlasFamily, lang: Lang) {
  if (typeof family.group !== "number") return family.name[lang];
  return lang === "zh" ? `第 ${family.group} 族 · ${family.name.zh}` : `Group ${family.group} · ${family.name.en}`;
}

function gridPosition(column: number, row: number): CSSProperties {
  // The header and the period-number gutter each occupy one track.
  // A narrow spacer separates the detached series from period seven.
  return {
    gridColumn: column + 1,
    gridRow: row + (row > 7 ? 2 : 1),
  };
}

function middle(family: AtlasFamily) {
  return family.elements[Math.floor((family.elements.length - 1) / 2)];
}

interface Props {
  lang: Lang;
  selection: Selection | null;
  onChoose: (family: AtlasFamily, element?: AtlasElement) => void;
}

export function PeriodicPlate({ lang, selection, onChoose }: Props) {
  const zh = lang === "zh";
  const viewport = useRef<HTMLDivElement>(null);
  const mesh = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<Target | null>(null);
  const [tabStop, setTabStop] = useState("H");
  const subject = selection ?? preview;
  const mark = selection?.anchor;
  const focused = selection?.element;
  const active = subject?.family;

  useLayoutEffect(() => {
    const frame = viewport.current;
    const board = mesh.current;
    if (!frame || !board) return;
    function compose() {
      if (!frame || !board || !frame.clientWidth) return;
      const tile = mark && board.querySelector<HTMLElement>(`[data-symbol="${mark.symbol}"]`);
      if (!tile) {
        board.style.transform = "";
        return;
      }
      const x = tile.offsetLeft + tile.offsetWidth / 2;
      const y = tile.offsetTop + tile.offsetHeight / 2;
      // Measure the untransformed tile so repeated zooms and resizes never compound.
      frame.scrollLeft = 0;
      const compact = window.matchMedia("(max-width: 760px)").matches;
      const scale = focused ? 2.85 : 1.42;
      const tx = frame.clientWidth * (compact ? 0.5 : 0.26) - scale * x;
      const ty = frame.clientHeight * 0.5 - scale * y;
      board.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    }
    compose();
    const observer = new ResizeObserver(compose);
    observer.observe(frame);
    observer.observe(board);
    return () => observer.disconnect();
  }, [mark, focused]);

  function previewTile(family: AtlasFamily, element: AtlasElement) {
    if (!selection) setPreview({ family, anchor: element });
  }

  return (
    <div ref={viewport} className="atlas-viewport" role="group" aria-label={zh ? "元素周期表" : "Periodic table"}>
      <div
        ref={mesh}
        className="atlas-mesh"
        onPointerLeave={() => setPreview(null)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPreview(null);
        }}
        data-lit={active ? "" : undefined}
      >
        <div
          className="atlas-cartouche oc-atlas-readout"
          aria-hidden="true"
          style={preview && !selection ? tileBySymbol.get(preview.anchor.symbol)?.light : undefined}
        >
          {preview && !selection ? (
            <>
              <span className="oc-readout-symbol">{preview.anchor.symbol}</span>
              <div>
                <small>{preview.family.field[lang]}</small>
                <strong>{preview.anchor.topic[lang]}</strong>
              </div>
            </>
          ) : (
            <div>
              <strong>{zh ? "知识元素周期表" : "Periodic Atlas of Knowledge"}</strong>
              <small>{zh ? "选择家族，再探索元素专题" : "Choose a family, then explore its topics"}</small>
            </div>
          )}
        </div>
        {Array.from({ length: 7 }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="atlas-axis atlas-period"
            style={{ gridColumn: 1, gridRow: i + 2 }}
          >
            {i + 1}
          </span>
        ))}
        {families.map((family) => {
          const numeric = typeof family.group === "number";
          const headTarget = middle(family);
          const lit = active?.group === family.group;
          return (
            <Fragment key={family.group}>
              <button
                type="button"
                className={numeric ? "atlas-axis atlas-group" : "atlas-series"}
                tabIndex={selection ? -1 : 0}
                style={
                  numeric
                    ? { gridColumn: Number(family.group) + 1, gridRow: 1 }
                    : { gridColumn: "1 / 4", gridRow: family.group === "Ln" ? 10 : 11 }
                }
                aria-label={`${groupLabel(family, lang)} · ${family.field[lang]}`}
                data-discipline={family.discipline}
                data-active={lit || undefined}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") previewTile(family, headTarget);
                }}
                onFocus={() => previewTile(family, headTarget)}
                onClick={() => onChoose(family)}
              >
                {numeric ? family.group : family.name[lang]}
                {!numeric && <span aria-hidden="true"> ↗</span>}
              </button>
              {!numeric && (
                <button
                  type="button"
                  className="atlas-series-ref"
                  style={gridPosition(3, family.group === "Ln" ? 6 : 7)}
                  tabIndex={selection ? -1 : 0}
                  data-discipline={family.discipline}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") previewTile(family, headTarget);
                  }}
                  onFocus={() => previewTile(family, headTarget)}
                  onClick={() => onChoose(family)}
                  aria-label={groupLabel(family, lang)}
                >
                  {family.group === "Ln" ? "57–71" : "89–103"}
                  <span aria-hidden="true">↓</span>
                </button>
              )}
              {family.elements.map((element) => (
                <ElementTile
                  key={element.symbol}
                  tile={tileBySymbol.get(element.symbol)!}
                  lang={lang}
                  className="atlas-tile"
                  data-active={lit || undefined}
                  aria-expanded={focused === element}
                  aria-pressed={selection && !focused ? selection.pending === element : undefined}
                  aria-controls={focused === element ? "atlas-inspector" : undefined}
                  tabIndex={!selection && tabStop === element.symbol ? 0 : -1}
                  onFocus={() => {
                    setTabStop(element.symbol);
                    previewTile(family, element);
                  }}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") previewTile(family, element);
                  }}
                  onClick={() => onChoose(family, element)}
                />
              ))}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
