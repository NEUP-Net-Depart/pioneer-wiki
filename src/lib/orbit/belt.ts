import { PITCH, RADIUS_IN_WIDTHS, TURN } from "./projection";

export interface FilmIndex {
  count: number;
  coreWidth: number;
  height: number;
  gutter: number;
  totalWidth: number;
  north: number;
  south: number;
  curve: number;
  revision: string;
  limb: { outside: number; inside: number; steps: number; rgba: string };
}
export type FilmTheme = "day" | "moon";
export const wrap = (value: number, size: number) => ((value % size) + size) % size;
export const SLOT_COUNT = 6;
export const SLOT_COLUMNS = 2;

// The visible longitude is widest at the two ends of the shallow limb.
const halfChord = 0.5 / RADIUS_IN_WIDTHS;
const reach = Math.atan2(halfChord, Math.sqrt(1 - halfChord * halfChord) * Math.sin(PITCH)) + 0.007;
export function sectorRange(meridian: number, count: number) {
  const step = TURN / count;
  return { first: Math.floor((meridian - reach) / step + 0.5), last: Math.floor((meridian + reach) / step + 0.5) };
}
export function bandV(latitude: number, film: Pick<FilmIndex, "north" | "south" | "curve">) {
  const t = Math.max(0, Math.min(1, (film.north - (latitude * 180) / Math.PI) / (film.north - film.south)));
  const top = Math.sin((film.north * Math.PI) / 180 - PITCH),
    bottom = Math.sin((film.south * Math.PI) / 180 - PITCH);
  const optical = (top - Math.sin(latitude - PITCH)) / (top - bottom);
  return Math.max(0, Math.min(1, t * (1 - film.curve) + optical * film.curve));
}
