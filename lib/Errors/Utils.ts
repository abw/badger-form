import { isArray, isObject, isString } from '@abw/badger-utils'
import { FormErrorObjectItem } from '../Form/types.js'

/**
 * Returns true if the value is a plain object (not an array, null or a
 * function).
 */
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  isObject(value) && ! isArray(value)

/**
 * Returns the first of the named properties that is a string.
 */
export const firstString = (
  item: Record<string, unknown>,
  names: string[]
): string | undefined => {
  for (const name of names) {
    const value = item[name]
    if (isString(value)) {
      return value
    }
  }
  return undefined
}

/**
 * Converts the path to a field, e.g. [ 'address', 'line1' ] or
 * [ 'items', 0, 'qty' ], to the name used for the field: 'address.line1' or
 * 'items.0.qty'.
 */
export const pathToName = (path: unknown): string | undefined =>
  isArray(path)
    ? path.map( part => String(part) ).join('.')
    : isString(path)
      ? path
      : undefined

/**
 * Converts one error to the normalised form: an object with a `name` for the
 * field (if there is one) and a `message`.  Strings are used as the message.
 * The error passed in is never modified.
 */
export const normaliseError = (
  error: unknown,
  { names=['name', 'param', 'field'], messages=['message', 'error'] } = { }
): FormErrorObjectItem | undefined => {
  if (isString(error)) {
    return { message: error }
  }
  if (! isRecord(error)) {
    return undefined
  }
  const name = firstString(error, names)
  const message = firstString(error, messages)
  return {
    ...error,
    ...(name !== undefined && { name }),
    ...(message !== undefined && { message }),
  }
}

/**
 * Converts a list of errors, or an object mapping field names to errors, to
 * a list of normalised errors.  In an object the value can be a message or an
 * array of messages (the first one is used) or an object.
 */
export const normaliseErrors = (
  errors: unknown,
  options?: Parameters<typeof normaliseError>[1]
): FormErrorObjectItem[] => {
  if (isArray(errors)) {
    return errors.flatMap(
      error => normaliseError(error, options) ?? [ ]
    )
  }
  if (isRecord(errors)) {
    return Object.entries(errors).flatMap(
      ([name, error]) => {
        const item = normaliseError(isArray(error) ? error[0] : error, options)
        return item ? [{ ...item, name }] : [ ]
      }
    )
  }
  throw new Error(`Invalid errors type (not an array or object)`)
}
