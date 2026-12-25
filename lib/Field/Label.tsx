import { useFieldOr } from './Context.js'
import { REQUIRED, OPTIONAL } from '../Constants.js'
import { FieldPartProps, LabelCSSProperties } from './types.js'

export const Label = ({ field: given }: FieldPartProps) => {
  const {
    label, labelClass, id,
    required, showRequired, requiredLabel,
    optional, showOptional, optionalLabel
  } = useFieldOr(given)
  const showingRequired = showRequired && required
  const showingOptional = showOptional  && (optional || ! required)
  const hasLabel        = label || showRequired || showOptional

  const style: LabelCSSProperties = { }
  if (showingRequired && requiredLabel !== REQUIRED) {
    style['--required-text'] = `"${requiredLabel}"`
  }
  if (showingOptional && optionalLabel !== OPTIONAL) {
    style['--optional-text'] = `"${optionalLabel}"`
  }

  return hasLabel &&
    <label htmlFor={id} className={labelClass} style={style}>
      {label||<span>&nbsp;</span>}
    </label>
}

export default Label
