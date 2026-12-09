export type Appearance = "light" | "dark";
export const themeColors: Record<Appearance, string> = { light: "#e9e1d1", dark: "#121618" };
export const APPEARANCE_COOKIE = "pw-appearance";

export function readAppearance(value: string | undefined): Appearance {
  return value === "dark" ? "dark" : "light";
}
