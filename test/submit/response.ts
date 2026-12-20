import { test, expect } from 'vitest'
import { classifyResponse } from '@/lib/Submit/Response'

test('ok is a success', async () => {
  expect(await classifyResponse({ ok: true })).toMatchObject({ kind: 'success' })
  expect(await classifyResponse({ ok: true, status: 400 })).toMatchObject({ kind: 'success' })
})

test('any 2xx status is a success', async () => {
  for (const status of [200, 201, 202, 204]) {
    expect(await classifyResponse({ status })).toMatchObject({ kind: 'success', status })
  }
})

test('400, 409 and 422 mean the data was not valid', async () => {
  for (const status of [400, 409, 422]) {
    expect(await classifyResponse({ status, data: { a: 1 } }))
      .toMatchObject({ kind: 'invalid', status, data: { a: 1 } })
  }
})

test('other statuses are errors', async () => {
  for (const status of [301, 401, 403, 404, 500, 503]) {
    expect(await classifyResponse({ status })).toMatchObject({ kind: 'error', status })
  }
})

test('ok: false without a status means the data was not valid', async () => {
  expect(await classifyResponse({ ok: false, data: { errors: [] } }))
    .toMatchObject({ kind: 'invalid' })
})

test('nothing, or an object with no ok or status, is an error', async () => {
  expect(await classifyResponse(undefined)).toMatchObject({ kind: 'error', data: 'Unknown response: undefined' })
  expect(await classifyResponse({ })).toMatchObject({ kind: 'error' })
})

test('a fetch Response has its JSON body read', async () => {
  const json = { 'content-type': 'application/problem+json' }
  const ok = await classifyResponse(new Response('{"id":1}', { status: 201, headers: { 'content-type': 'application/json' } }))
  expect(ok).toMatchObject({ kind: 'success', status: 201, data: { id: 1 } })
  const invalid = await classifyResponse(new Response('{"errors":{"a":"Bad"}}', { status: 422, headers: json }))
  expect(invalid).toMatchObject({ kind: 'invalid', status: 422, data: { errors: { a: 'Bad' } } })
  const broken = await classifyResponse(new Response('not json', { status: 500, headers: json }))
  expect(broken).toMatchObject({ kind: 'error', status: 500, data: undefined })
})
