export * from './Handlers.js'
export * from './Checkbox.js'
export * from './Hidden.js'
export * from './Radio.js'
export * from './Select.js'
export * from './Static.js'
export * from './Text.js'
export * from './Textarea.js'

import { canonicalInputTypeName } from '../Utils.js'
import Checkbox from './Checkbox.js'
import Hidden   from './Hidden.js'
import Radio    from './Radio.js'
import Select   from './Select.js'
import Static   from './Static.js'
import Text     from './Text.js'
import TextArea from './Textarea.js'
import { FieldPartComponent } from '../Field/types.js'

type InputTypesTable = Record<string, FieldPartComponent>

export const InputTypes: InputTypesTable  = {
  default:  Text,
  checkbox: Checkbox,
  hidden:   Hidden,
  radio:    Radio,
  select:   Select,
  static:   Static,
  text:     Text,
  textarea: TextArea,
}

export const addInputType = (
  name: string,
  Input: FieldPartComponent
) =>
  InputTypes[canonicalInputTypeName(name)] = Input

export const addInputTypes = (types: InputTypesTable) =>
  Object.entries(types).forEach(
    entry => addInputType(...entry)
  )

export const getInputType = (name='text') =>
  InputTypes[canonicalInputTypeName(name)] || InputTypes.default

export default InputTypes