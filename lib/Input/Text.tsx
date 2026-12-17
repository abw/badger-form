import { inputClasses, inputAttrs } from '../Utils.js'
import { useFieldOr } from '../Field/Context.js'
import { TEXT } from '../Constants.js'
import { FieldPartProps } from '../Field/types.js'

export const Text = ({ field: given }: FieldPartProps) => {
  const field = useFieldOr(given)
  const {
    type=TEXT,
    disabled,
    tabIndex,
    inputRef,
    onFocus,
    onBlur,
    handler,
  } = field
  const attrs = inputAttrs(field)

  return (
    <input
      type={type}
      ref={inputRef as React.RefObject<HTMLInputElement>}
      className={inputClasses(field)}
      aria-disabled={disabled}
      // aria-invalid, aria-required
      tabIndex={disabled ? -1 : tabIndex}
      onFocus={onFocus}
      onBlur={onBlur}
      onChange={handler ? handler(field) : e => field.onChange(e.target.value)}
      {...attrs}
    />
  )
}

export default Text

