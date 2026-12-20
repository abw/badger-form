import { createForm, Submit, Errors } from '@/lib/index'
import { zodValidate } from '@/lib/Zod'
import { z } from 'zod'

{/* START */}
import { useState } from 'react'
// PRETEND: import { createForm, Submit, Errors } from '@abw/badger-form'
// PRETEND: import { zodValidate } from '@abw/badger-form/zod'
// PRETEND: import { z } from 'zod'

// One schema defines the validation and the type of the form values
const schema = z.object({
  email: z.email('Please enter a valid email address'),
  age:   z.coerce.number().min(18, 'You must be 18 or over'),
})
type Signup = z.infer<typeof schema>

const { Form, Field } = createForm<Signup>()

const ZodForm = () => {
  const [values, setValues] = useState<Signup>()

  return (
    <>
      <Form
        validate={zodValidate(schema)}
        onSubmit={values => ({ ok: true, data: values })}
        onSuccess={response => setValues(response.data)}
      >
        <Errors fieldErrors/>
        <Field name="email" label="Email Address"/>
        <Field name="age" label="Age"/>
        <Submit/>
      </Form>
      { values && <pre>{JSON.stringify(values)}</pre> }
    </>
  )
}

export default ZodForm
