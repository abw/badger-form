import { useField } from './Context.js'
import { classes } from '../Utils.js'

export const Prefix = () => {
  const { prefix, prefixClass } = useField()
  return (
    <div className={classes('prefix', prefixClass)}>
      {prefix}
    </div>
  )
}

export default Prefix
