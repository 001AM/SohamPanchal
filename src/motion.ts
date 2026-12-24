// All scroll movement in one place. Elements opt in with data attributes:
//   data-reveal            fades in once, when it enters the screen (marked with data-in, which React re-renders leave alone)
//   data-parallax="0.2"    moves at a fraction of the scroll speed
//   data-depth="12"        leans that many pixels away from the mouse
//   data-progress          gets --progress, 0 to 1, as it crosses the screen
//   data-pile              its children stick and shrink a little as the next one slides over them
//   data-draw              gets --draw, 0 to 1, as a line drawn down to where the reader is; children it has passed get data-in
import { useEffect } from "react";

export const calm = () => typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useMotion(key: string) {
  useEffect(() => {
    const top = () => document.documentElement.toggleAttribute("data-scrolled", scrollY > 24);
    top();
    addEventListener("scroll", top, { passive: true });
    return () => removeEventListener("scroll", top);
  }, [key]);
  useEffect(() => {
    const reveal = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
    if (calm()) {
      reveal.forEach((el) => el.setAttribute("data-in", ""));
      document.querySelectorAll("[data-draw] > *").forEach((el) => el.setAttribute("data-in", ""));
      return;
    }
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.setAttribute("data-in", "");
      seen.unobserve(e.target);
    }), { rootMargin: "0px 0px -8% 0px" });
    reveal.forEach((el) => seen.observe(el));

    const layers = [...document.querySelectorAll<HTMLElement>("[data-parallax]")];
    const tracks = [...document.querySelectorAll<HTMLElement>("[data-progress]")];
    const piles = [...document.querySelectorAll<HTMLElement>("[data-pile]")].map((el) => [...el.children] as HTMLElement[]);
    const drawn = [...document.querySelectorAll<HTMLElement>("[data-draw]")];
    let frame = 0;
    const paint = () => {
      frame = 0;
      const vh = window.innerHeight;
      // read every position first, then write, so the browser lays out once per frame
      const boxes = layers.map((el) => el.parentElement!.getBoundingClientRect());
      const bars = tracks.map((el) => el.getBoundingClientRect());
      const cards = piles.map((pile) => pile.map((el) => el.getBoundingClientRect()));
      const lines = drawn.map((el) => ({ box: el.getBoundingClientRect(), rows: [...el.children].map((row) => row.getBoundingClientRect().top) }));
      piles.forEach((pile, p) => pile.forEach((el, i) => {
        const next = cards[p][i + 1];
        const cover = next ? Math.min(1, Math.max(0, (cards[p][i].bottom - next.top) / cards[p][i].height)) : 0;
        el.style.setProperty("--cover", cover.toFixed(3));
      }));
      drawn.forEach((el, i) => {
        const tip = vh * 0.72;
        el.style.setProperty("--draw", Math.min(1, Math.max(0, (tip - lines[i].box.top) / lines[i].box.height)).toFixed(4));
        [...el.children].forEach((row, r) => { if (lines[i].rows[r] < tip) row.setAttribute("data-in", ""); });
      });
      layers.forEach((el, i) => {
        const box = boxes[i];
        if (box.bottom < -200 || box.top > vh + 200) return;
        // hero layers start at rest at the top of the page; framed pictures are at rest mid-screen
        const travel = el.dataset.from === "top" ? Math.max(0, -box.top) : vh / 2 - (box.top + box.height / 2);
        el.style.translate = `0 ${(travel * Number(el.dataset.parallax)).toFixed(1)}px`;
      });
      tracks.forEach((el, i) => {
        const p = (vh - bars[i].top) / (vh + bars[i].height);
        el.style.setProperty("--progress", Math.min(1, Math.max(0, p)).toFixed(4));
      });
    };
    const queue = () => { frame ||= requestAnimationFrame(paint); };
    paint();
    const deep = [...document.querySelectorAll<HTMLElement>("[data-depth]")];
    const lean = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || scrollY > innerHeight) return;
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      deep.forEach((el) => { const d = Number(el.dataset.depth); el.style.transform = `translate3d(${(-x * d).toFixed(1)}px, ${(-y * d * 0.5).toFixed(1)}px, 0)`; });
    };
    if (deep.length) addEventListener("pointermove", lean, { passive: true });
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", lean);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, [key]);
}
