import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { loadEnvFile } from 'node:process';
import { google } from '@ai-sdk/google';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import * as z from 'zod/v4';
import { runQa } from './qaAgent.js';

try { loadEnvFile(); } catch (error) {
  if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error;
}
const { GOOGLE_GENERATIVE_AI_API_KEY: key, QA_MODEL_ID: modelId, PLAYWRIGHT_MCP_ENTRY: browserEntry } = process.env;
if (!key || !modelId || !browserEntry) throw new Error('Configure the QA model and PLAYWRIGHT_MCP_ENTRY.');

const fixtureUrl = 'http://localhost:5177';
const clientInfo = { name: 'lab06-qa', version: '1.0.0' };
const audit = new Client(clientInfo);
const browser = new Client(clientInfo);
const prompt = createInterface({ input: process.stdin, output: process.stdout });
const signal = AbortSignal.timeout(120_000);
const textResult = z.object({
  isError: z.boolean().optional(),
  content: z.array(z.object({ type: z.literal('text'), text: z.string().max(50_000) })).min(1).max(3),
});

try {
  await audit.connect(new StdioClientTransport({
    command: process.execPath,
    args: ['--import', 'tsx', 'src/index.ts'],
    cwd: fileURLToPath(new URL('../', import.meta.url)),
  }));
  await browser.connect(new StdioClientTransport({
    command: process.execPath,
    args: [resolve(browserEntry), '--headless', '--isolated', '--allowed-origins', fixtureUrl],
  }));
  const result = await runQa(google(modelId), {
    audit: async (name, scope, signal) => {
      const result = await audit.callTool({ name, arguments: { scope } }, { signal, timeout: 10_000 });
      return result.structuredContent;
    },
    snapshot: async (signal) => {
      const options = { signal, timeout: 20_000 };
      const navigation = await browser.callTool({ name: 'browser_navigate', arguments: { url: fixtureUrl } }, options);
      if (navigation.isError) throw new Error('Fixture navigation failed');
      const output = textResult.parse(await browser.callTool({ name: 'browser_snapshot' }, options));
      if (output.isError) throw new Error('Fixture snapshot failed');
      const snapshot = output.content.map((entry) => entry.text).join('\n');
      const labels = [
        ['heading', 'Bảng tin bằng chứng'], ['textbox', 'Chú thích'], ['button', 'Ảnh bằng chứng'],
        ['button', 'Thích'], ['button', 'Xác minh (mô phỏng)'], ['button', 'Chia sẻ'],
      ];
      return {
        controls: labels.map(([role, name]) => ({ role, name, present: snapshot.includes(role + ' "' + name + '"') })),
        unnamedButtons: snapshot.split('\n').filter((line) => /^\s*- button(?:\s*\[|\s*$)/.test(line)).length,
      };
    },
  }, async (patch) => {
    // JSON escaping prevents a generated diff from emitting terminal control characters.
    console.log(JSON.stringify(patch, null, 2));
    return (await prompt.question('Duyệt bản nháp? Gõ yes để duyệt: ', { signal })) === 'yes';
  }, signal);
  console.log(JSON.stringify(result, null, 2));
} finally {
  prompt.close();
  await Promise.allSettled([audit.close(), browser.close()]);
}
