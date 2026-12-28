import { test, expect, type Page } from "@playwright/test";

async function setRole(page: Page, role: "admin" | "moderator") {
  await page.getByLabel("Acting role").selectOption(role);
  await expect(page.getByTestId("current-role")).toHaveText(role);
}

async function requestRefund(page: Page, amount: string, reason: string) {
  await page.getByLabel("Refund amount").fill(amount);
  await page.getByLabel("Reason").fill(reason);
  await page.getByRole("button", { name: "Request refund" }).click();
}

test("AC1 (FR2): filtering to pending and searching a chef name narrows the list", async ({ page }) => {
  await page.goto("/");
  const rows = page.getByTestId("booking-row");
  await expect(rows).toHaveCount(8);

  await page.getByLabel("Status").selectOption("pending");
  await expect(page).toHaveURL(/status=pending/);
  await expect(rows).toHaveCount(2);
  for (const s of await page.getByTestId("booking-status").allTextContents()) {
    expect(s.trim()).toBe("pending");
  }

  await page.getByLabel("Search customer or chef").fill("Marco");
  await expect(page).toHaveURL(/q=Marco/);
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("Marco Bellini");
  await expect(rows.first()).toContainText("B-1001");

  // Edge: no match shows an empty state rather than a blank table
  await page.getByLabel("Search customer or chef").fill("Nobody Here");
  await expect(rows).toHaveCount(0);
  await expect(page.getByText("No bookings match")).toBeVisible();
});

test("AC2 (FR4): refund above the booking total is rejected inline; a valid one succeeds", async ({ page }) => {
  await page.goto("/bookings/B-1001");
  await expect(page.getByRole("heading", { name: /B-1001/ })).toBeVisible();
  await expect(page.getByTestId("booking-total")).toHaveText("$120.00");

  await requestRefund(page, "500", "late arrival");
  await expect(page.getByTestId("refund-panel").getByRole("alert")).toContainText("cannot exceed the booking total of $120.00");
  await expect(page.getByTestId("refund-status")).toHaveCount(0);

  await requestRefund(page, "40", "late arrival");
  await expect(page.getByTestId("refund-status")).toHaveText("requested");
  await expect(page.getByTestId("refund-panel")).toContainText("$40.00");
  await expect(page.getByTestId("history")).toContainText("Refund of $40.00 requested");
  await expect(page.getByTestId("history")).toContainText("late arrival");
});

test("AC2 edge (FR4): a cancelled booking is not refundable", async ({ page }) => {
  await page.goto("/bookings/B-1005");
  await expect(page.getByTestId("booking-status")).toHaveText("cancelled");
  await expect(page.getByText("This booking is not refundable")).toBeVisible();
  await expect(page.getByRole("button", { name: "Request refund" })).toHaveCount(0);
});

test("AC3 (FR5): moderator is blocked from approving a refund; admin can approve", async ({ page }) => {
  await page.goto("/bookings/B-1001");
  await requestRefund(page, "40", "late arrival");
  await expect(page.getByTestId("refund-status")).toHaveText("requested");

  await setRole(page, "moderator");
  const approve = page.getByRole("button", { name: "Approve refund" });
  await expect(approve).toBeDisabled();
  await expect(page.getByRole("button", { name: "Decline refund" })).toBeDisabled();
  await expect(page.getByText("Moderators can view refunds but only an admin can approve or decline")).toBeVisible();

  await setRole(page, "admin");
  await expect(approve).toBeEnabled();
  await approve.click();
  await expect(page.getByTestId("refund-status")).toHaveText("approved");
  await expect(page.getByTestId("booking-status")).toHaveText("refunded");
});

test("AC4 (FR7, FR8): approved refund persists across reload and payouts net updates", async ({ page }) => {
  await page.goto("/payouts");
  const marco = page.getByTestId("payout-row-chef-marco");
  const netBefore = await marco.getByTestId("payout-net").textContent();
  // Marco: B-1001 $120 + B-1003 $180 = $300 gross, 15% fee $45, net $255
  expect(netBefore).toBe("$255.00");

  await page.goto("/bookings/B-1001");
  await requestRefund(page, "40", "late arrival");
  await page.getByRole("button", { name: "Approve refund" }).click();
  await expect(page.getByTestId("booking-status")).toHaveText("refunded");

  await page.reload();
  await expect(page.getByTestId("booking-status")).toHaveText("refunded");
  await expect(page.getByTestId("refund-status")).toHaveText("approved");
  await expect(page.getByTestId("history")).toContainText("Refund of $40.00 approved by admin");

  await page.goto("/payouts");
  // $300 gross - $40 refund = $260; fee 15% = $39; net $221
  await expect(page.getByTestId("payout-row-chef-marco").getByTestId("payout-refunds")).toHaveText("$40.00");
  await expect(page.getByTestId("payout-row-chef-marco").getByTestId("payout-net")).toHaveText("$221.00");

  // Dashboard reflects it too
  await page.goto("/?status=refunded");
  await expect(page.getByTestId("booking-row").filter({ hasText: "B-1001" })).toHaveCount(1);
});

test("AC5 (FR6): a moderation approve appends a timestamped history entry on that chef", async ({ page }) => {
  await page.goto("/moderation");
  await setRole(page, "moderator");
  const lena = page.getByTestId("chef-card-chef-lena");
  await expect(lena.getByTestId("chef-status")).toHaveText("flagged");

  await lena.getByRole("button", { name: "Approve chef" }).click();
  await expect(lena.getByTestId("chef-status")).toHaveText("approved");
  const entry = lena.getByTestId("chef-history").getByTestId("history-entry").last();
  await expect(entry).toContainText("Approved by moderator");
  await expect(entry.locator("time")).toHaveAttribute("datetime", /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/);

  await page.reload();
  await expect(page.getByTestId("chef-card-chef-lena").getByTestId("chef-status")).toHaveText("approved");
  await expect(page.getByTestId("chef-card-chef-lena").getByTestId("chef-history")).toContainText("Approved by moderator");

  // Flag requires a reason (validation)
  const sofia = page.getByTestId("chef-card-chef-sofia");
  await sofia.getByRole("button", { name: "Flag chef" }).click();
  await expect(sofia.getByRole("alert")).toContainText("reason");
  await sofia.getByLabel("Flag reason").fill("Menu photos do not match listing");
  await sofia.getByRole("button", { name: "Flag chef" }).click();
  await expect(sofia.getByTestId("chef-status")).toHaveText("flagged");
  await expect(sofia.getByTestId("chef-history")).toContainText("Menu photos do not match listing");
});
