import { useForm } from './Context.js'
import { formHasStatus } from '../Status.js'
import { FormStatusProps } from './types.js'

export const Status = ({
  children,
  ...props
}: FormStatusProps) => {
  const { status } = useForm()
  return formHasStatus({
    ...props,
    status
  })
    ? children
    : null
}

export default Status
