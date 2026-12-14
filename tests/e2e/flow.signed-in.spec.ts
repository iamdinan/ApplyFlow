import { expect, test } from "@playwright/test";
import dayjs from "dayjs";

test("create, move on the board, see the timeline, mark the next action done", async ({
  page,
}) => {
  const company = `E2E Company ${Date.now()}`;
  const note = "Send a follow-up email";

  await test.step("create an application with a next action", async () => {
    await page.goto("/applications/new");
    await page.getByRole("textbox", { name: "Company" }).fill(company);
    await page.getByRole("textbox", { name: "Role" }).fill("Software Engineer Intern");
    await page
      .getByRole("textbox", { name: "Next action date" })
      .fill(dayjs().format("D MMM YYYY"));
    await page.getByRole("textbox", { name: "Next action", exact: true }).fill(note);
    await page.getByRole("button", { name: "Add application" }).click();
    await expect(page).toHaveURL(/\/board$/);
  });

  const wishlist = page.getByRole("region", { name: /^Wishlist,/ });
  const applied = page.getByRole("region", { name: /^Applied,/ });
  const card = (column: typeof applied) => column.getByRole("link", { name: company });

  await test.step("drag the card from Wishlist to Applied", async () => {
    await page.getByRole("radiogroup", { name: "View" }).getByText("Board").click();
    await card(wishlist).hover();
    const from = await card(wishlist).boundingBox();
    const to = await applied.boundingBox();
    if (!from || !to) throw new Error("Card or column is not on screen");

    await page.mouse.down();
    await page.mouse.move(to.x + to.width / 2, from.y + from.height / 2, { steps: 10 });
    await page.mouse.up();

    await expect(card(applied)).toBeVisible();
    await expect(card(applied)).not.toHaveAttribute("aria-busy"); // saved
    await page.reload();
    await expect(card(applied)).toBeVisible();
    await expect(card(wishlist)).toBeHidden();
  });

  await test.step("the timeline shows both events", async () => {
    await card(applied).click();
    await expect(page).toHaveURL(/\/applications\/[0-9a-f-]+$/);
    await expect(page.getByText("Added as Wishlist")).toBeVisible();
    await expect(page.getByText("Wishlist → Applied")).toBeVisible();
  });

  await test.step("mark the next action done", async () => {
    await expect(page.getByText(note, { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Mark done" }).click();
    await expect(page.getByText("Nothing planned.")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Nothing planned.")).toBeVisible();
    await expect(page.getByText(note, { exact: true })).toBeHidden();
  });
});
