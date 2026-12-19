import type { Json } from "@/cms/types";
import { ContentFields } from "./ContentFields";
const groups = [
  [
    "brand",
    "Your brand",
    "Update your logo, tagline, location line and copyright. The year updates automatically.",
  ],
  [
    "contact",
    "Contact details",
    "Enter phone and WhatsApp numbers with the country code, for example +91 98765 43210. We create the call, WhatsApp and email links for you.",
  ],
  [
    "socialLinks",
    "Social profiles",
    "Add Instagram, Facebook, YouTube or any other profile. Label is what visitors see; Link URL is the full profile link. Turn Enabled off to hide a profile.",
  ],
  ["openingHours", "Opening hours", "Write your hours exactly as you want them to appear."],
  [
    "navigation",
    "Footer menu",
    "Edit link names, add links or reorder them. Use /about for a page on this website, or a full https:// link.",
  ],
  ["headings", "Column headings", "Personalize the small titles above your footer columns."],
];
export function FooterEditor({
  value,
  onChange,
  pickMedia,
}: {
  value: Json;
  onChange: (value: Json) => void;
  pickMedia: (callback: (url: string, alt: string) => void) => void;
}) {
  const data = value as Record<string, Json>;
  return (
    <div className="cms-footer-editor">
      <div className="cms-footer-help">
        <strong>One footer, across your entire website.</strong>
        <p>
          Make your changes below, preview them, then publish when you’re ready. These settings
          update the footer on every page.
        </p>
      </div>
      {groups.map(([key, title, description]) => (
        <section key={key} className="cms-footer-editor-group">
          <h3>{title}</h3>
          <p>{description}</p>
          <ContentFields
            value={data[key]}
            name={key}
            onChange={(next) => onChange({ ...data, [key]: next })}
            pickMedia={pickMedia}
          />
        </section>
      ))}
    </div>
  );
}
