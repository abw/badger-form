import { test, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Errors, Field, Form, Submit } from '@/lib/index'

const submitWith = async (response: unknown, props = { }) => {
  const onSuccess = vi.fn()
  const onError = vi.fn()
  render(
    <Form
      onSubmit={() => response as { ok: boolean }}
      onSuccess={onSuccess}
      onError={onError}
      {...props}
    >
      <Field name="a" label="A"/>
      <Errors/>
      <Submit/>
    </Form>
  )
  await userEvent.type(screen.getByLabelText('A'), 'ant')
  await userEvent.click(screen.getByText('Submit'))
  return { onSuccess, onError }
}

test('a 201 response is a success', async () => {
  const { onSuccess, onError } = await submitWith({ status: 201, data: { id: 1 } })
  await waitFor(() => expect(onSuccess).toHaveBeenCalled())
  expect(onError).not.toHaveBeenCalled()
})

test('a 204 response is a success', async () => {
  const { onSuccess } = await submitWith({ status: 204 })
  await waitFor(() => expect(onSuccess).toHaveBeenCalled())
})

test('a 500 response is a form error, not a field error', async () => {
  const { onSuccess } = await submitWith({
    status: 500,
    data: { title: 'Server error', detail: 'Database is down', status: 500 }
  })
  expect(await screen.findByText('Database is down')).toBeInTheDocument()
  expect(onSuccess).not.toHaveBeenCalled()
  expect(screen.getByLabelText('A')).not.toBeInvalid()
})

test('a 401 response is a form error', async () => {
  await submitWith({ status: 401, data: 'Please log in' })
  expect(await screen.findByText('Please log in')).toBeInTheDocument()
})

test('a 422 response marks the field and shows the message', async () => {
  const data = { errors: [{ name: 'a', message: 'A is not allowed' }] }
  const { onError } = await submitWith({ status: 422, data })
  expect(await screen.findByText('A is not allowed')).toBeInTheDocument()
  expect(screen.getByLabelText('A')).toHaveFocus()
  expect(onError).toHaveBeenCalled()
  // the error we were given isn't changed
  expect(data).toEqual({ errors: [{ name: 'a', message: 'A is not allowed' }] })
})

test('a 422 response with Zod issues marks the field', async () => {
  await submitWith({
    status: 422,
    data: { issues: [{ path: ['a'], message: 'Too short' }] }
  })
  expect(await screen.findByText('Too short')).toBeInTheDocument()
})

test('a 422 response with a custom error adapter', async () => {
  await submitWith(
    { status: 422, data: { problems: { a: 'Custom problem' } } },
    {
      errorAdapter: (payload: { problems?: Record<string, string> }) =>
        payload.problems
          ? { errors: Object.entries(payload.problems).map(([name, message]) => ({ name, message })) }
          : undefined
    }
  )
  expect(await screen.findByText('Custom problem')).toBeInTheDocument()
})

test('an error thrown by onSubmit with field errors', async () => {
  render(
    <Form onSubmit={() => { throw { errors: { a: 'Thrown problem' } } }}>
      <Field name="a" label="A"/>
      <Submit/>
    </Form>
  )
  await userEvent.click(screen.getByText('Submit'))
  expect(await screen.findByText('Thrown problem')).toBeInTheDocument()
})

test('a fetch Response is understood', async () => {
  const response = new Response(
    JSON.stringify({ errors: { a: 'Fetch problem' } }),
    { status: 422, headers: { 'content-type': 'application/json' } }
  )
  await submitWith(response)
  expect(await screen.findByText('Fetch problem')).toBeInTheDocument()
})

test('the form is reset after a success by default', async () => {
  const { onSuccess } = await submitWith({ ok: true })
  await waitFor(() => expect(onSuccess).toHaveBeenCalled())
  await waitFor(() => expect(screen.getByLabelText('A')).toHaveValue(''))
})

test('the form is not reset if resetOnSuccess is false', async () => {
  const { onSuccess } = await submitWith({ ok: true }, { resetOnSuccess: false })
  await waitFor(() => expect(onSuccess).toHaveBeenCalled())
  expect(screen.getByLabelText('A')).toHaveValue('ant')
})

test('validate can return the values synchronously', async () => {
  const onSubmit = vi.fn((..._args: unknown[]) => ({ ok: true }))
  render(
    <Form validate={values => ({ ...values, extra: 1 })} onSubmit={onSubmit}>
      <Field name="a" label="A"/>
      <Submit/>
    </Form>
  )
  await userEvent.click(screen.getByText('Submit'))
  await waitFor(() => expect(onSubmit).toHaveBeenCalled())
  expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({ extra: 1 })
})

test('validate can reject with an error that an adapter understands', async () => {
  const onSubmit = vi.fn(() => ({ ok: true }))
  render(
    <Form
      validate={async () => { throw { issues: [{ path: ['a'], message: 'Rejected by schema' }] } }}
      onSubmit={onSubmit}
    >
      <Field name="a" label="A"/>
      <Errors fieldErrors/>
      <Submit/>
    </Form>
  )
  await userEvent.click(screen.getByText('Submit'))
  expect((await screen.findAllByText('Rejected by schema')).length).toBeGreaterThan(0)
  expect(onSubmit).not.toHaveBeenCalled()
})
