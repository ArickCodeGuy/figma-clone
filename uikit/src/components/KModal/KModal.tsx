import type { KModalProps } from './types';
import './styles.scss';
import { useLayoutEffect, useRef, useState } from 'react';
import { AnimationApplier } from '../../utils/AnimationApplier';
import { KButton } from '../index';
import { classNameArrayToString } from '../../utils';

export function KModal(props: KModalProps) {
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
