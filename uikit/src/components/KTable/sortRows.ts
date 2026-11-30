import type {
  KTableBodyItem,
  KTableCellContent,
  KTableSort,
  KTableSortDirection,
} from './types';

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: 'base',
});

function isEmpty(value: KTableCellContent): value is null | undefined | '' {
  return value === null || value === undefined || value === '';
}

/** Numbers by value, strings naturally (`item 2` before `item 10`) */
function compareValues(a: KTableCellContent, b: KTableCellContent): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return collator.compare(String(a), String(b));
}

/**
 * Copy of `rows` sorted by `sort`. Empty cells always go last, whatever the direction.
 * Stable: equal rows keep their order
 */
export function sortRows<K extends string>(
  rows: KTableBodyItem<K>[],
  sort: KTableSort<K> | null,
): KTableBodyItem<K>[] {
  if (!sort) return rows;

  const sign = sort.direction === 'asc' ? 1 : -1;
  return [...rows].sort((rowA, rowB) => {
    const a = rowA.content[sort.key];
    const b = rowB.content[sort.key];

    if (isEmpty(a) || isEmpty(b)) {
      return Number(isEmpty(a)) - Number(isEmpty(b));
    }
    return sign * compareValues(a, b);
  });
}

/** Ascending, descending, unsorted, ascending... A new column starts ascending */
export function nextSort<K extends string>(
  sort: KTableSort<K> | null,
  key: K,
): KTableSort<K> | null {
  if (sort?.key !== key) return { key, direction: 'asc' };

  const next: Record<KTableSortDirection, KTableSortDirection | null> = {
    asc: 'desc',
    desc: null,
  };
  const direction = next[sort.direction];
  return direction ? { key, direction } : null;
}
