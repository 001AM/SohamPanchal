import { useEffect } from "react";
import { Link } from "react-router-dom";
import { stats } from "../lib/content";

const PRINCIPLES = [
  ["Follow the question", "Let curiosity cross disciplines instead of forcing every interest into one label."],
  ["Build to understand", "The fastest route from an abstract idea to real knowledge is often making something."],
  ["Pay close attention", "Good systems, photographs, and stories all begin with noticing what others overlook."],
  ["Keep the edges open", "Expertise matters, but so does leaving room for unfamiliar subjects and new obsessions."],
];

export default function About() {
  useEffect(() => { document.title = "About | Soham Panchal"; }, []);
  const lc = stats.leetcode;
  return (
    <div className="wrap page">
      <div className="intro">
        <div>
          <h1>Curiosity is the common thread.</h1>
          <p className="lede">I'm Soham Panchal, a builder from Mumbai. Engineering is a deep part of my practice, but the larger story includes writing, photography, mountains, chess, cars, and whatever I am learning next.</p>
          <p>I hold a BE in Computer Engineering from the University of Mumbai. I enjoy working on systems where reliability, data, and thoughtful product decisions matter, especially in AI and financial technology.</p>
          <p>Away from code, I write to sharpen ideas and photograph to sharpen attention. Trekking gets me out of abstraction. Chess brings me back to it.</p>
        </div>
        <img src="/images/soham.jpeg" alt="Soham, smiling, leaning against a rough concrete wall" width="1350" height="1800" />
      </div>

      <section className="memory">
        <blockquote>I was eating sev puri when Sachin got out. I was so stunned that I dropped it.</blockquote>
        <div>
          <p>That was the 2011 World Cup final, and it is still one of my clearest memories of caring about sport. I followed cricket closely until around 2018 or 2019, then gradually stopped watching. The memory stayed even after the habit disappeared.</p>
          <p>It is probably why I understand that a sport becomes meaningful through a story, not just its rules. Football has not given me that story yet. Formula 1 has.</p>
        </div>
      </section>

      <section className="split">
        <h2>How I try to work</h2>
        <dl>{PRINCIPLES.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </section>

      <section className="split">
        <h2>The blunt version</h2>
        <div className="blunt">
          <p>I have not worked on a production high-frequency trading system. I have built a small one to understand how they work.</p>
          {lc && <p>I have solved {lc.all} problems on LeetCode, and only {lc.hard} of them were hard. My Codeforces account has no rated contest yet. I am learning competitive C++ in the open, not claiming a rank.</p>}
          <p>My team placed 7th nationally at Smart India Hackathon 2024. I am proud of that one.</p>
          <p>Most of my early articles are Django how-tos, because that is what I was using. The newer ones are about AI and markets, because that is where I am heading.</p>
        </div>
      </section>

      <p className="more"><Link to="/now">What has my attention now</Link><Link to="/work">See the work</Link></p>
    </div>
  );
}
