import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { bandV, sectorRange, wrap, SLOT_COUNT, type FilmIndex } from "@/lib/orbit/belt";
import { createView, pixelCoverage, surfaceAt, TURN, radians } from "@/lib/orbit/projection";

const folder = new URL("../../public/orbit/belt/", import.meta.url);
const asset = (file: string) => readFile(new URL(file, folder));
const film: FilmIndex = JSON.parse(await asset("index.json").then((b) => b.toString("utf8")));

describe("orbital photographic film", () => {
  it("ships a native strip for every sector of both closed panoramas", async () => {
    const proof = JSON.parse(await asset("sources.json").then((b) => b.toString("utf8"))) as {
      panelWidth: number;
      overlap: number;
      worlds: Record<string, { sources: Array<{ id: number; size: number[]; sha256: string; neighbours: number[] }> }>;
    };
    expect(film.totalWidth).toBe(film.count * film.coreWidth);
    expect(film.coreWidth).toBe(proof.panelWidth - proof.overlap);
    expect(proof.overlap).toBeGreaterThan(0);
    for (const mode of ["day", "moon"]) {
      const { sources } = proof.worlds[mode];
      expect(sources.map((s) => s.id)).toEqual(Array.from({ length: film.count }, (_, i) => i));
      expect(new Set(sources.map((s) => s.sha256)).size).toBe(film.count);
      const joins = new Set<string>();
      for (const s of sources) for (const n of s.neighbours) joins.add([s.id, n].sort((a, b) => a - b).join("/"));
      for (const src of sources) {
        expect(joins.has([src.id, (src.id + 1) % film.count].sort((a, b) => a - b).join("/"))).toBe(true);
        expect(src.size[0]).toBeGreaterThanOrEqual(proof.panelWidth);
        expect(src.size[1]).toBeGreaterThanOrEqual(film.height);
      }
      const dimensions = await Promise.all(
        sources.map(async (s) => sharp(await asset(mode + "-" + String(s.id).padStart(2, "0") + ".webp")).metadata()),
      );
      expect(dimensions.every((m) => m.width === film.coreWidth + 2 * film.gutter && m.height === film.height)).toBe(
        true,
      );
    }
  });
  it.each([
    [320, 179],
    [390, 219],
    [820, 272],
    [1440, 360],
    [1920, 440],
    [2560, 440],
  ])("covers every visible ray at %i px without sampling outside the painted latitude band", (w, h) => {
    const view = createView(w, h);
    for (const meridian of [-Math.PI, -0.51, 0, 1.99, Math.PI]) {
      const { first, last } = sectorRange(meridian, film.count);
      expect(last - first + 1).toBeLessThanOrEqual(SLOT_COUNT);
      for (let y = 0.5; y < h; y += 4)
        for (let x = 0.5; x < w; x += 13) {
          const p = surfaceAt(x, y, view);
          if (!p) continue;
          if (p.latitude < radians(film.south) || p.latitude > radians(film.north)) throw Error("Unpainted latitude");
          const n = Math.floor(((meridian + p.longitude) / TURN) * film.count + 0.5);
          if (n < first || n > last) throw Error("Missing native sector");
        }
      const next = sectorRange(meridian + TURN, film.count);
      expect(wrap(next.first, film.count)).toBe(wrap(first, film.count));
      expect(wrap(next.last, film.count)).toBe(wrap(last, film.count));
    }
    expect(bandV(radians(film.north), film)).toBeCloseTo(0);
    expect(bandV(radians(film.south), film)).toBeCloseTo(1);
  });
  it("integrates tilted boundary pixels at screen resolution", () => {
    for (const angle of [0, 0.18, 0.39, Math.PI / 4, 1.3]) {
      const nx = Math.cos(angle),
        ny = Math.sin(angle);
      for (const d of [-0.65, -0.31, 0, 0.23, 0.62]) {
        let hits = 0;
        for (let y = 0; y < 100; y++)
          for (let x = 0; x < 100; x++) if (((x + 0.5) / 100 - 0.5) * nx + ((y + 0.5) / 100 - 0.5) * ny < d) hits++;
        expect(Math.abs(pixelCoverage(d, nx, ny) - hits / 10000)).toBeLessThan(0.006);
      }
    }
  });
  it("gives the atmospheric edge and lunar edge distinct optical profiles", () => {
    const { steps, rgba, outside } = film.limb;
    const profile = Buffer.from(rgba, "base64");
    expect(profile.length).toBe(steps * 3 * 4);
    const alpha = (row: number, d: number) =>
      profile[(row * steps + Math.round(((d + outside) / (outside + film.limb.inside)) * (steps - 1))) * 4 + 3];
    expect(alpha(0, 0.6)).toBeGreaterThan(alpha(0, 4));
    expect(alpha(0, 0.6)).toBeLessThan(200);
    expect(alpha(0, -3)).toBeGreaterThan(alpha(2, -3));
    expect(alpha(0, -11)).toBeLessThan(8);
  });
});
