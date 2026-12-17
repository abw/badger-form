import { useField } from './Context.js'
import { selectClass } from '../Utils.js'

export const Message = () => {
  const { help, message, messageClass, classes } = useField()
  const text = message ?? help
  return text
    ? <div className={selectClass(classes, 'help', messageClass)}>{text}</div>
    : null
}

export default Message
