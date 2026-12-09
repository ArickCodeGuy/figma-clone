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
});
