import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import fs from "node:fs";
const source = JSON.parse(
  fs.readFileSync("scripts/default-content.json", "utf8"),
);
async function backend(page: Page, admin = true) {
  // Keep third-party map delivery outside deterministic app tests.
  await page.route("https://maps.google.com/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><html><body>Google Maps iframe boundary</body></html>",
    }),
  );
  let settings = {
      id: 1,
      content: structuredClone(source.settings),
      published: true,
    },
    services = structuredClone(source.services),
    gallery: any[] = [];
  let reviews = { id: 1, ...source.reviews, published: true };
  const user = {
    id: "11111111-1111-4111-8111-111111111111",
    aud: "authenticated",
    role: "authenticated",
    email: "admin@example.test",
    app_metadata: { provider: "email" },
    user_metadata: {},
    created_at: new Date().toISOString(),
  };
  const token = `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600 })).toString("base64url")}.test`;
  await page.route("https://test-project.supabase.co/**", async (route) => {
    const req = route.request(),
      url = new URL(req.url()),
      method = req.method();
    const body = req.postDataJSON?.bind(req);
    const respond = (data: unknown, status = 200) =>
      route.fulfill({
        status,
        contentType: "application/json",
        body: JSON.stringify(data),
        headers: { "access-control-allow-origin": "*" },
      });
    if (method === "OPTIONS") return respond({});
    if (url.pathname.includes("/auth/v1/token"))
      return respond({
        access_token: token,
        refresh_token: "test-refresh",
        expires_in: 3600,
        token_type: "bearer",
        user,
      });
    if (url.pathname.includes("/auth/v1/logout")) return respond({});
    if (url.pathname.includes("/auth/v1/user")) return respond(user);
    if (url.pathname.includes("/rpc/is_admin")) return respond(admin);
    if (url.pathname.includes("/rpc/reorder_content")) {
      const b = body!();
      const list = b.table_name === "services" ? services : gallery;
      for (const [i, id] of b.ordered_ids.entries()) {
        const item = list.find((x: any) => x.id === id);
        if (item) item.sort_order = i;
      }
      list.sort((a: any, b: any) => a.sort_order - b.sort_order);
      return respond(null);
    }
    if (url.pathname.includes("/storage/v1/object/sign/"))
      return respond({
        signedURL: "/object/sign/gallery/test.webp?token=test",
      });
    if (url.pathname.includes("/storage/v1/object/")) {
      if (method === "GET")
        return route.fulfill({
          contentType: "image/webp",
          body: fs.readFileSync("public/images/hero.webp"),
        });
      return respond({ Key: "uploaded.webp" });
    }
    const table = url.pathname.split("/").pop();
    if (table === "site_settings") {
      if (method === "POST") settings = body!();
      return respond(settings);
    }
    if (table === "reviews_summary") {
      if (method === "POST") reviews = body!();
      return respond(reviews);
    }
    if (table === "services" || table === "gallery") {
      let list = table === "services" ? services : gallery;
      if (method === "POST") {
        const record = body!();
        const index = list.findIndex((x: any) => x.id === record.id);
        if (index < 0) list.push(record);
        else list[index] = record;
      } else if (method === "DELETE") {
        const id = url.searchParams.get("id")?.replace("eq.", "");
        list = list.filter((x: any) => x.id !== id);
        if (table === "services") services = list;
        else gallery = list;
      }
      return respond(
        url.searchParams.get("active") === "eq.true"
          ? list.filter((x: any) => x.active)
          : list,
      );
    }
    return respond({ message: "Unhandled test request" }, 404);
  });
  return {
    getServices: () => services,
    getGallery: () => gallery,
    getSettings: () => settings,
    seedGallery: () => {
      gallery = [
        {
          id: "1",
          title: "Bridal look",
          category: "Bridal",
          image: "/images/bridal.webp",
          active: true,
          sort_order: 0,
        },
        {
          id: "2",
          title: "Beauty look",
          category: "Makeup",
          image: "/images/hero.webp",
          active: true,
          sort_order: 1,
        },
      ];
    },
  };
}
async function login(page: Page) {
  await page.goto("/admin");
  await page.getByLabel("Email address").fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill("test-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}
test("cinema is one pinned story and ends in normal content", async ({
  page,
}) => {
  await backend(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator(".opening-mark")).toBeVisible();
  await page.screenshot({ path: "test-results/opening-current.png" });
  await page.evaluate(() =>
    window.scrollTo({ top: 1400, behavior: "instant" }),
  );
  await page.waitForTimeout(1000);
  await expect(page.locator(".beauty-words")).toBeVisible();
  await page.screenshot({ path: "test-results/silk-current.png" });
  await page.evaluate(() =>
    window.scrollTo({ top: 2350, behavior: "instant" }),
  );
  await page.waitForTimeout(1000);
  expect(
    Number(
      await page
        .locator(".cinema-image")
        .evaluate((e) => getComputedStyle(e).opacity),
    ),
  ).toBeGreaterThan(0.8);
  await page.getByRole("button", { name: "Skip intro" }).click();
  await page.waitForTimeout(1000);
  await expect(
    page.getByRole("heading", { name: "Your Beauty Our Passion" }),
  ).toBeVisible();
  await expect(page.locator(".nav-shell")).toHaveClass(/is-visible/);
  await expect(page.locator(".opening-mark")).toBeHidden();
  await page.screenshot({ path: "test-results/desktop-hero.png" });
  await page.getByRole("button", { name: "Watch Our Story" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator("dialog video")).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator("dialog video")
        .evaluate((v) => (v as HTMLVideoElement).readyState),
    )
    .toBeGreaterThan(0);
  await page
    .locator("dialog video")
    .evaluate((v) => (v as HTMLVideoElement).play());
  await expect
    .poll(() =>
      page
        .locator("dialog video")
        .evaluate((v) => (v as HTMLVideoElement).currentTime),
    )
    .toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await page.locator("#services").scrollIntoViewIfNeeded();
  await expect(
    page.getByRole("heading", { name: "Beauty Care for Every You" }),
  ).toBeVisible();
  await page.locator(".service-cards img").evaluateAll(async (imgs) => {
    await Promise.all(imgs.map((i) => (i as HTMLImageElement).decode()));
  });
  await page.screenshot({ path: "test-results/desktop-services.png" });
  expect(errors).toEqual([]);
});
test("responsive layouts and mobile menu across requested widths", async ({
  page,
}) => {
  test.setTimeout(90000);
  await backend(page);
  for (const width of [360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.getByRole("button", { name: "Skip intro" }).click();
    await page.waitForTimeout(800);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBeTruthy();
    if (width === 390) {
      await page.screenshot({ path: "test-results/mobile-hero.png" });
      await page.getByRole("button", { name: "Open navigation" }).click();
      await expect(
        page.getByRole("dialog", { name: "Navigation" }),
      ).toBeVisible();
      await page
        .getByRole("dialog")
        .getByRole("link", { name: "Services" })
        .click();
      await expect(
        page.getByRole("heading", { name: "Care, in every detail." }),
      ).toBeVisible();
      await page.screenshot({ path: "test-results/mobile-services.png" });
    }
    for (const path of [
      "/about",
      "/contact",
      "/gallery",
      "/privacy",
      "/terms",
      "/bridal",
      "/consultation",
    ]) {
      await page.goto(path);
      await expect
        .poll(
          () =>
            page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
          { message: `${width}px ${path}` },
        )
        .toBeTruthy();
    }
  }
});
test("reduced motion presents final hero immediately", async ({ page }) => {
  await backend(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Your Beauty Our Passion" }),
  ).toBeVisible();
  expect(
    await page
      .locator(".cinema")
      .evaluate((e) => e.getBoundingClientRect().height),
  ).toBeLessThanOrEqual(721);
  await expect(page.getByRole("button", { name: "Skip intro" })).toBeHidden();
});
test("gallery filters, keyboard lightbox and contact destinations", async ({
  page,
}) => {
  const api = await backend(page);
  api.seedGallery();
  await page.goto("/gallery");
  await page
    .getByRole("button", { name: "View Bridal look", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("dialog")).toHaveAttribute(
    "aria-label",
    "Beauty look",
  );
  await page.getByRole("button", { name: "Previous image" }).click();
  await expect(page.getByRole("dialog")).toHaveAttribute(
    "aria-label",
    "Bridal look",
  );
  await page.locator(".lightbox>div").evaluate((el) => {
    el.dispatchEvent(
      new TouchEvent("touchstart", {
        bubbles: true,
        touches: [
          new Touch({ identifier: 1, target: el, clientX: 280, clientY: 100 }),
        ],
      }),
    );
    el.dispatchEvent(
      new TouchEvent("touchend", {
        bubbles: true,
        changedTouches: [
          new Touch({ identifier: 1, target: el, clientX: 80, clientY: 100 }),
        ],
      }),
    );
  });
  await expect(page.getByRole("dialog")).toHaveAttribute(
    "aria-label",
    "Beauty look",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Bridal", exact: true }).click();
  await expect(page.locator(".gallery-tile")).toHaveCount(1);
  await page.goto("/contact");
  await expect(
    page.locator('.contact-details a[href^="tel:"]'),
  ).toHaveAttribute("href", "tel:09030232131");
  await expect(
    page.locator('.contact-details a[href^="https://wa.me/"]'),
  ).toHaveAttribute("href", /919030232131.*Hello%20Pink/);
  await expect(page.locator(".map-address a")).toHaveAttribute(
    "href",
    /^https:\/\/www.google.com\/maps\/search/,
  );
});
test("admin login, service CRUD/reordering, uploads, content publication, logout", async ({
  page,
}) => {
  const api = await backend(page);
  await login(page);
  await expect(
    page.getByRole("heading", { name: "Business", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Business name").fill("Pink Passion Studio");
  await page.getByRole("button", { name: "Save & publish" }).click();
  await expect(page.getByText("Changes published.")).toBeVisible();
  expect(api.getSettings().content.business.name).toBe("Pink Passion Studio");
  await page.getByRole("button", { name: "Services", exact: true }).click();
  await page.getByRole("button", { name: "Add service" }).click();
  await page.getByLabel("Title / image description").fill("Test Facial");
  await page
    .getByLabel("Description", { exact: true })
    .fill("A test description");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Test Facial", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Move Test Facial up" }).click();
  await page.getByRole("button", { name: "Edit Test Facial" }).click();
  await page.getByLabel("Title / image description").fill("Updated Facial");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Updated Facial", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Delete Updated Facial" }).click();
  await page.getByRole("button", { name: "Delete permanently" }).click();
  await expect(page.getByText("Updated Facial", { exact: true })).toHaveCount(
    0,
  );
  expect(
    api.getServices().some((s: any) => s.title === "Updated Facial"),
  ).toBeFalsy();
  await page.getByRole("button", { name: "Gallery", exact: true }).click();
  await page.getByRole("button", { name: "Add photo" }).click();
  await page
    .getByLabel("Title / image description")
    .fill("Approved bridal photo");
  await page
    .locator("input[type=file]")
    .setInputFiles("public/images/bridal.webp");
  await expect(
    page.getByRole("button", { name: "Save", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(
    page.getByText("Approved bridal photo", { exact: true }),
  ).toBeVisible();
  expect(api.getGallery()[0].image).toMatch(/^storage:gallery\//);
  const oldImage = api.getGallery()[0].image;
  await page
    .getByRole("button", { name: "Edit Approved bridal photo" })
    .click();
  await page
    .locator("input[type=file]").first()
    .setInputFiles("public/images/hero.webp");
  await expect(
    page.getByRole("button", { name: "Save", exact: true }),
  ).toBeEnabled();
  await page.getByLabel("Published on website").uncheck();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Bridal · Inactive")).toBeVisible();
  expect(api.getGallery()[0].image).not.toBe(oldImage);
  await page
    .getByRole("button", { name: "Delete Approved bridal photo" })
    .click();
  await page.getByRole("button", { name: "Delete permanently" }).click();
  await expect(
    page.getByText("No gallery yet.", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page.getByLabel("Email address")).toBeVisible();
});
test("unauthorized account cannot open admin dashboard", async ({ page }) => {
  await backend(page, false);
  await login(page);
  await expect(
    page.getByRole("heading", { name: "Admin access required" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Save & publish" }),
  ).toHaveCount(0);
});

test("map embed and appointment/query forms prepare correct WhatsApp messages", async ({
  page,
}) => {
  await backend(page);
  await page.addInitScript(() => {
    (window as any).openedWhatsApp = [];
    window.open = ((url?: string | URL) => {
      (window as any).openedWhatsApp.push(String(url));
      return null;
    }) as typeof window.open;
  });
  await page.goto("/contact#appointment");
  await expect(page.locator(".premium-map iframe")).toHaveCount(0);
  await page.getByRole("button", { name: "Load interactive map" }).click();
  await expect(page.locator(".premium-map iframe")).toHaveAttribute(
    "src",
    /^https:\/\/maps.google.com\/maps\?hl=en&q=CPHX%2BX2/,
  );
  await expect(page.locator(".premium-map iframe")).toHaveAttribute(
    "loading",
    "lazy",
  );
  await page.getByLabel(/Your name/).fill("Ananya Rao");
  await page.getByLabel(/Phone number/).fill("9876543210");
  await page.getByRole("checkbox", { name: "Facials", exact: true }).check();
  await page.getByRole("checkbox", { name: "Manicure", exact: true }).check();
  await page
    .getByLabel(/Anything we should know/)
    .fill("Sensitive skin & bridal preparation");
  await page.getByRole("button", { name: "Continue on WhatsApp" }).click();
  await expect(page.getByRole("status")).toContainText("Your message is ready");
  const appointment = await page.evaluate(
    () => (window as any).openedWhatsApp[0],
  );
  expect(appointment).toMatch(/^https:\/\/wa.me\/919030232131\?text=/);
  const text = new URL(appointment).searchParams.get("text")!;
  expect(text).toContain("Name: Ananya Rao");
  expect(text).toContain("Services: Facials, Manicure");
  expect(text).toContain("Sensitive skin & bridal preparation");
  expect(text).toContain("Please confirm availability.");
  await page
    .getByRole("button", { name: "Ask a question", exact: true })
    .click();
  await page
    .getByLabel(/Your question/)
    .fill("Can you help with occasion makeup?");
  await page.getByRole("button", { name: "Continue on WhatsApp" }).click();
  const query = await page.evaluate(() => (window as any).openedWhatsApp[1]);
  expect(new URL(query).searchParams.get("text")).toContain("I have a query.");
  expect(new URL(query).searchParams.get("text")).not.toContain("Services:");
  await page.setViewportSize({ width: 360, height: 800 });
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    )
    .toBeTruthy();
});
test("About shop photo persists in admin and remains editable", async ({
  page,
}) => {
  const api = await backend(page);
  await login(page);
  await page
    .getByLabel("Google Maps embed URL (optional; use the iframe src only)")
    .fill("https://www.google.com/maps/embed?pb=verified-owner-map");
  await page.getByRole("button", { name: "Save & publish" }).click();
  await expect(page.getByText("Changes published.")).toBeVisible();
  expect(api.getSettings().content.business.mapEmbedUrl).toBe(
    "https://www.google.com/maps/embed?pb=verified-owner-map",
  );
  await page.getByRole("button", { name: "About", exact: true }).click();
  await page
    .locator("input[type=file]").first()
    .setInputFiles("public/images/hero.webp");
  await expect(
    page.getByRole("button", { name: "Save & publish" }),
  ).toBeEnabled();
  await page
    .getByLabel("Shop photo 1 description (alt text)")
    .fill("Pink Passion reception and styling chairs");
  await page.getByRole("button", { name: "Save & publish" }).click();
  await expect(page.getByText("Changes published.")).toBeVisible();
  expect(api.getSettings().content.about.image).toMatch(
    /^storage:site-assets\//,
  );
  await page.goto("/about");
  await expect(
    page.getByRole("img", {
      name: "Pink Passion reception and styling chairs",
    }),
  ).toBeVisible();
});

test("focused homepage, dedicated pages, legal links and approved testimonials", async ({
  page,
}) => {
  await backend(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#about")).toHaveCount(0);
  await expect(page.locator("#contact")).toHaveCount(0);
  await expect(page.locator(".appointment-panel")).toHaveCount(0);
  await expect(page.locator(".testimonial")).toHaveCount(0);
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "About", exact: true })
    .click();
  await expect(page.locator("#about")).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "About", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Privacy Policy", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Privacy Policy", exact: true }),
  ).toBeVisible();
  await login(page);
  await page.getByRole("button", { name: "Reviews", exact: true }).click();
  await page.getByRole("button", { name: "Add approved testimonial" }).click();
  await page
    .getByLabel("1. Approved display name")
    .fill("Test customer — fixture only");
  await page
    .getByLabel("1. Exact customer quote")
    .fill("This is an automated test quote, never seeded into production.");
  await page
    .getByLabel("I have verified every quote", { exact: false })
    .check();
  await page.getByRole("button", { name: "Save & publish" }).click();
  await expect(page.getByText("Changes published.")).toBeVisible();
  await page.goto("/");
  await expect(page.locator(".testimonial")).toHaveCount(1);
  await expect(page.locator(".testimonial blockquote")).toHaveText(
    "This is an automated test quote, never seeded into production.",
  );
});

test("bespoke About and Bridal pages lead to a WhatsApp consultation", async ({
  page,
}) => {
  await backend(page);
  await page.addInitScript(() => {
    (window as any).openedWhatsApp = [];
    window.open = ((url?: string | URL) => {
      (window as any).openedWhatsApp.push(String(url));
      return null;
    }) as typeof window.open;
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/about");
  await expect(page.locator(".about-editorial")).toBeVisible();
  await expect(page.locator(".about-visit .premium-map")).toBeAttached();
  await expect(page.locator(".trust-strip,.cta-section")).toHaveCount(0);
  await page.screenshot({
    path: "test-results/about-current.png",
    fullPage: true,
  });
  await page.goto("/bridal");
  await expect(page.locator(".bridal-care-grid article")).toHaveCount(4);
  await expect(page.locator(".nav-shell")).toHaveClass(/glass-dark/);
  await page.screenshot({
    path: "test-results/bridal-current.png",
    fullPage: true,
  });
  await page.getByRole("link", { name: "Plan your bridal look" }).click();
  await expect(
    page.getByRole("button", { name: "Consultation", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("checkbox", { name: "Bridal Services", exact: true })).toBeChecked();
  await page.getByLabel(/Your name/).fill("Test consultation");
  await page.getByLabel(/Phone number/).fill("9876543210");
  await page
    .getByLabel(/Anything we should know/)
    .fill("Please discuss my bridal look.");
  await page.getByRole("button", { name: "Continue on WhatsApp" }).click();
  const link = await page.evaluate(() => (window as any).openedWhatsApp[0]);
  expect(link).toContain("https://wa.me/919030232131");
  expect(new URL(link).searchParams.get("text")).toContain(
    "I would like a beauty consultation.",
  );
  expect(new URL(link).searchParams.get("text")).toContain(
    "Services: Bridal Services",
  );
  await page.goto("/");
  await expect(page.locator(".reviews-section")).toHaveCount(0);
  await expect(page.locator("footer a[href='/admin']")).toHaveCount(0);
  await expect(page.locator(".agency-credit")).toHaveAttribute("href", "https://coderrorsolutions.in");
});
