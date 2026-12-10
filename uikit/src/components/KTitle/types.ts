import type { KButtonProps } from '../KButton';
import type { KButtonPresetStyles } from '../KButton/types';

export type KTitleAction = Pick<
  KButtonProps,
  'iconLeft' | 'onClick' | 'title' | 'presetStyle'
>;

export type KTitleProps = {
  children?: React.ReactNode;
  actions?: KTitleAction[];
  /** `presetStyle` of action buttons without their own `presetStyle`. Default `DEFAULT` */
  actionsPresetStyle?: KButtonPresetStyles;
  className?: string;
  style?: React.CSSProperties;
};
