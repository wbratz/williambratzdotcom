import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Route } from "@playwright/test";

// These tests answer from a stub, so they never reach the live service.
test.use({ locale: "en-US", timezoneId: "UTC" });

const LIMIT = {
  error: "I've reached today's limit for new answers. Please try again later.",
  code: "daily_limit",
};
const UNAVAILABLE =
  "I can’t answer right now. Please try again in a few minutes.";

async function ask(
  page: Page,
  reply: (route: Route) => Promise<void>,
  now = "2026-12-15T12:00:00Z",
) {
  await page.clock.setFixedTime(new Date(now));
  await page.route("**/api/ask", reply);
  await page.goto("/ask/");
  await page
    .getByLabel("What would you like to understand?")
    .fill("What is the Vault?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
}

const json = (status: number, body: unknown) => (route: Route) =>
  route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });

const limitHeading = (page: Page) =>
  page.getByRole("heading", {
    name: "I’ve reached today’s limit for new answers",
  });

for (const theme of ["dark", "light"] as const) {
  test(`at the daily limit it says when to ask again (${theme})`, async ({
    page,
  }) => {
    await ask(
      page,
      json(422, { ...LIMIT, retryAt: "2026-12-15T15:00:00.000Z" }),
    );
    const heading = limitHeading(page);
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect(page.getByRole("link", { name: "Email me" })).toBeInViewport();
    await expect(page.locator("#ask-limit-when")).toHaveText(
      "You can ask again after 3:00 PM.",
    );
    await expect(
      page.getByRole("link", { name: "Read my writing" }),
    ).toHaveAttribute("href", "/blog");
    await expect(
      page.getByRole("link", { name: "See my projects" }),
    ).toHaveAttribute("href", "/projects");
    await expect(page.getByRole("link", { name: "Email me" })).toHaveAttribute(
      "href",
      /^mailto:/,
    );
    await expect(page.locator("#ask-answer")).toBeHidden();
    await expect(page.locator("#ask-status")).toHaveText("");
    await expect(page.locator("#question")).toHaveValue("What is the Vault?");
    await expect(
      page.getByRole("button", { name: "Ask", exact: true }),
    ).toBeEnabled();

    if (theme === "light") {
      await page.evaluate(() =>
        document.documentElement.classList.remove("dark"),
      );
      // Let color transitions finish before measuring contrast.
      await page.waitForTimeout(300);
    }
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

test("names tomorrow when room comes back after midnight", async ({ page }) => {
  await ask(page, json(422, { ...LIMIT, retryAt: "2026-12-16T11:46:00.000Z" }));
  await expect(page.locator("#ask-limit-when")).toHaveText(
    "You can ask again tomorrow after 11:46 AM.",
  );
});

test.describe("in the visitor's own clock", () => {
  test.use({ timezoneId: "America/Denver" });

  test("names the time where the visitor is", async ({ page }) => {
    // 03:00 UTC tomorrow is 8:00 PM today in Denver.
    await ask(
      page,
      json(422, { ...LIMIT, retryAt: "2026-12-16T03:00:00.000Z" }),
      "2026-12-15T19:00:00Z",
    );
    await expect(page.locator("#ask-limit-when")).toHaveText(
      "You can ask again after 8:00 PM.",
    );
  });
});

test("a suggestion clicked while a question runs sends nothing", async ({
  page,
}) => {
  const asked: string[] = [];
  let answer = () => {};
  const answered = new Promise<void>((resolve) => {
    answer = () => resolve();
  });
  await ask(page, async (route) => {
    asked.push(route.request().postDataJSON().question);
    await answered;
    await json(200, { answer: "The Vault is a memory for AI agents." })(route);
  });
  await expect(page.locator("#ask-status")).toHaveText(
    "Looking through Billy’s published work…",
  );
  await page
    .getByRole("button", { name: "What does the Vault learn from?" })
    .click();
  answer();
  await expect(page.locator("#answer-text")).toHaveText(
    "The Vault is a memory for AI agents.",
  );
  expect(asked).toEqual(["What is the Vault?"]);
  await expect(page.locator("#question")).toHaveValue("What is the Vault?");
});

test("says tomorrow when the limit names no time", async ({ page }) => {
  await ask(page, json(422, LIMIT));
  await expect(limitHeading(page)).toBeVisible();
  await expect(page.locator("#ask-limit-when")).toHaveText(
    "You can ask again tomorrow.",
  );
});

test("a later answer replaces the limit notice", async ({ page }) => {
  let replies = 0;
  await ask(page, (route) =>
    replies++ === 0
      ? json(422, LIMIT)(route)
      : json(200, {
          answer: "The Vault is a memory for AI agents.",
          sources: [
            {
              url: "https://www.williambratz.com/projects/vault",
              title: "The Vault",
            },
          ],
        })(route),
  );
  await expect(limitHeading(page)).toBeVisible();
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(page.locator("#answer-text")).toHaveText(
    "The Vault is a memory for AI agents.",
  );
  await expect(limitHeading(page)).toBeHidden();
});

test("an outage shows the service's own message", async ({ page }) => {
  await ask(
    page,
    json(503, { error: "The answer service is temporarily unavailable." }),
  );
  await expect(page.locator("#ask-status")).toHaveText(
    "The answer service is temporarily unavailable.",
  );
  await expect(page.locator("#ask-status")).toBeInViewport();
  await expect(limitHeading(page)).toBeHidden();
});

test("while answers are paused it says when to ask again", async ({ page }) => {
  await ask(
    page,
    json(503, {
      error: "The answer service is temporarily unavailable.",
      code: "paused",
      retryAt: "2026-12-15T12:05:00.000Z",
    }),
  );
  const message = page.locator("#ask-status");
  await expect(message).toHaveText(
    "I can’t write answers right now. You can ask again after 12:05 PM.",
  );
  await expect(message).toBeInViewport();
  await expect(limitHeading(page)).toBeHidden();
});

test("a 422 that isn't the daily limit is shown as an error", async ({
  page,
}) => {
  await ask(
    page,
    json(422, { error: "Ask a question of 500 characters or fewer." }),
  );
  await expect(page.locator("#ask-status")).toHaveText(
    "Ask a question of 500 characters or fewer.",
  );
  await expect(limitHeading(page)).toBeHidden();
});

const failures: [string, (route: Route) => Promise<void>][] = [
  ["a lost connection", (route) => route.abort()],
  [
    "a response that isn't JSON",
    (route) =>
      route.fulfill({
        status: 502,
        contentType: "text/html",
        body: "<!DOCTYPE html>",
      }),
  ],
];
for (const [name, reply] of failures) {
  test(`${name} gets a plain message`, async ({ page }) => {
    await ask(page, reply);
    await expect(page.locator("#ask-status")).toHaveText(UNAVAILABLE);
    await expect(
      page.getByRole("button", { name: "Ask", exact: true }),
    ).toBeEnabled();
  });
}
