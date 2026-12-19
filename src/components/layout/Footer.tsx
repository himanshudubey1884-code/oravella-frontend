import { useCms } from "@/cms/context";
import { useSiteData } from "@/cms/site-data";
import { Link } from "@tanstack/react-router";
import { MapPin, Phone, Mail } from "lucide-react";
import {
  FaInstagram,
  FaWhatsapp,
  FaFacebook,
  FaYoutube,
  FaLinkedin,
  FaTiktok,
  FaLink,
} from "react-icons/fa";

import { footerDefaults } from "@/cms/footer";

export function Footer() {
  const cms = useCms();
  const { MEDIA } = useSiteData();
  const settings = cms.value("layout/footer-settings", footerDefaults);
  const { brand, contact, socialLinks, navigation, headings, openingHours } = settings;
  const number = (value: string) => value.replace(/[^0-9+]/g, "");
  const socialIcon = (href: string) =>
    /instagram\.com/i.test(href)
      ? FaInstagram
      : /facebook\.com/i.test(href)
        ? FaFacebook
        : /youtu\.?be/i.test(href)
          ? FaYoutube
          : /linkedin\.com/i.test(href)
            ? FaLinkedin
            : /tiktok\.com/i.test(href)
              ? FaTiktok
              : /wa\.me|whatsapp\.com/i.test(href)
                ? FaWhatsapp
                : FaLink;

  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-bg-primary">
      {/* Top — four columns */}
      <div className="relative z-10 mx-auto max-w-[1600px] px-8 md:px-16 pt-20 pb-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-10">
        {/* Brand */}
        <div className="sm:col-span-2 lg:col-span-1">
          <Link to="/" className="inline-flex items-center gap-3 md:gap-4">
            <img
              src={brand.logoImage.startsWith("asset:") ? MEDIA.logo : brand.logoImage}
              alt={brand.altText}
              className="h-20 md:h-24 w-auto shrink-0 object-contain"
            />
            <span className="font-display text-2xl md:text-3xl tracking-[0.2em] md:tracking-[0.25em] text-text-primary">
              {brand.name}
            </span>
          </Link>
          <p className="mt-3 text-[0.65rem] tracking-[0.28em] uppercase text-text-muted">
            {brand.locationLine}
          </p>
          <p className="mt-6 font-display italic text-text-secondary text-base md:text-lg leading-relaxed max-w-xs">
            {brand.tagline}
          </p>
        </div>

        {/* Explore */}
        <div>
          <p className="text-[0.62rem] tracking-[0.35em] uppercase text-text-muted mb-6">
            {headings.explore}
          </p>
          <ul className="space-y-3">
            {navigation.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="font-display text-lg text-text-primary hover:text-gold transition-colors duration-300"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <p className="text-[0.62rem] tracking-[0.35em] uppercase text-text-muted mb-6">
            {headings.contact}
          </p>
          <ul className="space-y-4 text-sm text-text-primary leading-relaxed">
            <li className="flex gap-3 items-start">
              <MapPin size={14} className="mt-1 shrink-0 text-text-muted" strokeWidth={1.5} />
              <span>{contact.address}</span>
            </li>
            <li className="flex gap-3 items-center">
              <Phone size={14} className="shrink-0 text-text-muted" strokeWidth={1.5} />
              <a
                href={`tel:${number(contact.phone)}`}
                className="hover:text-gold transition-colors"
              >
                {contact.phone}
              </a>
            </li>
            <li className="flex gap-3 items-center">
              <FaWhatsapp size={14} className="shrink-0 text-text-muted" />
              <a
                href={`https://wa.me/${number(contact.whatsapp).replace(/\+/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-gold transition-colors"
              >
                {contact.whatsapp}
              </a>
            </li>
            <li className="flex gap-3 items-center">
              <Mail size={14} className="shrink-0 text-text-muted" strokeWidth={1.5} />
              <a
                href={`mailto:${contact.email}`}
                className="hover:text-gold transition-colors break-all"
              >
                {contact.email}
              </a>
            </li>
          </ul>
        </div>

        {/* Follow & Hours */}
        <div>
          <p className="text-[0.62rem] tracking-[0.35em] uppercase text-text-muted mb-6">
            {headings.follow}
          </p>
          <div className="flex flex-col gap-3">
            {socialLinks
              .filter((link) => link.enabled)
              .map((link, index) => {
                const Icon = socialIcon(link.href);
                return (
                  <a
                    key={index}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 text-sm text-text-primary hover:text-gold transition-colors"
                  >
                    <Icon size={14} className="text-text-muted" />
                    {link.label}
                  </a>
                );
              })}
          </div>

          <p className="text-[0.62rem] tracking-[0.35em] uppercase text-text-muted mt-10 mb-4">
            {headings.hours}
          </p>
          <p className="text-sm text-text-primary">{openingHours}</p>
        </div>
      </div>

      {/* Ghost watermark */}
      <div
        aria-hidden
        className="relative pointer-events-none select-none overflow-hidden px-3 py-4 md:px-6 md:py-8"
      >
        <p
          className="text-center font-display font-normal whitespace-nowrap text-text-primary text-[clamp(5.75rem,18vw,16rem)] md:text-[clamp(7rem,22vw,16rem)]"
          style={{
            lineHeight: 0.9,
            letterSpacing: "0.03em",
            opacity: 0.055,
          }}
        >
          {brand.watermark}
        </p>
      </div>

      {/* Bottom bar */}
      <div className="relative z-10 border-t border-border-subtle">
        <p className="py-7 text-center text-[0.62rem] tracking-[0.35em] uppercase text-text-muted">
          © {year} {brand.copyrightText}
        </p>
      </div>
    </footer>
  );
}
