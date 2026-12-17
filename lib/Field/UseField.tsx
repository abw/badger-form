import { Children } from './Context.js'
import { UseFieldProps } from './types.js'

export const UseField = ({
  children
}: UseFieldProps) =>
  <Children>
    {children}
  </Children>

export default UseField