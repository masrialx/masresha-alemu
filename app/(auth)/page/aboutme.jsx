"use client";

import { useRef } from "react";
import Image from "next/image";
import { FaDownload, FaLinkedin } from "react-icons/fa";
import { COMPANY, LINKEDIN, RESUME, RESUME_NAME } from "./links";

export default function AboutMe() {
  const resume = useRef(null);

  return (
    <section id="about" className="section bg-surface">
      <div className="wrap grid items-center gap-12 md:grid-cols-[18rem_minmax(0,1fr)] md:gap-16">
        <Image
          src="/masresha-alemu.webp"
          alt="Portrait of Masresha Alemu"
          width={640}
          height={640}
          sizes="288px"
          className="h-60 w-60 rounded-full max-md:mx-auto border border-line sm:h-72 sm:w-72"
        />

        <div>
          <h2 className="heading">I turn AI models into products people use</h2>
          <div className="mt-6 max-w-[62ch] space-y-4 text-lg leading-relaxed text-soft max-md:mx-auto max-md:text-center">
            <p>
              I am a full stack and AI engineer working with international startups. I have shipped email automation and a
              multi-model AI platform at Agents4Hire, CRM agents at AISyncso, an interview platform at Sapien AI and a
              school management system at NileSync.
            </p>
            <p>
              I also co-founded{" "}
              <a href={COMPANY} target="_blank" rel="noopener noreferrer" className="link">
                Ethio Solution AI
              </a>
              , a remote team in Ethiopia. We build Ethio Agent, TradeMind AI and DoctorMind AI.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 max-md:justify-center">
            <button type="button" className="btn-solid" onClick={() => resume.current.showModal()}>
              View resume
            </button>
            <a href={RESUME} download={RESUME_NAME} className="btn-line">
              <FaDownload aria-hidden size={13} /> Download PDF
            </a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="btn-line">
              <FaLinkedin aria-hidden size={17} /> LinkedIn
            </a>
          </div>
        </div>
      </div>

      <dialog
        ref={resume}
        aria-label="Resume"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="h-[92dvh] w-[min(94vw,900px)] max-w-none rounded-xl bg-surface p-0 text-ink backdrop:bg-black/70"
      >
        <div className="flex h-full flex-col p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-xl font-semibold">Resume</p>
            <div className="flex gap-2">
              <a href={RESUME} target="_blank" rel="noopener noreferrer" className="btn-line !min-h-11 !px-4">
                Open in new tab
              </a>
              <button type="button" onClick={() => resume.current.close()} className="btn-solid !min-h-11 !px-4">
                Close
              </button>
            </div>
          </div>
          <iframe src={`${RESUME}#navpanes=0`} title="Masresha Alemu resume" loading="lazy" className="min-h-0 w-full flex-1 rounded-xl border border-line bg-white" />
        </div>
      </dialog>
    </section>
  );
}
