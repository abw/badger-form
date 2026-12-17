import { test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import {
  Form, Field, Label, Input, Message, FieldPartProps, addInputType
} from '@/lib/index'

const Name = ({ field }: FieldPartProps) => <b>{field?.name}</b>

addInputType('named', ({ field }: FieldPartProps) => <i>input {field?.name}</i>)

test.each(['Label', 'Input', 'Message', 'Prefix', 'Suffix'])(
  'should pass the field to a custom %s component',
  part => {
    render(
      <Form>
        <Field name="animal" prefix="a" suffix="b" {...{ [part]: Name }}/>
      </Form>
    )
    expect(screen.getByText('animal')).toBeInTheDocument()
  }
)

test('should pass the field to a custom input type', () => {
  render(<Form><Field name="animal" type="named"/></Form>)
  expect(screen.getByText('input animal')).toBeInTheDocument()
})

test('should let the default components be given a modified field', () => {
  const Custom = ({ field }: FieldPartProps) =>
    <>
      <Label field={{ ...field!, label: 'Changed label' }}/>
      <Input field={{ ...field!, inputClass: 'changed' }}/>
      <Message field={{ ...field!, message: 'Changed message' }}/>
    </>
  const { container } = render(
    <Form><Field name="animal" label="Animal" Input={Custom}/></Form>
  )
  expect(screen.getByText('Changed label')).toBeInTheDocument()
  expect(screen.getByText('Changed message')).toBeInTheDocument()
  expect(container.querySelector('input.changed')).not.toBeNull()
})
