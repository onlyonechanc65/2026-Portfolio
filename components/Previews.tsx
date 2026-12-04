"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { IMG } from "@/lib/images.generated";
import type { Img } from "@/lib/content";

type Kind = "portal" | "builder";

export function CaseStudyPreview({
  kind,
  aspect = "16 / 10",
  priority,
  sizes,
  fullScroll,
}: {
  kind: Kind;
  aspect?: string;
  priority?: boolean;
  sizes?: string;
  /** Portal only: scroll both pages all the way to the bottom (a longer loop) */
  fullScroll?: boolean;
}) {
  return kind === "portal" ? <PortalPreview aspect={aspect} priority={priority} sizes={sizes} fullScroll={fullScroll} /> : <BuilderPreview aspect={aspect} />;
}

/* Wipes from the old homepage to the new one, scrolls to the action center,
   and brings in the mobile version. Pure CSS, so it is cheap and pauses for
   reduced motion. */
function PortalPreview({
  aspect,
  priority,
  sizes = "(max-width: 1023px) 100vw, 50vw",
  fullScroll,
}: {
  aspect: string;
  priority?: boolean;
  sizes?: string;
  fullScroll?: boolean;
}) {
  const before = IMG["partner-portal/before"];
  const after = IMG["partner-portal/after"];
  const mobile = IMG["partner-portal/mobile"];
  // How far each screenshot has to travel (as a % of its own height) to reach its bottom edge.
  const [aw, ah] = aspect.split("/").map((n) => parseFloat(n));
  const deskShift = ((after.height - (after.width * ah) / aw) / after.height) * 100;
  const phoneScreen = (19.5 / 9) * 1.02; // screen height / width, a little taller than the frame ratio because of the bezel
  const mobShift = ((mobile.height - mobile.width * phoneScreen) / mobile.height) * 100;
  const vars = fullScroll
    ? ({ "--pv-desk": `${deskShift.toFixed(2)}%`, "--pv-mob": `${mobShift.toFixed(2)}%` } as CSSProperties)
    : {};
  return (
    <div className={`pv${fullScroll ? " pv-full" : ""}`} style={{ aspectRatio: aspect, ...vars }} aria-hidden="true">
      <div className="pv-layer pv-after">
        <Image
          src={after.src}
          width={after.width}
          height={after.height}
          alt=""
          priority={priority}
          placeholder="blur"
          blurDataURL={after.blurDataURL}
          sizes={sizes}
        />
      </div>
      <div className="pv-layer pv-before">
        <Image
          src={before.src}
          width={before.width}
          height={before.height}
          alt=""
          priority={priority}
          placeholder="blur"
          blurDataURL={before.blurDataURL}
          sizes={sizes}
        />
      </div>
      <div className="pv-phone">
        <div className="pv-phone-screen">
          <Image src={mobile.src} width={mobile.width} height={mobile.height} alt="" sizes="160px" />
        </div>
      </div>
      <span className="pv-tag pv-tag-before">Before</span>
      <span className="pv-tag pv-tag-after">After</span>
    </div>
  );
}

/* Wall tile: a divider sweeps across to reveal the after, holds, then sweeps back. */
export function BeforeAfter({ before, after, delay = 0 }: { before: Img; after: Img; delay?: number }) {
  const anim = { animationDelay: `${delay}s` };
  const sizes = "(max-width: 479px) 100vw, (max-width: 767px) 50vw, (max-width: 1279px) 30vw, 22vw";
  return (
    <div className="ba" style={{ aspectRatio: `${after.width} / ${after.height}` }} aria-hidden="true">
      <Image src={after.src} alt="" fill sizes={sizes} placeholder="blur" blurDataURL={after.blurDataURL} style={{ objectFit: "cover" }} />
      <div className="ba-before" style={anim}>
        <Image src={before.src} alt="" fill sizes={sizes} placeholder="blur" blurDataURL={before.blurDataURL} style={{ objectFit: "cover" }} />
      </div>
      <span className="ba-line" style={anim} />
      <span className="pv-tag ba-tag-before" style={anim}>
        Before
      </span>
      <span className="pv-tag ba-tag-after" style={anim}>
        After
      </span>
    </div>
  );
}

/* A recorded session of the real tool. Plays only while on screen, and
   shows the still poster when reduced motion is on. */
function BuilderPreview({ aspect }: { aspect: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [reduce, setReduce] = useState(false);
  const poster = IMG["image-builder/poster"];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const onChange = () => setReduce(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) {
      v?.pause();
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <div className="pv" style={{ aspectRatio: aspect }} aria-hidden="true">
      <video
        ref={ref}
        src="/work/image-builder/builder.mp4"
        poster={poster.src}
        muted
        loop
        playsInline
        preload="metadata"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />
    </div>
  );
}

/* A silent looping clip. Plays only on screen; reduced motion shows the poster.
   With hoverPlay, mouse users see the poster until they hover or focus the
   card, so the wall doesn't have everything moving at once. Touch devices
   (no hover) still autoplay while on screen. */
export function LoopVideo({ src, poster, hoverPlay = false, style }: { src: string; poster: Img; hoverPlay?: boolean; style?: CSSProperties }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const onChange = () => setReduce(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) {
      v?.pause();
      return;
    }
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const card = v.closest(".card-hover") as HTMLElement | null;
    if (hoverPlay && mouse && card) {
      const play = () => v.play().catch(() => {});
      const stop = () => v.pause();
      card.addEventListener("mouseenter", play);
      card.addEventListener("mouseleave", stop);
      card.addEventListener("focusin", play);
      card.addEventListener("focusout", stop);
      return () => {
        card.removeEventListener("mouseenter", play);
        card.removeEventListener("mouseleave", stop);
        card.removeEventListener("focusin", play);
        card.removeEventListener("focusout", stop);
      };
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [reduce, hoverPlay]);
  return (
    <video
      ref={ref}
      src={src}
      poster={poster.src}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      style={{ display: "block", width: "100%", height: "auto", aspectRatio: `${poster.width} / ${poster.height}`, background: "var(--ph)", ...style }}
    />
  );
}

/* The CRM events post, rebuilt in layers from the flat export: the pin and
   headline rise in each time the card scrolls into view, and the two photo rows
   drift in opposite directions like an event reel. Positions are percentages of
   the original 1080 × 1350 canvas. Reduced motion shows the flat post. */
const CRM = "/work/linkedin-partner/crm";
const CRM_W = 1080;
const CRM_H = 1350;
const crmText = [
  { key: "pin", x: 87, y: 70, w: 112, h: 163, delay: 0 },
  { key: "h1", x: 104, y: 258, w: 876, h: 114, delay: 120 },
  { key: "h2", x: 101, y: 366, w: 611, h: 117, delay: 240 },
  { key: "sub", x: 99, y: 518, w: 870, h: 99, delay: 380 },
];
const crmRows = [
  { key: "row1", y: 709, h: 324, period: 1108, dir: "left", secs: 40 },
  { key: "row2", y: 1069, h: 281, period: 933, dir: "right", secs: 34 },
];
const pct = (n: number, of: number) => `${(n / of) * 100}%`;

export function CrmEventsPreview({ still }: { still: Img }) {
  const ref = useRef<HTMLDivElement>(null);
  const [reduce, setReduce] = useState(false);
  const [armed, setArmed] = useState(false);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const onChange = () => setReduce(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    setArmed(true);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  if (reduce) {
    return (
      <Image
        src={still.src}
        alt=""
        width={still.width}
        height={still.height}
        placeholder="blur"
        blurDataURL={still.blurDataURL}
        sizes="(max-width: 479px) 100vw, (max-width: 767px) 50vw, (max-width: 1279px) 30vw, 22vw"
        style={{ display: "block", width: "100%", height: "auto" }}
      />
    );
  }

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`crm${armed ? " crm-armed" : ""}${inView ? " crm-in" : ""}`}
      style={{ aspectRatio: `${CRM_W} / ${CRM_H}`, backgroundImage: `url(${CRM}/base.webp)` }}
    >
      {crmRows.map((r) => (
        <div key={r.key} className="crm-row" style={{ top: pct(r.y, CRM_H), height: pct(r.h, CRM_H) }}>
          <div
            className={`crm-track crm-${r.dir}`}
            style={{
              width: pct(r.period * 3, CRM_W),
              backgroundImage: `url(${CRM}/${r.key}.webp)`,
              animationDuration: `${r.secs}s`,
            }}
          />
        </div>
      ))}
      {crmText.map((t) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={t.key}
          src={`${CRM}/${t.key}.webp`}
          alt=""
          className={`crm-reveal${t.key === "pin" ? " crm-pin" : ""}`}
          style={{
            left: pct(t.x, CRM_W),
            top: pct(t.y, CRM_H),
            width: pct(t.w, CRM_W),
            ["--d" as string]: `${t.delay}ms`,
          } as CSSProperties}
        />
      ))}
    </div>
  );
}

/* A crossfading slideshow for a wall card. Plays on its own while on screen
   and pauses off screen or in a background tab. Reduced motion keeps the first frame. */
export function Slideshow({
  slides,
  sizes,
  aspect,
  priority = false,
  phase = 0,
}: {
  slides: Img[];
  sizes: string;
  /** Frame shape; when it differs from the slides, each slide is shown whole over a blurred copy of itself */
  aspect?: string;
  priority?: boolean;
  /** Where in the shared beat this slideshow changes, 0 to 1, so two slideshows never change together */
  phase?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const n = slides.length;

  useEffect(() => {
    const el = ref.current;
    if (!el || n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setPlaying(e.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [n]);

  useEffect(() => {
    if (!playing) return;
    // Every slideshow keeps time on one shared clock, so their phases stay apart
    // however late each one starts playing
    const beat = 2400;
    const step = () => {
      if (!document.hidden) setI((x) => (x + 1) % n);
    };
    let interval: ReturnType<typeof setInterval> | undefined;
    const wait = (((phase * beat - Date.now()) % beat) + beat) % beat || beat;
    const timeout = setTimeout(() => {
      step();
      interval = setInterval(step, beat);
    }, wait);
    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, [playing, n, phase]);

  const first = slides[0];
  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{ position: "relative", width: "100%", aspectRatio: aspect ?? `${first.width} / ${first.height}`, background: "var(--ph)", overflow: "hidden" }}
    >
      {slides.map((sl, k) =>
        aspect ? (
          <div key={sl.src} className="slide-frame" style={{ position: "absolute", inset: 0, opacity: k === i ? 1 : 0 }}>
            <Image src={sl.src} alt="" fill sizes="40px" style={{ objectFit: "cover", filter: "blur(24px) brightness(0.55)", transform: "scale(1.15)" }} />
            <Image
              src={sl.src}
              alt=""
              fill
              sizes={sizes}
              priority={priority && k === 0}
              placeholder={k === 0 && sl.blurDataURL ? "blur" : "empty"}
              blurDataURL={k === 0 ? sl.blurDataURL : undefined}
              style={{ objectFit: "contain" }}
            />
          </div>
        ) : (
          <Image
            key={sl.src}
            src={sl.src}
            alt=""
            fill
            sizes={sizes}
            priority={priority && k === 0}
            placeholder={k === 0 && sl.blurDataURL ? "blur" : "empty"}
            blurDataURL={k === 0 ? sl.blurDataURL : undefined}
            className="slide-frame"
            style={{ objectFit: "cover", opacity: k === i ? 1 : 0 }}
          />
        )
      )}
      <div style={{ position: "absolute", right: 10, bottom: 10, display: "flex", gap: 4 }}>
        {slides.map((sl, k) => (
          <span
            key={sl.src}
            className="slide-dot"
            style={{ width: 5, height: 5, borderRadius: 999, background: "var(--text)", opacity: k === i ? 0.9 : 0.35 }}
          />
        ))}
      </div>
    </div>
  );
}
