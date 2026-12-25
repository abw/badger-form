import Cancel from './Cancel.js'
import Submit from './Submit.js'
import { flexGapSpaceClasses } from '../Utils.js'
import { CONTROLS } from '../Constants.js'
import { FormCancelSubmitProps } from './types.js'

export const CancelSubmit = ({
  className,
  gap=4,
  space=false,
  size,
  cancel={},
  submit={}
}: FormCancelSubmitProps) =>
  <div
    className={flexGapSpaceClasses({ className, gap, space }, size, CONTROLS)}
  >
    <Cancel {...cancel}/>
    <Submit {...submit}/>
  </div>

export default CancelSubmit
