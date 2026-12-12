"use client";

import { useEffect, useState } from "react";
import { FaBars, FaMoon, FaSun, FaTimes } from "react-icons/fa";

const ITEMS = [
  ["about", "About"],
  ["products", "Products"],
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["skills", "Skills"],
  ["education", "Education"],
];

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    if (next) document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Private mode: the choice lasts for this visit only.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-ink/10"
    >
      {dark ? <FaSun aria-hidden size={17} /> : <FaMoon aria-hidden size={16} />}
    </button>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-30% 0px -60% 0px" }
    );
    document.querySelectorAll("main > section[id]").forEach((s) => seen.observe(s));
    return () => {
      window.removeEventListener("scroll", onScroll);
      seen.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${
        scrolled || open ? "border-line/60 bg-ground/95 backdrop-blur" : "graphite border-transparent text-ink"
      }`}
    >
      <nav aria-label="Main" className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#home" className="text-lg font-semibold tracking-tight" onClick={() => setOpen(false)}>
          Masresha Alemu
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {ITEMS.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                className={`rounded-lg px-4 py-2.5 text-[15px] font-medium transition-colors ${
                  active === id ? "bg-ink/10 text-ink" : "text-soft hover:text-ink"
                }`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <a href="#contact" className="btn-solid hidden !min-h-11 !px-5 sm:inline-flex">
            Contact me
          </a>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-ink/10 lg:hidden"
          >
            {open ? <FaTimes aria-hidden size={20} /> : <FaBars aria-hidden size={19} />}
          </button>
        </div>
      </nav>

      {open && (
        <ul id="mobile-menu" className="max-h-[calc(100svh-68px)] overflow-y-auto px-5 pb-6 sm:px-8 lg:hidden">
          {[...ITEMS, ["contact", "Contact"]].map(([id, label]) => (
            <li key={id} className="border-t border-line/60">
              <a href={`#${id}`} onClick={() => setOpen(false)} className="block py-3.5 text-2xl font-semibold">
                {label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
