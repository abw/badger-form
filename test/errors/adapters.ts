import { test, expect } from 'vitest'
import {
  adaptErrors, fieldMapErrors, nativeErrors, problemErrors, zodErrors
} from '@/lib/index'

test('native: a string or an Error is a message for the form', () => {
  expect(nativeErrors('Oops')).toEqual({ error: 'Oops' })
  expect(nativeErrors(new Error('Bang'))).toEqual({ error: 'Bang' })
})

test('native: errors array with the different names for the field and message', () => {
  expect(nativeErrors({
    errors: [
      { name: 'a', message: 'A is wrong' },
      { param: 'b', error: 'B is wrong' },
      { field: 'c', message: 'C is wrong' },
      'General problem',
    ]
  })).toEqual({
    errors: [
      { name: 'a', message: 'A is wrong' },
      { param: 'b', name: 'b', error: 'B is wrong', message: 'B is wrong' },
      { field: 'c', name: 'c', message: 'C is wrong' },
      { message: 'General problem' },
    ]
  })
})

test('native: errors object mapping fields to messages', () => {
  expect(nativeErrors({ errors: { a: 'A is wrong', b: { message: 'B is wrong' } } }))
    .toEqual({ errors: [
      { name: 'a', message: 'A is wrong' },
      { name: 'b', message: 'B is wrong' },
    ] })
})

test('native: form error and field errors together', () => {
  expect(nativeErrors({ error: 'Failed', errors: { a: 'Bad' } }))
    .toEqual({ error: 'Failed', errors: [{ name: 'a', message: 'Bad' }] })
})

test('native: does not modify its input', () => {
  const input = { errors: [{ param: 'a', error: 'Bad' }] }
  const copy = structuredClone(input)
  nativeErrors(input)
  expect(input).toEqual(copy)
})

test('native: does not recognise other things', () => {
  expect(nativeErrors({ foo: 1 })).toBeUndefined()
  expect(nativeErrors(42)).toBeUndefined()
  expect(nativeErrors(undefined)).toBeUndefined()
})

test('zod: issues with paths', () => {
  expect(zodErrors({
    issues: [
      { path: ['email'], message: 'Invalid email', code: 'invalid_format' },
      { path: ['address', 'line1'], message: 'Required' },
      { path: ['items', 0, 'qty'], message: 'Too small' },
    ]
  })).toEqual({
    errors: [
      { name: 'email', message: 'Invalid email' },
      { name: 'address.line1', message: 'Required' },
      { name: 'items.0.qty', message: 'Too small' },
    ]
  })
})

test('zod: the result of safeParse() and issues with no path', () => {
  expect(zodErrors({
    success: false,
    error: { issues: [{ path: [], message: 'Passwords do not match' }] }
  })).toEqual({ errors: [], error: 'Passwords do not match' })
})

test('zod: does not recognise other things', () => {
  expect(zodErrors({ errors: [] })).toBeUndefined()
  expect(zodErrors('Oops')).toBeUndefined()
})

test('problem: RFC 9457 problem details', () => {
  expect(problemErrors({
    type: 'https://example.com/invalid',
    title: 'Invalid data',
    status: 422,
    detail: 'The data is not valid',
    errors: [
      { pointer: '/address/line1', detail: 'Required' },
      { name: 'email', message: 'Bad email' },
    ]
  })).toEqual({
    error: 'The data is not valid',
    errors: [
      { pointer: '/address/line1', name: 'address.line1', detail: 'Required', message: 'Required' },
      { name: 'email', message: 'Bad email' },
    ]
  })
})

test('problem: only a title', () => {
  expect(problemErrors({ title: 'Server error', status: 500 })).toEqual({ error: 'Server error' })
})

test('problem: does not recognise other things', () => {
  expect(problemErrors({ errors: [] })).toBeUndefined()
  expect(problemErrors({ title: 'Hello' })).toBeUndefined()
})

test('field map: arrays of messages for each field', () => {
  expect(fieldMapErrors({ errors: { email: ['is required', 'is not valid'], name: ['too short'] } }))
    .toEqual({ errors: [
      { name: 'email', message: 'is required' },
      { name: 'name', message: 'too short' },
    ] })
})

test('field map: does not recognise a map of strings', () => {
  expect(fieldMapErrors({ errors: { email: 'is required' } })).toBeUndefined()
})

test('adaptErrors tries custom adapters first, then the standard ones', () => {
  const custom = (payload: unknown) =>
    (payload as { oops?: string }).oops
      ? { error: (payload as { oops: string }).oops }
      : undefined
  expect(adaptErrors({ oops: 'Custom' }, custom)).toEqual({ error: 'Custom' })
  expect(adaptErrors({ errors: { a: 'Bad' } }, custom)).toEqual({ errors: [{ name: 'a', message: 'Bad' }] })
  expect(adaptErrors({ issues: [{ path: ['a'], message: 'Bad' }] }))
    .toEqual({ errors: [{ name: 'a', message: 'Bad' }] })
  expect(adaptErrors({ nothing: 'here' })).toBeUndefined()
})
