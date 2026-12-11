import { useEffect } from 'react'
import { z } from 'zod'
import { api } from '../lib/api.js'
import { executionSignal, registerBrowserTool, textResult } from './webmcpRegistry.js'

export const idPattern = '^[a-fA-F0-9]{24}$'
export const reelIdSchema = z.string().regex(new RegExp(idPattern))
const evidenceInput = z.strictObject({ reelId: reelIdSchema })
const inputSchema = {
  type: 'object',
  properties: { reelId: { type: 'string', pattern: idPattern } },
  required: ['reelId'],
  additionalProperties: false,
}

export async function readEvidence(endpoint, rawInput, signal) {
  const { reelId } = evidenceInput.parse(rawInput)
  if (endpoint !== 'telemetry' && endpoint !== 'timeline') throw new Error('Unknown evidence endpoint')
  signal?.throwIfAborted()
  return api('/v2/reels/' + reelId + '/' + endpoint, { signal })
}

export function useEvidenceTools() {
  useEffect(() => {
    const lifecycle = new AbortController()
    const dispose = [
      ['queryEvidenceTelemetry', 'Đọc telemetry và nguồn theo reel.', 'telemetry'],
      ['compareBanTimeline', 'Đối chiếu mốc công bố và clip theo độ chính xác nguồn.', 'timeline'],
    ].map(([name, description, endpoint]) => registerBrowserTool({
      name, description, inputSchema,
      annotations: { readOnlyHint: true, untrustedContentHint: true },
      async execute(input, context) {
        return textResult(await readEvidence(endpoint, input, executionSignal(lifecycle.signal, context)))
      },
    }))
    return () => {
      lifecycle.abort()
      dispose.forEach((unregister) => unregister())
    }
  }, [])
}
