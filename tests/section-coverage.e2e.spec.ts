import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const credentials = JSON.parse(readFileSync("../backend/.credentials.local.json", "utf8"));
test("all 34 page sections render their CMS drafts without publishing", async ({
  page,
  baseURL,
}) => {
  test.setTimeout(240000);
  const undo: number[] = [],
    expected = new Map<string, string[]>(),
    errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route(/\.(mp4|mov)(\?|$)/i, (r) =>
    r.request().resourceType() === "media" ? r.abort() : r.continue(),
  );
  await page.goto("/admin");
  await page.getByLabel("Email address", { exact: true }).fill(credentials.email);
  await page.getByLabel("Password", { exact: true }).fill(credentials.password);
  await page.getByRole("button", { name: "Sign in to studio" }).click();
  await expect(page.getByRole("heading", { name: "A beautiful day to create." })).toBeVisible();
  const session = await (await page.request.get("/api/cms/session")).json();
  const headers = { Origin: baseURL!, "X-CSRF-Token": session.csrf };
  const docs = await (await page.request.get("/api/cms/documents")).json();
  await page.getByRole("button", { name: "Pages & content", exact: true }).click();
  for (const [group, count] of Object.entries({
    Home: 9,
    About: 8,
    Services: 3,
    Bridal: 6,
    Gallery: 3,
    Contact: 5,
  })) {
    await page.getByLabel("Content group").selectOption(group);
    await expect(page.locator(".cms-document")).toHaveCount(count);
  }
  try {
    let index = 0;
    for (const doc of docs.filter((d: any) => d.id.startsWith("section/"))) {
      const draft = structuredClone(doc.draft),
        marker = `CMSSECTIONAUDIT${++index}END`;
      if (doc.id.endsWith("/atelier")) draft.quote = marker;
      else if (doc.id === "section/home/intro") draft.headline = marker;
      else if (doc.id === "section/about/story") draft.editorial.story = marker;
      else if (doc.id === "section/about/stats") draft.items[0].label = marker;
      else if (doc.id === "section/home/quote") draft.support = marker;
      else if (doc.id === "section/services/menu") draft.items[0].title = marker;
      else if (doc.id === "section/home/testimonials") draft.copy.text2 = marker;
      else if (doc.id === "section/home/transformations") draft.copy.text5 = marker;
      else if (doc.id === "section/gallery/grid") draft.copy.text2 = marker;
      else draft.copy[Object.keys(draft.copy)[0]] = marker;
      const r = await page.request.put(`/api/cms/documents/${encodeURIComponent(doc.id)}`, {
        headers,
        data: { data: draft, version: doc.version },
      });
      expect(r.ok(), `${doc.id}: ${await r.text()}`).toBeTruthy();
      const events = await (await page.request.get("/api/cms/activity")).json();
      undo.push(events.find((a: any) => a.target === doc.id).id);
      const route = doc.group === "Home" ? "/" : "/" + doc.group.toLowerCase();
      expected.set(route, [...(expected.get(route) || []), marker]);
    }
    for (const [route, markers] of expected) {
      await page.goto(`${route}?cmsPreview=1`, { waitUntil: "domcontentloaded" });
      for (const marker of markers)
        await expect
          .poll(
            () =>
              page
                .locator("body")
                .evaluate(
                  (el) =>
                    (el as HTMLElement).innerText +
                    " " +
                    [...el.querySelectorAll("[title],[aria-label]")]
                      .map((x) => x.getAttribute("title") || x.getAttribute("aria-label"))
                      .join(" "),
                ),
            { message: `${route} renders ${marker}`, timeout: 20000 },
          )
          .toContain(marker);
      const html = await (await page.request.get(route)).text();
      for (const marker of markers) expect(html).not.toContain(marker);
      console.log(`${route}: ${markers.length} section drafts verified`);
    }
    expect(errors).toEqual([]);
  } finally {
    const failures: number[] = [];
    for (const id of undo.reverse())
      if (!(await page.request.post(`/api/cms/activity/${id}/undo`, { headers })).ok())
        failures.push(id);
    expect(failures, "All temporary drafts restored").toEqual([]);
  }
});
