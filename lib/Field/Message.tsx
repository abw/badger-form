import { useFieldOr } from './Context.js'
import { selectClass } from '../Utils.js'
import { FieldPartProps } from './types.js'

export const Message = ({ field: given }: FieldPartProps) => {
  const { help, message, messageClass, classes } = useFieldOr(given)
  const text = message ?? help
  return text
    ? <div className={selectClass(classes, 'help', messageClass)}>{text}</div>
    : null
}

export default Message
