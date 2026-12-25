import { useFieldOr } from './Context.js'
import { classes } from '../Utils.js'
import { FieldPartProps } from './types.js'

export const Suffix = ({ field: given }: FieldPartProps) => {
  const { suffix, suffixClass } = useFieldOr(given)
  return (
    <div className={classes('suffix', suffixClass)}>
      {suffix}
    </div>
  )
}

export default Suffix
