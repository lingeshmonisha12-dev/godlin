import type { Service, ServicesCopy } from "./types";

export const SERVICES: Service[] = [
  {
    id: "video-editing",
    title: "Video Editing",
    roman: "I",
    label: "EDIT",
    tagline: "From footage to final cut",
    summary: "I edit interviews, YouTube videos and reels, shaping the pace around the voice and the music.",
    intro: "I start with the strongest moment in your footage and build the opening around it.",
    details: "For a talking-head video, I cut pauses where they slow the story and keep the ones that give a line weight. Then I balance dialogue and music, match colour across shots and export for your chosen platforms.",
    capabilities: [
      "Footage selection",
      "Rough and final cuts",
      "Dialogue cleanup",
      "Colour grading",
      "Captions and exports"
    ],
    image: "/images/service-web-dev.jpg",
    imageAlt: "Placeholder artwork for Video Editing"
  },
  {
    id: "graphic-design",
    title: "Graphic Design",
    roman: "II",
    label: "DESIGN",
    tagline: "Posters, covers and thumbnails",
    summary: "I design posters, thumbnails and campaign graphics that stay legible on a phone.",
    intro: "I pick one thing the viewer should notice first, then use type, colour and spacing to lead the eye there.",
    details: "I test thumbnail designs at feed size and crop poster layouts for stories, posts and banners. The headline, image and call to action each get room to breathe.",
    capabilities: [
      "Poster design",
      "YouTube thumbnails",
      "Cover artwork",
      "Typography and layout",
      "Platform-specific sizes"
    ],
    image: "/images/service-full-stack.jpg",
    imageAlt: "Placeholder artwork for Graphic Design"
  },
  {
    id: "motion-graphics",
    title: "Motion Graphics",
    roman: "III",
    label: "MOTION",
    tagline: "Type and graphics in motion",
    summary: "I animate titles, captions and graphics to bring emphasis to a beat or a spoken line.",
    intro: "I sketch the key frames first so you can review the look before I animate it.",
    details: "I time each movement to the soundtrack and leave enough time to read every line. For recurring series, I keep the opening titles and name graphics consistent across episodes.",
    capabilities: [
      "Title sequences",
      "Animated captions",
      "Logo animation",
      "Lower thirds",
      "Transitions"
    ],
    image: "/images/service-ui-redesign.jpg",
    imageAlt: "Placeholder artwork for Motion Graphics"
  },
  {
    id: "social-media-content",
    title: "Social Media Content",
    roman: "IV",
    label: "SOCIAL",
    tagline: "Creative for social campaigns",
    summary: "I turn one brief into a set of reels, carousels and ads for a product launch or campaign.",
    intro: "I plan a distinct job for each post, from introducing the product to showing how it works.",
    details: "A launch might start with a short teaser, followed by a product demo and a carousel that answers common questions. I adapt the opening, copy and framing for each placement.",
    capabilities: [
      "Campaign concepts",
      "Short-form scripts",
      "Reels and Shorts",
      "Carousel design",
      "Ad variations"
    ],
    image: "/images/service-dashboard.jpg",
    imageAlt: "Placeholder artwork for Social Media Content"
  }
];

export const SERVICES_COPY: ServicesCopy = {
  heading: "Services",
  kicker: "WHAT I DO",
  quote: "The first frame earns a second look.",
  quoteAttribution: "Lingesh",
  support: [
    {
      label: "WHAT I CREATE",
      body: "I edit videos and design the graphics that go with them, from the thumbnail you click to the last frame you see."
    },
    {
      label: "HOW I WORK",
      body: "Send me your footage, references and deadline. I share a first cut or layout for feedback before finishing the details."
    }
  ],
  readMoreLabel: "Read more",
  openAriaLabel: "Open {title} details",
  overlayCloseLabel: "Close service details",
  overlayTabsLabel: "Switch service",
  capabilitiesLabel: "What's included",
};
