import { Link } from "@tanstack/react-router";
export const answers: Record<string, string[][]> = {
  home: [
    [
      "How do I choose the best salon in Lajpat Nagar for my hair?",
      "Look for recent client photos with a similar length and texture to yours. Bring a reference photo and ask the stylist about daily upkeep before choosing a cut or colour.",
    ],
    [
      "Can I book hair and beauty services together?",
      "Yes. Mention each service when requesting an appointment so the team can confirm enough time for your visit.",
    ],
  ],
  services: [
    [
      "What should I ask for when booking a haircut in Lajpat Nagar?",
      "Tell your stylist how much length you want to keep, how you wear your hair and how much time you spend styling it. A reference photo helps show the shape you prefer.",
    ],
    [
      "Should I choose global hair colour or balayage in Lajpat Nagar?",
      "Global colour gives an all-over shade. Balayage places lighter pieces through selected lengths for a softer contrast. Bring a photo of your current colour when asking for a quote.",
    ],
    [
      "Can I book a keratin treatment in Lajpat Nagar?",
      "Orvella offers Brazilian keratin and hair Botox conditioning. Tell the stylist about recent colour or straightening before choosing a treatment.",
    ],
    [
      "What does a hair Botox treatment salon in Lajpat Nagar offer?",
      "Hair Botox is listed under hair smoothing and conditioning services. Ask the stylist about the finish, appointment length and aftercare for your hair.",
    ],
    [
      "Looking for a nail salon in Lajpat Nagar?",
      "Our nail studio offers manicures, gel polish, pedicures and nail art. Share your preferred design when booking so the team can estimate timing.",
    ],
  ],
  bridal: [
    [
      "How do I choose the best makeup salon in Lajpat Nagar for my wedding?",
      "Compare looks in natural light, ask about trial sessions and confirm which events, styling and draping are included in your package.",
    ],
    [
      "How do I book a makeup artist in Lajpat Nagar?",
      "Send your event date, venue, ready-by time and preferred look. The bridal team will confirm artist availability and discuss a trial.",
    ],
  ],
  contact: [
    [
      "Looking for a salon in Amar Colony?",
      "Orvella is nearby in Lajpat Nagar II. Use the map above for directions or call before travelling to confirm your appointment.",
    ],
  ],
};
export function Answers({ page }: { page: string }) {
  const items = answers[page];
  if (!items) return null;
  return (
    <section className="mx-auto max-w-4xl px-6 py-20 text-text-primary">
      <p className="eyebrow mb-4">Orvella Salon · New Delhi</p>
      <h2 className="heading-display text-4xl mb-8">Before your appointment</h2>
      {items.map(([q, a]) => (
        <details key={q} className="border-t border-border-subtle py-5">
          <summary className="cursor-pointer font-display text-xl">{q}</summary>
          <p className="pt-3 leading-relaxed text-text-secondary">{a}</p>
        </details>
      ))}
      <Link
        className="inline-block mt-6 border-b border-gold py-2"
        to={page === "contact" ? "/services" : "/contact"}
      >
        {page === "contact" ? "Explore services and prices" : "Request an appointment →"}
      </Link>
    </section>
  );
}
