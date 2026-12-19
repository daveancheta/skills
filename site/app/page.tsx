"use client";

import { useRef, useState } from "react";
import { Stack } from "./stack";

const repo = "https://github.com/daveancheta/skills";
const kits = [
  {
    name: "frontend-kit", title: "Frontend Kit",
    summary: "Build accessible, monochrome interfaces with React, Tailwind CSS, and shadcn/ui.",
    prompt: "Use frontend-kit to build a dashboard for freelance designers. Put overdue invoices first and include a client filter, light and dark modes, and an empty state.",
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

export default function Home() {
  const [selected, select] = useState("");
  const [paused, pause] = useState(false);
  const [dark, setDark] = useState(false);
  return <>
    <header><nav>
      <a className="brand" href="#"><span/>DVA Skills</a>
      <a href="#kits">Skills</a>
      <a href="#guide">How to use</a>
      <button className="theme" aria-label="Dark mode" aria-pressed={dark} onClick={() => setDark(!dark)}>
        <Icon path={dark ? "M12 7a5 5 0 1 0 .01 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" : "M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"}/>
      </button>
      <a className="github" href={repo}>GitHub <Icon path="M5 19 19 5M6 5h13v13"/></a>
    </nav></header>
    <main>
      <section className="hero">
        <div>
          <h1><span>Give your agent</span><span>new skills<span className="period">.</span></span></h1>
          <p>Two installable kits for coding agents. Go from a rough idea to a React interface or a full-stack Next.js app.</p>
          <div className="choices" role="group" aria-label="Choose skills to install">
            <button aria-pressed={!selected} onClick={() => select("")}>Both kits</button>
            {kits.map(kit => <button key={kit.name} aria-pressed={selected === kit.name}
              onClick={() => select(kit.name)}><Icon path={kit.icon}/>{kit.title}</button>)}
          </div>
          <Copy key={selected} value={`npx skills add daveancheta/skills --skill ${selected || '"*"'}`}/>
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
          <Copy key={selected} prompt value={kits.find(kit => kit.name === selected)?.prompt ??
            "Use frontend-kit and web-kit to build a client portal for a design studio. Add Google sign-in, a project list, and a mobile-friendly dashboard."}/>
        </div>
        <h2>Meet the kits</h2>
        <div className="kits">{kits.map(kit => <Kit key={kit.name} kit={kit}/>)}</div>
      </section>
      <section id="guide">
        <h2>How to use</h2>
        <ol>
          <li><h3>Choose a skill</h3>Select one kit or both at the top of the page, then copy the install command.</li>
          <li><h3>Run it in your terminal</h3>From your project folder, run the command with Node.js installed. Select your coding agent when prompted.</li>
          <li><h3>Give your agent a task</h3>Start your prompt with <code>Use frontend-kit</code> or <code>Use web-kit</code>. Describe your app, who uses it, and what they need to do.</li>
        </ol>
      </section>
    </main>
    <footer>Built by <a href="https://github.com/daveancheta">Heaven Dave Ancheta</a><a href="#">Back to top ↑</a></footer>
  </>;
}
