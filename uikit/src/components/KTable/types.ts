import type { KButtonProps } from '../KButton';
import type { KIconNames } from '../KIcon/iconNames';

export type KTableCellContent = string | number | undefined | null;

/** Column. `K` is the union of column keys, e.g. `'name' | 'size'` */
export type KTableHeadItem<K extends string = string> = {
  /** Unique key of the column, rows use it to fill their cells */
  key: K;
  content: KTableCellContent;
  /** Clicking the head text sorts by this column. Default `true` */
  sortable?: boolean;
  /** Style of the head cell, e.g. `{ width: 120 }` sets the column width */
  style?: React.CSSProperties;
};

export type KTableHead<K extends string = string> = KTableHeadItem<K>[];

/** Row */
export type KTableBodyItem<K extends string = string> = {
  /** Unique key of the row */
  key: string;
  /** Cell per column key. A missing key renders an empty cell */
  content: Partial<Record<K, KTableCellContent>>;
};

export type KTableBody<K extends string = string> = KTableBodyItem<K>[];

/** Item of the actions popup, opened from the first column of every row */
export type KTableAction<K extends string = string> = {
  icon?: KIconNames;
  title: string;
  action?: (item: KTableBodyItem<K>) => void;
};

export type KTableSortDirection = 'asc' | 'desc';

export type KTableSort<K extends string = string> = {
  key: K;
  direction: KTableSortDirection;
};

export type KTableSelectAction<K extends string = string> = Pick<
  KButtonProps,
  'iconLeft' | 'children' | 'title'
> & {
  action: (item: KTableBodyItem<K>[]) => void;
};

export type KTableProps<K extends string = string> = {
  head: KTableHead<K>;
  body: KTableBody<K>;
  actions?: KTableAction<K>[];
  /**
   * Click on the text of a head cell (not the rest of the cell).
   * Sortable columns cycle ascending, descending, unsorted; `sort` is the new state
   */
  headTextClick?: (item: KTableHeadItem<K>, sort: KTableSort<K> | null) => void;
  /** Initial sorting */
  defaultSort?: KTableSort<K>;
  /** Rows per page. Without it all rows are shown and there is no pagination */
  pageSize?: number;
  /** Called with the new 1-based page */
  onPageChange?: (page: number) => void;
  /** Shown instead of rows when `body` is empty. Default `No data` */
  emptyText?: string;
  className?: string;
  style?: React.CSSProperties;
  /** Double click on a row, not on its checkbox or actions button */
  onRowDoubleClick?: (item: KTableBodyItem<K>) => void;
  /** Adds a checkbox column first, the head checkbox selects the rows of the current page */
  selectable?: boolean;
  /** Selected rows, matched by `key`. The table updates it itself and reports changes */
  selectedRows?: KTableBodyItem<K>[];
  /** Called with all selected rows, in `body` order, whenever the selection changes */
  onSelectedRowsChange?: (rows: KTableBodyItem<K>[]) => void;
  /** Buttons above the table, called with the selected rows. Disabled while none are selected */
  selectActions?: KTableSelectAction<K>[];
};
