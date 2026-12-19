import { useCms } from "./context";
import type { ContentBlock } from "./types";
export function PageBlocks({ page }: { page: string }) {
  const { value } = useCms();
  const content = value(`page/${page}`, { blocks: [] as ContentBlock[] });
  return (
    <>
      {content.blocks
        .filter((b) => b.enabled)
        .map((block) => (
          <section key={block.id} className="bg-bg-primary px-6 py-20 md:px-12">
            <div
              className={`mx-auto max-w-6xl ${block.type === "split" ? "grid items-center gap-12 md:grid-cols-2" : ""}`}
            >
              {block.type !== "text" && block.image && (
                <img
                  src={block.image}
                  alt={block.alt}
                  loading="lazy"
                  className="aspect-[4/3] max-h-[650px] w-full rounded-sm object-cover"
                />
              )}
              <div className={block.type === "image" ? "mt-6" : ""}>
                {block.title && (
                  <h2 className="heading-display text-3xl text-text-primary md:text-5xl">
                    {block.title}
                  </h2>
                )}
                {block.body && (
                  <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-text-secondary">
                    {block.body}
                  </p>
                )}
                {block.link && block.linkLabel && (
                  <a
                    href={block.link}
                    className="mt-8 inline-flex border-b border-gold py-2 text-gold"
                  >
                    {block.linkLabel}
                  </a>
                )}
              </div>
            </div>
          </section>
        ))}
    </>
  );
}
