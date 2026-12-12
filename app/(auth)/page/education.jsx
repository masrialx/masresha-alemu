import educationData from "./educationData.js";

export default function Education() {
  return (
    <section id="education" className="section pb-0 sm:pb-0">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <h2 className="heading">Education</h2>
          <p className="lead">A degree in computer science, with further training in software engineering, back-end development and machine learning.</p>
        </div>
        <ol className="border-l-2 border-line">
          {educationData.map((item) => (
            <li key={item.title} className="relative pb-9 pl-7 last:pb-0 sm:pl-10">
              <span aria-hidden className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-4 border-ground bg-accent" />
              <p className="font-semibold text-accent-text">{item.date}</p>
              <h3 className="mt-1 text-xl font-semibold leading-snug">
                <a href={item.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {item.title}
                </a>
              </h3>
              <p className="mt-2 max-w-[66ch] leading-relaxed text-soft">{item.about}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
