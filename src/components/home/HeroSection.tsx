import { CmsText, useCms } from "@/cms/context";
import { useSiteData } from "@/cms/site-data";
import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";



export function HeroSection() {
  const { MEDIA: defaultMedia } = useSiteData();
  const MEDIA = { ...defaultMedia, ...useCms().value("section/home/hero", { media: {} }).media };

  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void el.play().catch(() => {});
      else el.pause();
    });
    // Paint the poster and booking links before starting the video download.
    const timer = window.setTimeout(() => observer.observe(el), 900);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [MEDIA.heroVideo]);

  return (
    <section
      className="relative min-h-[100dvh] min-h-[640px] w-full overflow-hidden bg-bg-primary"
    >
      <video
        className="hero-video absolute inset-0 h-full w-full scale-105 object-cover object-[62%_center] md:object-[58%_center]"
        ref={video}
        muted
        loop
        playsInline
        preload="none"
        poster={MEDIA.salonChandelier}
        src={MEDIA.heroVideo}
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(6,6,6,0.72) 0%, rgba(6,6,6,0.55) 38%, rgba(6,6,6,0.22) 58%, rgba(6,6,6,0.06) 72%, rgba(6,6,6,0.22) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(6,6,6,0.22) 0%, transparent 40%, rgba(6,6,6,0.38) 100%)",
        }}
      />

      <div className="relative z-10 flex min-h-[100dvh] w-full items-end pb-10 pt-24 sm:items-center sm:pb-0 sm:pt-20">
        <div className="mx-auto flex w-full max-w-[1500px] px-6 md:px-12 lg:px-16">
          <div className="hero-content pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            <p className="hero-eyebrow hero-eyebrow-label mb-5 md:mb-7">
              <CmsText
                section="home/HeroSection"
                field="text1"
                fallback={"Where luxury meets beauty"}
              />
            </p>

            <h1 className="hero-title">
              <span className="block overflow-hidden">
                <span className="hero-line hero-title-line1">
                  <CmsText section="home/HeroSection" field="text2" fallback={"The art of"} />
                </span>
              </span>
              <span className="block overflow-hidden">
                <span className="hero-line hero-title-line2">
                  <em className="text-white">
                    <CmsText section="home/HeroSection" field="text3" fallback={"Timeless"} />
                  </em>{" "}
                  <em className="hero-title-script">
                    <CmsText section="home/HeroSection" field="text4" fallback={"Beauty"} />
                  </em>
                </span>
              </span>
            </h1>

            <p className="hero-sub hero-body">
              <CmsText
                section="home/HeroSection"
                field="text5"
                fallback={
                  "Bespoke hair, skin, makeup and aesthetic experiences crafted by award-winning artists in an atmosphere of elegance."
                }
              />
            </p>

            <div className="hero-actions">
              <Link to="/contact" className="hero-btn hero-btn--solid">
                <CmsText
                  section="home/HeroSection"
                  field="text6"
                  fallback={"Book your experience"}
                />
              </Link>
              <Link to="/services" className="hero-btn hero-btn--outline">
                <CmsText
                  section="home/HeroSection"
                  field="text7"
                  fallback={"Luxury consultation"}
                />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-scroll absolute right-5 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-5 md:right-10 md:flex">
        <span
          className="text-[0.58rem] uppercase tracking-[0.38em] text-white/40"
          style={{ writingMode: "vertical-rl" }}
        >
          <CmsText section="home/HeroSection" field="text8" fallback={"Scroll to explore"} />
        </span>
        <span className="h-20 w-px bg-gradient-to-b from-white/45 to-transparent" />
      </div>
    </section>
  );
}
