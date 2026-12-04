"use client";

import { useEffect, useRef, useState } from "react";
import { carousel, photoStack, type CaseStudy, type VisualWork } from "@/lib/content";
import { CaseStudyArticle } from "./CaseStudyArticle";
import { Media } from "./Media";
import { LoopVideo } from "./Previews";
import { ChevronLeft, ChevronRight, Close } from "./Icons";

export type LightboxItem =
  | { kind: "case"; cs: CaseStudy }
  | { kind: "carousel" }
  | { kind: "stack" }
  | { kind: "work"; w: VisualWork };

function describe(item: LightboxItem) {
  switch (item.kind) {
    case "case":
      return { key: item.cs.slug, title: item.cs.title, sub: `${item.cs.role} · ${item.cs.product}` };
    case "carousel":
      return { key: carousel.id, title: carousel.title, sub: carousel.type };
    case "stack":
      return { key: photoStack.id, title: photoStack.title, sub: photoStack.type };
    case "work":
      return { key: item.w.id, title: item.w.title, sub: item.w.type };
  }
}

const btn = {
  position: "absolute" as const,
  width: 44,
  height: 44,
  borderRadius: 999,
  border: 0,
  background: "rgba(232,220,214,0.10)",
  color: "var(--text)",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 2,
};

export function Lightbox({
  item,
  onClose,
  onPrev,
  onNext,
  position,
  closing,
}: {
  /** Where this item sits in the prev/next sequence, e.g. 3 of 16 */
  position?: { index: number; total: number };
  /** Rendered after a case study: next step for the reader */
  closing?: React.ReactNode;
  item: LightboxItem;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const { key, title, sub } = describe(item);
  // A group of one (the photo gallery) has nowhere to step to
  const single = position?.total === 1;
  const [announce, setAnnounce] = useState("");
  const mounted = useRef(false);

  // New item: start at the top, put focus in the reading area so Page Down,
  // Space and the arrow keys scroll it, and announce the change.
  useEffect(() => {
    const f = frameRef.current;
    f?.scrollTo({ top: 0 });
    f?.focus({ preventScroll: true });
    // Announce changes made with prev/next, not the initial open (the dialog label covers that)
    if (mounted.current) setAnnounce(position ? `${title}, ${position.index} of ${position.total}` : title);
    mounted.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft" && !single) {
        e.preventDefault();
        onPrev();
      } else if (e.key === "ArrowRight" && !single) {
        e.preventDefault();
        onNext();
      } else if (e.key === "Tab" && dialogRef.current) {
        const nodes = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button, a[href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((n) => !n.hasAttribute("disabled"));
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || !dialogRef.current.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !dialogRef.current.contains(active))) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onPrev, onNext, single]);

  return (
    <div
      ref={dialogRef}
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lb-title"
      tabIndex={-1}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touch.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        const start = touch.current;
        touch.current = null;
        if (!start) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        // Deliberate horizontal swipes only, so scrolling a long page never flips projects
        if (!single && Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy) * 2) {
          if (dx < 0) onNext();
          else onPrev();
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        background: "rgba(0,0,0,0.7)",
        WebkitBackdropFilter: "blur(22px)",
        backdropFilter: "blur(22px)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 20,
          top: 18,
          right: 80,
          display: "flex",
          flexDirection: "column",
          gap: 4,
          minWidth: 0,
        }}
      >
        <span
          id="lb-title"
          style={{ fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
        >
          {title}
        </span>
        <span style={{ fontSize: 12, color: "rgba(232,220,214,0.6)" }}>
          {sub}
          {position && !single && (
            <span className="lb-pos" style={{ fontVariantNumeric: "tabular-nums" }}>
              {"  ·  "}
              {position.index} of {position.total}
            </span>
          )}
        </span>
      </div>
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>

      <button className="icon-btn" aria-label="Close" onClick={onClose} style={{ ...btn, right: 16, top: 14 }}>
        <Close />
      </button>
      {!single && (
        <>
          <button className="icon-btn lb-arrow" aria-label="Previous project" onClick={onPrev} style={{ ...btn, left: 14 }}>
            <ChevronLeft />
          </button>
          <button className="icon-btn lb-arrow" aria-label="Next project" onClick={onNext} style={{ ...btn, right: 14 }}>
            <ChevronRight />
          </button>
        </>
      )}

      <div
        ref={frameRef}
        key={key}
        className="frame"
        tabIndex={0}
        role="region"
        aria-label={`${title}, scrollable`}
      >
        {item.kind === "case" ? (
          <>
            <CaseStudyArticle cs={item.cs} />
            {closing}
          </>
        ) : (
          <VisualDetail item={item} />
        )}
      </div>
    </div>
  );
}

const metaColor = "rgba(232,220,214,0.6)";

function Summary({ s }: { s: NonNullable<VisualWork["summary"]> }) {
  const p = { margin: 0, fontSize: "clamp(16px, 1.25vw, 18px)", lineHeight: 1.6, color: "var(--text-muted)", textWrap: "pretty" } as const;
  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <p style={p}>{s.about}</p>
      {s.did && <p style={p}>{s.did}</p>}
      {s.results.length > 0 && (
        <section style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
          <h3 style={{ margin: 0, fontSize: "clamp(22px, 2vw, 26px)", fontWeight: 700, letterSpacing: "-0.015em", lineHeight: 1.15 }}>Impact</h3>
          <ul
            style={{
              margin: 0,
              padding: 0,
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: 8,
              maxWidth: "34em",
              fontSize: "clamp(16px, 1.25vw, 18px)",
              lineHeight: 1.55,
              color: "var(--text-muted)",
            }}
          >
            {s.results.map((r) => (
              <li key={r} style={{ display: "flex", gap: 12 }}>
                <span aria-hidden="true" style={{ flexShrink: 0, width: 4, height: 4, marginTop: 12, borderRadius: 999, background: "var(--text)" }} />
                <span style={{ textWrap: "pretty" }}>{r}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function VisualDetail({ item }: { item: Exclude<LightboxItem, { kind: "case" }> }) {
  if (item.kind === "stack" && photoStack.photos.length) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 24, padding: "8px 8px 24px" }}>
        {photoStack.photos.map((ph) => (
          <figure key={ph.img.src} style={{ margin: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <Media
              img={ph.img}
              label=""
              sizes="(max-width: 1580px) 100vw, 1420px"
              style={{ borderRadius: 10, width: `min(100%, calc((100vh - 180px) * ${ph.img.width / ph.img.height}))`, height: "auto" }}
            />
            <figcaption style={{ fontSize: 13, fontWeight: 500, padding: "0 4px", textAlign: "center" }}>{ph.caption}</figcaption>
          </figure>
        ))}
      </div>
    );
  }
  if (item.kind === "work" && item.w.compare) {
    const { before, after } = item.w.compare;
    return (
      <div className="fig-grid pair" style={{ padding: 8 }}>
        {[
          { img: before, label: "Before" },
          { img: after, label: "After" },
        ].map((x) => (
          <div key={x.label} style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
            <span style={{ fontSize: 11, fontWeight: 500, color: metaColor, padding: "4px 0 0", textAlign: "center" }}>{x.label}</span>
            <Media img={x.img} label="" sizes="(max-width: 1580px) 50vw, 710px" style={{ borderRadius: 10, width: `min(100%, calc((100vh - 140px) * ${x.img.width / x.img.height}))`, height: "auto", margin: "0 auto" }} />
          </div>
        ))}
      </div>
    );
  }

  const imgs =
    item.kind === "work"
      ? item.w.detail?.length
        ? item.w.detail // the wall thumbnail isn't repeated when there are detail images
        : item.w.image
          ? [item.w.image]
          : []
      : item.kind === "carousel"
        ? carousel.slides.flatMap((s) => (s.image ? [s.image] : []))
        : photoStack.photos.map((ph) => ph.img);

  // A project with an animation: description and impact, then the animation as its screen
  if (item.kind === "work" && item.w.video) {
    const v = item.w.video;
    return (
      <div style={{ display: "flex", flexDirection: "column" }}>
        {item.w.summary && <Summary s={item.w.summary} />}
        {v.fit === "phone" ? (
          // A portrait phone screen: whole, centred and no taller than the viewport
          <div style={{ display: "flex", justifyContent: "center", padding: "0 24px 24px" }}>
            <LoopVideo
              src={v.src}
              poster={v.poster}
              style={{ width: `min(100%, calc((100vh - 140px) * ${v.poster.width / v.poster.height}))`, borderRadius: 24 }}
            />
          </div>
        ) : (
          <LoopVideo src={v.src} poster={v.poster} />
        )}
      </div>
    );
  }

  const fitOne = imgs.length === 1 && !(item.kind === "work" && item.w.summary) && imgs[0].height > imgs[0].width;
  if (fitOne) {
    const im = imgs[0];
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: 8 }}>
        <Media
          img={im}
          label=""
          sizes="(max-width: 1580px) 100vw, 1000px"
          style={{ borderRadius: 10, width: `min(100%, calc((100vh - 120px) * ${im.width / im.height}))`, height: "auto" }}
        />
      </div>
    );
  }
  if (imgs.length) {
    return (
      <div style={{ display: "flex", flexDirection: "column" }}>
        {item.kind === "work" && item.w.summary && <Summary s={item.w.summary} />}
        {imgs.map((img) => (
          <Media key={img.src} img={img} label="" sizes="(max-width: 1580px) 100vw, 1440px" />
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <Media label="[FULL-PAGE DESIGN: scrolls inside this frame]" height={760} />
      <Media label="[CONTINUED]" height={620} style={{ background: "rgba(232,220,214,0.035)" }} />
    </div>
  );
}
