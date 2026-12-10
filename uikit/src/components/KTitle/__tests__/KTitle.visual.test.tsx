import { test, expect } from '@playwright/experimental-ct-react';
import { KTitleComposedStories } from './helpers';

test.describe('KTitle', { tag: '@KTitle' }, () => {
  test('render story: <KTitle.Primary>', async ({ mount }) => {
    const component = await mount(<KTitleComposedStories.Primary />);

    expect(await component.screenshot()).toMatchSnapshot('KTitle.Primary.png');
  });

  test('render story: <KTitle.ActionsPresetStyle>', async ({ mount }) => {
    const component = await mount(<KTitleComposedStories.ActionsPresetStyle />);

    const buttons = component.locator('.KTitle-actions .KButton');
    await expect(buttons).toHaveCount(3);
    // `actionsPresetStyle` for actions without their own `presetStyle`
    for (const n of [0, 1]) {
      await expect(buttons.nth(n)).toHaveClass(
        /KButton--preset-style-SECONDARY-TRANSPARENT/,
      );
    }
    // Own `presetStyle` wins
    await expect(buttons.nth(2)).toHaveClass(
      /KButton--preset-style-DEFAULT(\s|$)/,
    );
    for (const button of await buttons.all()) {
      await expect(button).toHaveClass(/KButton--size-MINI/);
    }

    expect(await component.screenshot()).toMatchSnapshot(
      'KTitle.ActionsPresetStyle.png',
    );
  });

  test('className, margin-top except first child', async ({ mount }) => {
    const component = await mount(
      <div>
        <KTitleComposedStories.Primary className="first" />
        <KTitleComposedStories.Primary className="second" />
      </div>,
    );
    const marginTop = (selector: string) =>
      component
        .locator(selector)
        .evaluate((el) => getComputedStyle(el).marginTop);

    await expect(component.locator('.KTitle.first')).toHaveCount(1);
    expect(await marginTop('.KTitle.first')).toBe('0px');
    const fontSize = await component
      .locator('.KTitle.second')
      .evaluate((el) => getComputedStyle(el).fontSize);
    expect(await marginTop('.KTitle.second')).toBe(fontSize);
  });
});
