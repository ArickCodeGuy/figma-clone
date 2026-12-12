export type KTextareaValue = string;

export type KTextareaProps = {
  /** Lines are separated by `\n` */
  value: KTextareaValue;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** Shown while the field is empty */
  placeholder?: string;
  /** Text above the field */
  label?: string;
  /** Visible lines. With `autoResize` the minimum height. Default `3` */
  rows?: number;
  /** Grows with the text, up to `maxRows` lines, then scrolls */
  autoResize?: boolean;
  /** With `autoResize`, the most lines shown before it scrolls. Default `10` */
  maxRows?: number;
  maxLength?: number;
  className?: string;
  style?: React.CSSProperties;
  /** Extra attributes for the inner `<textarea>` (aria-*, handlers). Props above take priority */
  textareaProps?: Omit<
    React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    | 'value'
    | 'placeholder'
    | 'disabled'
    | 'readOnly'
    | 'required'
    | 'rows'
    | 'maxLength'
    | 'onInput'
    | 'onChange'
  >;
  onInput?: (value: KTextareaValue) => void;
  onChange?: (value: KTextareaValue) => void;
};
