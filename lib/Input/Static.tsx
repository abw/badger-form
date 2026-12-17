import { inputClasses, inputAttrs } from '../Utils.js'
import { useFieldOr } from '../Field/Context.js'
import { INPUT, NO_HOVER } from '../Constants.js'
import { FieldPartProps } from '../Field/types.js'

export const Static = ({ field: given }: FieldPartProps) => {
  const field = useFieldOr(given)
  const {
    value,
    disabled
  } = field
  const attrs = inputAttrs(field)

  return (
    <div
      className={inputClasses(field, INPUT, NO_HOVER, { disabled })}
      {...attrs}
    >
      {String(value ?? '')}
    </div>
  )
}

export default Static
