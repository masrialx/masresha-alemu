"use client";

import { useEffect, useRef, useState } from "react";

const SCENES = {
  core: () => import("./coreScene"),
  trade: () => import("./tradeScene"),
  care: () => import("./careScene"),
  agent: () => import("./agentScene"),
  globe: () => import("./globeScene"),
  stack: () => import("./stackScene"),
};

/**
 * A 3D scene with page-text labels pinned to it. It is decoration: the text beside it
 * says the same thing, so it is hidden from screen readers and simply stays empty
 * without WebGL. It loads just before it scrolls into view.
 */
export default function Scene3D({ name, labels = [], tag, className = "" }) {
  const box = useRef(null);
  const canvas = useRef(null);
  const tags = useRef([]);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let scene;
    let gone = false;
    let timer;
    const start = async () => {
      try {
        const { create } = await SCENES[name]();
        if (gone) return;
        scene = create(canvas.current, tags.current);
        setLive(true);
      } catch {
        // No WebGL: the text stands on its own.
      }
    };
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        timer = setTimeout(start, 150);
      },
      { rootMargin: "500px 0px" }
    );
    near.observe(box.current);
    return () => {
      gone = true;
      near.disconnect();
      clearTimeout(timer);
      scene?.dispose();
    };
  }, [name]);

  return (
    <div ref={box} aria-hidden className={`relative overflow-hidden transition-opacity duration-1000 ${live ? "" : "opacity-0"} ${className}`}>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      {labels.map((label, i) => (
        <div key={label} ref={(el) => (tags.current[i] = el)} className="pointer-events-none absolute left-0 top-0">
          {tag === "side" ? (
            <div className="hidden sm:block">
              <span className="absolute left-1.5 top-0 h-px w-9 bg-accent" />
              <span className="absolute left-12 top-0 -translate-y-1/2 whitespace-nowrap text-[15px] font-medium">{label}</span>
            </div>
          ) : (
            <span className="absolute left-0 top-0 -translate-x-1/2 whitespace-nowrap text-[13px] font-medium sm:text-[15px]">{label}</span>
          )}
        </div>
      ))}
    </div>
  );
}
