import { CmsText, useCms } from "@/cms/context";
import { useSiteData } from "@/cms/site-data";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import { GRID_ZOOM_ITEMS } from "@/components/gallery/grid-zoom/grid-zoom-data";
import "./grid-zoom.css";

function useGalleryItems() {
  const { GALLERY_ITEMS: defaultImages } = useSiteData();
  const GALLERY_ITEMS = useCms().value("section/gallery/grid", { images: defaultImages }).images;
  return GRID_ZOOM_ITEMS.map((cell, index) => {
    const item = GALLERY_ITEMS[index % GALLERY_ITEMS.length];
    return {
      ...cell,
      image: item.image,
      title: item.title,
      text: item.text,
      navPrev: GALLERY_ITEMS[(index - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length].image,
      navNext: GALLERY_ITEMS[(index + 1) % GALLERY_ITEMS.length].image,
    };
  });
}

function GridZoomContent() {
  const items = useGalleryItems();
  return (
    <div className="content">
      {items.map((item) => (
        <div key={item.id} className="content__item" id={item.id}>
          <span className="content__item-number oh">
            <span className="oh__inner">{item.number}</span>
          </span>
          <h3 className="content__item-heading oh">
            <span className="oh__inner">{item.title}</span>
          </h3>
          <p className="content__item-text">{item.text}</p>
          <span className="content__item-link oh">
            <span className="oh__inner">
              <CmsText section="gallery/GridZoomGallery" field="text1" fallback={"View more"} />
            </span>
          </span>
          <nav className="slide-nav" aria-hidden="true">
            <div
              className="slide-nav__img slide-nav__img--prev"
              style={{ backgroundImage: `url("${item.navPrev}")` }}
            />
            <div
              className="slide-nav__img slide-nav__img--next"
              style={{ backgroundImage: `url("${item.navNext}")` }}
            />
          </nav>
        </div>
      ))}

      <button type="button" className="unbutton back" aria-label="Back to grid">
        <svg viewBox="0 0 50 9" width="100%">
          <path d="M0 4.5l5-3M0 4.5l5 3M50 4.5h-77" />
        </svg>
      </button>

      <nav className="grid grid--mini" aria-label="Mini grid navigation">
        {items.map((item) => (
          <div key={`mini-${item.id}`} className={`grid__cell ${item.cellClass}`}>
            <div className="grid__cell-img">
              <div
                className="grid__cell-img-inner"
                style={{ backgroundImage: `url("${item.image}")` }}
              />
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}

export function GridZoomGallery() {
  const items = useGalleryItems();
  const rootRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const contentHostRef = useRef<HTMLDivElement>(null);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    // Portal to body so column-scroll's own `.cs-root .content` rules don't
    // clobber the Grid Zoom overlay. Neither ancestor is transformed, so the
    // fixed-position content behaves identically.
    setPortalTarget(document.body);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const gridEl = gridRef.current;
    const contentHost = contentHostRef.current;
    if (!root || !gridEl || !contentHost) return;

    let destroyed = false;
    let grid: { destroy: () => void } | null = null;

    root.classList.add("gz-loading");

    (async () => {
      const [{ GridZoomGrid }, { preloadImages }] = await Promise.all([
        import("@/components/gallery/grid-zoom/GridZoomGrid"),
        import("@/components/gallery/grid-zoom/utils"),
      ]);
      if (destroyed) return;

      await preloadImages(contentHost, ".grid__cell-img-inner, .slide-nav__img");
      if (destroyed) return;

      root.classList.remove("gz-loading");
      grid = new GridZoomGrid(gridEl, root, contentHost);
      window.dispatchEvent(new Event("resize"));
    })();

    return () => {
      destroyed = true;
      grid?.destroy();
      document.body.classList.remove("gz-oh");
    };
  }, [portalTarget]);

  return (
    <>
      <section ref={rootRef} className="gz-root" aria-label="Grid zoom gallery">
        <header className="gz-header">
          <div className="gz-header__eyebrow">
            <SectionEyebrow>
              <CmsText section="gallery/GridZoomGallery" field="text2" fallback={"The Gallery"} />
            </SectionEyebrow>
          </div>
          <h2 className="gz-header__title">
            <CmsText section="gallery/GridZoomGallery" field="text3" fallback={"Step inside "} />
            <em className="font-accent italic text-gold">
              <CmsText section="gallery/GridZoomGallery" field="text4" fallback={"Orvella"} />
            </em>
          </h2>
          <p className="gz-header__text">
            <CmsText
              section="gallery/GridZoomGallery"
              field="text5"
              fallback={
                "A closer look at the spaces, details, and craft that shape every visit. Tap any frame to zoom in and explore."
              }
            />
          </p>
        </header>

        <div className="grid grid--large" ref={gridRef}>
          <div className="grid__cell grid__cell-c4-r2 grid__cell--padded">
            <div className="frame">
              <SectionEyebrow>
                <CmsText section="gallery/GridZoomGallery" field="text6" fallback={"Collection"} />
              </SectionEyebrow>
              <h2 className="frame__title oh">
                <span className="oh__inner">
                  <CmsText section="gallery/GridZoomGallery" field="text7" fallback={"Grid Zoom"} />
                </span>
              </h2>
              <p className="frame__tagline oh">
                <span className="oh__inner">
                  <CmsText
                    section="gallery/GridZoomGallery"
                    field="text8"
                    fallback={"Tap any frame to step inside"}
                  />
                </span>
              </p>
            </div>
          </div>
          <div className="grid__cell grid__cell-c2-r2 grid__cell--padded gz-note">
            <span className="oh">
              <span className="oh__inner gz-note__eyebrow">
                <CmsText section="gallery/GridZoomGallery" field="text9" fallback={"Welcome to"} />
              </span>
            </span>
            <p className="gz-note__title oh">
              <span className="oh__inner">
                <em className="font-accent italic text-gold">
                  <CmsText section="gallery/GridZoomGallery" field="text10" fallback={"Orvella"} />
                </em>
                <CmsText section="gallery/GridZoomGallery" field="text11" fallback={" Salon"} />
              </span>
            </p>
            <span className="oh">
              <span className="oh__inner gz-note__sub">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text12"
                  fallback={"A house of considered beauty."}
                />
              </span>
            </span>
          </div>

          <div className="grid__cell grid__cell-c2-r1 grid__cell--padded gz-note">
            <span className="oh">
              <span className="oh__inner gz-note__eyebrow">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text13"
                  fallback={"Est. Lajpat Nagar"}
                />
              </span>
            </span>
            <p className="gz-note__title oh">
              <span className="oh__inner">
                <em className="font-accent italic text-gold">
                  <CmsText section="gallery/GridZoomGallery" field="text14" fallback={"Quiet"} />
                </em>
                <CmsText section="gallery/GridZoomGallery" field="text15" fallback={" luxury"} />
              </span>
            </p>
            <span className="oh">
              <span className="oh__inner gz-note__sub">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text16"
                  fallback={"A salon shaped entirely around you."}
                />
              </span>
            </span>
          </div>

          <div className="grid__cell grid__cell-c1-r3 grid__cell--padded gz-note">
            <span className="oh">
              <span className="oh__inner gz-note__eyebrow">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text17"
                  fallback={"Our promise"}
                />
              </span>
            </span>
            <p className="gz-note__title oh">
              <span className="oh__inner">
                <CmsText section="gallery/GridZoomGallery" field="text18" fallback={"Beauty, "} />
                <em className="font-accent italic text-gold">
                  <CmsText
                    section="gallery/GridZoomGallery"
                    field="text19"
                    fallback={"unhurried"}
                  />
                </em>
                .
              </span>
            </p>
            <span className="oh">
              <span className="oh__inner gz-note__sub">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text20"
                  fallback={"Every visit considered, never rushed."}
                />
              </span>
            </span>
          </div>

          <div className="grid__cell grid__cell-c3-r3 grid__cell--padded gz-note gz-note--end">
            <span className="oh">
              <span className="oh__inner gz-note__eyebrow">
                <CmsText section="gallery/GridZoomGallery" field="text21" fallback={"The space"} />
              </span>
            </span>
            <p className="gz-note__title oh">
              <span className="oh__inner">
                <CmsText section="gallery/GridZoomGallery" field="text22" fallback={"The "} />
                <em className="font-accent italic text-gold">
                  <CmsText section="gallery/GridZoomGallery" field="text23" fallback={"Atelier"} />
                </em>
              </span>
            </p>
            <span className="oh">
              <span className="oh__inner gz-note__sub">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text24"
                  fallback={"Warm light, soft texture, calm."}
                />
              </span>
            </span>
          </div>

          <div className="grid__cell grid__cell-c2-r4 grid__cell--padded gz-note">
            <span className="oh">
              <span className="oh__inner gz-note__eyebrow">
                <CmsText section="gallery/GridZoomGallery" field="text25" fallback={"The craft"} />
              </span>
            </span>
            <p className="gz-note__title oh">
              <span className="oh__inner">
                <em className="font-accent italic text-gold">
                  <CmsText
                    section="gallery/GridZoomGallery"
                    field="text26"
                    fallback={"Every detail"}
                  />
                </em>
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text27"
                  fallback={", intentional."}
                />
              </span>
            </p>
            <span className="oh">
              <span className="oh__inner gz-note__sub">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text28"
                  fallback={"Nothing here is left to chance."}
                />
              </span>
            </span>
          </div>

          <div className="grid__cell grid__cell-c4-r4 grid__cell--padded gz-note gz-note--end">
            <span className="oh">
              <span className="oh__inner gz-note__eyebrow">
                <CmsText section="gallery/GridZoomGallery" field="text29" fallback={"What we do"} />
              </span>
            </span>
            <p className="gz-note__title oh">
              <span className="oh__inner">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text30"
                  fallback={"Hair, skin & "}
                />
                <em className="font-accent italic text-gold">
                  <CmsText section="gallery/GridZoomGallery" field="text31" fallback={"bridal"} />
                </em>
              </span>
            </p>
            <span className="oh">
              <span className="oh__inner gz-note__sub">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text32"
                  fallback={"Considered from start to finish."}
                />
              </span>
            </span>
          </div>

          <div className="grid__cell grid__cell-c1-r5 grid__cell--padded gz-note">
            <span className="oh">
              <span className="oh__inner gz-note__eyebrow">
                <CmsText section="gallery/GridZoomGallery" field="text33" fallback={"Come see"} />
              </span>
            </span>
            <p className="gz-note__title oh">
              <span className="oh__inner">
                <CmsText section="gallery/GridZoomGallery" field="text34" fallback={"Step "} />
                <em className="font-accent italic text-gold">
                  <CmsText section="gallery/GridZoomGallery" field="text35" fallback={"inside"} />
                </em>
                .
              </span>
            </p>
            <span className="oh">
              <span className="oh__inner gz-note__sub">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text36"
                  fallback={"Tap any frame to explore."}
                />
              </span>
            </span>
          </div>

          <div className="grid__cell grid__cell-c2-r5 grid__cell--padded gz-note gz-note--end">
            <span className="oh">
              <span className="oh__inner gz-note__eyebrow">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text37"
                  fallback={"Since day one"}
                />
              </span>
            </span>
            <p className="gz-note__title oh">
              <span className="oh__inner">
                <em className="font-accent italic text-gold">
                  <CmsText section="gallery/GridZoomGallery" field="text38" fallback={"Made"} />
                </em>
                <CmsText section="gallery/GridZoomGallery" field="text39" fallback={" for you"} />
              </span>
            </p>
            <span className="oh">
              <span className="oh__inner gz-note__sub">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text40"
                  fallback={"Bespoke beauty, by design."}
                />
              </span>
            </span>
          </div>

          <div className="grid__cell grid__cell-c4-r5 grid__cell--padded gz-note">
            <span className="oh">
              <span className="oh__inner gz-note__eyebrow">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text41"
                  fallback={"The house of"}
                />
              </span>
            </span>
            <p className="oh">
              <span className="oh__inner font-display text-3xl text-gold md:text-4xl">
                <CmsText section="gallery/GridZoomGallery" field="text42" fallback={"Orvella"} />
              </span>
            </p>
            <span className="oh">
              <span className="oh__inner gz-note__sub">
                <CmsText
                  section="gallery/GridZoomGallery"
                  field="text43"
                  fallback={"Luxury hair & beauty, New Delhi."}
                />
              </span>
            </span>
          </div>

          {items.map((item) => (
            <div key={item.id} className={`grid__cell ${item.cellClass}`}>
              <div className="grid__cell-img">
                <div
                  className="grid__cell-img-inner"
                  style={{ backgroundImage: `url("${item.image}")` }}
                  data-item={item.id}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {portalTarget &&
        createPortal(
          <div ref={contentHostRef} className="gz-root gz-content-host">
            <GridZoomContent />
          </div>,
          portalTarget,
        )}
    </>
  );
}
