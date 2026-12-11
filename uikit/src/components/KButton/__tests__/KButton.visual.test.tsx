import { test, expect } from '@playwright/experimental-ct-react';
import { KButtonComposedStories } from './helpers';

test.describe('KButton', { tag: '@KButton' }, () => {
  test('render story: <KButton.Primary>', async ({ mount }) => {
    const component = await mount(<KButtonComposedStories.Primary />);

    expect(component).toHaveClass(/KButton/);
    expect(component).toHaveClass(/KButton--size-DEFAULT/);
    expect(component).toHaveClass(/KButton--preset-style-DEFAULT/);

    expect(await component.screenshot()).toMatchSnapshot('KButton.Primary.png');
  });

  test('render story: <KButton.Secondary>', async ({ mount }) => {
    const component = await mount(<KButtonComposedStories.Secondary />);

    expect(component).toHaveClass(/KButton--preset-style-SECONDARY/);

    expect(await component.screenshot()).toMatchSnapshot(
      'KButton.Secondary.png',
    );
  });

  test('render story: <KButton.MiniIconTransparentButton>', async ({
    mount,
  }) => {
    const component = await mount(
      <KButtonComposedStories.MiniIconTransparentButton />,
    );

    expect(component).toHaveClass(/KButton--size-MINI/);
    expect(component).toHaveClass(/KButton--preset-style-TRANSPARENT/);

    expect(await component.screenshot()).toMatchSnapshot(
      'KButton.MiniIconTransparentButton.png',
    );
  });

  test('render story: <KButton.MiniWithIcons>', async ({ mount }) => {
    const component = await mount(<KButtonComposedStories.MiniWithIcons />);

    expect(await component.screenshot()).toMatchSnapshot(
      'KButton.MiniWithIcons.png',
    );
  });

  test('autoFocus: focused on mount', async ({ mount }) => {
    const component = await mount(<KButtonComposedStories.Primary />);
    await expect(component).toBeFocused();
  });

  test('no autoFocus: not focused', async ({ mount }) => {
    const component = await mount(<KButtonComposedStories.Secondary />);
    await expect(component).not.toBeFocused();
  });

  test('smaller on mobile', async ({ mount, page }) => {
    await page.setViewportSize({ width: 400, height: 600 });
    const component = await mount(<KButtonComposedStories.Secondary />);
    await expect(component).toHaveCSS('padding', '6px');

    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(component).toHaveCSS('padding', '10px');
  });

  test('mini: 16px icon', async ({ mount }) => {
    const component = await mount(
      <KButtonComposedStories.MiniIconTransparentButton />,
    );
    await expect(component.locator('.KIcon')).toHaveAttribute(
      'style',
      /--size: 16px/,
    );
  });
});
