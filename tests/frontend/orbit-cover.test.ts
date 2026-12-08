import { describe, expect, it } from "vitest";
import { readAppearance } from "@/lib/appearance";
import {
  angularDistance,
  createView,
  destinations,
  projectPoint,
  radians,
  surfaceAt,
  TURN,
} from "@/lib/orbit/projection";

describe("orbital cover", () => {
  it.each([
    [1440, 360],
    [390, 220],
  ])("keeps the cropped horizon shallow at %i px", (width, height) => {
    const view = createView(width, height);
    const sag = view.radius - Math.sqrt(view.radius ** 2 - (width / 2) ** 2);
    if (width >= 850) expect(width / sag).toBeCloseTo(10, 8);
    else expect(width / sag).toBeGreaterThan(10);
    expect(view.centerY).toBeLessThan(0);
    expect(surfaceAt(width / 2, height - 1, view)).toBeNull();
  });
  it("projects every navigation point onto the same texture coordinate, including across the longitude seam", () => {
    const view = createView(1440, 360);
    expect(destinations.map((p) => p.href)).toEqual([
      "/museum#contents",
      "/links",
      "/members",
      "/forum",
      "/chronicles",
    ]);
    for (const p of destinations) {
      const meridian = p.longitude + TURN + radians(3);
      const screen = projectPoint(p.longitude, p.latitude, meridian, view);
      expect(screen.visible).toBe(true);
      const source = surfaceAt(screen.x, screen.y, view)!;
      expect(angularDistance(source.longitude + meridian - p.longitude)).toBeCloseTo(0, 8);
      expect(source.latitude).toBeCloseTo(p.latitude, 8);
      expect(projectPoint(p.longitude, p.latitude, p.longitude + Math.PI, view).visible).toBe(false);
    }
  });
  it("starts in light mode and restores an explicit dark preference", () => {
    expect(readAppearance(undefined)).toBe("light");
    expect(readAppearance("system")).toBe("light");
    expect(readAppearance("dark")).toBe("dark");
  });
});
