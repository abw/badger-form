// Hooks shared by the form and field models
import { useLayoutEffect, useRef, useState } from 'react'
import { StateCallback } from './types.js'

/**
  State for a model.  The current state is held in a ref so that functions can
  read it as soon as it's been changed, without waiting for the component to
  render again.  The optional callback passed to `setState()` is called once
  the change has been rendered.
 */
export const useModelState = <State>(
  initialState: () => State,
  onChange?: () => void
) => {
  const [initial] = useState(initialState)
  const stateRef = useRef(initial)
  const mountedRef = useRef(true)
  const callbacks = useRef<StateCallback[]>([])
  const [, setVersion] = useState(0)

  useLayoutEffect(
    () => {
      mountedRef.current = true
      return () => { mountedRef.current = false }
    },
    []
  )

  useLayoutEffect(
    () => {
      callbacks.current.splice(0).forEach( callback => callback() )
    }
  )

  const setState = (
    changes: (state: State) => Partial<State>,
    callback?: StateCallback
  ) => {
    if (! mountedRef.current) {
      return
    }
    stateRef.current = { ...stateRef.current, ...changes(stateRef.current) }
    onChange?.()
    if (callback) {
      callbacks.current.push(callback)
    }
    setVersion( version => version + 1 )
  }

  return { stateRef, mountedRef, setState }
}

/**
  Returns functions which never change, each of which calls the latest version
  of the corresponding function.  This means that they can safely be saved and
  called later, e.g. by an `onLoad` handler.
 */
export const useStableFunctions = <Functions extends object>(
  functions: Functions
): Functions => {
  const latest = useRef(functions)
  latest.current = functions
  const [stable] = useState(
    () => Object.fromEntries(
      Object.keys(functions).map(
        name => [
          name,
          (...args: unknown[]) => (
            latest.current[name as keyof Functions] as (...args: unknown[]) => unknown
          )(...args)
        ]
      )
    ) as Functions
  )
  return stable
}
