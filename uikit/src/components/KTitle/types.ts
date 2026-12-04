import type { KButtonProps } from '../KButton';

export type KTitleAction = Pick<KButtonProps, 'iconLeft' | 'onClick' | 'title'>;

export type KTitleProps = {
  children?: React.ReactNode;
  actions?: KTitleAction[];
  style?: React.CSSProperties;
};
