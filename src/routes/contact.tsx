import { CmsText, useCms } from "@/cms/context";
import { useSiteData } from "@/cms/site-data";
import { createFileRoute } from "@tanstack/react-router";
import { useLayoutEffect, useRef, useState, FormEvent } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import { MarqueeStrip } from "@/components/ui/MarqueeStrip";
import { FaWhatsapp, FaInstagram } from "react-icons/fa";
import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { SITE, WHATSAPP_URL, waLink } from "@/lib/constants";
import { CtaButton } from "@/components/ui/CtaButton";
import { PAGE_BANNERS } from "@/lib/media";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
});

function ContactPage() {
  const cms = useCms();
  const { SITE: defaultSite, PAGE_BANNERS } = useSiteData();
  const SITE = cms.value("section/contact/details", { details: defaultSite }).details;
  const waLink = (message: string) =>
    `https://wa.me/${SITE.whatsappRaw}?text=${encodeURIComponent(message)}`;
  const WHATSAPP_URL = waLink("Hello Orvella Salon, I would like to book an appointment.");

  const root = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".ct-hero-line", {
        yPercent: 110,
        opacity: 0,
        stagger: 0.12,
        duration: 1.2,
        ease: "power4.out",
        delay: 0.3,
      });
      gsap.from(".ct-hero-banner", { scale: 1.12, duration: 1.8, ease: "power3.out", delay: 0.2 });
      gsap.from(".ct-hero-sub", {
        opacity: 0,
        y: 18,
        duration: 0.9,
        delay: 0.9,
        ease: "power3.out",
      });

      gsap.from(".ct-form > *", {
        y: 30,
        opacity: 0,
        stagger: 0.08,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: { trigger: ".ct-form", start: "top 80%" },
      });

      gsap.from(".ct-info-block", {
        x: 30,
        opacity: 0,
        stagger: 0.1,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: { trigger: ".ct-info", start: "top 80%" },
      });

      gsap.from(".ct-map", {
        scale: 1.08,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: { trigger: ".ct-map", start: "top 80%" },
      });

      ScrollTrigger.refresh();
    }, root);
    return () => ctx.revert();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setSending(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/cms/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(fd.get("name") || ""),
          phone: String(fd.get("phone") || ""),
          email: "",
          service: String(fd.get("service") || "Consultation"),
          date: String(fd.get("date") || ""),
          time: "",
          message: String(fd.get("message") || ""),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to send your request.");
      setSent(true);
    } catch (error) {
      setSubmitError((error as Error).message);
    } finally {
      setSending(false);
    }
  }

  const HOURS = cms.value("OPENING_HOURS", [
    { day: "Monday — Friday", time: "10:00 — 20:00" },
    { day: "Saturday", time: "10:00 — 21:00" },
    { day: "Sunday", time: "11:00 — 19:00" },
  ]);

  return (
    <div ref={root} className="bg-bg-primary">
      {/* HERO */}
      <section className="relative pt-40 pb-16 md:pt-56 md:pb-24 px-6 md:px-12 overflow-hidden min-h-[min(72vh,820px)] flex items-end">
        <img
          src={cms.field("section/contact/hero", "image", PAGE_BANNERS.contact)}
          alt=""
          className="ct-hero-banner absolute inset-0 w-full h-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/45 to-black/75" />
        <div className="relative z-10 mx-auto max-w-[1500px] w-full">
          <div className="[&_.eyebrow]:text-white/80">
            <SectionEyebrow>
              <CmsText section="pages/contact" field="text1" fallback={"Get In Touch"} />
            </SectionEyebrow>
          </div>
          <h1
            className="heading-display mt-8 text-white"
            style={{ fontSize: "clamp(3rem, 9vw, 9rem)", lineHeight: 0.95 }}
          >
            <span className="block overflow-hidden">
              <span className="ct-hero-line inline-block">
                <CmsText section="pages/contact" field="text2" fallback={"Let's create"} />
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="ct-hero-line inline-block">
                <CmsText section="pages/contact" field="text3" fallback={"something"} />
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="ct-hero-line inline-block italic font-accent text-gold">
                <CmsText section="pages/contact" field="text4" fallback={"beautiful."} />
              </span>
            </span>
          </h1>
          <p className="ct-hero-sub mt-8 max-w-lg text-white/75 text-lg leading-relaxed">
            <CmsText
              section="pages/contact"
              field="text5"
              fallback={
                "Reach us by phone, WhatsApp, or the form below — and our team will personally confirm your appointment."
              }
            />
          </p>
        </div>
      </section>

      <MarqueeStrip
        text={cms.field(
          "section/contact/hero",
          "marquee",
          "Book Now · WhatsApp Us · Visit Lajpat Nagar · ",
        )}
      />

      {/* FORM + INFO */}
      <section className="py-24 md:py-32 px-6 md:px-12">
        <div className="mx-auto max-w-[1500px] grid lg:grid-cols-12 gap-12 lg:gap-20">
          {/* FORM */}
          <div className="lg:col-span-7">
            <SectionEyebrow>
              <CmsText section="pages/contact" field="text6" fallback={"Send a Note"} />
            </SectionEyebrow>
            <h2 className="heading-display mt-6 text-text-primary text-3xl md:text-5xl">
              <CmsText section="pages/contact" field="text7" fallback={"Book your "} />
              <em className="font-accent italic text-gold">
                <CmsText section="pages/contact" field="text8" fallback={"appointment"} />
              </em>
              .
            </h2>

            <form onSubmit={handleSubmit} className="ct-form mt-10 grid sm:grid-cols-2 gap-6">
              <Field
                name="name"
                label={cms.field("pages/contact", "label9", "Your name")}
                required
              />
              <Field
                name="phone"
                label={cms.field("pages/contact", "label10", "Phone")}
                type="tel"
                required
              />
              <Field
                name="service"
                label={cms.field("pages/contact", "label11", "Service of interest")}
                placeholder={cms.field("pages/contact", "placeholder12", "Hair, colour, bridal…")}
                wide
              />
              <Field
                name="date"
                label={cms.field("pages/contact", "label13", "Preferred date")}
                type="date"
              />
              <div className="sm:col-span-2">
                <label className="eyebrow block mb-3">
                  <CmsText section="pages/contact" field="text14" fallback={"Message"} />
                </label>
                <textarea
                  name="message"
                  rows={5}
                  className="w-full bg-transparent border border-border-subtle px-4 py-3 text-text-primary focus:border-gold outline-none transition-colors resize-none"
                />
              </div>
              <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-2">
                <CtaButton type="submit" variant="whatsapp" disabled={sending}>
                  <CmsText
                    section="pages/contact"
                    field="text15"
                    fallback={"Request appointment "}
                  />
                  <FaWhatsapp size={16} />
                </CtaButton>
                {sent && (
                  <span className="eyebrow text-gold">
                    <CmsText
                      section="pages/contact"
                      field="text16"
                      fallback={"Request received. Our team will contact you to confirm."}
                    />
                  </span>
                )}
              </div>
              {submitError && (
                <p role="alert" className="text-red-600">
                  {submitError}
                </p>
              )}
            </form>
          </div>

          {/* INFO */}
          <aside className="ct-info lg:col-span-5 lg:border-l lg:border-border-subtle lg:pl-12">
            <SectionEyebrow>
              <CmsText section="pages/contact" field="text17" fallback={"Visit · Call · Write"} />
            </SectionEyebrow>

            <div className="mt-10 space-y-8">
              <InfoBlock
                icon={<MapPin size={18} />}
                label={cms.field("pages/contact", "label18", "Atelier")}
              >
                <p>{SITE.address}</p>
              </InfoBlock>
              <InfoBlock
                icon={<Phone size={18} />}
                label={cms.field("pages/contact", "label19", "Phone")}
              >
                <a
                  href={`tel:${SITE.phoneRaw}`}
                  className="gold-underline hover:text-gold transition"
                >
                  {SITE.phone}
                </a>
              </InfoBlock>
              <InfoBlock
                icon={<FaWhatsapp size={18} />}
                label={cms.field("pages/contact", "label20", "WhatsApp")}
              >
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="gold-underline hover:text-gold transition"
                >
                  {SITE.whatsapp}
                </a>
              </InfoBlock>
              <InfoBlock
                icon={<Mail size={18} />}
                label={cms.field("pages/contact", "label21", "Email")}
              >
                <a
                  href={`mailto:${SITE.email}`}
                  className="gold-underline hover:text-gold transition break-all"
                >
                  {SITE.email}
                </a>
              </InfoBlock>
              <InfoBlock
                icon={<FaInstagram size={18} />}
                label={cms.field("pages/contact", "label22", "Instagram")}
              >
                <a
                  href={SITE.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="gold-underline hover:text-gold transition"
                >
                  {SITE.instagramHandle}
                </a>
              </InfoBlock>
              <InfoBlock
                icon={<Clock size={18} />}
                label={cms.field("pages/contact", "label23", "Opening hours")}
              >
                <ul className="space-y-1.5">
                  {HOURS.map((h) => (
                    <li key={h.day} className="flex justify-between gap-6 text-text-secondary">
                      <span>{h.day}</span>
                      <span className="text-text-primary">{h.time}</span>
                    </li>
                  ))}
                </ul>
              </InfoBlock>
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              <CtaButton
                href={waLink("Hi Orvella, I'd like to book an appointment.")}
                variant="whatsapp"
                compact
              >
                <FaWhatsapp size={14} />
                <CmsText section="pages/contact" field="text24" fallback={" WhatsApp Now"} />
              </CtaButton>
              <CtaButton href={`tel:${SITE.phoneRaw}`} variant="ghost" compact>
                <Phone size={14} />
                <CmsText section="pages/contact" field="text25" fallback={" Call"} />
              </CtaButton>
            </div>
          </aside>
        </div>
      </section>

      {/* MAP */}
      <section className="px-6 md:px-12 pb-24 md:pb-32">
        <div className="mx-auto max-w-[1500px]">
          <div
            className="ct-map relative overflow-hidden border border-border-subtle"
            style={{ aspectRatio: "16 / 9" }}
          >
            <iframe
              title={cms.field("pages/contact", "title26", "Orvella Salon location")}
              src={`https://www.google.com/maps?q=${encodeURIComponent(cms.field("section/contact/map", "address", "Lajpat Nagar II, New Delhi"))}&output=embed`}
              className="absolute inset-0 w-full h-full grayscale-[60%] contrast-110"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function Field({
  name,
  label,
  type = "text",
  placeholder,
  required,
  wide,
}: {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label className="eyebrow block mb-3">
        {label}
        {required && <span className="text-gold"> *</span>}
      </label>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        className="w-full bg-transparent border border-border-subtle px-4 py-3 text-text-primary focus:border-gold outline-none transition-colors"
      />
    </div>
  );
}

function InfoBlock({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="ct-info-block flex gap-5">
      <span className="w-10 h-10 shrink-0 grid place-items-center border border-gold/50 text-gold rounded-full">
        {icon}
      </span>
      <div className="flex-1">
        <p className="eyebrow mb-2">{label}</p>
        <div className="text-text-secondary leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
