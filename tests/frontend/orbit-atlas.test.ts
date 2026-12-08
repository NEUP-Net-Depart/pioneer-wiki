import { museumIntroduction, topicIntroductions } from "@/lib/periodic/introductions";
import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { OrbitAtlas } from "@/components/orbit/OrbitAtlas";
import { families } from "@/lib/periodic/catalogue";
import { hasNoStableIsotope, lineColor, spectrumLines } from "@/lib/periodic/spectra";

vi.mock("@/lib/i18n/client", () => ({ useI18n: () => ({ lang: "zh" }) }));

const elements = families.flatMap((family) => family.elements);

describe("orbital entrance element spectra", () => {
  it("uses distinct, visible measured lines across the catalogue and leaves missing measurements empty", () => {
    expect(elements.filter((e) => spectrumLines(e.symbol).length)).toHaveLength(98);
    for (const { symbol } of elements) {
      const lines = spectrumLines(symbol);
      expect(lines.length).toBeLessThanOrEqual(3);
      for (const [index, nm] of lines.entries()) {
        expect(nm).toBeGreaterThanOrEqual(380);
        expect(nm).toBeLessThanOrEqual(780);
        for (const earlier of lines.slice(0, index)) expect(Math.abs(nm - earlier)).toBeGreaterThanOrEqual(17.999);
      }
    }
    expect(spectrumLines("Na")[0]).toBeCloseTo(588.995, 3);
    expect(spectrumLines("H")[0]).toBeCloseTo(656.285, 3);
    expect(spectrumLines("Ru")).toContain(419.989);
    expect(spectrumLines("Fr")).toContain(717.987);
    expect(spectrumLines("Og")).toEqual([]);
    expect(lineColor(589)).not.toBe(lineColor(486));
  });
  it("renders a collapsed, keyboard-addressable table and identifies radioactive tiles before selection", () => {
    const html = renderToStaticMarkup(createElement(OrbitAtlas));
    expect(html.match(/aria-expanded="false"/g)).toHaveLength(118);
    expect(html.match(/data-radioactive="true"/g)).toHaveLength(38);
    expect(html).not.toContain('class="oc-atlas-front"');
    expect(html).toContain('aria-label="43 · Tc 锝');
  });

  it("marks elements without a stable isotope, including bismuth and the two lighter exceptions", () => {
    expect(elements.filter((e) => hasNoStableIsotope(e.number))).toHaveLength(38);
    for (const z of [43, 61, 83, 92, 118]) expect(hasNoStableIsotope(z)).toBe(true);
    for (const z of [6, 19, 44, 62, 82]) expect(hasNoStableIsotope(z)).toBe(false);
  });
});

it("provides a distinct bilingual introduction for every catalogued topic", () => {
  expect(Object.keys(topicIntroductions).sort()).toEqual(elements.map((e) => e.symbol).sort());
  for (const lang of ["zh", "en"] as const) {
    const intros = elements.map((e) => topicIntroductions[e.symbol][lang]);
    expect(intros.every((text) => text.trim().length > 0)).toBe(true);
    expect(new Set(intros).size).toBe(118);
    expect(renderToStaticMarkup(createElement(OrbitAtlas))).toContain(museumIntroduction.zh);
  }
});
