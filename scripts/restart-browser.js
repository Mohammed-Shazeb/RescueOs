async page => {
  await page.reload();
  await page.waitForFunction(() => document.querySelector("#guide-title")?.textContent === "No backup can arrive in time");
  const status = await page.locator(".priority-banner > p").textContent();
  const impact = await page.locator(".impact-totals dd").allTextContents();
  if (status !== "Needs attention" || impact.join(",") !== "0,0,0") throw new Error("Restart lost the saved outcome.");
  if (!(await page.locator(".event-history").textContent()).includes("Canceled with 25 minutes left")) throw new Error("Restart lost event history.");
  return { restartPersistence: "pass", status, impact };
}
