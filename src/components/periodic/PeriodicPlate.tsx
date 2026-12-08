import Image from "next/image";
import {
  Fragment,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { Lang } from "@/lib/model/types";
import { families, type AtlasFamily, type AtlasElement } from "@/lib/periodic/catalogue";

export interface Target {
  family: AtlasFamily;
  anchor: AtlasElement;
}

export interface Selection extends Target {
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
    "--ink-delay": `${column * 7 + row * 8}ms`,
  } as CSSProperties;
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
  const instrument = useRef<HTMLDivElement>(null);
  const masthead = useRef<HTMLDivElement>(null);
  const beam = useRef<SVGLineElement>(null);
  const [preview, setPreview] = useState<Target | null>(null);
  const [tabStop, setTabStop] = useState("H");
  const subject = selection ?? preview;
  const mark = subject?.anchor;
  const visibleElement = selection?.element ?? mark;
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
      const head = masthead.current;
      const loupe = instrument.current;
      if (head && loupe && beam.current) {
        beam.current.setAttribute("x1", String(head.offsetLeft + loupe.offsetLeft + loupe.offsetWidth * 0.38));
        beam.current.setAttribute("y1", String(head.offsetTop + loupe.offsetTop + loupe.offsetHeight * 0.28));
        beam.current.setAttribute("x2", String(x));
        beam.current.setAttribute("y2", String(y));
      }
      if (!selection) {
        board.style.transform = "";
        return;
      }
      // Measure the untransformed tile so repeated zooms and resizes never compound.
      frame.scrollLeft = 0;
      const compact = window.matchMedia("(max-width: 760px)").matches;
      const scale = selection.element ? 2.85 : 1.42;
      const tx = frame.clientWidth * (compact ? 0.5 : 0.26) - scale * x;
      const ty = frame.clientHeight * 0.5 - scale * y;
      board.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    }
    compose();
    const observer = new ResizeObserver(compose);
    observer.observe(frame);
    observer.observe(board);
    return () => observer.disconnect();
  }, [selection, mark]);

  function point(event: PointerEvent<HTMLDivElement>) {
    if (
      selection ||
      event.pointerType !== "mouse" ||
      !instrument.current ||
      !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches
    )
      return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    instrument.current.style.transform = `translate3d(${x * 13}px, ${y * 8}px, 0) rotate(${x * 6}deg)`;
  }

  function previewTile(family: AtlasFamily, element: AtlasElement) {
    if (!selection) setPreview({ family, anchor: element });
  }

  function step(event: KeyboardEvent<HTMLButtonElement>, element: AtlasElement) {
    const direction = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[event.key];
    if (!direction) return;
    event.preventDefault();
    let column = element.column;
    let row = element.row;
    while (column >= 1 && column <= 18 && row >= 1 && row <= 9) {
      column += direction[0];
      row += direction[1];
      const next = mesh.current?.querySelector<HTMLButtonElement>(`[data-slot="${column}-${row}"]`);
      if (next) {
        next.focus();
        return;
      }
    }
  }

  return (
    <div ref={viewport} className="atlas-viewport" role="group" aria-label={zh ? "元素周期表" : "Periodic table"}>
      <div
        ref={mesh}
        className="atlas-mesh"
        onPointerMove={point}
        onPointerLeave={() => {
          setPreview(null);
          if (instrument.current) instrument.current.style.transform = "";
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPreview(null);
        }}
        data-lit={active ? "" : undefined}
      >
        <div className="atlas-cartouche" ref={masthead}>
          <div className="atlas-title-block">
            <p className="atlas-edition">
              {zh ? "博物图谱" : "Museum folio"} <span aria-hidden="true">/</span> 118
            </p>
            <h2>{zh ? "知识元素表" : "Periodic Atlas"}</h2>
            <p className="atlas-countertitle" lang={zh ? "en" : "zh-CN"}>
              {zh ? "Periodic Atlas of Knowledge" : "知识元素表"}
            </p>
            <p className="atlas-caption" data-discipline={active?.discipline}>
              {active
                ? active.field[lang]
                : zh
                  ? "悬停辨认领域，点击聚焦"
                  : "Hover to identify a field. Click to focus."}
            </p>
          </div>
          <div className="atlas-instrument" ref={instrument} aria-hidden="true">
            <Image
              src="/periodic/brass-loupe.webp"
              width={640}
              height={640}
              sizes="(max-width: 760px) 106px, 170px"
              unoptimized
              alt=""
              draggable={false}
            />
            <span className="atlas-glass" data-discipline={active?.discipline}>
              {visibleElement?.symbol ?? "P"}
            </span>
          </div>
        </div>
        <svg className="atlas-sightline" data-discipline={active?.discipline} aria-hidden="true">
          <line ref={beam} x1="0" y1="0" x2="0" y2="0" />
        </svg>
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
                <button
                  key={element.symbol}
                  type="button"
                  className="atlas-tile"
                  style={gridPosition(element.column, element.row)}
                  data-slot={`${element.column}-${element.row}`}
                  data-symbol={element.symbol}
                  data-discipline={family.discipline}
                  data-active={lit || undefined}
                  data-target={mark?.number === element.number || undefined}
                  tabIndex={!selection && tabStop === element.symbol ? 0 : -1}
                  aria-label={`${element.number} · ${element.symbol} ${element.name[lang]} · ${element.topic[lang]}`}
                  onKeyDown={(event) => step(event, element)}
                  onFocus={() => {
                    setTabStop(element.symbol);
                    previewTile(family, element);
                  }}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") previewTile(family, element);
                  }}
                  onClick={() => onChoose(family, element)}
                >
                  <span className="atlas-atomic">{element.number}</span>
                  <strong>{element.symbol}</strong>
                  <span className="atlas-chemical">{element.name[lang]}</span>
                </button>
              ))}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
