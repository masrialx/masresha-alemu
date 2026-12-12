import Image from "next/image";
import { FaExternalLinkAlt } from "react-icons/fa";
import Scene3D from "./Scene3D";
import projectsData from "./ProjectData";

const all = projectsData.find((g) => g.projectType === "Professional Experience").projects;
const jobs = all.filter((p) => !p.type.startsWith("Hackathon"));
const award = all.find((p) => p.type.startsWith("Hackathon"));
/** The size of the 2026 competition. */
const FIELD = [
  ["14,700+", "applications"],
  ["58", "hubs"],
  ["41", "countries"],
];

export default function Experience() {
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <h2 className="heading">Experience</h2>
        <p className="lead">Remote engineering roles with teams in the USA, Qatar, Kenya and Ethiopia.</p>

        <ol className="mt-12 border-t border-line">
          {jobs.map((job) => {
            const [role, company] = job.projectName.split(" — ");
            return (
              <li key={job.projectName} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 border-b border-line py-8 md:grid-cols-[4.5rem_minmax(0,1fr)_11rem] md:gap-x-8 md:gap-y-0">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg border border-line bg-white p-1.5 md:row-span-2 md:h-[4.5rem] md:w-[4.5rem] md:p-2">
                  <Image src={job.btns.img} alt="" width={120} height={120} className="max-h-full w-auto object-contain" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">{company}</h3>
                  <p className="mt-1 font-medium text-accent-text">{role}</p>
                </div>
                <p className="max-w-[68ch] leading-relaxed text-soft max-md:order-last max-md:col-span-2 md:col-start-2 md:mt-3">{job.aboutProject}</p>
                <div className="text-[15px] text-soft max-md:col-span-2 max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-4 md:col-start-3 md:row-span-2 md:row-start-1 md:text-right">
                  <p className="font-semibold text-ink">{job.time}</p>
                  <p className="md:mt-1">{job.location}</p>
                  {job.btns.live && (
                    <a
                      href={job.btns.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit the ${company} website`}
                      className="inline-flex min-h-11 md:mt-1 items-center gap-2 font-semibold text-accent-text hover:underline"
                    >
                      Visit site <FaExternalLinkAlt aria-hidden size={11} />
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <article className="graphite mt-14 grid items-center overflow-hidden rounded-xl bg-[radial-gradient(70%_80%_at_28%_50%,#33272b_0%,#15171b_75%)] text-ink lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          <Scene3D name="globe" labels={["Addis Ababa hub", "Harvard, Boston"]} className="h-[min(92vw,460px)] lg:h-full lg:min-h-[560px]" />
          <div className="px-6 pb-9 max-md:text-center sm:px-10 sm:pb-10 lg:py-10 lg:pl-2">
            <p className="inline-block rounded-lg bg-white px-5 py-4">
              <Image src="/harvard-chan-school.svg" alt="Harvard T.H. Chan School of Public Health" width={389} height={66} className="h-auto w-64 sm:w-72" />
            </p>
            <h3 className="mt-7 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">First in Ethiopia and Global Top 50 at Harvard HSIL</h3>
            <p className="mt-4 leading-relaxed text-soft">{award.aboutProject}</p>
            <dl className="mt-6 grid grid-cols-3 gap-3 border-y border-line py-5">
              {FIELD.map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse justify-end">
                  <dt className="text-[15px] text-soft">{label}</dt>
                  <dd className="text-xl font-semibold tabular-nums tracking-tight sm:text-2xl">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-[15px] leading-relaxed text-soft">
              With my teammates Biruk Bekele and Daniel Gizaw Mamo. Thank you to Dagmawi Teferi, the National Innovation Lab
              Ethiopia (NiLE) and the Harvard T.H. Chan School of Public Health for their support.
            </p>
            <a href={award.btns.live} target="_blank" rel="noopener noreferrer" className="btn-line mt-6">
              About the hackathon <FaExternalLinkAlt aria-hidden size={11} />
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
