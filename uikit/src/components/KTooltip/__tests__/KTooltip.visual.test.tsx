import { test, expect } from '@playwright/experimental-ct-react';
import type { Page } from '@playwright/test';
import { KTooltipComposedStories } from './helpers';

/** `Tab` until the element has focus: the first press can land outside the page */
async function tabTo(page: Page, text: string) {
  await expect(async () => {
    await page.keyboard.press('Tab');
    await expect(page.getByText(text)).toBeFocused({ timeout: 200 });
  }).toPass({ timeout: 3000 });
}

/** The tooltip is rendered in `body`, outside the mounted component */
async function screenshotWithTooltip(page: Page) {
  const boxes = await Promise.all(
    ['.KTooltipAnchor', '.KTooltip'].map(
      async (selector) => (await page.locator(selector).boundingBox())!,
    ),
  );
  const x = Math.min(...boxes.map((b) => b.x)) - 4;
  const y = Math.min(...boxes.map((b) => b.y)) - 4;
  const right = Math.max(...boxes.map((b) => b.x + b.width)) + 4;
  const bottom = Math.max(...boxes.map((b) => b.y + b.height)) + 4;
  return page.screenshot({
    clip: { x, y, width: right - x, height: bottom - y },
  });
}

test.describe('KTooltip', { tag: '@KTooltip' }, () => {
  test('render story: <KTooltip.Primary>', async ({ mount, page }) => {
    const component = await mount(<KTooltipComposedStories.Primary />);
    const button = component.getByRole('button', { name: 'Save' });
    const tooltip = page.getByRole('tooltip');

    await expect(tooltip).toHaveCount(0);
    await button.hover();
    await expect(tooltip).toHaveText('Save the sketch');
    await expect(button).toHaveAttribute('aria-describedby', /.+/);
    expect(await button.getAttribute('aria-describedby')).toBe(
      await tooltip.getAttribute('id'),
    );

    // Above the button, centered
    const buttonBox = (await button.boundingBox())!;
    const tipBox = (await tooltip.boundingBox())!;
    expect(tipBox.y + tipBox.height).toBeLessThanOrEqual(buttonBox.y);
    expect(
      Math.abs(
        tipBox.x + tipBox.width / 2 - (buttonBox.x + buttonBox.width / 2),
      ),
    ).toBeLessThanOrEqual(1);

    expect(await screenshotWithTooltip(page)).toMatchSnapshot(
      'KTooltip.Primary.png',
    );

    await page.mouse.move(0, 0);
    await expect(tooltip).toHaveCount(0);
    await expect(button).not.toHaveAttribute('aria-describedby');
  });

  test('delay: not shown on a quick pass', async ({ mount, page }) => {
    const component = await mount(<KTooltipComposedStories.Primary />);
    await component.getByRole('button').hover();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(400);
    await expect(page.getByRole('tooltip')).toHaveCount(0);
  });

  test('render story: <KTooltip.Multiline>', async ({ mount, page }) => {
    const component = await mount(<KTooltipComposedStories.Multiline />);
    const button = component.getByRole('button');
    await button.hover();
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toBeVisible();

    // 3 lines, to the right
    const lineHeight = await tooltip.evaluate((el) =>
      parseFloat(getComputedStyle(el).lineHeight),
    );
    const tipBox = (await tooltip.boundingBox())!;
    expect(Math.round((tipBox.height - 8) / lineHeight)).toBe(3);
    const buttonBox = (await button.boundingBox())!;
    expect(tipBox.x).toBeGreaterThanOrEqual(buttonBox.x + buttonBox.width);
    await expect(tooltip).toHaveClass(/KTooltip--right/);

    expect(await screenshotWithTooltip(page)).toMatchSnapshot(
      'KTooltip.Multiline.png',
    );
  });

  test('keyboard focus shows it, Escape hides it', async ({ mount, page }) => {
    await mount(<KTooltipComposedStories.Bottom />);
    const tooltip = page.getByRole('tooltip');

    await tabTo(page, 'Hover me');
    await expect(tooltip).toHaveText('Opens below');
    await expect(tooltip).toHaveClass(/KTooltip--bottom/);

    await page.keyboard.press('Escape');
    await expect(tooltip).toHaveCount(0);
  });

  test('flips when it does not fit', async ({ mount, page }) => {
    const component = await mount(
      <div style={{ paddingBottom: 2000 }}>
        <KTooltipComposedStories.Primary delay={0} />
      </div>,
    );
    const button = component.getByRole('button');
    // Button at the very top of the window: no room above it.
    // `instant`: the global styles scroll smoothly, and a hover while the page still
    // moves lets the button slide away from the mouse
    await page.evaluate(
      (top) => window.scrollTo({ top, behavior: 'instant' }),
      (await button.boundingBox())!.y,
    );
    await expect
      .poll(async () => Math.round((await button.boundingBox())!.y))
      .toBe(0);
    await button.hover();
    const tooltip = page.getByRole('tooltip');

    await expect(tooltip).toHaveClass(/KTooltip--bottom/);
    const tipBox = (await tooltip.boundingBox())!;
    const buttonBox = (await button.boundingBox())!;
    expect(tipBox.y).toBeGreaterThanOrEqual(buttonBox.y + buttonBox.height);
  });

  test('follows the element on scroll', async ({ mount, page }) => {
    await mount(
      <div style={{ paddingBottom: 2000 }}>
        <KTooltipComposedStories.Bottom />
      </div>,
    );
    // Keyboard focus: a mouse would leave the element when the page scrolls under it
    await tabTo(page, 'Hover me');
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toBeVisible();
    const before = (await tooltip.boundingBox())!.y;

    await page.evaluate(() =>
      window.scrollBy({ top: 40, behavior: 'instant' }),
    );
    await expect
      .poll(async () => (await tooltip.boundingBox())!.y)
      .toBe(before - 40);
  });

  test('disabled: never shown', async ({ mount, page }) => {
    const component = await mount(<KTooltipComposedStories.Disabled />);
    await component.getByRole('button').hover();
    await page.waitForTimeout(400);
    await expect(page.getByRole('tooltip')).toHaveCount(0);
  });
});
