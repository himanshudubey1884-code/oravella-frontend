import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const credentials = JSON.parse(readFileSync("../backend/.credentials.local.json", "utf8"));
test("admin login, draft publishing, media upload, revision history and responsive layout", async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/admin", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Welcome back." })).toBeVisible({
    timeout: 45000,
  });
  await page.screenshot({ path: "test-results/admin-login.png", fullPage: true });
  await page.getByLabel("Email address", { exact: true }).fill(credentials.email);
  await page.getByLabel("Password", { exact: true }).fill(credentials.password);
  await page.getByRole("button", { name: "Sign in to studio" }).click();
  await expect(page.getByRole("heading", { name: "A beautiful day to create." })).toBeVisible({
    timeout: 30000,
  });
  await page.screenshot({ path: "test-results/admin-desktop.png", fullPage: true });
  const session = await (await page.request.get("/api/cms/session")).json();
  const docs = await (await page.request.get("/api/cms/documents")).json();
  const original = docs.find((d: any) => d.id === "section/home/hero");
  const headers = { "X-CSRF-Token": session.csrf, Origin: "http://127.0.0.1:5173" };
  try {
    console.log("Opening content editor");
    await page.getByRole("button", { name: "Pages & content", exact: true }).click();
    await page.getByRole("textbox", { name: "Search content" }).fill(original.title);
    await page
      .locator(".cms-document")
      .filter({ has: page.getByRole("heading", { name: original.title, exact: true }) })
      .click();
    const field = page.locator(".cms-editor").getByRole("textbox").first();
    const replacement = "Beauty, curated with care.";
    await field.fill(replacement);
    console.log("Saving draft");
    await page.getByRole("button", { name: "Save draft", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Draft saved");
    const content = await (await request.get("/api/cms/content")).json();
    expect(content[original.id]).toEqual(original.published);
    const preview = await (await page.request.get("/api/cms/content?preview=1")).json();
    expect(preview[original.id].copy.text1).toBe(replacement);
    await page.getByRole("button", { name: "Publish changes", exact: true }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Publish changes" }).click();
    await expect(page.getByRole("status")).toContainText("changes are live");
    const published = await (await request.get("/api/cms/content")).json();
    expect(published[original.id].copy.text1).toBe(replacement);
    await page.getByRole("button", { name: "View revision history" }).click();
    await expect(page.getByRole("dialog")).toContainText("Before publish");
    await page.getByRole("button", { name: "Close revision history" }).click();
    await page.screenshot({ path: "test-results/admin-editor.png", fullPage: true });
    await page.getByRole("button", { name: "Media library", exact: true }).click();
    await page.locator("input[type=file]").setInputFiles({
      name: "cms-test.webp",
      mimeType: "image/webp",
      buffer: readFileSync("src/assets/transform/7.webp"),
    });
    await expect(page.getByRole("status")).toContainText("Images added");
    await expect(page.locator(".cms-media-card")).toHaveCount(1);
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await expect(page.locator(".cms-media-card")).toHaveCount(0);
    await page.getByRole("button", { name: "Overview", exact: true }).click();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByRole("button", { name: "Toggle navigation" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
    await expect(page.locator(".cms-sidebar")).not.toBeInViewport();
    await page.screenshot({ path: "test-results/admin-mobile.png", fullPage: true });
    await page.getByRole("button", { name: "Toggle navigation" }).click();
    await page.getByRole("button", { name: "Pages & content", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Pages & content." })).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    const current = (await (await page.request.get("/api/cms/documents")).json()).find(
      (d: any) => d.id === original.id,
    );
    const restored = await (
      await page.request.put(`/api/cms/documents/${encodeURIComponent(original.id)}`, {
        headers,
        data: { data: original.published, version: current.version, publish: true },
      })
    ).json();
    if (JSON.stringify(original.draft) !== JSON.stringify(original.published))
      await page.request.put(`/api/cms/documents/${encodeURIComponent(original.id)}`, {
        headers,
        data: { data: original.draft, version: restored.version },
      });
  }
});
test("public pages render without startup loader or application errors", async ({ page }) => {
  await page.route("**/*", (route) =>
    /\.(mp4|mov)(\?|$)/i.test(route.request().url()) ? route.abort() : route.continue(),
  );
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const path of ["/", "/about", "/services", "/bridal", "/contact", "/gallery"]) {
    const response = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator(".loader-logo")).toHaveCount(0);
    await expect(page.getByText("This page didn't load", { exact: true })).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test("new text and image sections publish to the website and can be removed", async ({
  page,
  request,
}) => {
  const login = await page.request.post("/api/cms/login", {
    headers: { Origin: "http://127.0.0.1:5173" },
    data: credentials,
  });
  expect(login.status()).toBe(200);
  const { csrf } = await login.json();
  const headers = { Origin: "http://127.0.0.1:5173", "X-CSRF-Token": csrf };
  const original = (await (await page.request.get("/api/cms/documents")).json()).find(
    (d: any) => d.id === "page/about",
  );
  const updated = {
    ...original.draft,
    title: "Orvella CMS preview test",
    blocks: [
      ...original.draft.blocks,
      {
        id: "e2e-section",
        type: "split",
        title: "A new chapter from the CMS",
        body: "New text and imagery, published together.",
        image: "asset:@/assets/transform/7.webp",
        alt: "Salon image added through CMS",
        link: "/contact",
        linkLabel: "Visit the salon",
        enabled: true,
      },
    ],
  };
  try {
    const save = await page.request.put("/api/cms/documents/page%2Fabout", {
      headers,
      data: { data: updated, version: original.version, publish: true },
    });
    expect(save.status()).toBe(200);
    await page.goto("/about", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "A new chapter from the CMS" })).toBeVisible();
    await page.getByAltText("Salon image added through CMS").scrollIntoViewIfNeeded();
    await expect(page.getByAltText("Salon image added through CMS")).toBeVisible();
    await expect(page).toHaveTitle("Orvella CMS preview test");
  } finally {
    const current = (await (await page.request.get("/api/cms/documents")).json()).find(
      (d: any) => d.id === original.id,
    );
    const result = await (
      await page.request.put("/api/cms/documents/page%2Fabout", {
        headers,
        data: { data: original.published, version: current.version, publish: true },
      })
    ).json();
    if (JSON.stringify(original.draft) !== JSON.stringify(original.published))
      await page.request.put("/api/cms/documents/page%2Fabout", {
        headers,
        data: { data: original.draft, version: result.version },
      });
  }
});
