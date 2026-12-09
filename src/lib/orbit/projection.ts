import { PARTS, type PartId } from "@/lib/parts";

export const radians = (degrees: number) => (degrees * Math.PI) / 180;
export const TURN = 2 * Math.PI;
export const PITCH = radians(36);
export const RADIUS_IN_WIDTHS = 1.3;
export const RIM_PADDING = 12;

const coordinates: Record<PartId, [number, number]> = {
  wiki: [-9, -25],
  links: [2, -35],
  members: [104, -30],
  forum: [10, -28],
  chronicles: [-128, -35],
};

export const destinations = PARTS.map((part) => ({
  id: part.id,
  name: part.name,
  href: part.id === "wiki" ? "/museum#contents" : part.href,
  longitude: radians(coordinates[part.id][0]),
  latitude: radians(coordinates[part.id][1]),
}));

export interface OrbitView {
  width: number;
  height: number;
  radius: number;
  centerY: number;
}

export function createView(width: number, height: number): OrbitView {
  // A portrait window crops the same near-limb latitude band.
  const radius = Math.max(width * RADIUS_IN_WIDTHS, (height - RIM_PADDING) / 0.216);
  return { width, height, radius, centerY: height - RIM_PADDING - radius };
}

export function angularDistance(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

const cosPitch = Math.cos(PITCH);
const sinPitch = Math.sin(PITCH);

export function projectPoint(longitude: number, latitude: number, meridian: number, view: OrbitView) {
  const delta = longitude - meridian;
  const cosLat = Math.cos(latitude),
    sinLat = Math.sin(latitude);
  const along = cosLat * Math.cos(delta);
  const x = view.width / 2 + view.radius * cosLat * Math.sin(delta);
  const y = view.centerY - view.radius * (sinLat * cosPitch - along * sinPitch);
  const facing = sinLat * sinPitch + along * cosPitch;
  return { x, y, visible: facing > 0.07 && x > 24 && x < view.width - 24 && y > 24 && y < view.height - 20 };
}

/** Inverse orthographic projection for the software renderer. Longitude is relative to the camera. */
export function surfaceAt(x: number, y: number, view: OrbitView) {
  const east = (x - view.width / 2) / view.radius;
  const north = (view.centerY - y) / view.radius;
  const distance = 1 - east * east - north * north;
  if (distance < 0) return null;
  const facing = Math.sqrt(distance);
  return {
    longitude: Math.atan2(east, facing * cosPitch - north * sinPitch),
    latitude: Math.asin(Math.min(1, Math.max(-1, north * cosPitch + facing * sinPitch))),
    facing,
  };
}

/** Fraction of a physical pixel covered by the local tangent of the limb. */
export function pixelCoverage(distance: number, nx: number, ny: number) {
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
