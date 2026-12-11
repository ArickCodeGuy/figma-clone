import { useEffect, useMemo, useState } from 'react';
import type {
  KTableBodyItem,
  KTableCellContent,
  KTableHeadItem,
  KTableProps,
  KTableSort,
} from './types';
import './styles.scss';
import { classNameArrayToString } from '../../utils';
import { KButton } from '../KButton';
import { KIcon } from '../KIcon';
import { KCheckbox } from '../KCheckbox';
import { KTableActionsPopup } from './KTableActionsPopup';
import { nextSort, sortRows } from './sortRows';

function cellText(content: KTableCellContent): string | number {
  // `0` is a value, only null / undefined are empty
  return content ?? '';
}

type OpenActions<K extends string> = {
  row: KTableBodyItem<K>;
  anchor: HTMLElement;
};

/**
 * Cell text is cut to 2 lines. The full text goes to `title` only when it does not fit,
 * checked on hover, so the layout is measured only for the hovered cell
 */
function updateCellTitle(e: React.MouseEvent<HTMLTableCellElement>): void {
  const cell = e.currentTarget;
  const text = cell.firstElementChild as HTMLElement | null;
  if (!text) return;

  const isCut =
    text.scrollHeight > text.clientHeight + 1 ||
    text.scrollWidth > text.clientWidth + 1;
  if (isCut) cell.title = text.textContent ?? '';
  else cell.removeAttribute('title');
}

/**
 * Table: `head` defines the columns by `key`, each `body` row fills them by the same key.
 * - `actions` - first column, a button per row opens a popup with them
 * - head text click - sorts by that column and calls `headTextClick`
 * - `pageSize` - shows that many rows per page with pagination below
 * - `selectable` - checkbox column first, `selectActions` act on the checked rows
 */
export function KTable<K extends string = string>(props: KTableProps<K>) {
  const actions = props.actions ?? [];
  const hasActions = actions.length > 0;

  const [sort, setSort] = useState<KTableSort<K> | null>(
    props.defaultSort ?? null,
  );
  const [page, setPage] = useState(1);
  const [openActions, setOpenActions] = useState<OpenActions<K>>();

  const selectable = !!props.selectable;
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(
    () => new Set((props.selectedRows ?? []).map((row) => row.key)),
  );
  useEffect(() => {
    if (props.selectedRows) {
      setSelectedKeys(new Set(props.selectedRows.map((row) => row.key)));
    }
  }, [props.selectedRows]);

  // Rows removed from `body` drop out of the selection
  const selectedRows = useMemo(
    () => props.body.filter((row) => selectedKeys.has(row.key)),
    [props.body, selectedKeys],
  );

  function updateSelection(next: Set<string>): void {
    setSelectedKeys(next);
    props.onSelectedRowsChange?.(props.body.filter((row) => next.has(row.key)));
  }

  function toggleRow(row: KTableBodyItem<K>, checked: boolean): void {
    const next = new Set(selectedKeys);
    if (checked) next.add(row.key);
    else next.delete(row.key);
    updateSelection(next);
  }

  const rows = useMemo(() => sortRows(props.body, sort), [props.body, sort]);

  const pageSize = props.pageSize && props.pageSize > 0 ? props.pageSize : 0;
  const pagesCount = pageSize
    ? Math.max(1, Math.ceil(rows.length / pageSize))
    : 1;
  const visibleRows = pageSize
    ? rows.slice((page - 1) * pageSize, page * pageSize)
    : rows;

  function changePage(next: number): void {
    const clamped = Math.min(Math.max(1, next), pagesCount);
    if (clamped === page) return;
    setPage(clamped);
    setOpenActions(undefined);
    props.onPageChange?.(clamped);
  }

  // Rows were removed and the current page no longer exists
  useEffect(() => {
    if (page > pagesCount) changePage(pagesCount);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagesCount]);

  const isPageSelected =
    visibleRows.length > 0 &&
    visibleRows.every((row) => selectedKeys.has(row.key));

  /** Head checkbox: (un)selects the rows of the current page, keeps the others */
  function togglePage(checked: boolean): void {
    const next = new Set(selectedKeys);
    for (const row of visibleRows) {
      if (checked) next.add(row.key);
      else next.delete(row.key);
    }
    updateSelection(next);
  }

  function handleRowDoubleClick(
    row: KTableBodyItem<K>,
    e: React.MouseEvent<HTMLTableRowElement>,
  ): void {
    // Double clicking the checkbox or the actions button is not opening the row
    if ((e.target as HTMLElement).closest('button, input, label, a')) return;
    props.onRowDoubleClick?.(row);
  }

  function handleHeadTextClick(column: KTableHeadItem<K>): void {
    let next = sort;
    if (column.sortable !== false) {
      next = nextSort(sort, column.key);
      setSort(next);
      // A new order starts from its first rows
      changePage(1);
    }
    props.headTextClick?.(column, next);
  }

  function toggleActions(
    row: KTableBodyItem<K>,
    e: React.MouseEvent<HTMLButtonElement>,
  ): void {
    const anchor = e.currentTarget;
    setOpenActions((open) =>
      open?.row.key === row.key ? undefined : { row, anchor },
    );
  }

  const columnsCount =
    props.head.length + (hasActions ? 1 : 0) + (selectable ? 1 : 0);
  const selectActions = props.selectActions ?? [];

  const hasPagination = !!pageSize && rows.length > pageSize;
  const fillerRowsCount = hasPagination
    ? pageSize - Math.max(visibleRows.length, 1)
    : 0;
  const classNames = classNameArrayToString(['KTable', props.className]);

  return (
    <div className={classNames} style={props.style}>
      {selectActions.length ? (
        <div className="KTable-selectActions">
          {selectActions.map((selectAction, idx) => (
            <KButton
              key={selectAction.title ?? idx}
              type="button"
              presetStyle="SECONDARY"
              iconLeft={selectAction.iconLeft}
              title={selectAction.title}
              disabled={!selectedRows.length}
              onClick={() => selectAction.action(selectedRows)}
            >
              {selectAction.children}
            </KButton>
          ))}
          {selectable ? (
            <span className="KTable-selectedCount" aria-live="polite">
              {selectedRows.length} selected
            </span>
          ) : null}
        </div>
      ) : null}
      {/* Scrolls sideways instead of overflowing on narrow screens */}
      <div className="KTable-scroll">
        <table className="KTable-table">
          <thead>
            <tr>
              {selectable ? (
                <th className="KTable-select" scope="col">
                  <KCheckbox
                    checked={isPageSelected}
                    disabled={!visibleRows.length}
                    title="Select all on this page"
                    onChange={togglePage}
                  />
                </th>
              ) : null}
              {hasActions ? (
                <th className="KTable-actions" scope="col">
                  <span className="KTable-visuallyHidden">Actions</span>
                </th>
              ) : null}
              {props.head.map((column) => {
                const direction =
                  sort?.key === column.key ? sort.direction : undefined;
                const isSortable = column.sortable !== false;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    style={column.style}
                    aria-sort={
                      direction === 'asc'
                        ? 'ascending'
                        : direction === 'desc'
                          ? 'descending'
                          : undefined
                    }
                  >
                    {/* Only the text is clickable, not the whole cell */}
                    <button
                      type="button"
                      className={classNameArrayToString([
                        'KTable-headText',
                        isSortable ? 'KTable-headText--sortable' : undefined,
                      ])}
                      onClick={() => handleHeadTextClick(column)}
                    >
                      <span>{cellText(column.content)}</span>
                      {isSortable ? (
                        <span
                          className={classNameArrayToString([
                            'KTable-sortIcon',
                            direction ? 'KTable-sortIcon--active' : undefined,
                          ])}
                          aria-hidden="true"
                        >
                          <KIcon
                            name={
                              direction === 'asc'
                                ? 'sort-up'
                                : direction === 'desc'
                                  ? 'sort-down'
                                  : 'sort'
                            }
                            size={12}
                          />
                        </span>
                      ) : null}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visibleRows.length ? (
              visibleRows.map((row) => (
                <tr
                  key={row.key}
                  className={classNameArrayToString([
                    selectedKeys.has(row.key)
                      ? 'KTable-row--selected'
                      : undefined,
                    props.onRowDoubleClick
                      ? 'KTable-row--clickable'
                      : undefined,
                  ])}
                  aria-selected={
                    selectable ? selectedKeys.has(row.key) : undefined
                  }
                  onDoubleClick={(e) => handleRowDoubleClick(row, e)}
                >
                  {selectable ? (
                    <td className="KTable-select">
                      <KCheckbox
                        checked={selectedKeys.has(row.key)}
                        title="Select row"
                        onChange={(checked) => toggleRow(row, checked)}
                      />
                    </td>
                  ) : null}
                  {hasActions ? (
                    <td className="KTable-actions">
                      <KButton
                        className={classNameArrayToString([
                          'KTable-actionsButton',
                          openActions?.row.key === row.key
                            ? 'hover'
                            : undefined,
                        ])}
                        type="button"
                        size="MINI"
                        presetStyle="SECONDARY-TRANSPARENT"
                        iconLeft="ellipsis-vertical"
                        title="Actions"
                        onClick={(e) => toggleActions(row, e)}
                      />
                    </td>
                  ) : null}
                  {props.head.map((column) => (
                    <td key={column.key} onMouseEnter={updateCellTitle}>
                      <div className="KTable-cellText">
                        {cellText(row.content[column.key])}
                      </div>
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td className="KTable-empty" colSpan={columnsCount || 1}>
                  {props.emptyText ?? 'No data'}
                </td>
              </tr>
            )}
            {/* Keeps the height of a full page on the last one */}
            {Array.from({ length: fillerRowsCount }, (_, idx) => (
              <tr
                key={`filler-${idx}`}
                className="KTable-filler"
                aria-hidden="true"
              >
                <td colSpan={columnsCount || 1} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hasPagination ? (
        <nav className="KTable-pagination" aria-label="Pagination">
          <span className="KTable-paginationInfo">
            {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, rows.length)}{' '}
            of {rows.length}
          </span>
          <KButton
            type="button"
            size="MINI"
            presetStyle="SECONDARY"
            iconLeft="chevron-left"
            title="Previous page"
            disabled={page <= 1}
            onClick={() => changePage(page - 1)}
          />
          <span className="KTable-paginationPage" aria-live="polite">
            {page} / {pagesCount}
          </span>
          <KButton
            type="button"
            size="MINI"
            presetStyle="SECONDARY"
            iconLeft="chevron-right"
            title="Next page"
            disabled={page >= pagesCount}
            onClick={() => changePage(page + 1)}
          />
        </nav>
      ) : null}

      {openActions ? (
        <KTableActionsPopup
          row={openActions.row}
          actions={actions}
          anchor={openActions.anchor}
          close={() => setOpenActions(undefined)}
        />
      ) : null}
    </div>
  );
}

export default KTable;
