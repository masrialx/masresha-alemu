import { COMPANY } from "./links";

export default function Footer() {
  return (
    <footer className="border-t border-line pb-24 pt-8 text-[15px] text-soft sm:pb-8">
      <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-2 max-md:flex-col max-md:items-center">
        <p>© {new Date().getFullYear()} Masresha Alemu. Made in Ethiopia.</p>
        <p>
          Co-founder of{" "}
          <a href={COMPANY} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline decoration-accent underline-offset-4">
            Ethio Solution AI
          </a>
        </p>
      </div>
    </footer>
  );
}
