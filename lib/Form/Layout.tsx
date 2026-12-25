import { Children, useForm } from './Context.js'
import { formAttrs } from '../Utils.js'
import { FormLayoutProps } from './types.js'

export const FormLayout = ({
  children,
}: FormLayoutProps) => {
  const form = useForm()
  const attrs = formAttrs(form)
  const { submit, className } = form
  return (
    <form className={className} {...attrs} onSubmit={submit} noValidate>
      <Children>
        { children }
      </Children>
    </form>
  )
}

export default FormLayout