import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { scanEnvLeaks, scanWcagButtons, type Finding, type Scope } from './scans.js';

export const scopeSchema = z.strictObject({ scope: z.enum(['web', 'api']) });
export const findingsSchema = z.strictObject({
  status: z.enum(['clean', 'findings', 'error']),
  findings: z.array(z.strictObject({
    file: z.string(), line: z.number().int().nonnegative(), rule: z.string(),
  })).max(250),
});

export function createAuditServer() {
  const server = new McpServer({ name: 'lab06-audit', version: '1.0.0' });
  function register(name: string, description: string, scan: (scope: Scope) => Promise<Finding[]>) {
    server.registerTool(name, {
      description, inputSchema: scopeSchema, outputSchema: findingsSchema,
      annotations: { readOnlyHint: true },
    }, async ({ scope }) => {
      try {
        const findings = await scan(scope);
        return {
          ...(findings.length ? { isError: true } : {}),
          structuredContent: findingsSchema.parse({ status: findings.length ? 'findings' : 'clean', findings }),
          content: [{
            type: 'text' as const,
            text: findings.length ? 'Quality gate failed; see findings.' : 'No findings.',
          }],
        };
      } catch {
        console.error('Audit failed: ' + name);
        return {
          isError: true,
          structuredContent: { status: 'error', findings: [] },
          content: [{ type: 'text' as const, text: 'Audit could not complete.' }],
        };
      }
    });
  }

  register('check_env_leaks', 'Check Lab 06 source for hardcoded secrets.', scanEnvLeaks);
  register('audit_wcag_buttons', 'Inspect Lab 06 JSX controls.', scanWcagButtons);
  return server;
}
