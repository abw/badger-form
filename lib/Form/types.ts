import { EventWithPreventDefault, FormChildren, FormStatusFlags, StateCallback } from '../types.js'
import { FieldHandle, FieldProps, FieldSpec, FieldValue, FieldValues, TypedFieldSpecs } from '../Field/types.js'
import { formModelDefaults, formRenderDefaults } from './defaults.js'
import { ReactNode } from 'react'

export type FormModelDefaults = typeof formModelDefaults
export type FormRenderDefaults = typeof formRenderDefaults

export type FormProps<
  Values extends object = FieldValues,
  Response extends FormSubmitResponse = FormSubmitResponse
> = {
  id?: string
  name?: string
  action?: string
  encType?: string
  // TODO
  // children
  fields?: TypedFieldSpecs<NoInfer<Values>>
  values?: Partial<NoInfer<Values>>
  hidden?: Partial<NoInfer<Values>> & FieldValues
  className?: string
  debug?: boolean
  resetOnSuccess?: boolean
  unvalidateOnSuccess?: boolean
  validateOnBlur?: boolean
  validateOnChange?: boolean
  minValidateLength?: number
  showRequired?: boolean
  requiredLabel?: ReactNode
  requiredMessage?: ReactNode
  showOptional?: boolean
  optionalLabel?: ReactNode
  focusInvalidField?: boolean
  errorsTitle?: ErrorsTitle,
  errorsPrompt?: ErrorsPrompt,
  // validate?: (values: FieldValues, form: FormRenderProps) => Promise<FieldValues>
  validate?: FormValidateFunction<Values>
  onLoad?: (form: FormObject<Values>) => void
  onReset?: () => void
  onValid?: () => void
  // onSubmit?: (values: FieldValues, form: FormRenderProps) => FormSubmitResponse | Promise<FormSubmitResponse>
  onSubmit?: FormSubmitHandler<Values, Response>
  onSuccess?: FormSuccessHandler<Response, Values>
  onError?: FormErrorHandler
  onFailure?: FormErrorHandler
  errorAdapter?: FormErrorAdapter | FormErrorAdapter[]
  Error?: FormErrorComponent
  Layout?: FormLayoutComponent
} & Partial<FormModelDefaults>
  & Partial<FormRenderDefaults>

export type FieldSchema = FieldSpec
export type FieldsSchemas = Record<string, FieldSchema>
export type FieldSpecProps = Omit<
  FieldProps, 'form' | 'id'
> & {
  id?: FieldProps['id']
}

export type FormState = {
  error?: FormErrorItem | null
  errors: FormErrorItem[]
  status: FormStatusFlags
  initialValues: Record<string, FieldValue>
  values: Record<string, FieldValue>
  hidden?: Record<string, FieldValue>
  submit?: FormSubmitData
}

export type AddFormState = Partial<FormState> | AddFormStateFn
export type AddFormStateFn = (state: FormState) => Partial<FormState>
export type FormStateSetter = (state?: AddFormState, callback?: StateCallback) => void

export type FormActions = {
  // TODO: more
  fieldSpec: (name: string, props: Partial<FieldProps>) => FieldSpecProps
  attachField: (name: string, field: FieldHandle) => void
  detachField: (name: string) => void
  reset: () => void
  submit: (event?: EventWithPreventDefault) => void
  validate: () => void,
  unvalidate: () => void
  setResetState: FormStateSetter
  setChangedState: FormStateSetter
  setValidatingState: FormStateSetter
  setValidState: FormStateSetter
  setInvalidState: FormStateSetter
  setUnvalidatedState: FormStateSetter
  setSubmittingState: FormStateSetter
  setSubmittedState: FormStateSetter
  setValue: (name: string, value: FieldValue) => FieldValue
  setValues: (values: FieldValues, event?: EventWithPreventDefault) => void
  setFocus: (name: string, event?: EventWithPreventDefault) => void

/*
    'setHidden',
    // should this be kept internal?
    'setStatus',
    'handleError'
    */
}
export type FormRenderProps =
  Omit<FormProps, 'validate'> &
  Omit<FormState, 'submit'> &
  FormActions

export type FormSubmitData = {
  values: FieldValues,
  errors: FormErrorItem[]
}
export type FormSubmitResponse = {
  ok?: boolean
  status?: number
  data?: Record<string, unknown>
  // [key: string]: unknown
}

export type FormSubmitError = {
  error?: string
  errors?: FormErrorObjectItem[]
}

// Converts the payload for an error (something thrown or the data in an error
// response) to the native format.  It returns undefined if it doesn't
// recognise the payload, in which case the next adapter is tried.
export type FormErrorAdapter = (payload: unknown) => FormSubmitError | undefined

export type FormSubmitHandler<
  Values extends object = FieldValues,
  Response extends FormSubmitResponse = FormSubmitResponse
> =  (values: Values, form: UseFormWith<Values>)
  => Response | Promise<Response>

export type FormSuccessHandler<
  Response extends FormSubmitResponse = FormSubmitResponse,
  Values extends object = FieldValues
> = (response: Response, form: FormObject<Values>)
  => void

export type FormErrorHandler<
  Failure extends FormSubmitError = FormSubmitError
> = (error: Failure)
  => void

// Returns the values, which can be modified or converted (e.g. by a schema).
// To report problems throw or reject with something that the error adapters
// recognise, e.g. a ZodError or { errors: [ { name, message } ] }.
export type FormValidateFunction<Values extends object = FieldValues> =
  (values: Values, form: UseFormWith<Values>) => Values | Promise<Values>

// The form passed to the onLoad() and onSuccess() handlers.  It always
// reflects the current state of the form.
export type FormObject<Values extends object = FieldValues> =
  Omit<FormRenderProps, 'values'> & { values: Values }

// The form context with a specific type for the form values
export type UseFormWith<Values extends object = FieldValues> =
  Omit<FormRenderProps, 'values'> & { values: Values }

export type FormValidator = (
  resolve: (submit: FormSubmitData) => void,
  reject: (submit: FormSubmitData) => void
) => void

export type FormValidatorResults = {
  values: FieldValues
  errors: FormErrorItem[ ],
}

export type FormLayoutProps = {
  children?: FormChildren
}

export type FormChangedProps = {
  children?: ReactNode
}

export type FormStatusProps = FormStatusFlags & {
  any?: boolean
  all?: boolean
  not?: boolean
  children?: ReactNode
}

export type FormDebugProps = Omit<FormDebugTableProps, 'rows' |'children'> & {
  values?: boolean
  status?: boolean
  all?: boolean
  className?: string
  title?: string
  valuesTitle?: string
  statusTitle?: string
  titleClass?: string
  valuesTitleClass?: string
  statusTitleClass?: string
}

export type FormDebugTableProps = Omit<FormDebugRowProps, 'name' | 'value'> & {
  rows: [string, unknown][]
  children?: ReactNode
  color?: string
  tableClass?: string
}

export type FormDebugRowProps = {
  name: string
  value: unknown
  keyClass?: string
  valueClass?: string
}

export type FormDebugValueProps = {
  value?: unknown
}

export type UseFormProps = {
  children?: ReactNode
}

export type FormErrorsProps = {
  // form = useForm(),
  title?: ErrorsTitle
  prompt?: ErrorsPrompt
  fieldErrors?: boolean
  className?: string
}

export type FormErrorProps = {
  error: FormErrorItem
}

export type FormErrorObjectProps = {
  error: FormErrorObjectItem
}

export type FormErrorItem = string | FormErrorObjectItem
export type FormErrorObjectItem = {
  // various different ways to specify the field name
  label?: string
  name?: string
  param?: string
  field?: string
  // different way to specify the error message
  message?: string
  error?: string
}

export type ErrorsTitle = ReactNode | ErrorsTitleFn
export type ErrorsPrompt = ReactNode | ErrorsPromptFn
export type ErrorsTitleFn = (n: number) => ReactNode
export type ErrorsPromptFn = (n: number) => ReactNode

export type FormLayoutComponent = React.FC<FormLayoutProps>
export type FormErrorComponent = React.FC<FormErrorProps>
