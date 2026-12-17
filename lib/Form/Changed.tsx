import Status from './Status.js'
import { FormChangedProps } from './types.js'

export const Changed = ({
  children
}: FormChangedProps) =>
  <Status changed>
    {children}
  </Status>

export default Changed
