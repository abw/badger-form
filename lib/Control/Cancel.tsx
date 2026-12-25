import { FormCancelProps } from './types.js'
import DefaultButton from './Button.js'

export const Cancel = ({
  text='Cancel',
  className='cancel',
  Button=DefaultButton,
  ...props
}: FormCancelProps) =>
  <Button
    text={text}
    className={className}
    {...props}
  />

export default Cancel
