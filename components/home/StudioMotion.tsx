/**
 * [INPUT]: Depends on next-intl Studio messages, framer-motion, hls.js, and browser viewport APIs
 * [OUTPUT]: Exports the loading/motion controller and cycling hero role component
 * [POS]: Client interaction layer for the dark OO Webs portfolio; semantic content remains server-rendered
 * [PROTOCOL]: Update this header on changes, then check AGENTS.md
 */
"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function StudioRole() {
  const t = useTranslations("Landing.Studio");
  const roles = t.raw("hero.roles") as string[];
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % roles.length),
      2200,
    );
    return () => window.clearInterval(timer);
  }, [reducedMotion, roles.length]);

  if (reducedMotion) {
    return <span className="font-serif italic text-white">{roles[0]}</span>;
  }

  return (
    <span className="inline-grid min-w-[9em] overflow-hidden align-bottom">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={roles[index]}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35 }}
          className="col-start-1 row-start-1 font-serif italic text-white"
        >
          {roles[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function StudioMotion() {
  const t = useTranslations("Landing.Studio");
  const words = t.raw("loading.words") as string[];
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setCount(100);
      setLoading(false);
      return;
    }
    const start = performance.now();
    let frame = 0;
    let completionTimer = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 2100);
      setCount(Math.round(progress * 100));
      setWordIndex(
        Math.min(words.length - 1, Math.floor(progress * words.length)),
      );
      if (progress < 1) frame = requestAnimationFrame(tick);
      else completionTimer = window.setTimeout(() => setLoading(false), 260);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(completionTimer);
    };
  }, [reducedMotion, words.length]);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-studio-home]");
    if (!root) return;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    const reveals = Array.from(
      root.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    const parallax = Array.from(
      root.querySelectorAll<HTMLElement>("[data-parallax]"),
    );
    const progress = root.querySelector<HTMLElement>("[data-scroll-progress]");
    const nav = root.querySelector<HTMLElement>("[data-floating-nav]");
    let frame = 0;

    root.dataset.motionReady = reduced ? "reduced" : "true";
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).dataset.revealed = "true";
          observer.unobserve(entry.target);
        }),
      { rootMargin: "0px 0px -10%", threshold: 0.08 },
    );
    reveals.forEach((element) => observer.observe(element));

    const render = () => {
      frame = 0;
      const range = document.documentElement.scrollHeight - innerHeight;
      progress?.style.setProperty(
        "--scroll-progress",
        `${range > 0 ? scrollY / range : 0}`,
      );
      nav?.toggleAttribute("data-scrolled", scrollY > 80);
      if (reduced) return;
      parallax.forEach((element) => {
        const rect = element.getBoundingClientRect();
        const ratio = (innerHeight - rect.top) / (innerHeight + rect.height);
        const distance = (Math.min(1, Math.max(0, ratio)) - 0.5) * 150;
        element.style.setProperty("--parallax-y", `${distance.toFixed(1)}px`);
      });
    };
    const requestFrame = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    render();
    addEventListener("scroll", requestFrame, { passive: true });
    addEventListener("resize", requestFrame, { passive: true });
    return () => {
      observer.disconnect();
      removeEventListener("scroll", requestFrame);
      removeEventListener("resize", requestFrame);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const videos = Array.from(
      document.querySelectorAll<HTMLVideoElement>("[data-hls-video]"),
    );
    const players: Array<{ destroy: () => void }> = [];
    let deferredObserver: IntersectionObserver | undefined;
    let cancelled = false;

    if (reducedMotion) {
      videos.forEach((video) => video.pause());
      return;
    }

    void import("hls.js").then(({ default: Hls }) => {
      if (cancelled) return;
      const attach = (video: HTMLVideoElement) => {
        const source = video.dataset.hlsSource;
        if (!source) return;
        if (Hls.isSupported()) {
          const player = new Hls({ enableWorker: true, lowLatencyMode: false });
          player.loadSource(source);
          player.attachMedia(video);
          player.on(
            Hls.Events.MANIFEST_PARSED,
            () => void video.play().catch(() => undefined),
          );
          players.push(player);
        } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = source;
          void video.play().catch(() => undefined);
        }
      };

      deferredObserver = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            attach(entry.target as HTMLVideoElement);
            deferredObserver?.unobserve(entry.target);
          }),
        { rootMargin: "400px 0px" },
      );

      videos.forEach((video) => {
        if (video.hasAttribute("data-hls-deferred")) {
          deferredObserver?.observe(video);
        } else {
          attach(video);
        }
      });
    });
    return () => {
      cancelled = true;
      deferredObserver?.disconnect();
      players.forEach((player) => player.destroy());
    };
  }, [reducedMotion]);

  return (
    <>
      <div
        aria-hidden="true"
        data-scroll-progress
        className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[2px] origin-left bg-gradient-to-r from-[#89aacc] to-[#4e85bf] [transform:scaleX(var(--scroll-progress,0))]"
      />
      <AnimatePresence>
        {loading && (
          <motion.div
            key="loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: "-100%" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[100] bg-[#0a0a0a] text-white"
          >
            <p className="absolute left-6 top-6 text-[10px] uppercase tracking-[0.32em] text-white/45 md:left-10 md:top-9">
              {t("loading.label")}
            </p>
            <div className="absolute inset-0 grid place-items-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={words[wordIndex]}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 0.72, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="font-serif text-5xl italic md:text-7xl"
                >
                  {words[wordIndex]}
                </motion.p>
              </AnimatePresence>
            </div>
            <p className="absolute bottom-10 right-6 font-serif text-7xl tabular-nums md:bottom-14 md:right-10 md:text-9xl">
              {String(count).padStart(3, "0")}
            </p>
            <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
              <div
                className="h-full origin-left bg-gradient-to-r from-[#89aacc] to-[#4e85bf]"
                style={{ transform: `scaleX(${count / 100})` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
