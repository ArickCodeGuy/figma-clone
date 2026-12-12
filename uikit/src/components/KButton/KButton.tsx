import { useEffect, useRef } from 'react';
import type { KButtonPresetStyles, KButtonProps, KButtonSizes } from './types';
import './styles.scss';
import { classNameArrayToString } from '../../utils';
import { KBUTTON_ICON_SIZES } from './constants';
import { KButtonIcon } from './components/KButtonIcon/KButtonIcon';
import type { KIconProps } from '../KIcon';
import { KButtonIconParentToKButtonIconProps } from './utils/KButtonIconParentToKIconProps';

export function KButton(props: KButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Focus on mount. A passive effect runs after the parents' layout effects, so a button inside
  // a container that is shown in the same render (e.g. an opening `KModal`) is already focusable.
  // The native `autoFocus` is not used: React applies it while committing, before such a container
  // is shown, and `focus()` on a hidden element does nothing
  useEffect(() => {
    if (!props.autoFocus) return;

    const button = buttonRef.current;
    button?.focus();
    if (!button || document.activeElement === button) return;

    // Still hidden, the container is shown by a later render: retry for a few frames
    let frame = 0;
    let triesLeft = 10;
    const retry = () => {
      button.focus();
      if (document.activeElement !== button && --triesLeft > 0) {
        frame = requestAnimationFrame(retry);
      }
    };
    frame = requestAnimationFrame(retry);
    return () => cancelAnimationFrame(frame);
    // Only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const size: KButtonSizes = props.size ?? 'DEFAULT';
  const presetStyle: KButtonPresetStyles = props.presetStyle ?? 'DEFAULT';

  const className = classNameArrayToString([
    'KButton',
    `KButton--size-${size}`,
    `KButton--preset-style-${presetStyle}`,
    props.disabled ? 'disabled' : '',
    props.className,
  ]);

  const iconSize: KIconProps['size'] = KBUTTON_ICON_SIZES[size];

  return (
    <button
      ref={buttonRef}
      className={className}
      title={props.title}
      type={props.type}
      style={props.style}
      disabled={props.disabled}
      // Lets a container that is shown later (`KModal`) find and focus it
      data-autofocus={props.autoFocus || undefined}
      onClick={(e) => props.onClick?.(e)}
    >
      <KButtonIcon
        {...KButtonIconParentToKButtonIconProps(props.iconLeft, iconSize)}
      />

      {props.children}

      <KButtonIcon
        {...KButtonIconParentToKButtonIconProps(props.iconRight, iconSize)}
      />
    </button>
  );
}

export default KButton;
