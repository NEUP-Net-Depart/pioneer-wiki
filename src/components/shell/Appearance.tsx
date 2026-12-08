"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { APPEARANCE_COOKIE, themeColors, type Appearance } from "@/lib/appearance";
import { useI18n } from "@/lib/i18n/client";

const AppearanceContext = createContext<{ appearance: Appearance; toggle: () => void } | null>(null);

export function AppearanceProvider({ initial, children }: { initial: Appearance; children: ReactNode }) {
  const [appearance, setAppearance] = useState(initial);
  function toggle() {
    const next = appearance === "dark" ? "light" : "dark";
    document.documentElement.dataset.appearance = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColors[next]);
    document.cookie = APPEARANCE_COOKIE + "=" + next + "; path=/; max-age=31536000; samesite=lax";
    setAppearance(next);
  }
  return <AppearanceContext.Provider value={{ appearance, toggle }}>{children}</AppearanceContext.Provider>;
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error("AppearanceProvider is missing");
  return context;
}

export function AppearanceToggle() {
  const { appearance, toggle } = useAppearance();
  const { lang } = useI18n();
  const label = lang === "zh" ? "暗色模式" : "Dark mode";
  return (
    <button
      type="button"
      className="pw-appearance"
      aria-label={label}
      title={label}
      aria-pressed={appearance === "dark"}
      onClick={toggle}
    >
      {appearance === "dark" ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
    </button>
  );
}
