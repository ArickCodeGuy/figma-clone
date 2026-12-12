export type KModalProps = {
  className?: string;
  style?: React.CSSProperties;
  isShown?: boolean;
  children?: React.ReactNode;
  /** Called by the close button, a click on the background and `Escape` */
  close?: () => void;
};
