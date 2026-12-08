export type Appearance = "light" | "dark";
export const themeColors: Record<Appearance, string> = { light: "#f8f8f3", dark: "#000000" };
export const APPEARANCE_COOKIE = "pw-appearance";

export function readAppearance(value: string | undefined): Appearance {
  return value === "dark" ? "dark" : "light";
}
