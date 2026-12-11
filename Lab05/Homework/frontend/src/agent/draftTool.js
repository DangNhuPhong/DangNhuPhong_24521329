import { z } from 'zod'
import { idPattern, readEvidence, reelIdSchema } from './useEvidenceTools.js'
import { executionSignal, textResult } from './webmcpRegistry.js'

export const draftSchema = z.strictObject({
  reelId: reelIdSchema,
  verifiedData: z.strictObject({ summary: z.string().trim().min(1).max(500) }),
})

export function createDraftTool({ signal: lifecycle, confirm, stage }) {
  let inProgress = false
  return {
    name: 'draftCommunityAppeal',
    description: 'Xem trước và xin xác nhận trước khi lưu một bản nháp trong trang.',
    annotations: { readOnlyHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        reelId: { type: 'string', pattern: idPattern },
        verifiedData: {
          type: 'object',
          properties: { summary: { type: 'string', minLength: 1, maxLength: 500 } },
          required: ['summary'],
          additionalProperties: false,
        },
      },
      required: ['reelId', 'verifiedData'],
      additionalProperties: false,
    },
    async execute(rawInput, context) {
      const { reelId, verifiedData } = draftSchema.parse(rawInput)
      if (inProgress) throw new Error('Đang chờ xử lý bản nháp khác.')
      const signal = executionSignal(lifecycle, context)
      signal.throwIfAborted()
      inProgress = true
      try {
        const input = { reelId }
        const [evidence, timeline] = await Promise.all([
          readEvidence('telemetry', input, signal),
          readEvidence('timeline', input, signal),
        ])
        signal.throwIfAborted()
        const preview = { reelId, summary: verifiedData.summary, evidence, timeline }
        let pageApproved = false
        const showPreview = async () => {
          signal.throwIfAborted()
          pageApproved = await confirm(preview, signal)
          return pageApproved
        }
        const approved = typeof context?.requestUserInteraction === 'function'
          ? await context.requestUserInteraction(showPreview)
          : await showPreview()
        signal.throwIfAborted()
        if (approved !== true || pageApproved !== true) throw new Error('Đã hủy bản nháp.')
        const draft = stage(preview)
        return textResult('Đã tạo bản nháp: ' + draft.id)
      } finally {
        inProgress = false
      }
    },
  }
}
