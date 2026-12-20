import { isArray } from '@abw/badger-utils'
import { FormErrorAdapter } from '../Form/types.js'
import { isRecord, normaliseErrors } from './Utils.js'

/**
 * The format used by frameworks such as Laravel, Rails and Django REST
 * framework: an object mapping each field name to an array of messages.  The
 * first message for each field is used.
 * @example
 * { errors: { email: [ 'is required', 'is not valid' ] } }
 */
export const fieldMapErrors: FormErrorAdapter = (payload: unknown) => {
  const errors = isRecord(payload) && isRecord(payload.errors)
    ? payload.errors
    : undefined
  if (! errors || ! Object.values(errors).some( value => isArray(value) )) {
    return undefined
  }
  return { errors: normaliseErrors(errors) }
}

export default fieldMapErrors
