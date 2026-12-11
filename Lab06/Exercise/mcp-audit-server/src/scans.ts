import { execFile } from 'node:child_process';
import { lstat, opendir, readFile, realpath } from 'node:fs/promises';
import { basename, extname, isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import ts from 'typescript';

export type Scope = 'web' | 'api';
export interface Finding { file: string; line: number; rule: string }
const exerciseRoot = fileURLToPath(new URL('../../', import.meta.url));
const run = promisify(execFile);
const sourceExtensions = new Set(['.ts', '.tsx', '.js', '.jsx']);
const maxBytes = 256 * 1024;
const sensitiveNames = /^(?:AWS_SECRET_ACCESS_KEY|PUSHER_SECRET|GOOGLE_GENERATIVE_AI_API_KEY|FIREBASE_PRIVATE_KEY|MONGODB_URI)$/i;
const placeholder = /^(?:example|demo|dummy|fake|placeholder|replace|your|test)(?:[-_ ]|$)|^<[^>]+>$|^\$\{/i;

function inside(base: string, path: string) {
  const rel = relative(base, path);
  return rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel);
}

async function inspectScope(scope: Scope, root: string, inspect: (source: ts.SourceFile) => Finding[]) {
  if (scope !== 'web' && scope !== 'api') throw new Error('Unsupported scope');
  root = await realpath(root);
  const scopePath = join(root, scope);
  const sourceRoot = join(scopePath, 'src');
  for (const path of [scopePath, sourceRoot]) {
    if ((await lstat(path)).isSymbolicLink() || relative(path, await realpath(path))) {
      throw new Error('Invalid audit scope directory');
    }
  }
  const findings: Finding[] = [];
  let entries = 0;

  async function walk(dir: string) {
    for await (const entry of await opendir(dir)) {
      if (++entries > 400) throw new Error('Audit entries limit reached');
      if (entry.isSymbolicLink()) continue;
      const path = join(dir, entry.name);
      if (!inside(sourceRoot, await realpath(path))) continue;
      if (entry.isDirectory()) {
        await walk(path);
      } else if (entry.isFile() && sourceExtensions.has(extname(path))) {
        if ((await lstat(path)).size > maxBytes) throw new Error('Audit source size limit reached');
        const name = relative(root, path).split(sep).join('/');
        const code = await readFile(path, 'utf8');
        findings.push(...inspect(ts.createSourceFile(name, code, ts.ScriptTarget.Latest, true)));
        if (findings.length > 200) throw new Error('Audit findings limit reached');
      }
    }
  }
  await walk(sourceRoot);
  return findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.rule.localeCompare(b.rule));
}

function findingsFor(source: ts.SourceFile, inspect: (node: ts.Node, report: (rule: string) => void) => void) {
  const findings: Finding[] = [];
  function visit(node: ts.Node) {
    inspect(node, (rule) => findings.push({
      file: source.fileName, line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1, rule,
    }));
    ts.forEachChild(node, visit);
  }
  visit(source);
  return findings;
}

function envName(path: string) {
  const file = basename(path);
  return (file === '.env' || file.startsWith('.env.')) && file !== '.env.example'
    || /(?:service-account|firebase-adminsdk).*\.json$/i.test(file);
}

export async function scanEnvLeaks(scope: Scope, root = exerciseRoot) {
  const source = await inspectScope(scope, root, (file) => findingsFor(file, (node, report) => {
    if (!ts.isStringLiteralLike(node)) return;
    const parent = node.parent;
    const assigned = (ts.isVariableDeclaration(parent) || ts.isPropertyAssignment(parent)) && parent.initializer === node
      ? parent.name.getText(file).replace(/^['"]|['"]$/g, '')
      : ts.isBinaryExpression(parent) && parent.right === node && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken
        ? parent.left.getText(file).split('.').at(-1) : undefined;
    if (assigned && sensitiveNames.test(assigned) && node.text.trim() && !placeholder.test(node.text.trim())) {
      report('hardcoded-secret');
    }
    if (/https?:\/\/[^\s/'"]+\.herokuapp\.com\b/i.test(node.text)) report('legacy-heroku-url');
  }));
  const list = (args: string[]) => run('git', ['ls-files', '-z', ...args, '--', scope], { cwd: root, maxBuffer: 1024 * 1024 });
  const [tracked, unignored] = await Promise.all([list([]), list(['--others', '--exclude-standard'])]);
  for (const [files, rule] of [[tracked.stdout, 'tracked-sensitive-config'], [unignored.stdout, 'unignored-sensitive-config']]) {
    for (const file of files.split('\0').filter(envName)) source.push({ file, line: 0, rule });
  }
  return source;
}

export function scanWcagButtons(scope: Scope, root = exerciseRoot) {
  return inspectScope(scope, root, (file) => findingsFor(file, (node, report) => {
    if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return;
    const tag = node.tagName.getText(file);
    const props = new Map(node.attributes.properties
      .filter(ts.isJsxAttribute).map((attr) => [attr.name.getText(file), attr]));
    if ((tag === 'div' || tag === 'span') && props.has('onClick')) report('nonsemantic-click-target');
    if (tag !== 'button') return;
    if (props.get('data-toggle') && !props.has('aria-pressed')) report('missing-toggle-state');
    const label = props.get('aria-label') ?? props.get('aria-labelledby');
    if (label?.initializer && ts.isStringLiteral(label.initializer) && label.initializer.text.trim()) return;
    const children = ts.isJsxOpeningElement(node) ? node.parent.children : [];
    if (children.some((child) => ts.isJsxText(child) && child.text.trim())) return;
    if (label?.initializer || children.length || node.attributes.properties.some(ts.isJsxSpreadAttribute)) {
      report('review-button-name');
      return;
    }
    report('missing-button-name');
  }));
}
