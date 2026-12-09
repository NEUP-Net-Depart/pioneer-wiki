"use client";

import { useEffect, type RefObject } from "react";
import { createView } from "@/lib/orbit/projection";

export function useOrbitNavigation(
  navigation: RefObject<HTMLElement | null>,
  stage?: RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    const nav = navigation.current;
    const surface = stage?.current;
    if (!nav) return;
    const bar = nav;
    const photo = surface;
    const wings = Array.from(bar.querySelectorAll<HTMLElement>(".orbit-wing, .orbit-mobile-menu > summary"));
    let horizon = 0;
    let last = Math.max(0, window.scrollY);
    let hidden = last > 3;
    let upUntil = 0;
    let scrollbar = false;
    let fingerY = 0;

    function paint() {
      bar.toggleAttribute("data-hidden", hidden);
      bar.toggleAttribute("data-docked", !photo || window.scrollY >= horizon);
    }

    function measure() {
      if (!photo) {
        paint();
        return;
      }
      const box = photo.getBoundingClientRect();
      const view = createView(box.width, box.height);
      const middle = box.left + box.width / 2;
      const navTop = bar.getBoundingClientRect().top;
      horizon = Infinity;
      // The outermost letters meet the curved limb before the photo's centre does.
      for (const wing of wings) {
        const rect = wing.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        const dx = Math.max(Math.abs(rect.left - middle), Math.abs(rect.right - middle));
        const edge = view.centerY + Math.sqrt(Math.max(0, view.radius * view.radius - dx * dx));
        const textBottom = rect.top - navTop + rect.height / 2 + 8;
        horizon = Math.min(horizon, window.scrollY + box.top + edge - textBottom);
      }
      paint();
    }

    function scroll() {
      const y = Math.max(0, window.scrollY);
      if (y <= 3) hidden = false;
      else if (Math.abs(y - last) < 7) return;
      else if (y > last) hidden = true;
      else if (scrollbar || performance.now() < upUntil) hidden = false;
      last = y;
      paint();
    }

    function intend(up: boolean) {
      upUntil = up ? performance.now() + 1100 : 0;
    }
    function wheel(e: WheelEvent) {
      if (!e.ctrlKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) intend(e.deltaY < 0);
    }
    function touchStart(e: TouchEvent) {
      fingerY = e.touches[0]?.clientY ?? 0;
      intend(false);
    }
    function touchMove(e: TouchEvent) {
      const y = e.touches[0]?.clientY;
      if (y !== undefined && y !== fingerY) {
        intend(y > fingerY);
        fingerY = y;
      }
    }
    function key(e: KeyboardEvent) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLElement && e.target.closest("input,textarea,select,[contenteditable=true]")) return;
      if (["ArrowUp", "PageUp", "Home"].includes(e.key) || (e.key === " " && e.shiftKey)) intend(true);
      else if (["ArrowDown", "PageDown", "End", " "].includes(e.key)) intend(false);
    }
    function pointerDown(e: PointerEvent) {
      scrollbar = e.pointerType === "mouse" && e.clientX >= document.documentElement.clientWidth - 2;
      intend(false);
    }
    function endPointer() {
      scrollbar = false;
    }

    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    window.addEventListener("scroll", scroll, options);
    window.addEventListener("wheel", wheel, options);
    window.addEventListener("touchstart", touchStart, options);
    window.addEventListener("touchmove", touchMove, options);
    window.addEventListener("keydown", key, options);
    window.addEventListener("pointerdown", pointerDown, options);
    window.addEventListener("pointerup", endPointer, options);
    window.addEventListener("pointercancel", endPointer, options);
    window.addEventListener("blur", endPointer, options);
    const observer = new ResizeObserver(measure);
    if (photo) observer.observe(photo);
    [bar, ...wings].forEach((node) => observer.observe(node));
    measure();
    return () => {
      observer.disconnect();
      events.abort();
    };
  }, [navigation, stage]);
}
