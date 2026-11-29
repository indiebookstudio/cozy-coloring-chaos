#!/usr/bin/env node
/**
 * Permanent Routes & Minimal Entry Shell Generator for ALIBI PER DUE.
 *
 * SECURITY & IMMUTABILITY CONTRACT:
 * - Generates a cryptographically secure random code (>= 128 bits of entropy)
 *   ONCE per language edition and persists it to config/permanent-routes.json.
 * - NEVER regenerates an existing edition code on subsequent runs, builds, or deploys.
 * - Generates minimal, spoiler-free HTML entry shells from a single template.
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BASE_DIR = path.resolve(__dirname, '..');
const ROUTES_FILE = path.join(BASE_DIR, 'config', 'permanent-routes.json');
const LOCALES_FILE = path.join(BASE_DIR, 'config', 'supported-locales.json');

const DOMAIN = 'https://cozycoloringchaos.com';
const CASE_IDS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'];
const PRINTED_QR_PAGES = {
  '01': 15,
  '02': 25,
  '03': 35,
  '04': 45,
  '05': 55,
  '06': 65,
  '07': 75,
  '08': 85,
  '09': 95,
  '10': 105
};

const ASSET_VERSION = '1.0';

function generateSecureCode() {
  // 18 random bytes = 144 bits of entropy (> 128-bit minimum requirement).
  // base64url produces 24 URL-safe characters [A-Za-z0-9_-].
  return crypto.randomBytes(18).toString('base64url');
}

function loadOrCreateRoutes() {
  if (fs.existsSync(ROUTES_FILE)) {
    const existing = JSON.parse(fs.readFileSync(ROUTES_FILE, 'utf8'));
    if (existing?.editions?.it?.code) {
      console.log(`🔒 Preserving existing permanent code for [it]: ${existing.editions.it.code}`);
      return existing;
    }
  }

  const itCode = generateSecureCode();
  const routes = {
    _warning: 'IMMUTABLE PRODUCTION CONTRACT. NEVER regenerate existing edition codes after book publication.',
    domain: DOMAIN,
    basePath: '/alibi-per-due',
    entropyBits: 144,
    editions: {
      it: {
        locale: 'it',
        code: itCode,
        createdAt: new Date().toISOString(),
        immutable: true,
        cases: Object.fromEntries(
          CASE_IDS.map((id) => [
            id,
            {
              caseId: id,
              printedQrPage: PRINTED_QR_PAGES[id],
              path: `/alibi-per-due/it/${itCode}/${id}`,
              url: `${DOMAIN}/alibi-per-due/it/${itCode}/${id}`
            }
          ])
        )
      }
    }
  };

  fs.mkdirSync(path.dirname(ROUTES_FILE), { recursive: true });
  fs.writeFileSync(ROUTES_FILE, JSON.stringify(routes, null, 2) + '\n', 'utf8');
  console.log(`🔐 Generated NEW immutable permanent code for [it] (144-bit entropy): ${itCode}`);
  return routes;
}

function renderEntryHtml({ locale, caseId, loadingLabel, noscriptLabel }) {
  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="ie=edge">
  <meta name="robots" content="noindex, nofollow, noarchive, nosnippet">
  <meta name="googlebot" content="noindex, nofollow">
  <meta name="referrer" content="no-referrer">
  <meta name="theme-color" content="#171614">
  <title>ALIBI PER DUE · ${caseId}</title>
  <meta name="description" content="ALIBI PER DUE">
  <link rel="icon" type="image/png" href="/assets/icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Roboto+Slab:wght@600;700;800&family=Roboto:ital,wght@0,400;0,500;0,700;0,900;1,400&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/alibi-per-due/styles/alibi.css?v=${ASSET_VERSION}">
</head>
<body class="alibi-body" data-locale="${locale}" data-case="${caseId}">
  <div id="alibi-app" class="alibi-app" aria-live="polite">
    <div class="alibi-boot">
      <div class="alibi-boot-mark">ALIBI PER <span>DUE</span></div>
      <p class="alibi-boot-text">${loadingLabel}</p>
    </div>
  </div>
  <noscript>
    <div class="alibi-noscript">${noscriptLabel}</div>
  </noscript>
  <script type="module" src="/alibi-per-due/app/main.js?v=${ASSET_VERSION}"></script>
</body>
</html>
`;
}

function buildEntryShells(routes) {
  const supported = JSON.parse(fs.readFileSync(LOCALES_FILE, 'utf8'));

  for (const [locale, edition] of Object.entries(routes.editions)) {
    const localeCfg = supported.locales[locale];
    if (!localeCfg || !localeCfg.ready) {
      console.log(`⏭️ Skipping entry shells for unready locale [${locale}]`);
      continue;
    }

    const commonPath = path.join(BASE_DIR, 'locales', locale, 'common.json');
    let loadingLabel = 'Apertura del fascicolo…';
    let noscriptLabel = 'Attiva JavaScript per consultare il fascicolo investigativo.';
    if (fs.existsSync(commonPath)) {
      const common = JSON.parse(fs.readFileSync(commonPath, 'utf8'));
      loadingLabel = common?.ui?.loading || loadingLabel;
      noscriptLabel = common?.ui?.noscript || noscriptLabel;
    }

    const outDir = path.join(BASE_DIR, locale, edition.code);
    fs.mkdirSync(outDir, { recursive: true });

    for (const caseId of CASE_IDS) {
      const htmlPath = path.join(outDir, `${caseId}.html`);
      const html = renderEntryHtml({ locale, caseId, loadingLabel, noscriptLabel });
      fs.writeFileSync(htmlPath, html, 'utf8');
    }
    console.log(`✅ Built 10 entry shells in alibi-per-due/${locale}/${edition.code}/`);
  }
}

const routes = loadOrCreateRoutes();
buildEntryShells(routes);
