"use client";

import { useEffect, useRef, useState } from "react";
import Gallery from "./gallery";
import { places } from "./landscape.mjs";
import { startJourney } from "./viewer";

const sections = ["Home", "About", "Projects", "Security", "Homelab", "Playground", "Contact"];

function Name() {
  return (
    <h1>
      <span className="sr">Noa</span>
      <svg viewBox="0 0 43 13" fill="currentColor" aria-hidden="true" shapeRendering="crispEdges">
        <path d="M0 13V0h4v2h2v2h2v2h1V0h3v13H9v-2H7V9H5V7H3v6Z" />
        <path fillRule="evenodd" d="M16 3h7v1h1v1h1v6h-1v1h-1v1h-7v-1h-1v-1h-1V5h1V4h1Zm1 3v4h5V6Z" />
        <path fillRule="evenodd" d="M28 3h8v1h1v1h1v8h-3v-1h-1v1h-6v-1h-1V8h1V7h7V6h-7Zm2 6v2h4v-1h1V9Z" />
        <path fill="var(--ink2)" d="M40 10h3v3h-3z" />
      </svg>
    </h1>
  );
}

export default function Journey({ children, contact, github }) {
  const root = useRef(null);
  const controller = useRef(null);
  const art = useRef({ index: 0, pitch: 0, yaw: 0, spin: 0, paused: false, dragging: false });
  const [place, setPlace] = useState(0);
  const [boosting, setBoosting] = useState(false);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [menu, setMenu] = useState(false);

  function boost(active) {
    setBoosting(active);
    controller.current?.boost(active);
  }

  function pause(value) {
    setPaused(value);
    controller.current?.pause(value);
  }

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const changeMotion = () => pause(motion.matches);
    const release = () => boost(false);
    const viewer = startJourney(root.current, art.current, setPlace, setReady);
    controller.current = viewer;
    changeMotion();
    motion.addEventListener("change", changeMotion);
    window.addEventListener("blur", release);
    return () => {
      controller.current = null;
      viewer.dispose();
      motion.removeEventListener("change", changeMotion);
      window.removeEventListener("blur", release);
    };
  }, []);

  const brighten = boosting && place === 0;
  return (
    <div ref={root} id="home">
      <a className="skip" href="#main">Skip to content</a>
      <div className="stage" aria-hidden="true">
        {!ready && (
          <picture>
            <source media="(max-aspect-ratio: 17/20)" srcSet={"./lab-" + (brighten ? 13 : places[place].stills[1]) + ".png"} />
            <img src={"./lab-" + (brighten ? 12 : places[place].stills[0]) + ".png"} alt="" fetchPriority="high" />
          </picture>
        )}
        <canvas className={ready ? "ready" : ""} />
      </div>
      <header style={{ "--scene-ink": places[Math.round(place)].inks[3] }} onKeyDown={event => {
        if (menu && event.key === "Escape") {
          event.currentTarget.querySelector(".menu").focus();
          setMenu(false);
        }
      }} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenu(false);
      }}>
        <nav className="wrap">
          <a className="brand" href="#home" onClick={() => setMenu(false)}>
            <img src="./icon.svg" alt="" width="24" height="32" />
            Noa <small>/ binary</small>
          </a>
          <button className="menu" aria-expanded={menu} aria-controls="links"
            onClick={() => setMenu(!menu)}>{menu ? "Close" : "Menu"}</button>
          <div className={"links" + (menu ? " open" : "")} id="links">
            {sections.slice(1).map((name, i) => (
              <a href={"#" + name.toLowerCase()} key={name}
                onClick={() => setMenu(false)} aria-current={place === i + 1 ? "location" : undefined}>
                {name}
              </a>
            ))}
          </div>
          <div className="tools">
            {ready && <button className="motion" onClick={() => pause(!paused)}
              aria-label={paused ? "Play animation" : "Pause animation"} title={paused ? "Play animation" : "Pause animation"}>
              <span className={paused ? "play" : "pause"} />
            </button>}
            {github}
          </div>
        </nav>
        <div className="progress" aria-hidden="true">
          <i />
          {places.map(({ title }) => <b key={title} />)}
        </div>
      </header>
      <main className="wrap" id="main">
        <section className="stop hero" data-stop>
          <div className="panel">
            <p className="tag">Jr Developer</p>
            <Name />
            <p className="lead">I build tools in Rust and learn systems programming in C. I like breaking things to understand how they work.</p>
            <div className="actions">
              <a className="button" href="#projects">View projects ↓</a>
              <button className="hold" aria-pressed={boosting} aria-label="Hold to accelerate the electrons"
                onPointerDown={event => {
                  if (!event.isPrimary || event.button !== 0) return;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  boost(true);
                }}
                onPointerUp={() => boost(false)} onPointerCancel={() => boost(false)}
                onLostPointerCapture={() => boost(false)} onBlur={() => boost(false)}
                onKeyDown={event => {
                  if (event.key === " " || event.key === "Enter") {
                    event.preventDefault();
                    if (!event.repeat) boost(true);
                  }
                }}
                onKeyUp={event => { if (event.key === " " || event.key === "Enter") boost(false); }}
                onContextMenu={event => event.preventDefault()}>
                <span aria-hidden="true" />{boosting ? "Boosting" : "Hold to boost"}
              </button>
            </div>
          </div>
        </section>
        {children}
        <Gallery ready={ready} art={art} paused={paused} redraw={() => controller.current?.redraw()} />
        {contact}
      </main>
      <div className="location" aria-hidden="true">
        <span>0{place + 1} / 0{places.length}</span> {places[place].title}
        <i /><i /><i /><i />
      </div>
    </div>
  );
}
