import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/ask/",
  "/production-agents/",
  "/blog/proving-the-vaults-value/",
  "/about/",
  "/ai-engineering/",
  "/projects/",
  "/projects/vault/",
  "/blog/",
  "/blog/auth-intro/",
  "/blog/bridging-the-gap/",
  "/blog/favorite-factory/",
  "/blog/fluent-interfaces/",
  "/blog/only-git-commands-youll-ever-need/",
  "/blog/programming-as-theory-building/",
  "/blog/railway-oriented-programming/",
  "/blog/rules-at-the-edit/",
  "/blog/the-leap-of-faith/",
  "/blog/the-map-is-not-the-theory/",
  "/blog/vault-context-system/",
  "/blog/vault-in-daily-use/",
  "/resume/",
];

for (const theme of ["dark", "light"] as const) {
  for (const route of routes) {
    test(`${route} (${theme}) has no detectable WCAG A or AA violations`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route);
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
}

for (const route of ["/", "/projects/vault/"]) {
  test(`the Vault diagram on ${route} passes with motion on, and its control pauses it`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(route);

    const results = await new AxeBuilder({ page })
      .include(".vault-flow")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);

    const running = () =>
      page.evaluate(
        () =>
          document.getAnimations().filter((a) => a.playState === "running")
            .length,
      );
    expect(await running()).toBeGreaterThan(0);
    await page.getByLabel("Pause animation").check();
    await expect.poll(running).toBe(0);
  });
}
