import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const credentials = JSON.parse(readFileSync("../backend/.credentials.local.json", "utf8"));
test("footer shortcut edits contact details and social profiles across every page", async ({
  page,
  baseURL,
}) => {
  test.setTimeout(180000);
  page.on("pageerror", e => console.log("Page error", e.message));
  page.on("console", m => { if (m.type() === "error") console.log(m.text().slice(0,500)); });
  await page.route(/\.(mp4|mov)(\?|$)/i, (r) =>
    r.request().resourceType() === "media" ? r.abort() : r.continue(),
  );
  await page.goto("/admin");
  await page.getByLabel("Email address", { exact: true }).fill(credentials.email);
  await page.getByLabel("Password", { exact: true }).fill(credentials.password);
  await page.getByRole("button", { name: "Sign in to studio" }).click();
  await page.getByRole("button", { name: "Footer & socials", exact: true }).click();
  await expect(
    page.getByText("One footer, across your entire website.", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Tagline", { exact: true }).fill("Footer preview verification");
  await page.getByLabel("Phone", { exact: true }).fill("+91 98765 43210");
  await page.getByLabel("Whatsapp", { exact: true }).fill("+91 98765 43211");
  const socials = page
    .locator(".cms-footer-editor-group")
    .filter({ has: page.getByRole("heading", { name: "Social profiles", exact: true }) });
  await socials.getByRole("button", { name: "Add item", exact: true }).click();
  const profile = socials.locator("details").last();
  if (
    !(await profile.getAttribute("open")) &&
    !(await profile.getByLabel("Label", { exact: true }).isVisible())
  )
    await profile.locator("summary").click();
  await profile.getByLabel("Label", { exact: true }).fill("Our LinkedIn preview");
  await profile
    .getByLabel("Link URL", { exact: true })
    .fill("https://www.linkedin.com/company/oravella-preview/");
  await socials.getByLabel("Enabled", { exact: true }).first().uncheck();
  const session = await (await page.request.get("/api/cms/session")).json();
  const headers = { Origin: baseURL!, "X-CSRF-Token": session.csrf };
  let id: number | undefined;
  try {
    await page.getByRole("button", { name: "Save draft", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Draft saved");
    id = (await (await page.request.get("/api/cms/activity")).json()).find(
      (a: any) => a.target === "layout/footer-settings",
    ).id;
    for (const route of ["/", "/about", "/services", "/bridal", "/gallery", "/contact"]) {
      await page.goto(`${route}?cmsPreview=1`, { waitUntil: "domcontentloaded" });
      console.log("Checking footer", route);
      const footer = page.locator("footer");
      await expect(footer).toContainText("Footer preview verification");
      await expect(
        footer.getByRole("link", { name: "+91 98765 43210", exact: true }),
      ).toHaveAttribute("href", "tel:+919876543210");
      await expect(
        footer.getByRole("link", { name: "+91 98765 43211", exact: true }),
      ).toHaveAttribute("href", "https://wa.me/919876543211");
      await expect(
        footer.getByRole("link", { name: "Our LinkedIn preview", exact: true }),
      ).toHaveAttribute("href", "https://www.linkedin.com/company/oravella-preview/");
      expect(await (await page.request.get(route)).text()).not.toContain(
        "Footer preview verification",
      );
    }
  } finally {
    if (id)
      expect(
        (await page.request.post(`/api/cms/activity/${id}/undo`, { headers })).ok(),
      ).toBeTruthy();
  }
});
