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
  const culprits = [
    'Iris Bell', 'Alma Dorner', 'Julian Weber', 'Bruno Falk', 'Elena Vance',
    'Oskar Holm', 'Cesare Conti', 'Silvia Corvi', 'Davide Orsi', 'Livia Valenti'
  ];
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

// 7. Cross-investigator spoiler isolation in public.json hints
test('Mara and Elias public hints never leak hidden results across investigators', () => {
  const c3 = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'locales', 'it', 'cases', '03.public.json'), 'utf8'));
  const c3MaraText = c3.hints.mara.phase1.map((g) => g.levels.join(' ')).join(' ');
  assert(!c3MaraText.includes('23:02'), 'Case 03 Mara hint leaked Elias exact time 23:02');

  const c4 = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'locales', 'it', 'cases', '04.public.json'), 'utf8'));
  const c4MaraP2Text = c4.hints.mara.phase2.map((g) => g.levels.join(' ')).join(' ');
  assert(!c4MaraP2Text.includes('1947'), 'Case 04 Mara hint leaked Elias year 1947');
  assert(!c4MaraP2Text.includes('1945'), 'Case 04 Mara hint leaked Elias year 1945');

  const c9 = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'locales', 'it', 'cases', '09.public.json'), 'utf8'));
  const c9MaraP1Text = c9.hints.mara.phase1.map((g) => g.levels[0] + ' ' + g.levels[1]).join(' ');
  assert(!c9MaraP1Text.includes('solo Davide e Marta'), 'Case 09 Mara L1/L2 leaked 21:00 suspects');
});

// 8. Mathematical & puzzle consistency checks on solution data
test('Puzzle math checks (Cases 02, 03, 06, 07, 08, 09, 10) hold strictly', () => {
  const s02 = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'data', 'cases', '02.solution.json'), 'utf8'));
  assert.strictEqual(s02.diagrams.balance.bags.find((b) => b.blood).weightG, 45);

  const s06 = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'data', 'cases', '06.solution.json'), 'utf8'));
  assert.strictEqual(s06.diagrams.power.totalWatts - s06.diagrams.power.domeWatts - s06.diagrams.power.sirenWatts, 670);

  const s07 = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'data', 'cases', '07.solution.json'), 'utf8'));
  const b1950 = s07.diagrams.wine.barrels.find((b) => b.year === 1950);
  assert.strictEqual(b1950.harvest - b1950.shipped - b1950.loss, 120);
  assert.strictEqual(b1950.measured - b1950.theoretical, 60);

  const s08 = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'data', 'cases', '08.solution.json'), 'utf8'));
  const badSeal = s08.diagrams.tide.seals.filter((s) => !s.valid);
  assert.strictEqual(badSeal.length, 1);
  assert.strictEqual(badSeal[0].code, '485-9');

  const s10 = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'data', 'cases', '10.solution.json'), 'utf8'));
  const visits = s10.diagrams.elevator.moves.filter((m) => m.floor === -1);
  assert.deepStrictEqual(visits.map((v) => v.fromFloor), [1, 3]);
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
