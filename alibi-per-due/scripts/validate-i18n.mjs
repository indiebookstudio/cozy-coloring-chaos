#!/usr/bin/env node
/**
 * Strict i18n & Edition Completeness Validator for ALIBI PER DUE.
 * Blocks publishing/building any edition marked `ready: true` if any key,
 * case, hint, solution step, diagram label, or epilogue is missing or empty.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BASE_DIR = path.resolve(__dirname, '..');

const CASE_IDS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'];
const PLACEHOLDER_RE = /\b(TODO|TBD|FIXME|XXX|PLACEHOLDER)\b/i;

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function collectKeyPaths(obj, prefix = '') {
  const out = [];
  if (Array.isArray(obj)) {
    out.push({ path: prefix, type: 'array', length: obj.length, value: obj });
    obj.forEach((item, idx) => {
      if (item !== null && typeof item === 'object') {
        out.push(...collectKeyPaths(item, `${prefix}[${idx}]`));
      }
    });
    return out;
  }
  if (obj !== null && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      const next = prefix ? `${prefix}.${k}` : k;
      if (v !== null && typeof v === 'object') {
        out.push(...collectKeyPaths(v, next));
      } else {
        out.push({ path: next, type: typeof v, value: v });
      }
    }
  }
  return out;
}

function getByPath(obj, keyPath) {
  const parts = keyPath.replace(/\[(\d+)\]/g, '.$1').split('.');
  let cur = obj;
  for (const p of parts) {
    if (cur === undefined || cur === null || cur[p] === undefined) return undefined;
    cur = cur[p];
  }
  return cur;
}

function validateAgainstReference(refObj, targetObj, contextName, errors) {
  const refKeys = collectKeyPaths(refObj);
  for (const entry of refKeys) {
    if (entry.path === 'locale') continue;
    const val = getByPath(targetObj, entry.path);
    if (val === undefined) {
      errors.push(`[${contextName}] Missing key: ${entry.path}`);
      continue;
    }
    if (entry.type === 'array') {
      if (!Array.isArray(val) || val.length === 0) {
        errors.push(`[${contextName}] Empty or non-array at: ${entry.path}`);
      } else if (val.length !== entry.length) {
        errors.push(`[${contextName}] Array length mismatch at ${entry.path}: expected ${entry.length}, got ${val.length}`);
      } else {
        val.forEach((item, idx) => {
          if (typeof item === 'string' && (!item.trim() || PLACEHOLDER_RE.test(item))) {
            errors.push(`[${contextName}] Empty or placeholder string at ${entry.path}[${idx}]`);
          }
        });
      }
    } else if (entry.type === 'string') {
      if (typeof val !== 'string' || !val.trim()) {
        errors.push(`[${contextName}] Empty string at: ${entry.path}`);
      } else if (PLACEHOLDER_RE.test(val)) {
        errors.push(`[${contextName}] Placeholder detected at ${entry.path}: ${val}`);
      }
    }
  }
}

// The US edition is a separate adaptation. It uses four deductions in all
// ten cases, including case 01, whose Italian proof uses a custom component.
function validateAdaptedSolution(s, original, id, errors, locale) {
  function check(valid, field) {
    if (!valid) errors.push('[' + locale + '/cases/' + id + '.secret.json] Invalid or missing ' + field);
  }
  const text = value => typeof value === 'string' && value.trim() && !PLACEHOLDER_RE.test(value);
  check(s.caseId === id, 'caseId');
  check(s.culprit?.name === original.culprit.name, 'culprit name');
  check(s.culprit?.assetId === 'case_' + id + '_culprit', 'culprit portrait');
  for (const key of ['role', 'decisiveClue', 'motive']) check(text(s.culprit?.[key]), key);
  check(s.epilogue?.assetId === original.epilogue.assetId, 'epilogue illustration');
  check(text(s.epilogue?.imageAlt) && text(s.epilogue?.title), 'epilogue heading and alt text');
  check(Array.isArray(s.epilogue?.paragraphs) && s.epilogue.paragraphs.length >= 3 &&
    s.epilogue.paragraphs.every(text), 'complete epilogue');
  check(Array.isArray(s.steps) && s.steps.length === 4, 'four deductions');
  let tables = 0;
  for (const step of s.steps || []) {
    check(text(step.title) && text(step.clues), 'deduction and printed references');
    check(Array.isArray(step.sections) && step.sections.length, 'reasoning sections');
    for (const section of step.sections || []) {
      check(text(section.title) && text(section.blocks?.[0]), 'reasoning');
      for (const b of section.blocks || []) {
        if (typeof b === 'string') check(text(b), 'explanation');
        else {
          check(b.type === 'table' && Array.isArray(b.rows) && b.rows.length > 1 &&
            b.rows.every(r => Array.isArray(r) && r.length === b.rows[0].length && r.every(text)), 'evidence table');
          tables++;
        }
      }
    }
  }
  check(tables === [1, 1, 1, 2, 1, 1, 1, 2, 2, 1][Number(id) - 1], 'number of evidence tables');
}

export function validateAllLocales() {
  const supported = readJson(path.join(BASE_DIR, 'config', 'supported-locales.json'));
  const routes = readJson(path.join(BASE_DIR, 'config', 'permanent-routes.json'));
  const refLocale = supported.defaultLocale || 'it';
  const refCommon = readJson(path.join(BASE_DIR, 'locales', refLocale, 'common.json'));

  const errors = [];
  const warnings = [];

  for (const [locale, cfg] of Object.entries(supported.locales)) {
    const localeDir = path.join(BASE_DIR, 'locales', locale);
    const hasDir = fs.existsSync(localeDir);

    if (!cfg.ready) {
      if (hasDir) {
        warnings.push(`Locale [${locale}] has directory but is marked ready:false (blocked from build).`);
      }
      continue;
    }

    if (!cfg.editionValidated) {
      errors.push(`Locale [${locale}] is marked ready:true but editionValidated is false.`);
    }

    const commonPath = path.join(localeDir, 'common.json');
    if (!fs.existsSync(commonPath)) {
      errors.push(`[${locale}] Missing common.json`);
      continue;
    }
    const common = readJson(commonPath);
    validateAgainstReference(refCommon, common, `${locale}/common.json`, errors);

    const editionRoute = routes?.editions?.[locale];
    if (!editionRoute || !editionRoute.code || editionRoute.code.length < 8) {
      errors.push(`[${locale}] Missing or insecure permanent route code in permanent-routes.json`);
    }

    for (const id of CASE_IDS) {
      const refPub = readJson(path.join(BASE_DIR, 'locales', refLocale, 'cases', `${id}.public.json`));
      const refSec = readJson(path.join(BASE_DIR, 'locales', refLocale, 'cases', `${id}.secret.json`));

      const pubPath = path.join(localeDir, 'cases', `${id}.public.json`);
      const secPath = path.join(localeDir, 'cases', `${id}.secret.json`);
      const solDataPath = path.join(BASE_DIR, 'data', 'cases', `${id}.solution.json`);

      if (!fs.existsSync(pubPath)) {
        errors.push(`[${locale}] Missing cases/${id}.public.json`);
      } else {
        const pub = readJson(pubPath);
        validateAgainstReference(refPub, pub, `${locale}/cases/${id}.public.json`, errors);
        for (const inv of ['mara', 'elias']) {
          for (const ph of ['phase1', 'phase2', 'phase3']) {
            const groups = pub?.hints?.[inv]?.[ph] || [];
            if (groups.length === 0) {
              errors.push(`[${locale}] Case ${id} ${inv}.${ph} has no hints`);
            }
            for (const g of groups) {
              if (!Array.isArray(g.levels) || g.levels.length !== 3) {
                errors.push(`[${locale}] Case ${id} ${inv}.${ph} must have exactly 3 progressive levels`);
              }
            }
          }
        }
      }

      if (!fs.existsSync(secPath)) {
        errors.push(`[${locale}] Missing cases/${id}.secret.json`);
      } else {
        const sec = readJson(secPath);
        if (['en', 'fr'].includes(locale)) validateAdaptedSolution(sec, refSec, id, errors, locale);
        else validateAgainstReference(refSec, sec, `${locale}/cases/${id}.secret.json`, errors);
        if (!sec.steps && !fs.existsSync(solDataPath)) {
          errors.push(`Missing shared puzzle data: data/cases/${id}.solution.json`);
        }
      }

      if (editionRoute?.code) {
        const htmlPath = path.join(BASE_DIR, locale, editionRoute.code, `${id}.html`);
        if (!fs.existsSync(htmlPath)) {
          errors.push(`[${locale}] Missing entry HTML shell: ${locale}/${editionRoute.code}/${id}.html`);
        }
      }
    }
  }

  return { errors, warnings };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const { errors, warnings } = validateAllLocales();
  warnings.forEach((w) => console.warn(`⚠️ ${w}`));
  if (errors.length > 0) {
    console.error('❌ i18n Validation FAILED:');
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }
  console.log('✅ i18n Validation PASSED for all ready editions.');
}
