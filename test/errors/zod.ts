import { test, expect } from 'vitest'
import { z } from 'zod'
import { zodErrors, adaptErrors } from '@/lib/index'
import { formatZodError, zodValidate } from '@/lib/Zod'

const form = { } as never

const schema = z.object({
  email: z.email('Enter a valid email'),
  age:   z.coerce.number().min(18, 'Must be 18 or over'),
  address: z.object({ line1: z.string().min(1, 'Required') }),
  items: z.array(z.object({ qty: z.number().min(1, 'Too small') })),
})

const bad = { email: 'nope', age: '12', address: { line1: '' }, items: [{ qty: 0 }] }

test('formatZodError() formats the issues for a response', () => {
  const result = schema.safeParse(bad)
  expect(result.success).toBe(false)
  const response = formatZodError(result.error!)
  expect(response.message).toBe('The data sent is not valid')
  expect(response.errors).toEqual([
    { name: 'email', message: 'Enter a valid email' },
    { name: 'age', message: 'Must be 18 or over' },
    { name: 'address.line1', message: 'Required' },
    { name: 'items.0.qty', message: 'Too small' },
  ])
})

test('an issue with no path is about the form', () => {
  const refined = z.object({ a: z.string() }).refine(() => false, 'Not allowed')
  const result = refined.safeParse({ a: 'x' })
  expect(formatZodError(result.error!).errors).toEqual([{ message: 'Not allowed' }])
})

test('the response from formatZodError() is understood by the form', () => {
  const response = formatZodError(schema.safeParse(bad).error!)
  expect(adaptErrors(response)).toEqual({
    errors: response.errors
  })
})

test('a ZodError is understood by the form', () => {
  const error = schema.safeParse(bad).error!
  expect(zodErrors(error)?.errors?.map( e => e.name )).toEqual(
    ['email', 'age', 'address.line1', 'items.0.qty']
  )
})

test('zodValidate() returns the parsed values', async () => {
  const validate = zodValidate(z.object({ n: z.coerce.number() }))
  expect(await validate({ n: '42' } as never, form)).toEqual({ n: 42 })
})

test('zodValidate() throws an error that the form understands', async () => {
  const validate = zodValidate(schema)
  const error = await Promise.resolve(validate(bad as never, form)).catch( e => e )
  expect(adaptErrors(error)?.errors?.[0]).toEqual({ name: 'email', message: 'Enter a valid email' })
})
