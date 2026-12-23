// Makes the page from `redocly build-docs` show without waiting for ReDoc.
//
// The page already contains all the content. ReDoc (1.1 MB, from a CDN) only
// makes it interactive, but by default it blocks the page while it downloads,
// and then rebuilds everything because of a stray tag. This script:
//   1. loads ReDoc in the background and leaves starting it to web/redoc-start.js
//   2. removes the stray tag, so ReDoc takes over the HTML that is already there
//   3. adds web/intro-extras.html to the intro panel
//
// If a new Redocly version changes the markup, the build fails here.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = path.join(root, 'web_deploy', 'index.html');
let html = fs.readFileSync(PAGE, 'utf8');

function replaceOnce(what, pattern, replacement) {
  const matches = html.match(new RegExp(pattern.source, 'g'))?.length ?? 0;
  if (matches !== 1) {
    throw new Error(`prepare-html: expected one ${what} in the ReDoc page, found ${matches}. Has Redocly changed its markup?`);
  }
  html = html.replace(pattern, replacement);
}

replaceOnce(
  'ReDoc script',
  /<script (src="https:\/\/cdn\.redocly\.com\/redoc\/[^"]+\/redoc\.standalone\.js"[^>]*)>/,
  (match, attributes) => `<script id="redoc-bundle" async ${attributes}>`,
);
replaceOnce(
  'call that starts ReDoc',
  /var container = document\.getElementById\('redoc'\);\s*Redoc\.hydrate\(__redoc_state, container\);/,
  '',
);

// Written by the React version in Redocly CLI (19) and unknown to the one in
// the ReDoc bundle (18), which then discards the page and renders it again.
html = html.replace(/(<div id="redoc">)(?:<link rel="preload"[^>]*>)+/, '$1');
if (!html.includes('<div id="redoc"><div ')) {
  throw new Error('prepare-html: unexpected content at the start of the ReDoc container.');
}

const extras = fs.readFileSync(path.join(root, 'web', 'intro-extras.html'), 'utf8').replace(/<!--[\s\S]*?-->\s*/, '');
replaceOnce(
  'intro panel',
  /<div class="[^"]*\bapi-info">/,
  (match) => `${match}<template shadowrootmode="open">${extras}</template>`,
);

fs.writeFileSync(PAGE, html);
console.log('Prepared web_deploy/index.html: ReDoc loads in the background.');
