import Scene3D from "./Scene3D";
import { LAYERS } from "./layers";

export default function Skills() {
  return (
    <section id="skills" className="section graphite bg-[radial-gradient(60%_80%_at_25%_50%,#2a2f37_0%,#111317_80%)] text-ink">
      <div className="wrap grid !max-w-7xl items-center gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <Scene3D name="stack" tag="side" labels={LAYERS.map((l) => l.title)} className="order-last -mx-5 h-[min(100vw,560px)] sm:mx-0 lg:order-first lg:h-[660px]" />
        <div>
          <h2 className="heading">Skills</h2>
          <p className="lead">The full stack, from AI agents on top to the data underneath.</p>
          <dl className="mt-10 border-t border-line">
            {LAYERS.map((l) => (
              <div key={l.title} className="border-b border-line py-5">
                <dt className="text-lg font-semibold tracking-tight">{l.title}</dt>
                <dd className="mt-1 leading-relaxed text-soft">{l.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
