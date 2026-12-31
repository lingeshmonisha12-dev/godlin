export type SocialLink = {
  id: string;
  label: string;
  handle: string;
  href: string;
};

export type Project = {
  id: string;
  title: string;
  video: string;
  mobileVideo: string;
  poster: string;
  href: string | null;
};

export type Service = {
  id: string;
  title: string;
  roman: string;
  summary: string;
  intro: string;
  details: string;
  capabilities: string[];
  image: string;
  imageAlt: string;
  label: string;
  tagline: string;
};

export type BioSegment =
  | { type: "text"; text: string }
  | { type: "link"; text: string; href: string };

export type AboutImage = {
  src: string;
  alt: string;
};

export type NavLink = {
  label: string;
  href: string;
};

export type SupportBlock = {
  label: string;
  body: string;
};

export type HeroCopy = {
  kicker: string;
  captionLines: string[];
  subtitle: string;
  portraitSrc: string;
  portraitAlt: string;
};

export type ContactCopy = {
  kicker: string;
  heading: string;
  intro: string;
  nameLabel: string;
  emailLabel: string;
  messageLabel: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  messagePlaceholder: string;
  submitLabel: string;
  submittingLabel: string;
  successTitle: string;
  successBody: string;
  resetLabel: string;
  errorMessage: string;
  unconfiguredTitle: string;
  unconfiguredCopy: string;
  teaserLead: string;
  teaserTail: string;
  imageSrc: string;
  imageAlt: string;
};

export type FooterCopy = {
  tagline: string;
  contactLabel: string;
  copyright: string;
  wordmarkNote: string;
};

export type SiteContent = {
  name: string;
  role: string;
  wordmark: string;
  title: string;
  description: string;
  keywords: string[];
  canonicalUrl: string;
  contactEmail: string;
  socials: SocialLink[];
  ogImage: string;
  hero: HeroCopy;
  contact: ContactCopy;
  footer: FooterCopy;
  preloaderLabel: string;
  notFound: {
    title: string;
    description: string;
    homeLabel: string;
  };
};

export type AboutContent = {
  heading: string;
  label: string;
  manifesto: string[];
  images: AboutImage[];
  bio: BioSegment[];
  asideLabel: string;
  asideItems: { term: string; detail: string }[];
};

export type ServicesCopy = {
  heading: string;
  kicker: string;
  quote: string;
  quoteAttribution: string;
  support: SupportBlock[];
  readMoreLabel: string;
  openAriaLabel: string;
  overlayCloseLabel: string;
  overlayTabsLabel: string;
  capabilitiesLabel: string;
};

export type ProjectsCopy = {
  sectionLabel: string;
  introWord: string;
  introCaption: string;
  showcaseLabel: string;
  showcaseHeading: string;
  reelHint: string;
  cardAriaLabel: string;
  previewCta: string;
  viewLabel: string;
  closeLabel: string;
  modalHint: string;
};
