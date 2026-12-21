"use client";

import { useEffect, useRef } from "react";

// Adapted from Zhao UI's Computer ASCII Art.
// https://ui.zhaoandrew.me/ascii-art-computer
const monitor = [
  ".---------------------------.",
  "| .-----------------------. |",
].join("\n");

const keyboard = [
  "| '-----------------------' |",
  "'-----------.   .-----------'",
  "       _____|   |_____",
  "      '---------------'",
  ".---------------------------.",
  "| [][][][][][][][][][][][]  |",
  "| [][][][][_________][][][] |",
  "'---------------------------'",
].join("\n");

export default function AsciiComputer() {
  const computer = useRef(null);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const element = computer.current;
    element.classList.add("waiting");
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.6) return;
      element.classList.replace("waiting", "typing");
      observer.disconnect();
    }, { threshold: 0.6 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.classList.remove("waiting", "typing");
    };
  }, []);

  return (
    <figure className="computer" ref={computer} role="img"
      aria-label="ASCII desktop computer running whoami and displaying noa">
      <pre aria-hidden="true">
        {monitor + "\n"}
        {"| |  "}<span>$ </span><span className="command">whoami</span>{"             | |\n"}
        {"| |  "}<span className="output">noa</span>{"                  | |\n"}
        {"| |  "}<span className="prompt">$ <span className="cursor">_</span></span>{"                  | |\n"}
        {keyboard}
      </pre>
    </figure>
  );
}
