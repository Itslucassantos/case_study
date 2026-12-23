import { expect, test } from "@playwright/test";
import { ADMIN } from "./admin";

test("lists the projects and opens a case study", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Case Studies", level: 2 })).toBeVisible();

  await page
    .locator("#work")
    .getByRole("link", { name: "Product Hunt Clone", exact: true })
    .click();
  await expect(page).toHaveURL(/\/projects\/product-hunt-clone$/);
  await expect(page.getByRole("heading", { name: "Product Hunt Clone", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Challenges", level: 3 })).toBeVisible();
});

test("every repository opens on GitHub in a new tab", async ({ page }) => {
  await page.goto("/projects/product-hunt-clone");
  const buttons = page.getByRole("link", { name: /on GitHub/ });
  await expect(buttons).toHaveCount(2);
  for (const button of await buttons.all()) {
    await expect(button).toHaveAttribute("href", /^https:\/\/github\.com\/Itslucassantos\//);
    await expect(button).toHaveAttribute("target", "_blank");
    await expect(button).toHaveAttribute("rel", /noopener/);
  }
});

test("switches to Portuguese and keeps the page", async ({ page }) => {
  await page.goto("/projects/product-hunt-clone");
  await page
    .getByRole("navigation", { name: "Language" })
    .getByRole("link", { name: "pt" })
    .click();
  await expect(page).toHaveURL(/\/pt\/projects\/product-hunt-clone$/);
  await expect(
    page.getByRole("heading", { name: "Clone do Product Hunt", level: 1 }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt");
});

test("the video loads only after a click", async ({ page }) => {
  await page.goto("/projects/product-hunt-clone");
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.getByRole("button", { name: "Play the demo video" }).click();
  await expect(page.locator("iframe")).toHaveAttribute(
    "src",
    /drive\.google\.com\/file\/d\/.+\/preview/,
  );
});

test("the admin area needs a login", async ({ page }) => {
  await page.goto("/admin/projects");
  await expect(page).toHaveURL(/\/login$/);
});

test("the owner logs in and creates a project", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Password").fill(ADMIN.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin\/projects$/);

  await page.getByRole("link", { name: "New project" }).click();
  await page.getByLabel("Title (en)").fill("E2E Project");
  await page.getByLabel("Description (en)").fill("Created by the end-to-end test.");
  for (const [n, text] of [
    [1, "One"],
    [2, "Two"],
    [3, "Three"],
  ] as const) {
    await page.getByLabel(`Feature ${n} (en)`).fill(text);
  }
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Project created", { exact: true })).toBeVisible();

  await page.goto("/admin/projects");
  await expect(page.getByRole("link", { name: "E2E Project" })).toBeVisible();
});
