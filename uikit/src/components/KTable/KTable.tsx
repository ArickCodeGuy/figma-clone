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
 * Table: `head` defines the columns by `key`, each `body` row fills them by the same key.
 * - `actions` - first column, a button per row opens a popup with them
 * - head text click - sorts by that column and calls `headTextClick`
 * - `pageSize` - shows that many rows per page with pagination below
 */
export function KTable<K extends string = string>(props: KTableProps<K>) {
  const actions = props.actions ?? [];
  const hasActions = actions.length > 0;

  const [sort, setSort] = useState<KTableSort<K> | null>(
    props.defaultSort ?? null,
  );
  const [page, setPage] = useState(1);
  const [openActions, setOpenActions] = useState<OpenActions<K>>();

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

  const columnsCount = props.head.length + (hasActions ? 1 : 0);
  const classNames = classNameArrayToString(['KTable', props.className]);

  return (
    <div className={classNames} style={props.style}>
      {/* Scrolls sideways instead of overflowing on narrow screens */}
      <div className="KTable-scroll">
        <table className="KTable-table">
          <thead>
            <tr>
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
                <tr key={row.key}>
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
                    <td key={column.key}>
                      {cellText(row.content[column.key])}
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
          </tbody>
        </table>
      </div>

      {pageSize && rows.length > pageSize ? (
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
