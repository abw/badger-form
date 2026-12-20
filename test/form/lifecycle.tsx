import { test, expect, vi } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode, useState } from 'react'
import {
  Form, Field, Submit, Reset, FieldContextItems, FormRenderProps
} from '@/lib/index'

const onSubmitOk = (...args: unknown[]) => ({ ok: args.length > 0 })

test('should give onLoad a form which can be used later', async () => {
  let form: FormRenderProps | undefined
  render(
    <Form onLoad={f => { form = f }}>
      <Field name="a" id="a" label="A"/>
      <Field name="b" label="B"/>
    </Form>
  )
  await userEvent.type(screen.getByLabelText('A'), 'ant')
  act(() => form!.setFocus('b'))
  expect(screen.getByLabelText('B')).toHaveFocus()
  act(() => form!.setValues({ b: 'badger' }))
  expect(screen.getByLabelText('B')).toHaveValue('badger')
  expect(screen.getByLabelText('A')).toHaveValue('ant')
})

test('should give onLoad a field which can be used later', async () => {
  let field: FieldContextItems | undefined
  const onChange = vi.fn()
  render(
    <Form>
      <Field name="a" label="A" onLoad={f => { field = f }} onChange={f => onChange(f.value)}/>
    </Form>
  )
  act(() => field!.setValue('ant'))
  expect(screen.getByLabelText('A')).toHaveValue('ant')
  expect(onChange).toHaveBeenLastCalledWith('ant')
  act(() => field!.setValue('badger'))
  expect(onChange).toHaveBeenLastCalledWith('badger')
})

test('should submit the current values and pass the form to the handlers', async () => {
  const onSubmit = vi.fn(onSubmitOk)
  const onSuccess = vi.fn()
  render(
    <Form onSubmit={onSubmit} onSuccess={onSuccess} hidden={{ id: 7 }} resetOnSuccess={false}>
      <Field name="a" label="A"/>
      <Submit/>
    </Form>
  )
  await userEvent.type(screen.getByLabelText('A'), 'ant')
  await userEvent.click(screen.getByText('Submit'))
  await waitFor(() => expect(onSuccess).toHaveBeenCalled())
  expect(onSubmit.mock.calls[0]).toMatchObject([{ id: 7, a: 'ant' }, { values: { a: 'ant' } }])
  const form = onSuccess.mock.calls[0][1]
  expect(form.values).toEqual({ id: 7, a: 'ant' })
})

test('should not submit while a field is invalid', async () => {
  const onSubmit = vi.fn(onSubmitOk)
  render(
    <Form onSubmit={onSubmit}>
      <Field name="a" required/>
      <Submit/>
    </Form>
  )
  await userEvent.click(screen.getByText('Submit'))
  expect(await screen.findByText('A value is required')).toBeInTheDocument()
  expect(onSubmit).not.toHaveBeenCalled()
})

test('should not validate fields which have been removed', async () => {
  const onSubmit = vi.fn(onSubmitOk)
  const App = () => {
    const [show, setShow] = useState(true)
    return (
      <Form onSubmit={onSubmit}>
        { show && <Field name="a" required/> }
        <button type="button" onClick={() => setShow(false)}>Remove</button>
        <Submit/>
      </Form>
    )
  }
  render(<App/>)
  await userEvent.click(screen.getByText('Remove'))
  await userEvent.click(screen.getByText('Submit'))
  await waitFor(() => expect(onSubmit).toHaveBeenCalled())
})

test('should work in strict mode', async () => {
  const onSubmit = vi.fn(onSubmitOk)
  const onReset = vi.fn()
  render(
    <StrictMode>
      <Form onSubmit={onSubmit} onReset={onReset}>
        <Field name="a" label="A" required/>
        <Submit/>
        <Reset/>
      </Form>
    </StrictMode>
  )
  await userEvent.type(screen.getByLabelText('A'), 'ant')
  await userEvent.click(screen.getByText('Submit'))
  await waitFor(() => expect(onSubmit.mock.calls[0]?.[0]).toEqual({ a: 'ant' }))
  await userEvent.click(screen.getByText('Reset'))
  expect(screen.getByLabelText('A')).toHaveValue('')
  expect(onReset).toHaveBeenCalled()
})

test('should use the current form props after they change', async () => {
  const App = () => {
    const [n, setN] = useState(0)
    return (
      <Form className={`form-${n}`}>
        <button type="button" onClick={() => setN(1)}>Update</button>
      </Form>
    )
  }
  const { container } = render(<App/>)
  await userEvent.click(screen.getByText('Update'))
  expect(container.querySelector('form')).toHaveClass('form-1')
})
