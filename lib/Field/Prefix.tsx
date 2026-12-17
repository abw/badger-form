import { useFieldOr } from './Context.js'
import { classes } from '../Utils.js'
import { FieldPartProps } from './types.js'

export const Prefix = ({ field: given }: FieldPartProps) => {
  const { prefix, prefixClass } = useFieldOr(given)
  return (
    <div className={classes('prefix', prefixClass)}>
      {prefix}
    </div>
  )
}

export default Prefix
