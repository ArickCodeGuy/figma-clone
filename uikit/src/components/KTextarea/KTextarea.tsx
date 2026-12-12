import { useEffect, useState } from 'react';
import { classNameArrayToString } from '../../utils';
import type { KTextareaProps, KTextareaValue } from './types';
import './styles.scss';

/**
 * Multi-line text field. `Enter` adds a line break, the value keeps them as `\n`
 * (Windows `\r\n` from pasted text is normalized too).
 */
export function KTextarea(props: KTextareaProps) {
  const rows = props.rows ?? 3;
  const maxRows = Math.max(props.maxRows ?? 10, rows);
  const [value, setValue] = useState<KTextareaValue>(props.value);
  useEffect(() => {
    setValue(props.value);
  }, [props.value]);

  const classNames = classNameArrayToString([
    'KTextarea',
    props.autoResize ? 'KTextarea--auto-resize' : undefined,
    props.className,
  ]);

  function handleInput(e: React.FormEvent<HTMLTextAreaElement>): void {
    if (props.readOnly) return;

    const next = e.currentTarget.value.replace(/\r\n?/g, '\n');
    setValue(next);
    props.onInput?.(next);
    props.onChange?.(next);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>): void {
    props.textareaProps?.onKeyDown?.(e);
    // A parent form or shortcut must not take `Enter` away from the line break
    if (e.key === 'Enter') e.stopPropagation();
  }

  const requiredString = props.required ? ' *' : '';

  return (
    <label
      className={classNames}
      style={
        {
          '--k-textarea-rows': rows,
          '--k-textarea-max-rows': maxRows,
          ...props.style,
        } as React.CSSProperties
      }
    >
      {props.label && (
        <div className="KTextarea-label">{props.label + requiredString}</div>
      )}
      <textarea
        {...props.textareaProps}
        // Lets a container that is shown later (`KModal`) find and focus it
        data-autofocus={props.textareaProps?.autoFocus || undefined}
        value={value}
        rows={rows}
        required={props.required}
        placeholder={props.placeholder}
        disabled={props.disabled}
        readOnly={props.readOnly}
        maxLength={props.maxLength}
        onInput={handleInput}
        // Controlled through `onInput`, React warns without `onChange`
        onChange={() => undefined}
        onKeyDown={handleKeyDown}
      />
    </label>
  );
}

export default KTextarea;
