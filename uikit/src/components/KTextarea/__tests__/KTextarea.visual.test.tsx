import { test, expect } from '@playwright/experimental-ct-react';
import { KTextareaComposedStories } from './helpers';

test.describe('KTextarea', { tag: '@KTextarea' }, () => {
  test('render story: <KTextarea.Primary>', async ({ mount }) => {
    const component = await mount(<KTextareaComposedStories.Primary />);

    await expect(component).toHaveClass(/KTextarea/);
    await expect(component.getByRole('textbox')).toHaveValue(
      'First line\nSecond line\n\nAfter an empty line',
    );
    await expect(component.locator('.KTextarea-label')).toHaveText(
      'Description *',
    );

    expect(await component.screenshot()).toMatchSnapshot(
      'KTextarea.Primary.png',
    );
  });

  test('Enter adds a line break', async ({ mount }) => {
    const values: string[] = [];
    let submitted = false;
    const component = await mount(
      <form onSubmit={() => (submitted = true)}>
        <KTextareaComposedStories.WithPlaceholder
          onChange={(v) => values.push(v)}
        />
      </form>,
    );
    const textarea = component.getByRole('textbox');

    await textarea.click();
    await textarea.pressSequentially('one');
    await textarea.press('Enter');
    await textarea.pressSequentially('two');
    await textarea.press('Shift+Enter');
    await textarea.pressSequentially('three');

    await expect(textarea).toHaveValue('one\ntwo\nthree');
    await expect.poll(() => values.at(-1)).toBe('one\ntwo\nthree');
    expect(submitted).toBe(false);
  });

  test('pasted Windows line breaks become \\n', async ({ mount, page }) => {
    const values: string[] = [];
    const component = await mount(
      <KTextareaComposedStories.WithPlaceholder
        onChange={(v) => values.push(v)}
      />,
    );
    const textarea = component.getByRole('textbox');
    await textarea.focus();
    await page.keyboard.insertText('a\r\nb');

    await expect.poll(() => values.at(-1)).toBe('a\nb');
  });

  test('render story: <KTextarea.WithPlaceholder>', async ({ mount }) => {
    const component = await mount(<KTextareaComposedStories.WithPlaceholder />);

    await expect(component.getByRole('textbox')).toHaveAttribute(
      'placeholder',
      'Write a few lines',
    );
    await expect(component.getByRole('textbox')).toHaveAttribute('rows', '3');

    expect(await component.screenshot()).toMatchSnapshot(
      'KTextarea.WithPlaceholder.png',
    );
  });

  test('render story: <KTextarea.AutoResize>', async ({ mount }) => {
    const component = await mount(<KTextareaComposedStories.AutoResize />);
    const textarea = component.getByRole('textbox');
    const lineHeight = await textarea.evaluate((el) =>
      parseFloat(getComputedStyle(el).lineHeight),
    );
    const height = async () => (await textarea.boundingBox())!.height;

    // 6 lines + padding, no scroll
    const sixLines = await height();
    expect(sixLines).toBeGreaterThan(6 * lineHeight);
    expect(sixLines).toBeLessThan(7 * lineHeight + 20);

    // Grows by a line
    await textarea.press('ControlOrMeta+End');
    await textarea.press('Enter');
    await textarea.pressSequentially('Line 7');
    expect(await height()).toBeGreaterThan(sixLines);

    // Stops at `maxRows` (8) and scrolls
    for (const n of [8, 9, 10]) {
      await textarea.press('Enter');
      await textarea.pressSequentially(`Line ${n}`);
    }
    expect(await height()).toBeLessThanOrEqual(8 * lineHeight + 20 + 1);
    expect(
      await textarea.evaluate((el) => el.scrollHeight > el.clientHeight),
    ).toBe(true);

    expect(await component.screenshot()).toMatchSnapshot(
      'KTextarea.AutoResize.png',
    );
  });

  test('render story: <KTextarea.ReadOnly>', async ({ mount }) => {
    const values: string[] = [];
    const component = await mount(
      <KTextareaComposedStories.ReadOnly onChange={(v) => values.push(v)} />,
    );
    const textarea = component.getByRole('textbox');

    await expect(textarea).toHaveAttribute('readonly');
    await textarea.click();
    await textarea.press('Enter');
    await expect(textarea).toHaveValue('Read only\non two lines');
    expect(values).toEqual([]);

    expect(await component.screenshot()).toMatchSnapshot(
      'KTextarea.ReadOnly.png',
    );
  });

  test('render story: <KTextarea.Disabled>', async ({ mount }) => {
    const component = await mount(<KTextareaComposedStories.Disabled />);

    await expect(component.getByRole('textbox')).toBeDisabled();

    expect(await component.screenshot()).toMatchSnapshot(
      'KTextarea.Disabled.png',
    );
  });
});
