import { crawlFile } from "./cms/crawl";
import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!body.includes('"unhandled":true') || !body.includes('"message":"HTTPError"')) {
    return response;
  }

  const captured = consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`);
  console.error(captured);
  return new Response(renderErrorPage(captured), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const file = crawlFile(request);
      if(file) return file;
      const url = new URL(request.url);
      if (url.pathname.startsWith('/api/cms/')) {
        if (process.env.VERCEL && !process.env.API_INTERNAL_URL) {
          return Response.json({error: "The CMS is temporarily offline."}, {status: 503});
        }
        const headers = new Headers(request.headers);
        // Node fetch rewrites Host to the API destination. Preserve the actual
        // browser-facing host for the CMS origin check, ignoring client hints.
        headers.set("x-salon-preview-host", url.host);
        headers.set("accept-encoding", "identity");
        const upstream = await fetch(new Request(`${process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000'}${url.pathname}${url.search}`, request), { headers });
        // Fetch decodes compressed bodies but retains the transport headers.
        const outgoing = new Headers(upstream.headers);
        outgoing.delete("content-encoding");
        outgoing.delete("content-length");
        outgoing.delete("transfer-encoding");
        return new Response(upstream.body, {status: upstream.status, headers: outgoing});
      }
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(error), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
