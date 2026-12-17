import { Children } from './Context.js'
import { UseFormProps } from './types.js'

export const UseForm = ({
  children
}: UseFormProps) =>
  <Children>
    {children}
  </Children>

export default UseForm