// Type level tests for createForm() and defineFields().  These are checked by
// `tsc` (see the typecheck script) and are never run.  Each @ts-expect-error
// line must be an error: if it stops being one then tsc reports it.
/* eslint-disable react-refresh/only-export-components */
import { createForm, defineFields } from '@/lib/index'

type User = {
  name:            string
  email:           string
  age:             number
  password:        string
  confirmPassword: string
  remember:        boolean
}

// One set of fields for the entity, shared by several forms
const userFields = defineFields<User>({
  name:     { label: 'Name' },
  email:    { label: 'Email', validate: (value: string) => value.trim() },
  age:      { label: 'Age', validate: (value: number) => value },
  password: { label: 'Password', type: 'password' },
  remember: { label: 'Remember me' },
  // not a key of User, but allowed
  extra:    { label: 'Extra' },
})

export const badFields = defineFields<User>({
  // @ts-expect-error validator for the wrong type of value
  email: { validate: (value: number) => value },
})

type Chosen = { chosen: { id: number } | null }

// The props of a custom input type (e.g. a search input) are allowed, in a
// specification and on a Field, but the known props are still checked
export const chosenFields = defineFields<Chosen>({
  chosen: { label: 'Chosen', type: 'search', onSearch: async (text: string) => [ text ] },
})

export const inputProps = defineFields<User>({
  name: { label: 'Name', type: 'search', onSearch: async (text: string) => [ text ] },
  // and for a key that isn't a value of the form
  extra: { label: 'Extra', type: 'search', onSearch: async (text: string) => [ text ] },
  // @ts-expect-error a known prop of the wrong type
  email: { label: 42 },
})

type Login = Pick<User, 'email' | 'password' | 'remember'>
const login = createForm<Login>()

export const loginForm = (
  <login.Form
    fields={userFields}
    values={{ email: 'a@b.com' }}
    hidden={{ token: 'abc' }}
    validate={async values => values}
    onSubmit={(values, form) => {
      const email: string = values.email
      const remember: boolean = form.values.remember
      return { ok: Boolean(email && remember) }
    }}
    onLoad={form => { const email: string = form.values.email; return email }}
    onSuccess={(_response, form) => { const e: string = form.values.email; return e }}
  >
    <login.Field name="email" validate={(value: string) => value.trim()}/>
    <login.Field name="remember" type="checkbox"/>
    <login.Field name="email" type="search" onSearch={async (text: string) => [ text ]}/>    <login.Fields names="email password"/>
    <login.Fields names={['email', 'password']}/>
    <login.Fields names="email,password remember"/>
  </login.Form>
)

export const loginErrors = <>
  {/* @ts-expect-error not a field of the form */}
  <login.Field name="emial"/>
  {/* @ts-expect-error not a field of the form (it is a field of User) */}
  <login.Field name="age"/>
  {/* @ts-expect-error validator for the wrong type of value */}
  <login.Field name="email" validate={(value: number) => value}/>
  {/* @ts-expect-error a name that is not a field */}
  <login.Fields names="email pasword"/>
  {/* @ts-expect-error a name that is not a field */}
  <login.Fields names={['email', 'pasword']}/>
  {/* @ts-expect-error the value is the wrong type */}
  <login.Form values={{ email: 42 }}/>
  {/* @ts-expect-error the field schema is for the wrong type */}
  <login.Form fields={{ email: { validate: (value: number) => value } }}/>
  {/* @ts-expect-error values has the form's type */}
  <login.Form onSubmit={values => ({ ok: Boolean(values.age) })}/>
</>

export const useLogin = () => {
  const form = login.useForm()
  const email: string = form.values.email
  // @ts-expect-error not a value of the form
  const age = form.values.age
  return [email, age]
}

// A form that uses a different subset of the same fields
type Register = Pick<User, 'name' | 'email' | 'password' | 'confirmPassword'>
const register = createForm<Register>()
export const registerForm = (
  <register.Form fields={userFields}>
    <register.Fields names="name email password confirmPassword"/>
  </register.Form>
)

// The response type flows to onSuccess
type Created = { ok: true, data: { id: number } }
export const createdForm = (
  <login.Form<Created>
    onSubmit={() => ({ ok: true, data: { id: 1 } })}
    onSuccess={response => { const id: number = response.data.id; return id }}
  />
)
