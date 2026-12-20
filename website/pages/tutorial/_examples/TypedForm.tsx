import { createForm, Submit, Errors } from '@/lib/index'

{/* START */}
import { useState } from 'react'
// PRETEND: import { createForm, Submit, Errors } from '@abw/badger-form'

// The type of the data that the form edits
type Login = {
  email:    string
  password: string
  remember: boolean
}

// Create a Form, Field and Fields that all use the Login type
const { Form, Field, Fields } = createForm<Login>()

const TypedForm = () => {
  const [response, setResponse] = useState<string>()

  return (
    <>
      <Form
        values={{ email: 'badger@example.com' }}
        onSubmit={values => ({
          ok:   true,
          data: { email: values.email }   // values is a Login
        })}
        onSuccess={response => setResponse(response.data.email)}
      >
        <Errors/>
        <Field
          name="email"
          label="Email Address"
          validate={value => {            // value is a string
            if (! value.includes('@')) {
              throw 'Please enter a valid email address'
            }
          }}
        />
        <Fields names="password"/>
        <Field name="remember" type="checkbox" text="Remember me"/>
        <Submit text="Login"/>
      </Form>
      { response && <p>Welcome back, {response}</p> }
    </>
  )
}

export default TypedForm
