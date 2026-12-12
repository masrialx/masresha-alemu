"use client";

import { useState } from "react";
import { FaEnvelope, FaGithub, FaLaptopCode, FaLinkedin, FaPhoneAlt, FaTelegram, FaWhatsapp } from "react-icons/fa";
import { EMAIL, GITHUB, GITHUB_2, LEETCODE, LINKEDIN, PHONE, PHONE_HREF, TELEGRAM, WHATSAPP } from "./links";

const LINKS = [
  { icon: FaEnvelope, label: EMAIL, href: `mailto:${EMAIL}` },
  { icon: FaPhoneAlt, label: PHONE, href: PHONE_HREF },
  { icon: FaWhatsapp, label: "WhatsApp", href: WHATSAPP },
  { icon: FaTelegram, label: "Telegram", href: TELEGRAM },
  { icon: FaLinkedin, label: "LinkedIn", href: LINKEDIN },
  { icon: FaGithub, label: "GitHub: masrialx", href: GITHUB },
  { icon: FaGithub, label: "GitHub: masrialemu", href: GITHUB_2 },
  { icon: FaLaptopCode, label: "LeetCode", href: LEETCODE },
];

export default function Contact() {
  const [status, setStatus] = useState({ state: "idle", text: "" });

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus({ state: "sending", text: "" });
    try {
      const res = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);
      form.reset();
      setStatus({ state: "sent", text: "Your message has been sent. I'll get back to you shortly." });
    } catch {
      setStatus({ state: "failed", text: `Your message was not sent. Please try again, or email me at ${EMAIL}.` });
    }
  };

  return (
    <section id="contact" className="section">
      <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="heading">Have a project or a role in mind?</h2>
          <p className="lead">Send me a message, or reach me on any of these.</p>
          <ul className="mt-8 grid gap-x-6 sm:grid-cols-2">
            {LINKS.map(({ icon: Icon, label, href }) => (
              <li key={href} className="border-t border-line">
                <a
                  href={href}
                  {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="flex min-h-14 items-center gap-3.5 font-medium hover:text-accent-text"
                >
                  <Icon aria-hidden size={18} className="shrink-0 text-accent-text" /> {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={submit} className="space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block font-semibold">
              Your email
            </label>
            <input id="email" name="email" type="email" autoComplete="email" required className="field" />
          </div>
          <div>
            <label htmlFor="title" className="mb-2 block font-semibold">
              Subject
            </label>
            <input id="title" name="title" type="text" required maxLength={150} className="field" />
          </div>
          <div>
            <label htmlFor="description" className="mb-2 block font-semibold">
              Message
            </label>
            <textarea id="description" name="description" rows={5} required maxLength={5000} className="field resize-y" />
          </div>
          <button type="submit" disabled={status.state === "sending"} className="btn-solid w-full disabled:opacity-60">
            {status.state === "sending" ? "Sending…" : "Send message"}
          </button>
          <p role="status" className={`text-[15px] font-medium ${status.text ? "" : "sr-only"} ${status.state === "failed" ? "text-red-text" : "text-accent-text"}`}>
            {status.text}
          </p>
        </form>
      </div>
    </section>
  );
}
