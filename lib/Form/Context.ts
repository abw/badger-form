import { useLayoutEffect, useRef, useState } from 'react'
import { Model, debugFunction } from '@abw/react-model'
import {
  doNothing, extract, isArray, isFunction, isObject, isString,
  noValue
} from '@abw/badger-utils'
import { useModelState, useStableFunctions } from '../Model.js'
import { formStatusSets } from '../Status.js'
import { formDefaults, formModelDefaults } from './defaults.js'
import { formFieldProperties } from '../Config.js'
import { FieldHandle, FieldValidateResultObject, FieldValue, FieldValues } from '../Field/types.js'
import { callFunctions, stringToObject } from '../Utils.js'
import { EventWithPreventDefault, FormStatusChange, StateCallback } from '../types.js'
import {
  CHANGED, FULFILLED, INVALID, RESET, SUBMITTED, SUBMITTING,
  UNVALIDATED, VALID, VALIDATING
} from '../Constants.js'
import {
  AddFormState, AddFormStateFn, FieldSchema, FormErrorObjectItem, FormProps,
  FormRenderProps, FormState, FormSubmitData, FormSubmitError,
  FormSubmitResponse, FormValidator, FormValidatorResults, UseFormWith
} from './types.js'

const useFormModel = (props: FormProps): FormRenderProps => {
  const propsRef = useRef(props)
  propsRef.current = props

  const debug = debugFunction({
    debug:       props.debug,
    debugPrefix: 'Form > ',
    debugColor:  'rebeccapurple'
  })

  const fieldsRef = useRef<Record<string, FieldHandle>>({ })

  // A stable object, always up to date, which is passed to onLoad() and
  // onSuccess() so that they can hold on to it
  const [handle] = useState(() => ({ }) as FormRenderProps)

  const { stateRef, mountedRef, setState } = useModelState<FormState>(
    () => {
      const initialValues = { ...props.hidden }
      return {
        initialValues,
        status: formStatusSets.reset,
        values: { ...initialValues },
        errors: [ ],
        error: null
      }
    },
    () => Object.assign(handle, getContext())
  )

  const getContext = (): FormRenderProps => ({
    ...formDefaults,
    ...propsRef.current,
    ...stateRef.current,
    ...actions
  } as unknown as FormRenderProps)

  //--------------------------------------------------------------------------
  // Status
  //--------------------------------------------------------------------------
  const setStatus = (
    status: FormStatusChange,
    addState: AddFormState = {},
    callback: StateCallback = doNothing
  ) => setState(
    oldState => ({
      ...(
        isFunction<AddFormStateFn>(addState)
          ? addState(oldState)
          : addState
      ),
      status: {
        ...oldState.status,
        ...(formStatusSets[status] || { [status]: true })
      },
    }),
    callback
  )
  const statusSetter = (status: FormStatusChange) =>
    (state?: AddFormState, callback?: StateCallback) =>
      setStatus(status, state, callback)

  const setResetState       = statusSetter(RESET)
  const setChangedState     = statusSetter(CHANGED)
  const setValidatingState  = statusSetter(VALIDATING)
  const setInvalidState     = statusSetter(INVALID)
  const setValidState       = statusSetter(VALID)
  const setUnvalidatedState = statusSetter(UNVALIDATED)
  const setSubmittingState  = statusSetter(SUBMITTING)
  const setSubmittedState   = statusSetter(SUBMITTED)

  // Fields
  const fieldSpec = (name: string, props: FieldSchema) => {
    const defaults = propsRef.current.fields?.[name] ?? { }
    const value    = props.value ?? propsRef.current.values?.[name]
    return {
      name,
      ...extract(propsRef.current, formFieldProperties),
      ...defaults,
      ...props,
      value
    }
  }
  const attachField = (name: string, field: FieldHandle) => {
    debug(`attaching ${name} field`)
    fieldsRef.current[name] = field
    setState(
      state => ({
        values: {
          ...state.values,
          [name]: field.getValue()
        }
      })
    )
  }
  const detachField = (name: string) => {
    debug(`detaching ${name} field`)
    delete fieldsRef.current[name]
  }


  //--------------------------------------------------------------------------
  // Field focus
  //--------------------------------------------------------------------------
  const setFocus = (name: string, event?: EventWithPreventDefault) => {
    event?.preventDefault()
    fieldsRef.current[name]?.setFocus()
  }

  //--------------------------------------------------------------------------
  // Set/Reset
  //--------------------------------------------------------------------------
  const reset = (e?: EventWithPreventDefault) => {
    if (! mountedRef.current) {
      return
    }
    debug('reset()')
    e?.preventDefault()
    resetFields()
    setResetState(
      {
        errors: [ ],
        error: null,
      },
      propsRef.current.onReset
    )
  }
  const resetFields = () => {
    debug('resetFields()')
    Object.values(fieldsRef.current).forEach(
      field => field.reset()
    )
  }
  const setValue = (name: string, value: FieldValue) => {
    // JFDI - called by fields when they change
    debug(`setValue(${name}, ${value})`)
    setChangedState(
      state => ({
        ...state,
        values: {
          ...state.values,
          [name]: value
        }
      })
    )
  }
  const setValues = (values: FieldValues, event?: EventWithPreventDefault) => {
    debug('setValues():', values)
    event?.preventDefault()
    Object.entries(values).forEach(
      ([name, value]) => fieldsRef.current[name]?.setValue(value)
    )
  }
  const setHidden = (values: FieldValues) => {
    const hidden = {
      ...stateRef.current.hidden,
      ...values
    }
    setState( () => ({ hidden }) )
  }

  //--------------------------------------------------------------------------
  // Submit
  //--------------------------------------------------------------------------
  const submit = (event?: EventWithPreventDefault) => {
    debug('submit()')
    event?.preventDefault()
    validate()
      .then( submit => handleSubmit(submit) )
      .catch( submit => debug('Form is NOT valid:', submit) )
  }

  const validate = async (): Promise<FormSubmitData> => {
    debug('validate()')
    setValidatingState()

    return new Promise<FormSubmitData>( validator() )
      .then(
        submit => {
          debug('validate passed: ', submit)
          setValidState(
            { submit, error: null, errors: [ ] },
            propsRef.current.onValid
          )
          return submit
        }
      )
      .catch(
        submit => {
          debug('validate failed: ', submit)
          handleError({
            error: submit.error, errors: submit.errors
          })
          throw submit
        }
      )
  }

  const validator = (): FormValidator => {
    return (resolve, reject) => Promise.allSettled(
      Object.values(fieldsRef.current).map(
        field => field.validate()
      )
    )
      .then(
        results => results.reduce(
          // (submit, {status, value, reason}) => {
          (submit, {status, ...rest}) => {
            if (status === FULFILLED) {
              const { value } = rest as PromiseFulfilledResult<FieldValidateResultObject>
              Object.assign(
                submit.values,
                value.data || { [value.name as string]: value.value }
              )
            }
            else {
              const { reason } = rest as PromiseRejectedResult
              submit.errors.push(reason)
              // submit.errors.push(reason as FormErrorItem)
            }
            return submit
          },
          {
            values: { ...stateRef.current.values },
            errors: [ ],
          } as FormValidatorResults
        )
      )
      .then(
        submit => {
          debug('field validation complete: ', submit)
          if (submit.errors?.length) {
            debug('errors detected, rejecting: ', submit)
            return reject(submit)
          }
          if (propsRef.current.validate) {
            debug('validating form: ', submit)
            return propsRef.current.validate(
              submit.values, getContext()
            )
              .then( values => resolve({ ...submit, values }) )
              .catch( failed => reject(failed) )
          }
          return resolve(submit)
        }
      )
  }

  const unvalidate = () => {
    Object.values(fieldsRef.current).map(
      field => field.unvalidate()
    )
    setUnvalidatedState()
  }

  const handleSubmit = (submit: FormSubmitData) => {
    debug('Form is valid, handling submission:', submit)
    const onSubmit = propsRef.current.onSubmit
    if (noValue(onSubmit)) {
      window.alert(
        "You haven't defined an onSubmit handler: " + JSON.stringify(submit.values)
      )
      return
    }
    setSubmittingState(
      { },
      async () => {
        debug('calling onSubmit handler: ', submit)
        try {
          const response = await onSubmit(
            submit.values,
            getContext()
          )
          debug('onSubmit response:', response)
          setSubmittedState()
          if (response?.ok || response?.status === 200) {
            debug(`Success response ok:${response?.ok} status:${response?.status}`)
            handleSuccess(response)
          }
          else if (response?.status && response.status >= 400 && response.status <= 500) {
            debug(`Error response status:${response?.status}`)
            handleError(response.data)
          }
          else {
            throw new Error(`Unknown response: ${response?.status}`)
          }
        }
        catch (error) {
          debug('onSubmit error:', error)
          setSubmittedState()
          handleError(
            error instanceof Error
              ? { error: error.message }
              : isString(error)
                ? { error }
                : error as FormSubmitError
          )
        }
      }
    )
  }
  const handleSuccess = (response: FormSubmitResponse) => {
    debug('handleSuccess()', response)
    const onSuccess = propsRef.current.onSuccess || doNothing
    setValidState(
      { },
      callFunctions(
        () => onSuccess(response, handle),
        propsRef.current.resetOnSuccess ? () => reset() : undefined,
        propsRef.current.unvalidateOnSuccess ? () => unvalidate() : undefined
      )
    )
  }
  const handleError = (params: FormSubmitError = { }) => {
    // TODO: reset transient fields, reset form, etc
    // extract error/errors into state
    debug('handleError()', params)
    if (params.errors) {
      params.errors = sanitiseErrors(params.errors)
    }

    const firstField = isArray(params?.errors)
      ? fieldErrors(params.errors)
      : null

    // onFailure is provided as an alias for onError for backwards compatibility
    const onError = propsRef.current.onError || propsRef.current.onFailure || doNothing

    setInvalidState(
      params,
      callFunctions(
        () => onError(params),
        firstField
          ? () => firstField.setFocus()
          : undefined
      )
    )
  }
  const fieldErrors = (errors: FormErrorObjectItem[]) => {
    debug(`fieldErrors: `, errors)
    const fields = errors.reduce(
      (fields: FieldHandle[], error) => {
        const name = error.name ?? error.param ?? error.field
        const { message } = error
        const field = name ? fieldsRef.current[name] : null
        if (field) {
          error.label ||= field.getLabel()
          field.setInvalid(message)
          fields.push(field)
        }
        return fields
      },
      [ ] as FieldHandle[]
    )
    const {
      focusInvalidField=formModelDefaults.focusInvalidField
    } = propsRef.current
    return focusInvalidField && fields.length
      ? fields[0]
      : null
  }
  const sanitiseErrors = (errors: FormErrorObjectItem[]): FormErrorObjectItem[] => {
    // convert an object of errors, e.g. { username: 'Already taken' }
    // into an array: [ { name: 'username', message: 'Already taken' }]
    if (isObject(errors)) {
      errors = Object.entries(errors).map(
        ([name, error]) => ({
          name,
          ...stringToObject(error as string, 'message') as FormErrorObjectItem
        })
      )
    }
    if (! isArray(errors)) {
      throw new Error(`Invalid errors type (not an array or object)`)
    }
    errors.forEach(
      error => error.message ??= error.error
    )
    return errors
  }

  const actions = useStableFunctions({
    fieldSpec, attachField, detachField,
    setFocus,
    reset,
    validate, unvalidate,
    submit,
    setValue, setValues, setHidden,
    // should this be kept internal?
    setStatus,
    setResetState,
    setChangedState,
    setValidatingState,
    setValidState,
    setInvalidState,
    setUnvalidatedState,
    setSubmittingState,
    setSubmittedState,
    handleError
  })

  const context = getContext()
  Object.assign(handle, context)

  // This runs after the fields have been attached
  useLayoutEffect(
    () => propsRef.current.onLoad?.(handle),
    // only call this when the form is mounted
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  return context
}

const generated = Model<FormProps, FormRenderProps>(useFormModel, { name: 'Form' })

export const {
  Context,
  Provider,
  Consumer,
  Children,
  Use
} = generated

export const useForm = <Values extends object = FieldValues>(): UseFormWith<Values> =>
  Use() as unknown as UseFormWith<Values>

export default generated
