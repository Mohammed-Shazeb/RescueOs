async page => {
  const reports = [];
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  const base = page.url().startsWith("http") ? new URL(page.url()).origin : "http://127.0.0.1:3000";
  async function title(text) {
    await page.waitForFunction(expected => document.querySelector("#guide-title")?.textContent === expected, text);
  }
  async function status(text) {
    await page.waitForFunction(expected => document.querySelector(".priority-banner > p")?.textContent === expected, text);
  }
  async function click(name) {
    await page.getByRole("button", { name, exact: true }).click();
    await page.waitForFunction(() => document.querySelector(".save-message")?.textContent !== "Saving…");
    const error = page.locator(".feedback.error");
    if (await error.count()) throw new Error(await error.textContent());
  }
  async function impact(meals, deliveries, recoveries) {
    const values = await page.locator(".impact-totals dd").allTextContents();
    if (values.join(",") !== [meals, deliveries, recoveries].join(",")) throw new Error("Incorrect impact " + values);
  }
  async function capture(name) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({ path: "judge-" + name + ".png", fullPage: true, animations: "disabled" });
    if (!(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))) throw new Error("Overflow " + name);
  }
  async function throughCancellation() {
    await title("List 40 surplus meals");
    await click("Show next action");
    await page.waitForFunction(() => document.activeElement?.id === "create-title");
    await click("Create food listing");
    await title("Assign the first volunteer");
    await impact(0, 0, 0);
    await click("Assign volunteer");
    await title("Volunteer accepts");
    await click("Accept pickup");
    await title("A volunteer cancels");
    if (!(await page.getByLabel("Cancellation reason").inputValue())) throw new Error("Missing sample reason");
    await click("Cancel pickup");
  }

  for (const width of [1440, 375]) {
    await page.context().clearCookies();
    await page.setViewportSize({ width, height: width === 375 ? 812 : 1000 });
    await page.goto(base);
    await page.getByRole("link", { name: "Try the demo", exact: true }).click();
    await throughCancellation();
    await title("Offer an eligible backup");
    await status("At risk");
    if (!(await page.locator(".event-history").textContent()).includes("Canceled with 25 minutes left")) throw new Error("Cancellation time mismatch");
    await capture("at-risk-" + width);
    await click("Suggest replacement");
    await title("Backup accepts");
    await status("At risk");
    await impact(0, 0, 0);
    await click("Accept pickup");
    await title("Confirm pickup");
    await status("Back on track");
    await click("Confirm pickup");
    await title("Confirm delivery");
    await impact(0, 0, 0);
    await click("Confirm delivery");
    await title("Delivery confirmed");
    await status("Delivered");
    await impact(40, 1, 1);
    await capture("delivered-" + width);
    await page.reload();
    await title("Delivery confirmed");
    await impact(40, 1, 1);

    const browser = page.context().browser();
    const secondContext = await browser.newContext();
    const second = await secondContext.newPage();
    await second.goto(base + "/demo?tour=recovery");
    await second.getByRole("heading", { name: "List 40 surplus meals", exact: true }).waitFor();
    await second.getByRole("button", { name: "Replay no-backup story" }).click();
    await second.waitForFunction(() => document.querySelector(".save-message")?.textContent !== "Saving…");
    await secondContext.close();
    await page.reload();
    await title("Delivery confirmed");
    await impact(40, 1, 1);

    await click("Replay no-backup story");
    await throughCancellation();
    await title("No backup can arrive in time");
    await status("Needs attention");
    await impact(0, 0, 0);
    await capture("no-backup-" + width);
    await click("Resolve pickup window");
    await page.getByLabel("The donor agreed to this extension.").check();
    await click("Save agreed deadline");
    await title("Offer an eligible backup");
    await status("At risk");
    await page.getByRole("radio", { name: /Priya Shah/ }).check();
    await click("Suggest replacement");
    await click("Accept pickup");
    await status("Back on track");
    await page.emulateMedia({ reducedMotion: "reduce" });
    if (await page.locator(".priority-banner").evaluate(el => getComputedStyle(el).animationName) !== "none") throw new Error("Reduced motion ignored");
    await page.emulateMedia({ reducedMotion: "no-preference" });

    await click("Replay no-backup story");
    await throughCancellation();
    await title("No backup can arrive in time");
    await status("Needs attention");
    await page.reload();
    await title("No backup can arrive in time");
    await impact(0, 0, 0);
    reports.push({ width, recovery: "pass", noBackup: "pass", donorExtension: "pass", replay: "pass", reload: "pass", sessionIsolation: "pass", verifiedImpact: "pass", keyboardFocus: "pass", reducedMotion: "pass" });
  }
  if (errors.length) throw new Error(errors.join("\n"));
  return reports;
}

