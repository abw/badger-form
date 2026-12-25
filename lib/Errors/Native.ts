import { isArray, isString } from '@abw/badger-utils'
import { FormErrorAdapter, FormSubmitError } from '../Form/types.js'
import { isRecord, normaliseErrors } from './Utils.js'

/**
 * The native error format.  A string or an Error is a message for the whole
 * form.  An object can have an `error` message for the whole form and/or
 * `errors` which is either an array of errors or an object mapping field
 * names to messages.  An error is a string or an object which has a `message`
 * (or `error`) and a field `name` (or `param` or `field`).
 * @example
 * { errors: [ { name: 'email', message: 'Already registered' } ] }
 * { errors: { email: 'Already registered' } }
 * { error: 'Something went wrong' }
 */
export const nativeErrors: FormErrorAdapter = (payload: unknown) => {
  if (isString(payload)) {
    return { error: payload }
  }
  if (payload instanceof Error) {
    return { error: payload.message }
  }
  if (isArray(payload)) {
    return { errors: normaliseErrors(payload) }
  }
  if (isRecord(payload) && ('errors' in payload || 'error' in payload)) {
    const result: FormSubmitError = { }
    if (isString(payload.error)) {
      result.error = payload.error
    }
    if (payload.errors) {
      result.errors = normaliseErrors(payload.errors)
    }
    return result
  }
  return undefined
}

export default nativeErrors
