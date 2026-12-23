#!/usr/bin/env node
/**
 * Comprehensive Automated Test Suite for ALIBI PER DUE Minisite.
 */

import assert from 'assert';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { validateAllLocales } from '../scripts/validate-i18n.mjs';
import { marketFor, reviewTarget } from '../app/components/Review.js';
import countryHandler from '../../api/alibi-country.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BASE_DIR = path.resolve(__dirname, '..');
const REPO_DIR = path.resolve(BASE_DIR, '..');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`✅ [PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`❌ [FAIL] ${name} -> ${err.message}`);
    failed++;
  }
}

async function testAsync(name, fn) {
  try {
    await fn();
    console.log(`✅ [PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`❌ [FAIL] ${name} -> ${err.message}`);
    failed++;
  }
}

console.log('🔎 Running ALIBI PER DUE Test Suite...\n');

test('Review links use the selected paperback store, keeping the correct edition', () => {
  const countries = {
    US: 'com', GB: 'co.uk', CA: 'ca', AU: 'com.au', NZ: 'com.au', IE: 'ie', BE: 'com.be',
    FR: 'fr', DE: 'de', AT: 'de', CH: 'de', IT: 'it', JP: 'co.jp', NL: 'nl', PL: 'pl',
    ES: 'es', PT: 'es', SE: 'se', ZZ: 'com'
  };
  for (const [country, suffix] of Object.entries(countries)) {
    const base = 'https://www.amazon.' + suffix + '/review/';
    const market = marketFor(country);
    for (const invalid of ['', null, undefined, 'ABC/DEF123']) {
      assert.strictEqual(reviewTarget(market, invalid).href, base + 'review-your-purchases');
    }
    const direct = reviewTarget(market, 'B0TEST1234');
    assert.strictEqual(direct.href, base + 'create-review?asin=B0TEST1234');
    assert.strictEqual(direct.store, 'Amazon.' + suffix);
  }
  assert.strictEqual(marketFor('__proto__'), 'US');
});

await testAsync('Country lookup returns only the IP country and is never shared by caches', async () => {
  const origin = 'https://cozycoloringchaos.com';
  for (const code of ['CA', 'GB', 'US', '', 'invalid']) {
    const req = new Request(origin, { headers: { origin, 'x-vercel-ip-country': code, 'accept-language': 'it-IT' } });
    const res = await countryHandler(req);
    assert.match(res.headers.get('cache-control'), /no-store/);
    assert.strictEqual(res.headers.get('access-control-allow-origin'), origin);
    assert.deepStrictEqual(await res.json(), { country: code.length === 2 ? code : null });
  }
  const other = await countryHandler(new Request(origin, { headers: { origin: 'https://example.org' } }));
  assert.strictEqual(other.headers.get('access-control-allow-origin'), null);
  assert.deepStrictEqual(await other.json(), { country: null });
  assert.strictEqual((await countryHandler(new Request(origin, { method: 'POST' }))).status, 405);
});

// 1. JS Syntax check
test('All JavaScript modules pass Node syntax check', () => {
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.js') || entry.name.endsWith('.mjs')) {
        execSync(`node -c "${full}"`, { stdio: 'pipe' });
      }
    }
  };
  walk(BASE_DIR);
});

// 2. Permanent routes & entropy check
const routes = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'config', 'permanent-routes.json'), 'utf8'));
const itEdition = routes.editions.it;

test('Permanent IT code is 8-char cryptographic readable code and has 10 padded case routes (01..10)', () => {
  assert(routes.entropyBits >= 39, 'Entropy must be >= 39 bits');
  assert(/^[2-9a-hj-np-z]{8}$/.test(itEdition.code), 'Code must be 8 unambiguous lowercase alphanumeric chars');
  const keys = Object.keys(itEdition.cases).sort();
  assert.deepStrictEqual(keys, ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10']);
  for (const id of keys) {
    assert.strictEqual(
      itEdition.cases[id].url,
      `https://cozycoloringchaos.com/alibi-per-due/it/${itEdition.code}/${id}`
    );
  }
});

// 3. Noindex, no-referrer, zero analytics, zero spoilers in HTML shells
test('All 10 HTML entry shells have noindex, no-referrer, zero analytics, and zero culprit spoilers', () => {
  const culprits = Object.keys(itEdition.cases).map((id) => readItalianCase(id, 'secret').culprit.name);
  for (let i = 1; i <= 10; i++) {
    const id = String(i).padStart(2, '0');
    const htmlPath = path.join(BASE_DIR, 'it', itEdition.code, `${id}.html`);
    assert(fs.existsSync(htmlPath), `Missing ${htmlPath}`);
    const html = fs.readFileSync(htmlPath, 'utf8');
    assert(html.includes('name="robots" content="noindex, nofollow'), `Missing noindex in ${id}.html`);
    assert(html.includes('name="referrer" content="no-referrer"'), `Missing no-referrer in ${id}.html`);
    assert(!html.includes('gtag') && !html.includes('googletagmanager'), `Analytics found in ${id}.html`);
    for (const c of culprits) {
      assert(!html.includes(c), `Spoiler culprit ${c} found in ${id}.html`);
    }
    // Check no cross-case links
    for (let j = 1; j <= 10; j++) {
      if (i !== j) {
        const otherId = String(j).padStart(2, '0');
        assert(!html.includes(`/${otherId}`), `Cross-case link /${otherId} found in ${id}.html`);
      }
    }
  }
});

// 4. Public site isolation (no exposure of secret code or alibi-per-due links)
test('Public Cozy Coloring Chaos pages and JS do not expose secret code or link to minisite', () => {
  const publicFiles = ['index.html', 'authors.html', 'fan-videos.html', 'script.js', 'campaign.js'];
  for (const fn of publicFiles) {
    const full = path.join(REPO_DIR, fn);
    if (!fs.existsSync(full)) continue;
    const txt = fs.readFileSync(full, 'utf8');
    assert(!txt.includes(itEdition.code), `Secret code leaked in ${fn}`);
    assert(!txt.includes('alibi-per-due'), `Minisite path leaked in ${fn}`);
  }
});

// 5. Asset manifest & shared WebP assets
test('Asset manifest matches exact WebP files in assets/shared with zero unused files', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'config', 'asset-manifest.json'), 'utf8'));
  const expectedFiles = new Set();
  for (const [assetId, info] of Object.entries(manifest.assets)) {
    const rel = info.path.replace(/^\/alibi-per-due\//, '');
    const full = path.join(BASE_DIR, rel);
    assert(fs.existsSync(full), `Missing asset for ${assetId}: ${full}`);
    assert(fs.statSync(full).size > 1000, `Asset too small: ${full}`);
    expectedFiles.add(path.basename(full));
  }
  const actualFiles = fs.readdirSync(path.join(BASE_DIR, 'assets', 'shared'));
  assert.strictEqual(actualFiles.length, expectedFiles.size, 'Unused or extra files in assets/shared/');
});

// 6. Strict i18n validation
test('All ready editions pass strict i18n completeness validation', () => {
  const { errors } = validateAllLocales();
  assert.strictEqual(errors.length, 0, errors.join('; '));
});

function readItalianCase(id, visibility) {
  const file = path.join(BASE_DIR, 'locales', 'it', 'cases', `${id}.${visibility}.json`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

test('Italian hints and solutions are complete and free of production notes', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'config', 'asset-manifest.json'), 'utf8'));
  const productionNote = /\b(?:gemini|chatgpt|antigravity|claude|playtest|feedback|todo)\b|nota di collaudo|collaudo formale|revisione editoriale|difficolt[àa] percepita|manoscritto precedente/i;

  for (const id of Object.keys(itEdition.cases)) {
    const brief = readItalianCase(id, 'public');
    const solution = readItalianCase(id, 'secret');
    assert(!productionNote.test(JSON.stringify([brief, solution])), `Editorial residue in case ${id}`);
    assert(!JSON.stringify(brief).includes(solution.culprit.name), `Verdict leaked in public data for case ${id}`);
    assert.equal(manifest.assets[brief.sceneAssetId]?.caseId, id);
    assert.equal(manifest.assets[`case_${id}_culprit`]?.role, 'culprit');
    assert.equal(manifest.assets[solution.epilogue.assetId]?.role, 'epilogue');
    for (const role of ['mara', 'elias']) {
      const hints = Object.values(brief.hints[role]).flat();
      assert.equal(hints.length, 3, `Missing ${role} investigation in case ${id}`);
      assert(hints.every(({ levels }) => levels.length === 3 && levels.every((text) => text.trim())), `Missing hint in case ${id}`);
    }
    for (const step of solution.steps ?? []) {
      for (const { blocks } of step.sections) {
        for (const block of blocks) {
          if (typeof block === 'string') continue;
          assert(block.rows.length > 1, `Table without data in case ${id}`);
          assert(block.rows.every((row) => row.length === block.rows[0].length), `Broken table in case ${id}`);
        }
      }
    }
  }
});

test('Published solution tables agree with the decisive results of the final edition', () => {
  const findRows = (id, heading) => readItalianCase(id, 'secret').steps
    .flatMap(({ sections }) => sections.flatMap(({ blocks }) => blocks))
    .find((block) => block.rows?.[0]?.[0] === heading).rows.slice(1);

  const transfers = findRows('02', 'Cliente');
  assert.deepStrictEqual(transfers.filter((row) => row[3] < '21:44' && row[4] >= '21:42').map((row) => row[0]), ['Hanna']);
  assert.deepStrictEqual(findRows('03', 'Numero')[0].slice(1), ['C', 'P', 'S', 'V', 'A']);
  assert.equal(findRows('03', 'Reperto')[0][2], 'Julian · riga 2, colonna 3');
  assert.equal(findRows('04', 'Persona').find((row) => row[2] === 'R4')[0], 'Sonia');
  assert.deepStrictEqual(findRows('05', 'Scheda').filter((row) => row[2] === 'TI' && row[3] === 'IL').map((row) => row[0]), ['Felix']);
  assert.deepStrictEqual(findRows('06', 'Varco').filter((row) => row[1] === 'Sì' && row[3] === '4 dm').map((row) => row[0]), ['Miriam']);
  assert.equal(findRows('07', 'Lotto').reduce((total, row) => total + Number(row[1]), 0), 190);
  assert.deepStrictEqual(findRows('07', 'Caraffino').filter((row) => row[1] === '480 mg' && row[2] === '8 mg').map((row) => row[0]), ['Nadia']);
  assert.deepStrictEqual(findRows('08', 'Partita').filter((row) => row.slice(1, 5).reduce((total, n) => total + Number(n), 0) === 7).map((row) => row[0]), ['C']);
  assert.equal(findRows('08', 'Sportello').find((row) => row[1] === '4')[0], '3 · Agnese');
  assert.deepStrictEqual(findRows('09', 'Utensile').filter((row) => row[3] === row[4]).map((row) => row[0]), ['Irene']);
  const folds = findRows('10', 'Striscia');
  assert.deepStrictEqual(folds.map((row) => row[3]), ['3, 2, 1, 4', '1, 4, 3, 2']);
  const candidates = folds.map((row) => row[4].split(' · ')[2].split(' o '));
  assert.deepStrictEqual(candidates[0].filter((name) => candidates[1].includes(name)), ['Livia']);
});

// 9. Local HTTP server route check
await testAsync('Local static server serves all 10 clean URLs (HTTP 200) and 404 for invalid route', async () => {
  const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.webp': 'image/webp' };
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let filePath = path.join(REPO_DIR, pathname === '/' ? 'index.html' : pathname);
    if (!path.extname(filePath) && fs.existsSync(filePath + '.html')) filePath += '.html';
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      res.statusCode = 404;
      res.end('404 Not Found');
      return;
    }
    res.setHeader('Content-Type', mime[path.extname(filePath)] || 'application/octet-stream');
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  try {
    for (let i = 1; i <= 10; i++) {
      const id = String(i).padStart(2, '0');
      const r = await fetch(`http://127.0.0.1:${port}/alibi-per-due/it/${itEdition.code}/${id}`);
      assert.strictEqual(r.status, 200, `Expected 200 for case ${id}`);
    }
    const r404 = await fetch(`http://127.0.0.1:${port}/alibi-per-due/it/INVALIDCODE/01`);
    assert.strictEqual(r404.status, 404, 'Expected 404 for invalid code');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

console.log(`\n📊 Results: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
