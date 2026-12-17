import userEvent from '@testing-library/user-event'
import { test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Form, Field, useForm } from '@/lib/index'

test.each([true, false])('should select the boolean option %s', value => {
  const { container } = render(
    <Form><Field name="flag" type="select" value={value} options={[true, false]}/></Form>
  )
  expect(container.querySelector('select')).toHaveValue(String(value))
})

test('should match a boolean value to 1 and 0 options', () => {
  const options = [{ value: 1, text: 'Yes' }, { value: 0, text: 'No' }]
  const { container } = render(
    <Form><Field name="flag" type="select" value={false} options={options}/></Form>
  )
  expect(container.querySelector('select')).toHaveValue('0')
})

const Clear = () => {
  const { setValues } = useForm()
  return <button type="button" onClick={() => setValues({ notes: null, id: null })}>Clear</button>
}

test('should render a null value as empty', async () => {
  const { container } = render(
    <Form>
      <Field name="notes" type="textarea" value="Hello"/>
      <Field name="id" type="hidden" value="42"/>
      <Clear/>
    </Form>
  )
  await userEvent.click(screen.getByText('Clear'))
  expect(container.querySelector('textarea')).toHaveValue('')
  expect(container.querySelector('input[type="hidden"]')).toHaveValue('')
})
