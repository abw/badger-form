import DefaultPrefix from './Prefix.js'
import DefaultSuffix from './Suffix.js'
import { getInputType } from '../Input/index.js'
import { useFieldOr } from './Context.js'
import { hasValue } from '@abw/badger-utils'
import { TEXT } from '../Constants.js'
import { selectClass } from '../Utils.js'
import { FieldPartProps } from './types.js'

export const Inputs = ({ field: given }: FieldPartProps) => {
  const field = useFieldOr(given)
  const {
    classes,
    prefix,
    suffix,
    inputsClass,
    inline,
    type=TEXT,
    Prefix=DefaultPrefix,
    Suffix=DefaultSuffix,
  } = field
  const Type = getInputType(type)
  const classNames = [
    selectClass(classes, 'inputs')
  ]
  if (hasValue(prefix)) {
    classNames.push(selectClass(classes, 'prefixed'))
  }
  if (hasValue(suffix)) {
    classNames.push(selectClass(classes, 'suffixed'))
  }
  if (inline) {
    classNames.push(selectClass(classes, 'inline'))
  }
  if (hasValue(inputsClass)) {
    classNames.push(inputsClass)
  }
  const className = classNames.join(' ')

  return (
    <div className={className}>
      { hasValue(prefix) && <Prefix field={field}/> }
      <Type field={field}/>
      { hasValue(suffix) && <Suffix field={field}/> }
    </div>
  )
}

export default Inputs
