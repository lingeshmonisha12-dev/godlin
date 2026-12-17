import { FOOTER_COLUMNS } from "@/data/navigation";
import { SITE } from "@/data/site";

const SOCIAL_MONOGRAMS: Record<string, string> = {
  github: "GH",
  linkedin: "in",
  instagram: "IG",
  x: "X",
};

export function Footer() {
  return (
    <footer aria-label="Footer" className="bg-mist px-3 pb-0 pt-10 text-ink md:px-6 md:pt-16">
      <div className="rounded-t-[2rem] bg-paper px-6 pb-8 pt-12 md:rounded-t-[2.75rem] md:px-14 md:pb-10 md:pt-20">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between md:gap-12">
          <p className="max-w-[14ch] font-serif text-[2rem] leading-[1.05] tracking-[-0.01em] md:text-5xl">
            {SITE.footer.tagline}
          </p>
          <a
            href="#contact"
            className="inline-flex w-fit shrink-0 items-center gap-3 rounded-full border border-ink/40 px-7 py-4 text-xl transition-colors duration-300 hover:bg-ink hover:text-paper md:px-10 md:py-5 md:text-2xl"
          >
            {SITE.footer.contactLabel}
            <span aria-hidden="true" className="text-[0.8em]">
              ↗
            </span>
          </a>
        </div>

        <div className="mt-14 grid gap-10 border-t border-ink/10 pt-10 md:mt-20 md:grid-cols-12 md:gap-8">
          {FOOTER_COLUMNS.map((column, columnIndex) => (
            <div
              key={column.heading}
              className={
                columnIndex === 0
                  ? "md:col-span-4"
                  : columnIndex === 1
                    ? "md:col-span-3"
                    : "md:col-span-5"
              }
            >
              <h2 className="font-serif text-lg italic md:text-xl">
                {column.heading}
              </h2>
              {columnIndex === 2 ? (
                <ul className="mt-5 flex flex-wrap gap-2.5">
                  {column.links.map((link, linkIndex) => {
                    const social = SITE.socials[linkIndex];
                    return (
                      <li key={`${link.label}-${link.href}`}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-mist/80 px-4 py-2 text-sm font-medium text-ink transition-colors duration-300 hover:bg-ink hover:text-paper"
                        >
                          {social ? (
                            <span
                              aria-hidden="true"
                              className="inline-flex size-4 items-center justify-center text-[9px] font-bold leading-none"
                            >
                              {SOCIAL_MONOGRAMS[social.id] ?? "↗"}
                            </span>
                          ) : null}
                          {link.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <ul className="mt-5 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm text-ink/65 underline-offset-4 transition-colors duration-300 hover:text-ink hover:underline"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        <div className="mt-16 overflow-hidden md:mt-24" aria-hidden="true">
          <p className="flex select-none justify-between font-display text-[clamp(2.6rem,15.5vw,15rem)] uppercase leading-[0.8] tracking-[-0.02em]">
            {SITE.wordmark.split("").map((letter, index) => (
              <span key={`${letter}-${index}`} className="inline-block">
                {letter}
              </span>
            ))}
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-ink/10 pt-6 text-xs text-ink/55 md:mt-10 md:flex-row md:items-center md:justify-between">
          <p>{SITE.footer.copyright}</p>
          <p>{SITE.footer.wordmarkNote}</p>
        </div>
      </div>
    </footer>
  );
}
