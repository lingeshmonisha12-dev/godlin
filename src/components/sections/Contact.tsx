"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { SITE } from "@/data/site";
import { submitContact } from "@/lib/contact";

type FormStatus = "idle" | "submitting" | "success" | "error";

export function Contact({
  endpoint,
  accessKey,
}: {
  endpoint: string;
  accessKey?: string;
}) {
  const copy = SITE.contact;
  const isUnconfigured = endpoint.trim().length === 0;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [gotcha, setGotcha] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [submittedName, setSubmittedName] = useState("");

  const submitting = status === "submitting";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isUnconfigured || submitting) return;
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

  const [unconfiguredBefore, unconfiguredAfter = ""] =
    copy.unconfiguredCopy.split("{email}");

  return (
    <section id="contact" aria-label="Contact" className="relative bg-mist">
      {/* Editorial teaser strip */}
      <div className="flex items-center justify-center gap-3 overflow-hidden px-4 py-16 md:gap-8 md:px-10 md:py-24">
        <p className="shrink-0 font-heavy text-[clamp(2rem,7vw,5.75rem)] uppercase leading-none tracking-[-0.03em] text-ink">
          {copy.teaserLead}
        </p>
        <div className="relative aspect-[4/3] w-[34vw] max-w-[420px] shrink-0 overflow-hidden bg-smoke md:aspect-[16/10] md:w-[32vw]">
          <Image
            src={copy.imageSrc}
            alt={copy.imageAlt}
            fill
            sizes="(min-width: 768px) 32vw, 34vw"
            className="object-cover grayscale"
          />
        </div>
        <p className="shrink-0 font-heavy text-[clamp(2rem,7vw,5.75rem)] uppercase leading-none tracking-[-0.03em] text-ink">
          {copy.teaserTail}
        </p>
      </div>

      {/* Dark full-bleed contact block */}
      <div className="relative overflow-hidden bg-ink text-paper">
        <div className="absolute inset-0" aria-hidden="true">
          <Image
            src={copy.imageSrc}
            alt=""
            fill
            sizes="100vw"
            className="object-cover grayscale opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/80 to-ink/95" />
        </div>

        <div className="relative mx-auto max-w-6xl px-5 py-24 md:px-10 md:py-36">
          <div className="max-w-2xl">
            <p className="label-xs text-paper/70">{copy.kicker}</p>
            <hr className="mt-5 border-paper/25" />
            <h2 className="mt-7 font-display text-[clamp(3rem,8vw,6.75rem)] uppercase leading-[0.88] tracking-[-0.01em]">
              {copy.heading}
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-[1.65] text-paper/75">
              {copy.intro}
            </p>

            {status === "success" ? (
              <div
                data-testid="contact-success"
                role="status"
                className="mt-12 max-w-lg border border-paper/25 bg-ink/50 p-6 md:p-8"
              >
                <p className="font-heavy text-2xl uppercase tracking-[-0.01em] md:text-3xl">
                  {copy.successTitle}
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-paper/80">
                  {copy.successBody.replace(
                    "{name}",
                    submittedName || SITE.name,
                  )}
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="label-xs mt-7 inline-flex items-center gap-2 border-b border-paper/50 pb-1 transition-colors duration-300 hover:border-paper"
                >
                  {copy.resetLabel}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-10 max-w-lg" noValidate={false}>
                <div className="grid gap-7">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="label-xs block text-paper/65"
                    >
                      {copy.nameLabel}
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      maxLength={120}
                      autoComplete="name"
                      placeholder={copy.namePlaceholder}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className="mt-2 w-full border-b border-paper/30 bg-transparent py-3 text-base text-paper placeholder:text-paper/35 focus:border-paper focus:outline-none md:text-lg"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="label-xs block text-paper/65"
                    >
                      {copy.emailLabel}
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      maxLength={180}
                      autoComplete="email"
                      placeholder={copy.emailPlaceholder}
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="mt-2 w-full border-b border-paper/30 bg-transparent py-3 text-base text-paper placeholder:text-paper/35 focus:border-paper focus:outline-none md:text-lg"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="label-xs block text-paper/65"
                    >
                      {copy.messageLabel}
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      rows={4}
                      maxLength={4000}
                      placeholder={copy.messagePlaceholder}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      className="mt-2 w-full resize-y border-b border-paper/30 bg-transparent py-3 text-base leading-relaxed text-paper placeholder:text-paper/35 focus:border-paper focus:outline-none md:text-lg"
                    />
                  </div>
                </div>

                {/* Honeypot: hidden from people and assistive tech, tempting to bots. */}
                <input
                  type="text"
                  name="_gotcha"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={gotcha}
                  onChange={(event) => setGotcha(event.target.value)}
                  className="hidden"
                />

                {isUnconfigured ? (
                  <div
                    data-testid="contact-unconfigured"
                    className="mt-8 border border-paper/25 bg-ink/50 p-5"
                  >
                    <p className="label-xs text-paper">
                      {copy.unconfiguredTitle}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-paper/75">
                      {unconfiguredBefore}
                      <a
                        href={`mailto:${SITE.contactEmail}`}
                        className="font-medium text-paper underline decoration-paper/50 underline-offset-4 transition-colors hover:decoration-paper"
                      >
                        {SITE.contactEmail}
                      </a>
                      {unconfiguredAfter}
                    </p>
                  </div>
                ) : null}

                {status === "error" ? (
                  <p
                    role="alert"
                    className="mt-6 border border-paper/40 bg-ink/60 px-4 py-3 text-sm leading-relaxed text-paper"
                  >
                    {copy.errorMessage}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={isUnconfigured || submitting}
                  className="label-xs mt-9 inline-flex items-center gap-2.5 border border-paper/60 px-6 py-3.5 text-paper transition-colors duration-300 hover:bg-paper hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-paper"
                >
                  {submitting ? copy.submittingLabel : copy.submitLabel}
                  {submitting ? null : (
                    <span aria-hidden="true" className="text-sm leading-none">
                      ↗
                    </span>
                  )}
                </button>
              </form>
            )}

            <ul
              aria-label="Social links"
              className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-paper/20 pt-6"
            >
              {SITE.socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-paper/85 underline-offset-4 transition-colors duration-300 hover:text-paper hover:underline"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
