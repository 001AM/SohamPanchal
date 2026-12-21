// Shared plumbing for the 3D scenes: WebGL check, theme colours, reduced motion, offscreen pause, drag.
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { invalidate } from "@react-three/fiber";
import "./three.css";

let webgl: boolean | undefined;
function hasWebGL() {
  if (webgl === undefined) {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      webgl = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}

function readColors() {
  const css = getComputedStyle(document.documentElement);
  const ctx = document.createElement("canvas").getContext("2d");
  // the 2D context normalises any CSS colour into something THREE.Color can parse
  const read = (name: string, fallback: string) => {
    const value = css.getPropertyValue(name).trim() || fallback;
    if (!ctx) return value;
    ctx.fillStyle = fallback;
    ctx.fillStyle = value;
    return ctx.fillStyle;
  };
  return { bid: read("--bid", "#2563eb"), ask: read("--ask", "#c0264b"), ink: read("--ink", "#1a1a1a"), paper: read("--paper", "#ffffff") };
}

export function useStage() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [colors, setColors] = useState(readColors);

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (ref.current) io.observe(ref.current);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const onMotion = () => setReduced(motion.matches);
    const onTheme = () => setColors(readColors());
    const mo = new MutationObserver(onTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    motion.addEventListener("change", onMotion);
    scheme.addEventListener("change", onTheme);
    onTheme();
    return () => {
      io.disconnect();
      mo.disconnect();
      motion.removeEventListener("change", onMotion);
      scheme.removeEventListener("change", onTheme);
    };
  }, []);

  const frameloop: "never" | "demand" | "always" = !visible ? "never" : reduced ? "demand" : "always";
  useEffect(() => invalidate(), [frameloop]);

  return { ref, visible, reduced, colors, frameloop, ok: hasWebGL() };
}

export const NoWebGL = () => <p className="three-fallback">The 3D view needs WebGL, which is not available here.</p>;

/** Pointer drag as per-event deltas. Captures only once it is clearly a drag, so clicks still reach the canvas. */
export function useDrag(onMove: (dx: number, dy: number) => void) {
  const last = useRef<{ x: number; y: number } | null>(null);
  const end = () => { last.current = null; };
  return {
    dragging: last,
    handlers: {
      onPointerDown: (e: PointerEvent) => { last.current = { x: e.clientX, y: e.clientY }; },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        if (!last.current) return;
        if (!e.buttons) return end();
        const dx = e.clientX - last.current.x;
        const dy = e.clientY - last.current.y;
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
          if (Math.hypot(dx, dy) < 4) return;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        last.current = { x: e.clientX, y: e.clientY };
        onMove(dx, dy);
        invalidate();
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
  };
}
