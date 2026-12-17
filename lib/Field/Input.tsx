import Inputs from './Inputs.js'
import { getInputType } from '../Input/index.js'
import { useFieldOr } from './Context.js'
import { hasValue } from '@abw/badger-utils'
import { RADIO, TEXT } from '../Constants.js'
import { FieldPartProps } from './types.js'

export const Input = ({ field: given }: FieldPartProps) => {
  const field = useFieldOr(given)
  const {
    prefix,
    suffix,
    type=TEXT,
  } = field
  const Type = getInputType(type)

  if (type == RADIO) {
    return <Type field={field}/>
  }
  if (hasValue(prefix) || hasValue(suffix)) {
    return <Inputs field={field}/>
  }
  return (
    <Type field={field}/>
  )
}

export default Input
