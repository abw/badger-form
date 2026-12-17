import { describe, test, expect } from 'vitest'
import { formStatusSets } from '@/lib/Status'
import { FormStatusChange, FormStatusFlags } from '@/lib/types'

const change = (name: FormStatusChange, status: FormStatusFlags = {}) =>
  ({ ...status, ...formStatusSets[name] })

const reset = {
  valid: false,
  invalid: false,
  changed: false,
  validating: false,
  submitting: false,
  submitted: false,
}

describe('form status', () => {
  test.each<[FormStatusChange, FormStatusFlags]>([
    ['reset',       reset],
    ['changed',     { valid: false, invalid: false, changed: true }],
    ['validating',  { valid: false, invalid: false, validating: true }],
    ['valid',       { valid: true,  invalid: false, validating: false }],
    ['invalid',     { valid: false, invalid: true,  validating: false }],
    ['unvalidated', { valid: false, invalid: false }],
    ['submitting',  { submitting: true,  submitted: false }],
    ['submitted',   { submitting: false, submitted: true }],
  ])('should have %s status', (name, expected) => {
    expect(change(name)).toEqual(expected)
  })

  test('should apply a sequence of changes', () => {
    const steps: FormStatusChange[] = ['changed', 'validating', 'valid', 'submitting', 'submitted']
    const status = steps.reduce((status, step) => change(step, status), change('reset'))
    expect(status).toEqual({ ...reset, changed: true, valid: true, submitted: true })
  })
})
