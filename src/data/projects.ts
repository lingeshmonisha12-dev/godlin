import type { Project } from "./types";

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
