import { ReactElement } from 'react'
import Form from './Form.js'
import Field from './Field.js'
import Fields from './Fields.js'
import { useForm } from './Form/Context.js'
import { FieldChildren, FieldsComponentProps, FormComponentProps } from './types.js'
import { FormSubmitResponse, UseFormWith } from './Form/types.js'
import { TypedFieldSpec, TypedFieldSpecs } from './Field/types.js'

/**
 * The props for a `Field` in a form with values of type `Values`.  The
 * `name` must be one of the keys of `Values` and the `value`, `default`,
 * `validate` and `prepareValue` properties use the type of that value.
 */
export type TypedFieldProps<
  Values extends object,
  Name extends keyof Values & string
> =
  TypedFieldSpec<Values[Name]> & {
    name: Name
    children?: FieldChildren
  }

// Splits a list of field names separated by spaces and/or commas
type SplitOn<Names extends string, Delimiter extends string> =
  Names extends `${infer Head}${Delimiter}${infer Tail}`
    ? Head | SplitOn<Tail, Delimiter>
    : Names
type SplitNames<Names extends string> = SplitOn<SplitOn<Names, ' '>, ','>

/**
 * The props for a `Fields` component in a form with values of type `Values`.
 * The `names` can be an array of keys or a string of keys separated by spaces
 * or commas.  Each one must be a key of `Values`.
 */
export type TypedFieldsProps<
  Values extends object,
  Names extends string
> =
  Omit<FieldsComponentProps, 'names'> & {
    names: Names | (keyof Values & string)[]
  } & (
    // A string of names is checked here.  The check is skipped when Names
    // is just `string`, which is what it is for an array of names.
    string extends Names
      ? unknown
      : Exclude<SplitNames<Names>, '' | keyof Values> extends never
        ? unknown
        : { names: never }
  )

export type TypedFormComponent<
  Values extends object,
> = <Response extends FormSubmitResponse = FormSubmitResponse>(
  props: FormComponentProps<Values, Response>
) => ReactElement

export type TypedFieldComponent<Values extends object> =
  <Name extends keyof Values & string>(
    props: TypedFieldProps<Values, Name>
  ) => ReactElement

export type TypedFieldsComponent<Values extends object> =
  <Names extends string>(
    props: TypedFieldsProps<Values, Names>
  ) => ReactElement

export type TypedForm<Values extends object> = {
  Form: TypedFormComponent<Values>
  Field: TypedFieldComponent<Values>
  Fields: TypedFieldsComponent<Values>
  useForm: () => UseFormWith<Values>
}

/**
 * Creates a `Form`, `Field`, `Fields` and `useForm` that all use the same
 * type for the form values.  They are the same components that are exported
 * by the package, but their props are checked against `Values`.
 * @example
 * type Login = { email: string, password: string }
 * export const { Form, Field, Fields, useForm } = createForm<Login>()
 */
export const createForm = <Values extends object>(): TypedForm<Values> => ({
  // The components are shared with the untyped versions.  Only their props
  // differ, and those are checked by the types above.
  Form:   Form as unknown as TypedFormComponent<Values>,
  Field:  Field as unknown as TypedFieldComponent<Values>,
  Fields: Fields as unknown as TypedFieldsComponent<Values>,
  useForm: () => useForm<Values>(),
})

/**
 * Defines a set of field specifications for an entity, checking them against
 * the type of the entity.  The result can be passed to any form that uses
 * some or all of the entity's fields.
 * @example
 * const userFields = defineFields<User>({
 *   email: { label: 'Email address', required: true },
 *   password: { type: 'password', label: 'Password' },
 * })
 */
export const defineFields = <Entity extends object>(
  fields: TypedFieldSpecs<Entity>
): TypedFieldSpecs<Entity> => fields
