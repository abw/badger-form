import FormLayout from './Form/Layout.js'
import { Provider }  from './Form/Context.js'
import { FormComponentProps } from './types.js'
import { FormProps, FormSubmitResponse } from './Form/types.js'
import { FieldValues } from './Field/types.js'

export const Form = <
  Values extends object = FieldValues,
  Response extends FormSubmitResponse = FormSubmitResponse
>({
  children,
  Layout=FormLayout,
  ...props
}: FormComponentProps<Values, Response>) => {
  return (
    <Provider {...props as unknown as FormProps}>
      <Layout>
        { children }
      </Layout>
    </Provider>
  )
}

export default Form
