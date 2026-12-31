"use client";

import { useRef, useState, type FormEvent } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { SITE } from "@/data/site";
import { submitContact } from "@/lib/contact";

type FormStatus = "idle" | "submitting" | "success" | "error";

/**
 * "Let's / Cook" editorial frame that zooms into a blurred full-bleed backdrop
 * while the contact form rises in — one pinned, scrubbed timeline (ported).
 * Form submission keeps honest states: it never claims success unless the
 * configured endpoint accepted the message.
 */
export function Contact({
  endpoint,
  accessKey,
}: {
  endpoint: string;
  accessKey?: string;
}) {
  const copy = SITE.contact;
  const isUnconfigured = endpoint.trim().length === 0;

  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLSpanElement>(null);
  const right = useRef<HTMLSpanElement>(null);
  const overlay = useRef<HTMLDivElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [gotcha, setGotcha] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [submittedName, setSubmittedName] = useState("");
  const submitting = status === "submitting";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = stage.current;
        const fr = frame.current;
        const im = img.current;
        const vl = veil.current;
        const l = left.current;
        const r = right.current;
        const ov = overlay.current;
        if (!st || !fr || !im || !vl || !l || !r || !ov) return;
        const mobile = window.innerWidth < 768;

        gsap.set(fr, {
          y: mobile ? 180 : 280,
          scale: mobile ? 0.34 : 0.24,
          opacity: 0,
          force3D: true,
        });
        gsap.set(im, { scale: 1.14, force3D: true });
        gsap.set(vl, { opacity: 0 });
        gsap.set(l, { x: mobile ? 0 : 28, y: mobile ? 18 : 0, opacity: 0, force3D: true });
        gsap.set(r, { x: mobile ? 0 : -28, y: mobile ? -18 : 0, opacity: 0, force3D: true });
        gsap.set(ov, {
          yPercent: 120,
          scale: 0.9,
          opacity: 0,
          pointerEvents: "none",
          force3D: true,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: st,
            start: "top top",
            end: mobile ? "+=300%" : "+=380%",
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to(fr, { opacity: 1, duration: 0.08, ease: "power1.out" }, 0)
          .to(fr, { y: 0, scale: 1, duration: 0.24, ease: "power2.out", force3D: true }, 0)
          .to(im, { scale: 1, duration: 0.24, ease: "power2.out", force3D: true }, 0)
          .to(l, { x: 0, y: 0, opacity: 1, duration: 0.12, ease: "power3.out", force3D: true }, 0.26)
          .to(r, { x: 0, y: 0, opacity: 1, duration: 0.12, ease: "power3.out", force3D: true }, 0.26)
          .to(
            l,
            {
              x: mobile ? 0 : -36,
              y: mobile ? -24 : 0,
              opacity: 0,
              duration: 0.16,
              ease: "sine.inOut",
              force3D: true,
            },
            0.44,
          )
          .to(
            r,
            {
              x: mobile ? 0 : 36,
              y: mobile ? 24 : 0,
              opacity: 0,
              duration: 0.16,
              ease: "sine.inOut",
              force3D: true,
            },
            0.44,
          )
          .to(fr, { borderColor: "transparent", duration: 0.08, ease: "none" }, 0.46)
          .to(
            fr,
            { scale: mobile ? 3.5 : 2.35, duration: 0.36, ease: "sine.inOut", force3D: true },
            0.46,
          )
          .to(vl, { opacity: 1, duration: 0.28, ease: "sine.inOut" }, 0.54)
          .to(
            ov,
            {
              yPercent: 0,
              scale: 1,
              opacity: 1,
              pointerEvents: "auto",
              duration: 0.26,
              ease: "power2.out",
              force3D: true,
            },
            0.68,
          );
        return () => {
          tl.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isUnconfigured || submitting) return;
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setStatus("submitting");
    const result = await submitContact(
      endpoint,
      { name, email, message, _gotcha: gotcha },
      accessKey,
    );
    if (result.ok) {
      setSubmittedName(name.trim());
      setStatus("success");
    } else {
      setStatus("error");
    }
  }

  function handleReset() {
    setName("");
    setEmail("");
    setMessage("");
    setGotcha("");
    setSubmittedName("");
    setStatus("idle");
  }

  const [unconfiguredBefore, unconfiguredAfter = ""] = copy.unconfiguredCopy.split("{email}");

  return (
    <section ref={root} className="chess-section" aria-label="Contact">
      <div ref={stage} className="chess-stage">
        <div className="chess-showcase-row">
          <span ref={left} className="chess-side-word chess-side-left">
            {copy.teaserLead}
          </span>
          <div ref={frame} className="chess-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={img}
              src={copy.imageSrc}
              alt={copy.imageAlt}
              loading="lazy"
              className="chess-img"
            />
          </div>
          <span ref={right} className="chess-side-word chess-side-right">
            {copy.teaserTail}
          </span>
        </div>
        <div ref={veil} className="chess-blur-veil" aria-hidden="true" />
        <div id="contact" ref={overlay} className="contact-overlay">
          <div className="contact-card">
            <div className="contact-header">
              <span className="contact-kicker">{copy.kicker}</span>
            </div>
            <h2 className="contact-title">{copy.heading}</h2>
            {status === "success" ? (
              <div className="contact-success" role="status">
                <p className="contact-success-title">{copy.successTitle}</p>
                <p className="contact-success-copy">
                  {copy.successBody.replace("{name}", submittedName)}
                </p>
                <button type="button" className="contact-reset-btn" onClick={handleReset}>
                  {copy.resetLabel}
                </button>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit}>
                {isUnconfigured && (
                  <p className="contact-success-copy" role="status" data-testid="contact-unconfigured">
                    <strong>{copy.unconfiguredTitle}.</strong> {unconfiguredBefore}
                    <a href={`mailto:${SITE.contactEmail}`} className="contact-social-link">
                      {SITE.contactEmail}
                    </a>
                    {unconfiguredAfter}
                  </p>
                )}
                {status === "error" && (
                  <p className="contact-success-copy" role="alert">
                    {copy.errorMessage}
                  </p>
                )}
                <div className="contact-field-row">
                  <label className="contact-field">
                    <span className="contact-label">{copy.nameLabel}</span>
                    <input
                      type="text"
                      name="name"
                      required
                      maxLength={100}
                      autoComplete="name"
                      placeholder={copy.namePlaceholder}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="contact-input"
                    />
                  </label>
                  <label className="contact-field">
                    <span className="contact-label">{copy.emailLabel}</span>
                    <input
                      type="email"
                      name="email"
                      required
                      maxLength={150}
                      autoComplete="email"
                      placeholder={copy.emailPlaceholder}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="contact-input"
                    />
                  </label>
                </div>
                <label className="contact-field">
                  <span className="contact-label">{copy.messageLabel}</span>
                  <textarea
                    name="message"
                    rows={3}
                    required
                    maxLength={2000}
                    placeholder={copy.messagePlaceholder}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="contact-input contact-textarea"
                  />
                </label>
                <input
                  type="text"
                  name="_gotcha"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={gotcha}
                  onChange={(e) => setGotcha(e.target.value)}
                  style={{ position: "absolute", left: "-9999px", opacity: 0 }}
                />
                <div className="contact-actions">
                  <button
                    type="submit"
                    className="contact-submit"
                    disabled={isUnconfigured || submitting}
                  >
                    <span>{submitting ? copy.submittingLabel : copy.submitLabel}</span>
                    <span className="contact-submit-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </button>
                  <div className="contact-socials" role="list" aria-label="Social links">
                    {SITE.socials.map((s) => (
                      <a
                        key={s.id}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-social-link"
                      >
                        {s.label}
                      </a>
                    ))}
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
