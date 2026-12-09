"use client";

import { ElementCard, tileBySymbol } from "./ElementDisplay";
import { topicIntroductions } from "@/lib/periodic/introductions";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, ChevronRight, List, Table2 } from "lucide-react";
import type { Lang } from "@/lib/model/types";
import { disciplines, families, type AtlasElement, type AtlasFamily, type Discipline } from "@/lib/periodic/catalogue";
import { groupLabel, PeriodicPlate, type Selection } from "./PeriodicPlate";

const subjects = Object.keys(disciplines) as Discipline[];
const compactQuery = "(max-width: 760px)";
function watchCompact(notify: () => void) {
  const query = window.matchMedia(compactQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}
const readCompact = () => window.matchMedia(compactQuery).matches;
const desktop = () => false;

export function PeriodicAtlas({ lang, initialSymbol }: { lang: Lang; initialSymbol?: string }) {
  const zh = lang === "zh";
  const compact = useSyncExternalStore(watchCompact, readCompact, desktop);
  const [mode, setMode] = useState<"table" | "index" | "auto">("auto");
  const [selection, setSelection] = useState<Selection | null>(() => {
    if (initialSymbol) {
      for (const family of families) {
        const element = family.elements.find((item) => item.symbol === initialSymbol);
        if (element) return { family, anchor: element, element };
      }
    }
    return null;
  });
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const indexMode = mode === "index" || (mode === "auto" && compact);
  const family = selection?.family;
  const element = selection?.element;
  const level = element ? "element" : family ? "family" : "overview";
  const path = family
    ? [disciplines[family.discipline][lang], ...(element ? [family.field[lang], element.section[lang]] : [])]
    : [];

  useEffect(() => {
    if (!family) return;
    heading.current?.focus({ preventScroll: true });
    if (root.current && root.current.getBoundingClientRect().top < 0) {
      root.current.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [family, element]);

  function choose(next: AtlasFamily, tile?: AtlasElement) {
    if (tile && element === tile) {
      back();
      return;
    }
    if (!selection) opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const anchor = tile ?? next.elements[Math.floor((next.elements.length - 1) / 2)];
    setSelection((current) => {
      if (tile && current?.family === next && !current.element) {
        // Reframe the chosen tile at family scale until the reader confirms it.
        if (current.pending !== tile) return { ...current, anchor: tile, pending: tile };
        return { family: next, anchor: tile, element: tile };
      }
      return { family: next, anchor };
    });
  }

  function overview() {
    const returnGroup = selection?.family.group;
    setSelection(null);
    requestAnimationFrame(() => {
      const trigger = opener.current?.isConnected
        ? opener.current
        : root.current?.querySelector<HTMLElement>(`[data-family="${returnGroup}"]`);
      trigger?.focus();
    });
  }

  function back() {
    if (!selection) return;
    if (element) {
      setSelection({ family: selection.family, anchor: element });
      requestAnimationFrame(() =>
        root.current
          ?.querySelector<HTMLButtonElement>(`[data-inspect="${element.symbol}"]`)
          ?.focus({ preventScroll: true }),
      );
    } else {
      overview();
    }
  }

  function navigate(next: "table" | "index") {
    setSelection(null);
    setMode(next);
  }

  return (
    <section
      id="contents"
      className="pw-atlas element-display"
      ref={root}
      aria-label={zh ? "博物知识元素表" : "Museum periodic atlas"}
      data-mode={mode}
      data-level={level}
      onKeyDown={(event) => {
        if (event.key === "Escape" && selection) {
          event.preventDefault();
          back();
        }
      }}
    >
      <div className="atlas-toolbar">
        <div className="atlas-trail">
          {selection && (
            <button
              onClick={back}
              type="button"
              className="atlas-back"
              aria-label={zh ? "返回上一级" : "Go back one level"}
            >
              <ArrowLeft size={16} />
            </button>
          )}
          <span>{zh ? "博物" : "Museum"}</span>
          <i aria-hidden="true">/</i>
          {selection ? (
            <button type="button" onClick={overview}>
              {zh ? "总览" : "Overview"}
            </button>
          ) : (
            <span>{zh ? "总览" : "Overview"}</span>
          )}
          {family && (
            <>
              <i aria-hidden="true">/</i>
              <span>{family.name[lang]}</span>
            </>
          )}
          {element && (
            <>
              <i aria-hidden="true">/</i>
              <b>{element.symbol}</b>
            </>
          )}
        </div>
        <div className="atlas-switch" role="group" aria-label={zh ? "目录视图" : "Catalogue view"}>
          <button type="button" aria-pressed={!indexMode && !selection} onClick={() => navigate("table")}>
            <Table2 size={15} />
            {zh ? "周期表" : "Table"}
          </button>
          <button type="button" aria-pressed={indexMode && !selection} onClick={() => navigate("index")}>
            <List size={16} />
            {zh ? "家族索引" : "Family index"}
          </button>
        </div>
      </div>

      <p className="atlas-pan-hint">
        {zh ? "左右滑动查看全表，轻点元素进入家族。" : "Swipe across the table. Tap an element to enter its family."}
      </p>
      <div className="atlas-stage">
        <PeriodicPlate lang={lang} selection={selection} onChoose={choose} />
        {!selection && (
          <div className="atlas-index">
            <header className="atlas-index-head">
              <div>
                <p className="atlas-edition">{zh ? "博物图谱" : "Museum folio"} / 118</p>
                <h2>{zh ? "知识元素表" : "Periodic Atlas"}</h2>
                <p className="atlas-countertitle" lang={zh ? "en" : "zh-CN"}>
                  {zh ? "Periodic Atlas of Knowledge" : "知识元素表"}
                </p>
              </div>
            </header>
            {subjects.map((key) => (
              <section className="atlas-index-group" data-discipline={key} key={key}>
                <h3>
                  <i className="atlas-swatch" aria-hidden="true" />
                  {disciplines[key][lang]}
                </h3>
                <div>
                  {families
                    .filter((item) => item.discipline === key)
                    .map((item) => (
                      <button
                        type="button"
                        className="atlas-index-row"
                        key={item.group}
                        data-family={item.group}
                        onClick={() => choose(item)}
                      >
                        <small>{groupLabel(item, lang)}</small>
                        <strong>{item.field[lang]}</strong>
                        <ChevronRight size={16} />
                      </button>
                    ))}
                </div>
              </section>
            ))}
          </div>
        )}
        {family && (
          <section
            id="atlas-inspector"
            className="atlas-inspector"
            data-discipline={family.discipline}
            aria-labelledby={element ? "atlas-specimen-topic" : "atlas-focus-title"}
            key={family.group}
          >
            {element ? (
              <div key={element.symbol}>
                <ElementCard
                  tile={tileBySymbol.get(element.symbol)!}
                  lang={lang}
                  id="atlas-specimen"
                  onClose={back}
                  returnOnSymbol
                  headingRef={heading}
                />
                <p className="atlas-topic-intro">{topicIntroductions[element.symbol][lang]}</p>
                <p className="atlas-focus-path">
                  {[...path, zh ? `第 ${element.period} 周期` : `Period ${element.period}`].join(" / ")}
                </p>
                <dl className="atlas-holdings">
                  <div>
                    <dt>{zh ? "代表文章 · 同位素" : "Representative articles · Isotopes"}</dt>
                    <dd>{zh ? "待遴选" : "Awaiting selection"}</dd>
                  </div>
                  <div>
                    <dt>{zh ? "专题文章" : "Topic articles"}</dt>
                    <dd>{zh ? "待收录" : "Awaiting contributions"}</dd>
                  </div>
                </dl>
                <button className="atlas-text-link" type="button" onClick={back}>
                  <ArrowLeft size={15} />
                  {zh ? "回到家族" : "Return to family"}
                </button>
              </div>
            ) : (
              <>
                <div className="atlas-focus-header">
                  <p className="atlas-edition">
                    <i className="atlas-swatch" aria-hidden="true" />
                    {groupLabel(family, lang)}
                  </p>
                  <h3 id="atlas-focus-title" ref={heading} tabIndex={-1}>
                    {family.field[lang]}
                  </h3>
                  <p className="atlas-focus-path">{path.filter((label, i) => label !== path[i - 1]).join(" / ")}</p>
                  <p className="atlas-pick-hint" role="status">
                    {selection?.pending
                      ? zh
                        ? `已选 ${selection.pending.symbol}，再次点选可进入专题。`
                        : `${selection.pending.symbol} selected. Select it again to open the topic.`
                      : zh
                        ? "点选一个元素，再点一次进入专题。"
                        : "Select an element, then select it again to open its topic."}
                  </p>
                </div>
                <ol className="atlas-family-list">
                  {family.elements.map((item, i) => (
                    <li key={item.symbol}>
                      {family.elements[i - 1]?.section.zh !== item.section.zh && <h4>{item.section[lang]}</h4>}
                      <button
                        type="button"
                        data-inspect={item.symbol}
                        aria-pressed={selection?.pending === item}
                        onClick={() => choose(family, item)}
                      >
                        <span>{item.symbol}</span>
                        <strong>{item.topic[lang]}</strong>
                        <ArrowRight size={15} />
                      </button>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </section>
        )}
      </div>
      <footer className="atlas-key">
        <ul aria-label={zh ? "知识群图例" : "Discipline key"}>
          {subjects.map((key) => (
            <li key={key} data-discipline={key}>
              <i className="atlas-swatch" aria-hidden="true" />
              {disciplines[key][lang]}
            </li>
          ))}
        </ul>
        <span>{zh ? "20 个家族 · 118 个专题" : "20 families · 118 topics"}</span>
      </footer>
    </section>
  );
}
