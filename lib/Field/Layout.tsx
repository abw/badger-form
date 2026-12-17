import DefaultLabel from './Label.js'
import DefaultInput from './Input.js'
import DefaultMessage from './Message.js'
import Hidden from '../Input/Hidden.js'
import { useField } from './Context.js'
import { fieldClass } from '../Utils.js'
import { FieldLayoutProps } from './types.js'

export const Layout = ({
  children
}: FieldLayoutProps) => {
  const field = useField()
  const {
    type,
    Label=DefaultLabel,
    Message=DefaultMessage,
    Input=DefaultInput,
  } = field
  const classes = fieldClass(field)

  // special case for hidden fields which don't need any wrappers
  if (type === 'hidden') {
    return <Hidden/>
  }

  return (
    <div className={classes}>
      { children ||
        <>
          <Label/>
          <Input/>
          <Message/>
        </>
      }
    </div>
  )
}

export default Layout
