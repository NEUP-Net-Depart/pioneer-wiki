/**
 * Stitch the edge-conditioned source films at their native sampling density.
 * node tools/prepare-orbit.mjs <folder containing sources/day and sources/moon> [public/orbit/belt]
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";

const [input, output = "public/orbit/belt"] = process.argv.slice(2);
if (!input) throw new Error("Supply the folder containing the numbered photographic panels.");
const count = 14,
  panelWidth = 1728,
  height = 864,
  overlap = 288,
  gutter = 8;
const coreWidth = panelWidth - overlap,
  total = count * coreWidth,
  feather = 20;
const north = -12,
  south = -54,
  curve = 0.65;
const outside = 12,
  insideLimit = 32,
  steps = 240;
const sha = (data) => createHash("sha256").update(data).digest("hex");
const mod = (n, m) => ((n % m) + m) % m;
const smooth = (x) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
const round = (n) => Math.round(n * 100) / 100;
await mkdir(output, { recursive: true });

/** A connected minimum-colour-error cut avoids slicing through a displaced cloud bank or crater rim. */
function stitchLine(left, right) {
  const margin = feather + 8,
    end = overlap - margin;
  const back = new Int8Array(overlap * height);
  let prev = new Float64Array(overlap).fill(Infinity),
    curr = new Float64Array(overlap).fill(Infinity);
  prev.fill(0, margin, end);
  for (let y = 0; y < height; y++) {
    for (let x = margin; x < end; x++) {
      const a = (y * panelWidth + coreWidth + x) * 3,
        b = (y * panelWidth + x) * 3;
      let cost = 0;
      for (let k = 0; k < 3; k++) cost += Math.abs(left[a + k] - right[b + k]);
      let best = prev[x],
        step = 0;
      for (const d of [-2, -1, 1, 2]) {
        const n = x + d;
        if (n >= margin && n < end && prev[n] + Math.abs(d) * 3 < best) {
          best = prev[n] + Math.abs(d) * 3;
          step = d;
        }
      }
      curr[x] = best + cost + 0.025 * Math.abs(x - overlap / 2);
      back[y * overlap + x] = step;
    }
    [prev, curr] = [curr, prev];
  }
  let x = margin;
  for (let col = margin + 1; col < end; col++) if (prev[col] < prev[x]) x = col;
  const line = new Int16Array(height);
  for (let y = height - 1; y >= 0; y--) {
    line[y] = x;
    x += back[y * overlap + x];
  }
  return line;
}

// Signed distances are CSS pixels. Three optical profiles are shared by the live
// shader, software renderer and static posters: daylight, dusk and airless rock.
const optical = Buffer.alloc(steps * 3 * 4);
for (let row = 0; row < 3; row++)
  for (let x = 0; x < steps; x++) {
    const d = (x / (steps - 1)) * (outside + insideLimit) - outside;
    const rock = row === 2;
    const haze = row === 0 ? [118, 167, 188] : row === 1 ? [196, 158, 130] : [122, 132, 142];
    const band = row === 0 ? [124, 181, 205] : row === 1 ? [222, 184, 145] : [164, 176, 185];
    const core = row === 0 ? [228, 242, 246] : row === 1 ? [246, 230, 205] : [218, 227, 231];
    const index = (row * steps + x) * 4;
    if (d < 0) {
      const edge = Math.exp(d / (rock ? 0.5 : 0.86));
      const alpha = rock
        ? 0.33 * Math.exp(d / 0.58) + 0.028 * Math.exp(d / 1.55)
        : 0.39 * Math.exp(d / 0.92) + 0.08 * Math.exp(d / 2.5);
      for (let k = 0; k < 3; k++) optical[index + k] = Math.round(haze[k] * (1 - edge) + core[k] * edge);
      optical[index + 3] = Math.round(255 * alpha);
    } else {
      const a = (rock ? 0.07 : 0.18) * Math.exp(-d / (rock ? 2.05 : 4.7));
      const b = (rock ? 0.12 : 0.31) * Math.exp(-(((d - (rock ? 0.7 : 1.55)) / (rock ? 0.75 : 1.36)) ** 2));
      const c = (rock ? 0.44 : 0.53) * Math.exp(-(((d - (rock ? 0.2 : 0.36)) / (rock ? 0.55 : 0.75)) ** 2));
      const opacity = c + (1 - c) * (b + (1 - b) * a);
      for (let k = 0; k < 3; k++)
        optical[index + k] = Math.round((core[k] * c + (1 - c) * (band[k] * b + (1 - b) * haze[k] * a)) / opacity);
      optical[index + 3] = Math.round(255 * opacity);
    }
  }
function lightAt(east, yaw, moon) {
  const warm = Math.max(0, Math.min(1, (Math.cos(yaw - 1.81514242) - 0.4) / 0.57));
  return moon
    ? 0.13 + 0.28 * Math.exp(-(((east + 0.18) / 0.2) ** 2))
    : 0.3 + 0.47 * Math.exp(-(((east + 0.22 - 0.42 * warm) / 0.22) ** 2));
}
const manifest = {
  version: 1,
  count,
  coreWidth,
  height,
  gutter,
  totalWidth: total,
  north,
  south,
  curve,
  limb: { outside, inside: insideLimit, steps, rgba: optical.toString("base64") },
  revision: "",
  license: "CC BY 4.0",
};
const inventory = {
  generator: "OpenAI ImageGen (built-in)",
  credit: "Pioneer Wiki · 先锋维基 (github.com/puresky271)",
  license: "CC BY 4.0",
  panelWidth,
  overlap,
  feather,
  worlds: {},
};
const revision = createHash("sha256");

function pixelCoverage(distance, nx, ny) {
  const x = Math.abs(nx),
    y = Math.abs(ny),
    major = Math.max(x, y),
    minor = Math.min(x, y);
  const half = (major + minor) / 2;
  if (distance <= -half) return 0;
  if (distance >= half) return 1;
  if (minor < 0.0001 || Math.abs(distance) <= (major - minor) / 2) return 0.5 + distance / major;
  const wedge = (half - Math.abs(distance)) ** 2 / (2 * major * minor);
  return distance < 0 ? wedge : 1 - wedge;
}

function poster(ring, label, w, h, scale, meridian) {
  const out = Buffer.alloc(w * h * 4),
    R = Math.max(1.3 * w, (h - outside * scale) / 0.216),
    cy = h - outside * scale - R,
    pitch = Math.PI / 5;
  const cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    isDay = label === "day";
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const nx = (x + 0.5 - w / 2) / R,
        ny = (cy - y - 0.5) / R,
        r = Math.sqrt(nx * nx + ny * ny),
        inside = (1 - r) * R,
        off = (y * w + x) * 4;
      const d = inside / scale;
      const sample = Math.round(Math.max(0, Math.min(1, (d + outside) / (outside + insideLimit))) * (steps - 1));
      const p = (isDay ? sample : 2 * steps + sample) * 4;
      const strength = (lightAt(nx, meridian, !isDay) * optical[p + 3]) / 255;
      const area = inside >= 1 ? 1 : inside <= -1 ? 0 : pixelCoverage(inside, nx / r, ny / r);
      if (area === 0) {
        if (d > -outside) {
          for (let k = 0; k < 3; k++) out[off + k] = optical[p + k];
          out[off + 3] = Math.round(255 * strength);
        }
        continue;
      }
      const z = Math.sqrt(Math.max(0, 1 - r * r)),
        safeR = Math.max(r, 1);
      const lon = Math.atan2(nx / safeR, z * cp - (ny / safeR) * sp) + meridian,
        lat = (Math.asin((ny / safeR) * cp + z * sp) * 180) / Math.PI;
      const t = Math.max(0, Math.min(1, (north - lat) / (north - south)));
      const u = mod((lon / (2 * Math.PI)) * total + coreWidth / 2, total);
      const norm =
        (Math.sin((north * Math.PI) / 180 - pitch) - Math.sin((lat * Math.PI) / 180 - pitch)) /
        (Math.sin((north * Math.PI) / 180 - pitch) - Math.sin((south * Math.PI) / 180 - pitch));
      const v = Math.max(0, Math.min(1, t * (1 - curve) + norm * curve)) * (height - 1),
        ix = Math.floor(u),
        iy = Math.floor(v),
        dx = u - ix,
        dy = v - iy;
      const a = (iy * total + ix) * 3,
        b = (iy * total + ((ix + 1) % total)) * 3,
        step = iy + 1 < height ? total * 3 : 0;
      const haze = isDay ? 0.22 * (1 - z) ** 8 : 0;
      const alpha = strength + area * (1 - strength);
      for (let k = 0; k < 3; k++) {
        const top = ring[a + k] * (1 - dx) + ring[b + k] * dx,
          low = ring[a + step + k] * (1 - dx) + ring[b + step + k] * dx;
        const ground = (top * (1 - dy) + low * dy) * (1 - haze) + [135, 212, 239][k] * haze;
        out[off + k] = Math.round(
          (ground * area * (1 - strength) + optical[p + k] * strength) / Math.max(0.00001, alpha),
        );
      }
      out[off + 3] = Math.round(255 * alpha);
    }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } });
}

const generation = JSON.parse(await readFile(path.join(input, "generation.json"), "utf8"));
for (const theme of ["day", "moon"]) {
  const frames = [],
    sources = [];
  for (let i = 0; i < count; i++) {
    const file = path.join(input, "sources", theme, i + ".png"),
      bytes = await readFile(file);
    const meta = await sharp(bytes).metadata();
    if (meta.width < panelWidth || meta.height < height) throw new Error("Insufficient native pixels in " + file);
    const pixels = await sharp(bytes)
      .resize(panelWidth, height, { fit: "cover", withoutEnlargement: true })
      .toColourspace("srgb")
      .removeAlpha()
      .raw()
      .toBuffer();
    frames.push(pixels);
    sources.push({
      id: i,
      source: theme + "/" + i + ".png",
      size: [meta.width, meta.height],
      sha256: sha(bytes),
      neighbours: i === 0 ? [] : i === count / 2 ? [i - 1, i + 1] : i < count / 2 ? [i - 1] : [(i + 1) % count],
    });
  }
  const ring = Buffer.alloc(total * height * 3);
  for (let i = 0; i < count; i++) {
    const left = frames[mod(i - 1, count)],
      right = frames[i],
      line = stitchLine(left, right);
    for (let y = 0; y < height; y++) {
      const outputRow = (y * total + i * coreWidth) * 3;
      right.copy(ring, outputRow, y * panelWidth * 3, (y * panelWidth + coreWidth) * 3);
      for (let x = 0; x <= line[y] + feather; x++) {
        const weight = smooth((x - line[y] + feather) / (feather * 2));
        const a = (y * panelWidth + coreWidth + x) * 3,
          b = (y * panelWidth + x) * 3,
          d = outputRow + x * 3;
        for (let k = 0; k < 3; k++) ring[d + k] = Math.round(left[a + k] * (1 - weight) + right[b + k] * weight);
      }
    }
  }
  frames.length = 0;
  // A second two-sided inpaint repairs a residual exposure or feature discontinuity
  // at a measured join. Only the small neighbourhood of that join is replaced.
  const touchups = [];
  for (const repair of (generation.repairs ?? []).filter((r) => r.theme === theme)) {
    const bytes = await readFile(path.join(input, repair.source)),
      source = await sharp(bytes).metadata();
    if (source.width < panelWidth || source.height < height) throw new Error("Undersized registration repair");
    const patch = await sharp(bytes)
      .resize(panelWidth, height, { fit: "cover", withoutEnlargement: true })
      .removeAlpha()
      .toColourspace("srgb")
      .raw()
      .toBuffer();
    for (let y = 0; y < height; y++)
      for (let dx = -208; dx <= 208; dx++) {
        const blend = 1 - smooth((Math.abs(dx) - 101) / 107);
        const src = (y * panelWidth + panelWidth / 2 + dx) * 3,
          dest = (y * total + mod(repair.sector * coreWidth + dx, total)) * 3;
        for (let k = 0; k < 3; k++) ring[dest + k] = Math.round(patch[src + k] * blend + ring[dest + k] * (1 - blend));
      }
    touchups.push({
      sector: repair.sector,
      source: repair.source,
      guide: repair.guide,
      size: [source.width, source.height],
      sha256: sha(bytes),
    });
  }

  const seams = [];
  for (let i = 0; i < count; i++) {
    const x = i * coreWidth;
    let across = 0,
      near = 0;
    for (let y = 0; y < height; y++)
      for (let k = 0; k < 3; k++) {
        const sample = (o) => ring[(y * total + mod(x + o, total)) * 3 + k];
        across += Math.abs(sample(0) - sample(-1));
        near += 0.5 * (Math.abs(sample(1) - sample(0)) + Math.abs(sample(-1) - sample(-2)));
      }
    seams.push({
      sector: i,
      adjacentPixelDifference: round(across / (height * 3)),
      nearbyDifference: round(near / (height * 3)),
    });
    const tw = coreWidth + gutter * 2,
      padded = Buffer.alloc(tw * height * 3);
    for (let y = 0; y < height; y++) {
      const start = mod(i * coreWidth - gutter, total),
        first = Math.min(tw, total - start),
        d = y * tw * 3;
      ring.copy(padded, d, (y * total + start) * 3, (y * total + start + first) * 3);
      if (first < tw) ring.copy(padded, d + first * 3, y * total * 3, (y * total + tw - first) * 3);
    }
    const tile = await sharp(padded, { raw: { width: tw, height, channels: 3 } })
      .webp({ quality: 94, smartSubsample: true, effort: 5 })
      .toBuffer();
    await writeFile(path.join(output, theme + "-" + String(i).padStart(2, "0") + ".webp"), tile);
    revision.update(tile);
  }
  inventory.worlds[theme] = { sources, seams, repairs: touchups };
  await Promise.all(
    [
      [1920, 480, 1, "wide"],
      [780, 438, 2, "mobile"],
    ].map(async ([w, h, scale, id]) =>
      poster(ring, theme, w, h, scale, 0)
        .webp({ quality: 92, alphaQuality: 100, smartSubsample: true })
        .toFile(path.join(output, "poster-" + theme + "-" + id + ".webp")),
    ),
  );
}
manifest.revision = revision.digest("hex").slice(0, 14);
await writeFile(path.join(output, "generation.json"), await readFile(path.join(input, "generation.json")));
await writeFile(path.join(output, "index.json"), JSON.stringify(manifest) + "\n");
await writeFile(path.join(output, "sources.json"), JSON.stringify(inventory, null, 2) + "\n");
console.log(
  "Stitched " + count + " native panels per surface, " + total + " × " + height + " pixels per circumference.",
);
