import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/data/site";

export const metadata: Metadata = {
  title: `${SITE.notFound.title} — ${SITE.name}`,
  description: SITE.notFound.description,
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center bg-paper px-6 text-center text-ink">
      <p className="label-xs mb-6 text-ink/60">{SITE.wordmark}</p>
      <h1 className="font-display text-[clamp(6rem,22vw,16rem)] leading-[0.82] tracking-tight">
        {SITE.notFound.title}
      </h1>
      <p className="mt-6 max-w-md font-serif text-xl italic text-ink/70">
        {SITE.notFound.description}
      </p>
      <Link
        href="/"
        className="label-xs mt-10 inline-flex items-center gap-2 rounded-full border border-ink px-6 py-3 transition-colors duration-300 hover:bg-ink hover:text-paper"
      >
        {SITE.notFound.homeLabel}
        <span aria-hidden="true">↗</span>
      </Link>
    </main>
  );
}
