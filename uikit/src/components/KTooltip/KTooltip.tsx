import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { classNameArrayToString } from '../../utils';
import type { KTooltipPlacement, KTooltipProps } from './types';
import './styles.scss';

/** Space between the element and the tooltip, and between the tooltip and the window edge */
const GAP = 6;

const OPPOSITE: Record<KTooltipPlacement, KTooltipPlacement> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

type Position = { top: number; left: number; placement: KTooltipPlacement };

function positionFor(
  anchor: DOMRect,
  tip: DOMRect,
  placement: KTooltipPlacement,
): { top: number; left: number } {
  switch (placement) {
    case 'top':
      return {
        top: anchor.top - tip.height - GAP,
        left: anchor.left + (anchor.width - tip.width) / 2,
      };
    case 'bottom':
      return {
        top: anchor.bottom + GAP,
        left: anchor.left + (anchor.width - tip.width) / 2,
      };
    case 'left':
      return {
        top: anchor.top + (anchor.height - tip.height) / 2,
        left: anchor.left - tip.width - GAP,
      };
    case 'right':
      return {
        top: anchor.top + (anchor.height - tip.height) / 2,
        left: anchor.right + GAP,
      };
  }
}

function fits(pos: { top: number; left: number }, tip: DOMRect): boolean {
  return (
    pos.top >= GAP &&
    pos.left >= GAP &&
    pos.top + tip.height <= window.innerHeight - GAP &&
    pos.left + tip.width <= window.innerWidth - GAP
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

/** Preferred side if it fits, else the opposite one if that fits, then kept inside the window */
function computePosition(
  anchor: DOMRect,
  tip: DOMRect,
  preferred: KTooltipPlacement,
): Position {
  let placement = preferred;
  let pos = positionFor(anchor, tip, placement);
  if (!fits(pos, tip)) {
    const flipped = positionFor(anchor, tip, OPPOSITE[preferred]);
    if (fits(flipped, tip)) {
      placement = OPPOSITE[preferred];
      pos = flipped;
    }
  }
  return {
    placement,
    top: clamp(pos.top, GAP, window.innerHeight - tip.height - GAP),
    left: clamp(pos.left, GAP, window.innerWidth - tip.width - GAP),
  };
}

/**
 * Shows `content` next to `children` on hover (after `delay`) and on keyboard focus.
 * Hidden on leave, blur and `Escape`. Follows the element on scroll and resize.
 *
 * Rendered in `document.body`, so `overflow: hidden` parents do not cut it.
 * The first element inside gets `aria-describedby` pointing at the tooltip.
 */
export function KTooltip(props: KTooltipProps) {
  const placement = props.placement ?? 'top';
  const delay = props.delay ?? 300;
  const id = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  // Kept apart, so leaving with the mouse does not hide it while focused, and the other way round
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [position, setPosition] = useState<Position>();

  const isShown =
    (isHovered || isFocused) && !props.disabled && props.content != null;

  function clearTimer(): void {
    window.clearTimeout(timer.current);
    timer.current = undefined;
  }

  function handleMouseEnter(): void {
    clearTimer();
    if (delay <= 0) setIsHovered(true);
    else timer.current = window.setTimeout(() => setIsHovered(true), delay);
  }

  function handleMouseLeave(): void {
    clearTimer();
    setIsHovered(false);
  }

  function handleFocus(e: React.FocusEvent): void {
    // Only keyboard focus: a click focuses too, and the hover already handles the mouse
    if ((e.target as HTMLElement).matches(':focus-visible')) setIsFocused(true);
  }

  useEffect(() => {
    if (!isShown) setPosition(undefined);
  }, [isShown]);

  useEffect(() => clearTimer, []);

  // Screen readers read the tooltip with the element it describes
  useEffect(() => {
    const target = anchorRef.current?.firstElementChild;
    if (!target || !isShown) return;
    const previous = target.getAttribute('aria-describedby');
    target.setAttribute(
      'aria-describedby',
      previous ? `${previous} ${id}` : id,
    );
    return () => {
      if (previous) target.setAttribute('aria-describedby', previous);
      else target.removeAttribute('aria-describedby');
    };
  }, [id, isShown]);

  // Measured before paint: the tooltip is rendered hidden first, then placed
  useLayoutEffect(() => {
    if (!isShown) return;
    const update = () => {
      if (!anchorRef.current || !tipRef.current) return;
      setPosition(
        computePosition(
          anchorRef.current.getBoundingClientRect(),
          tipRef.current.getBoundingClientRect(),
          placement,
        ),
      );
    };
    update();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      window.clearTimeout(timer.current);
      setIsHovered(false);
      setIsFocused(false);
    };
    window.addEventListener('keydown', onKeyDown);
    // `position: fixed`: follows the element when anything scrolls or the window resizes
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [isShown, placement, props.content]);

  return (
    <span
      ref={anchorRef}
      className={classNameArrayToString(['KTooltipAnchor', props.className])}
      style={props.style}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={() => setIsFocused(false)}
    >
      {props.children}
      {isShown
        ? createPortal(
            <div
              ref={tipRef}
              id={id}
              role="tooltip"
              className={classNameArrayToString([
                'KTooltip',
                position ? `KTooltip--${position.placement}` : undefined,
              ])}
              style={
                position
                  ? { top: position.top, left: position.left }
                  : { visibility: 'hidden', top: 0, left: 0 }
              }
            >
              {props.content}
            </div>,
            document.body,
          )
        : null}
    </span>
  );
}

export default KTooltip;
