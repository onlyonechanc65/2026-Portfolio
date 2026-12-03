import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Portfolio } from "@/components/Portfolio";
import { caseStudies, visualWork } from "@/lib/content";

type Params = { slug: string };

export const dynamicParams = false;

/** Every case study and wall project has its own shareable, crawlable page. */
export function generateStaticParams(): Params[] {
  return [...caseStudies.map((cs) => ({ slug: cs.slug })), ...visualWork.map((w) => ({ slug: w.id }))];
}

function describe(slug: string) {
  const cs = caseStudies.find((c) => c.slug === slug);
  if (cs) {
    const title = cs.title.startsWith("[") ? `Case Study ${cs.num}` : cs.title;
    const img = cs.hero;
    return { title, description: cs.summary, img };
  }
  const w = visualWork.find((x) => x.id === slug);
  if (w) {
    const img = w.video?.poster ?? w.slideshow?.[0] ?? w.image ?? w.compare?.after;
    return { title: w.title, description: w.summary?.about ?? w.type, img };
  }
  return null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const d = describe(slug);
  if (!d) return {};
  return {
    title: `${d.title} | Chanc Baylor`,
    description: d.description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: {
      title: `${d.title} | Chanc Baylor`,
      description: d.description,
      url: `/work/${slug}`,
      images: d.img ? [{ url: d.img.src, width: d.img.width, height: d.img.height, alt: d.img.alt }] : undefined,
    },
  };
}

/** A shareable link: opens the home grid with this project already in the lightbox. */
export default async function WorkPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  if (!describe(slug)) notFound();
  return <Portfolio initialSlug={slug} />;
}
