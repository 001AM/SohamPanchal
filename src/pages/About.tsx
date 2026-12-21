import { useEffect } from "react";
import { Link } from "react-router-dom";
import { stats } from "../lib/content";

const PRINCIPLES = [
  ["I build it to understand it", "I learned how exchanges match orders by writing a small matching engine."],
  ["I want the numbers first", "If something is slow or expensive, I measure it before I guess."],
  ["I say what a result is worth", "My benchmarks ran on a laptop, so I call them laptop benchmarks."],
  ["I keep the unrelated hobbies", "Photography, chess and Formula 1 do nothing for my CV. That is not what they are for."],
];

export default function About() {
  useEffect(() => { document.title = "About | Soham Panchal"; }, []);
  const lc = stats.leetcode;
  return (
    <div className="wrap page">
      <div className="intro">
        <div>
          <h1>Hi, I'm Soham.</h1>
          <p className="lede">I'm an engineer from Mumbai. I like taking a system I don't understand, building a small version of it, and writing down what surprised me.</p>
          <p>I have a BE in Computer Engineering from the University of Mumbai. The work I enjoy most is in AI and finance, where unreliable software and bad data get noticed quickly.</p>
          <p>Outside work I trek, take photographs, play chess and follow Formula 1. I like cars too.</p>
        </div>
        <img src="/images/soham.jpeg" alt="Soham, smiling, leaning against a rough concrete wall" width="1350" height="1800" />
      </div>

      <section className="memory">
        <blockquote>I was eating sev puri when Sachin got out. I was so stunned that I dropped it.</blockquote>
        <div>
          <p>That was the 2011 World Cup final. I followed cricket closely until around 2018 or 2019, then slowly stopped watching. I still remember the sev puri.</p>
          <p>I think you need one moment like that before a sport becomes yours. Formula 1 has given me mine. Football hasn't yet.</p>
        </div>
      </section>

      <section className="split">
        <h2>How I work</h2>
        <dl>{PRINCIPLES.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </section>

      <section className="split">
        <h2>What I won't pretend</h2>
        <div className="blunt">
          <p>I have never worked on a real high-frequency trading system. I built a small simulated one to learn how they work.</p>
          {lc && <p>I have solved {lc.all} problems on LeetCode, and only {lc.hard} of them were hard. I haven't entered a rated Codeforces contest yet. I'm still learning competitive C++.</p>}
          <p>My team did come 7th in the country at Smart India Hackathon 2024. I'm proud of that one.</p>
          <p>Most of my early articles are Django how-tos, because Django was what I was using. The newer ones are about AI and markets, because that's where I'm heading.</p>
        </div>
      </section>

      <p className="more"><Link to="/now">What I'm doing now</Link><Link to="/work">See the work</Link></p>
    </div>
  );
}
