// Part of `npm run lint`. Every operation in the spec needs:
//   1. a cURL sample, spec/code_samples/curl/<path>/<verb>.sh
//   2. a Markdown page under docs/api with a cURL example. "Copy for LLM" and
//      llms-full.txt use these pages.
//
// Each example is run with a stand-in for curl that records its arguments, and
// the request it would have sent is compared with the spec. Nothing is sent, so
// this can't tell whether the API accepts the request. It isn't a sandbox: other
// commands in an example do run.
//
// Webhook payloads are skipped: Sinch sends those.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SPEC = path.join(root, 'spec', 'openapi.yaml');
const SAMPLES = path.join(root, 'spec', 'code_samples');
const DOCS = path.join(root, 'docs', 'api');
const VARIANTS = path.join(root, 'spec', 'doc-variants', 'message-types.yaml');
const METHODS = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'];

const errors = [];
const rel = (file) => path.relative(root, file).split(path.sep).join('/');
const readYaml = (file) => yaml.load(fs.readFileSync(file, 'utf8'));
const filesIn = (dir, ext) =>
  fs
    .readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.') && entry.name.endsWith(ext))
    .map((entry) => path.join(entry.parentPath ?? entry.path, entry.name));

const spec = readYaml(SPEC);
const HOSTS = ['YOUR_API_HOST', ...spec.servers.map((server) => server.url)];

/* --- What an example would send --- */

// Writes its arguments to file descriptor 3, NUL-separated. A shell function,
// which is fast, and also a program that is first on the PATH, for examples that
// get past the function (such as "command curl").
const RECORD = `printf '%s\\0' "$@" >&3; printf '\\036\\0' >&3;`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'curl-samples-'));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
const bin = path.join(tmp, 'bin');
const cwd = path.join(tmp, 'cwd');
fs.mkdirSync(bin);
fs.mkdirSync(cwd);
fs.writeFileSync(path.join(bin, 'curl'), `#!/usr/bin/env bash\n${RECORD}\n`, { mode: 0o755 });

// Returns the arguments of the only curl call in a script.
function run(script) {
  if (/\/curl\b/.test(script)) {
    throw new Error('call curl by its name, without a path');
  }
  // -e and -u: stop at a command that fails or a variable that isn't set.
  const result = spawnSync('bash', ['-eu', '-c', `curl() { ${RECORD} }\n${script}`], {
    cwd,
    env: {
      PATH: `${bin}${path.delimiter}${process.env.PATH}`,
      http_proxy: 'http://127.0.0.1:9', // nothing listens there
      https_proxy: 'http://127.0.0.1:9',
    },
    stdio: ['ignore', 'ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
    timeout: 10_000,
  });
  if (result.error) {
    throw new Error(`could not run it with bash (${result.error.message})`);
  }
  if (result.status !== 0) {
    throw new Error(`the script fails with exit status ${result.status}. ${result.stderr}`.trim().replace(/\.$/, ''));
  }
  const calls = result.output[3].split('\x1e\0').slice(0, -1);
  if (calls.length !== 1) {
    throw new Error(`expected one curl command, found ${calls.length}`);
  }
  return calls[0].split('\0').slice(0, -1);
}

// The curl options an example can use. Those that map to null only change what is
// printed or how curl connects.
const SHORT = { X: '--request', H: '--header', d: '--data', u: '--user', o: '--output', w: '--write-out',
  s: null, S: null, i: null, v: null, f: null, L: null };
const FLAGS = ['--silent', '--show-error', '--include', '--verbose', '--fail', '--fail-with-body', '--location', '--compressed'];

function parseRequest(args) {
  const request = { method: null, url: null, headers: {}, body: null };
  const rest = [...args];
  const setBody = (value) => {
    if (value.startsWith('@')) {
      throw new Error('put the request body in the example, not in a file or standard input (@)');
    }
    request.body = request.body === null ? value : `${request.body}&${value}`; // as curl does
  };
  const set = (option, value) => {
    if (value === undefined) {
      throw new Error(`the curl option ${option} has no value`);
    }
    if (option === '--request') {
      request.method = value;
    } else if (option === '--header') {
      const [, name, content] = /^([^:]+):\s*(.*)$/s.exec(value) ?? [];
      if (name) {
        request.headers[name.toLowerCase()] = content;
      }
    } else if (['--data', '--data-raw', '--data-binary'].includes(option)) {
      setBody(value);
    } else if (option === '--json') {
      setBody(value);
      request.headers['content-type'] ??= 'application/json';
    } else if (option === '--user') {
      request.headers.authorization = `Basic ${value}`;
    } else if (option === '--url') {
      request.url = value;
    } else if (!['--output', '--write-out'].includes(option)) {
      throw new Error(`lint doesn't know the curl option "${option}". If the example needs it, add it to scripts/check-curl-samples.mjs`);
    }
  };
  while (rest.length) {
    const arg = rest.shift();
    if (FLAGS.includes(arg)) {
      continue;
    }
    if (arg.startsWith('--')) {
      set(arg, rest.shift());
    } else if (arg.startsWith('-')) {
      // Short options can be joined: -sS, -XPOST, -sX POST.
      for (let i = 1; i < arg.length; i += 1) {
        const option = SHORT[arg[i]];
        if (option !== null) {
          set(option ?? `-${arg[i]}`, arg.slice(i + 1) || rest.shift());
          break;
        }
      }
    } else if (request.url === null) {
      request.url = arg;
    } else {
      throw new Error(`curl has a second URL, "${arg}", so something may need quotes`);
    }
  }
  request.method ??= request.body === null ? 'GET' : 'POST'; // as curl does
  return request;
}

/* --- What the spec says --- */

// Matches "/v1/messages/{messageId}" with the parameter filled in.
function pathMatches(actual, apiPath) {
  const source = apiPath
    .split(/\{[^}]+\}/)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('[^/]+');
  return new RegExp(`^${source}$`).test(actual);
}

// Query parameters. An object is sent as one parameter per property.
function queryParameters(item, operation) {
  return [...(item.parameters ?? []), ...(operation.parameters ?? [])]
    .filter((param) => param.in === 'query')
    .flatMap(({ name, required, schema }) =>
      schema?.type === 'object'
        ? Object.keys(schema.properties ?? {}).map((key) => ({ name: key, required: required && schema.required?.includes(key) }))
        : [{ name, required }],
    );
}

function checkExample(name, script, { method, apiPath, item }) {
  const report = (message) => errors.push(`${name}: ${message}.`);
  let request;
  try {
    request = parseRequest(run(script));
  } catch (err) {
    report(err.message);
    return;
  }
  if (request.method !== method.toUpperCase()) {
    report(`the method is ${request.method}, but the operation is ${method.toUpperCase()} ${apiPath}`);
  }

  const [address, query = ''] = (request.url ?? '').split('?');
  const host = HOSTS.find((candidate) => address.startsWith(`${candidate}/`));
  if (!host) {
    report(`the URL "${request.url}" doesn't start with \${API_HOST} or a host from the spec's servers`);
  } else if (!pathMatches(address.slice(host.length), apiPath)) {
    report(`the path is ${address.slice(host.length)}, but the operation is ${method.toUpperCase()} ${apiPath}`);
  }
  const parameters = queryParameters(item, item[method]);
  const used = [...new URLSearchParams(query).keys()];
  for (const key of used.filter((name) => !parameters.some((param) => param.name === name))) {
    report(`the spec has no query parameter "${key}"`);
  }
  for (const param of parameters.filter(({ name, required }) => required && !used.includes(name))) {
    report(`the required query parameter "${param.name}" is missing`);
  }

  if (!/^(Basic|hmac|Bearer)\s+\S/.test(request.headers.authorization ?? '')) {
    report('there is no Authorization header with credentials');
  }
  if (request.body !== null) {
    if (!/^application\/json\b/.test(request.headers['content-type'] ?? '')) {
      report('a request with a body needs the header "Content-Type: application/json"');
    }
    try {
      JSON.parse(request.body);
    } catch (err) {
      report(`the request body is not valid JSON (${err.message})`);
    }
  }
  const { requestBody } = item[method];
  if (request.body === null && requestBody?.required) {
    report('the operation needs a request body');
  } else if (request.body !== null && !requestBody) {
    report("the operation doesn't take a request body");
  }
}

// The cURL examples on a Markdown page.
function checkPage(file, text, operation) {
  // Any code block, so that one with another label isn't skipped unnoticed.
  const examples = [...text.matchAll(/^[ \t]*(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)^[ \t]*\1/gm)]
    .filter(([, , , code]) => /\bcurl\s/.test(code));
  if (!examples.length) {
    errors.push(`${rel(file)}: no cURL example. Add one in a \`\`\`bash block.`);
  }
  for (const { index, 2: label, 3: code } of examples) {
    const name = `${rel(file)}:${text.slice(0, index).split('\n').length}`;
    if (label.trim() !== 'bash') {
      errors.push(`${name}: put cURL examples in a \`\`\`bash block.`);
    } else {
      checkExample(name, code, operation);
    }
  }
}

/* --- Checks --- */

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

const operations = new Map(); // "post /v1/messages" -> { method, apiPath, item }
const expected = new Set();
for (const [apiPath, entry] of Object.entries(spec.paths)) {
  const item = entry.$ref ? readYaml(path.resolve(path.dirname(SPEC), entry.$ref)) : entry;
  for (const method of METHODS.filter((key) => item[key])) {
    const operation = { method, apiPath, item };
    operations.set(`${method} ${apiPath}`, operation);
    const label = `${method.toUpperCase()} ${apiPath}`;

    const sample = path.join(SAMPLES, 'curl', apiPath.slice(1).replaceAll('/', '@'), `${method}.sh`);
    expected.add(sample);
    if (fs.existsSync(sample)) {
      checkExample(rel(sample), fs.readFileSync(sample, 'utf8'), operation);
    } else {
      errors.push(`${label}: no cURL sample. Add ${rel(sample)}.`);
    }

    const { operationId } = item[method];
    const page = pages.get(operationId);
    if (page) {
      checkPage(page.file, page.text, operation);
    } else {
      errors.push(`${label}: no Markdown page. Add one under docs/api with the row "| **Operation ID** | \`${operationId}\` |".`);
    }
  }
}

// The pages per message type share one operation.
const variants = readYaml(VARIANTS);
for (const { markdown } of variants.operations) {
  const file = path.join(root, markdown);
  checkPage(file, fs.readFileSync(file, 'utf8'), operations.get(`${variants.source.method} ${variants.source.path}`));
}

for (const file of filesIn(path.join(SAMPLES, 'curl'), '')) {
  if (!expected.has(file)) {
    errors.push(`${rel(file)}: doesn't match any operation in the spec. Rename or remove it.`);
  }
}

if (errors.length > 0) {
  console.error(`cURL example check failed:\n${errors.map((err) => `  - ${err}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`cURL examples: ${operations.size} operations, each with a sample and a Markdown example that match the spec.`);
}
