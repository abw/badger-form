import { ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { Model, debugFunction } from '@abw/react-model'
import { doNothing, isFunction, isObject, isString } from '@abw/badger-utils'
import { useModelState, useStableFunctions } from '../Model.js'
import { fieldStatusSets } from '../Status.js'
import { callFunctions, lengthEmpty } from '../Utils.js'
import { EventWithPreventDefault, FieldStatusChange, StateCallback } from '../types.js'
import { fieldDefaults } from './defaults.js'
import {
  BLUR, CHANGED, DISABLED, ENABLED, FOCUS, INVALID, RESET, RESET_DISABLED,
  UNVALIDATED, VALID, VALIDATING
} from '../Constants.js'
import {
  AddFieldState, AddFieldStateFn, FieldContextItems, FieldHandle,
  FieldOnName, FieldProps, FieldResetter, FieldState, FieldValidateFunction,
  FieldValidateReject, FieldValidateResolve, FieldValidateResultObject,
  FieldValidator, FieldValue, InputType, UseFieldWith
} from './types.js'

const useFieldModel = (props: FieldProps): FieldContextItems => {
  const propsRef = useRef(props)
  propsRef.current = props

  const debug = debugFunction({
    debug:       props.debug,
    debugPrefix: 'Field > ',
    debugColor:  'teal'
  })

  // TODO: this doesn't work with TextArea
  const inputRef = useRef<InputType>(null)
  const resetRef = useRef<FieldResetter>(null)

  const { stateRef, mountedRef, setState } = useModelState<FieldState>(
    () => ({
      initialValue: props.value,
      status: props.disabled
        ? fieldStatusSets.resetDisabled
        : fieldStatusSets.reset,
      value: props.value,
      error: null
    })
  )

  const config = () => ({
    ...fieldDefaults,
    ...propsRef.current
  })

  const getContext = (): FieldContextItems => {
    const context = {
      ...config(),
      ...stateRef.current,
      ...actions,
      inputRef,
      resetRef,
    }
    delete (context as Partial<FieldProps>).form
    return context as unknown as FieldContextItems
  }

  // call one of the onXXX handlers passed as properties
  const on = (name: FieldOnName) => () => {
    const handler = propsRef.current[
      `on${name.charAt(0).toUpperCase()}${name.slice(1)}` as 'onLoad'
    ]
    handler?.(getContext())
  }

  //--------------------------------------------------------------------------
  // Status
  //--------------------------------------------------------------------------
  const setStatus = (
    status: FieldStatusChange,
    addState: AddFieldState = {},
    callback: StateCallback = doNothing
  ) => setState(
    oldState => ({
      ...(
        isFunction<AddFieldStateFn>(addState)
          ? addState(oldState)
          : addState
      ),
      status: {
        ...oldState.status,
        ...(fieldStatusSets[status] || { [status]: true })
      }
    }),
    callback
  )
  const statusSetter = (status: FieldStatusChange) =>
    (state?: AddFieldState, callback?: StateCallback) =>
      setStatus(status, state, callback)

  const setChangedState    = statusSetter(CHANGED)
  const setValidatingState = statusSetter(VALIDATING)
  const setInvalidState    = statusSetter(INVALID)
  const setValidState      = statusSetter(VALID)
  const setUnvalidatedState = statusSetter(UNVALIDATED)
  const setFocusState      = statusSetter(FOCUS)
  const setBlurState       = statusSetter(BLUR)
  const setDisabledState   = statusSetter(DISABLED)
  const setEnabledState    = statusSetter(ENABLED)
  const setResetState = (state?: AddFieldState, callback?: StateCallback) =>
    setStatus(
      propsRef.current.disabled
        ? RESET_DISABLED
        : RESET,
      state, callback
    )

  const onFocus = () =>
    setFocusState({ }, on('focus'))

  const onBlur = () =>
    setBlurState(
      { },
      propsRef.current.validateOnBlur
        ? () => validation(on('blur'))
        : on('blur')
    )

  const setFocus = (e?: EventWithPreventDefault) => {
    e?.preventDefault()
    // imperatively focus
    inputRef.current?.focus()
  }

  //--------------------------------------------------------------------------
  // Change and reset
  //--------------------------------------------------------------------------
  const onChange = (input: FieldValue) => {
    debug(`onChange(${input})`)
    const {
      name, form, prepareValue,
      validateOnChange, validateOnInvalid=true, minValidateLength=1
    } = propsRef.current
    const value = prepareValue
      ? prepareValue(input)
      : input
    const { invalid } = stateRef.current.status
    const [length] = lengthEmpty(value)
    let validate = validateOnChange || (validateOnInvalid && invalid)

    // don't validate if it's a short input < minValidateLength
    // NO, this is wrong - we need to revalidate if we had an invalid input
    // (e.g. length > maxLength) and then we've backspace to bring it back
    // in line, or if we had a valid/invalid message when the length was
    // over the threshold and we've backspaced to bring it back under
    if (length < minValidateLength && ! invalid) {
      validate = false
    }

    setChangedState(
      { value },
      () => {
        form.setValue(name, value)
        if (validate) {
          validation(on('change'))
        }
        else {
          on('change')()
        }
      }
    )
  }

  const setValue = (value: FieldValue, event?: EventWithPreventDefault) => {
    event?.preventDefault()
    onChange(value)
  }

  const reset = (e?: EventWithPreventDefault) => {
    e?.preventDefault()
    const { name, form, prepareValue, message } = propsRef.current
    const { initialValue } = stateRef.current
    const value = prepareValue
      ? prepareValue(initialValue)
      : initialValue
    debug(`reset initialValue:${initialValue} => ${value}`)
    form.setValue(name, value)
    setResetState(
      { value, message },
      () => resetRef.current?.reset()
    )
    return value
  }

  //--------------------------------------------------------------------------
  // Validation
  //--------------------------------------------------------------------------
  const validation = (callback?: StateCallback) => {
    validate(callback).then(doNothing).catch(doNothing)
  }

  const validate = async (callback?: StateCallback): Promise<FieldValidateResultObject> => {
    debug('validate()')
    const result = {
      name:  propsRef.current.name,
      label: propsRef.current.label
    }
    return new Promise( validator() )
      .then(
        state => {
          debug('validate() passed:', state)
          setValidState(
            state,
            callFunctions(on('valid'), callback)
          )
          return {
            ...result,
            ...state
          }
        }
      )
      .catch(
        state => {
          debug('validate() failed:', state)
          setInvalidState(
            state,
            callFunctions(on('invalid'), callback)
          )
          throw {
            ...result,
            ...state
          }
        }
      )
  }

  const validator = (): FieldValidator =>
    async (resolve, reject) => {
      const { value='' } = stateRef.current
      const {
        validate, required, optional, requiredMessage, validMessage,
      } = config()
      const [ , empty] = lengthEmpty(value)

      setValidatingState()

      if (validate) {
        // if the field is optional then an empty value is OK and we don't
        // need to run the validation.
        if (empty && optional) {
          debug('optional field is empty')
          return resolve({ value, message: validMessage })
        }
        // if there's a validate property then we run it
        return await validateValidator(
          resolve, reject, validate, validMessage
        )
      }
      else if (empty) {
        return validateEmpty(
          resolve, reject, required, validMessage, requiredMessage
        )
      }
      else {
        debug('no validation defined')
        resolve({ value, message: validMessage })
      }
    }

  const validateValidator = async (
    resolve: FieldValidateResolve,
    reject: FieldValidateReject,
    validate: FieldValidateFunction,
    validMessage?: string | null
  ) => {
    debug('calling validate function')
    const field = getContext()
    try {
      debug(`calling validate function with value [${field.value}]`)
      // The validate() function can have a void return type, to handle the
      // case where it calls either the resolve or reject functions and
      // doesn't return a value.  In which case, this code following the call
      // to validate() is never reached.  However, that means that someone
      // could write a "type safe" function which DOESN'T call resolve or
      // reject and doesn't return any value.  So we need the extra guard to
      // default the value back to being the field.value.  Partly to keep
      // typescript happy, but also to help us sleep well at night.
      const value = await validate(field.value, field, resolve, reject)
        ?? field.value
      debug('validate function passed:', value)
      resolve(
        isObject(value)
          ? { message: validMessage, ...value }
          : { value, message: validMessage }
      )
    }
    catch (err: unknown) {
      debug('validate threw an error:', err)
      const message = isString(err)
        ? err
        : (err as Error).message
      debug('rejecting with message:', message)
      reject({ message })
    }
  }

  const validateEmpty = (
    resolve: FieldValidateResolve,
    reject: FieldValidateReject,
    required?: boolean,
    validMessage?: string | null,
    invalidMessage?: ReactNode
  ) => {
    if (required) {
      debug('failing validation - required field is empty')
      reject({ message: invalidMessage as string })
    }
    else {
      debug('passing validation - value is empty but not required')
      resolve({ message: validMessage })
    }
  }

  const setValid = (message?: string, e?: EventWithPreventDefault) => {
    e?.preventDefault()
    setValidState({ message }, on('valid'))
  }
  const setInvalid = (message?: string, e?: EventWithPreventDefault) => {
    e?.preventDefault()
    setInvalidState({ message }, on('invalid'))
  }
  const unvalidate = () =>
    setUnvalidatedState({ message: propsRef.current.message })

  const actions = useStableFunctions({
    onFocus, onBlur, onChange,
    setFocus, setValue, setValid, setInvalid,
    reset, validate, unvalidate,
    setResetState, setChangedState, setValidatingState, setValidState,
    setInvalidState, setUnvalidatedState, setFocusState, setBlurState,
    setDisabledState, setEnabledState,
  })

  //--------------------------------------------------------------------------
  // Attach the field to the form
  //--------------------------------------------------------------------------
  const [handle] = useState<FieldHandle>(
    () => ({
      getValue: () => stateRef.current.value,
      getLabel: () => propsRef.current.label,
      validate: () => actions.validate(),
      reset: () => actions.reset(),
      unvalidate: () => actions.unvalidate(),
      setFocus: () => actions.setFocus(),
      setValue: value => actions.setValue(value),
      setInvalid: message => setInvalidState({ message }),
    })
  )

  useLayoutEffect(
    () => {
      const { form, name } = propsRef.current
      mountedRef.current = true
      form.attachField(name, handle)
      return () => form.detachField(name)
    },
    [props.name, handle, mountedRef]
  )

  useLayoutEffect(
    () => on('load')(),
    // only call this when the field is mounted
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  return getContext()
}

const generated = Model<FieldProps, FieldContextItems>(useFieldModel, { name: 'Field' })

export const {
  Context,
  Provider,
  Consumer,
  Children,
  Use
} = generated

export const useField = <MoreItems=object>(): UseFieldWith<MoreItems> =>
  Use() as unknown as UseFieldWith<MoreItems>

// Used by components which can be passed the field as a property
export const useFieldOr = (field?: FieldContextItems) => {
  const context = useField()
  return field ?? context
}

export default generated
