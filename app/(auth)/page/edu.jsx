"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import certificates from "./eduData";

const N = certificates.length;

/** Where a card stands in the fan, from its distance to the front card. */
function pose(offset) {
  const far = Math.abs(offset);
  const side = Math.sign(offset);
  return {
    transform: `translateX(calc(-50% + ${side * (far ? 30 + far * 13 : 0)}%)) translateZ(${-far * 170}px) rotateY(${side * -38 * Math.min(far, 1)}deg)`,
    zIndex: 10 - far,
    opacity: far > 2 ? 0 : 1,
    pointerEvents: far > 2 ? "none" : "auto",
  };
}

export default function Certificates() {
  const [current, setCurrent] = useState(0);
  const startX = useRef(null);
  const go = (step) => setCurrent((c) => (c + step + N) % N);

  return (
    <section id="certificates" className="section overflow-hidden">
      <div className="wrap">
        <h2 className="heading">Certificates</h2>

        <div
          className="fan relative mt-10 aspect-[16/9.4] sm:aspect-[16/7.2] lg:aspect-[16/6.2]"
          onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const moved = e.changedTouches[0].clientX - startX.current;
            if (Math.abs(moved) > 45) go(moved < 0 ? 1 : -1);
          }}
        >
          {certificates.map((c, i) => {
            let offset = (i - current + N) % N;
            if (offset > N / 2) offset -= N;
            const front = offset === 0;
            const picture = (
              <Image src={c.src} alt={front ? `Certificate: ${c.title}` : ""} width={1400} height={792} sizes="(max-width: 640px) 78vw, 620px" className="aspect-[1.767] w-full rounded-xl bg-white object-contain shadow-2xl" />
            );
            return front ? (
              <a key={c.src} href={c.src} target="_blank" rel="noopener noreferrer" className="fan-card" style={pose(offset)}>
                {picture}
              </a>
            ) : (
              <button key={c.src} type="button" tabIndex={-1} aria-hidden onClick={() => setCurrent(i)} className="fan-card" style={pose(offset)}>
                {picture}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-center gap-4">
          <button type="button" onClick={() => go(-1)} aria-label="Previous certificate" className="btn-line !h-12 !w-12 !px-0">
            <FaChevronLeft aria-hidden size={14} />
          </button>
          <p aria-live="polite" className="min-w-0 flex-1 text-center font-medium sm:max-w-sm">
            {certificates[current].title}
            <span className="block text-sm text-soft">
              {current + 1} of {N}
            </span>
          </p>
          <button type="button" onClick={() => go(1)} aria-label="Next certificate" className="btn-line !h-12 !w-12 !px-0">
            <FaChevronRight aria-hidden size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
