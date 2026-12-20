import { isNumber, isString } from '@abw/badger-utils'
import { isRecord } from '../Errors/Utils.js'

/**
 * The statuses that mean the data submitted wasn't valid.  The data in the
 * response describes the problems, which are shown against the fields.
 */
export const INVALID_STATUSES = [400, 409, 422]

export type ClassifiedResponse = {
  // success: the submission was accepted
  // invalid: the data was rejected, with problems for the fields
  // error:   something else went wrong
  kind:    'success' | 'invalid' | 'error'
  status?: number
  data?:   unknown
  response: unknown
}

const isFetchResponse = (value: unknown): value is Response =>
  isRecord(value)
  && typeof value.ok === 'boolean'
  && isNumber(value.status)
  && typeof value.json === 'function'

const readBody = async (response: Response) => {
  const type = response.headers?.get('content-type') ?? ''
  if (! /json/.test(type)) {
    return undefined
  }
  try {
    return await response.json()
  }
  catch {
    return undefined
  }
}

const classifyStatus = (status: number) =>
  status >= 200 && status < 300
    ? 'success'
    : INVALID_STATUSES.includes(status)
      ? 'invalid'
      : 'error'

/**
 * Works out what the value returned by an onSubmit handler means.  It can be
 * - an object with `ok` and/or `status` and `data`, e.g. `{ ok: true }`
 *   or an Axios response
 * - a fetch() Response, in which case the body is read if it's JSON
 * The `ok` flag is a success if true.  A 2xx status is a success, 400, 409
 * and 422 mean that the data wasn't valid, and any other status is an error.
 */
export const classifyResponse = async (
  response: unknown
): Promise<ClassifiedResponse> => {
  if (isFetchResponse(response)) {
    const { status } = response
    const data = await readBody(response)
    return {
      kind: response.ok ? 'success' : classifyStatus(status),
      status, data, response
    }
  }
  // Returning nothing is an error: it's most likely a forgotten `return`
  if (! isRecord(response)) {
    return { kind: 'error', response, data: `Unknown response: ${String(response)}` }
  }
  const { ok, status, data } = response
  if (ok === true) {
    return { kind: 'success', status: isNumber(status) ? status : undefined, data, response }
  }
  if (isNumber(status)) {
    return { kind: classifyStatus(status), status, data, response }
  }
  if (ok === false) {
    return { kind: 'invalid', data, response }
  }
  return { kind: 'error', data: `Unknown response: ${isString(status) ? status : 'no status'}`, response }
}
