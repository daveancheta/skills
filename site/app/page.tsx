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
const webKit = {
  name: "web-kit", title: "Web Kit",
  summary: "Start a Next.js app with Better Auth, PostgreSQL, and a dashboard for managing records.",
  prompt: "Use web-kit to build a Next.js project tracker with Neon and GitHub sign-in only. Let each user add, rename, and delete their own projects from the dashboard.",
  icon: "M12 2 1 8l11 6 11-6zM2 12l10 5.5L22 12M2 16l10 5.5L22 16",
};

const desktopKit = {
  name: "desktop-kit", title: "Desktop Kit",
  summary: "Build a Windows app with Next.js and Tauri 2, then package it with NSIS and MSI.",
  prompt: "Use desktop-kit to build a Windows project tracker with Neon and email sign-in. Let users manage their own projects and produce NSIS and MSI installers.",
  icon: "M2 3h20v14H2zM12 17v4M7 21h10",
};

const kits = [webKit, desktopKit];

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

function Preview() {
  return (
    <span className="preview" aria-hidden="true">
      <svg viewBox="0 0 360 150" fill="white" stroke="black" strokeWidth="1.6">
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
      </svg>
    </span>
  );
}

function Kit({ kit }: { kit: typeof webKit }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <article>
    <button className="kit" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
      <Preview/>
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
  const [paused, pause] = useState(false);
  const [kit, setKit] = useState(webKit);
  const command = `npx skills add daveancheta/skills --skill ${kit.name}`;
  return <>
    <Header stars={stars}/>
    <main id="top">
      <section className="hero">
        <div>
          <h1><span>Give your agent</span><span>new skills<span className="period">.</span></span></h1>
          <p>Build a Next.js app for the web or package it for Windows with Tauri.</p>
          <div className="kitPicker" role="group" aria-label="Choose a kit">
            {kits.map(item => <button key={item.name} aria-pressed={item === kit} onClick={() => setKit(item)}>
              <Icon path={item.icon}/>{item.title}
            </button>)}
          </div>
          <Copy key={kit.name} value={command}/>
        </div>
        <div className="scene" data-paused={paused}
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
          {kits.map(item => (
            <button key={item.name} className={`tag ${item.name}`}
              aria-pressed={kit === item} onClick={() => setKit(item)}>
              {item.name}
            </button>
          ))}
          <button className="motion" aria-label={paused ? "Play animation" : "Pause animation"}
            onClick={() => pause(!paused)}>
            <Icon path={paused ? "M6 4v16l13-8Z" : "M8 5v14M16 5v14"}/>
          </button>
        </div>
      </section>
      <section id="kits">
        <div className="sample">
          <span>Try this prompt</span>
          <Copy key={kit.name} prompt value={kit.prompt}/>
        </div>
        <h2>Meet the kits</h2>
        <div className="kitGrid">{kits.map(item => <Kit key={item.name} kit={item}/>)}</div>
      </section>
      <section id="guide">
        <h2>How to use {kit.title}</h2>
        <ol role="list">
          <li>
            <div>
              <h3>Install from your terminal</h3>
              <p>With <a href="https://nodejs.org/">Node.js</a> installed, run this command in your project folder. Select your coding agent when prompted.</p>
            </div>
            <Copy key={kit.name} value={command}/>
          </li>
          <li>
            <div>
              <h3>Send your first prompt</h3>
              <p>Paste this example into your agent’s chat. Keep the kit name and swap in your own project details.</p>
            </div>
            <Copy value={kit.prompt} prompt/>
          </li>
        </ol>
      </section>
    </main>
    <footer>
      <div className="footerInner">
        <div className="footerLinks">
          <div className="footerBrand">
            <a className="brand" href="#top"><span/>DVA Skills</a>
            <p>Reusable instructions for coding agents building web and Windows apps.</p>
            <GitHubLink stars={stars}/>
          </div>
          <div>
            <h3>Skills</h3>
            {kits.map(item => <a key={item.name} href={`${repo}/blob/main/skills/${item.name}/SKILL.md`}>
              <Icon path={item.icon}/>{item.title}
            </a>)}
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
