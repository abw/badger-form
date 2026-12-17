import { useField } from '../Field/Context.js'
import { inputClasses } from '../Utils.js'

export const TextArea = () => {
  const field = useField()
  const {
    id,
    name,
    value,
    rows=5,
    cols=20,
    disabled,
    tabIndex,
    placeholder,
    autocomplete,
    autoComplete=autocomplete,
    autoFocus,
    minLength,
    maxLength,
    onFocus,
    onBlur,
    // onSelect,
    inputRef,
  } = field
  return (
    <textarea
      id={id}
      ref={inputRef as React.RefObject<HTMLTextAreaElement>}
      className={inputClasses(field)}
      name={name}
      value={String(value ?? '')}
      disabled={disabled}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : tabIndex}
      placeholder={placeholder}
      autoComplete={autoComplete}
      autoFocus={autoFocus}
      minLength={minLength}
      maxLength={maxLength}
      onChange={e => field.onChange(e.target.value)}
      onFocus={onFocus}
      onBlur={onBlur}
      // onSelect={onSelect}
      rows={rows}
      cols={cols}
    />
  )
}

export default TextArea
