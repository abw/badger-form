import DefaultPrefix from './Prefix.js'
import DefaultSuffix from './Suffix.js'
import { getInputType } from '../Input/index.js'
import { useField } from './Context.js'
import { hasValue } from '@abw/badger-utils'
import { TEXT } from '../Constants.js'
import { selectClass } from '../Utils.js'

export const Inputs = () => {
  const field = useField()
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
      { hasValue(prefix) && <Prefix/> }
      <Type/>
      { hasValue(suffix) && <Suffix/> }
    </div>
  )
}

export default Inputs
