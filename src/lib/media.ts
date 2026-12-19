import hairReelPrimary from "@/assets/MOV_4315.MOV?url";
import hairReelSecondary from "@/assets/MOV_4303.MOV?url";
import logo from "@/assets/web/logo.webp";
import logoMark from "@/assets/logo_orvellasalon.PNG?url";
import heroVideo from "@/assets/gemini_generated_video_09873ed2.mp4";
import ambientReel from "@/assets/WhatsApp Video 2026-06-29 at 11.33.31 AM (1).mp4";
import bridalReel from "@/assets/WhatsApp Video 2026-06-29 at 11.33.31 AM.mp4";
import salonLounge from "@/assets/web/7.webp";
import salonChandelier from "@/assets/web/8.webp";
import salonNails from "@/assets/web/9.webp";
import salonLounge2 from "@/assets/web/10.webp";
import salonExtra1 from "@/assets/web/11.webp";
import salonExtra2 from "@/assets/web/12.webp";
import transform7 from "@/assets/transform/7.webp";
import transform8 from "@/assets/transform/8.webp";
import transform9 from "@/assets/transform/9.webp";
import transform10 from "@/assets/transform/10.webp";
import transform11 from "@/assets/transform/11.webp";
import transform12 from "@/assets/transform/12.webp";
import bannerAbout from "@/assets/web/bannerAbout.webp";
import bannerBridal from "@/assets/web/bannerBridal.webp";
import bannerServices from "@/assets/web/bannerServices.webp";
import bannerContact from "@/assets/web/bannerContact.webp";

export const MEDIA = {
  logo,
  logoMark,
  heroVideo,
  ambientReel,
  bridalReel,
  salonLounge,
  salonChandelier,
  salonNails,
  salonLounge2,
  salonExtra1,
  salonExtra2,
  bannerAbout,
  bannerBridal,
  bannerServices,
  bannerContact,
  hairReelPrimary,
  hairReelSecondary,
  /** Salon showcase — swap imports when clean caption-free assets arrive */
  salonReception: bannerAbout,
  salonRelaxationLounge: salonLounge2,
  salonMinimalLuxury: salonLounge,
  salonHairProducts: bannerServices,
  salonNailStudio: salonNails,
  salonReel1: ambientReel,
  salonReel2: bridalReel,
  /** Lightweight WebP — before/after sliders only (~90KB vs ~17MB PNG) */
  transformBefore1: transform7,
  transformAfter1: transform8,
  transformBefore2: transform9,
  transformAfter2: transform10,
  transformBefore3: transform11,
  transformAfter3: transform12,
} as const;

/** Full-width hero banners for inner pages (not homepage) */
export const PAGE_BANNERS = {
  about: bannerAbout,
  bridal: bannerBridal,
  services: bannerServices,
  contact: bannerContact,
} as const;

/** Rotating hero slides on the services page */
export const SERVICES_HERO_BANNERS = [
  bannerServices,
  salonChandelier,
  salonLounge2,
  salonNails,
  salonLounge,
  salonExtra1,
  bannerAbout,
] as const;
