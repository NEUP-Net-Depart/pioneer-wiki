import { describe, expect, it } from "vitest";
import { disciplines, families } from "@/lib/periodic/catalogue";

const elements = families.flatMap((family) => family.elements);

describe("museum periodic atlas", () => {
  it("places each element once and keeps the central title area free", () => {
    expect(elements.map((e) => e.number).sort((a, b) => a - b)).toEqual(Array.from({ length: 118 }, (_, i) => i + 1));
    expect(new Set(elements.map((e) => e.symbol)).size).toBe(118);
    expect(new Set(elements.map((e) => `${e.row}:${e.column}`)).size).toBe(118);
    expect(elements.filter((e) => e.row <= 3 && e.column >= 3 && e.column <= 12)).toEqual([]);
    expect(elements.find((e) => e.symbol === "He")).toMatchObject({ number: 2, row: 1, column: 18 });
    expect(elements.find((e) => e.symbol === "Lu")).toMatchObject({ period: 6, row: 8, column: 17 });
    expect(elements.find((e) => e.symbol === "Lr")).toMatchObject({ period: 7, row: 9, column: 17 });
  });

  it("keeps the agreed disciplines and all their topics addressable in both languages", () => {
    expect(families).toHaveLength(20);
    expect(
      Object.fromEntries(
        Object.keys(disciplines).map((d) => [
          d,
          families.filter((f) => f.discipline === d).flatMap((f) => f.elements).length,
        ]),
      ),
    ).toEqual({ computing: 63, nature: 27, humanities: 15, arts: 7, engineering: 6 });
    for (const { topic, name, section } of elements) {
      for (const lang of ["zh", "en"] as const) {
        expect(topic[lang]).toBeTruthy();
        expect(name[lang]).toBeTruthy();
        expect(section[lang]).toBeTruthy();
      }
    }
    expect(elements.find((e) => e.symbol === "Ru")?.topic.zh).toContain("Web");
    expect(elements.find((e) => e.symbol === "Fl")?.topic.zh).toContain("游戏");
    expect(elements.find((e) => e.symbol === "Er")?.topic.zh).toContain("人机协作");
  });
});
