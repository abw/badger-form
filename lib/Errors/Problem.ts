import { isString } from '@abw/badger-utils'
import { FormErrorAdapter, FormSubmitError } from '../Form/types.js'
import { firstString, isRecord, normaliseErrors } from './Utils.js'

/**
 * RFC 9457 problem details (`application/problem+json`).  The `detail` (or
 * `title`) is the message for the whole form.  The `errors` extension, which
 * is commonly used to report problems with individual fields, is read as a
 * list or an object of errors.  In a list the field can be given as `name`,
 * `field`, `param` or a JSON pointer (e.g. `/address/line1`) and the message
 * as `message`, `error` or `detail`.
 */
export const problemErrors: FormErrorAdapter = (payload: unknown) => {
  if (
    ! isRecord(payload)
    || ! (isString(payload.detail) || isString(payload.title))
    || ! (typeof payload.status === 'number' || isString(payload.type))
  ) {
    return undefined
  }
  const result: FormSubmitError = {
    error: firstString(payload, ['detail', 'title'])
  }
  if (payload.errors) {
    result.errors = normaliseErrors(payload.errors, {
      names:    ['name', 'param', 'field', 'pointer'],
      messages: ['message', 'error', 'detail']
    }).map(
      error => {
        // convert a JSON pointer such as '/address/line1' to 'address.line1'
        const name = error.name?.replace(/^#?\//, '').replaceAll('/', '.')
        return name ? { ...error, name } : error
      }
    )
  }
  return result
}

export default problemErrors
