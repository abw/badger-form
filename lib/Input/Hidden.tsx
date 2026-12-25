import { isBoolean, isNumber } from '@abw/badger-utils'
import { useFieldOr } from '../Field/Context.js'
import { FieldPartProps } from '../Field/types.js'

export type HiddenProps = FieldPartProps & {
  name?: string
  value?: boolean | number | string
}

export const Hidden = (props: HiddenProps) => {
  const { name = props.name, value = props.value } = useFieldOr(props.field)
  return (
    <input
      type="hidden"
      name={name}
      value={
        isBoolean(value)
          ? (value ? 1 : 0)
          : isNumber(value)
            ? value
            : String(value ?? '')
      }
    />
  )
}

export default Hidden

