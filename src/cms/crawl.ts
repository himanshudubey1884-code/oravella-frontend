export function crawlFile(request: Request) {
  const url = new URL(request.url);
  const origin = new URL(process.env.SITE_URL || request.url).origin;
  if (url.pathname === "/robots.txt")
    return new Response(
      "User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: " + origin + "/sitemap.xml\n",
      { headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  if (url.pathname === "/sitemap.xml")
    return new Response(
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        ["/", "/about", "/services", "/bridal", "/gallery", "/contact"]
          .map((path) => "<url><loc>" + origin + path + "</loc></url>")
          .join("") +
        "</urlset>",
      { headers: { "Content-Type": "application/xml; charset=utf-8" } },
    );
}
