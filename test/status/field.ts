import { describe, test, expect } from 'vitest'
import { fieldStatusSets } from '@/lib/Status'
import { FieldStatusChange, FieldStatusFlags } from '@/lib/types'

const change = (name: FieldStatusChange, status: FieldStatusFlags = {}) =>
  ({ ...status, ...fieldStatusSets[name] })

const reset = {
  valid: false,
  invalid: false,
  changed: false,
  validating: false,
  focus: false,
  disabled: false,
}

describe('field status', () => {
  test('should have reset states', () => {
    expect(change('reset')).toEqual(reset)
    expect(change('resetDisabled')).toEqual({ ...reset, disabled: true })
  })

  test.each<[FieldStatusChange, FieldStatusFlags]>([
    ['changed',     { valid: false, invalid: false, changed: true }],
    ['validating',  { valid: false, invalid: false, validating: true }],
    ['valid',       { valid: true,  invalid: false, validating: false }],
    ['invalid',     { valid: false, invalid: true,  validating: false }],
    ['unvalidated', { valid: false, invalid: false }],
    ['focus',       { focus: true }],
    ['blur',        { focus: false }],
    ['disabled',    { disabled: true }],
    ['enabled',     { disabled: false }],
  ])('should have %s status', (name, expected) => {
    expect(change(name)).toEqual(expected)
  })

  test('should apply a sequence of changes', () => {
    const steps: FieldStatusChange[] = ['focus', 'changed', 'validating', 'invalid', 'blur']
    const status = steps.reduce((status, step) => change(step, status), change('reset'))
    expect(status).toEqual({ ...reset, changed: true, invalid: true })
  })
})
