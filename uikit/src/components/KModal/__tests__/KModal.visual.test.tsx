import { test, expect } from '@playwright/experimental-ct-react';
import { KModalComposedStories } from './helpers';
import { KButton } from '../../KButton';

test.describe('KModal', { tag: '@KModal' }, () => {
  test('mounted closed: never painted, not even for one frame', async ({
    mount,
    page,
  }) => {
    // Record whether the wrapper is displayed on every frame from before the mount
    await page.evaluate(() => {
      const w = window as unknown as { modalFrames: string[] };
      w.modalFrames = [];
      const check = () => {
        const el = document.querySelector('.KModalWrapper');
        if (el) w.modalFrames.push(getComputedStyle(el).display);
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    });

    const component = await mount(<KModalComposedStories.Closed />);
    await page.waitForTimeout(100);

    const frames = await page.evaluate(
      () => (window as unknown as { modalFrames: string[] }).modalFrames,
    );
    expect(frames.length).toBeGreaterThan(0);
    expect(new Set(frames)).toEqual(new Set(['none']));
    await expect(component.locator('.KModal')).toBeHidden();
  });

  test('opens and closes', async ({ mount }) => {
    const component = await mount(<KModalComposedStories.Closed />);

    await component.update(<KModalComposedStories.Closed isShown />);
    await expect(component.locator('.KModal')).toBeVisible();

    await component.update(<KModalComposedStories.Closed isShown={false} />);
    await expect(component.locator('.KModal')).toBeHidden();
  });

  test('mounted open: autoFocus button inside is focused', async ({
    mount,
  }) => {
    const component = await mount(<KModalComposedStories.Closed isShown />);

    await expect(
      component.getByRole('button', { name: 'Focused when shown' }),
    ).toBeFocused();
  });

  test('autoFocus button mounted together with opening: focused', async ({
    mount,
  }) => {
    // Like a popup host: the modal is mounted closed and empty,
    // the content is rendered in the same update that opens it
    const component = await mount(
      <KModalComposedStories.Closed>{null}</KModalComposedStories.Closed>,
    );
    await component.update(
      <KModalComposedStories.Closed isShown>
        <KButton type="button" autoFocus>
          Submit
        </KButton>
      </KModalComposedStories.Closed>,
    );

    await expect(
      component.getByRole('button', { name: 'Submit' }),
    ).toBeFocused();
  });
});
