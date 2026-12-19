"use client";

import { useEffect, useRef, useState } from "react";
import { Stack } from "./stack";

const repository = "daveancheta/skills";
const repo = `https://github.com/${repository}`;

function useGitHubStars() {
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://api.github.com/repos/${repository}`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (Number.isSafeInteger(data?.stargazers_count)) setStars(data.stargazers_count);
      })
      .catch(() => { /* Keep the repository link usable offline or when rate-limited. */ });
    return () => controller.abort();
  }, []);

  return stars;
}

function GitHubLink({ stars }: { stars: number | null }) {
  const count = stars === null ? "" : `, ${stars} ${stars === 1 ? "star" : "stars"}`;
  return (
    <a className="github" href={repo} aria-label={`Star ${repository} on GitHub${count}`}>
      <span className="githubMark" aria-hidden="true" />
      <span>GitHub</span>
      <span className="stars">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
          <path d="m12 1 3.4 7 7.6 1.1-5.5 5.4 1.3 7.6-6.8-3.6-6.8 3.6 1.3-7.6L1 9.1 8.6 8Z"/>
        </svg>
        {stars === null ? "Star" : stars.toLocaleString("en-US")}
      </span>
    </a>
  );
}
const kits = [
  {
    name: "frontend-kit", title: "Frontend Kit",
    summary: "Build accessible, monochrome interfaces with React, Tailwind CSS, and shadcn/ui.",
    prompt: "Use frontend-kit to build a dashboard for freelance designers. Put overdue invoices first and include a client filter, a light theme, and an empty state.",
    icon: "M3 4h18v16H3zM3 9h18M9 9v11",
  },
  {
    name: "web-kit", title: "Web Kit",
    summary: "Start a Next.js app with Better Auth, PostgreSQL, and a dashboard for managing records.",
    prompt: "Use web-kit to build a Next.js project tracker with Neon and GitHub sign-in only. Let each user add, rename, and delete their own projects from the dashboard.",
    icon: "M12 2 1 8l11 6 11-6zM2 12l10 5.5L22 12M2 16l10 5.5L22 16",
  }
];

function Icon({ path }: { path: string }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>;
}

function Copy({ value, prompt = false }: { value: string; prompt?: boolean }) {
  const [status, setStatus] = useState("");
  const timer = useRef<number | undefined>(undefined);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("Copied");
    } catch {
      setStatus("Select the text to copy manually");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(""), 2200);
  }
  return <div className={prompt ? "prompt" : "command"}>
    {prompt ? <p>{value}</p> : <code aria-live="polite">{value}</code>}
    <button onClick={copy} aria-label={prompt ? "Copy example prompt" : "Copy install command"}>
      <Icon path={status === "Copied" ? "M4 12l5 5L20 6" : "M9 9h12v12H9zM15 5V3H3v12h2"}/>
    </button>
    <span role="status">{status}</span>
  </div>;
}

function Preview({ frontend }: { frontend: boolean }) {
  return (
    <span className="preview" aria-hidden="true">
      <svg viewBox="0 0 360 150" fill="white" stroke="black" strokeWidth="1.6">
        {frontend ? <>
          <rect x="68" y="23" width="216" height="144" rx="8" fill="black"/>
          <rect x="63" y="18" width="216" height="144" rx="8"/>
          <path d="M63 42H279M112 42V150"/>
          <path d="M76 30h1m8 0h1m8 0h1" strokeWidth="4" strokeLinecap="round"/>
          <path d="M74 58h26M74 72h20M74 86h24M74 100h15" stroke="#888" strokeWidth="3"/>
          <path d="M128 61h68" strokeWidth="7"/>
          <path d="M128 76h96M128 84h70" stroke="#aaa" strokeWidth="3"/>
          <rect x="128" y="98" width="68" height="35" rx="4" fill="black"/>
          <rect x="205" y="98" width="58" height="35" rx="4"/>
          <g className="cursor">
            <path d="M0 0 9 34 15 22 26 35 33 29 21 16 34 14Z" fill="black" stroke="white" strokeWidth="2.5"/>
          </g>
        </> : <>
          <path className="signal" d="M52 76H308M180 14V138" strokeDasharray="5 5"/>
          <rect x="144" y="43" width="76" height="76" rx="14" fill="black"/>
          <rect x="140" y="39" width="76" height="76" rx="14"/>
          <path d="M178 55 152 69 178 83 204 69Z" fill="black"/>
          <path d="m153 78 25 13 25-13m-50 9 25 13 25-13" strokeWidth="3" fill="none"/>
          <rect x="26" y="50" width="52" height="52" rx="11"/>
          <path d="M39 87V73H65V87ZM44 73V68a8 8 0 0 1 16 0v5M52 78v5"/>
          <rect x="282" y="50" width="52" height="52" rx="11"/>
          <path d="M295 66V86a13 5 0 0 0 26 0V66M295 76a13 5 0 0 0 26 0"/>
          <ellipse cx="308" cy="66" rx="13" ry="5"/>
        </>}
      </svg>
    </span>
  );
}

function Kit({ kit }: {kit: typeof kits[number]}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <article>
    <button className="kit" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
      <Preview frontend={kit.name === "frontend-kit"}/>
      <span><strong>{kit.title}</strong><span className="description">{kit.summary}</span></span>
      <Icon path="M5 19 19 5M6 5h13v13"/>
    </button>
    <dialog ref={dialog} aria-label={kit.title}>
      <button className="close" aria-label="Close" onClick={() => dialog.current?.close()}><Icon path="M6 6l12 12M6 18 18 6"/></button>
      <h2>{kit.title}</h2>
      <p>{kit.summary}</p>
      <h3>Install in your project</h3>
      <Copy value={`npx skills add daveancheta/skills --skill ${kit.name}`}/>
      <h3>Try this prompt</h3>
      <Copy value={kit.prompt} prompt/>
      <a href={`${repo}/blob/main/skills/${kit.name}/SKILL.md`}>Read SKILL.md ↗</a>
    </dialog>
  </article>;
}

const sections = [
  { id: "top", label: "Install" },
  { id: "kits", label: "Skills" },
  { id: "guide", label: "How to use" },
];

function Header({ stars }: { stars: number | null }) {
  const [active, setActive] = useState("top");
  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id));
    function update() {
      const line = Math.max(150, window.innerHeight * 0.3);
      const current = targets.findLast(target => target && target.getBoundingClientRect().top <= line);
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setActive(atEnd ? "guide" : current?.id ?? "top");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <header>
      <nav aria-label="Main navigation">
        <a className="homeMark" href="#top" aria-label="DVA Skills home"><span/></a>
        <div className="sections">
          {sections.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>
              {label}
            </a>
          ))}
        </div>
        <GitHubLink stars={stars}/>
      </nav>
    </header>
  );
}

export default function Home() {
  const stars = useGitHubStars();
  const [selected, select] = useState("");
  const [paused, pause] = useState(false);
  const command = `npx skills add daveancheta/skills --skill ${selected || '"*"'}`;
  const prompt = kits.find(kit => kit.name === selected)?.prompt ??
    "Use frontend-kit and web-kit to build a client portal for a design studio. Add Google sign-in, a project list, and a mobile-friendly dashboard.";
  const choices = (
    <div className="choices" role="group" aria-label="Choose skills to install">
      <button aria-pressed={!selected} onClick={() => select("")}>Both kits</button>
      {kits.map(kit => <button key={kit.name} aria-pressed={selected === kit.name}
        onClick={() => select(kit.name)}><Icon path={kit.icon}/>{kit.title}</button>)}
    </div>
  );
  return <>
    <Header stars={stars}/>
    <main id="top">
      <section className="hero">
        <div>
          <h1><span>Give your agent</span><span>new skills<span className="period">.</span></span></h1>
          <p>Two installable kits for coding agents. Go from a rough idea to a React interface or a full-stack Next.js app.</p>
          {choices}
          <Copy key={selected} value={command}/>
        </div>
        <div className="scene" data-kit={selected} data-paused={paused}
          onPointerMove={event => {
            if (paused || event.pointerType !== "mouse") return;
            const box = event.currentTarget.getBoundingClientRect();
            event.currentTarget.style.setProperty("--x", ((event.clientX - box.left) / box.width - .5) * 26 + "px");
            event.currentTarget.style.setProperty("--y", ((event.clientY - box.top) / box.height - .5) * 18 + "px");
          }}
          onPointerLeave={event => {
            event.currentTarget.style.removeProperty("--x");
            event.currentTarget.style.removeProperty("--y");
          }}>
          <Stack/>
          {kits.map(kit => <button key={kit.name} className={"tag " + kit.name}
            aria-label={"Select " + kit.title} aria-pressed={selected === kit.name}
            onClick={() => select(selected === kit.name ? "" : kit.name)}>{kit.name}</button>)}
          <button className="motion" aria-label={paused ? "Play animation" : "Pause animation"}
            onClick={() => pause(!paused)}>
            <Icon path={paused ? "M6 4v16l13-8Z" : "M8 5v14M16 5v14"}/>
          </button>
        </div>
      </section>
      <section id="kits">
        <div className="sample">
          <span>Try this prompt</span>
          <Copy key={selected} prompt value={prompt}/>
        </div>
        <h2>Meet the kits</h2>
        <div className="kits">{kits.map(kit => <Kit key={kit.name} kit={kit}/>)}</div>
      </section>
      <section id="guide">
        <h2>How to use DVA Skills</h2>
        <ol role="list">
          <li>
            <div>
              <h3>Pick your kit</h3>
              <p>Choose Frontend Kit for UI work, Web Kit for a full-stack app, or both to combine them.</p>
            </div>
            {choices}
          </li>
          <li>
            <div>
              <h3>Install from your terminal</h3>
              <p>With <a href="https://nodejs.org/">Node.js</a> installed, run this command in your project folder. Select your coding agent when prompted.</p>
            </div>
            <Copy key={selected} value={command}/>
          </li>
          <li>
            <div>
              <h3>Send your first prompt</h3>
              <p>Paste this example into your agent’s chat. Keep the kit names and swap in your own project details.</p>
            </div>
            <Copy key={selected} value={prompt} prompt/>
          </li>
        </ol>
      </section>
    </main>
    <footer>
      <div className="footerInner">
        <div className="footerLinks">
          <div className="footerBrand">
            <a className="brand" href="#top"><span/>DVA Skills</a>
            <p>Reusable instructions for coding agents building React and Next.js apps.</p>
            <GitHubLink stars={stars}/>
          </div>
          <div>
            <h3>Skills</h3>
            {kits.map(kit => (
              <a key={kit.name} href={`${repo}/blob/main/skills/${kit.name}/SKILL.md`}>
                <Icon path={kit.icon}/>{kit.title}
              </a>
            ))}
            <a href="#guide">How to use</a>
          </div>
          <div>
            <h3>Project</h3>
            <a href={`${repo}#readme`}>README</a>
            <a href={`${repo}/issues`}>Report an issue</a>
            <a href={`${repo}/commits/main`}>Latest changes</a>
          </div>
        </div>
        <div className="credits">
          <p>Built by <a href="https://github.com/daveancheta">Heaven Dave Ancheta</a></p>
          <a href="#top">Back to top <Icon path="M12 20V4m-7 7 7-7 7 7"/></a>
        </div>
      </div>
    </footer>
  </>;
}
