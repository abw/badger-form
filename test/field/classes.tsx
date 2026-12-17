import { test, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Form, Field } from '@/lib/index'

test('should apply custom classes to the message and inputs wrapper', () => {
  const { container } = render(
    <Form>
      <Field
        name="price" help="Help" prefix="£" suffix="GBP" inline
        classes={{
          help: 'my-help', inputs: 'my-inputs', inline: 'my-inline',
          prefixed: 'my-prefixed', suffixed: 'my-suffixed'
        }}
      />
    </Form>
  )
  expect(container.querySelector('.my-help')).toHaveTextContent('Help')
  expect(container.querySelector('.my-inputs'))
    .toHaveClass('my-prefixed', 'my-suffixed', 'my-inline')
})
