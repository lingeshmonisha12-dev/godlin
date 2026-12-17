import type { Project, ProjectsCopy } from "./types";

const MOCK_PROJECTS: Project[] = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
  const id = String(n).padStart(2, "0");
  return {
    id: `mock-${id}`,
    title: `MOCK PROJECT ${id}`,
    video: `/videos/opt/proj-${n}.mp4`,
    mobileVideo: `/videos/mobile/proj-${n}.mp4`,
    poster: `/videos/posters/proj-${n}.jpg`,
    href: null,
  };
});

export const PROJECTS: Project[] = MOCK_PROJECTS;

export const PROJECTS_COPY: ProjectsCopy = {
  sectionLabel: "Selected Work",
  introWord: "WORK",
  introCaption: "A COLLECTION OF DIGITAL EXPERIENCES",
  showcaseLabel: "Project Showcase",
  showcaseHeading: "Selected Projects",
  reelHint: "Scroll to pan the reel",
  cardAriaLabel: "Open {title} preview",
  previewCta: "OPEN PREVIEW",
  viewLabel: "VIEW PROJECT",
  closeLabel: "Close preview",
  modalHint: "Press Esc to close",
};
