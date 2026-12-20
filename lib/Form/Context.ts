import { useLayoutEffect, useRef, useState } from 'react'
import { Model, debugFunction } from '@abw/react-model'
import {
  doNothing, extract, isFunction, isString,
  noValue
} from '@abw/badger-utils'
import { useModelState, useStableFunctions } from '../Model.js'
import { formStatusSets } from '../Status.js'
import { formDefaults, formModelDefaults } from './defaults.js'
import { formFieldProperties } from '../Config.js'
import { FieldHandle, FieldValidateResultObject, FieldValue, FieldValues } from '../Field/types.js'
import { callFunctions } from '../Utils.js'
import { adaptErrors } from '../Errors/index.js'
import { classifyResponse } from '../Submit/Response.js'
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
          handleError(submit)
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
            // wrap the call so that a function that isn't async, and one
            // that throws, are handled in the same way as one that is
            return Promise.resolve()
              .then( () => propsRef.current.validate?.(
                submit.values as FieldValues, getContext()
              ) as Promise<FieldValues> )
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
          const result = await classifyResponse(response)
          debug('classified response:', result)
          if (result.kind === 'success') {
            handleSuccess(result.response as FormSubmitResponse)
          }
          else if (result.kind === 'invalid') {
            handleError(result.data, result.status)
          }
          else {
            throw new Error(
              isString(result.data)
                ? result.data
                : adaptErrors(result.data, propsRef.current.errorAdapter)?.error
                  ?? `Unexpected response: ${result.status}`
            )
          }
        }
        catch (error) {
          debug('onSubmit error:', error)
          setSubmittedState()
          handleError(error)
        }
      }
    )
  }
  const handleSuccess = (response: FormSubmitResponse) => {
    debug('handleSuccess()', response)
    const onSuccess = propsRef.current.onSuccess || doNothing
    const {
      resetOnSuccess=formDefaults.resetOnSuccess,
      unvalidateOnSuccess
    } = propsRef.current
    setValidState(
      { },
      callFunctions(
        () => onSuccess(response, handle),
        resetOnSuccess ? () => reset() : undefined,
        unvalidateOnSuccess ? () => unvalidate() : undefined
      )
    )
  }
  const handleError = (payload?: unknown, status?: number) => {
    // Convert whatever we've been given (something thrown, the data in an
    // error response, or the results of validation) into the native format
    debug('handleError()', payload)
    const adapted = adaptErrors(payload, propsRef.current.errorAdapter)
    const params: FormSubmitError = adapted ?? {
      error: status
        ? `The data submitted was not valid (${status})`
        : `Unknown error`
    }
    const { errors, firstField } = fieldErrors(params.errors ?? [ ])

    // onFailure is provided as an alias for onError for backwards compatibility
    const onError = propsRef.current.onError || propsRef.current.onFailure || doNothing
    // the state always has errors so that old ones are cleared, but the
    // handler only gets them if there were some
    const reported = params.errors ? { ...params, errors } : params

    setInvalidState(
      { ...params, errors },
      callFunctions(
        () => onError(reported),
        firstField
          ? () => firstField.setFocus()
          : undefined
      )
    )
  }
  const fieldErrors = (errors: FormErrorObjectItem[]) => {
    debug(`fieldErrors: `, errors)
    const fields: FieldHandle[] = [ ]
    // return a new list so that we don't change the errors we were given
    const labelled = errors.map(
      error => {
        const name = error.name ?? error.param ?? error.field
        const field = name ? fieldsRef.current[name] : undefined
        if (! field) {
          return error
        }
        field.setInvalid(error.message)
        fields.push(field)
        return { ...error, label: error.label || field.getLabel() }
      }
    )
    const {
      focusInvalidField=formModelDefaults.focusInvalidField
    } = propsRef.current
    return {
      errors: labelled,
      firstField: focusInvalidField ? fields[0] : undefined
    }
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
