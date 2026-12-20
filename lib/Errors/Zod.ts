import { isArray, isString } from '@abw/badger-utils'
import { FormErrorAdapter, FormErrorObjectItem } from '../Form/types.js'
import { isRecord, pathToName } from './Utils.js'

/**
 * Converts the issues from a Zod error: an array of objects with a `path` and
 * a `message`.  The payload can be a ZodError, an object with the `issues`
 * array (what a ZodError looks like as JSON), or an object with an `error`
 * that is one of those (the result of safeParse()).  This doesn't import Zod.
 */
export const zodErrors: FormErrorAdapter = (payload: unknown) => {
  const source = isRecord(payload) && isRecord(payload.error) && isArray(payload.error.issues)
    ? payload.error
    : payload
  if (! isRecord(source) || ! isArray(source.issues)) {
    return undefined
  }
  const errors = source.issues.flatMap(
    (issue): FormErrorObjectItem[] => {
      if (! isRecord(issue) || ! isString(issue.message)) {
        return [ ]
      }
      const name = pathToName(issue.path)
      return [{ message: issue.message, ...(name && { name }) }]
    }
  )
  // An issue with no path is about the form as a whole
  return {
    errors: errors.filter( error => error.name ),
    ...(errors.some( error => ! error.name ) && {
      error: errors.find( error => ! error.name )?.message
    })
  }
}

export default zodErrors
