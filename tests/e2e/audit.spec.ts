import { test, expect, type Page, type ConsoleMessage } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

interface Issue {
  page: string;
  category: string;
  severity: string;
  description: string;
}

const issues: Issue[] = [];
const screenshotDir = path.join(__dirname, "screenshots");

function addIssue(pg: string, category: string, severity: string, description: string) {
  const exists = issues.some(
    (i) => i.category === category && i.description === description && i.page === pg,
  );
  if (!exists) issues.push({ page: pg, category, severity, description });
}

const PUBLIC_PAGES = [
  "/",
  "/lawyers",
  "/about",
  "/blog",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

const DASHBOARD_PAGES = [
  "/dashboard",
  "/dashboard/profile",
  "/dashboard/appointments",
  "/dashboard/messages",
  "/dashboard/documents",
  "/dashboard/signatures",
  "/dashboard/reviews",
  "/dashboard/payments",
];

function setupConsoleListener(page: Page, pagePath: string) {
  const errors: string[] = [];

  page.on("console", (msg: ConsoleMessage) => {
    if (msg.type() === "error") {
      const text = msg.text();
      if (
        text.includes("favicon") ||
        text.includes("Download the React DevTools") ||
        text.includes("third-party cookie") ||
        text.includes("Encountered a script tag while rendering") ||
        text.includes("cannot be a child of") ||
        text.includes("cannot contain a nested")
      )
        return;
      errors.push(text);
    }
  });

  page.on("pageerror", (err) => {
    addIssue(pagePath, "console-error", "critical", `Uncaught JS error: ${err.message.slice(0, 200)}`);
  });

  return errors;
}

function setupNetworkListener(page: Page) {
  const failed: string[] = [];
  page.on("response", (response) => {
    const status = response.status();
    const url = response.url();
    if (status >= 400 && !url.includes("favicon") && !url.includes("_next/static")) {
      if (status === 401 || status === 403) return;
      failed.push(`${status} ${url.slice(0, 150)}`);
    }
  });
  return failed;
}

async function takeScreenshots(page: Page, pagePath: string) {
  const slug = pagePath === "/" ? "homepage" : pagePath.replace(/\//g, "-").replace(/^-/, "");

  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(screenshotDir, `${slug}-desktop.png`),
    fullPage: true,
  });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(screenshotDir, `${slug}-mobile.png`),
    fullPage: true,
  });

  await page.setViewportSize({ width: 1280, height: 720 });
}

async function checkAccessibility(page: Page, pagePath: string) {
  const imgsMissingAlt = await page.$$eval("img:not([alt])", (imgs) =>
    imgs.map((img) => (img as HTMLImageElement).src?.slice(0, 100) || "unknown"),
  );
  for (const src of imgsMissingAlt) {
    addIssue(pagePath, "accessibility", "medium", `Image missing alt attribute: ${src}`);
  }

  const inputsMissingLabel = await page.$$eval(
    "input:not([type='hidden']):not([type='submit']):not([aria-label]):not([aria-labelledby]):not([aria-hidden='true'])",
    (inputs) =>
      inputs
        .filter((input) => {
          const id = input.id;
          if (id && id.includes("hidden-input")) return false;
          const style = window.getComputedStyle(input);
          if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
          if (input.tabIndex === -1 && input.offsetWidth === 0) return false;
          if (!id) return true;
          return !document.querySelector(`label[for='${id}']`);
        })
        .map((input) => {
          const el = input as HTMLInputElement;
          return "type=" + (el.type || "text") + " id=" + (el.id || "(no-id)") + " name=" + (el.name || "(no-name)");
        }),
  );
  for (const input of inputsMissingLabel) {
    addIssue(pagePath, "accessibility", "medium", `Input without associated label: ${input}`);
  }

  const buttonsNoText = await page.$$eval("button", (buttons) =>
    buttons
      .filter((btn) => {
        const text = btn.textContent?.trim();
        const ariaLabel = btn.getAttribute("aria-label");
        const title = btn.getAttribute("title");
        const hasIcon = btn.querySelector("svg");
        return !text && !ariaLabel && !title && !hasIcon;
      })
      .map((btn) => btn.outerHTML.slice(0, 120)),
  );
  for (const btn of buttonsNoText) {
    addIssue(pagePath, "accessibility", "medium", `Button without accessible name: ${btn}`);
  }

  const hasLandmark = await page.$$eval("main, [role='main']", (els) => els.length > 0);
  if (!hasLandmark) {
    addIssue(pagePath, "accessibility", "low", "Page has no <main> landmark element");
  }

  const hasH1 = await page.$$eval("h1", (els) => els.length);
  if (hasH1 === 0) {
    addIssue(pagePath, "accessibility", "low", "Page has no <h1> heading");
  }
  if (hasH1 > 1) {
    addIssue(pagePath, "accessibility", "low", `Page has ${hasH1} <h1> headings (should be exactly 1)`);
  }
}

async function checkResponsive(page: Page, pagePath: string) {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(500);

  const hasHorizontalOverflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth + 2;
  });
  if (hasHorizontalOverflow) {
    addIssue(pagePath, "responsive", "medium", "Horizontal overflow/scroll detected on mobile (375px)");
  }

  const overflowing = await page.evaluate(() => {
    const results: string[] = [];
    const els = document.querySelectorAll("*");
    for (const el of els) {
      const rect = el.getBoundingClientRect();
      if (rect.right > window.innerWidth + 5 && rect.width > 10) {
        const tag = el.tagName.toLowerCase();
        const cls = (el.className?.toString() || "").split(" ").slice(0, 3).join(" ");
        if (!results.some((r) => r.includes(tag))) {
          results.push(`<${tag} class="${cls}"> overflows by ${Math.round(rect.right - window.innerWidth)}px`);
        }
      }
    }
    return results.slice(0, 3);
  });
  for (const el of overflowing) {
    addIssue(pagePath, "responsive", "low", `Element overflows mobile viewport: ${el}`);
  }

  await page.setViewportSize({ width: 1280, height: 720 });
}

async function checkBrokenImages(page: Page, pagePath: string) {
  const broken = await page.$$eval("img", (imgs) =>
    imgs
      .filter((img) => {
        const el = img as HTMLImageElement;
        return el.complete && el.naturalWidth === 0 && el.src && !el.src.includes("data:");
      })
      .map((img) => (img as HTMLImageElement).src.slice(0, 150)),
  );
  for (const src of broken) {
    addIssue(pagePath, "missing-image", "medium", `Broken image: ${src}`);
  }
}

async function checkI18n(page: Page, pagePath: string) {
  const rawKeys = await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const keys: string[] = [];
    while (walker.nextNode()) {
      const text = walker.currentNode.textContent?.trim() || "";
      if (
        /^[a-z][a-zA-Z]*\.[a-z][a-zA-Z]*(\.[a-z][a-zA-Z]*)*$/.test(text) &&
        text.includes(".") &&
        text.length > 3 &&
        text.length < 60
      ) {
        if (!["next.js", "socket.io", "e.g", "i.e"].some((f) => text.toLowerCase() === f)) {
          keys.push(text);
        }
      }
    }
    return [...new Set(keys)];
  });
  for (const key of rawKeys) {
    addIssue(pagePath, "i18n", "medium", `Untranslated i18n key visible in UI: "${key}"`);
  }
}

async function checkLinks(page: Page, pagePath: string) {
  const links = await page.$$eval("a[href]", (anchors) =>
    anchors
      .map((a) => (a as HTMLAnchorElement).getAttribute("href") || "")
      .filter(
        (href) =>
          href.startsWith("/") &&
          !href.includes("#") &&
          !href.startsWith("/api") &&
          !href.startsWith("/_next"),
      ),
  );
  const unique = [...new Set(links)].slice(0, 25);
  for (const href of unique) {
    try {
      const resp = await page.request.get(`http://localhost:3001${href}`);
      if (resp.status() === 404) {
        addIssue(pagePath, "broken-link", "high", `Broken link (404): ${href}`);
      }
    } catch {
      // skip
    }
  }
}

async function checkUxIssues(page: Page, pagePath: string) {
  // Check for text truncation with ellipsis that hides important content
  const truncated = await page.evaluate(() => {
    const results: string[] = [];
    const els = document.querySelectorAll("*");
    for (const el of els) {
      const style = window.getComputedStyle(el);
      if (style.overflow === "hidden" && style.textOverflow === "ellipsis") {
        if (el.scrollWidth > el.clientWidth + 5) {
          const tag = el.tagName.toLowerCase();
          const text = el.textContent?.trim().slice(0, 40) || "";
          results.push(`<${tag}> truncating: "${text}..."`);
        }
      }
    }
    return results.slice(0, 5);
  });
  for (const t of truncated) {
    addIssue(pagePath, "ux-bug", "low", `Text truncated with ellipsis: ${t}`);
  }

  // Check for overlapping/stacking elements (z-index issues)
  const overlapping = await page.evaluate(() => {
    const fixedEls = document.querySelectorAll("[style*='position: fixed'], [style*='position: sticky']");
    const issues: string[] = [];
    for (const el of fixedEls) {
      const rect = el.getBoundingClientRect();
      if (rect.height > window.innerHeight * 0.5) {
        issues.push(`Fixed/sticky element covers >50% of viewport`);
      }
    }
    return issues;
  });
  for (const o of overlapping) {
    addIssue(pagePath, "ui-bug", "medium", o);
  }

  // Check for empty content areas (no data, no empty state)
  const emptyContainers = await page.evaluate(() => {
    const containers = document.querySelectorAll(
      "[data-slot='card-content'], [data-slot='tabs-content'], .space-y-3, .space-y-4",
    );
    const results: string[] = [];
    for (const c of containers) {
      if (c.children.length === 0 && !c.textContent?.trim()) {
        const tag = c.tagName.toLowerCase();
        const cls = (c.className?.toString() || "").split(" ").slice(0, 2).join(" ");
        results.push(`Empty container: <${tag} class="${cls}">`);
      }
    }
    return results.slice(0, 3);
  });
  for (const e of emptyContainers) {
    addIssue(pagePath, "ux-bug", "low", e);
  }

  // Check for buttons/links without visual feedback (no cursor pointer)
  const noCursor = await page.evaluate(() => {
    const clickables = document.querySelectorAll("a, button, [role='button'], [onclick]");
    let count = 0;
    for (const el of clickables) {
      const style = window.getComputedStyle(el);
      if (style.cursor === "default" && el.tagName !== "BUTTON") {
        count++;
      }
    }
    return count;
  });
  if (noCursor > 3) {
    addIssue(pagePath, "ux-bug", "low", `${noCursor} clickable elements lack cursor:pointer`);
  }

  // Check color contrast of text elements (basic check)
  const lowContrast = await page.evaluate(() => {
    function luminance(r: number, g: number, b: number) {
      const [rs, gs, bs] = [r, g, b].map((c) => {
        c /= 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
    }

    function parseColor(color: string): [number, number, number] | null {
      const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (match) return [parseInt(match[1]), parseInt(match[2]), parseInt(match[3])];
      return null;
    }

    const results: string[] = [];
    const textEls = document.querySelectorAll("p, span, a, h1, h2, h3, h4, h5, h6, label, button");
    for (const el of textEls) {
      const style = window.getComputedStyle(el);
      const fg = parseColor(style.color);
      const bg = parseColor(style.backgroundColor);
      if (fg && bg && bg[0] + bg[1] + bg[2] > 0) {
        const fgLum = luminance(...fg);
        const bgLum = luminance(...bg);
        const ratio = (Math.max(fgLum, bgLum) + 0.05) / (Math.min(fgLum, bgLum) + 0.05);
        if (ratio < 3 && el.textContent?.trim()) {
          results.push(
            `Low contrast (${ratio.toFixed(1)}:1) on "${el.textContent.trim().slice(0, 30)}"`,
          );
        }
      }
    }
    return results.slice(0, 3);
  });
  for (const lc of lowContrast) {
    addIssue(pagePath, "accessibility", "medium", lc);
  }

  // Check for missing focus styles
  const focusableCount = await page.evaluate(() => {
    const els = document.querySelectorAll("a, button, input, select, textarea, [tabindex]");
    let missingFocus = 0;
    for (const el of els) {
      const style = window.getComputedStyle(el);
      const focusStyle = window.getComputedStyle(el, ":focus-visible");
      if (style.outlineStyle === "none" && focusStyle.outlineStyle === "none") {
        missingFocus++;
      }
    }
    return missingFocus;
  });
  if (focusableCount > 10) {
    addIssue(
      pagePath,
      "accessibility",
      "low",
      `${focusableCount} focusable elements have outline:none (keyboard navigation may be impaired)`,
    );
  }
}

async function auditPage(page: Page, pagePath: string) {
  const consoleErrors = setupConsoleListener(page, pagePath);
  const networkErrors = setupNetworkListener(page);

  try {
    const response = await page.goto(pagePath, { waitUntil: "networkidle", timeout: 20000 });
    if (!response) {
      addIssue(pagePath, "network-error", "critical", "No response from page");
      return;
    }
    if (response.status() >= 400) {
      addIssue(pagePath, "network-error", "critical", `Page returned HTTP ${response.status()}`);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    addIssue(pagePath, "network-error", "high", `Navigation error: ${msg.slice(0, 150)}`);
    return;
  }

  await page.waitForTimeout(1500);

  // Collect console errors
  for (const err of consoleErrors) {
    if (err.includes("CORS")) {
      addIssue(pagePath, "console-error", "high", `CORS error: ${err.slice(0, 200)}`);
    } else if (err.includes("Hydration")) {
      addIssue(pagePath, "console-error", "critical", `Hydration mismatch: ${err.slice(0, 200)}`);
    } else if (err.includes("Base UI")) {
      addIssue(pagePath, "console-error", "medium", `Base UI warning: ${err.slice(0, 200)}`);
    } else if (err.includes("ERR_FAILED") || err.includes("net::")) {
      // Skip generic net failures (already covered by network listener)
    } else {
      addIssue(pagePath, "console-error", "high", err.slice(0, 250));
    }
  }

  // Collect unique network errors
  const uniqueNetErrors = [...new Set(networkErrors)];
  for (const err of uniqueNetErrors) {
    addIssue(pagePath, "network-error", "high", `Failed request: ${err}`);
  }

  // Run all checks
  await takeScreenshots(page, pagePath);
  await checkBrokenImages(page, pagePath);
  await checkAccessibility(page, pagePath);
  await checkI18n(page, pagePath);
  await checkResponsive(page, pagePath);
  await checkUxIssues(page, pagePath);
}

// ---------- TEST SUITE ----------

test.beforeAll(async () => {
  if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });
});

test.describe("Public pages audit", () => {
  for (const pagePath of PUBLIC_PAGES) {
    test(`audit ${pagePath}`, async ({ page }) => {
      await auditPage(page, pagePath);
    });
  }

  test("check links on homepage", async ({ page }) => {
    setupConsoleListener(page, "/");
    await page.goto("/", { waitUntil: "networkidle", timeout: 15000 });
    await page.waitForTimeout(1000);
    await checkLinks(page, "/");
  });

  test("login form — empty submit shows validation", async ({ page }) => {
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();
    await page.waitForTimeout(800);
    const errors = await page.$$(".text-destructive");
    if (errors.length === 0) {
      addIssue("/login", "form-validation", "medium", "Login form empty submit shows no validation errors");
    }
  });

  test("register form — empty submit shows validation", async ({ page }) => {
    await page.goto("/register", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();
    await page.waitForTimeout(800);
    const errors = await page.$$(".text-destructive");
    if (errors.length === 0) {
      addIssue("/register", "form-validation", "medium", "Register form empty submit shows no validation errors");
    }
  });

  test("forgot-password form — empty submit shows validation", async ({ page }) => {
    await page.goto("/forgot-password", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();
    await page.waitForTimeout(800);
    const errors = await page.$$(".text-destructive");
    if (errors.length === 0) {
      addIssue("/forgot-password", "form-validation", "medium", "Forgot-password form empty submit shows no validation errors");
    }
  });
});

test.describe("Dashboard pages audit (authenticated)", () => {
  const testEmail = `audit-${Date.now()}@test.com`;
  const testPassword = "TestPass123!";

  test.beforeAll(async ({ browser }) => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    try {
      await page.request.post("http://localhost:3000/api/v1/auth/register", {
        data: { email: testEmail, name: "Audit User", password: testPassword, role: "CLIENT" },
      });
    } catch {
      // May already exist
    }
    await ctx.close();
  });

  async function loginViaUI(page: Page) {
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.fill('input[id="email"]', testEmail);
    await page.fill('input[id="password"]', testPassword);
    await page.click('button[type="submit"]');
    await page.waitForURL("**/dashboard**", { timeout: 10000 });
    await page.waitForTimeout(1000);
  }

  for (const pagePath of DASHBOARD_PAGES) {
    test(`audit ${pagePath}`, async ({ page }) => {
      await loginViaUI(page);
      await auditPage(page, pagePath);
    });
  }
});

test.afterAll(async () => {
  // Deduplicate issues with same description across pages
  const seen = new Map<string, Issue & { pages: Set<string> }>();
  for (const i of issues) {
    const key = `${i.category}|${i.severity}|${i.description}`;
    if (seen.has(key)) {
      seen.get(key)!.pages.add(i.page);
    } else {
      seen.set(key, { ...i, pages: new Set([i.page]) });
    }
  }

  const csvHeader = "page,category,severity,description";
  const rows: string[] = [];
  for (const [, entry] of seen) {
    const pages = [...entry.pages].join(" | ");
    rows.push(
      `${escapeCsv(pages)},${escapeCsv(entry.category)},${escapeCsv(entry.severity)},${escapeCsv(entry.description)}`,
    );
  }

  const csv = [csvHeader, ...rows].join("\n");
  fs.writeFileSync(path.join(__dirname, "audit-results.csv"), csv, "utf-8");

  console.log(`\n=== AUDIT COMPLETE ===`);
  console.log(`Unique issues: ${seen.size}`);
  console.log(`Screenshots saved to: tests/e2e/screenshots/`);
  console.log(`CSV saved to: tests/e2e/audit-results.csv`);
});

function escapeCsv(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
