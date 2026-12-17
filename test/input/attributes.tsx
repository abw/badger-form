import { test, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Form, Field, Submit } from '@/lib/index'

test('should pass attributes to inputs and textareas', () => {
  const { container } = render(
    <Form action="/go" id="signup">
      <Field name="a" maxLength={5} pattern="a+" autoFocus/>
      <Field name="b" type="textarea" maxLength={9} autoComplete="off"/>
    </Form>
  )
  const input = container.querySelector('input')
  expect(input).toHaveAttribute('maxlength', '5')
  expect(input).toHaveAttribute('pattern', 'a+')
  expect(input).toHaveFocus()
  const textarea = container.querySelector('textarea')
  expect(textarea).toHaveAttribute('maxlength', '9')
  expect(textarea).toHaveAttribute('autocomplete', 'off')
  expect(container.querySelector('form')).toHaveAttribute('action', '/go')
})

test('should focus the selected radio option when autoFocus is set', () => {
  render(
    <Form>
      <Field name="a" type="radio" value="badger" options={['ant', 'badger', 'cat']} autoFocus/>
    </Form>
  )
  expect(screen.getByDisplayValue('badger')).toHaveFocus()
})

test('should report an unknown response when onSubmit returns nothing', async () => {
  const onError = vi.fn()
  render(
    // @ts-expect-error: onSubmit must return a response
    <Form onSubmit={() => undefined} onError={onError}><Submit/></Form>
  )
  await userEvent.click(screen.getByText('Submit'))
  await waitFor(
    () => expect(onError).toHaveBeenCalledWith({ error: 'Unknown response: undefined' })
  )
})
