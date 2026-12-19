import type { CmsSnapshot } from "./types";
import type { FooterSettings } from "./footer";
import { answers } from "./answers";
export function pageHead(data: CmsSnapshot | undefined, page: string, preview: boolean) {
  if (!data?.["page/" + page])
    return { meta: [{ name: "robots", content: "noindex" }], links: [], scripts: [] };
  const entry = data?.["page/" + page] as { title: string; description: string } | undefined;
  const footer = data?.["layout/footer-settings"] as FooterSettings | undefined;
  const title = entry?.title || "Orvella Salon",
    description = entry?.description || "Hair and beauty in Lajpat Nagar II, New Delhi.";
  const origin = String(data.siteOrigin);
  const url = new URL(page === "home" ? "/" : "/" + page, origin).href;
  const photos =
    (
      data?.["section/gallery/hero"] as { images: { image: string; title: string }[] } | undefined
    )?.images.filter(
      (x) => x.image.startsWith("/portfolio/") || x.image.startsWith("/api/cms/media/") || x.image.startsWith("https://"),
    ) || [];
  const image = photos.length ? new URL(photos[0].image, origin).href : undefined;
  const salon = origin + "/#salon";
  const menu = (data?.["section/services/menu"] as { items: { title: string }[] } | undefined)
    ?.items;
  const graph = [
    {
      "@type": "BeautySalon",
      "@id": salon,
      name: "Orvella Salon",
      url: origin + "/",
      image,
      telephone: footer?.contact.phone,
      email: footer?.contact.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: footer?.contact.address,
        addressLocality: "New Delhi",
        addressRegion: "Delhi",
        addressCountry: "IN",
      },
      sameAs: footer?.socialLinks
        .filter((l) => l.enabled && l.href.startsWith("https://"))
        .map((l) => l.href),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Salon services",
        itemListElement: menu?.map((c) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: c.title, url: origin + "/services" },
        })),
      },
    },
    {
      "@type": "WebSite",
      "@id": origin + "/#website",
      name: "Orvella Salon",
      url: origin + "/",
      publisher: { "@id": salon },
    },
    {
      "@type":
        page === "gallery"
          ? "ImageGallery"
          : page === "contact"
            ? "ContactPage"
            : page === "about"
              ? "AboutPage"
              : "WebPage",
      url,
      name: title,
      description,
      about: { "@id": salon },
      isPartOf: { "@id": origin + "/#website" },
      image:
        page === "gallery"
          ? photos.map((p) => ({
              "@type": "ImageObject",
              contentUrl: new URL(p.image, origin).href,
              caption: p.title,
            }))
          : image,
    },
    ...(page === "home"
      ? []
      : [
          {
            "@type": "BreadcrumbList",
            itemListElement: ["Home", page[0].toUpperCase() + page.slice(1)].map((name, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name,
              item: i ? url : origin + "/",
            })),
          },
        ]),
    ...(answers[page]
      ? [
          {
            "@type": "FAQPage",
            mainEntity: answers[page].map(([name, text]) => ({
              "@type": "Question",
              name,
              acceptedAnswer: { "@type": "Answer", text },
            })),
          },
        ]
      : []),
  ];
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      ...(image
        ? [
            { property: "og:image", content: image },
            { name: "twitter:image", content: image },
          ]
        : []),
      ...(preview ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll(
          "<",
          "\\u003c",
        ),
      },
    ],
  };
}
