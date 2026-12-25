import Reset  from './Reset.js'
import Submit from './Submit.js'
import { flexGapSpaceClasses } from '../Utils.js'
import { CONTROLS } from '../Constants.js'
import { FormResetSubmitProps } from './types.js'

export const ResetSubmit = ({
  className,
  gap=4,
  space=false,
  size,
  reset={},
  submit={}
}: FormResetSubmitProps) =>
  <div
    className={
      flexGapSpaceClasses(
        { className, gap, space },
        size,
        CONTROLS
      )
    }
  >
    <Reset  {...reset}/>
    <Submit {...submit}/>
  </div>

export default ResetSubmit
