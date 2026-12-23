// Part of `npm run lint`. Every operation in the spec needs:
//   1. a cURL sample, spec/code_samples/curl/<path>/<verb>.sh, that calls it
//   2. a Markdown page under docs/api with a cURL example (also read by LLMs)
// Nothing is sent to the API. Webhook payloads are skipped: Sinch sends those.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SPEC = path.join(root, 'spec', 'openapi.yaml');
const SAMPLES = path.join(root, 'spec', 'code_samples');
const DOCS = path.join(root, 'docs', 'api');
const METHODS = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'];

const errors = [];
const rel = (file) => path.relative(root, file).split(path.sep).join('/');
const readYaml = (file) => yaml.load(fs.readFileSync(file, 'utf8'));
const filesIn = (dir, ext) =>
  fs
    .readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.') && entry.name.endsWith(ext))
    .map((entry) => path.join(entry.parentPath ?? entry.path, entry.name));

// "/v1/messages/{messageId}" also matches a filled-in URL such as
// "/v1/messages/YOUR_MESSAGE_ID", but not a longer path.
function pathPattern(apiPath) {
  const source = apiPath
    .split(/\{[^}]+\}/)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('[^/?"\'\\s]+');
  return `${source}(?=[?"'\\s]|$)`;
}

function checkSample(file, method, apiPath) {
  const source = fs.readFileSync(file, 'utf8');
  const name = rel(file);
  const verb = method.toUpperCase();
  // Join continued lines, so the method and URL are on one line.
  const command = source.replace(/\\\r?\n\s*/g, ' ').split('\n').find((line) => /^\s*curl\s/.test(line));
  if (!command) {
    errors.push(`${name}: no curl command found.`);
    return;
  }
  if (!new RegExp(`(?:-X|--request)\\s+${verb}\\b`).test(command)) {
    errors.push(`${name}: the curl command should use "-X ${verb}".`);
  }
  if (!new RegExp(`\\$\\{API_HOST\\}${pathPattern(apiPath)}`).test(command)) {
    errors.push(`${name}: the URL should be "\${API_HOST}${apiPath}" (with any {parameters} filled in).`);
  }
  const bodies = [...source.matchAll(/^BODY=\$\(cat <<'EOF'\r?\n([\s\S]*?)\r?\nEOF$/gm)];
  const data = [...command.matchAll(/\s(?:-d|--data(?:-[a-z]+)?|--json)[\s=]*(\S+)/g)];
  if (data.some(([, value]) => value !== '"${BODY}"') || data.length !== bodies.length) {
    errors.push(`${name}: put the request body in BODY=$(cat <<'EOF' ... EOF) and send it with -d "\${BODY}".`);
  }
  for (const [, body] of bodies) {
    try {
      JSON.parse(body);
    } catch (err) {
      errors.push(`${name}: the request body is not valid JSON (${err.message}).`);
    }
  }
  const syntax = spawnSync('bash', ['-n', file], { encoding: 'utf8' });
  if (!syntax.error && syntax.status !== 0) { // error: bash isn't installed
    errors.push(`${name}: shell syntax error. ${syntax.stderr.trim()}`);
  }
}

// Only cURL is published.
for (const entry of fs.readdirSync(SAMPLES)) {
  if (!entry.startsWith('.') && !['curl', 'README.md'].includes(entry)) {
    errors.push(`spec/code_samples/${entry}: only cURL samples are published. Remove it.`);
  }
}

const pages = new Map(); // operationId -> { file, text }
for (const file of filesIn(DOCS, '.md')) {
  const text = fs.readFileSync(file, 'utf8');
  const id = /\| \*\*Operation ID\*\* \| `([^`]+)`/.exec(text)?.[1];
  if (id) {
    pages.set(id, { file, text });
  }
}

const expected = new Set();
let operations = 0;
for (const [apiPath, entry] of Object.entries(readYaml(SPEC).paths)) {
  const item = entry.$ref ? readYaml(path.resolve(path.dirname(SPEC), entry.$ref)) : entry;
  for (const method of METHODS.filter((key) => item[key])) {
    operations += 1;
    const label = `${method.toUpperCase()} ${apiPath}`;
    const sample = path.join(SAMPLES, 'curl', apiPath.slice(1).replaceAll('/', '@'), `${method}.sh`);
    expected.add(sample);
    if (fs.existsSync(sample)) {
      checkSample(sample, method, apiPath);
    } else {
      errors.push(`${label}: no cURL sample. Add ${rel(sample)}.`);
    }

    const { operationId } = item[method];
    const page = pages.get(operationId);
    if (!page) {
      errors.push(`${label}: no Markdown page. Add one under docs/api with the row "| **Operation ID** | \`${operationId}\` |".`);
    } else if (!/^```bash\r?\n(?:(?!^```)[\s\S])*?\bcurl\b/m.test(page.text)) {
      errors.push(`${rel(page.file)}: no cURL example. Add one in a \`\`\`bash block.`);
    }
  }
}

for (const file of filesIn(path.join(SAMPLES, 'curl'), '')) {
  if (!expected.has(file)) {
    errors.push(`${rel(file)}: doesn't match any operation in the spec. Rename or remove it.`);
  }
}

if (errors.length > 0) {
  console.error(`cURL sample check failed:\n${errors.map((err) => `  - ${err}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`cURL samples: ${operations} operations, each with a valid sample and a Markdown example.`);
}
