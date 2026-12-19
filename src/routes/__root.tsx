import { pageHead } from "@/cms/seo";
import { Answers } from "@/cms/answers";
import { CmsProvider } from "@/cms/context";
import { loadContent } from "@/cms/load";
import { PageBlocks } from "@/cms/blocks";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { type ReactNode } from "react";

import appCss from "../styles.css?url";
import favicon from "@/assets/web/icon.png";
import { ThemeProvider } from "@/components/ThemeProvider";
import { CtaButton } from "@/components/ui/CtaButton";
import { SmoothScroll } from "@/components/SmoothScroll";
import { BookingModalProvider } from "@/components/booking/BookingModalProvider";
import { Navbar } from "@/components/layout/Navbar";
import { PreFooterZone } from "@/components/layout/PreFooterBanner";
import { WhatsAppFloat } from "@/components/ui/WhatsAppFloat";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { PageTransition } from "@/components/layout/PageTransition";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-primary px-4 pt-24">
      <div className="max-w-md text-center">
        <p className="eyebrow">404</p>
        <h1 className="heading-display mt-6 text-text-primary text-5xl">Page not found</h1>
        <p className="mt-4 text-sm text-text-secondary">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="inline-flex mt-8 eyebrow gold-underline text-gold">
          ← Back home
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-primary px-4">
      <div className="max-w-md text-center">
        <h1 className="heading-display text-text-primary text-3xl">This page didn't load</h1>
        <p className="mt-4 text-sm text-text-secondary">Something went wrong on our end.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <CtaButton
            onClick={() => {
              router.invalidate();
              reset();
            }}
            compact
          >
            Try again
          </CtaButton>
          <CtaButton href="/" variant="ghost" compact>
            Go home
          </CtaButton>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: () => loadContent(),
  head: ({ loaderData, matches, match }) => {
    const page = matches.at(-1)?.pathname.replace(/^\/|\/$/g, "") || "home";
    const seo = pageHead(
      loaderData,
      page,
      String((match.search as Record<string, unknown>).cmsPreview) === "1",
    );
    return {
      scripts: seo.scripts,
      meta: [
        ...seo.meta,
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
      ],
      links: [
        ...seo.links,
        { rel: "icon", type: "image/png", sizes: "32x32", href: favicon },
        { rel: "icon", type: "image/png", sizes: "192x192", href: favicon },
        { rel: "apple-touch-icon", sizes: "180x180", href: favicon },
        { rel: "stylesheet", href: appCss },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Jost:wght@200;300;400;500;600&family=Playfair+Display:ital,wght@1,400;1,500&display=swap",
        },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const content = Route.useLoaderData();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // The gallery is a Locomotive-driven full-screen experience that renders its
  // own footer inside the scroll area, so we hide the global one there.
  const isGallery = pathname === "/gallery";

  if (pathname.startsWith("/admin"))
    return (
      <QueryClientProvider client={queryClient}>
        <Outlet />
      </QueryClientProvider>
    );

  return (
    <CmsProvider data={content}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <BookingModalProvider>
            <SmoothScroll />
            <ScrollProgress />
            <Navbar />
            <main>
              <PageTransition>
                <Outlet />
                <Answers page={pathname === "/" ? "home" : pathname.slice(1)} />
                <PageBlocks page={pathname === "/" ? "home" : pathname.slice(1)} />
              </PageTransition>
            </main>
            {!isGallery && <PreFooterZone />}
            <WhatsAppFloat />
          </BookingModalProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </CmsProvider>
  );
}
