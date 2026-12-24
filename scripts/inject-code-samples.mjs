import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const SPEC_PATH = path.join(root, '.tmp', 'openapi.bundled.yaml');
const SAMPLES_DIR = path.join(root, 'spec', 'code_samples', 'curl');
const OUT_PATH = path.join(root, '.tmp', 'openapi.injected.yaml');

// Attaches spec/code_samples/curl/<path>/<verb>.sh to the matching operation as
// x-codeSamples. `npm run lint` checks the samples themselves
// (scripts/check-curl-samples.mjs).
const spec = yaml.load(fs.readFileSync(SPEC_PATH, 'utf8'));
let injected = 0;
// Skips files such as .DS_Store.
const list = (dir) => fs.readdirSync(dir).filter((name) => !name.startsWith('.'));

for (const dir of list(SAMPLES_DIR)) {
  for (const file of list(path.join(SAMPLES_DIR, dir))) {
    const apiPath = `/${dir.replaceAll('@', '/')}`;
    const operation = spec.paths?.[apiPath]?.[path.parse(file).name];
    if (!operation) {
      throw new Error(`No operation for spec/code_samples/curl/${dir}/${file}. Run "npm run lint" for details.`);
    }
    operation['x-codeSamples'] = [
      { lang: 'curl', label: 'cURL', source: fs.readFileSync(path.join(SAMPLES_DIR, dir, file), 'utf8') },
    ];
    injected += 1;
  }
}

fs.writeFileSync(OUT_PATH, yaml.dump(spec, { lineWidth: -1, noRefs: true, quotingType: '"' }), 'utf8');
console.log(`Injected ${injected} cURL sample(s). Wrote ${path.relative(root, OUT_PATH)}`);
