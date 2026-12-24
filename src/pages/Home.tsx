import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Logo, Notes, ProjectPile } from "../cards";
import { AgentFlow, OrderBook } from "../components";
import { PHOTOS, thumb } from "../data/photos";
import { Arrow, Facts, SkillCard, Words } from "../ui";
import { experience, projects } from "../data/projects";
import { posts } from "../lib/content";

const EMAIL = "sohampanchal1469@gmail.com";
const FACTS = [
  ["20 years", "of Indian market data behind the backtesting platform I built"],
  ["70% less", "manual analysis, after I automated the data pipelines"],
  ["10+ projects", "in production for financial and telecom clients in 3 countries"],
];

const SKILLS = [
  ["Languages", "Python, C++, SQL, TypeScript"],
  ["Markets", "Risk controls, backtesting, portfolio analytics"],
  ["AI", "Agents, tool calling, guardrails, LLM tracing"],
  ["Production", "FastAPI, PostgreSQL, Redis, AWS, Docker"],
];

const RIBBON = SKILLS.flatMap(([, d]) => d.split(", "));

// the photographs that go round on the carousel, with his own captions
const ROLL = ["trip_012.jpg", "mumbai_205.jpg", "mumbai_169.jpg", "trip_101.jpg", "mumbai_132.jpg", "trip_013.jpg", "IMG-20220718-WA0020.jpg", "mumbai_278.jpg", "trip_060.jpg", "mumbai_183.jpg", "IMG-20230218-WA0035.jpg", "mumbai_028.jpg"]
  .map((file) => PHOTOS.find(([f]) => f === file)!);

const AI = [
  "I architected an AI agent platform for a Saudi Arabian telecom client, with tool execution, guardrails and human-in-the-loop approvals.",
  "I also built one dashboard over Anthropic, OpenAI, Gemini and Mistral that traces every call with Langfuse: prompts, latency, tokens and cost.",
];

function CopyEmail() {
  const [label, setLabel] = useState("Copy address");
  const copy = () => navigator.clipboard.writeText(EMAIL).then(() => setLabel("Copied"), () => setLabel("Could not copy"));
  return <button type="button" className="btn" onClick={copy} aria-live="polite">{label}</button>;
}

const Mail = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true"><path d="M3 5.500H21V18.500H3ZM3 6.500 12 13 21 6.500" /></svg>;

export default function Home() {
  useEffect(() => { document.title = "Soham Panchal | Software Engineer, Markets and Risk Technology"; }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="ghost" data-parallax="0.55" data-from="top" aria-hidden="true"><span data-depth="36">Soham</span></div>
        <div className="figure" data-parallax="0.28" data-from="top"><div data-depth="-18"><img src="/images/soham-cutout.webp" alt="Soham, smiling" width="1350" height="825" /></div></div>
        <div className="wrap hero-in">
          <div className="hero-say" data-parallax="0.12" data-from="top">
            <h1>I build software for markets and risk.</h1>
            <Link className="btn" to="/work">See my work</Link>
          </div>
          <Link className="polaroid" to="/outside" data-parallax="-0.22" data-from="top">
            <span data-depth="-30"><img src="/images/thumb/trip_012.jpg" alt="" /><span>Dhauladhar peaks at dusk</span></span>
          </Link>
          <div className="hero-name" data-parallax="0.06" data-from="top">
            <p>Software Engineer, Markets and Risk Technology</p>
            <p className="name" aria-label="Soham">{[..."Soham"].map((l, i) => <span key={i} aria-hidden="true" style={{ animationDelay: `${450 + i * 70}ms` }}>{l}</span>)}</p>
          </div>
          <Link className="talk" to="/#contact" data-parallax="0.06" data-from="top">
            <img src="/images/thumb/soham.jpeg" alt="" />
            <span><b>Soham Panchal</b>Get in touch</span>
            <i><Arrow /></i>
          </Link>
        </div>
      </section>

      <div className="ribbon"><div>{[0, 1].map((n) => <ul key={n} aria-hidden={n === 1}>{RIBBON.map((t, i) => <li key={`${t}${i}`}>{t}</li>)}</ul>)}</div></div>

      <section className="band">
        <div className="wrap">
          <div className="opening">
            <p className="statement"><Words>I'm Soham, a software engineer in Mumbai.</Words></p>
            <p className="lede" data-reveal>I build trading risk controls, backtesting platforms and market data pipelines in Python, C++ and SQL, and AI agents that act only within guardrails.</p>
          </div>
          <Facts items={FACTS} />
        </div>
      </section>

      <section className="band tint">
        <div className="wrap">
          <h2 className="statement centre" data-reveal>Simulated order book, matched in your browser</h2>
          <OrderBook />
        </div>
      </section>

      <section className="band">
        <div className="wrap banks">
          {SKILLS.map(([t, d]) => <SkillCard key={t} title={t} skills={d} />)}
        </div>
      </section>

      <section className="band tint" id="ai">
        <div className="wrap">
          <h2 className="statement centre"><Words>AI that asks before it acts.</Words></h2>
          <AgentFlow />
          <div className="pair">{AI.map((t) => <p key={t} data-reveal>{t}</p>)}</div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 className="statement centre" data-reveal>Projects</h2>
          <ProjectPile items={projects.slice(0, 4)} />
          <p className="centre-go"><Link className="btn" to="/work#projects">All {projects.length} projects<Arrow /></Link></p>
        </div>
      </section>

      <section className="band tint">
        <div className="wrap">
          <h2 className="statement centre" data-reveal>Experience</h2>
          <ol className="jobs" data-draw>
            {experience.map((e) => (
              <li key={e.company}>
                <p className="when">{e.dates}</p>
                <div><h3>{e.role}</h3><p className="kind">{e.company}</p></div>
                <p>{e.points[0]}</p>
              </li>
            ))}
          </ol>
          <p className="centre-go"><Link className="btn" to="/work#experience">Full experience<Arrow /></Link></p>
        </div>
      </section>

      <section className="band roll-band">
        <div className="wrap title">
          <h2 className="statement"><Words>Where I go when the laptop closes.</Words></h2>
          <Link className="btn" to="/outside">Treks and photographs</Link>
        </div>
        <div className="roll"><div>
          {[0, 1].map((n) => (
            <ul key={n} aria-hidden={n === 1}>
              {ROLL.map(([f, alt]) => <li key={f}><Link to="/outside" tabIndex={n ? -1 : undefined}><img src={thumb(f)} alt="" loading="lazy" /><span>{alt}</span></Link></li>)}
            </ul>
          ))}
        </div></div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 className="statement centre" data-reveal>Writing</h2>
          <div data-reveal><Notes items={posts.slice(0, 4)} /></div>
          <p className="centre-go"><Link className="btn" to="/writing">All {posts.length} pieces<Arrow /></Link></p>
        </div>
      </section>

      <section className="band tint" id="contact">
        <div className="wrap contact">
          <div>
            <h2 className="statement"><Words>Building trading or risk systems? Let's talk.</Words></h2>
            <p className="lede">I want to build software at a quant fund, a bank or a financial firm.</p>
          </div>
          <div className="contact-card" data-reveal>
            <div className="who"><img src="/images/thumb/soham.jpeg" alt="" loading="lazy" /><p><b>Soham Panchal</b>Software Engineer, Markets and Risk Technology</p></div>
            <p className="reach"><Mail /><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
            <CopyEmail />
            <ul>
              <li><a href="https://www.linkedin.com/in/soham-panchal-430956255/" target="_blank" rel="noopener noreferrer"><Logo name="LinkedIn" />LinkedIn<Arrow /></a></li>
              <li><a href="https://github.com/001AM" target="_blank" rel="noopener noreferrer"><Logo name="GitHub" />GitHub<Arrow /></a></li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
