import DefaultLabel from './Label.js'
import DefaultInput from './Input.js'
import DefaultMessage from './Message.js'
import Hidden from '../Input/Hidden.js'
import { useFieldOr } from './Context.js'
import { fieldClass } from '../Utils.js'
import { FieldLayoutProps } from './types.js'

export const Layout = ({
  children,
  field: given
}: FieldLayoutProps) => {
  const field = useFieldOr(given)
  const {
    type,
    Label=DefaultLabel,
    Message=DefaultMessage,
    Input=DefaultInput,
  } = field
  const classes = fieldClass(field)

  // special case for hidden fields which don't need any wrappers
  if (type === 'hidden') {
    return <Hidden field={field}/>
  }

  return (
    <div className={classes}>
      { children ||
        <>
          <Label field={field}/>
          <Input field={field}/>
          <Message field={field}/>
        </>
      }
    </div>
  )
}

export default Layout
