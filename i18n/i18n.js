// Тил которуу (орусча / кыргызча). Сайттагы тексттер экранга чыкканда ky.json сөздүгү боюнча которулат.
// Колдонуучулардын тексттери (.desc, .ttl, textarea, .notr) которулбайт.
(function () {
  'use strict';
  const LANGS = ['ru', 'ky'];
  let lang = 'ru';
  try { lang = localStorage.getItem('lang') || ((navigator.language || '').toLowerCase().startsWith('ky') ? 'ky' : 'ru'); } catch { /* приватный режим */ }
  if (!LANGS.includes(lang)) lang = 'ru';
  document.documentElement.lang = lang;

  // Котормо функциясы: так дал келүү → четки белгилерсиз → үлгүлөр (сандар менен) → бөлүктөр боюнча
  function makeTranslator(data) {
    const dict = data.dict || {};
    const pats = (data.patterns || []).map(([r, s]) => [new RegExp(r, 's'), s]);
    const CYR = /[А-Яа-яЁё]/;
    const EDGE = /^([^A-Za-zА-Яа-яЁё0-9]*)([\s\S]*?)([^A-Za-zА-Яа-яЁё0-9.!?…»)]*)$/;
    function core(s) {
      if (Object.prototype.hasOwnProperty.call(dict, s)) return dict[s];
      for (const [re, rep] of pats) {
        const m = s.match(re);
        if (m) return rep.replace(/\$(t?)(\d)/g, (_, t, n) => (t ? tr(m[n] || '') : m[n] || ''));
      }
      return null;
    }
    function one(p) {
      const lead = p.match(/^\s*/)[0], trail = p.match(/\s*$/)[0], s = p.trim();
      let r = core(s);
      if (r != null) return lead + r + trail;
      const m = s.match(EDGE);
      if (m && (m[1] || m[3]) && m[2]) { r = core(m[2]); if (r != null) return lead + m[1] + r + m[3] + trail; }
      return null;
    }
    function tr(str) {
      if (!str || !CYR.test(str)) return str;
      const whole = one(str);
      if (whole != null) return whole;
      if (str.includes('\n')) return str.split('\n').map(tr).join('\n');
      const parts = str.split(/(\d[\d\s.,:/]*\d|\d)/);
      if (parts.length > 1) {
        let changed = false;
        const out = parts.map((p, i) => { if (i % 2 || !CYR.test(p)) return p; const x = one(p); if (x != null) { changed = true; return x; } return p; });
        if (changed) return out.join('');
      }
      return str;
    }
    return tr;
  }

  let tr = (s) => s;
  const SKIP = 'textarea, script, style, .desc, .ttl, .notr, input';
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];

  function trText(node) {
    const p = node.parentElement;
    if (!p || p.closest(SKIP)) return;
    const v = tr(node.nodeValue);
    if (v !== node.nodeValue) node.nodeValue = v;
  }
  function trAttrs(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v) { const t = tr(v); if (t !== v) el.setAttribute(a, t); }
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return trText(root);
    if (root.nodeType !== 1 || root.closest(SKIP.replace(', input', ''))) return;
    trAttrs(root);
    root.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach(trAttrs);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) trText(n);
  }
  function start() {
    walk(document.body);
    document.title = tr(document.title);
    new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === 'characterData') trText(m.target);
        else if (m.type === 'attributes') trAttrs(m.target);
        else m.addedNodes.forEach(walk);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    // Системдик диалогдор
    const c = window.confirm.bind(window), a = window.alert.bind(window), pr = window.prompt.bind(window);
    window.confirm = (m) => c(tr(String(m ?? '')));
    window.alert = (m) => a(tr(String(m ?? '')));
    window.prompt = (m, d) => pr(tr(String(m ?? '')), d == null ? d : tr(String(d)));
  }

  const ready = lang === 'ru' ? Promise.resolve()
    : fetch('i18n/ky.json').then((r) => r.json()).then((d) => { tr = makeTranslator(d); start(); }).catch(() => {});

  window.I18N = {
    lang, ready,
    t: (s) => tr(s),
    setLang(l) { try { localStorage.setItem('lang', l); } catch { /* */ } location.reload(); },
  };
})();
