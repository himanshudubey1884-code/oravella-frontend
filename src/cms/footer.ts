import definitions from "./definitions.json";
export type FooterSettings = {
  brand: {
    logoImage: string;
    altText: string;
    name: string;
    locationLine: string;
    tagline: string;
    watermark: string;
    copyrightText: string;
  };
  contact: { address: string; phone: string; whatsapp: string; email: string };
  socialLinks: { label: string; href: string; enabled: boolean }[];
  navigation: { label: string; href: string }[];
  openingHours: string;
  headings: { explore: string; contact: string; follow: string; hours: string };
};
export const footerDefaults = definitions.find((d) => d.id === "layout/footer-settings")!
  .data as unknown as FooterSettings;
