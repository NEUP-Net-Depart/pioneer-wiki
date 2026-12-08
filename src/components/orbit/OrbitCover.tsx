"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, Menu, MoveHorizontal, Pause, Play } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";
import { type PartId } from "@/lib/parts";
import { angularDistance, createView, destinations, projectPoint, radians, TURN } from "@/lib/orbit/projection";
import { AppearanceToggle, useAppearance } from "@/components/shell/Appearance";
import { LanguageToggle } from "@/components/shell/LanguageToggle";
import { SearchTrigger } from "@/components/shell/SearchTrigger";
import { mountRenderer, type OrbitRenderer } from "./renderer";
import { loadOrbitImages, watchLocalFilm, type OrbitImages } from "./belt-images";

export function OrbitCover() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const { appearance } = useAppearance();
  const [active, setActive] = useState<PartId | null>(null);
  const [paused, setPaused] = useState(false);
  const [farView, setFarView] = useState(false);
  const [ready, setReady] = useState(false);
  const navigation = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const paintHost = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const readout = useRef<HTMLOutputElement>(null);
  const wake = useRef<() => void>(() => {});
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

  useEffect(() => {
    motion.current.night = appearance === "dark";
    wake.current();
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
    let warmth: ReturnType<typeof setTimeout> | undefined;
    const nav = navigation.current;
    function followScroll() {
      nav?.toggleAttribute("data-docked", window.scrollY > 52);
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    state.reduced = reduced.matches;
    const schedule = () => {
      if (mounted && inView && !document.hidden && !frame) frame = requestAnimationFrame(tick);
    };
    wake.current = () => {
      dirty = true;
      schedule();
    };

    function tick(time: number) {
      frame = 0;
      if (!mounted || !inView || document.hidden) return;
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
      if (renderer && !renderer.paint(state.yaw, state.wind, state.blend)) {
        previous = 0;
        dirty = false;
        return;
      }
      if (renderer && firstPaint) {
        firstPaint = false;
        setReady(true);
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
      restore();
    });
    const sizing = new ResizeObserver(resize);
    viewport.observe(box);
    sizing.observe(box);
    window.addEventListener("scroll", followScroll, { passive: true });
    followScroll();
    document.addEventListener("visibilitychange", restore);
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
          renderer.paint(state.yaw, state.wind, state.blend);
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
      renderer?.dispose();
      images?.dispose();
      clearTimeout(warmth);
      window.removeEventListener("scroll", followScroll);
      container.replaceChildren();
      viewport.disconnect();
      sizing.disconnect();
      document.removeEventListener("visibilitychange", restore);
      reduced.removeEventListener("change", motionPreference);
      container.removeEventListener("webglcontextlost", lost, true);
    };
  }, []);

  useEffect(() => {
    const close = (e: globalThis.PointerEvent) => {
      if (menu.current?.open && e.target instanceof Node && !menu.current.contains(e.target)) menu.current.open = false;
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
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
  function quickLink(stop: (typeof destinations)[number]) {
    return (
      <Link
        key={stop.id}
        data-quick={stop.id}
        data-lit={active === stop.id || undefined}
        href={stop.href}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") highlight(stop.id, true);
        }}
        onPointerLeave={() => highlight(null)}
        onFocus={() => highlight(stop.id, true)}
        onBlur={() => highlight(null)}
      >
        {stop.name[lang]}
      </Link>
    );
  }

  return (
    <section className="orbit-cover" aria-labelledby="orbit-title">
      <div className="orbit-nav" ref={navigation}>
        <nav className="orbit-wing orbit-left" aria-label={zh ? "栏目目录" : "Directory"}>
          {destinations.slice(0, 3).map(quickLink)}
        </nav>
        <details
          className="orbit-mobile-menu"
          ref={menu}
          onKeyDown={(e) => {
            if (e.key === "Escape" && menu.current) {
              menu.current.open = false;
              menu.current.querySelector("summary")?.focus();
            }
          }}
        >
          <summary>
            <Menu size={18} />
            {zh ? "目录" : "Menu"}
          </summary>
          <nav aria-label={zh ? "栏目目录" : "Directory"}>
            {destinations.map(quickLink)}
            <LanguageToggle />
          </nav>
        </details>
        <div className="orbit-wing orbit-right">
          <nav aria-label={zh ? "社区栏目" : "Community"}>{destinations.slice(3).map(quickLink)}</nav>
          <div className="orbit-tools">
            <SearchTrigger compact />
            <AppearanceToggle />
            <LanguageToggle className="orbit-desktop-lang" />
          </div>
        </div>
      </div>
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
