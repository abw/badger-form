import { classes, inputAttrs, inputClasses } from '../Utils.js'
import { useFieldOr } from '../Field/Context.js'
import { FieldPartProps } from '../Field/types.js'

export const Checkbox = ({ field: given }: FieldPartProps) => {
  const field=useFieldOr(given)
  const {
    id,
    text,
    value,
    disabled,
    tabIndex,
    inline,
    border,
    labelClass,
    type='checkbox',
    switch: isSwitch,
    round,
    square,
    inputRef,
    onChange,
    handler
  } = field
  const attrs = inputAttrs(field)
  const labelClassName = classes(
    'checkbox', labelClass,
    { inline, border }
  )

  return (
    <label htmlFor={id} className={labelClassName}>
      <input
        type={type}
        ref={inputRef as React.RefObject<HTMLInputElement>}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : tabIndex}
        onChange={handler ? handler(field) : e => onChange(e.target.checked)}
        className={inputClasses(field, { round, square })}
        {...attrs}
        checked={Boolean(value)}
        role={isSwitch ? 'switch' : ''}
      />
      {text}
    </label>
  )
}

export default Checkbox

