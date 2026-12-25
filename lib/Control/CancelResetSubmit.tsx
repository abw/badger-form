import Cancel from './Cancel.js'
import Reset from './Reset.js'
import Submit from './Submit.js'
import { flexGapSpaceClasses } from '../Utils.js'
import { CONTROLS } from '../Constants.js'
import { FormCancelResetSubmitProps } from './types.js'

export const CancelResetSubmit = ({
  className,
  gap=4,
  space=false,
  size,
  cancel={},
  reset={},
  submit={}
}: FormCancelResetSubmitProps) =>
  <div
    className={
      flexGapSpaceClasses(
        { className, gap, space },
        size,
        CONTROLS
      )
    }
  >
    <Cancel {...cancel}/>
    <Reset {...reset}/>
    <Submit {...submit}/>
  </div>

export default CancelResetSubmit
