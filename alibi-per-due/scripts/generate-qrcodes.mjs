#!/usr/bin/env node
/**
 * Static Print-Ready QR Code Generator & Decoder Verifier for ALIBI PER DUE (IT).
 * Uses qrcode + jsqr + pngjs installed in scratch/qr_tools (or NODE_PATH).
 */

import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BASE_DIR = path.resolve(__dirname, '..');

const SCRATCH_MODULES = process.env.QR_TOOLS_DIR ||
  'C:\\Users\\Marco\\.gemini\\antigravity\\brain\\a45f22cd-c16f-4e21-a13b-4f38a36007c0\\scratch\\qr_tools\\node_modules';

const require = createRequire(import.meta.url);
const QRCode = require(path.join(SCRATCH_MODULES, 'qrcode'));
const jsQR = require(path.join(SCRATCH_MODULES, 'jsqr'));
const { PNG } = require(path.join(SCRATCH_MODULES, 'pngjs'));

const OUT_DIR = process.env.QR_OUT_DIR ||
  'C:\\Users\\Marco\\Desktop\\LIBRI\\Books\\Lucas.C.Morica\\Trivia\\QR_Code_IT';

const routes = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'config', 'permanent-routes.json'), 'utf8'));
const itEdition = routes.editions.it;

fs.mkdirSync(OUT_DIR, { recursive: true });

function csvEscape(val) {
  const s = String(val);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

async function run() {
  const csvRows = ['case_number,title,printed_qr_page,url,svg_filename,png_filename'];

  for (let i = 1; i <= 10; i++) {
    const id = String(i).padStart(2, '0');
    const routeInfo = itEdition.cases[id];
    const pub = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'locales', 'it', 'cases', `${id}.public.json`), 'utf8'));

    const svgFilename = `ALIBI_PER_DUE_IT_CASO_${id}_QR.svg`;
    const pngFilename = `ALIBI_PER_DUE_IT_CASO_${id}_QR.png`;
    const svgPath = path.join(OUT_DIR, svgFilename);
    const pngPath = path.join(OUT_DIR, pngFilename);

    const qrOpts = {
      errorCorrectionLevel: 'H',
      margin: 4,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    };

    // 1. SVG Vector
    const svgString = await QRCode.toString(routeInfo.url, { ...qrOpts, type: 'svg' });
    fs.writeFileSync(svgPath, svgString, 'utf8');

    // 2. High-Res PNG (>= 1200x1200 px -> 1400 px)
    await QRCode.toFile(pngPath, routeInfo.url, { ...qrOpts, type: 'png', width: 1400 });

    // 3. Automatic Decode Verification of the saved PNG
    const pngBuf = fs.readFileSync(pngPath);
    const parsedPng = PNG.sync.read(pngBuf);
    assert(parsedPng.width >= 1200 && parsedPng.height >= 1200, `PNG ${pngFilename} too small: ${parsedPng.width}x${parsedPng.height}`);

    const decoded = jsQR(new Uint8ClampedArray(parsedPng.data), parsedPng.width, parsedPng.height);
    assert(decoded && decoded.data === routeInfo.url, `QR decode mismatch on ${pngFilename}: got ${decoded?.data}`);

    console.log(`✅ Verified ${id} (${parsedPng.width}x${parsedPng.height} px) -> ${decoded.data}`);

    csvRows.push([
      id,
      csvEscape(pub.title),
      routeInfo.printedQrPage,
      routeInfo.url,
      svgFilename,
      pngFilename
    ].join(','));
  }

  const csvPath = path.join(OUT_DIR, 'ALIBI_PER_DUE_IT_QR_MANIFEST.csv');
  fs.writeFileSync(csvPath, csvRows.join('\n') + '\n', 'utf8');

  const urlsBackupPath = path.join(OUT_DIR, 'ALIBI_PER_DUE_IT_PERMANENT_URLS.json');
  fs.writeFileSync(urlsBackupPath, JSON.stringify(routes, null, 2) + '\n', 'utf8');

  console.log(`\n📁 Saved 10 SVG + 10 PNG + CSV + URL manifest to: ${OUT_DIR}`);
}

run().catch((err) => {
  console.error('❌ QR generation failed:', err);
  process.exit(1);
});
