import { FaExternalLinkAlt } from "react-icons/fa";
import Backtest from "./Backtest";
import Scene3D from "./Scene3D";
import { COMPANY } from "./links";

const PRODUCTS = [
  {
    name: "Ethio Agent",
    scene: "agent",
    labels: ["Invoices in", "Ethio Agent", "Excel sheet out"],
    pitch:
      "An AI agent that does office work from a chat message, in English or Amharic. It plans the steps, does the work and shows the result before anything is sent.",
    facts: [
      ["First jobs", "Invoices to Excel, spreadsheet repair, bank statement matching, document summaries and email drafts"],
      ["Totals you can check", "AI reads the papers and ordinary code does the sums. Unclear values are marked for a person."],
      ["You stay in control", "Three access modes: full access, ask first, or read only. Payments and permanent deletion always need your own passkey."],
      ["Next", "Website chat, a PC app, WhatsApp, voice calls and meeting reports are in development"],
    ],
    status: "In beta on Telegram, with real users",
    note: "AI can make mistakes, so results should be checked before use.",
    href: `${COMPANY}/products/ethio-agent`,
  },
  {
    name: "TradeMind AI",
    scene: "trade",
    labels: ["Validator", "Hard risk limits"],
    pitch:
      "A multi-agent AI trading desk. Specialised agents read market conditions, price structure and news, and every setup is explained before a trader acts on it.",
    facts: [
      ["The desk", "A market watcher, structure analysis, a news desk, a validator and a position guardian"],
      ["A check before every entry", "The validator compares several timeframes, market structure and the chart. If they disagree, the entry is denied and the reason is recorded."],
      ["Risk first", "Demo account first, personal limits inside hard platform limits, and an emergency stop"],
      ["Markets and channels", "Gold, silver, major forex pairs and Bitcoin, on the web, Telegram and WhatsApp. MetaTrader 5 automation is a later step."],
    ],
    status: "In beta, for invited testers only",
    note: "Trading carries a high risk of loss. Nothing here is investment advice.",
    href: `${COMPANY}/products/trademind-ai`,
    more: <Backtest />,
  },
  {
    name: "DoctorMind AI",
    scene: "care",
    labels: ["One day of care"],
    pitch:
      "An AI care coordinator for patients, families and caregivers. It turns a doctor's instructions into a daily plan that the person reviews and approves.",
    facts: [
      ["Personal care paths", "46 paths and 30+ specialised agents, coordinated around one person's care"],
      ["Medicines", "A drug label scanner, interaction checks, dose logging and a reason for every skipped dose"],
      ["Reminders that escalate", "Phone alarm, SMS, WhatsApp or Telegram, an AI voice call, then a family member"],
      ["Doctor visit pack", "A plain-language summary of doses, symptoms and questions to ask at the next appointment"],
    ],
    status: "In beta, with real users",
    note: "It supports care at home. It is not a doctor, does not diagnose and is not medical advice.",
    href: `${COMPANY}/products/doctormind-ai`,
  },
];

export default function Products() {
  return (
    <section id="products" className="graphite section bg-ground text-ink">
      <div className="wrap !max-w-7xl">
        <h2 className="heading">Products I am building</h2>
        <p className="lead">Three AI products from Ethio Solution AI, the company I co-founded.</p>

        <div className="mt-14 space-y-20 sm:mt-16 sm:space-y-28">
          {PRODUCTS.map((p, i) => (
            <article key={p.name} className={`grid items-center gap-x-14 gap-y-8 ${i % 2 ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"}`}>
              <div className={`overflow-hidden rounded-xl bg-[radial-gradient(75%_75%_at_50%_45%,#2b3038_0%,#171a1f_80%)] ${i % 2 ? "lg:order-2" : ""}`}>
                <Scene3D name={p.scene} labels={p.labels} className="h-[min(86vw,460px)] lg:h-[540px]" />
              </div>
              <div className="max-md:text-center">
                <h3 className="text-3xl font-semibold tracking-[-0.02em]">{p.name}</h3>
                <p className="mt-2 font-medium text-accent-text">{p.status}</p>
                <p className="mt-5 text-lg leading-relaxed text-soft">{p.pitch}</p>
                <dl className="mt-7 space-y-4 border-t border-line pt-6 text-left">
                  {p.facts.map(([term, text]) => (
                    <div key={term}>
                      <dt className="font-semibold">{term}</dt>
                      <dd className="mt-0.5 leading-relaxed text-soft">{text}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-6 text-[15px] leading-relaxed text-soft">{p.note}</p>
                <a href={p.href} target="_blank" rel="noopener noreferrer" className="btn-line mt-7">
                  Visit {p.name} <FaExternalLinkAlt aria-hidden size={12} />
                </a>
              </div>
              {p.more}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
