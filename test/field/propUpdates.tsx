import userEvent from '@testing-library/user-event'
import { test, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { Form, Field, Submit } from '@/lib/index'

const PropUpdates = ({ onValidate }: { onValidate: (n: number) => void }) => {
  const [n, setN] = useState(0)
  return (
    <Form onSubmit={() => ({ ok: true })}>
      <button type="button" onClick={() => setN(1)}>Update</button>
      <Field
        name="animal" type="select" label={`Label ${n}`} disabled={n === 1}
        options={n ? ['ant', 'badger'] : ['ant']}
        validate={value => { onValidate(n); return value }}
      />
      <Submit/>
    </Form>
  )
}

test('should use the current field props after they change', async () => {
  const seen: number[] = []
  const { container } = render(<PropUpdates onValidate={n => seen.push(n)}/>)
  const user = userEvent.setup()

  await user.click(screen.getByText('Update'))
  expect(container.querySelector('label')).toHaveTextContent('Label 1')
  expect(container.querySelectorAll('option')).toHaveLength(2)
  expect(container.querySelector('select')).toHaveAttribute('aria-disabled', 'true')

  await user.click(screen.getByText('Submit'))
  await waitFor(() => expect(seen).toEqual([1]))
})
