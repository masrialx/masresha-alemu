import Scene3D from "./Scene3D";
import { COMPANY } from "./links";

/** In orbit round the core. The order must match SATELLITES in coreScene.js. */
const PRODUCTS = ["TradeMind AI", "Ethio Agent", "DoctorMind AI", "Sapien AI", "AlphaMail AI", "Kelem Quiz", "AISyncso CRM"];

export default function Hero() {
  return (
    <section id="home" className="graphite relative overflow-hidden bg-[radial-gradient(70%_80%_at_70%_48%,#2a2f37_0%,#111317_75%)] text-ink">
      <div className="mx-auto grid max-w-7xl items-center gap-x-4 px-5 pt-28 sm:px-8 lg:min-h-[min(100svh,900px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-16">
        <div className="relative z-10 max-lg:text-center">
          <h1 className="text-[clamp(2.9rem,5.6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.04em]">Masresha Alemu</h1>
          <p className="mt-6 max-w-md text-xl max-lg:mx-auto leading-relaxed text-soft">
            Full stack and AI engineer. I design and ship SaaS platforms, AI agents and automation, from the data layer to
            the interface.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 max-lg:justify-center">
            <a href="#products" className="btn-solid">
              See my work
            </a>
            <a href="#contact" className="btn-line">
              Contact me
            </a>
          </div>
          <p className="mt-10 text-soft">
            Co-founder of{" "}
            <a href={COMPANY} target="_blank" rel="noopener noreferrer" className="link">
              Ethio Solution AI
            </a>
          </p>
        </div>

        <Scene3D name="core" labels={PRODUCTS} className="-mx-5 h-[min(100vw,62svh)] min-h-[340px] sm:mx-0 lg:-mr-8 lg:h-[min(88vh,800px)]" />
      </div>
    </section>
  );
}
