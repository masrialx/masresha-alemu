import { LINKEDIN } from "./links";

export default function Recommendations() {
  return (
    <section id="recommendations" className="section bg-surface">
      <figure className="wrap max-w-4xl">
        <h2 className="sr-only">Recommendation</h2>
        <blockquote className="text-xl max-md:text-center leading-relaxed sm:text-2xl sm:leading-relaxed">
          Masresha Alemu is a highly skilled full-stack developer with deep expertise in the MERN stack and Python
          frameworks like FastAPI, Django, and Flask. He also brings strong AI/ML integration skills, making him a rare
          all-rounder. His work ethic, reliability, and problem-solving mindset consistently stand out. A valuable asset to
          any team.
        </blockquote>
        <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-5 max-md:flex-col max-md:text-center">
          <div>
            <p className="text-lg font-semibold">Dagnachew Tsegaye</p>
            <p className="text-soft">Senior Software Engineer, Microsoft. Direct manager, July 2025.</p>
          </div>
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="btn-line">
            More on LinkedIn
          </a>
        </figcaption>
      </figure>
    </section>
  );
}
