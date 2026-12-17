// Type level tests for the public API.  These are checked by `tsc` (see the
// typecheck script) and are never run.
/* eslint-disable react-refresh/only-export-components */
import {
  Field, Fieldset, Form, addInputType, useField, useForm,
  FieldPartProps, FormSubmitHandler, SelectOptionObject
} from '@/lib/index'

export const formAttributes = (
  <Form action="/go" method="get" id="signup" name="signup" encType="multipart/form-data"/>
)

export const inputAttributes = <>
  <Field name="a" maxLength={5} minLength={1}/>
  <Field name="b" type="number" min={0} max={9} step={1}/>
  <Field name="c" pattern="a+" autoComplete="off" list="things" autoFocus/>
  <Field name="d" classes={{ field: 'my-field' }}/>
</>

export const validators = <>
  <Field name="a" validate={async value => { if (! value) throw 'Required' }}/>
  <Field name="b" validate={(value: string) => value.trim()}/>
  <Field name="c" validate={(value: number) => ({ value, message: 'OK' })}/>
</>

export const legend = <Fieldset legend={<b>Name</b>} fields="first last"/>

type Login = {
  email: string
}

interface Signup {
  name: string
}

export const typedSubmit = <>
  <Form onSubmit={(values: Login) => ({ ok: values.email.length > 0 })}/>
  <Form onSubmit={(values: Signup) => ({ ok: values.name.length > 0 })}/>
  <Form validate={async (values: Login) => values}/>
  <Form<Login>
    values={{ email: 'a@b.com' }}
    onSubmit={(values, form) => ({ ok: Boolean(values.email && form.values) })}
  />
</>

export const untypedSubmit = (
  <Form
    values={{ anything: 1 }}
    onSubmit={values => ({ ok: Boolean(values.other) })}
  />
)

export const handler: FormSubmitHandler<Login> =
  values => ({ ok: Boolean(values.email) })

export const badSubmit = (
  // @ts-expect-error: onSubmit must return a response
  <Form onSubmit={() => { }}/>
)

export const badProp = (
  // @ts-expect-error: unknown properties are rejected
  <Field name="a" notARealProp/>
)

export function Hooks() {
  const { values } = useForm<Login>()
  const email: string = values.email
  // extra properties can be added to the field and can replace existing ones
  const { value, options, custom, onChange } = useField<{
    value: [number, number]
    options: SelectOptionObject[]
    custom: number
  }>()
  onChange(value[0] + custom + options.length)
  return <>{email}</>
}

addInputType('mine', (props: { size?: number }) => props.size)
addInputType('typed', ({ field }: FieldPartProps) => field?.name)

export const customParts = (
  <Field
    name="a"
    Label={({ field }: FieldPartProps) => field?.label}
    Input={(props: { size?: number }) => props.size}
  />
)

// @ts-expect-error: nothing would provide a required property
addInputType('required', (props: { size: number }) => props.size)

export const preparedValue = (
  <Field name="a" prepareValue={(value: string) => value.toUpperCase()}/>
)
