import { places } from "./landscape.mjs";

const clamp = x => Math.min(1, Math.max(0, x));
const colors = places.map(({ inks }) => inks.map(hex =>
  hex.slice(1).match(/../g).map(channel => parseInt(channel, 16))
));

export function startJourney(root, art, onPlace, onReady) {
  const canvas = root.querySelector("canvas");
  const stops = Array.from(root.querySelectorAll("[data-stop]"));
  const gallery = stops.findIndex(section => section.id === "playground");
  const progress = root.querySelector(".progress i");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let world;
  let disposed = false;
  let width, height, marks, artBox;
  let target = 0, place = 0, current = -1, palette = -1;
  let time = 0, angle = .1, power = 0, pressed = false;
  let previous = 0, frame = 0;
  let paused = reduced.matches;

  function updateTheme() {
    const index = Math.floor(place);
    const next = Math.min(index + 1, places.length - 1);
    const step = Math.round(clamp((place - index - .25) * 2) * 32);
    if (palette !== index * 33 + step) {
      palette = index * 33 + step;
      const t = step / 32;
      const mix = t * t * (3 - 2 * t);
      colors[index].forEach((channels, ink) => {
        const rgb = channels.map((v, j) => Math.round(v + (colors[next][ink][j] - v) * mix));
        root.style.setProperty("--ink" + ink, "rgb(" + rgb.join(" ") + ")");
      });
    }
    const nearest = Math.round(place);
    if (current !== nearest) {
      current = nearest;
      onPlace(nearest);
    }
  }

  function draw() {
    updateTheme();
    if (!world) return;
    let sculpture = null;
    const top = artBox.top - window.scrollY;
    if (top < height && top + artBox.height > 0) {
      sculpture = {
        ...art,
        x: (artBox.left + artBox.width / 2) / width - .5,
        y: .5 - (top + artBox.height / 2) / height,
        size: artBox.width / height,
      };
    }
    world.render(place, time, power, angle, sculpture);
  }

  function tick(now) {
    frame = 0;
    const dt = Math.min(.08, (now - previous) / 1000);
    previous = now;
    time += dt;
    angle += dt * (.35 + power * .9);
    power += (Number(pressed) - power) * (1 - Math.exp(-dt * (pressed ? 7 : 3)));
    place += (target - place) * (1 - Math.exp(-dt * 6));
    if (Math.abs(place - target) < .0005) place = target;
    if (!art.paused && !art.dragging && current === gallery) art.spin += dt * .16;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (document.hidden || disposed) return;
    if (paused || !world) {
      place = Math.round(target);
      power = Number(pressed);
    }
    draw();
    if (world && !paused) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function scroll() {
    const y = window.scrollY;
    let i = 0;
    while (i < marks.length - 2 && y >= marks[i + 1]) i++;
    const t = clamp((y - marks[i]) / Math.max(1, marks[i + 1] - marks[i]));
    // Hold each composition while its text is near the centre of the viewport.
    const stop = i + clamp((t - .16) / .68);
    progress.style.transform = "scaleX(" + stop / (stops.length - 1) + ")";
    // A section without its own place keeps showing the last one.
    target = Math.min(stop, places.length - 1);
    if (!frame) sync();
  }

  function measure() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const y = window.scrollY;
    marks = stops.map(section => {
      const rect = section.getBoundingClientRect();
      return rect.top + y + (rect.height - height) / 2;
    });
    marks[0] = 0;
    const box = root.querySelector(".art").getBoundingClientRect();
    artBox = { top: box.top + y, left: box.left, width: box.width, height: box.height };
    world?.resize(width, height);
    scroll();
  }

  function loseContext() {
    world?.dispose();
    world = null;
    onReady(false);
    sync();
  }

  const sizes = new ResizeObserver(measure);
  sizes.observe(canvas);
  sizes.observe(root.querySelector(".art"));
  stops.forEach(section => sizes.observe(section));
  window.addEventListener("scroll", scroll, { passive: true });
  document.addEventListener("visibilitychange", sync);
  canvas.addEventListener("webglcontextlost", loseContext);
  measure();

  const context = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
  if (context) {
    import("./world.mjs").then(({ createWorld }) => {
      if (disposed || context.isContextLost()) return;
      world = createWorld(canvas, context);
      measure();
      sync();
      onReady(true);
    }).catch(() => { if (!disposed) loseContext(); });
  }

  return {
    boost(active) {
      pressed = active;
      if (!frame) sync();
    },
    pause(value) {
      paused = value;
      sync();
    },
    redraw() {
      if (!frame) draw();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", loseContext);
      world?.dispose();
    },
  };
}
