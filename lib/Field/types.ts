import { ChangeEvent, ReactNode } from 'react'
import { FormErrorItem, FormRenderProps } from '../Form/types.js'
import { fieldModelDefaults, fieldRenderDefaults } from './defaults.js'
import { EventWithPreventDefault, FieldChildren, FieldStatusFlags, StateCallback, VoidFunction } from '../types.js'

export type FieldModelDefaults = typeof fieldModelDefaults
export type FieldRenderDefaults = typeof fieldRenderDefaults

export type FieldProps = {
  form: FormRenderProps
  id: string
  name: string,
  value?: FieldValue
  default?: FieldValue
  debug?: boolean
  required?: boolean
  optional?: boolean
  disabled?: boolean
  wide?: boolean
  className?: string,
  label?: string,
  labelClass?: string,
  prefix?: ReactNode
  prefixClass?: string
  suffix?: ReactNode
  suffixClass?: string
  help?: ReactNode
  tabIndex?: number
  message?: string
  placeholder?: string
  autocomplete?: string
  autoComplete?: string
  autoFocus?: boolean
  list?: string
  min?: number | string
  max?: number | string
  step?: number | string
  minLength?: number
  maxLength?: number
  pattern?: string
  size?: number | string
  rows?: number
  cols?: number
  text?: string
  inline?: boolean
  border?: boolean
  switch?: boolean
  round?: boolean
  square?: boolean
  inputsClass?: string
  inputClass?: string
  options?: SelectOption[]
  optionsClass?: string
  optionClass?: string
  classes?: Record<string, string>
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
  validMessage?: string | null
  handler?: FieldChangeHandler
  prepareValue?: FieldPrepareFunction
  validate?: FieldValidateFunction
  onLoad?: FieldContextFunction
  onFocus?: FieldContextFunction
  onBlur?: FieldContextFunction
  onChange?: FieldContextFunction
  onValid?: FieldContextFunction
  onInvalid?: FieldContextFunction
  onUnvalidate?: FieldContextFunction
  onReset?: FieldContextFunction
  Layout?: React.FC
  Label?: FieldPartComponent
  Message?: FieldPartComponent
  Prefix?: FieldPartComponent
  Suffix?: FieldPartComponent
  Input?: FieldPartComponent
} & Partial<FieldModelDefaults>
  & Partial<FieldRenderDefaults>

export type FieldSpec = Partial<Omit<FieldProps, 'form'>>

// The specification for a field whose value has a known type.  The value,
// default and the validate and prepareValue functions use that type.  The
// input types are extensible (e.g. a search input has an `onSearch` function
// and a select has `options`), and the props of a custom input aren't known
// here, so any other property is allowed, as `unknown`.  The properties that
// are listed in FieldProps are still checked.
export type TypedFieldSpec<Value> =
  Omit<FieldSpec, 'value' | 'default' | 'validate' | 'prepareValue'> & {
    value?: Value
    default?: Value
    validate?: FieldValidateFunction<Value>
    prepareValue?: FieldPrepareFunction<Value>
    [inputProp: string]: unknown
  }

// A set of field specifications for a form with values of type Values.  The
// keys that are values of the form are checked against their types.  Other
// keys are allowed so that one set of fields defined for an entity can be
// shared by several forms which each use a subset of them.
export type TypedFieldSpecs<Values extends object> =
  { [K in keyof Values & string]?: TypedFieldSpec<Values[K]> } &
  Record<string, FieldSpec & { [inputProp: string]: unknown }>
export type InputType = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

export type FieldState = {
  status: FieldStatusFlags
  value?: FieldValue
  message?: string | null
  initialValue?: FieldValue
  error: null | FormErrorItem
}
export type FieldValue = string | number | boolean | object | undefined | null
export type FieldValues = Record<string, FieldValue>

export type AddFieldState = Partial<FieldState> | AddFieldStateFn
export type AddFieldStateFn = (state: FieldState) => Partial<FieldState>
export type FieldStateSetter = (state?: AddFieldState, callback?: StateCallback) => void


export type FieldActions = {
  validate: (callback?: StateCallback) => Promise<FieldValidateResultObject>,
  unvalidate: () => void
  reset: (e?: EventWithPreventDefault) => void
  onChange: (value: FieldValue) => void
  onFocus: VoidFunction
  onBlur: VoidFunction
  setFocus: (e?: EventWithPreventDefault) => void
  setValue: (value: FieldValue, event?: EventWithPreventDefault) => void
  setValid: (message?: string, e?: EventWithPreventDefault) => void
  setInvalid: (message?: string, e?: EventWithPreventDefault) => void
  setChangedState: FieldStateSetter
  setValidatingState: FieldStateSetter
  setInvalidState: FieldStateSetter
  setValidState: FieldStateSetter
  setUnvalidatedState: FieldStateSetter
  setFocusState: FieldStateSetter
  setBlurState: FieldStateSetter
  setDisabledState: FieldStateSetter
  setEnabledState: FieldStateSetter
  setResetState: FieldStateSetter

  // Not really actions
  inputRef?: React.RefObject<InputType|null>
  resetRef?: React.RefObject<FieldResetter|null>
}



export type FieldOnName =
  'load' | 'focus' | 'blur' | 'change' |
  'valid' | 'invalid' | 'unvalidate' | 'reset'

export type FieldOnHandler = () => void
export type FieldOnHandlers = Record<FieldOnName, FieldOnHandler>

export type FieldContextItems =
  Omit<FieldProps, 'validate' | 'message' | 'onChange' | 'onFocus' | 'onBlur'> &
  FieldState &
  FieldActions

// The interface that a field presents to the form that it's attached to
export type FieldHandle = {
  getValue: () => FieldValue
  getLabel: () => string | undefined
  validate: () => Promise<FieldValidateResultObject>
  reset: () => void
  unvalidate: () => void
  setFocus: () => void
  setValue: (value: FieldValue) => void
  setInvalid: (message?: string) => void
}

export type FieldContextFunction = (field: FieldContextItems) => void
export type FieldChangeHandler<Input=InputType> = (field: FieldContextItems) =>
  (e: ChangeEvent<Input>) => void

// export type FieldInputValue = boolean | number | string | null | undefined
export type FieldResetter = {
  reset: () => void
}

// The validate and prepareValue functions are declared using method syntax
// so that TypeScript checks their arguments bivariantly.  This allows a
// function to declare a narrower value type, e.g. (value: string) => ...
export type FieldValidateFunction<Value = FieldValue> = {
  validate(
    value: Value,
    field: FieldContextItems,
    resolve: FieldValidateResolve,
    reject: FieldValidateReject
  ): void | FieldValidateResult | Promise<FieldValidateResult>
}['validate']

export type FieldPrepareFunction<Value = FieldValue> = {
  prepare(input: Value): FieldValue
}['prepare']

export type FieldValidateResult = FieldValue | FieldValidateResultObject
export type FieldValidateResultObject = {
  name?: string
  value?: FieldValue,
  message?: string | null,
  reason?: string | null
  status?: FieldStatusFlags
  data?: object
}

export type FieldValidateResolve = (submit: FieldValidateResultObject) => void
export type FieldValidateReject = (submit: FieldValidateResultObject) => void

export type FieldValidator = (
  resolve: (submit: FieldValidateResultObject) => void,
  reject: (submit: FieldValidateResultObject) => void
) => void

// MoreItems can add new properties or replace the type of existing ones
export type UseFieldWith<MoreItems=object> =
  Omit<FieldContextItems, keyof MoreItems> & MoreItems

export type UseFieldProps = {
  children?: FieldChildren
}

// The field is passed to the Label, Input, Message, Prefix and Suffix
// components, and to input types.  The default components will use the field
// from the context if they're not given one.
export type FieldPartProps = {
  field?: FieldContextItems
}

// A custom component can use the field, or declare its own optional props.
// Components that use the field should annotate their props as FieldPartProps.
export type FieldPartComponent = React.FC<FieldPartProps> | React.FC

export type FieldLayoutProps = FieldPartProps & {
  children?: ReactNode
}

export type SelectOption = SelectValue | SelectOptionObject
export type SelectValue = string | number | boolean
export type SelectOptionObject = {
  value: string | number | null
  text?: ReactNode
  className?: string
  disabled?: boolean
}

export type LabelCSSProperties = {
  '--required-text'?: string
  '--optional-text'?: string | number
} & React.CSSProperties
