import { useEffect, useState } from "react";
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, StaticRouter, useLocation } from "react-router";
import Home from "./pages/Home";
import Writing from "./pages/Writing";
import Post from "./pages/Post";
import About from "./pages/About";
import Now from "./pages/Now";
import Outside from "./pages/Outside";
import Work from "./pages/Work";

const NAV = [["/about", "About"], ["/work", "Work"], ["/writing", "Writing"], ["/outside", "Outside"], ["/now", "Now"]];
const MOVED: Record<string, string> = {
  "/projects": "/work", "/builds": "/work", "/systems": "/work", "/contact": "/#contact",
  "/photography": "/outside", "/explore": "/outside", "/off-duty": "/outside",
};

function Frame() {
  const { pathname, hash } = useLocation();
  const [theme, setTheme] = useState(() => (typeof document !== "undefined" && document.documentElement.dataset.theme) || "dark");

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    setTheme(next);
  };

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <Link to="/" className="brand">Soham Panchal</Link>
        <nav aria-label="Main">
          {NAV.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
        </nav>
        <button type="button" className="theme" onClick={toggle}>{theme === "dark" ? "Light" : "Dark"}</button>
      </header>
      <main id="main" key={pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work" element={<Work />} />
          <Route path="/writing" element={<Writing />} />
          <Route path="/writing/:slug" element={<Post />} />
          <Route path="/about" element={<About />} />
          <Route path="/outside" element={<Outside />} />
          <Route path="/now" element={<Now />} />
          {Object.entries(MOVED).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
          <Route path="*" element={<div className="wrap page"><h1>Nothing at this address</h1><p><Link to="/">Go home</Link></p></div>} />
        </Routes>
      </main>
      <footer className="foot">
        <p>Soham Panchal, Mumbai</p>
        <ul>
          {[["X", "https://x.com/Soham0001AM"], ["GitHub", "https://github.com/001AM"], ["Medium", "https://medium.com/@sohampanchal1469"],
            ["LinkedIn", "https://www.linkedin.com/in/soham-panchal-430956255/"], ["LeetCode", "https://leetcode.com/u/001AM/"],
            ["Chess.com", "https://www.chess.com/member/soham0410"], ["Substack", "https://substack.com/@soham04"], ["Dev.to", "https://dev.to/001am"]].map(([label, url]) => (
            <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label}</a></li>
          ))}
        </ul>
      </footer>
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
