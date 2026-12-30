import { test, expect, type Page } from "@playwright/test";
const warnings: string[] = [];
test.beforeEach(({ page }) => {
  warnings.length = 0;
  page.on("console", (m) => {
    if (["warning", "error"].includes(m.type())) warnings.push(m.text());
  });
  page.on("pageerror", (e) => warnings.push(e.message));
});
test.afterEach(() => expect(warnings).toEqual([]));
const shot = (page: Page, name: string) =>
  page.screenshot({ path: "docs/evidence/" + name + ".png", fullPage: true });
async function width(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
async function details(page: Page) {
  await page.goto("/teacher/exams/new");
  await page.getByLabel("Exam title").fill("Search Techniques");
  await page.getByLabel("Subject", { exact: true }).selectOption("ds");
  await page.getByLabel("Class", { exact: true }).selectOption("a");
  await page.getByLabel("Duration (minutes)").fill("45");
}
test("navigation, history, responsive layout", async ({ page: p }) => {
  await p.goto("/");
  await expect(p.getByText("Teacher dashboard")).toBeVisible();
  await p.evaluate(() => document.fonts.ready);
  await shot(p, "teacher-dashboard");
  await width(p);
  await p.getByLabel("Dev role").focus();
  await p.keyboard.press("Shift+Tab");
  await expect(p.locator("#toggle")).toBeFocused();
  await p.keyboard.press("Enter");
  await expect(p.locator(".shell")).toHaveClass(/compact/);
  await p.keyboard.press("Enter");
  for (const name of ["Exams", "Question Bank", "Results"]) {
    await p.getByRole("link", { name, exact: true }).click();
    await expect(p.locator("h1")).toHaveText(name);
  }
  await p.goBack();
  await expect(p.locator("h1")).toHaveText("Question Bank");
  await p.goForward();
  await expect(p.locator("table")).toBeVisible();
  await p.goto("/admin/users");
  await expect(p.locator("h1")).toHaveText("Teacher dashboard");
  await p.getByLabel("Dev role").selectOption("admin");
  await expect(p.locator("h1")).toHaveText("Admin dashboard");
  await shot(p, "admin-navigation");
  for (const name of ["Users", "Classes", "Subjects"]) {
    await p.locator("nav").getByText(name).click();
    await expect(p.locator("h1")).toHaveText(name);
  }
  await p.reload();
  await expect(p.locator("h1")).toHaveText("Subjects");
  await p.goto("/teacher/exams/new");
  await expect(p.locator("h1")).toHaveText("Admin dashboard");
  await p.getByLabel("Dev role").selectOption("teacher");
  await expect(p.locator("h1")).toHaveText("Teacher dashboard");
  for (const w of [768, 375]) {
    await p.setViewportSize({ width: w, height: 850 });
    await width(p);
    await shot(p, "teacher-" + w);
    await p.locator("#toggle").click();
    await expect(p.locator("nav")).toBeVisible();
    await p.keyboard.press("Escape");
    await expect(p.locator("nav")).toBeHidden();
  }
});
test("required fields and duration", async ({ page: p }) => {
  await p.goto("/teacher/exams/new");
  const save = p.getByText("Save draft");
  await p.locator("#title").fill("   ");
  await save.click();
  await expect(p.locator("#title")).toBeFocused();
  await expect(p.getByRole("alert")).toHaveCount(4);
  await details(p);
  for (const input of ["", "0", "-5", "2.5", "abc"]) {
    await p.locator("#durationMinutes").fill(input);
    await save.click();
    await expect(p.locator("#durationMinutes")).toBeFocused();
    await expect(p.locator("#durationMinutes")).toHaveAccessibleDescription(
      "Enter a whole number of minutes greater than zero.",
    );
  }
  await p.setViewportSize({ width: 375, height: 850 });
  await width(p);
  await shot(p, "invalid-duration");
  await p.locator("#durationMinutes").fill("45");
  await save.click();
  await expect(p.getByText("Draft saved locally")).toBeVisible();
  await p.reload();
  await expect(p.locator("#durationMinutes")).toHaveValue("45");
  await expect(p.getByText("No questions selected.")).toBeVisible();
  await p.locator("#title").fill("Updated draft");
  await save.click();
  await expect(p.getByText("Draft saved locally")).toBeVisible();
  await p.reload();
  await expect(p.locator("#title")).toHaveValue("Updated draft");
});
test("marks, review, cancellation and publication", async ({ page: p }) => {
  await details(p);
  const review = p.getByRole("button", { name: "Review exam" });
  await review.click();
  await expect(p.locator("#bank-error")).toBeVisible();
  await expect(p.locator("#startsAt")).toBeFocused();
  await p.getByText("Add Q1").click();
  await expect(p.getByText("Add Q1")).toHaveCount(0);
  await p.getByText("Add Q2").click();
  await expect(p.getByText("Total marks: 15")).toBeVisible();
  await p.getByText("Remove Q1").click();
  await expect(p.getByText("Total marks: 10")).toBeVisible();
  await p.getByText("Add Q1").click();
  await p.locator("#startsAt").fill("2020-01-01T10:00");
  await review.click();
  await expect(p.locator("#startsAt-error")).toBeVisible();
  await p.locator("#startsAt").fill("2035-01-14T10:00");
  await p.locator("#q1").fill("0");
  await review.click();
  await expect(p.locator("#q1")).toBeFocused();
  await p.locator("#q1").fill("5");
  await p.getByText("Save draft").click();
  await expect(p.getByText("Draft saved locally")).toBeVisible();
  await review.click();
  await expect(p.getByText("Publish demo")).toBeVisible();
  await shot(p, "review");
  await p.getByText("Publish demo").click();
  await p.getByRole("button", { name: "Cancel", exact: true }).click();
  await p.getByText("Cancel review").click();
  await expect(p.locator("#q1")).toHaveValue("5");
  await review.click();
  await p.getByText("Publish demo").click();
  await p.getByText("Confirm publication").click();
  await expect(p.locator("h1")).toHaveText("Scheduled exam");
});
test("server errors and retry", async ({ page: p }) => {
  await details(p);
  const mode = p.getByLabel(/next save/);
  await mode.selectOption("field");
  await p.getByText("Save draft").click();
  await expect(p.locator("#durationMinutes-error")).toBeVisible();
  await mode.selectOption("network");
  await p.getByText("Save draft").click();
  await expect(p.getByText("Retry")).toBeVisible();
  await expect(p.locator("#title")).toHaveValue("Search Techniques");
  await p.getByText("Retry").click();
  await expect(p.getByText("Save draft")).toBeDisabled();
  await expect(p.getByText("Draft saved locally")).toBeVisible();
  await p.reload();
  await expect(p.locator("#title")).toHaveValue("Search Techniques");
  await p.getByText("All exams").click();
  await expect(p.getByText("Search Techniques")).toHaveCount(1);
});
