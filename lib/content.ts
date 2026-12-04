/**
 * All site content lives here. Swap placeholders for real content as it arrives.
 * Anything in [square brackets] is a placeholder.
 *
 * Images: put files in /public/work/... and set `image: { src, alt, width, height }`.
 * When `image` is missing, a gray placeholder block is shown instead.
 */

export type Img = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Tiny base64 image for the blur-up placeholder (generated when images are added) */
  blurDataURL?: string;
};

import { partnerPortal, imageBuilder } from "./case-studies";
import { projects } from "./projects";
import { IMG } from "./images.generated";

/** The four kinds of story beats the case studies call out */
export type CalloutKind = "Wrong turn" | "Research that changed direction" | "Tradeoff" | "Stakeholder feedback" | "Key decision";

export type Figure = {
  /** "stack": full width, one under another. "pair"/"trio": side by side (stacks on phones). */
  layout: "stack" | "pair" | "trio";
  items: { img: Img; label?: string }[];
  caption: string;
  /** Narrow the figure, e.g. for phone screens */
  maxWidth?: number;
};

export type Block =
  | { p: string }
  | { h: string }
  | { list: string[] }
  | { callout: CalloutKind; title: string; text: string }
  | { figure: Figure }
  /** An animated preview in place of still figures; `alt` describes it for screen readers */
  | { preview: "portal"; alt: string; caption: string }
  | { table: { head: string[]; rows: string[][] } }
  | { quote: { text: string; name: string; title: string } }
  /** Two text columns, e.g. what research showed beside what it changed; stacks on narrow frames */
  | { learned: { head: [string, string]; rows: [string, string][] } };

export type CaseStudy = {
  slug: string;
  num: string;
  title: string;
  role: string;
  outcome: string;
  /** One line under the title on the card: the problem, before the outcome */
  problem?: string;
  product: string;
  summary: string;
  hero?: Img;
  /** Animated thumbnail shown on the card and at the top of the case study */
  preview?: "portal" | "builder";
  /** Looping video that replaces the animated preview at the top of the case study (the card keeps the preview) */
  heroVideo?: { src: string; poster: Img };
  /** Card thumbnail crossfades through these in place of the animated preview */
  cardSlides?: Img[];
  meta: { label: string; value: string }[];
  sections: { title: string; blocks: Block[]; placeholderImage?: boolean }[];
};

export type VisualWork = {
  id: string;
  title: string;
  type: string;
  /** Shows title/type under the image on the wall */
  captioned: boolean;
  /** Placeholder height in px, used only when there is no image */
  placeholderHeight: number;
  image?: Img;
  /** Full-length images shown inside the lightbox, top to bottom */
  detail?: Img[];
  /** One-line result shown on the wall card */
  result?: string;
  /** Short write-up shown above the images in the lightbox */
  summary?: { about: string; did?: string; results: string[] };
  /** Looping silent video on the wall card (the poster is its still frame).
      fit "phone": a portrait screen recording shown whole and centred on the card, not cover-cropped */
  video?: { src: string; poster: Img; fit?: "phone" };
  /** A custom animated thumbnail on the wall card (the image stays the still and reduced-motion fallback) */
  animated?: "crm-events";
  /** Wall card crossfades through these (the first is the still and reduced-motion frame) */
  slideshow?: Img[];
  /** Animated before/after on the wall card; both shown side by side in the lightbox */
  compare?: { before: Img; after: Img };
};

export const profile = {
  name: "Chanc Baylor",
  title: "Senior Product Designer",
  company: "ServiceNow",
  photo: { ...IMG["photos/profile"], alt: "Chanc Baylor smiling in glasses and a white shirt" } as Img | undefined,
  intro:
    "I design task-first enterprise experiences, portals, navigation, and internal tools that get people to the right task fast.",
  closing:
    "Research-led, I use usability testing and behavioral analytics to shape IA, design systems, and high-fidelity prototypes.",
  linkedin: "https://www.linkedin.com/in/cbaylor",
  email: "baylorchanc@gmail.com",
};

export const clients = {
  range: "2018 - 2026",
  /**
   * In resume order. `h` is the display height in px, tuned per logo so wide
   * wordmarks and compact marks look the same size. A client with no `src`
   * shows its name as text until a logo is added.
   */
  items: [
    { name: "ServiceNow", src: "/clients/servicenow.png", w: 661, h0: 96, h: 14, role: "Senior Product Designer", years: "2024 - Present" },
    { name: "T. Rowe Price", src: "/clients/t-rowe-price.png", w: 639, h0: 96, h: 15, role: "Senior Graphic Designer", years: "2023 - 2024" },
    { name: "Aerotek", src: "/clients/aerotek.png", w: 156, h0: 96, h: 30, role: "Brand Designer", years: "2021 - 2023" },
    { name: "PointClickCare", src: "/clients/pointclickcare.png", w: 798, h0: 96, h: 13, role: "UX Designer", years: "2020 - 2021" },
    { name: "Under Armour", src: "/clients/under-armour.png", w: 169, h0: 96, h: 22, role: "Graphic Designer", years: "2019" },
    { name: "Stanley Black & Decker", src: "/clients/stanley-black-decker.png", w: 123, h0: 96, h: 30, role: "Graphic Designer", years: "2018 - 2019" },
  ] as { name: string; src: string | null; w: number; h0: number; h: number; role: string; years: string }[],
};

export const location = {
  city: "Baltimore, Maryland",
  timeZone: "America/New_York",
};

export const about = {
  title: "About & Resume",
  line: "I love anime, horror movies, and gaming, and I push myself to design across multiple mediums. I want to join a team that experiments, ships, and takes on the messy, complex problems.",
  /** Put the PDF at /public/resume.pdf and set this to "/resume.pdf" */
  resumeUrl: "/resume.pdf" as string | null,
};

/** Photo gallery (the rotating carousel card on the wall). Order keeps the two Italy photos apart. */
export const photoStack = {
  id: "photo-set",
  title: "Off the clock",
  count: "",
  type: "Photos",
  photos: [
    { key: "photos/barbados", caption: "Summer in Barbados", alt: "Chanc in a white shirt and shorts walking down a palm-lined path in Barbados." },
    { key: "photos/sardegna", caption: "At a cove in North Sardegna, Italy", alt: "A turquoise cove ringed by granite boulders in northern Sardinia, with one boat anchored." },
    { key: "photos/virgin-islands", caption: "Jet skis in the Virgin Islands", alt: "Chanc and a friend on two jet skis in turquoise water below green hills in the Virgin Islands." },
    { key: "photos/new-orleans", caption: "My fiancé and I in New Orleans!", alt: "A smiling selfie of Chanc and his fiancée in a New Orleans restaurant with orange velvet booths." },
    { key: "photos/italy-family", caption: "Family photo in Italy", alt: "Chanc with family in white and light colors, posed in front of a marble altar in an Italian church." },
  ].map((p) => ({ img: { ...IMG[p.key as keyof typeof IMG], alt: p.alt } as Img, caption: p.caption })),
};

export const carousel = {
  id: "carousel",
  title: "[Carousel project]",
  type: "[Project type]",
  slides: Array.from({ length: 4 }, (_, i) => ({
    caption: `[Slide caption ${i + 1}]`,
    image: undefined as Img | undefined,
  })),
};

const placeholderCase = (num: string): CaseStudy => ({
  slug: `case-study-${num}`,
  num,
  title: "[Case study title]",
  role: "[Your role]",
  outcome: "[One-line outcome]",
  product: "[Product]",
  summary: "[One-paragraph summary: the product, who it serves, and the outcome.]",
  meta: [
    { label: "Role", value: "[Your role]" },
    { label: "Team", value: "[Team / partners]" },
    { label: "Timeline", value: "[Timeline]" },
    { label: "Tools", value: "[Tools]" },
  ],
  sections: [
    { title: "Problem", blocks: [{ p: "[What was broken, for whom, and why it mattered to the business.]" }] },
    { title: "My role", blocks: [{ p: "[What you owned, who you worked with, and the decisions that were yours.]" }] },
    {
      title: "Process",
      blocks: [{ p: "[Research, synthesis, journey mapping, iterations: the moments that changed direction.]" }],
      placeholderImage: true,
    },
    { title: "Solution", blocks: [{ p: "[The shipped design and the key decisions behind it.]" }], placeholderImage: true },
    { title: "Impact", blocks: [{ p: "[Results after launch, and what you would do next.]" }] },
  ],
});

/** Featured row holds up to 3. Add the 3rd here when it's ready, e.g. placeholderCase("03"). */
export const caseStudies: CaseStudy[] = [partnerPortal, imageBuilder];
void placeholderCase;

/* Gray placeholder tiles that hold space until more projects arrive. Delete one per real project added. */
const heights = [220, 340, 260, 180, 300, 240, 380, 200];
const captioned = [true, false, true, false, false, true, false, true];
const placeholders: VisualWork[] = heights.map((h, i) => ({
  id: `work-${String(i + 1).padStart(2, "0")}`,
  title: `[Project title ${i + 1}]`,
  type: "[Project type]",
  captioned: captioned[i],
  placeholderHeight: h,
}));

/* Real projects first (they fill the top row of the wall), then placeholders. */
export const visualWork: VisualWork[] = [...projects];
/* Placeholders are off for now. To hold space for upcoming work again: [...projects, ...placeholders] */
void placeholders;
