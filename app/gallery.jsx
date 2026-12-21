"use client";

import { useRef, useState } from "react";

const models = ["Helix", "Tower", "Orbit"];

export default function Gallery({ art, redraw, ready, paused }) {
  const drag = useRef(null);
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false);

  function change(direction) {
    const next = (index + direction + models.length) % models.length;
    Object.assign(art.current, { index: next, pitch: 0, yaw: 0, spin: 0 });
    setIndex(next);
    redraw();
  }

  function start(event) {
    if (!ready || !event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, pitch: art.current.pitch, yaw: art.current.yaw };
    art.current.dragging = true;
  }

  function move(event) {
    if (!drag.current || !event.isPrimary) return;
    const speed = Math.PI / event.currentTarget.clientWidth;
    art.current.pitch = drag.current.pitch + (event.clientY - drag.current.y) * speed;
    art.current.yaw = drag.current.yaw + (event.clientX - drag.current.x) * speed;
    redraw();
  }

  function rotate(event) {
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const delta = arrows[event.key];
    if (!delta) return;
    event.preventDefault();
    art.current.yaw += delta[0] * .2;
    art.current.pitch += delta[1] * .2;
    redraw();
  }

  return (
    <section className="stop playground" data-stop id="playground">
      <div className="panel">
        <p className="tag">Three.js · WebGL</p>
        <h2>3D playground</h2>
        <p>I built these sculptures from repeated shapes. Each silver fin turns a little farther than the last.</p>
        {ready && <p className="hint">Drag the sculpture or use the arrow keys to rotate it.</p>}
        <div className="controls">
          <button onClick={() => change(-1)} aria-label="Previous sculpture">←</button>
          <span aria-live="polite">{models[index]}</span>
          <button onClick={() => change(1)} aria-label="Next sculpture">→</button>
          {ready && !paused && (
            <button aria-label={stopped ? "Spin sculpture" : "Stop sculpture"} onClick={() => {
              art.current.paused = !stopped;
              setStopped(!stopped);
            }}>{stopped ? "▶" : "Ⅱ"}</button>
          )}
        </div>
      </div>
      <div className="art" role="img" aria-label={models[index] + " sculpture"}
        tabIndex={ready ? 0 : -1} onKeyDown={rotate}
        onPointerDown={start} onPointerMove={move}
        onLostPointerCapture={() => { drag.current = null; art.current.dragging = false; }}>
        {!ready && <img src={"./" + models[index].toLowerCase() + ".webp"} alt="" width="1200" height="1200" />}
      </div>
    </section>
  );
}
