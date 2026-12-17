import { test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Form, Field } from '@/lib/index'

test('should render a static value without an input', () => {
  const { container } = render(
    <Form><Field name="animal" type="static" value="Badger" disabled/></Form>
  )
  expect(container.querySelector('input')).toBeNull()
  expect(screen.getByText('Badger')).toHaveClass('input', 'no-hover', 'disabled')
})
