export type KTooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export type KTooltipProps = {
  /** Tooltip text. `\n` starts a new line */
  content: React.ReactNode;
  /** Element the tooltip describes. Hovering or focusing it shows the tooltip */
  children: React.ReactNode;
  /** Preferred side, flipped to the opposite one when it does not fit. Default `top` */
  placement?: KTooltipPlacement;
  /** ms from hover to showing. Focus shows it at once. Default `300` */
  delay?: number;
  /** Never shown */
  disabled?: boolean;
  /** Class of the wrapper around `children` */
  className?: string;
  style?: React.CSSProperties;
};
