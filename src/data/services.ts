import type { Service, ServicesCopy } from "./types";

export const SERVICES: Service[] = [
  {
    id: "web-development",
    title: "Web Development",
    roman: "I",
    label: "DESIGN → CODE",
    tagline: "Fast, expressive websites",
    summary:
      "Editorial, motion-led websites built to load fast, rank well, and feel unmistakably yours.",
    intro:
      "I turn design systems into responsive, accessible websites where every transition earns its place — static-first where it helps, interactive where it matters.",
    details:
      "From single-page launches to multi-page content platforms, I build with semantic markup, modern CSS and a performance budget from the first commit. Motion, SEO and accessibility are part of the build, not an afterthought bolted on at the end.",
    capabilities: [
      "Design-system implementation",
      "Motion and scroll choreography",
      "Technical SEO and metadata",
      "Performance budgets and Core Web Vitals",
      "Accessible, semantic markup",
    ],
    image: "/images/service-web-dev.jpg",
    imageAlt: "Grayscale mock preview of a web development project",
  },
  {
    id: "full-stack-development",
    title: "Full-Stack Development",
    roman: "II",
    label: "END → END",
    tagline: "Products that outgrow their prototype",
    summary:
      "From data model to deployed interface — dependable APIs, resilient front ends and clean integrations.",
    intro:
      "I architect and ship complete products: database schema, API layer, authentication, front-end state and the deployment pipeline that ties them together.",
    details:
      "I favour boring, well-understood building blocks and use them precisely. That means typed contracts between layers, sensible validation at every boundary, and observability from day one so problems are found before users find them.",
    capabilities: [
      "API and service design",
      "Database modelling and migrations",
      "Authentication and role-based access",
      "Third-party and payment integrations",
      "CI/CD and cloud deployment",
    ],
    image: "/images/service-full-stack.jpg",
    imageAlt: "Grayscale mock preview of a full-stack application",
  },
  {
    id: "ui-redesign",
    title: "UI Development & Website Redesign",
    roman: "III",
    label: "REDESIGN → REBUILD",
    tagline: "A sharper face for an existing product",
    summary:
      "Auditing, rethinking and rebuilding tired interfaces into clear, modern, conversion-focused experiences.",
    intro:
      "I start with what's already working, then rebuild the rest — simplifying navigation, sharpening hierarchy and giving the product a visual language it can grow with.",
    details:
      "Redesigns fail when they stop at a new coat of paint. I work through content, component structure and interaction together, then implement the result responsively so the new interface holds up on every screen size.",
    capabilities: [
      "UX and interface audits",
      "Component library rebuilding",
      "Responsive layout systems",
      "Typography and visual hierarchy",
      "Conversion-focused landing pages",
    ],
    image: "/images/service-ui-redesign.jpg",
    imageAlt: "Grayscale mock preview of a website redesign",
  },
  {
    id: "dashboard-admin",
    title: "Dashboard & Admin Panel Development",
    roman: "IV",
    label: "DATA → CLARITY",
    tagline: "Complex data, calm interfaces",
    summary:
      "Internal tools and analytics dashboards that turn dense operational data into quick, confident decisions.",
    intro:
      "I build admin experiences people actually want to open: clear information architecture, fast tables, thoughtful filters and states that never leave users guessing.",
    details:
      "Behind the interface sits a solid data layer — paginated queries, exportable reports, audit trails and granular permissions. The result is a tool that scales with the team instead of slowing it down.",
    capabilities: [
      "Data tables, filters and bulk actions",
      "Analytics and reporting views",
      "Role-based permissions and audit logs",
      "Charts and data visualisation",
      "CSV / PDF export workflows",
    ],
    image: "/images/service-dashboard.jpg",
    imageAlt: "Grayscale mock preview of an analytics dashboard",
  },
];

export const SERVICES_COPY: ServicesCopy = {
  heading: "Services",
  kicker: "WHAT I CAN DO FOR YOU",
  quote: "Recognition matters, but the work comes first.",
  quoteAttribution: "A note I keep above my desk",
  support: [
    {
      label: "WHAT I BUILD",
      body: "Websites, web apps and internal tools that are quick to load, easy to maintain and designed around the people who use them every day.",
    },
    {
      label: "HOW I WORK",
      body: "Small feedback loops, clear communication and working software early. I ask questions before writing code and test the details before calling it done.",
    },
  ],
  readMoreLabel: "Read more",
  openAriaLabel: "Open {title} details",
  overlayCloseLabel: "Close service details",
  overlayTabsLabel: "Switch service",
  capabilitiesLabel: "What's included",
};
