import { useEffect, useRef, useState } from "react";

/**
 * Hairline scroll progress bar at the top of the viewport.
 * Uses native CSS `animation-timeline: scroll()` when supported and falls back
 * to a passive scroll listener otherwise, respecting reduced-motion preferences.
 */
const ScrollProgress = () => {
  const barRef = useRef<HTMLDivElement>(null);
  const [useNative, setUseNative] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setUseNative(false);
      return;
    }

    const supportsNative =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("animation-timeline", "scroll()");

    setUseNative(supportsNative);
    if (supportsNative) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      el.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-[65] h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className={`h-full w-full origin-left bg-gradient-to-r from-primary/60 via-primary to-primary/80 ${
          useNative ? "scroll-progress-native" : ""
        }`}
        style={useNative ? undefined : { transform: "scaleX(0)" }}
      />
    </div>
  );
};

export default ScrollProgress;
