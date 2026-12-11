import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { createAuditServer } from './audits.js';

await createAuditServer().connect(new StdioServerTransport());
