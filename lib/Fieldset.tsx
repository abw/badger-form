import { hasValue } from '@abw/badger-utils'
import Fields from './Fields.js'
import { FieldsetComponentProps } from './types.js'

export const Fieldset = ({
  className='',
  legend,
  children,
  fields,
  ...props
}: FieldsetComponentProps) =>
  <fieldset className={className}>
    { Boolean(legend) && <legend>{legend}</legend> }
    { hasValue(fields) && <Fields names={fields} {...props}/> }
    { children }
  </fieldset>

export default Fieldset
