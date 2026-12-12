import { test, expect } from '@playwright/experimental-ct-react';
import type { Page } from '@playwright/test';
import { KModalComposedStories } from './helpers';
import { KButton } from '../../KButton';
import { KInput } from '../../KInput';

/** A click inside the last modal first: a key press right after mount can miss the page */
async function pressEscape(page: Page) {
  await page
    .locator('.KModal')
    .last()
    .click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('Escape');
}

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

  test('Escape closes an open modal', async ({ mount, page }) => {
    let closed = 0;
    await mount(<KModalComposedStories.Primary close={() => closed++} />);

    await pressEscape(page);
    await expect.poll(() => closed).toBe(1);
  });

  test('Escape does nothing while closed', async ({ mount, page }) => {
    let closed = 0;
    await mount(<KModalComposedStories.Closed close={() => closed++} />);

    await page.mouse.click(5, 5);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    expect(closed).toBe(0);
  });

  test('Escape closes only the last opened modal', async ({ mount, page }) => {
    const closed: string[] = [];
    await mount(
      <div>
        <KModalComposedStories.Primary close={() => closed.push('first')} />
        <KModalComposedStories.Primary close={() => closed.push('second')} />
      </div>,
    );

    await pressEscape(page);
    await expect.poll(() => closed).toEqual(['second']);
  });

  test('autoFocus element is focused on every show', async ({
    mount,
    page,
  }) => {
    // The content stays mounted while closed, so only the show can focus it
    const component = await mount(<KModalComposedStories.Closed />);
    const button = component.getByRole('button', {
      name: 'Focused when shown',
    });

    await component.update(<KModalComposedStories.Closed isShown />);
    await expect(button).toBeFocused();

    await component.update(<KModalComposedStories.Closed isShown={false} />);
    await page.locator('body').focus();
    await component.update(<KModalComposedStories.Closed isShown />);
    await expect(button).toBeFocused();
  });

  test('autoFocus KInput is focused on show', async ({ mount }) => {
    const component = await mount(
      <KModalComposedStories.Closed>
        <KInput label="Name" value="" inputProps={{ autoFocus: true }} />
      </KModalComposedStories.Closed>,
    );
    await component.update(
      <KModalComposedStories.Closed isShown>
        <KInput label="Name" value="" inputProps={{ autoFocus: true }} />
      </KModalComposedStories.Closed>,
    );

    await expect(component.getByRole('textbox')).toBeFocused();
  });
});
