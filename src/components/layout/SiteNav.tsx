import { SITE } from "@/data/site";

const NAV_LINKS = SITE.socials.filter((s) => s.id !== "linkedin");

export function SiteNav() {
  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <nav className="nav-social-links" aria-label="Social">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-link"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
