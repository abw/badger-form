import userEvent from '@testing-library/user-event'
import { test, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { Form, Field, Errors, Submit } from '@/lib/index'

const Rejected = ({ focusInvalidField }: { focusInvalidField?: boolean }) =>
  <Form
    focusInvalidField={focusInvalidField}
    onSubmit={() => ({ status: 400, data: { errors: { animal: 'Taken' } } })}
  >
    <Errors fieldErrors/>
    <Field name="animal"/>
    <Submit/>
  </Form>

test('should set the default form method and encoding', () => {
  const { container } = render(<Form/>)
  const form = container.querySelector('form')
  expect(form).toHaveAttribute('method', 'post')
  expect(form).toHaveAttribute('enctype', 'application/x-www-form-urlencoded')
})

test('should show a default errors title and prompt and focus the invalid field', async () => {
  const { container } = render(<Rejected/>)
  await userEvent.click(screen.getByText('Submit'))
  await waitFor(() => expect(container.querySelector('input')).toHaveFocus())
  expect(container.querySelector('.headline')).toHaveTextContent('Form Error')
  expect(screen.getByText('Please correct this problem and re-submit:')).toBeInTheDocument()
})

test('should not focus the invalid field when focusInvalidField is false', async () => {
  const { container } = render(<Rejected focusInvalidField={false}/>)
  await userEvent.click(screen.getByText('Submit'))
  await waitFor(() => expect(container.querySelector('.headline')).toBeInTheDocument())
  expect(container.querySelector('input')).not.toHaveFocus()
})
