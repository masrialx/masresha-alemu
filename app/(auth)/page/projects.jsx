"use client";

import { useState } from "react";
import { FaExternalLinkAlt, FaGithub } from "react-icons/fa";
import projectsData from "./ProjectData";
import { GITHUB } from "./links";

const projects = projectsData.find((g) => g.projectType === "Selected Projects").projects;
const FIRST = 6;

export default function Projects() {
  const [all, setAll] = useState(false);
  const shown = all ? projects : projects.slice(0, FIRST);

  return (
    <section id="projects" className="section bg-surface">
      <div className="wrap">
        <h2 className="heading">Selected projects</h2>
        <p className="lead">Client applications, machine learning models and security tools, most with public source code.</p>

        <ul className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2">
          {shown.map((p) => {
            const source = p.btns.github || p.sourceCode;
            return (
              <li key={p.projectName} className="flex flex-col bg-surface p-6 sm:p-8">
                <h3 className="text-xl font-semibold leading-snug tracking-tight">{p.projectName}</h3>
                <p className="mt-3 flex-1 leading-relaxed text-soft">{p.aboutProject}</p>
                <div className="mt-5 flex min-h-11 flex-wrap items-center gap-x-6 text-[15px]">
                  <span className="tabular-nums text-soft">{p.time}</span>
                  {p.btns.live && (
                    <a href={p.btns.live} target="_blank" rel="noopener noreferrer" aria-label={`${p.projectName}: view live`} className="inline-flex min-h-11 items-center gap-2 font-medium text-accent-text hover:underline">
                      <FaExternalLinkAlt aria-hidden size={12} /> Live
                    </a>
                  )}
                  {source && (
                    <a href={source} target="_blank" rel="noopener noreferrer" aria-label={`${p.projectName}: source code`} className="inline-flex min-h-11 items-center gap-2 font-medium text-accent-text hover:underline">
                      <FaGithub aria-hidden size={16} /> Source
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 flex flex-wrap gap-3 max-md:justify-center">
          <button type="button" className="btn-solid" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? "Show fewer projects" : `Show all ${projects.length} projects`}
          </button>
          <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="btn-line">
            <FaGithub aria-hidden size={17} /> More on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
