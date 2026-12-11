import assert from 'node:assert/strict'
import test from 'node:test'
import { createDraftTool } from './draftTool.js'

const input = { reelId: '0123456789abcdef01234567', verifiedData: { summary: 'Nội dung' } }

test('draft validates input and gates concurrent calls, cancellation, abort and approval', async (t) => {
  const fetcher = t.mock.method(globalThis, 'fetch', async () => Response.json({ source: { kind: 'demo' } }))
  let staged = 0
  const lifecycle = new AbortController()
  let exposeConfirmation
  let confirmation
  const createConfirmation = () => new Promise((resolve) => { exposeConfirmation = resolve })
  confirmation = createConfirmation()
  const tool = createDraftTool({
    signal: lifecycle.signal,
    confirm: (_preview, signal) => new Promise((resolve) => {
      signal.addEventListener('abort', () => resolve(false), { once: true })
      exposeConfirmation(resolve)
    }),
    stage(preview) { return { ...preview, id: ++staged } },
  })

  await assert.rejects(tool.execute({ ...input, extra: 'field' }))
  assert.equal(fetcher.mock.callCount(), 0)
  const denied = tool.execute(input)
  const reject = await confirmation
  await assert.rejects(tool.execute(input), /Đang chờ/)
  reject(false)
  await assert.rejects(denied, /Đã hủy/)
  assert.equal(staged, 0)

  await assert.rejects(tool.execute(input, { requestUserInteraction: async () => true }), /Đã hủy/)
  assert.equal(staged, 0)

  confirmation = createConfirmation()
  const approved = tool.execute(input, { requestUserInteraction: (show) => show() })
  const accept = await confirmation
  accept(true)
  assert.match((await approved).content[0].text, /: 1$/)
  assert.equal(staged, 1)

  confirmation = createConfirmation()
  const runtime = new AbortController()
  const aborted = tool.execute(input, { signal: runtime.signal })
  await confirmation
  runtime.abort()
  await assert.rejects(aborted, { name: 'AbortError' })
  assert.equal(staged, 1)
})
