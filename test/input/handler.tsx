import userEvent from '@testing-library/user-event'
import { test, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { ChangeEvent } from 'react'
import { Form, Field, FieldContextItems, InputType } from '@/lib/index'

const types = ['text', 'checkbox', 'radio', 'select']

test.each(types)('should call a custom handler for a %s input', async type => {
  const changed = vi.fn()
  const handler = (field: FieldContextItems) =>
    (e: ChangeEvent<InputType>) => {
      changed()
      field.onChange(e.target.value)
    }
  const { container } = render(
    <Form>
      <Field name="animal" type={type} options={['ant', 'badger']} handler={handler}/>
    </Form>
  )
  const user = userEvent.setup()
  if (type === 'select') {
    await user.selectOptions(container.querySelector('select')!, 'badger')
  }
  else if (type === 'text') {
    await user.type(container.querySelector('input')!, 'b')
  }
  else {
    await user.click(container.querySelector('input')!)
  }
  expect(changed).toHaveBeenCalled()
})
