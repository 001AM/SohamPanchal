import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Writing from "./pages/Writing";
import Post from "./pages/Post";
import Work from "./pages/Work";

const OffDuty = lazy(() => import("./pages/OffDuty"));

const NAV = [["/work", "Work"], ["/writing", "Writing"], ["/off-duty", "Off duty"]];
const MOVED: Record<string, string> = {
  "/projects": "/work", "/builds": "/work", "/systems": "/work", "/about": "/", "/now": "/", "/contact": "/",
  "/photography": "/off-duty", "/explore": "/off-duty",
};

function Frame() {
  const { pathname, hash } = useLocation();
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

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
          <button type="button" onClick={toggle}>{theme === "dark" ? "Light" : "Dark"}</button>
        </nav>
      </header>
      <main id="main" key={pathname}>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work" element={<Work />} />
            <Route path="/writing" element={<Writing />} />
            <Route path="/writing/:slug" element={<Post />} />
            <Route path="/off-duty" element={<OffDuty />} />
            {Object.entries(MOVED).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
            <Route path="*" element={<div className="wrap page"><h1>Nothing at this address</h1><p><Link to="/">Go home</Link></p></div>} />
          </Routes>
        </Suspense>
      </main>
      <footer className="foot wrap" id="contact">
        <p>Want to talk LLM systems, markets or C++? Email <a href="mailto:sohampanchal1469@gmail.com">sohampanchal1469@gmail.com</a>.</p>
        <ul>
          {[["X @Soham0001AM", "https://x.com/Soham0001AM"], ["GitHub", "https://github.com/001AM"], ["Medium", "https://medium.com/@sohampanchal1469"],
            ["LinkedIn", "https://www.linkedin.com/in/soham-panchal-430956255/"], ["LeetCode", "https://leetcode.com/u/001AM/"],
            ["Chess.com", "https://www.chess.com/member/soham0410"], ["Substack", "https://substack.com/@soham04"], ["Dev.to", "https://dev.to/001am"]].map(([label, url]) => (
            <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label}</a></li>
          ))}
        </ul>
      </footer>
    </>
  );
}

export default function App() {
  return <BrowserRouter><Frame /></BrowserRouter>;
}
