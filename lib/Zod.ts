// This is the `@abw/badger-form/zod` entry point.  It doesn't import Zod (or
// React) so the types below only describe the parts of Zod that it uses.
import type { FormValidateFunction } from './Form/types.js'

// The part of a ZodError that is used
export type ZodErrorLike = {
  issues: { path: PropertyKey[], message: string }[]
}

// The part of a Zod schema that is used
export type ZodSchemaLike<Values> = {
  parseAsync: (data: unknown) => Promise<Values>
}

/**
 * The response that a back-end API should send when the data submitted isn't
 * valid, with a 400 or 422 status.  It's in the native format that a form
 * understands.  The `name` of an error is the path to the field, e.g.
 * `email` or `address.line1`.  An error with no `name` is about the form.
 */
export type FormErrorResponse = {
  message: string
  errors:  { name?: string, message: string }[]
}

export const INVALID_DATA = 'The data sent is not valid'

/**
 * Formats a ZodError as the response to send from a back-end API.
 * @example
 * const result = schema.safeParse(body)
 * if (! result.success) {
 *   return c.json(formatZodError(result.error), 400)
 * }
 */
export const formatZodError = (
  error: ZodErrorLike,
  message=INVALID_DATA
): FormErrorResponse => ({
  message,
  errors: error.issues.map(
    ({ path, message }) =>
      path.length
        ? { name: path.map( part => String(part) ).join('.'), message }
        : { message }
  )
})

/**
 * Returns a `validate` function for a form which validates the values using
 * a Zod schema.  The values are replaced with the ones that the schema
 * returns, so defaults and transformations are applied.  If they aren't
 * valid then the errors are shown against the fields.  The same schema can be
 * used by a back-end API to validate the data again.
 * @example
 * const schema = z.object({ email: z.email(), age: z.coerce.number() })
 * <Form validate={zodValidate(schema)} ...>
 */
export const zodValidate = <Values extends object>(
  schema: ZodSchemaLike<Values>
): FormValidateFunction<Values> =>
  values => schema.parseAsync(values)
