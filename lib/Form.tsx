import FormLayout from './Form/Layout.js'
import { Provider }  from './Form/Context.js'
import { FormComponentProps } from './types.js'
import { FormProps } from './Form/types.js'
import { FieldValues } from './Field/types.js'

export const Form = <Values extends object = FieldValues>({
  children,
  Layout=FormLayout,
  ...props
}: FormComponentProps<Values>) => {
  return (
    <Provider {...props as FormProps}>
      <Layout>
        { children }
      </Layout>
    </Provider>
  )
}

export default Form
