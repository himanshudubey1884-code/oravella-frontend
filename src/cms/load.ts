import { createServerFn } from "@tanstack/react-start";
import type { CmsSnapshot } from "./types";
export const loadContent = createServerFn({ method: "GET" }).handler(
  async (): Promise<CmsSnapshot> => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const request = getRequest();
    const preview = new URL(request.url).searchParams.get("cmsPreview") === "1";
    if (process.env.VERCEL && !process.env.API_INTERNAL_URL) {
      const { default: published } = await import("./published.json?raw");
      return { ...JSON.parse(published) as CmsSnapshot, siteOrigin: new URL(process.env.SITE_URL || request.url).origin };
    }
    const response = await fetch(
      `${process.env.API_INTERNAL_URL || "http://127.0.0.1:4000"}/api/cms/content${preview ? "?preview=1" : ""}`,
      { headers: { cookie: request.headers.get("cookie") || "" } },
    );
    if (!response.ok) throw new Error("The content service is unavailable.");
    return {
      ...(await response.json()),
      siteOrigin: new URL(process.env.SITE_URL || request.url).origin,
    };
  },
);
