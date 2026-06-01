import { test } from "@playwright/test";
test("debug hydration on homepage", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push("PAGEERROR: " + err.message));
  await page.goto("/", { waitUntil: "networkidle" });
  await page.waitForTimeout(3000);
  for (const e of errors) {
    if (e.includes("Hydration") || e.includes("hydration") || e.includes("mismatch") || e.includes("didn't match")) {
      console.log("---HYDRATION ERROR---");
      console.log(e.slice(0, 1000));
    }
  }
  console.log("Total errors:", errors.length);
});
