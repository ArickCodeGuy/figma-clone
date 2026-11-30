import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { KTableAction, KTableBodyItem } from './types';
import { KButton } from '../KButton';

const GAP = 4;

type KTableActionsPopupProps<K extends string> = {
  row: KTableBodyItem<K>;
  actions: KTableAction<K>[];
  /** Button that opened the popup. The popup sits to its right */
  anchor: HTMLElement;
  close: () => void;
};

/**
 * List of `actions` for one row, to the right of the button that opened it.
 * Rendered into `body` with `position: fixed`, so the table's scroll container
 * can't clip it. Closes on an action, a click outside, `Escape`, scroll and resize
 */
export function KTableActionsPopup<K extends string>(
  props: KTableActionsPopupProps<K>,
) {
  const popup = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number }>();

  useLayoutEffect(() => {
    const anchorRect = props.anchor.getBoundingClientRect();
    const popupRect = popup.current!.getBoundingClientRect();

    let left = anchorRect.right + GAP;
    // No room on the right: open to the left of the button instead
    if (left + popupRect.width > window.innerWidth) {
      left = Math.max(GAP, anchorRect.left - GAP - popupRect.width);
    }
    const top = Math.max(
      GAP,
      Math.min(anchorRect.top, window.innerHeight - popupRect.height - GAP),
    );
    setPosition({ top, left });
  }, [props.anchor]);

  useEffect(() => {
    popup.current?.querySelector('button')?.focus();

    function handlePointerDown(e: PointerEvent) {
      const target = e.target as Node;
      // The anchor toggles the popup itself
      if (!popup.current?.contains(target) && !props.anchor.contains(target)) {
        props.close();
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      props.close();
      props.anchor.focus();
    }
    // The popup is fixed, it would stay behind when the page scrolls
    function handleMove() {
      props.close();
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleMove, true);
    window.addEventListener('resize', handleMove);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleMove, true);
      window.removeEventListener('resize', handleMove);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.anchor]);

  return createPortal(
    <div
      ref={popup}
      className="KTableActionsPopup"
      role="menu"
      style={{
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        // Measured before it is shown, so it never flashes at 0,0
        visibility: position ? 'visible' : 'hidden',
      }}
    >
      {props.actions.map((action) => (
        <KButton
          key={action.title}
          className="KTableActionsPopup-item"
          type="button"
          presetStyle="SECONDARY-TRANSPARENT"
          iconLeft={action.icon}
          onClick={() => {
            props.close();
            action.action?.(props.row);
          }}
        >
          {action.title}
        </KButton>
      ))}
    </div>,
    document.body,
  );
}
