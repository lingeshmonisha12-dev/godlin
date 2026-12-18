import { HeroAtmosphere, PortraitWheel } from "@/components/ui/CreativeMotion";
import { SITE } from "@/data/site";
import { SiteNav } from "@/components/layout/SiteNav";
import { PortraitParticles } from "@/components/ui/PortraitParticles";
import { WordmarkSvg } from "@/components/ui/Wordmark";

export function Hero() {
  const { hero } = SITE;
  return (
    <section id="top" className="hero-viewport">
      <HeroAtmosphere />
      <SiteNav />
      <div className="hero-stage">
        <h1 className="sr-only">
          {SITE.name} — {SITE.role}
        </h1>
        <WordmarkSvg className="hero-echo-base" />
        <div className="portrait-card-clip portrait-card">
          <PortraitParticles src={hero.portraitSrc} alt={hero.portraitAlt} />
        </div>
        <div className="portrait-card-clip outline-overlay" aria-hidden="true">
          <div className="outline-unrotate">
            <div className="outline-stage-align">
              <WordmarkSvg className="hero-echo-outline" outline />
            </div>
          </div>
        </div>
        <PortraitWheel />
        <p className="caption-scroll">
          {hero.captionLines.map((line, i) => (
            <span key={line}>
              {line}
              {i < hero.captionLines.length - 1 ? <br /> : null}
            </span>
          ))}
        </p>
        <span className="index-counter">01 — 06</span>
      </div>
    </section>
  );
}
