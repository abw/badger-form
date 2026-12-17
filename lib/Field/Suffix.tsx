import { useField } from './Context.js'
import { classes } from '../Utils.js'

export const Suffix = () => {
  const { suffix, suffixClass } = useField()
  return (
    <div className={classes('suffix', suffixClass)}>
      {suffix}
    </div>
  )
}

export default Suffix
