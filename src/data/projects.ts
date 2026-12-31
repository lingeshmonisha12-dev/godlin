import type { Project, ProjectsCopy } from "./types";

const formats = ["REEL", "POSTER", "TITLE SEQUENCE", "BRAND FILM", "THUMBNAIL", "SOCIAL AD", "CAROUSEL", "VIDEO EDIT"];

const MOCK_PROJECTS: Project[] = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
  const id = String(n).padStart(2, "0");
  return {
    id: `mock-${id}`,
    title: n === 3 ? "Thumbnails" : n === 2 ? "Posters" : `SAMPLE ${id} · ${formats[n - 1]}`,
    video: `/videos/opt/proj-${n}.mp4`,
    mobileVideo: `/videos/mobile/proj-${n}.mp4`,
    poster: n === 3 ? "/filmstrip-thumbnails.png" : `/videos/posters/proj-${n}.jpg`,
    href: null,
  };
});

export const PROJECTS: Project[] = [
  { id: "ai-video", title: "AI Video Specialist", video: "/videos/amc-teashop.mp4",
    mobileVideo: "/videos/amc-teashop.mp4", poster: "/videos/amc-teashop.webp", href: null },
  ...MOCK_PROJECTS.slice(1),
];

export const PROJECTS_COPY: ProjectsCopy = {
  sectionLabel: "Selected Work",
  introWord: "WORK",
  introCaption: "VIDEO EDITING, MOTION & GRAPHIC DESIGN",
  showcaseLabel: "Project Showcase",
  showcaseHeading: "Selected Projects",
  reelHint: "Scroll to pan the reel",
  cardAriaLabel: "Open {title} preview",
  previewCta: "OPEN PREVIEW",
  viewLabel: "VIEW PROJECT",
  closeLabel: "Close preview",
  modalHint: "Press Esc to close",
};
