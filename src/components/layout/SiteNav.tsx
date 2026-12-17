import { SITE } from "@/data/site";

export function SiteNav() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <nav
        aria-label="Social"
        className="pointer-events-auto flex justify-end px-5 py-6 mix-blend-difference md:px-10 md:py-8"
      >
        <ul className="flex items-center gap-5 md:gap-10">
          {SITE.socials.map((social) => (
            <li key={social.id}>
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="relative text-[13px] font-medium tracking-[-0.01em] text-white transition-opacity duration-300 hover:opacity-50 focus-visible:opacity-100 md:text-sm"
              >
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
