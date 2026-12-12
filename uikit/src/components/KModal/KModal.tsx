import type { KModalProps } from './types';
import './styles.scss';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimationApplier } from '../../utils/AnimationApplier';
import { KButton } from '../index';
import { classNameArrayToString } from '../../utils';

/**
 * Open modals, in the order they were opened. `Escape` closes only the last one,
 * so a modal opened from another one is closed first
 */
const openModals: symbol[] = [];

/** Elements focused when the modal is shown. `KButton`, `KInput` and `KTextarea` with
 * `autoFocus` set `data-autofocus`: React does not render the `autofocus` attribute itself */
const AUTOFOCUS_SELECTOR = '[data-autofocus], [autofocus]';

export function KModal(props: KModalProps) {
  const [modalId] = useState(() => Symbol('KModal'));
  // Latest `close`, so the `Escape` listener is not re-added on every render
  const closeRef = useRef(props.close);
  closeRef.current = props.close;

  const animation = useRef<AnimationApplier>(null);
  const el = useRef<HTMLDivElement>(null);

  // A modal mounted closed is hidden from its first render. Without it the wrapper was painted
  // visible for a frame before the effect hid it. Computed once: React never rewrites the
  // `className` attribute afterwards, so it does not fight the classes `AnimationApplier` sets
  const [initialHiddenClass] = useState(() =>
    props.isShown === false ? 'ANIMATION_OUT_END' : undefined,
  );

  // Layout effect, so the first `isShown` is applied before the browser paints.
  // The applier is created here too, so the first value (mounted open or closed) is applied,
  // not only later changes
  useLayoutEffect(() => {
    animation.current ??= new AnimationApplier(300, el.current!);
    if (props.isShown === undefined) return;

    animation.current.animate(props.isShown);
  }, [props.isShown]);

  useEffect(() => {
    if (!props.isShown) return;

    openModals.push(modalId);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (openModals.at(-1) !== modalId) return;
      e.preventDefault();
      closeRef.current?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      openModals.splice(openModals.indexOf(modalId), 1);
    };
  }, [props.isShown, modalId]);

  // Focus the first `autoFocus` element on every show, also when the content stayed mounted
  // while the modal was closed. Passive effect: runs after the layout effect above made the
  // wrapper visible, an element inside a `display: none` one can not take focus
  useEffect(() => {
    if (!props.isShown) return;
    el.current
      ?.querySelector<HTMLElement>(`.KModal :is(${AUTOFOCUS_SELECTOR})`)
      ?.focus();
  }, [props.isShown]);

  function close() {
    if (!props.isShown) return;

    props.close?.();
  }

  const className = classNameArrayToString(['KModal', props.className]);

  return (
    <div
      className={classNameArrayToString(['KModalWrapper', initialHiddenClass])}
      ref={el}
    >
      <div className="KModalBackground" onClick={close} />
      <div className={className} style={props.style}>
        <KButton
          size="MINI"
          iconLeft="x"
          type="button"
          presetStyle="SECONDARY-TRANSPARENT"
          className="KModalClose"
          onClick={close}
        />
        {props.children}
      </div>
    </div>
  );
}

export default KModal;
