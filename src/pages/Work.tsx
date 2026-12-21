import { useEffect } from "react";

const gh = (name: string) => `https://github.com/001AM/${name}`;

const PROJECTS = [
  {
    name: "quant-execution-lab",
    built: "Python, C++",
    text: [
      "A trading research and execution simulator, not a live trading application. Python handles market data, an event-driven backtester, portfolio accounting and risk. C++ handles a price-time priority order book, matching engine, TWAP, VWAP and POV execution, and benchmarks.",
      "The recorded Apple M4 release build reaches about 1.07M operations per second on a mixed workload. That is local evidence, not exchange latency. The Python and C++ halves are still independent: a strategy cannot send orders into the engine.",
    ],
  },
  {
    name: "BackTesting",
    built: "FastAPI, React, PostgreSQL",
    text: ["A backtesting platform for Indian equities. You filter and rank companies on fundamentals, choose a rebalancing period and position sizing, then look at the equity curve, drawdowns and trade log."],
  },
  {
    name: "llmstackwatch-python",
    built: "Python",
    text: ["A small SDK that wraps calls to OpenAI, Anthropic and Google models and posts the duration and token counts of each traced call to a logging endpoint."],
  },
  {
    name: "llm-stack-monitor",
    built: "FastAPI, React",
    text: [
      "The server and dashboard side of the same idea: sign-in, API keys and a data model for traces and generations.",
      "It is unfinished. The logging endpoint prints what it receives without storing it, and the dashboard charts run on hard-coded sample data.",
    ],
  },
];

export default function Work() {
  useEffect(() => { document.title = "Work | Soham Panchal"; }, []);

  return (
    <div className="wrap page">
      <h1>Work</h1>
      <p className="lede">Four repositories, including what is missing from them.</p>
      <ul className="projects">
        {PROJECTS.map((p) => (
          <li key={p.name}>
            <div>
              <h2><a href={gh(p.name)} target="_blank" rel="noopener noreferrer">{p.name}</a></h2>
              <p className="meta">{p.built}</p>
            </div>
            <div>{p.text.map((t) => <p key={t}>{t}</p>)}</div>
          </li>
        ))}
      </ul>
      <h2>Day job</h2>
      <p className="measure">As listed on my <a href={gh("001AM")} target="_blank" rel="noopener noreferrer">GitHub profile</a>: full-stack developer at AltissAdvance Tech, on a WhatsApp Business platform built with Django, React and MySQL.</p>
    </div>
  );
}
