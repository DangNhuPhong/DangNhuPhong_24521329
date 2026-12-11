import { MockLanguageModelV3 } from 'ai/test';
import { expect, it, vi } from 'vitest';
import { runQa, type Patch, type QaEvidence } from './qaAgent.js';

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 1, text: 1, reasoning: 0 },
};
const evidence: QaEvidence = {
  audit: async () => ({ status: 'clean', findings: [] }),
  snapshot: async () => ({ controls: [] }),
};
const patch: Patch = {
  file: 'web/src/components/PostStream.tsx',
  explanation: 'Name a fixture control',
  diff: '- <button />\n+ <button aria-label="Mở chi tiết" />',
};
type ModelResult = Awaited<ReturnType<MockLanguageModelV3['doGenerate']>>;
const call = (toolName: string, toolCallId: string, input: object): ModelResult => ({
  content: [{ type: 'tool-call', toolName, toolCallId, input: JSON.stringify(input) }],
  finishReason: { unified: 'tool-calls', raw: 'tool-calls' },
  usage, warnings: [],
});
const finished: ModelResult = {
  content: [{ type: 'text', text: 'QA hoàn tất.' }],
  finishReason: { unified: 'stop', raw: 'stop' },
  usage, warnings: [],
};

it('bounds a model that never stops calling a read tool to 15 steps', async () => {
  let steps = 0;
  const model = new MockLanguageModelV3({
    doGenerate: async () => call('auditWcag', String(++steps), { scope: 'web' }),
  });
  const review = vi.fn(async () => true);
  const result = await runQa(model, evidence, review);
  expect(result.steps).toBe(15);
  expect(model.doGenerateCalls).toHaveLength(15);
  expect(review).not.toHaveBeenCalled();
});
it('cancels when the user rejects the concrete draft', async () => {
  const model = new MockLanguageModelV3({ doGenerate: call('stagePatch', 'patch-1', patch) });
  const review = vi.fn(async () => false);
  const result = await runQa(model, evidence, review);
  expect(review).toHaveBeenCalledExactlyOnceWith(patch);
  expect(result).toMatchObject({ status: 'canceled', steps: 1 });
  expect(result).not.toHaveProperty('draft');
  expect(model.doGenerateCalls).toHaveLength(1);
});
it('resumes with the reviewed input and does not reset the step budget', async () => {
  const reads = Array.from({ length: 13 }, (_, i) => call('auditWcag', 'read-' + i, { scope: 'web' }));
  const model = new MockLanguageModelV3({ doGenerate: [...reads, call('stagePatch', 'patch-1', patch), finished] });
  const review = vi.fn(async () => true);
  const result = await runQa(model, evidence, review);
  expect(model.doGenerateCalls).toHaveLength(15);
  expect(review).toHaveBeenCalledExactlyOnceWith(patch);
  expect(result).toMatchObject({ status: 'done', steps: 15, draft: { ...patch, status: 'reviewed-draft' } });
});
