import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import axe from "axe-core";

const dist = fileURLToPath(new URL("../../dist/", import.meta.url));
const { quizzes } = JSON.parse(readFileSync(new URL("../../src/data/quizzes.json", import.meta.url), "utf8"));
const base = "http://quiz.test/quiz-app/";
let browser;

before(async () => {
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
});

async function open(t, options = {}) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  t.after(() => page.close());
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    const relative = new URL(url).pathname.slice(new URL(base).pathname.length);
    let path = resolve(dist, relative || "index.html");
    if (!relative.includes(".") && !existsSync(path)) path = resolve(dist, "index.html");
    return path.startsWith(resolve(dist) + sep) && existsSync(path)
      ? route.fulfill({ path })
      : route.fulfill({ status: 404, body: "Not found" });
  });
  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

const focused = (locator) => locator.evaluate((el) => document.activeElement === el);
const button = (page, name) => page.getByRole("button", { name, exact: true });
const heading = (page) => page.getByRole("heading", { level: 1 });
const radio = (page, index) => page.getByRole("radio").nth(index);

async function assertImagesLoaded(page, selector, expectedCount) {
  const images = page.locator(selector);
  await images.first().waitFor({ state: "attached" });
  assert.equal(await images.count(), expectedCount, `Image count for ${selector}`);

  // Newly mounted images can still be loading after a React render.
  // Decode waits for the actual resource and rejects broken image URLs.
  const results = await images.evaluateAll(async (elements) => Promise.all(
    elements.map(async (image) => {
      try {
        await image.decode();
        return { src: image.currentSrc, loaded: image.complete && image.naturalWidth > 0 };
      } catch (error) {
        return { src: image.currentSrc || image.src, loaded: false, error: String(error) };
      }
    }),
  ));
  assert.deepEqual(results.filter(({ loaded }) => !loaded), [], `Failed images for ${selector}`);
}

async function answer(page, index) {
  await page.locator(".option").nth(index).click();
  await button(page, "Submit Answer").click();
}
async function next(page, last = false) {
  await button(page, last ? "Show Results" : "Next Question").click();
}
async function audit(page) {
  await page.addScriptTag({ content: axe.source });
  const violations = await page.evaluate(async () => (
    await window.axe.run({ runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } })
  ).violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })) })));
  assert.deepEqual(violations, []);
}

test("keyboard navigation uses native controls, shows focus and preserves feedback", async (t) => {
  const page = await open(t);
  await page.keyboard.press("Tab");
  assert.ok(await focused(page.getByRole("link", { name: "Skip to main content" })));
  await page.keyboard.press("Tab");
  const theme = page.getByRole("switch", { name: "Dark mode" });
  assert.ok(await focused(theme));
  await page.keyboard.press("Space");
  assert.equal(await theme.isChecked(), false);
  await page.keyboard.press("Tab");
  assert.ok(await focused(button(page, "HTML")));
  await page.keyboard.press("Space");
  assert.ok(await focused(heading(page)));
  await page.keyboard.press("Tab");
  assert.ok(await focused(radio(page, 0)));
  assert.equal(await radio(page, 0).evaluate((el) => getComputedStyle(el.nextElementSibling).outlineStyle), "solid");
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  assert.ok(await radio(page, 2).isChecked());
  await page.keyboard.press("Tab");
  assert.ok(await focused(button(page, "Submit Answer")));
  await page.keyboard.press("Enter");
  assert.equal(await page.getByRole("status").textContent(), "Correct!");
  assert.ok(await radio(page, 2).isDisabled());
  assert.ok(await focused(button(page, "Next Question")));
  assert.equal(await page.getByRole("progressbar").getAttribute("aria-valuenow"), "1");
  await page.keyboard.press("Enter");
  assert.ok(await focused(heading(page)));
  assert.equal(await page.locator("input[name=answer]:checked").count(), 0);
});

test("validation, incorrect feedback and final correct answer stay visible", async (t) => {
  const page = await open(t);
  await button(page, "HTML").click();
  await button(page, "Submit Answer").click();
  assert.match(await page.getByRole("alert").textContent(), /Please select an answer/);
  await page.locator(".option").first().click();
  assert.equal(await page.getByRole("alert").textContent(), "");
  await button(page, "Submit Answer").click();
  assert.match(await page.getByRole("status").textContent(), /Incorrect.*Hyper Text Markup Language/);
  assert.equal(await page.locator(".option.wrong img").getAttribute("alt"), "Incorrect answer");
  assert.equal(await page.locator(".option.correct img").getAttribute("alt"), "Correct answer");
  await next(page);
  for (const [index, question] of quizzes[0].questions.entries()) {
    if (index === 0) continue;
    await answer(page, question.options.indexOf(question.answer));
    if (index === 9) {
      assert.equal(await page.getByRole("progressbar").getAttribute("aria-valuenow"), "10");
      assert.equal(await page.getByRole("status").textContent(), "Correct!");
    }
    await next(page, index === 9);
  }
  assert.ok(await focused(heading(page)));
  assert.equal(await page.locator(".total").textContent(), "9");
  assert.match(await page.locator(".out").textContent(), /10/);
  await page.getByRole("switch").uncheck();
  await button(page, "Play Again").click();
  assert.ok(await focused(heading(page)));
  assert.equal(await page.getByRole("switch").isChecked(), false);
  await button(page, "CSS").click();
  assert.equal(await page.getByRole("progressbar").getAttribute("aria-valuenow"), "0");
});

test("all subjects can be completed and render their icons under the GitHub Pages base", async (t) => {
  const page = await open(t);
  await assertImagesLoaded(page, "img", 6);
  for (const quiz of quizzes) {
    await button(page, quiz.title).click();
    await assertImagesLoaded(page, ".access-icon img", 1);
    for (const [index, question] of quiz.questions.entries()) {
      await answer(page, question.options.indexOf(question.answer));
      await next(page, index === quiz.questions.length - 1);
    }
    assert.equal(await page.locator(".total").textContent(), "10");
    await assertImagesLoaded(page, ".score img", 1);
    await button(page, "Play Again").click();
  }
});

test("light and dark screens have no automated WCAG A/AA violations", async (t) => {
  const page = await open(t);
  for (const isDark of [true, false]) {
    await page.getByRole("switch").setChecked(isDark);
    await audit(page);
    await button(page, "Accessibility").click();
    await audit(page);
    await button(page, "Submit Answer").click();
    await audit(page);
    for (const [index, question] of quizzes[3].questions.entries()) {
      await answer(page, (question.options.indexOf(question.answer) + 1) % 4);
      if (index === 0) await audit(page);
      await next(page, index === 9);
    }
    await audit(page);
    await button(page, "Play Again").click();
  }
});

test("no horizontal overflow; long options wrap; assets load at mobile, tablet and desktop widths", async (t) => {
  const page = await open(t);
  for (const width of [320, 375, 700, 768, 1200, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `home at ${width}`);
    await button(page, "HTML").click();
    for (const [index, question] of quizzes[0].questions.entries()) {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `question ${index + 1} at ${width}`);
      assert.ok(await page.locator(".option").evaluateAll((labels) => labels.every((el) => el.scrollHeight <= el.clientHeight + 1)));
      await answer(page, question.options.indexOf(question.answer));
      await next(page, index === 9);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await button(page, "Play Again").click();
    await assertImagesLoaded(page, "img", 6);
  }
});

test("switch and selected radio retain a visible indicator in forced colors", async (t) => {
  const page = await open(t, { forcedColors: "active", reducedMotion: "reduce" });
  await page.getByRole("switch").focus();
  assert.equal(await page.locator(".slider").evaluate((el) => getComputedStyle(el).outlineStyle), "solid");
  await button(page, "HTML").click();
  await radio(page, 0).focus();
  await page.keyboard.press("Space");
  assert.equal(await page.locator(".option").first().evaluate((el) => getComputedStyle(el).borderTopWidth), "3px");
  assert.equal(await page.locator(".year").evaluate((el) => getComputedStyle(el).animationName), "none");
});
