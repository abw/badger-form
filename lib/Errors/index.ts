import { isArray } from '@abw/badger-utils'
import { FormErrorAdapter, FormSubmitError } from '../Form/types.js'
import { zodErrors } from './Zod.js'
import { problemErrors } from './Problem.js'
import { fieldMapErrors } from './FieldMap.js'
import { nativeErrors } from './Native.js'

export * from './Utils.js'
export * from './Native.js'
export * from './Zod.js'
export * from './Problem.js'
export * from './FieldMap.js'

/**
 * The error adapters in the order in which they're tried.  Each one returns
 * undefined if it doesn't recognise the payload.  Add a new error format by
 * adding a module in this directory and a line here.
 */
export const errorAdapters: FormErrorAdapter[] = [
  zodErrors,
  problemErrors,
  fieldMapErrors,
  nativeErrors,
]

/**
 * Converts the payload (an error thrown, or the data in an error response) to
 * the native format.  Any adapters given are tried before the standard ones.
 * Returns undefined if none of them recognise the payload.
 */
export const adaptErrors = (
  payload: unknown,
  adapters?: FormErrorAdapter | FormErrorAdapter[]
): FormSubmitError | undefined => {
  const custom = adapters ? (isArray(adapters) ? adapters : [adapters]) : [ ]
  for (const adapter of [...custom, ...errorAdapters]) {
    const result = adapter(payload)
    if (result) {
      return result
    }
  }
  return undefined
}
