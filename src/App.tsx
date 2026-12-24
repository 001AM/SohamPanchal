import { useEffect, useState } from "react";
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, StaticRouter, useLocation } from "react-router";
import Home from "./pages/Home";
import Writing from "./pages/Writing";
import Post from "./pages/Post";
import About from "./pages/About";
import Outside from "./pages/Outside";
import Work from "./pages/Work";
import Footer from "./footer";
import { calm, useMotion } from "./motion";

const NAV = [["/work", "Work"], ["/writing", "Writing"], ["/about", "About"], ["/outside", "Outside"]];
const MOVED: Record<string, string> = {
  "/now": "/about", "/projects": "/work", "/builds": "/work", "/systems": "/work", "/contact": "/#contact",
  "/photography": "/outside", "/explore": "/outside", "/off-duty": "/outside",
};

function Frame() {
  const { pathname, hash } = useLocation();
  const [theme, setTheme] = useState(() => (typeof document !== "undefined" && document.documentElement.dataset.theme) || "light");

  const [menu, setMenu] = useState(false);
  useMotion(pathname);

  useEffect(() => {
    setMenu(false);
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    const wide = matchMedia("(min-width: 821px)");
    const leave = () => setMenu(false);
    document.documentElement.classList.add("locked");
    addEventListener("keydown", close);
    wide.addEventListener("change", leave);
    return () => {
      document.documentElement.classList.remove("locked");
      removeEventListener("keydown", close);
      wide.removeEventListener("change", leave);
    };
  }, [menu]);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    const apply = () => { document.documentElement.dataset.theme = next; };
    if (document.startViewTransition && !calm()) document.startViewTransition(apply);
    else apply();
    localStorage.setItem("theme", next);
    setTheme(next);
  };

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className={`top${menu ? " menu-open" : ""}${pathname === "/" ? " over" : ""}`}>
        <div className="wrap bar">
          <Link to="/" className="brand" onClick={() => setMenu(false)}>Soham Panchal</Link>
          <nav id="menu" aria-label="Main">
            {NAV.map(([to, label]) => <NavLink key={to} to={to} onClick={() => setMenu(false)}>{label}</NavLink>)}
            <Link to="/#contact" onClick={() => setMenu(false)}>Contact</Link>
          </nav>
          <button type="button" className="theme" onClick={toggle}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {theme === "dark"
                ? <path d="M12 8A4 4 0 1 0 12 16 4 4 0 0 0 12 8ZM12 2.500V4.500M12 19.500V21.500M2.500 12H4.500M19.500 12H21.500M5.300 5.300 6.700 6.700M17.300 17.300 18.700 18.700M18.700 5.300 17.300 6.700M6.700 17.300 5.300 18.700" />
                : <path d="M20.500 14.500A8.500 8.500 0 1 1 9.500 3.500 7 7 0 0 0 20.500 14.500Z" />}
            </svg>
            <span>{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
          <button type="button" className="burger" aria-expanded={menu} aria-controls="menu" aria-label="Menu" onClick={() => setMenu(!menu)}><i /><i /></button>
        </div>
      </header>
      <main id="main" key={pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work" element={<Work />} />
          <Route path="/writing" element={<Writing />} />
          <Route path="/writing/:slug" element={<Post />} />
          <Route path="/about" element={<About />} />
          <Route path="/outside" element={<Outside />} />
          {Object.entries(MOVED).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
          <Route path="*" element={<div className="wrap head"><div className="head-text"><h1>Nothing at this address</h1><p><Link className="btn" to="/">Go home</Link></p></div></div>} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

/** One route as static markup, for scripts/prerender.mjs. */
export function Page({ url }: { url: string }) {
  return <StaticRouter location={url}><Frame /></StaticRouter>;
}

export default function App() {
  return <BrowserRouter><Frame /></BrowserRouter>;
}
