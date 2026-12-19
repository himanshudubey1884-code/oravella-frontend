import { CmsText, useCms } from "@/cms/context";
import { useSiteData } from "@/cms/site-data";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import { TESTIMONIALS } from "@/lib/constants";
import { MEDIA } from "@/lib/media";

const AUTOPLAY_MS = 5200;

/** Circular portrait shown on the active avatar (cycles with the index). */
const DEFAULT_AVATAR_IMAGES = [
  MEDIA.salonLounge,
  MEDIA.salonChandelier,
  MEDIA.salonNails,
  MEDIA.salonLounge2,
  MEDIA.salonExtra1,
];

/** Symmetric dotted arc the avatars ride along (viewBox 0 0 100 100). */
const CURVE_PATH = "M22,6 C74,20 74,40 66,50 C74,60 74,80 22,94";

/** Fraction along the curve for each visible slot (0 = start, 1 = end). */
const SLOT_FRACTIONS = { prev: 0, active: 0.5, next: 1 } as const;

const DEFAULT_STATS = [
  { value: "4.9", label: "Average rating", sub: "out of 5.0" },
  { value: "2,400+", label: "Happy clients", sub: "and counting" },
  { value: "98%", label: "Would recommend", sub: "to a friend" },
] as const;

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");
}

function Stars({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex gap-0.5 text-gold ${className}`} aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
          <path d="M10 1.6l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.1l-4.95 2.6.95-5.5-4-3.9 5.53-.8z" />
        </svg>
      ))}
    </span>
  );
}

export function Testimonials() {
const cms = useCms();
const { TESTIMONIALS } = useSiteData();
const AVATAR_IMAGES = cms.value("home/Testimonials/AVATAR_IMAGES", DEFAULT_AVATAR_IMAGES);
const STATS = cms.value("home/Testimonials/STATS", DEFAULT_STATS);

  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const quoteRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const len = TESTIMONIALS.length;

  const [pts, setPts] = useState<Record<keyof typeof SLOT_FRACTIONS, { x: number; y: number }>>({
    prev: { x: 22, y: 6 },
    active: { x: 66, y: 50 },
    next: { x: 22, y: 94 },
  });

  const prevIndex = (index - 1 + len) % len;
  const nextIndex = (index + 1) % len;

  const slotData = useMemo(
    () => ({
      prev: { t: TESTIMONIALS[prevIndex], target: prevIndex },
      active: { t: TESTIMONIALS[index], target: index },
      next: { t: TESTIMONIALS[nextIndex], target: nextIndex },
    }),
    [index, prevIndex, nextIndex],
  );

  const goTo = (i: number) => setIndex(((i % len) + len) % len);
  const step = (dir: 1 | -1) => setIndex((i) => (i + dir + len) % len);

  // Compute exact on-curve points so avatars sit perfectly on the dotted arc.
  // getPointAtLength returns viewBox coords (0–100), which map 1:1 to the
  // container's percentage space because the SVG stretches to fill it.
  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    const at = (frac: number) => {
      const p = path.getPointAtLength(total * frac);
      return { x: p.x, y: p.y };
    };
    setPts({
      prev: at(SLOT_FRACTIONS.prev),
      active: at(SLOT_FRACTIONS.active),
      next: at(SLOT_FRACTIONS.next),
    });
  }, []);

  useEffect(() => {
    if (isPaused || len <= 1) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % len), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [isPaused, len]);

  useEffect(() => {
    if (!quoteRef.current) return;
    gsap.fromTo(
      quoteRef.current.querySelectorAll(".t-anim"),
      { opacity: 0, y: 16, filter: "blur(6px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, stagger: 0.06, ease: "power3.out" },
    );
  }, [index]);

  const active = slotData.active.t;
  const quote = active.quote;

  const slots = [
    { key: "prev", ...slotData.prev, point: pts.prev, size: "h-11 w-11 md:h-12 md:w-12" },
    { key: "active", ...slotData.active, point: pts.active, size: "h-[4.5rem] w-[4.5rem] md:h-24 md:w-24" },
    { key: "next", ...slotData.next, point: pts.next, size: "h-11 w-11 md:h-12 md:w-12" },
  ] as const;

  return (
    <section
      className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-bg-secondary py-20 md:h-screen md:py-0"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Layered ambience so the section reads full, not empty */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 55% at 78% 22%, rgba(var(--accent-gold-rgb),0.10), transparent 70%), radial-gradient(55% 50% at 12% 88%, rgba(var(--accent-gold-rgb),0.07), transparent 70%)",
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-2 select-none font-display leading-none text-gold/10 md:-top-16 md:left-8"
        style={{ fontSize: "clamp(12rem, 26vw, 26rem)" }}
      ><CmsText section="home/Testimonials" field="text1" fallback={"“"} /></span>

      <div className="relative mx-auto w-full max-w-[1800px] px-4 sm:px-6 lg:px-10">
        {/* centered header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="flex justify-center">
            <SectionEyebrow><CmsText section="home/Testimonials" field="text2" fallback={"Client Stories"} /></SectionEyebrow>
          </div>
          <h2 className="heading-display mt-6 text-3xl text-text-primary md:text-5xl"><CmsText section="home/Testimonials" field="text3" fallback={"Loved by those who "} /><em className="font-accent italic text-gold"><CmsText section="home/Testimonials" field="text4" fallback={"know"} /></em><CmsText section="home/Testimonials" field="text5" fallback={" the difference."} /></h2>
          <p className="mx-auto mt-5 max-w-xl text-text-secondary md:text-lg"><CmsText section="home/Testimonials" field="text6" fallback={"Real words from real guests — a small sample of the thousands who trust Orvella with their hair, skin, and most important days."} /></p>

          {/* stats row under the header */}
          <div className="mt-8 flex justify-center gap-10 border-y border-border-subtle py-5 md:gap-16">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <div className="heading-display text-2xl text-gold md:text-3xl">{s.value}</div>
                <div className="mt-1 text-[0.65rem] uppercase tracking-[0.16em] text-text-primary md:text-xs">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 grid items-center gap-10 md:mt-10 md:grid-cols-2 md:gap-24 lg:gap-36">
          {/* curved avatar path */}
          <div className="relative mx-auto h-[300px] w-full max-w-[420px] md:h-[400px]">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <path
                ref={pathRef}
                d={CURVE_PATH}
                fill="none"
                stroke="rgba(var(--accent-gold-rgb),0.35)"
                strokeWidth="0.5"
                strokeLinecap="round"
                strokeDasharray="0.4 2.6"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {slots.map((slot) => {
              const isActive = slot.key === "active";
              const t = slot.t;
              return (
                <button
                  key={slot.key}
                  onClick={() => !isActive && goTo(slot.target)}
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-3 text-left transition-opacity duration-300"
                  style={{ top: `${slot.point.y}%`, left: `${slot.point.x}%`, cursor: isActive ? "default" : "pointer" }}
                  aria-label={isActive ? undefined : `Show testimonial from ${t.author}`}
                >
                  {isActive ? (
                    <span className={`relative shrink-0 ${slot.size}`}>
                      {/* animated rotating dashed ring */}
                      <svg
                        viewBox="0 0 100 100"
                        className="t-ring-spin absolute inset-[-9px] h-[calc(100%+18px)] w-[calc(100%+18px)]"
                        aria-hidden="true"
                      >
                        <circle
                          cx="50"
                          cy="50"
                          r="47"
                          fill="none"
                          stroke="rgba(var(--accent-gold-rgb),0.9)"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeDasharray="2 9"
                        />
                      </svg>
                      {/* steady inner ring */}
                      <span className="absolute inset-[-3px] rounded-full border border-gold/40" />
                      <span className="block h-full w-full overflow-hidden rounded-full border border-gold bg-bg-primary shadow-[0_0_0_5px_rgba(var(--accent-gold-rgb),0.12)]">
                        <img
                          src={AVATAR_IMAGES[slot.target % AVATAR_IMAGES.length]}
                          alt={t.author}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </span>
                    </span>
                  ) : (
                    <span
                      className={`flex shrink-0 items-center justify-center rounded-full border font-display text-xs text-text-muted opacity-70 transition-all duration-500 hover:border-gold/50 hover:opacity-100 ${slot.size} border-text-muted/40`}
                    >
                      {initials(t.author)}
                    </span>
                  )}
                  {isActive && (
                    <span className="t-anim hidden sm:block">
                      <span className="block font-display text-sm text-text-primary md:text-base">
                        {t.author}
                      </span>
                      {t.service && (
                        <span className="mt-0.5 block text-xs text-text-muted">{t.service}</span>
                      )}
                      <Stars className="mt-1" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* quote panel */}
          <div ref={quoteRef} className="text-center md:text-left">
            {active.service && (
              <span className="t-anim mb-5 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-gold">
                {active.service}
              </span>
            )}
            <Stars className="t-anim mb-4 flex justify-center md:justify-start" />
            <blockquote className="t-anim font-display text-xl italic leading-snug text-text-primary md:text-2xl lg:text-[1.9rem]">
              <span className="float-left mr-2 font-display text-5xl not-italic leading-[0.8] text-gold md:text-6xl">
                {quote.charAt(0)}
              </span>
              {quote.slice(1)}
            </blockquote>

            <div className="t-anim mt-8 flex items-center justify-center gap-4 md:justify-start">
              <span className="h-px w-10 bg-gold/50" />
              <div>
                <p className="font-display text-base text-text-primary">{active.author}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-text-muted"><CmsText section="home/Testimonials" field="text7" fallback={"Verified client"} /></p>
              </div>
            </div>

            {/* nav arrows + counter */}
            <div className="mt-10 flex items-center justify-center gap-5 md:justify-start">
              <button
                onClick={() => step(-1)}
                aria-label="Previous testimonial"
                className="grid h-11 w-11 place-items-center rounded-full border border-border-subtle text-text-secondary transition hover:border-gold hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span className="text-sm tabular-nums text-text-muted">
                <span className="text-text-primary">{String(index + 1).padStart(2, "0")}</span>
                {" / "}
                {String(len).padStart(2, "0")}
              </span>
              <button
                onClick={() => step(1)}
                aria-label="Next testimonial"
                className="grid h-11 w-11 place-items-center rounded-full border border-border-subtle text-text-secondary transition hover:border-gold hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* mobile-friendly dot nav */}
        <div className="mt-10 flex justify-center gap-2 md:hidden">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              aria-label={`Go to testimonial ${i + 1}`}
              onClick={() => goTo(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === index ? "w-8 bg-gold" : "w-1.5 bg-text-muted/40"
              }`}
            />
          ))}
        </div>
      </div>

      <style>{`
        .t-ring-spin { transform-origin: 50% 50%; animation: t-ring-rotate 9s linear infinite; }
        @keyframes t-ring-rotate { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          .t-ring-spin { animation: none; }
        }
      `}</style>
    </section>
  );
}

const AVATAR_IMAGES = DEFAULT_AVATAR_IMAGES;
const STATS = DEFAULT_STATS;
