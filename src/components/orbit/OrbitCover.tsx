"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, MoveHorizontal, Pause, Play } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";
import { type PartId } from "@/lib/parts";
import { angularDistance, createView, destinations, projectPoint, radians, TURN } from "@/lib/orbit/projection";
import { useAppearance } from "@/components/shell/Appearance";
import { mountRenderer, type OrbitRenderer } from "./renderer";
import { loadOrbitImages, watchLocalFilm, type OrbitImages } from "./belt-images";
import { SiteHeader } from "@/components/shell/SiteHeader";

export function OrbitCover() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const { appearance } = useAppearance();
  const [active, setActive] = useState<PartId | null>(null);
  const [paused, setPaused] = useState(false);
  const [farView, setFarView] = useState(false);
  const [ready, setReady] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const paintHost = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLOutputElement>(null);
  const wake = useRef<() => void>(() => {});
  const appearanceChanged = useRef<() => void>(() => {});
  const motion = useRef({
    yaw: 0,
    wind: 0,
    blend: appearance === "dark" ? 1 : 0,
    night: appearance === "dark",
    paused: false,
    reduced: false,
    hold: false,
    flight: null as number | null,
    speed: 0,
    lastDrag: 0,
  });
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    yaw: number;
    moved: boolean;
    lastX: number;
    time: number;
  } | null>(null);

  useLayoutEffect(() => {
    motion.current.night = appearance === "dark";
    appearanceChanged.current();
  }, [appearance]);

  useEffect(() => {
    const surface = stage.current,
      host = paintHost.current;
    if (!surface || !host) return;
    const box = surface,
      container = host;
    const points = Array.from(box.querySelectorAll<HTMLAnchorElement>("[data-orbit-point]"));
    const state = motion.current;
    let view = createView(box.clientWidth, box.clientHeight);
    let renderer: OrbitRenderer | null = null,
      images: OrbitImages | null = null;
    let mounted = true,
      inView = true,
      dirty = true,
      frame = 0,
      previous = 0;
    let lastDegree = "";
    let firstPaint = true;
    let paintedBlend: number | null = null;
    let warmth: ReturnType<typeof setTimeout> | undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    state.reduced = reduced.matches;
    const schedule = () => {
      if (mounted && !document.hidden && !frame && (inView || box.hasAttribute("data-awaiting-theme"))) {
        frame = requestAnimationFrame(tick);
      }
    };
    wake.current = () => {
      dirty = true;
      schedule();
    };

    function settleTheme() {
      state.blend = state.night ? 1 : 0;
      if (paintedBlend !== state.blend) box.setAttribute("data-awaiting-theme", "");
    }
    appearanceChanged.current = () => {
      const rect = box.getBoundingClientRect();
      if (!renderer || document.hidden || rect.bottom <= 0 || rect.top >= window.innerHeight) settleTheme();
      wake.current();
    };

    function paintSurface() {
      if (!renderer?.paint(state.yaw, state.wind, state.blend)) return false;
      paintedBlend = state.blend;
      box.removeAttribute("data-awaiting-theme");
      if (firstPaint) {
        firstPaint = false;
        setReady(true);
      }
      return true;
    }

    function tick(time: number) {
      frame = 0;
      if (!mounted || document.hidden) return;
      if (!inView) {
        // Update the parked surface once its new tiles arrive, without restarting rotation.
        if (box.hasAttribute("data-awaiting-theme")) paintSurface();
        return;
      }
      const dt = previous ? Math.min((time - previous) / 1000, 0.1) : 0;
      if (!dirty && dt > 0 && dt < 1 / (renderer?.fps ?? 30)) {
        schedule();
        return;
      }
      previous = time;
      const automatic = renderer && !state.paused && !state.reduced && !state.hold && !drag.current;
      if (state.flight !== null) {
        const distance = angularDistance(state.flight - state.yaw);
        state.yaw += distance * (state.reduced ? 1 : 1 - Math.exp(-5 * dt));
        if (Math.abs(distance) < 0.001 || state.reduced) {
          state.yaw = state.flight;
          state.flight = null;
        }
      } else if (automatic) {
        state.yaw += (0.01 + state.speed) * dt;
      } else if (!state.reduced && !state.hold && !drag.current && Math.abs(state.speed) > 0.005) {
        state.yaw += state.speed * dt;
      }
      state.speed *= Math.exp(-5 * dt);
      state.yaw = angularDistance(state.yaw);
      if (automatic) state.wind = (state.wind + dt * 0.000065) % 1;
      const target = state.night ? 1 : 0;
      state.blend += (target - state.blend) * (state.reduced ? 1 : 1 - Math.exp(-12 * dt));
      if (Math.abs(target - state.blend) < 0.006) state.blend = target;
      if (renderer && !paintSurface()) {
        previous = 0;
        dirty = false;
        return;
      }
      points.forEach((point, i) => {
        const stop = destinations[i];
        const p = projectPoint(stop.longitude, stop.latitude, state.yaw, view);
        point.hidden = !p.visible;
        point.dataset.labelSide = p.x > view.width - 90 ? "left" : "right";
        if (p.visible) point.style.transform = "translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px)";
      });
      const deg = (state.yaw / TURN) * 360;
      const degree = String(Math.round(Math.abs(deg))).padStart(3, "0") + "° " + (deg < 0 ? "W" : "E");
      if (degree !== lastDegree && readout.current) {
        readout.current.value = degree;
        lastDegree = degree;
      }
      dirty = false;
      if (automatic || state.flight !== null || state.blend !== target || Math.abs(state.speed) > 0.005) schedule();
    }
    function resize() {
      view = createView(box.clientWidth, box.clientHeight);
      renderer?.resize(view);
      wake.current();
    }
    function restore() {
      previous = 0;
      wake.current();
    }
    function visibilityChanged() {
      if (document.hidden) settleTheme();
      restore();
    }
    function motionPreference() {
      state.reduced = reduced.matches;
      restore();
    }
    function lost(event: Event) {
      event.preventDefault();
      if (!mounted || !images) return;
      renderer?.dispose();
      renderer = mountRenderer(container, images, true);
      container.dataset.engine = renderer.kind;
      restore();
    }
    const viewport = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (!inView) settleTheme();
      restore();
    });
    const sizing = new ResizeObserver(resize);
    viewport.observe(box);
    sizing.observe(box);
    document.addEventListener("visibilitychange", visibilityChanged);
    reduced.addEventListener("change", motionPreference);
    container.addEventListener("webglcontextlost", lost, true);
    let generation = 0;
    function installFilm(index?: OrbitImages["index"]) {
      const request = ++generation;
      void loadOrbitImages(
        state.night,
        () => {
          if (mounted) wake.current();
        },
        state.yaw,
        index,
      )
        .then((maps) => {
          if (!mounted || request !== generation) {
            maps.dispose();
            return;
          }
          const previousRenderer = renderer,
            previousImages = images;
          renderer = mountRenderer(container, maps);
          images = maps;
          paintSurface();
          previousRenderer?.dispose();
          previousImages?.dispose();
          container.dataset.engine = renderer.kind;
          container.dataset.beltWidth = String(maps.index.totalWidth);
          container.dataset.filmRevision = maps.index.revision;
          clearTimeout(warmth);
          warmth = setTimeout(() => {
            if (mounted && inView && !document.hidden)
              void maps.prime(state.yaw, state.night ? "day" : "moon").catch(() => {});
          }, 900);
          restore();
        })
        .catch(() => {
          if (mounted && request === generation && !renderer) {
            container.dataset.engine = "poster";
            restore();
          }
        });
    }
    installFilm();
    const stopWatching = watchLocalFilm(() => inView, installFilm);
    restore();
    return () => {
      mounted = false;
      stopWatching();
      cancelAnimationFrame(frame);
      wake.current = () => {};
      appearanceChanged.current = () => {};
      renderer?.dispose();
      images?.dispose();
      clearTimeout(warmth);
      container.replaceChildren();
      viewport.disconnect();
      sizing.disconnect();
      document.removeEventListener("visibilitychange", visibilityChanged);
      reduced.removeEventListener("change", motionPreference);
      container.removeEventListener("webglcontextlost", lost, true);
    };
  }, []);

  function highlight(id: PartId | null, locate = false) {
    setActive(id);
    const state = motion.current;
    state.hold = id !== null;
    state.speed = 0;
    state.flight = null;
    const stop = destinations.find((p) => p.id === id);
    const box = stage.current;
    if (locate && ready && stop && box && !state.reduced && !state.paused) {
      const projected = projectPoint(
        stop.longitude,
        stop.latitude,
        state.yaw,
        createView(box.clientWidth, box.clientHeight),
      );
      if (!projected.visible) state.flight = stop.longitude;
    }
    wake.current();
  }

  function pointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!ready || !e.isPrimary || e.button !== 0) return;
    const state = motion.current;
    state.flight = null;
    state.speed = 0;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      yaw: state.yaw,
      moved: false,
      lastX: e.clientX,
      time: e.timeStamp,
    };
  }
  function pointerMove(e: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== e.pointerId) return;
    const dx = e.clientX - gesture.x,
      dy = e.clientY - gesture.y;
    if (!gesture.moved) {
      if (Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      if (Math.abs(dx) < 5) return;
      gesture.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.dragging = "";
      setActive(null);
      motion.current.hold = false;
    }
    const step = 3.8 / e.currentTarget.clientWidth;
    motion.current.yaw = angularDistance(gesture.yaw - dx * step);
    motion.current.speed = Math.max(
      -1.4,
      Math.min(1.4, ((gesture.lastX - e.clientX) * step * 1000) / Math.max(8, e.timeStamp - gesture.time)),
    );
    gesture.lastX = e.clientX;
    gesture.time = e.timeStamp;
    wake.current();
  }
  function pointerUp(e: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== e.pointerId) return;
    if (gesture.moved) {
      motion.current.lastDrag = performance.now();
      if (motion.current.reduced || e.timeStamp - gesture.time > 90 || e.type === "pointercancel")
        motion.current.speed = 0;
    }
    drag.current = null;
    delete e.currentTarget.dataset.dragging;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    wake.current();
  }

  function nextView() {
    setFarView(!farView);
    motion.current.flight = farView ? 0 : radians(104);
    motion.current.speed = 0;
    wake.current();
  }
  return (
    <section className="orbit-cover" aria-labelledby="orbit-title">
      <SiteHeader stage={stage} active={active} onHighlight={highlight} />
      <div
        ref={stage}
        className="orbit-stage"
        role="group"
        tabIndex={0}
        aria-label={zh ? "转动球面，左右方向键微调" : "Rotate the surface with the left and right arrow keys"}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget || !ready || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
          e.preventDefault();
          const state = motion.current;
          state.flight = (state.flight ?? state.yaw) + (e.key === "ArrowRight" ? 1 : -1) * radians(10);
          state.speed = 0;
          wake.current();
        }}
        data-ready={ready || undefined}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        onPointerCancel={pointerUp}
        onLostPointerCapture={pointerUp}
        onPointerLeave={() => {
          if (drag.current && !drag.current.moved) drag.current = null;
        }}
        onClickCapture={(e) => {
          if (motion.current.lastDrag && performance.now() - motion.current.lastDrag < 220) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <div className="orbit-fallback" aria-hidden="true" />
        <div ref={paintHost} className="orbit-paint" aria-hidden="true" />
        <nav aria-label={zh ? "球面导航" : "Surface navigation"} className="orbit-points">
          {destinations.map((stop) => (
            <Link
              key={stop.id}
              href={stop.href}
              hidden
              data-orbit-point={stop.id}
              data-lit={active === stop.id || undefined}
              aria-label={stop.name[lang]}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" && !drag.current?.moved) highlight(stop.id);
              }}
              onPointerLeave={() => {
                if (!drag.current?.moved) highlight(null);
              }}
              onFocus={() => highlight(stop.id)}
              onBlur={() => highlight(null)}
            >
              <span className="orbit-pin">
                <i />
                <span>{stop.name[lang]}</span>
              </span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="orbit-brand">
        <h1 id="orbit-title" lang="en">
          Pioneer <em>Wiki</em>
        </h1>
        <p lang="zh-CN">先锋维基</p>
      </div>
      <div className="orbit-rail">
        <div className="orbit-gesture">
          <MoveHorizontal size={16} />
          <span>{zh ? "拖动球面，点选栏目" : "Drag the surface to explore"}</span>
        </div>
        <div className="orbit-instruments">
          <output ref={readout} aria-hidden="true">
            000° E
          </output>
          <button className="orbit-jump" type="button" onClick={nextView} disabled={!ready}>
            {appearance === "dark"
              ? farView
                ? zh
                  ? "近侧月海"
                  : "Near basin"
                : zh
                  ? "远侧高地"
                  : "Far highlands"
              : farView
                ? zh
                  ? "日照海岸"
                  : "Sunlit coast"
                : zh
                  ? "晨昏海域"
                  : "Dusk coast"}{" "}
            <ArrowRight size={13} />
          </button>
          <button
            type="button"
            className="orbit-play"
            aria-label={zh ? "暂停自转" : "Pause rotation"}
            aria-pressed={paused}
            disabled={!ready}
            onClick={() => {
              motion.current.paused = !paused;
              motion.current.speed = 0;
              setPaused(!paused);
              wake.current();
            }}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
        <a href="#orbit-journal" className="orbit-scroll">
          {zh ? "站内近况" : "Latest activity"}
          <ArrowDown size={14} />
        </a>
      </div>
    </section>
  );
}
