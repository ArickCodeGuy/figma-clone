import {
  test,
  expect,
  type MountResult,
} from '@playwright/experimental-ct-react';
import { KTableComposedStories } from './helpers';

const column = (component: MountResult, n: number) =>
  component.locator(`tbody tr td:nth-child(${n})`);
const headText = (component: MountResult, name: string) =>
  component.locator('.KTable-headText', { hasText: name });

test.describe('KTable', { tag: '@KTable' }, () => {
  test('render story: <KTable.Primary>', async ({ mount }) => {
    const component = await mount(<KTableComposedStories.Primary />);

    await expect(component.getByRole('columnheader')).toHaveText([
      'Name',
      'Type',
      'Size',
    ]);
    // Cells follow the head keys; `0` is shown, a missing key is an empty cell
    await expect(component.locator('tbody tr').nth(1).locator('td')).toHaveText(
      ['Logo', 'Circle', '0'],
    );
    await expect(component.locator('tbody tr').nth(2).locator('td')).toHaveText(
      ['Divider', 'Line', ''],
    );
    await expect(component.locator('.KTable-pagination')).toHaveCount(0);

    expect(await component.screenshot()).toMatchSnapshot('KTable.Primary.png');
  });

  test('render story: <KTable.WithActions>', async ({ mount }) => {
    const component = await mount(<KTableComposedStories.WithActions />);

    // Actions are the first column, one button per row
    await expect(
      component.locator('tbody tr td:first-child button'),
    ).toHaveCount(3);
    await expect(
      component.getByRole('button', { name: 'Actions' }),
    ).toHaveCount(3);
    await expect(column(component, 2)).toHaveText([
      'Background',
      'Logo',
      'Divider',
    ]);

    expect(await component.screenshot()).toMatchSnapshot(
      'KTable.WithActions.png',
    );
  });

  test('actions popup: right of the button, runs the action for its row', async ({
    mount,
    page,
  }) => {
    const calls: string[] = [];
    const component = await mount(
      <KTableComposedStories.WithActions
        actions={[
          {
            icon: 'pen',
            title: 'Edit',
            action: (row) => calls.push(`edit ${row.key}`),
          },
          {
            icon: 'trash',
            title: 'Delete',
            action: (row) => calls.push(`delete ${row.key}`),
          },
        ]}
      />,
    );

    const trigger = component.getByRole('button', { name: 'Actions' }).nth(1);
    await trigger.click();

    const popup = page.locator('.KTableActionsPopup');
    await expect(popup).toBeVisible();
    await expect(popup.getByRole('button')).toHaveText(['Edit', 'Delete']);

    const t = (await trigger.boundingBox())!;
    const p = (await popup.boundingBox())!;
    expect(p.x).toBeGreaterThanOrEqual(t.x + t.width);
    expect(Math.abs(p.y - t.y)).toBeLessThan(2);

    expect(
      await page.screenshot({ clip: { x: 0, y: 0, width: 520, height: 220 } }),
    ).toMatchSnapshot('KTable.ActionsPopup.png');

    await popup.getByRole('button', { name: 'Delete' }).click();
    await expect(popup).toHaveCount(0);
    await expect.poll(() => calls).toEqual(['delete 2']);
  });

  test('actions popup closes on outside click, Escape and second click', async ({
    mount,
    page,
  }) => {
    const component = await mount(<KTableComposedStories.WithActions />);
    const trigger = component.getByRole('button', { name: 'Actions' }).first();
    const popup = page.locator('.KTableActionsPopup');

    await trigger.click();
    await expect(popup).toBeVisible();
    await page.mouse.click(5, 300);
    await expect(popup).toHaveCount(0);

    await trigger.click();
    await page.keyboard.press('Escape');
    await expect(popup).toHaveCount(0);
    await expect(trigger).toBeFocused();

    await trigger.click();
    await trigger.click();
    await expect(popup).toHaveCount(0);
  });

  test('sort: text click cycles asc, desc, off and calls headTextClick', async ({
    mount,
  }) => {
    const calls: unknown[] = [];
    const component = await mount(
      <KTableComposedStories.Primary
        headTextClick={(item, sort) => calls.push([item.key, sort])}
      />,
    );

    await headText(component, 'Size').click();
    // Empty cells go last in both directions
    await expect(column(component, 1)).toHaveText([
      'Logo',
      'Background',
      'Divider',
    ]);
    await expect(
      component.getByRole('columnheader', { name: 'Size' }),
    ).toHaveAttribute('aria-sort', 'ascending');

    await headText(component, 'Size').click();
    await expect(column(component, 1)).toHaveText([
      'Background',
      'Logo',
      'Divider',
    ]);

    await headText(component, 'Size').click();
    await expect(column(component, 1)).toHaveText([
      'Background',
      'Logo',
      'Divider',
    ]);
    await expect(
      component.getByRole('columnheader', { name: 'Size' }),
    ).not.toHaveAttribute('aria-sort', /.+/);

    await headText(component, 'Name').click();
    await expect(column(component, 1)).toHaveText([
      'Background',
      'Divider',
      'Logo',
    ]);

    await expect
      .poll(() => calls)
      .toEqual([
        ['size', { key: 'size', direction: 'asc' }],
        ['size', { key: 'size', direction: 'desc' }],
        ['size', null],
        ['name', { key: 'name', direction: 'asc' }],
      ]);
  });

  test('click on the head cell outside its text does nothing', async ({
    mount,
  }) => {
    const calls: string[] = [];
    const component = await mount(
      <KTableComposedStories.Primary
        headTextClick={(item) => calls.push(item.key)}
      />,
    );

    const cell = component.getByRole('columnheader', { name: 'Name' });
    const box = (await cell.boundingBox())!;
    await cell.click({ position: { x: box.width - 5, y: box.height / 2 } });

    await expect(column(component, 1)).toHaveText([
      'Background',
      'Logo',
      'Divider',
    ]);
    expect(calls).toEqual([]);
  });

  test('render story: <KTable.Sorted>', async ({ mount }) => {
    const calls: unknown[] = [];
    const component = await mount(
      <KTableComposedStories.Sorted
        headTextClick={(item, sort) => calls.push([item.key, sort])}
      />,
    );

    await expect(column(component, 1)).toHaveText([
      'Background',
      'Divider',
      'Logo',
    ]);
    expect(await component.screenshot()).toMatchSnapshot('KTable.Sorted.png');

    // Not sortable: the event still fires, the order and sort stay
    await headText(component, 'Size').click();
    await expect(column(component, 1)).toHaveText([
      'Background',
      'Divider',
      'Logo',
    ]);
    await expect
      .poll(() => calls)
      .toEqual([['size', { key: 'name', direction: 'asc' }]]);
  });

  test('render story: <KTable.Paginated>', async ({ mount }) => {
    const pages: number[] = [];
    const component = await mount(
      <KTableComposedStories.Paginated onPageChange={(p) => pages.push(p)} />,
    );

    const names = column(component, 2);
    const prev = component.getByRole('button', { name: 'Previous page' });
    const next = component.getByRole('button', { name: 'Next page' });

    await expect(names).toHaveText([
      'Shape 1',
      'Shape 2',
      'Shape 3',
      'Shape 4',
      'Shape 5',
    ]);
    await expect(component.locator('.KTable-pagination')).toContainText(
      '1–5 of 12',
    );
    await expect(prev).toBeDisabled();
    expect(await component.screenshot()).toMatchSnapshot(
      'KTable.Paginated.png',
    );

    await next.click();
    await next.click();
    await expect(names).toHaveText(['Shape 11', 'Shape 12']);
    await expect(component.locator('.KTable-pagination')).toContainText(
      '11–12 of 12',
    );
    await expect(next).toBeDisabled();

    // Sorting goes back to the first page of the new order
    await headText(component, 'Name').click();
    await expect(names).toHaveText([
      'Shape 1',
      'Shape 2',
      'Shape 3',
      'Shape 4',
      'Shape 5',
    ]);
    await headText(component, 'Name').click();
    await expect(names).toHaveText([
      'Shape 12',
      'Shape 11',
      'Shape 10',
      'Shape 9',
      'Shape 8',
    ]);

    await expect.poll(() => pages).toEqual([2, 3, 1]);
  });

  test('render story: <KTable.Empty>', async ({ mount }) => {
    const component = await mount(<KTableComposedStories.Empty />);

    const empty = component.locator('td.KTable-empty');
    await expect(empty).toHaveText('No data');
    // Spans the actions column and the data columns
    await expect(empty).toHaveAttribute('colspan', '4');

    expect(await component.screenshot()).toMatchSnapshot('KTable.Empty.png');
  });

  test('render story: <KTable.Selectable>', async ({ mount }) => {
    const component = await mount(<KTableComposedStories.Selectable />);

    // Checkbox column first, then actions, then data
    await expect(
      component.locator('thead th:first-child .KCheckbox'),
    ).toHaveCount(1);
    await expect(
      component.locator('tbody tr td:first-child .KCheckbox'),
    ).toHaveCount(3);
    await expect(
      component.locator('tbody tr td:nth-child(2) button'),
    ).toHaveCount(3);
    await expect(column(component, 3)).toHaveText([
      'Background',
      'Logo',
      'Divider',
    ]);

    // Select actions above the table, disabled while nothing is selected
    const buttons = component.locator('.KTable-selectActions button');
    await expect(buttons).toHaveText(['Duplicate', 'Delete']);
    for (const button of await buttons.all())
      await expect(button).toBeDisabled();
    await expect(component.locator('.KTable-selectedCount')).toHaveText(
      '0 selected',
    );

    expect(await component.screenshot()).toMatchSnapshot(
      'KTable.Selectable.png',
    );
  });

  test('select: rows, select all and select actions', async ({ mount }) => {
    const deleted: string[][] = [];
    const changes: string[][] = [];
    const component = await mount(
      <KTableComposedStories.Selectable
        selectActions={[
          {
            iconLeft: 'trash',
            children: 'Delete',
            action: (rows) => deleted.push(rows.map((row) => row.key)),
          },
        ]}
        onSelectedRowsChange={(rows) =>
          changes.push(rows.map((row) => row.key))
        }
      />,
    );
    const rowCheckbox = (n: number) =>
      component.locator('tbody tr').nth(n).locator('.KCheckbox');
    const deleteButton = component.getByRole('button', { name: 'Delete' });

    await rowCheckbox(2).click();
    await rowCheckbox(0).click();
    await expect(deleteButton).toBeEnabled();
    await expect(
      component.locator('tbody tr.KTable-row--selected'),
    ).toHaveCount(2);
    await expect(component.locator('.KTable-selectedCount')).toHaveText(
      '2 selected',
    );

    // Selected rows in body order
    await deleteButton.click();
    await expect.poll(() => deleted).toEqual([['1', '3']]);

    // Head checkbox selects all, then clears all
    const all = component.locator('thead .KCheckbox');
    await all.click();
    await expect(component.locator('thead input')).toBeChecked();
    await all.click();
    await expect(deleteButton).toBeDisabled();
    await expect
      .poll(() => changes)
      .toEqual([['3'], ['1', '3'], ['1', '2', '3'], []]);
  });

  test('render story: <KTable.Preselected>', async ({ mount }) => {
    const component = await mount(<KTableComposedStories.Preselected />);

    await expect(component.locator('tbody input').nth(1)).toBeChecked();
    await expect(component.locator('tbody tr.KTable-row--selected')).toHaveText(
      /Logo/,
    );
    await expect(
      component.getByRole('button', { name: 'Delete' }),
    ).toBeEnabled();
    // Head checkbox, data columns; no actions column
    await expect(component.locator('td.KTable-select')).toHaveCount(3);

    expect(await component.screenshot()).toMatchSnapshot(
      'KTable.Preselected.png',
    );
  });

  test('row double click, not on the checkbox or actions button', async ({
    mount,
  }) => {
    const opened: string[] = [];
    const component = await mount(
      <KTableComposedStories.Selectable
        onRowDoubleClick={(row) => opened.push(row.key)}
      />,
    );
    const row = component.locator('tbody tr').nth(1);

    await row.locator('td').nth(2).dblclick();
    await row.locator('.KCheckbox').dblclick();
    await row.getByRole('button', { name: 'Actions' }).dblclick();
    await component.page().keyboard.press('Escape');
    await expect.poll(() => opened).toEqual(['2']);
  });

  test('render story: <KTable.LongText>', async ({ mount }) => {
    const component = await mount(<KTableComposedStories.LongText />);

    // Head item `style`
    const nameHead = component.locator('thead th').nth(1);
    await expect(nameHead).toHaveAttribute('style', /width: 140px/);

    // Every row is 2 lines high, long text is cut to 2 lines
    const rows = component.locator('tbody tr');
    const heights = await rows.evaluateAll((trs) =>
      trs.map((tr) => tr.getBoundingClientRect().height),
    );
    // Within the 1px border, which collapsed borders share between rows
    expect(Math.abs(heights[0] - heights[1])).toBeLessThanOrEqual(1);
    const longText = rows.nth(0).locator('.KTable-cellText').nth(1);
    const lineHeight = await longText.evaluate((el) =>
      parseFloat(getComputedStyle(el).lineHeight),
    );
    expect((await longText.boundingBox())!.height).toBeLessThanOrEqual(
      2 * lineHeight + 0.5,
    );

    // `title` only on cells whose text does not fit, set on hover
    const longCell = rows.nth(0).locator('td').nth(2);
    await longCell.hover();
    await expect(longCell).toHaveAttribute(
      'title',
      /^Full size rectangle.*accident$/,
    );
    const shortCell = rows.nth(1).locator('td').nth(2);
    await shortCell.hover();
    await expect(shortCell).not.toHaveAttribute('title');

    expect(await component.screenshot()).toMatchSnapshot('KTable.LongText.png');
  });

  test('pagination: same height on every page', async ({ mount }) => {
    const component = await mount(<KTableComposedStories.Paginated />);
    const table = component.locator('.KTable-scroll');
    const height = (await table.boundingBox())!.height;

    // Page 3 of 12 rows by 5 has 2 rows
    await component.getByRole('button', { name: 'Next page' }).click();
    await component.getByRole('button', { name: 'Next page' }).click();
    await expect(component.locator('tbody tr:not(.KTable-filler)')).toHaveCount(
      2,
    );
    await expect(component.locator('tbody tr.KTable-filler')).toHaveCount(3);
    expect((await table.boundingBox())!.height).toBe(height);

    expect(await component.screenshot()).toMatchSnapshot(
      'KTable.PaginatedLastPage.png',
    );
  });
});
