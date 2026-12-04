"use client";

import Image from "next/image";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import {
  about,
  caseStudies,
  clients,
  location,
  photoStack,
  profile,
  visualWork,
  type CaseStudy,
  type VisualWork,
} from "@/lib/content";
import { Media } from "./Media";
import { BeforeAfter, CaseStudyPreview, CrmEventsPreview, LoopVideo, Slideshow } from "./Previews";

/* Stagger the before/after tiles so they don't flip in unison */
const beforeAfterDelay = (id: string) =>
  -((visualWork.filter((v) => v.compare).findIndex((v) => v.id === id) * 4.5) % 10);
import { LiveTime } from "./LiveTime";
import { Lightbox, type LightboxItem } from "./Lightbox";
import { ArrowUp, ChevronLeft, ChevronRight, Close, Mail } from "./Icons";

const muted = "var(--text-muted)";
const meta = "rgba(232,220,214,0.6)";

const cardBase = { background: "var(--card)", borderRadius: 14 } as const;

/* Lightbox order: case studies, wall work, then the photo gallery (opened from the sidebar).
   Prev/next stay inside a group: case studies step between case studies,
   wall work steps through the wall, and the gallery stands alone. */
const items: LightboxItem[] = [
  ...caseStudies.map((cs): LightboxItem => ({ kind: "case", cs })),
  ...visualWork.map((w): LightboxItem => ({ kind: "work", w })),
  { kind: "stack" },
];
const CASES = caseStudies.length;
const WORK = visualWork.length;
const groupOf = (i: number) =>
  i < CASES ? { start: 0, size: CASES } : i < CASES + WORK ? { start: CASES, size: WORK } : { start: CASES + WORK, size: 1 };
const stepFrom = (i: number, dir: 1 | -1) => {
  const g = groupOf(i);
  return g.start + ((i - g.start + dir + g.size) % g.size);
};
const workIndex = (id: string) => items.findIndex((it) => it.kind === "work" && it.w.id === id);
const galleryIndex = items.findIndex((it) => it.kind === "stack");

/* Case studies and wall projects each have a /work/<slug> page; the gallery stays on / */
const caseIndex = (slug: string) =>
  items.findIndex((it) => (it.kind === "case" && it.cs.slug === slug) || (it.kind === "work" && it.w.id === slug));
const urlFor = (i: number | null) => {
  const it = i === null ? null : items[i];
  return it?.kind === "case" ? `/work/${it.cs.slug}` : it?.kind === "work" ? `/work/${it.w.id}` : "/";
};

export function Portfolio({ initialSlug }: { initialSlug?: string }) {
  const initial = initialSlug ? caseIndex(initialSlug) : -1;
  const [open, setOpen] = useState<number | null>(initial >= 0 ? initial : null);
  const [showPill, setShowPill] = useState(false);
  const [logosPaused, setLogosPaused] = useState(false);
  const [activeClient, setActiveClient] = useState<number | null>(null);

  const openerRef = useRef<HTMLElement | null>(null);
  const pushedRef = useRef(false);
  const profileRef = useRef<HTMLElement | null>(null);
  const sideRef = useRef<HTMLElement | null>(null);

  /* ---------- Open / close / navigate, kept in sync with the URL ---------- */
  const openAt = useCallback((i: number) => {
    openerRef.current = document.activeElement as HTMLElement | null;
    window.history.pushState({ lb: i }, "", urlFor(i));
    pushedRef.current = true;
    setOpen(i);
  }, []);

  const go = useCallback((dir: 1 | -1) => {
    setOpen((cur) => {
      if (cur === null) return cur;
      const next = stepFrom(cur, dir);
      window.history.replaceState({ lb: next }, "", urlFor(next));
      return next;
    });
  }, []);

  const close = useCallback(() => {
    if (pushedRef.current) {
      pushedRef.current = false;
      window.history.back(); // popstate below finishes closing
    } else {
      window.history.replaceState(null, "", "/");
      setOpen(null);
    }
  }, []);

  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const lb = (e.state as { lb?: number } | null)?.lb;
      if (typeof lb === "number") {
        setOpen(lb);
        return;
      }
      const m = window.location.pathname.match(/^\/work\/([^/]+)/);
      const idx = m ? caseIndex(m[1]) : -1;
      pushedRef.current = false;
      setOpen(idx >= 0 ? idx : null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Return focus to whatever opened the lightbox
  useEffect(() => {
    if (open === null && openerRef.current) {
      openerRef.current.focus({ preventScroll: true });
      openerRef.current = null;
    }
  }, [open]);

  // Lock page scroll while the lightbox is open
  useEffect(() => {
    if (open === null) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [open]);

  /* Remember whether the visitor is using the keyboard, so the reading-area
     focus ring only appears for keyboard users */
  useEffect(() => {
    const root = document.documentElement;
    const onKey = (e: KeyboardEvent) => {
      if (["Tab", "PageDown", "PageUp", "ArrowDown", "ArrowUp", " ", "Home", "End", "Enter"].includes(e.key)) root.setAttribute("data-keyboard", "");
    };
    const onPointer = () => root.removeAttribute("data-keyboard");
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointer, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onPointer, true);
    };
  }, []);

  /* ---------- Sticky name pill after the profile card scrolls away ---------- */
  useEffect(() => {
    const el = profileRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      setShowPill(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* ---------- Sticky left column (desktop) ----------
     Pins at the top when it fits the viewport; when it's taller, it scrolls with the page
     until its last card is in view, then sticks there so nothing in it is ever unreachable. */
  useEffect(() => {
    const el = sideRef.current;
    if (!el) return;
    const PAD = 16;
    const update = () => {
      const top = Math.min(PAD, window.innerHeight - el.offsetHeight - PAD);
      el.style.setProperty("--side-top", `${top}px`);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const linkOpen = (i: number) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    openAt(i);
  };


  return (
    <>
      <div
        inert={open !== null}
        style={{ minHeight: "100vh", boxSizing: "border-box", padding: 16 }}
      >
        <div className="shell" style={{ display: "flex", flexWrap: "wrap", gap: "24px 8px", alignItems: "flex-start" }}>
          {/* ============ LEFT COLUMN ============ */}
          <aside ref={sideRef} className="side" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <ProfileCard ref={profileRef} />

            {/* Clients */}
            <section
              aria-label="Clients and employers"
              className="span-all clients-card"
              style={{ ...cardBase, padding: 16, display: "flex", flexDirection: "column", gap: 16 }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 500, color: meta }}>
                <span style={{ flex: 1 }}>Clients</span>
                <span>{clients.range}</span>
                <button
                  type="button"
                  className="icon-btn marquee-toggle"
                  aria-label={logosPaused ? "Play logo scroll" : "Pause logo scroll"}
                  aria-pressed={logosPaused}
                  onClick={() => setLogosPaused((p) => !p)}
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 999,
                    border: 0,
                    background: "rgba(232,220,214,0.08)",
                    color: "var(--text)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {logosPaused ? (
                    <svg width="8" height="8" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z" fill="currentColor" /></svg>
                  ) : (
                    <svg width="8" height="8" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1h2v8H2zM6 1h2v8H6z" fill="currentColor" /></svg>
                  )}
                </button>
              </div>
              {/* Logos scroll in a continuous loop; the list renders twice so the loop is seamless.
                  Hovering, focusing or tapping a logo pauses the strip and names my role below. */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div className={`marquee${logosPaused ? " paused" : ""}`} onMouseLeave={(e) => {
                // After a tap, touch browsers send a mouseleave; keep the caption while the tapped logo has focus
                if (!e.currentTarget.contains(document.activeElement)) setActiveClient(null);
              }}>
                <div className="marquee-track">
                  {[0, 1].map((copy) => (
                    <ul key={copy} className="marquee-list" aria-hidden={copy === 1 ? true : undefined}>
                      {clients.items.map((c, i) => (
                        <li
                          key={c.name}
                          tabIndex={copy === 0 ? 0 : -1}
                          onMouseEnter={() => setActiveClient(i)}
                          onFocus={() => setActiveClient(i)}
                          onBlur={() => setActiveClient(null)}
                          onClick={() => setActiveClient(i)}
                        >
                          {c.src ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={c.src}
                              alt={copy === 0 ? c.name : ""}
                              width={Math.round((c.w * c.h) / c.h0)}
                              height={c.h}
                              style={{ display: "block", height: c.h, width: "auto" }}
                            />
                          ) : (
                            <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1 }}>{c.name}</span>
                          )}
                          {copy === 0 && <span className="sr-only">{`, ${c.role}, ${c.years}`}</span>}
                        </li>
                      ))}
                    </ul>
                  ))}
                </div>
              </div>
              <p aria-hidden="true" className="client-role" style={{ margin: 0, fontSize: 12, lineHeight: "16px", height: 16, color: meta, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {activeClient !== null ? (
                  <>
                    <span style={{ color: "var(--text)" }}>{clients.items[activeClient].name}</span>
                    {` · ${clients.items[activeClient].role} · ${clients.items[activeClient].years}`}
                  </>
                ) : (
                  <>
                    <span className="hint-hover">Hover a logo to see my role</span>
                    <span className="hint-tap">Tap a logo to see my role</span>
                  </>
                )}
              </p>
              </div>
            </section>

            {/* Location */}
            <section
              aria-label="Location and local time"
              className="dots location-card"
              style={{ ...cardBase, backgroundColor: "var(--card)", padding: 16, display: "flex", flexDirection: "column", gap: 4 }}
            >
              <span style={{ fontSize: 11, fontWeight: 500, color: meta }}>Located in</span>
              <span style={{ fontSize: 15, fontWeight: 700 }}>{location.city}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
                <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: 999, background: "var(--accent)" }} />
                <LiveTime timeZone={location.timeZone} />
                <span style={{ fontSize: 12, color: meta }}>local time</span>
              </div>
            </section>

            {/* About & Resume */}
            <section
              aria-label="About and resume"
              style={{ ...cardBase, padding: 16, display: "flex", flexDirection: "column", gap: 16 }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span style={{ fontSize: 15, fontWeight: 700 }}>{about.title}</span>
                <span style={{ fontSize: 13, lineHeight: 1.5, color: muted }}>{about.line}</span>
              </div>
              <a
                className="cta"
                href={about.resumeUrl ?? "#resume"}
                target={about.resumeUrl ? "_blank" : undefined}
                rel={about.resumeUrl ? "noopener" : undefined}
                onClick={about.resumeUrl ? undefined : (e) => e.preventDefault()}
                aria-disabled={about.resumeUrl ? undefined : true}
                title={about.resumeUrl ? undefined : "Resume coming soon"}
                style={{
                  height: 44,
                  borderRadius: 999,
                  background: "var(--accent)",
                  color: "#000000",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textDecoration: "none",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                View resume
              </a>
            </section>

            <PhotoCarousel onOpen={() => openAt(galleryIndex)} />
          </aside>

          {/* ============ MAIN ============ */}
          <main className="main" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <section className="case-row-section" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h2 className="wall-label">Featured case studies</h2>
            <div
              className="case-row"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))",
                gap: 8,
              }}
            >
              {caseStudies.map((cs, i) => (
                <CaseCard key={cs.slug} cs={cs} onClick={linkOpen(i)} />
              ))}
            </div>
            </section>

            <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h2 className="wall-label">Selected work</h2>
            {/* Bento: cell sizes are set per project in globals.css (.b-<id>) */}
            <div className="bento-wrap">
              <div className="bento">
                {visualWork.map((w) => (
                  <div key={w.id} className={`bento-cell b-${w.id}`}>
                    <WorkCard w={w} onClick={linkOpen(workIndex(w.id))} />
                  </div>
                ))}
              </div>
            </div>
            </section>
          </main>
        </div>
      </div>

      {/* Sticky name pill */}
      <button
        className="name-pill icon-btn"
        onClick={() => {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        }}
        aria-label="Back to top"
        tabIndex={showPill && open === null ? 0 : -1}
        aria-hidden={!(showPill && open === null)}
        style={{
          position: "fixed",
          left: 12,
          top: 12,
          zIndex: 40,
          display: "flex",
          alignItems: "center",
          gap: 8,
          height: 44,
          padding: "0 12px 0 4px",
          border: 0,
          borderRadius: 999,
          background: "rgba(12,12,12,0.94)",
          WebkitBackdropFilter: "blur(14px)",
          backdropFilter: "blur(14px)",
          color: "var(--text)",
          font: "inherit",
          cursor: "pointer",
          opacity: showPill && open === null ? 1 : 0,
          transform: showPill && open === null ? "translateY(0)" : "translateY(-8px)",
          pointerEvents: showPill && open === null ? "auto" : "none",
          boxShadow: "0 6px 24px rgba(0,0,0,0.5)",
        }}
      >
        <Avatar size={32} />
        <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: "-0.01em" }}>{profile.name}</span>
        <span style={{ color: meta, display: "flex" }}>
          <ArrowUp />
        </span>
      </button>

      {open !== null && (
        <Lightbox
          item={items[open]}
          position={{ index: open - groupOf(open).start + 1, total: groupOf(open).size }}
          closing={
            items[open].kind === "case" ? (
              <CaseClosing
                next={items[stepFrom(open, 1)]}
                onNext={() => go(1)}
              />
            ) : undefined
          }
          onClose={close}
          onPrev={() => go(-1)}
          onNext={() => go(1)}
        />
      )}
      <EmailNote />
    </>
  );
}

/* ---------------- Pieces ---------------- */

function carouselArrow(side: "left" | "right") {
  return {
    position: "absolute" as const,
    [side]: 10,
    top: "50%",
    marginTop: -22,
    width: 44,
    height: 44,
    borderRadius: 999,
    border: 0,
    background: "rgba(0,0,0,0.55)",
    color: "var(--text)",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };
}

function Avatar({ size }: { size: number }) {
  if (profile.photo) {
    return (
      <div style={{ width: size, height: size, borderRadius: 999, overflow: "hidden", flexShrink: 0 }}>
        <Media img={profile.photo} label="" cover aspect="1 / 1" sizes={`${size}px`} priority />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label="Profile photo placeholder"
      className="ph"
      style={{
        width: size,
        height: size,
        borderRadius: 999,
        background: "rgba(232,220,214,0.10)",
        fontSize: size > 40 ? 10 : 7,
        flexShrink: 0,
      }}
    >
      [PHOTO]
    </div>
  );
}

function ProfileCard({ ref }: { ref: React.Ref<HTMLElement> }) {
  const strong = { color: "var(--text)" };
  const bullets = [
    <>
      Onboarding drop-off cut by <span style={strong}>35%</span>
    </>,
    <>
      <span style={strong}>30+ experiences shipped</span> for a B2B partner portal <span style={{ whiteSpace: "nowrap" }}>in <span style={strong}>2 years</span></span>
    </>,
    <>
      Time-to-publish cut from two weeks to <span style={{ ...strong, whiteSpace: "nowrap" }}>3-4 days</span> <span style={{ whiteSpace: "nowrap" }}>using Claude</span>
    </>,
  ];

  return (
    <section
      ref={ref}
      className="span-all profile-card"
      aria-label={`About ${profile.name}`}
      style={{ ...cardBase, padding: 16, display: "flex", flexDirection: "column", gap: 16 }}
    >
      <Avatar size={60} />
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>{profile.name}</h1>
        <p style={{ margin: 0, fontSize: 13, color: muted }}>
          {profile.title} at{" "}
          <span style={{ color: "var(--text)", textDecoration: "underline", textUnderlineOffset: 3 }}>
            {profile.company}
          </span>
        </p>
      </div>
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: muted, textWrap: "pretty" }}>{profile.intro}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <h3 style={{ margin: 0, fontSize: 12, fontWeight: 500, color: meta }}>Proof</h3>
      <ul
        style={{
          margin: 0,
          padding: 0,
          listStyle: "none",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          fontSize: 13,
          lineHeight: 1.45,
          color: muted,
        }}
      >
        {bullets.map((b, i) => (
          <li key={i} style={{ display: "flex", gap: 8 }}>
            <span
              aria-hidden="true"
              style={{ flexShrink: 0, width: 4, height: 4, marginTop: 8, borderRadius: 999, background: "var(--text)" }}
            />
            <span>{b}</span>
          </li>
        ))}
      </ul>
      </div>
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: muted, textWrap: "pretty" }}>{profile.closing}</p>
      <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 4, flexWrap: "nowrap" }}>
        <a
          className="icon-btn"
          href={profile.linkedin}
          target="_blank"
          rel="noopener"
          aria-label="LinkedIn profile (opens in a new tab)"
          style={{
            flexShrink: 0,
            width: 44,
            height: 44,
            borderRadius: 999,
            background: "rgba(232,220,214,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textDecoration: "none",
            color: "var(--text)",
          }}
        >
          {/* Drawn, not typed: as text, "in" ran into the email and read as "inbaylorchanc@…" to crawlers */}
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
            <circle cx="2.9" cy="2.9" r="1.6" />
            <rect x="1.6" y="5.9" width="2.6" height="8.6" rx="0.3" />
            <path d="M6.2 5.9h2.5v1.2c.5-.8 1.4-1.4 2.8-1.4 2 0 3 1.3 3 3.6v5.2h-2.6V9.8c0-1.2-.4-1.9-1.4-1.9-1.1 0-1.7.8-1.7 2v4.6H6.2z" />
          </svg>
        </a>
        <a
          className="cta"
          href={`mailto:${profile.email}`}
          onClick={copyEmailFallback}
          style={{
            flex: "1 1 auto",
            minWidth: 0,
            height: 44,
            borderRadius: 999,
            background: "var(--accent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            textDecoration: "none",
            color: "#000000",
            fontSize: 13,
            fontWeight: 700,
            padding: "0 16px",
          }}
        >
          <Mail />
          <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {profile.email}
          </span>
        </a>
      </div>
    </section>
  );
}

function CaseCard({ cs, onClick }: { cs: CaseStudy; onClick: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <a
      href={`/work/${cs.slug}`}
      onClick={onClick}
      className="card-hover"
      aria-label={`Read case study ${cs.num}: ${cs.title}. ${cs.role}. ${cs.problem ? `${cs.problem} ` : ""}${cs.outcome}`}
      style={{ ...cardBase, overflow: "hidden", display: "block", textDecoration: "none", color: "inherit" }}
    >
      {cs.cardSlides?.length ? (
        <Slideshow slides={cs.cardSlides} aspect="16 / 10" priority sizes="(max-width: 1023px) 100vw, 40vw" />
      ) : cs.preview ? (
        <CaseStudyPreview kind={cs.preview} priority />
      ) : (
        <Media img={cs.hero} label="[CASE STUDY HERO IMAGE]" aspect="16 / 10" cover priority sizes="(max-width: 1023px) 100vw, 40vw" />
      )}
      <div
        style={{
          padding: 16,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
          <span style={{ fontSize: 12, fontWeight: 500, color: meta }}>Case study {cs.num}</span>
          <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.015em" }}>{cs.title}</span>
          <span style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, lineHeight: 1.45, color: muted }}>
            <span style={{ fontSize: 12, color: meta }}>{cs.role}</span>
            {cs.problem && <span style={{ textWrap: "pretty" }}>{cs.problem}</span>}
            <span style={{ textWrap: "balance", color: "var(--text)" }}>{cs.outcome}</span>
          </span>
        </div>
        <span aria-hidden="true" style={{ flexShrink: 0, fontSize: 12, fontWeight: 500, whiteSpace: "nowrap" }}>
          Read case study →
        </span>
      </div>
    </a>
  );
}

function WorkCard({ w, onClick }: { w: VisualWork; onClick: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <a
      href={`/work/${w.id}`}
      className="card-hover"
      aria-label={`Open project: ${w.title}, ${w.type}${w.compare ? ". Before and after" : ""}`}
      onClick={onClick}
      style={{ ...cardBase, overflow: "hidden", width: "100%", height: "100%", display: "flex", flexDirection: "column", color: "inherit", textDecoration: "none" }}
    >
      {/* The media keeps its own shape and is cover-fitted into whatever cell the bento gives it */}
      <div className="bento-media" style={{ ["--r" as string]: mediaRatio(w) } as CSSProperties}>
        <div className="bento-fit">
      {w.animated === "crm-events" && w.image ? (
        <CrmEventsPreview still={w.image} />
      ) : w.slideshow?.length ? (
        <Slideshow
          slides={w.slideshow}
          phase={0.5}
          sizes="(max-width: 479px) 100vw, (max-width: 1279px) 50vw, 36vw"
        />
      ) : w.video ? (
        <LoopVideo src={w.video.src} poster={w.video.poster} />
      ) : w.compare ? (
        <BeforeAfter before={w.compare.before} after={w.compare.after} delay={beforeAfterDelay(w.id)} />
      ) : (
        <Media
          img={w.image}
          label={`[IMAGE ${w.id.replace("work-", "")}]`}
          height={w.image ? undefined : w.placeholderHeight}
          sizes="(max-width: 479px) 100vw, (max-width: 1279px) 50vw, 36vw"
        />
      )}
        </div>
      </div>
      {(w.captioned || w.result) && (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 4, flexShrink: 0 }}>
          <span style={{ fontSize: 13, fontWeight: 500 }}>{w.title}</span>
          <span style={{ fontSize: 11, color: meta }}>{w.type}</span>
        </div>
      )}
    </a>
  );
}

/* ---------------- Bento ---------------- */

/** Width / height of a wall card's media, so the bento can cover-fit it. */
function mediaRatio(w: VisualWork) {
  const m = w.video?.poster ?? w.slideshow?.[0] ?? w.compare?.after ?? w.image;
  return m ? m.width / m.height : 1;
}

/* ---------------- Photo gallery carousel ---------------- */

const SLIDE_MS = 5000;

/**
 * Rotates through the photo set every few seconds with a crossfade. Pauses on
 * hover or keyboard focus, while off screen or in a background tab, and when
 * the visitor presses pause. Reduced motion starts paused.
 */
function PhotoCarousel({ onOpen }: { onOpen: () => void }) {
  const photos = photoStack.photos;
  const n = photos.length;
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = !paused && !hovering && onScreen && n > 1;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      if (!document.hidden) setSlide((s) => (s + 1) % n);
    }, SLIDE_MS);
    return () => clearInterval(id);
  }, [running, n, slide]); // restarting on slide change gives a full interval after a manual step

  const go = (d: 1 | -1) => setSlide((s) => (s + d + n) % n);
  const cur = photos[slide];

  return (
    <div
      ref={ref}
      role="group"
      aria-roledescription="carousel"
      aria-label={photoStack.title}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHovering(false);
      }}
      className="span-all gallery-card"
      style={{ position: "relative", ...cardBase, overflow: "hidden" }}
    >
      <button
        className="reset"
        aria-label={`Open ${photoStack.title}: ${cur.caption}, photo ${slide + 1} of ${n}`}
        onClick={onOpen}
        style={{ position: "absolute", inset: 0 }}
      >
        {photos.map((ph, i) => (
          <div
            key={ph.img.src}
            className="gallery-slide"
            aria-hidden={i !== slide}
            style={{ opacity: i === slide ? 1 : 0 }}
          >
            {/* Blurred fill behind, whole photo in front, so landscape shots aren't cropped */}
            <Image
              src={ph.img.src}
              alt=""
              fill
              sizes="40px"
              style={{ objectFit: "cover", filter: "blur(24px) brightness(0.55)", transform: "scale(1.15)" }}
            />
            <Image
              src={ph.img.src}
              alt={ph.img.alt}
              fill
              sizes="(max-width: 479px) 100vw, (max-width: 767px) 50vw, (max-width: 1279px) 30vw, 22vw"
              placeholder={ph.img.blurDataURL ? "blur" : "empty"}
              blurDataURL={ph.img.blurDataURL}
              priority={i === 0}
              style={{ objectFit: "contain" }}
            />
          </div>
        ))}
      </button>
      <button className="icon-btn" aria-label="Previous photo" onClick={() => go(-1)} style={carouselArrow("left")}>
        <ChevronLeft />
      </button>
      <button className="icon-btn" aria-label="Next photo" onClick={() => go(1)} style={carouselArrow("right")}>
        <ChevronRight />
      </button>
      <div
        style={{
          position: "absolute",
          left: 10,
          right: 10,
          bottom: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          pointerEvents: "none",
        }}
      >
        <span
          aria-live={running ? "off" : "polite"}
          style={{ background: "rgba(0,0,0,0.65)", borderRadius: 8, padding: "4px 8px", fontSize: 11, fontWeight: 500, minWidth: 0 }}
        >
          {cur.caption}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <div style={{ display: "flex", gap: 4 }} aria-hidden="true">
            {photos.map((_, d) => (
              <span
                key={d}
                style={{
                  display: "block",
                  width: 6,
                  height: 6,
                  borderRadius: 999,
                  background: d === slide ? "var(--text)" : "rgba(232,220,214,0.3)",
                }}
              />
            ))}
          </div>
          <button
            className="icon-btn"
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
            style={{
              pointerEvents: "auto",
              width: 28,
              height: 28,
              borderRadius: 999,
              border: 0,
              background: "rgba(0,0,0,0.55)",
              color: "var(--text)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {paused ? (
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z" fill="currentColor" /></svg>
            ) : (
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1h2v8H2zM6 1h2v8H6z" fill="currentColor" /></svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- End of a case study ---------------- */

function CaseClosing({ next, onNext }: { next: LightboxItem; onNext: () => void }) {
  const nextCs = next.kind === "case" ? next.cs : null;
  return (
    <aside
      aria-label="What next"
      style={{
        margin: "0 24px 24px",
        padding: 16,
        borderRadius: 16,
        background: "rgba(232,220,214,0.05)",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 24,
      }}
    >
      {nextCs && (
        <button
          type="button"
          className="reset closing-next"
          onClick={onNext}
          style={{ width: "auto", display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}
        >
          <span style={{ fontSize: 13, color: meta }}>Next case study</span>
          <span style={{ fontSize: "clamp(20px, 2vw, 26px)", fontWeight: 700, letterSpacing: "-0.015em", textWrap: "balance" }}>
            {nextCs.title} →
          </span>
        </button>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <a
          className="cta"
          href={`mailto:${profile.email}`}
          onClick={copyEmailFallback}
          style={{
            height: 44,
            padding: "0 16px",
            borderRadius: 999,
            background: "var(--accent)",
            color: "#000000",
            display: "flex",
            alignItems: "center",
            gap: 8,
            textDecoration: "none",
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          <Mail />
          Email Chanc
        </a>
        {about.resumeUrl && (
          <a
            className="icon-btn"
            href={about.resumeUrl}
            target="_blank"
            rel="noopener"
            style={{
              height: 44,
              padding: "0 16px",
              borderRadius: 999,
              background: "rgba(232,220,214,0.08)",
              color: "var(--text)",
              display: "flex",
              alignItems: "center",
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            View resume
          </a>
        )}
      </div>
    </aside>
  );
}

/* ---------------- Email fallback ----------------
   A mailto link only opens something when the visitor has a default mail app.
   Many don't (webmail users, a lot of Windows machines), so every email button
   also copies the address and shows a short note with a Gmail link. The mailto
   itself still runs. */

function copyEmailFallback() {
  navigator.clipboard?.writeText(profile.email).catch(() => {});
  window.dispatchEvent(new Event("email-note"));
}

function EmailNote() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const show = () => {
      setShown(true);
      if (t) clearTimeout(t);
      t = setTimeout(() => setShown(false), 8000);
    };
    window.addEventListener("email-note", show);
    return () => {
      window.removeEventListener("email-note", show);
      if (t) clearTimeout(t);
    };
  }, []);
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}`;
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        left: "50%",
        bottom: 16,
        transform: "translateX(-50%)",
        zIndex: 60,
        width: "max-content",
        maxWidth: "calc(100vw - 32px)",
        pointerEvents: shown ? "auto" : "none",
        opacity: shown ? 1 : 0,
        transition: "opacity 0.2s ease-out",
      }}
    >
      {shown && (
        <div
          style={{
            background: "var(--card)",
            boxShadow: "0 0 0 1px var(--line), 0 12px 32px rgba(0,0,0,0.6)",
            borderRadius: 12,
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: "8px 16px",
            fontSize: 13,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ color: "var(--text-muted)" }}>
            Copied <span style={{ color: "var(--text)" }}>{profile.email}</span>
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <a href={gmail} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)", fontWeight: 500, textUnderlineOffset: 3 }}>
              Open in Gmail
            </a>
            <button
              type="button"
              className="reset"
              onClick={() => setShown(false)}
              aria-label="Dismiss"
              style={{ width: "auto", color: "var(--text-muted)", padding: 4, margin: -4, cursor: "pointer", display: "flex" }}
            >
              <Close size={14} />
            </button>
          </span>
        </div>
      )}
    </div>
  );
}
