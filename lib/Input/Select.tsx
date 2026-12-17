import { inputAttrs, inputClasses, selectValue, valueOption } from '../Utils.js'
import { useFieldOr } from '../Field/Context.js'
import { isBoolean } from '@abw/badger-utils'
import { FieldPartProps } from '../Field/types.js'

export const Select = ({ field: given }: FieldPartProps) => {
  const field = useFieldOr(given)
  const {
    value,
    placeholder,
    disabled,
    tabIndex,
    inputRef,
    required,
    onChange,
    options=[],
    optionClass='option',
    handler,
  } = field
  const attrs = inputAttrs(field)
  // a boolean value is matched against boolean options when there are any,
  // otherwise selectValue() maps it to 1 or 0
  const hasBooleanOption = isBoolean(value) && options.some(
    option => (valueOption(option).value as unknown) === value
  )

  return (
    <select
      ref={inputRef as React.RefObject<HTMLSelectElement>}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : tabIndex}
      className={inputClasses(field)}
      onChange={handler ? handler(field) : e => onChange(e.target.value)}
      {...attrs}
      value={hasBooleanOption ? String(value) : selectValue(value)}
      required={required || Boolean(placeholder)}  // allows styling via :invalid for placeholder
    >
      { Boolean(placeholder) &&
        <option value="" hidden disabled>{placeholder}</option>
      }
      { options.map(
        option => {
          option = valueOption(option)
          return (
            <option
              key={option.value}
              className={optionClass}
              value={option.value ?? undefined}
              disabled={option.disabled}
            >
              {option.text}
            </option>
          )
        }
      )}
    </select>
  )
}

export default Select
