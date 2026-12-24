// Small interactive pieces shared by every page.
import { RIDGE } from "./data/ridge";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PHOTOS, SKILL_ART, thumb } from "./data/photos";
import { calm } from "./motion";

// React 18 has no `inert` prop yet, so it goes through as a plain attribute
const inert = (on: boolean) => (on ? { inert: "" } : {}) as object;

/** A skill set as a bank card. It leans towards the mouse and turns over under it; a tap, or Enter from the keyboard, does the same. */
export function SkillCard({ title, skills }: { title: string; skills: string }) {
  const [open, setOpen] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const mouse = useRef(false);
  const lean = (x: number, y: number) => {
    card.current?.style.setProperty("--x", x.toFixed(3));
    card.current?.style.setProperty("--y", y.toFixed(3));
  };
  return (
    <div
      ref={card}
      className={open ? "bank open" : "bank"}
      data-reveal
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || calm()) return;
        const b = e.currentTarget.getBoundingClientRect();
        lean((e.clientX - b.left) / b.width - 0.5, (e.clientY - b.top) / b.height - 0.5);
      }}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(true); }}
      onPointerLeave={(e) => { lean(0, 0); if (e.pointerType === "mouse") setOpen(false); }}
    >
      <div className="bank-lean"><div className="bank-turn">
        <div className="bank-side front" {...inert(open)}>
          <img src={SKILL_ART[title]} alt="" loading="lazy" width="1200" height="756" />
          <h3>{title}</h3>
          <p>Soham Panchal</p>
        </div>
        <div className="bank-side back" {...inert(!open)}>
          <i aria-hidden="true" />
          <p className="strip-text">{skills}</p>
          <p>{title}</p>
        </div>
      </div></div>
      <button type="button" className="turn" aria-expanded={open} aria-label={title}
        onPointerDown={(e) => { mouse.current = e.pointerType === "mouse"; }}
        onClick={(e) => { if (e.detail === 0 || !mouse.current) setOpen(!open); }} />
    </div>
  );
}

/** A heading whose words light up as it is scrolled through. */
export function Words({ children }: { children: string }) {
  const words = children.split(" ");
  return (
    <span className="words" data-progress>
      {words.map((w, i) => <span key={i} style={{ "--at": (i / words.length).toFixed(3) } as React.CSSProperties}>{w}{i < words.length - 1 ? " " : ""}</span>)}
    </span>
  );
}

const TILES = Array.from({ length: 100 }, (_, i) => i);
/** Where tile i of 100 sits for each fact, in twentieths of the width: 20 columns, then a square of 100, then 10 stacks. */
const PLACE = [
  (i: number) => [i % 20, 2.5 + Math.floor(i / 20), 0.86],
  (i: number) => [5 + (i % 10), Math.floor(i / 10), 0.86],
  (i: number) => [(i % 5) * 4 + 0.15, Math.floor((i % 10) / 5) * 4 + 1.15, 3.7],
];

/** Three facts told by the same hundred tiles. They rearrange per fact, and the mouse or a finger counts through them. */
export function Facts({ items }: { items: string[][] }) {
  const [at, setAt] = useState(0);
  const [reach, setReach] = useState<number>(); // how far the pointer is across the tiles, 0 to 1
  const [auto, setAuto] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (calm() || !box.current) return;
    const seen = new IntersectionObserver(([e]) => setAuto(e.isIntersecting), { threshold: 0.4 });
    seen.observe(box.current);
    return () => seen.disconnect();
  }, []);
  const playing = auto && reach === undefined;
  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setAt((at + 1) % items.length), 5000);
    return () => clearTimeout(id);
  }, [playing, at, items.length]);

  const [, number, rest] = items[at][0].match(/^(\d+)(.*)$/)!;
  const full = Number(number);
  const n = reach === undefined ? full : Math.min(full, Math.max(1, Math.ceil(reach * full)));
  const lit = (i: number) => (at === 0 ? i % 20 < n : at === 1 ? i >= n : i % 10 < n);
  const scrub = (e: React.PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    const from = at === 1 ? 0.25 : 0, span = at === 1 ? 0.5 : 1; // the square fills only the middle half
    setReach(Math.min(1, Math.max(0, ((e.clientX - b.left) / b.width - from) / span)));
  };
  return (
    <div className="facts" ref={box} data-reveal>
      <div className="facts-tabs" role="group">
        {items.map(([label], i) => (
          <button key={label} type="button" aria-pressed={i === at} onClick={() => { setAt(i); setReach(undefined); }}>
            {label}{i === at && <i key={String(playing)} className={playing ? "run" : ""} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div className="facts-stage">
        <div className="facts-words">
          {items.map(([label, text], i) => (
            <p key={label} className={i === at ? "on" : ""} aria-hidden={i !== at}>
              <b className="big">{i === at && at < 2 ? <><span aria-hidden="true">{n}{rest}</span><span className="sr">{label}</span></> : label}</b> <span>{text}</span>
            </p>
          ))}
        </div>
        <div className={`tiles tiles-${at}`} aria-hidden="true" onPointerMove={scrub} onPointerDown={scrub} onPointerLeave={() => setReach(undefined)} onPointerUp={(e) => e.pointerType !== "mouse" && setReach(undefined)}>
          {TILES.map((i) => {
            const [x, y, size] = PLACE[at](i);
            return <i key={i} className={lit(i) ? "lit" : ""} style={{ left: `${x * 5}%`, top: `${y * 10}%`, width: `${size * 5}%`, height: `${size * 10}%`, transitionDelay: reach === undefined ? `${(i % 20) * 14}ms` : "0ms" }} />;
          })}
        </div>
      </div>
    </div>
  );
}

/** One of his photographs, drifting slightly inside its frame, with its own caption. */
export function Photo({ file, className = "", caption = true }: { file: string; className?: string; caption?: boolean }) {
  const alt = PHOTOS.find(([f]) => f === file)?.[1] ?? "";
  return (
    <figure className={`photo ${className}`}>
      <div className="frame"><div data-parallax="-0.09"><img src={`/images/${file}`} alt={alt} loading="lazy" /></div></div>
      {caption && <figcaption>{alt}</figcaption>}
    </figure>
  );
}

/** Shows one passage at a time in large type. Arrows, or a swipe, move on. */
export function Slides({ items }: { items: string[] }) {
  const [at, setAt] = useState(0);
  const from = useRef(0);
  const go = (d: number) => setAt((i) => (i + d + items.length) % items.length);
  return (
    <div className="slides" onPointerDown={(e) => { from.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - from.current; if (e.pointerType !== "mouse" && Math.abs(d) > 40) go(d < 0 ? 1 : -1); }}>
      <div className="slides-stack" aria-live="polite">
        {items.map((t, i) => <p key={t} className={i === at ? "on" : i < at ? "past" : ""} aria-hidden={i !== at}>{t}</p>)}
      </div>
      <div className="slides-nav">
        <span className="dots" aria-hidden="true">{items.map((t, i) => <i key={t} className={i === at ? "on" : ""} />)}</span>
        <button type="button" aria-label="Previous" onClick={() => go(-1)}><Arrow back /></button>
        <button type="button" aria-label="Next" onClick={() => go(1)}><Arrow /></button>
      </div>
    </div>
  );
}

export const Arrow = ({ back = false }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={back ? "M19 12H5M11 6 5 12 11 18" : "M5 12H19M13 6 19 12 13 18"} /></svg>
);

/** Four points planted on four summits of a real ridge. The skyline is drawn over the photo as the reader scrolls. */
const SUMMITS = [[100, 925], [349, 929], [654, 913], [897, 896]]; // in the photo's own pixels
export const Peaks = ({ items }: { items: string[][] }) => (
  <div className="peaks" data-progress>
    <div className="peaks-view">
      <div>
        <img src="/images/trip_012.jpg" alt="Dhauladhar peaks at dusk" width="1200" height="1600" loading="lazy" />
        <svg viewBox="0 0 1200 1600" aria-hidden="true">
          <path d={RIDGE} />
          {SUMMITS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="8" />)}
        </svg>
      </div>
    </div>
    <ol>
      {items.map(([title, text], i) => (
        <li key={title} style={{ "--x": SUMMITS[i][0], "--y": SUMMITS[i][1], "--to": SUMMITS[i + 1]?.[0] ?? 1190 } as CSSProperties}>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  </div>
);

/** The opening of every inner page: centred words over a row of five photographs, every second one arched. */
export const PageHead = ({ label, title, lede, photos, children }: { label: string; title: string; lede: string; photos: string[]; children: ReactNode }) => (
  <header className="head wrap">
    <div className="head-text">
      <p className="label">{label}</p>
      <h1>{title}</h1>
      <p className="lede">{lede}</p>
      <p className="head-go">{children}</p>
    </div>
    <ul className="arches">
      {photos.map((file) => (
        <li key={file}><div className="frame"><div data-parallax="-0.09"><img src={thumb(file)} alt={PHOTOS.find(([f]) => f === file)?.[1] ?? ""} /></div></div></li>
      ))}
    </ul>
  </header>
);
