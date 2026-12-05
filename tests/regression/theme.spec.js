import { test, expect } from '../fixtures.js';

function luminance(color) {
  const [red, green, blue] = color.match(/\d+/g).slice(0, 3).map(Number);
  return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
}

test('keeps the whole site on dark surfaces', async ({ page }) => {
  await page.goto('/');

  const theme = await page.evaluate(() => ({
    colorScheme: getComputedStyle(document.documentElement).colorScheme,
    backgrounds: [
      document.body,
      document.querySelector('.site-header'),
      document.querySelector('.band-white'),
      document.querySelector('.band-warm'),
      document.querySelector('.card'),
      document.querySelector('.site-footer'),
    ].map((element) => getComputedStyle(element).backgroundColor),
  }));

  expect(theme.colorScheme).toContain('dark');
  expect(theme.backgrounds.every((color) => luminance(color) < 0.2)).toBe(true);
});

test('keeps subpage hero backgrounds dark', async ({ page }) => {
  await page.goto('/events');

  const heroColors = await page.locator('.page-hero').evaluate((hero) => (
    getComputedStyle(hero).backgroundImage.match(/rgb\([^)]+\)/g) || []
  ));

  expect(heroColors.length).toBeGreaterThan(0);
  expect(heroColors.every((color) => luminance(color) < 0.2)).toBe(true);
});

test('hides scrollbar chrome without disabling document scrolling', async ({ page }) => {
  await page.goto('/');

  const scrollbar = await page.evaluate(() => ({
    width: getComputedStyle(document.documentElement).scrollbarWidth,
    webkitDisplay: getComputedStyle(document.documentElement, '::-webkit-scrollbar').display,
    scrollHeight: document.documentElement.scrollHeight,
    viewportHeight: window.innerHeight,
  }));

  expect(scrollbar.width).toBe('none');
  expect(scrollbar.webkitDisplay).toBe('none');
  expect(scrollbar.scrollHeight).toBeGreaterThan(scrollbar.viewportHeight);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test('renders no emoji characters in visible page text', async ({ page }) => {
  await page.goto('/');

  const hasEmoji = await page.locator('body').evaluate((body) => (
    /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|\p{Regional_Indicator}{2}|[#*0-9]\uFE0F?\u20E3)/u.test(body.innerText)
  ));

  expect(hasEmoji).toBe(false);
});
