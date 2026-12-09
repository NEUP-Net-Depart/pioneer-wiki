import film from "../../../public/orbit/belt/index.json";
import { sectorRange, wrap, type FilmIndex, type FilmTheme } from "@/lib/orbit/belt";

interface Tile {
  id: string;
  image: HTMLImageElement;
  pixels?: Uint8ClampedArray;
  used: number;
}
export interface FilmSector {
  n: number;
  day: Tile | null;
  moon: Tile | null;
}
const directory = "/orbit/belt/";
const tileId = (mode: FilmTheme, i: number) => mode + "-" + String(i).padStart(2, "0");

function readImage(src: string) {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  return img.decode().then(() => img);
}

export function rgba(image: HTMLImageElement) {
  const surface = document.createElement("canvas");
  surface.width = image.naturalWidth;
  surface.height = image.naturalHeight;
  const ctx = surface.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Cannot read the orbital material.");
  ctx.drawImage(image, 0, 0);
  const data = ctx.getImageData(0, 0, surface.width, surface.height).data;
  surface.width = 0;
  return data;
}
export function tilePixels(tile: Tile) {
  return (tile.pixels ??= rgba(tile.image));
}

export class OrbitImages {
  private ready = new Map<string, Tile>();
  private pending = new Map<string, Promise<Tile>>();
  private failed = new Map<string, number>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private age = 0;
  private alive = true;
  private lastWindow = "";
  readonly limb: Uint8Array;

  constructor(
    readonly index: FilmIndex,
    readonly cloud: HTMLImageElement,
    private invalidate: () => void,
  ) {
    this.limb = Uint8Array.from(atob(index.limb.rgba), (ch) => ch.charCodeAt(0));
  }
  private acquire(mode: FilmTheme, n: number) {
    const id = tileId(mode, wrap(n, this.index.count));
    const old = this.ready.get(id);
    if (old) {
      old.used = ++this.age;
      return Promise.resolve(old);
    }
    const loading = this.pending.get(id);
    if (loading) return loading;
    const request = readImage(directory + id + ".webp?v=" + this.index.revision)
      .then((image) => {
        if (
          image.naturalWidth !== this.index.coreWidth + 2 * this.index.gutter ||
          image.naturalHeight !== this.index.height
        )
          throw new Error("Unexpected sector dimensions: " + id);
        const tile: Tile = { id, image, used: ++this.age };
        if (this.alive) {
          this.ready.set(id, tile);
          if (this.ready.size > 20) {
            let oldest: Tile | undefined;
            for (const entry of this.ready.values()) if (!oldest || entry.used < oldest.used) oldest = entry;
            if (oldest) this.ready.delete(oldest.id);
          }
          this.failed.delete(id);
          this.invalidate();
        }
        return tile;
      })
      .catch((error: unknown) => {
        if (this.alive) {
          this.failed.set(id, performance.now() + 2300);
          if (!this.timer)
            this.timer = setTimeout(() => {
              this.timer = undefined;
              this.lastWindow = "";
              this.invalidate();
            }, 2400);
        }
        throw error;
      })
      .finally(() => this.pending.delete(id));
    this.pending.set(id, request);
    return request;
  }
  private take(mode: FilmTheme, n: number) {
    const id = tileId(mode, wrap(n, this.index.count)),
      tile = this.ready.get(id);
    if (tile) {
      tile.used = ++this.age;
      return tile;
    }
    if ((this.failed.get(id) ?? 0) <= performance.now() && !this.pending.has(id))
      void this.acquire(mode, n).catch(() => {});
    return null;
  }
  async prime(meridian: number, mode: FilmTheme) {
    const { first, last } = sectorRange(meridian, this.index.count);
    await Promise.all(Array.from({ length: last - first + 1 }, (_, i) => this.acquire(mode, first + i)));
  }
  window(meridian: number, night: number) {
    const { first, last } = sectorRange(meridian, this.index.count);
    const dayOn = night < 1,
      moonOn = night > 0;
    const sectors: FilmSector[] = [];
    let complete = true;
    for (let n = first; n <= last; n++) {
      const day = dayOn ? this.take("day", n) : null,
        moon = moonOn ? this.take("moon", n) : null;
      if ((dayOn && !day) || (moonOn && !moon)) complete = false;
      sectors.push({ n, day, moon });
    }
    if (!complete) return null;
    const stamp = [first, last, dayOn, moonOn].join("/");
    if (this.lastWindow !== stamp) {
      this.lastWindow = stamp;
      for (const mode of ["day", "moon"] as const) {
        if ((mode === "day" && dayOn) || (mode === "moon" && moonOn)) {
          this.take(mode, first - 1);
          this.take(mode, last + 1);
        }
      }
    }
    return sectors;
  }
  dispose() {
    this.alive = false;
    clearTimeout(this.timer);
    this.ready.clear();
    this.pending.clear();
  }
}

export async function loadOrbitImages(
  night: boolean,
  invalidate: () => void,
  meridian: number,
  index: FilmIndex = film,
) {
  const cloud = await readImage("/orbit/clouds.webp");
  const images = new OrbitImages(index, cloud, invalidate);
  try {
    await images.prime(meridian, night ? "moon" : "day");
    return images;
  } catch (error) {
    images.dispose();
    throw error;
  }
}

/** Generated files under public can change without a React refresh. Only the local development
 * preview revalidates its small index while the cover is visible. */
export function watchLocalFilm(visible: () => boolean, replace: (index: FilmIndex) => void) {
  if (process.env.NODE_ENV !== "development") return () => {};
  const controller = new AbortController();
  let last = JSON.stringify(film),
    busy = false;
  async function check() {
    if (busy || controller.signal.aborted || document.hidden || !visible()) return;
    busy = true;
    try {
      const response = await fetch(directory + "index.json", { cache: "no-cache", signal: controller.signal });
      if (!response.ok) return;
      const index = (await response.json()) as FilmIndex;
      const current = JSON.stringify(index);
      if (!controller.signal.aborted && current !== last) {
        last = current;
        replace(index);
      }
    } catch {
      /* A rebuild can temporarily replace the index; the next check retries. */
    } finally {
      busy = false;
    }
  }
  const timer = window.setInterval(check, 2500);
  window.addEventListener("focus", check);
  return () => {
    controller.abort();
    window.clearInterval(timer);
    window.removeEventListener("focus", check);
  };
}
