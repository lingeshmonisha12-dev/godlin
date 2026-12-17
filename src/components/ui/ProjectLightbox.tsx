"use client";

import { useEffect, useRef } from "react";
import { PROJECTS_COPY } from "@/data/projects";
import type { Project } from "@/data/types";

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], video[controls], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function ProjectLightbox({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key === "Tab") {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused) previouslyFocused.focus();
    };
  }, []);

  return (
    <div
      data-testid="lightbox-backdrop"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/90 p-4 backdrop-blur-sm md:p-10"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden bg-ink text-paper shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-line-light px-5 py-4 md:px-8 md:py-5">
          <p className="font-display text-2xl uppercase leading-none tracking-wide md:text-4xl">
            {project.title}
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={PROJECTS_COPY.closeLabel}
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-paper/40 text-lg text-paper transition-colors duration-300 hover:bg-paper hover:text-ink"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <div className="relative aspect-video w-full min-h-0 bg-black">
          <video
            controls
            autoPlay
            muted
            loop
            playsInline
            src={project.video}
            poster={project.poster}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-8 md:py-5">
          <span className="label-xs text-paper/50">
            {PROJECTS_COPY.modalHint}
          </span>
          {project.href ? (
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="label-xs inline-flex items-center gap-2 rounded-full border border-paper/60 px-5 py-2.5 transition-colors duration-300 hover:bg-paper hover:text-ink"
            >
              {PROJECTS_COPY.viewLabel}
              <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
