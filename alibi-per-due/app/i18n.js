/**
 * Strict localization helper for ALIBI PER DUE.
 * Never falls back silently to Italian on non-Italian editions.
 */

export function createTranslator(common, casePublic = null, caseSecret = null) {
  function getByPath(obj, dotPath) {
    if (!obj || !dotPath) return undefined;
    return dotPath.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  return function t(key, vars = {}) {
    let val =
      getByPath(caseSecret, key) ??
      getByPath(casePublic, key) ??
      getByPath(common, key);

    if (val === undefined || val === null) {
      return `[missing:${key}]`;
    }
    if (typeof val !== 'string') {
      return val;
    }
    return val.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
  };
}

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'dataset') {
      for (const [dk, dv] of Object.entries(v)) node.dataset[dk] = dv;
    } else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (v === true) {
      node.setAttribute(k, '');
    } else {
      node.setAttribute(k, String(v));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === undefined || child === null || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}
