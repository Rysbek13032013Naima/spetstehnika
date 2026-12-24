window.__demoKy = "{\"dict\":{\"Гусеничный экскаватор\":\"Чынжырлуу экскаватор\",\"Колёсный экскаватор\":\"Дөңгөлөктүү экскаватор\",\"Мини-экскаватор\":\"Мини-экскаватор\",\"Петушок (экскаватор-погрузчик)\":\"Петушок (экскаватор-жүк тиегич)\",\"Погрузчик\":\"Жүк тиегич\",\"Мини-погрузчик\":\"Мини жүк тиегич\",\"Вилочный погрузчик\":\"Айрылуу жүк тиегич\",\"Автокран\":\"Автокран\",\"Самосвал\":\"Самосвал\",\"Бульдозер\":\"Бульдозер\",\"Манипулятор\":\"Манипулятор\",\"Самосвал с грейфером\":\"Грейферлүү самосвал\",\"Автовышка\":\"Автомунара\",\"Грейдер\":\"Грейдер\",\"Каток\":\"Каток\",\"Асфальтоукладчик\":\"Асфальт төшөгүч\",\"Дорожная фреза\":\"Жол фрезасы\",\"Автомиксер\":\"Автомиксер\",\"Бетононасос\":\"Бетон насосу\",\"Цементовоз\":\"Цемент ташуучу\",\"Портер (малый грузовик)\":\"Портер (чакан жүк ташуучу)\",\"Грузовик\":\"Жүк ташуучу унаа\",\"Трал\":\"Трал\",\"Контейнеровоз\":\"Контейнер ташуучу\",\"Эвакуатор\":\"Эвакуатор\",\"Ассенизатор (автоцистерна, бензовоз)\":\"Ассенизатор (автоцистерна, бензин ташуучу)\",\"Мусоровоз\":\"Таштанды ташуучу\",\"Трактор\":\"Трактор\",\"Гидромолот\":\"Гидробалка\",\"Грейфер\":\"Грейфер\",\"Ямобур\":\"Чуңкур казгыч\",\"Буровая установка\":\"Бургулоочу установка\",\"Траншеекопатель\":\"Траншея казгыч\",\"Генератор\":\"Генератор\",\"Другое\":\"Башка\",\"PRO на 1 месяц\":\"PRO 1 айга\",\"PRO на 3 месяца\":\"PRO 3 айга\",\"PRO на 12 месяцев\":\"PRO 12 айга\",\"Запчасти\":\"Запчасттар\",\"Жалобы и контент\":\"Даттануулар жана контент\",\"Документы водителей\":\"Айдоочулардын документтери\",\"Виды техники\":\"Техниканын түрлөрү\",\"Статистика\":\"Статистика\"}}";
// Демо-режим для GitHub Pages: запускает server.js прямо в браузере.
// Данные хранятся в localStorage посетителя — у каждого своя копия демо-базы.
(function () {
  'use strict';
  const LS = window.localStorage;
  const KEY = 'demo-fs:';

  // --- SHA-256 (синхронный)
  function sha256(str) {
    const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    const bytes = new TextEncoder().encode(str);
    const l = bytes.length, n = ((l + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(n); m.set(bytes); m[l] = 0x80;
    const dv = new DataView(m.buffer); dv.setUint32(n - 4, l * 8); dv.setUint32(n - 8, Math.floor(l / 0x20000000));
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const w = new Uint32Array(64), r = (x, k) => (x >>> k) | (x << (32 - k));
    for (let o = 0; o < n; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  const hex = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('');

  // --- Заглушки модулей Node
  const Buffer = { from: (s, enc) => ({ s: String(s), enc, length: enc === 'base64' ? Math.floor(String(s).length * 0.75) : String(s).length }) };
  const nodeCrypto = {
    randomBytes: (n) => ({ toString: () => hex(n) }),
    randomInt: (a, b) => a + Math.floor(Math.random() * (b - a)),
    createHash: () => { let d = ''; const h = { update: (s) => ((d += s), h), digest: () => sha256(d) }; return h; },
    scryptSync: (pw, salt) => { const x = sha256(salt + ':' + pw); return { x, toString: () => x }; },
    timingSafeEqual: (a, b) => a.x === b.s,
  };
  const path = { join: (...p) => p.join('/').replace(/\/+/g, '/') };
  const UPLOADS_KEY = 'demo-uploads';
  const uploads = JSON.parse(LS.getItem(UPLOADS_KEY) || '{}');
  const base = (p) => p.split('/').pop();
  const saveUploads = () => { try { LS.setItem(UPLOADS_KEY, JSON.stringify(uploads)); } catch { /* память браузера заполнена */ } };
  const fs = {
    existsSync: (p) => p.endsWith('/ky.json') || LS.getItem(KEY + p) !== null || !!uploads[base(p)],
    mkdirSync: () => {},
    readFileSync: (p) => p.endsWith('/ky.json') ? window.__demoKy : uploads[base(p)] ? { toString: () => uploads[base(p)].split(',')[1] } : LS.getItem(KEY + p),
    rmSync: (p) => { delete uploads[base(p)]; saveUploads(); },
    writeFileSync: (p, data) => {
      if (data && data.enc === 'base64') {
        const name = p.split('/').pop(), ext = name.split('.').pop();
        uploads[name] = `data:image/${ext === 'jpg' ? 'jpeg' : ext};base64,${data.s}`;
        try { LS.setItem(UPLOADS_KEY, JSON.stringify(uploads)); } catch { /* память браузера заполнена — фото останется до перезагрузки */ }
      } else LS.setItem(KEY + p, data);
    },
    renameSync: (a, b) => { LS.setItem(KEY + b, LS.getItem(KEY + a)); LS.removeItem(KEY + a); },
  };
  const notify = { telegramReady: () => false, botReady: () => false, sendEmail: async () => ({ ok: false, error: 'demo' }), emailReady: () => false, sendSms: async () => ({ ok: false, error: 'demo' }), smsReady: () => false };

  // --- Мини-Express
  function match(pattern, p) {
    const a = pattern.split('/'), b = p.split('/');
    if (a.length !== b.length) return null;
    const params = {};
    for (let i = 0; i < a.length; i++) {
      if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
      else if (a[i] !== b[i]) return null;
    }
    return params;
  }
  function express() {
    const stack = [];
    const app = {
      set() {}, listen(port, cb) { if (cb) cb(); },
      use(prefix, ...fns) { if (typeof prefix === 'function') { fns = [prefix, ...fns]; prefix = ''; } stack.push({ prefix, fns }); },
      handle(req) {
        return new Promise((resolve) => {
          const res = { statusCode: 200, set() { return this; }, sendStatus(c) { resolve({ status: c, body: null }); }, status(c) { this.statusCode = c; return this; }, json(o) { resolve({ status: this.statusCode, body: o }); } };
          const chain = [];
          for (const l of stack) {
            const params = l.method ? (l.method === req.method ? match(l.path, req.path) : null) : (req.path.startsWith(l.prefix) ? {} : null);
            if (params) l.fns.forEach((fn) => chain.push({ fn, params: l.method ? params : null }));
          }
          let i = 0;
          const next = () => {
            const c = chain[i++];
            if (!c) return res.status(404).json({ error: 'Не найдено' });
            if (c.params) req.params = c.params;
            try { const r = c.fn(req, res, next); if (r && r.catch) r.catch((e) => { console.error(e); res.status(500).json({ error: 'Ошибка' }); }); }
            catch (e) { console.error(e); res.status(500).json({ error: 'Ошибка' }); }
          };
          next();
        });
      },
    };
    ['get', 'post', 'delete'].forEach((m) => (app[m] = (p, ...fns) => stack.push({ method: m.toUpperCase(), path: p, fns })));
    window.__demoApp = app;
    return app;
  }
  express.json = () => (req, res, next) => next();
  express.static = () => (req, res, next) => next();

  const modules = { express, crypto: nodeCrypto, fs, path, './notify': notify, './ai': { ready: () => false }, './finik': { ready: () => false, readWebhook: () => null } };
  window.__demoRequire = (name) => modules[name];
  window.__demoBuffer = Buffer;
  window.__demoProcess = { env: {} };

  // --- Перехват запросов /api/* — их обрабатывает server.js в браузере
  const realFetch = window.fetch.bind(window);
  window.fetch = async (url, opts = {}) => {
    const u = new URL(url, location.href);
    if (u.origin !== location.origin || !u.pathname.startsWith('/api/')) return realFetch(url, opts);
    const headers = {};
    for (const [k, v] of Object.entries(opts.headers || {})) headers[k.toLowerCase()] = v;
    const req = { method: (opts.method || 'GET').toUpperCase(), path: u.pathname, query: Object.fromEntries(u.searchParams), headers, body: opts.body ? JSON.parse(opts.body) : {}, ip: 'demo', params: {} };
    const r = await window.__demoApp.handle(req);
    const text = JSON.stringify(r.body === undefined ? null : r.body)
      .replace(/"\/uploads\/([\w.]+)"/g, (m, n) => (uploads[n] ? JSON.stringify(uploads[n]) : m))
      .replace(/"\/(demo\/|icons\/)/g, '"$1'); // относительные пути для GitHub Pages
    return new Response(text, { status: r.status, headers: { 'Content-Type': 'application/json' } });
  };

  // --- Плашка «Демо-версия»
  window.addEventListener('DOMContentLoaded', () => {
    if (sessionStorage.getItem('demo-bar-closed')) return;
    const bar = document.createElement('div');
    bar.style.cssText = 'background:#111827;color:#fff;font:13px/1.4 system-ui,sans-serif;padding:8px 36px 8px 12px;position:relative;text-align:center';
    bar.innerHTML = 'Демо-версия: данные сохраняются только в вашем браузере. Вход: <b>+996 000 000 001</b> / <b>demo123</b>' +
      ' · <a href="#" id="demoReset" style="color:#fbbf24">сбросить демо</a>' +
      '<button aria-label="Закрыть" style="position:absolute;right:6px;top:4px;background:none;border:0;color:#fff;font-size:20px;cursor:pointer">×</button>';
    bar.querySelector('button').onclick = () => { sessionStorage.setItem('demo-bar-closed', '1'); bar.remove(); };
    bar.querySelector('#demoReset').onclick = (e) => {
      e.preventDefault();
      Object.keys(LS).filter((k) => k.startsWith(KEY) || k === UPLOADS_KEY).forEach((k) => LS.removeItem(k));
      location.reload();
    };
    document.body.prepend(bar);
  });
})();

;(function (require, process, Buffer, __dirname) {
// Specteh.KG — площадка спецтехники (аренда/продажа, заявки как в inDriver, подписка PRO, оплата Finik или перевод в Mbank)
const notify = require('./notify'); // первым: загружает настройки из .env
const finik = require('./finik'); // оплата картой банка/QR с автоматическим подтверждением
const ai = require('./ai'); // описание объявления
const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
// Рабочий режим. Если на хостинге забыли NODE_ENV, он включается сам: иначе код сброса пароля показывался бы на экране
const PROD = process.env.NODE_ENV === 'production' || !!(process.env.STORAGE_DIR || process.env.RAILWAY_ENVIRONMENT || process.env.RENDER);

// ---------- Настройки (через переменные окружения) ----------
const normPhone = (p) => { let s = String(p || '').replace(/[^\d]/g, ''); if (s === '996') return ''; if (s.length === 9) s = '996' + s; if (s.startsWith('0') && s.length === 10) s = '996' + s.slice(1); return s ? '+' + s : ''; };
// На сервере (production) демо-аккаунт не может быть админом — только ваш номер
const ADMIN_PHONES = (process.env.ADMIN_PHONES || (PROD ? '+996709695228' : '+996709695228,+996000000001')).split(',').map(normPhone);
// Mbank: перевод по номеру с проверкой админом. Выключен, пока не задан MBANK_PHONE
const MBANK = {
  phone: process.env.MBANK_PHONE || '',
  name: process.env.MBANK_NAME || '',
  autoApprove: process.env.MBANK_AUTO_APPROVE === '1', // включать PRO сразу после ввода кода, админ проверяет позже
};

// STORAGE_DIR — постоянный диск на хостинге (например /data). Без него — папки рядом с кодом
const STORAGE = process.env.STORAGE_DIR || __dirname;
const DATA_DIR = path.join(STORAGE, 'data');
const UPLOADS = path.join(STORAGE, 'uploads');
const PRIVATE = path.join(STORAGE, 'private-docs'); // не раздаётся как статика
const THUMBS = path.join(STORAGE, 'thumbs'); // уменьшенные фото; папку можно удалить, она создастся заново
const PUBLIC = path.join(__dirname, 'public');
const DB_FILE = path.join(DATA_DIR, 'db.json');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS, { recursive: true });
fs.mkdirSync(PRIVATE, { recursive: true });
fs.mkdirSync(THUMBS, { recursive: true });

// ---------- Справочники ----------
// Исходный список. Админ меняет его в разделе «Виды техники», правки лежат в базе (db.cats)
const BASE_CATEGORIES = [
  { id: 'excavator', name: 'Гусеничный экскаватор', icon: '🚜' },
  { id: 'wheel_excavator', name: 'Колёсный экскаватор', icon: '🚜' },
  { id: 'mini_excavator', name: 'Мини-экскаватор', icon: '🚜' },
  { id: 'backhoe', name: 'Петушок (экскаватор-погрузчик)', icon: '🐓' },
  { id: 'loader', name: 'Погрузчик', icon: '🏗️' },
  { id: 'mini_loader', name: 'Мини-погрузчик', icon: '🚜' },
  { id: 'forklift', name: 'Вилочный погрузчик', icon: '🏗️' },
  { id: 'crane', name: 'Автокран', icon: '🏗' },
  { id: 'dump', name: 'Самосвал', icon: '🚚' },
  { id: 'bulldozer', name: 'Бульдозер', icon: '🚧' },
  { id: 'manipulator', name: 'Манипулятор', icon: '🦾' },
  { id: 'grab_truck', name: 'Самосвал с грейфером', icon: '🦾' },
  { id: 'lift', name: 'Автовышка', icon: '🪜' },
  { id: 'grader', name: 'Грейдер', icon: '🛣️' },
  { id: 'roller', name: 'Каток', icon: '🛞' },
  { id: 'paver', name: 'Асфальтоукладчик', icon: '🛣️' },
  { id: 'milling', name: 'Дорожная фреза', icon: '⚙️' },
  { id: 'mixer', name: 'Автомиксер', icon: '🌀' },
  { id: 'concrete_pump', name: 'Бетононасос', icon: '🧱' },
  { id: 'cement', name: 'Цементовоз', icon: '🚛' },
  { id: 'porter', name: 'Портер (малый грузовик)', icon: '🚚' },
  { id: 'truck', name: 'Грузовик', icon: '🚚' },
  { id: 'lowboy', name: 'Трал', icon: '🚛' },
  { id: 'container', name: 'Контейнеровоз', icon: '📦' },
  { id: 'tow', name: 'Эвакуатор', icon: '🚛' },
  { id: 'tank', name: 'Ассенизатор (автоцистерна, бензовоз)', icon: '💧' },
  { id: 'garbage', name: 'Мусоровоз', icon: '🗑️' },
  { id: 'tractor', name: 'Трактор', icon: '🚜' },
  { id: 'hammer', name: 'Гидромолот', icon: '🔨' },
  { id: 'grapple', name: 'Грейфер', icon: '🪝' },
  { id: 'drill', name: 'Ямобур', icon: '🕳️' },
  { id: 'drill_rig', name: 'Буровая установка', icon: '🕳️' },
  { id: 'trencher', name: 'Траншеекопатель', icon: '⛏️' },
  { id: 'generator', name: 'Генератор', icon: '🔌' },
  { id: 'other', name: 'Другое', icon: '⚙️' },
];
// Центры городов: по ним узнаём город и показываем карту
const CITY_POINTS = {
  'Бишкек': [42.8746, 74.5698], 'Ош': [40.514, 72.8161], 'Джалал-Абад': [40.9333, 73], 'Каракол': [42.4907, 78.3936], 'Токмок': [42.8419, 75.3015],
  'Кара-Балта': [42.8142, 73.8481], 'Нарын': [41.4287, 75.9911], 'Талас': [42.5228, 72.2427], 'Баткен': [40.0626, 70.8194], 'Чолпон-Ата': [42.649, 77.082],
};
// Кыргызские названия для поиска («жүк тиегич» = «погрузчик»)
const KY_FILE = path.join(PUBLIC, 'i18n', 'ky.json');
const KY_DICT = fs.existsSync(KY_FILE) ? JSON.parse(fs.readFileSync(KY_FILE, 'utf8')).dict : {};
const CITIES = ['Бишкек', 'Ош', 'Джалал-Абад', 'Каракол', 'Токмок', 'Кара-Балта', 'Нарын', 'Талас', 'Баткен', 'Чолпон-Ата'];
const PLANS = [
  { id: 'pro1', name: 'PRO на 1 месяц', months: 1, price: 990 },
  { id: 'pro3', name: 'PRO на 3 месяца', months: 3, price: 2490 },
  { id: 'pro12', name: 'PRO на 12 месяцев', months: 12, price: 7990 },
];
// VIP: заявка клиента поднимается в самый верх списка на несколько дней
// ТОП: объявление поднимается в самый верх каталога, оплата за каждый день
const TOP = { price: Number(process.env.TOP_PRICE) || 100, options: [1, 3, 7, 30] };
const VIP = { price: Number(process.env.VIP_PRICE) || 149, days: Number(process.env.VIP_DAYS) || 3 };
const FREE_LIMITS = { listings: 1, offersPerDay: 3, photos: 3 };
const PRO_LIMITS = { listings: 50, offersPerDay: 1000, photos: 10 };
const STAT_TYPES = ['view', 'phone', 'call', 'wa'];
const REQUEST_PHOTOS = 5; // фото к заявке клиента (грунт, мусор, место работ) — бесплатно для всех
// Водители: категории прав и график работы
const LICENSES = ['B', 'C', 'CE', 'D', 'Тракторист-машинист', 'Крановщик', 'Машинист экскаватора'];
const SCHEDULES = ['Полный день', 'Посменно', 'Вахта', 'Разовые работы'];
const SALARY_UNITS = ['смена', 'день', 'месяц', 'час'];
// Подтверждающие документы водителя: видят только сам водитель и админ, заказчикам — отметка «проверено»
const DOC_TYPES = ['Водительское удостоверение', 'Удостоверение тракториста-машиниста', 'Удостоверение крановщика', 'Удостоверение машиниста экскаватора', 'Трудовая книжка / справка с работы', 'Другой документ'];
const MAX_DOCS = 4;

// ---------- Простая БД в JSON-файле ----------
let db = { users: [], sessions: {}, listings: [], requests: [], payments: [], reviews: [], resets: {}, drivers: [], reports: [] };
if (fs.existsSync(DB_FILE)) db = { ...db, ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) };
db.listings.forEach((l) => { l.stats ||= {}; STAT_TYPES.forEach((t) => (l.stats[t] ||= [])); delete l.views; });
// Кто нажимал «Позвонить» или WhatsApp у объявлений и анкет владельца. Хранится у владельца: объявление могут удалить, а право на отзыв остаётся
const CONTACT_TYPES = ['phone', 'call', 'wa'];
function addContact(ownerId, key) {
  const o = db.users.find((u) => u.id === ownerId);
  if (o && !(o.contacts ||= []).includes(key)) o.contacts.push(key);
}
[...db.listings, ...db.drivers].forEach((l) => CONTACT_TYPES.forEach((t) => (l.stats?.[t] || []).forEach((key) => addContact(l.ownerId, key))));
// Марка видна на фото, а в названии её нет. Выбор владельца (brand уже записан) не трогаем
const PHOTO_BRANDS = { '732522debc891874': 'Howo', '853a3033a04ab435': 'Howo', '204d5d8a770071a9': 'Hyundai', '8f7589348e605a54': 'Komatsu' };
db.listings.forEach((l) => { if (l.brand === undefined && PHOTO_BRANDS[l.id]) l.brand = PHOTO_BRANDS[l.id]; });
db.requests.forEach((r) => (r.photos ||= []));
db.reports ||= [];
// Виды техники: исходный список + правки админа. order — порядок, edit[id] — { name, ky, image, hidden, custom }
db.cats = { order: [], edit: {}, ...db.cats };
// «Бензовоз» раньше был отдельным видом, теперь это тип в общем виде tank
[...db.listings, ...db.requests].forEach((x) => { if (x.category === 'fuel') { x.category = 'tank'; if (x.title) x.body = 'Бензовоз'; } });
db.drivers.forEach((d) => { if (d.categories?.includes('fuel')) d.categories = [...new Set(d.categories.map((c) => (c === 'fuel' ? 'tank' : c)))]; });
db.cats.order = db.cats.order.filter((c) => c !== 'fuel'); delete db.cats.edit.fuel;
if (db.cats.edit.tank?.name === 'Автоцистерна') { delete db.cats.edit.tank.name; delete db.cats.edit.tank.ky; }
let CATEGORIES = [];
const kyName = (c) => c.ky || KY_DICT[c.name] || '';
function buildCats() {
  const own = Object.entries(db.cats.edit).filter(([, e]) => e.custom).map(([cid]) => ({ id: cid, name: '', icon: '⚙️', image: 'cat/other.svg', custom: true }));
  const all = [...BASE_CATEGORIES.slice(0, -1), ...own, BASE_CATEGORIES.at(-1)].map((c) => {
    const e = db.cats.edit[c.id] || {};
    return { ...c, ...(e.name ? { name: e.name } : {}), ...(e.ky ? { ky: e.ky } : {}), ...(e.image ? { image: e.image } : {}), ...(e.hidden ? { hidden: true } : {}) };
  });
  // Вид, которого ещё нет в порядке админа, встаёт сразу за своим соседом из исходного списка
  const pos = (cid) => { const i = db.cats.order.indexOf(cid), b = BASE_CATEGORIES.findIndex((c) => c.id === cid); return i >= 0 ? i : b > 0 ? pos(BASE_CATEGORIES[b - 1].id) + 0.01 : b ? 1e3 : -1; };
  const at = (c) => pos(c.id);
  CATEGORIES = db.cats.order.length ? all.map((c, i) => ({ c, i })).sort((a, b) => at(a.c) - at(b.c) || a.i - b.i).map((x) => x.c) : all;
}
buildCats();
// Акция и цены: админ меняет их в разделе «Тарифы и акция». promo — PRO бесплатно для всех
db.tariff = { promo: process.env.PROMO_PRO !== '0', prices: {}, ...db.tariff };
const promoOn = () => db.tariff.promo;
const PRICE_ITEMS = { pro1: PLANS[0], pro3: PLANS[1], pro12: PLANS[2], top: TOP, vip: VIP };
function applyPrices() {
  for (const [k, item] of Object.entries(PRICE_ITEMS)) if (db.tariff.prices[k] > 0) item.price = db.tariff.prices[k];
  for (const p of PLANS) { const off = Math.round((1 - p.price / (PLANS[0].price * p.months)) * 100); p.badge = off > 0 ? `-${off}%` : undefined; }
}
applyPrices();
// Запчасти: объявления и заявки с category 'part'. В видах техники их нет, поэтому в каталог техники они не попадают
const PART = { id: 'part', name: 'Запчасти', icon: '🔩' };
const PART_GROUPS = ['Двигатель', 'Гидравлика', 'Ходовая часть', 'Коробка и мосты', 'Ковши и зубья', 'Навесное оборудование', 'Кабина и кузов', 'Электрика', 'Шины и диски', 'Фильтры и масла', 'Другое'];
const PART_CONDS = ['Новая', 'Б/у'], PART_ORIGINS = ['Оригинал', 'Аналог'];
const anyCat = (cid) => (cid === 'part' ? PART : CATEGORIES.find((c) => c.id === cid));
// Поля запчасти. Чего клиент не прислал, остаётся прежним
function readPart(b, old = {}) {
  const pick = (k, ok) => (b[k] === undefined ? old[k] || '' : ok(b[k]) ? b[k] : '');
  return { partGroup: pick('partGroup', (v) => PART_GROUPS.includes(v)), fitCat: pick('fitCat', (v) => v === old.fitCat || catOpen(v)), brand: pick('brand', (v) => BRANDS.part.includes(v)),
    partNo: b.partNo === undefined ? old.partNo || '' : String(b.partNo).trim().slice(0, 40), cond: pick('cond', (v) => PART_CONDS.includes(v)), origin: pick('origin', (v) => PART_ORIGINS.includes(v)) };
}
const partKey = (s) => String(s || '').toLowerCase().replace(/[^a-zа-яё0-9]/g, ''); // «20Y-70-14520» = «20y7014520»
const catOpen = (cid) => CATEGORIES.some((c) => c.id === cid && !c.hidden);
db.users.forEach((u) => (u.blocked ||= []));
db.drivers.forEach((d) => { d.docs ||= []; d.docsStatus ||= 'none'; });
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fs.writeFileSync(DB_FILE + '.tmp', JSON.stringify(db));
    fs.renameSync(DB_FILE + '.tmp', DB_FILE);
  }, 100);
}
// Хостинг останавливает сервер перед обновлением: дописываем базу, чтобы не потерять последние изменения
if (process.on) for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => {
  if (saveTimer) { clearTimeout(saveTimer); fs.writeFileSync(DB_FILE + '.tmp', JSON.stringify(db)); fs.renameSync(DB_FILE + '.tmp', DB_FILE); }
  if (statsTimer) { clearTimeout(statsTimer); writeStats(); }
  process.exit(0);
});
// Копия базы раз в день, храним 14 последних. Защищает от ошибки в данных; от потери диска — снимки самого хостинга
const BACKUPS = path.join(DATA_DIR, 'backups');
function backupDb() {
  try {
    if (!fs.existsSync(DB_FILE)) return;
    fs.mkdirSync(BACKUPS, { recursive: true });
    const file = path.join(BACKUPS, `db-${new Date().toISOString().slice(0, 10)}.json`);
    if (fs.existsSync(file)) return;
    fs.copyFileSync(DB_FILE, file + '.tmp'); fs.renameSync(file + '.tmp', file);
    fs.readdirSync(BACKUPS).filter((f) => /^db-[\d-]+\.json$/.test(f)).sort().slice(0, -14).forEach((f) => fs.rmSync(path.join(BACKUPS, f), { force: true }));
  } catch (e) { console.error('[КОПИЯ БАЗЫ] не удалась:', e.message); }
}
if (PROD) { backupDb(); setInterval(backupDb, 36e5).unref(); }
const id = () => crypto.randomBytes(8).toString('hex');
const now = () => Date.now();
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');

function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return salt + ':' + crypto.scryptSync(pw, salt, 64).toString('hex');
}
function checkPassword(pw, stored) {
  if (!stored) return false; // аккаунт создан по SMS, пароля нет
  const [salt, h] = stored.split(':');
  return crypto.timingSafeEqual(crypto.scryptSync(pw, salt, 64), Buffer.from(h, 'hex'));
}
// Пароль: от 6 символов, хотя бы одна буква и одна цифра
const passwordError = (pw) => (pw.length < 6 || !/[a-zA-Zа-яА-ЯёЁ]/.test(pw) || !/\d/.test(pw)) ? 'Пароль: минимум 6 символов, хотя бы одна буква и одна цифра' : null;
const normEmail = (e) => String(e || '').trim().toLowerCase();
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const paidPro = (u) => !!u && u.proUntil > now(); // значок и место выше: в акцию PRO есть у всех, отличать некого
const isPro = (u) => !!u && (promoOn() || paidPro(u));
// На рабочем сайте одного номера мало: телефон при регистрации не проверяется. Отметку admin ставит только сервер (ADMIN_PASSWORD, см. ниже)
const isAdmin = (u) => !!u && ADMIN_PHONES.includes(u.phone) && (!PROD || u.admin === true);
// Помощники владельца: каждому владелец открывает только нужные разделы админ-панели. Оплаты, тарифы и сами помощники — только у владельца
const ROLES = [
  { id: 'content', name: 'Жалобы и контент', about: 'Разбирает жалобы, снимает объявления, заявки и отзывы, блокирует нарушителей' },
  { id: 'docs', name: 'Документы водителей', about: 'Видит фото документов водителей и ставит отметку «проверено»' },
  { id: 'cats', name: 'Виды техники', about: 'Добавляет и меняет виды техники и картинки' },
  { id: 'stats', name: 'Статистика', about: 'Видит посещения, звонки и что ищут' },
];
const rolesOf = (u) => (isAdmin(u) ? ROLES.map((r) => r.id) : ROLES.map((r) => r.id).filter((r) => u?.roles?.includes(r)));
const isStaff = (u) => rolesOf(u).length > 0;
const limits = (u) => (isPro(u) ? PRO_LIMITS : FREE_LIMITS);
const publicUser = (u) => u && ({ id: u.id, name: u.name, phone: u.phone, email: u.email || '', pro: isPro(u), proUntil: u.proUntil || 0, admin: isStaff(u), owner: isAdmin(u), roles: rolesOf(u), hasPassword: !!u.password });

function ratingOf(userId) {
  const rs = db.reviews.filter((r) => r.targetId === userId);
  return { avg: rs.length ? Math.round((rs.reduce((s, r) => s + r.rating, 0) / rs.length) * 10) / 10 : 0, count: rs.length };
}
const statCounts = (l) => Object.fromEntries(STAT_TYPES.map((t) => [t, l.stats[t].length]));
function userStats(userId) {
  const sum = { view: 0, phone: 0, call: 0, wa: 0 };
  [...db.listings, ...db.drivers].filter((l) => l.ownerId === userId).forEach((l) => STAT_TYPES.forEach((t) => (sum[t] += l.stats[t].length)));
  return sum;
}
const newStats = () => Object.fromEntries(STAT_TYPES.map((t) => [t, []]));

// Демо-документы: только названия, без файлов
const demoDocs = (types) => types.map((type) => ({ id: id(), type, file: '', at: now() }));

// Демо-аккаунты входят по номерам, которых не бывает: придуманный «похожий» номер принадлежал бы чужому человеку.
// А «Позвонить» и WhatsApp в демо ведут на номер площадки
const DEMO_CONTACT = '+996709695228';
const OLD_DEMO_PHONES = { '+996555123456': '+996000000001', '+996700654321': '+996000000002', '+996777100200': '+996000000003', '+996555300400': '+996000000004', '+996700500600': '+996000000005' };

// Демо: заявки клиентов с фото и анкеты водителей
function addDemoRequestsAndDrivers(a, b) {
  db.requests.push({ id: id(), ownerId: b.id, category: 'dump', city: 'Бишкек', date: 'В субботу, с утра', budget: 6000, description: 'Вывезти строительный мусор после ремонта: битый кирпич и плитка, примерно 2 самосвала. Нужна погрузка.', phone: DEMO_CONTACT, status: 'open', offers: [], photos: ['/demo/req-waste.jpg'], createdAt: now() - 2 * 3600e3 });
  db.requests.push({ id: id(), ownerId: b.id, category: 'loader', city: 'Бишкек', date: 'На этой неделе', budget: 4000, description: 'Убрать остатки старого фундамента (бетон, камни) и разровнять площадку под гараж.', phone: DEMO_CONTACT, status: 'open', offers: [], photos: ['/demo/req-rubble.jpg'], createdAt: now() - 5 * 3600e3 });
  const drivers = [
    { name: 'Нурлан (демо)', phone: '+996000000003', city: 'Бишкек', categories: ['excavator', 'loader'], licenses: ['B', 'C', 'Машинист экскаватора'], experience: 12, schedule: 'Полный день', docsStatus: 'verified', docs: demoDocs(['Водительское удостоверение', 'Удостоверение машиниста экскаватора']), salary: 3500, salaryUnit: 'смена', about: 'Работал на JCB 3CX и Hyundai R210 в строительной компании 8 лет. Траншеи, котлованы, планировка, погрузка. Без аварий, есть рекомендации.' },
    { name: 'Эрлан (демо)', phone: '+996000000004', city: 'Ош', categories: ['dump', 'mixer'], licenses: ['B', 'C', 'CE'], experience: 7, schedule: 'Посменно', salary: 45000, salaryUnit: 'месяц', about: 'Водитель самосвала Howo и Shacman, возил щебень и песок с карьера. Знаю дороги Оша и области. Готов к переработкам.' },
    { name: 'Тимур (демо)', phone: '+996000000005', city: 'Каракол', categories: ['crane', 'manipulator'], licenses: ['C', 'Крановщик'], experience: 15, schedule: 'Вахта', docsStatus: 'verified', docs: demoDocs(['Водительское удостоверение', 'Удостоверение крановщика']), salary: 5000, salaryUnit: 'смена', about: 'Крановщик автокрана 25 т (Ивановец, Клинцы). Монтаж ЖБИ, металлоконструкций. Есть удостоверение крановщика, работал на вахте в Кумторе.' },
  ];
  drivers.forEach((d, i) => {
    const u = { id: id(), name: d.name, phone: d.phone, email: '', password: hashPassword('demo123'), createdAt: now() - 30 * 864e5, proUntil: 0 };
    db.users.push(u);
    db.drivers.push({ id: id(), ownerId: u.id, docs: [], docsStatus: 'none', ...d, phone: DEMO_CONTACT, photo: '', active: true, stats: newStats(), createdAt: now() - (i + 1) * 7200e3 });
  });
  db.reviews.push({ id: id(), targetId: db.users[db.users.length - 3].id, authorId: a.id, rating: 5, text: 'Демо-отзыв: аккуратно работает на экскаваторе, приехал вовремя.', createdAt: now() - 2 * 864e5 });
}

// Демо-объявления с фото (фото: Wikimedia Commons, авторы — public/demo/CREDITS.txt)
function addDemoListings(a, b) {
  const mk = (u, o) => db.listings.push({ id: id(), ownerId: u.id, stats: Object.fromEntries(STAT_TYPES.map((t) => [t, []])), active: true, createdAt: now() - Math.random() * 5 * 864e5, phone: DEMO_CONTACT, priceUnit: '', ...o, photos: o.photos.map((p) => '/demo/' + p) });
  // Аренда
  mk(a, { title: 'Экскаватор-погрузчик JCB 3CX, опытный оператор', category: 'backhoe', city: 'Бишкек', deal: 'rent', price: 2500, priceUnit: 'час', photos: ['jcb-3cx.jpg'], description: 'Копка траншей, котлованов, планировка. Выезд в любое время.' });
  mk(a, { title: 'Автокран Liebherr, стрела 60 м', category: 'crane', city: 'Бишкек', deal: 'rent', price: 45000, priceUnit: 'смена', photos: ['crane-ltm.jpg'], description: 'Монтаж конструкций, погрузка, разгрузка. Работаем с допуском.' });
  mk(b, { title: 'Самосвал Howo 25 т — песок, щебень, вывоз мусора', category: 'dump', city: 'Ош', deal: 'rent', price: 3000, priceUnit: 'рейс', photos: ['howo-dump.jpg'], description: 'Доставка сыпучих материалов по городу и области.' });
  mk(a, { title: 'Бетономиксер 9 м³, доставка бетона', category: 'mixer', city: 'Бишкек', deal: 'rent', price: 4000, priceUnit: 'рейс', photos: ['mixer.jpg'], description: 'Доставка бетона на объект, по городу и пригороду.' });
  mk(b, { title: 'Мини-погрузчик Bobcat, уборка и планировка', category: 'loader', city: 'Токмок', deal: 'rent', price: 1800, priceUnit: 'час', photos: ['bobcat-863.jpg'], description: 'Уборка снега и мусора, планировка участка. Есть ковш и вилы.' });
  mk(a, { title: 'Гусеничный экскаватор Komatsu, ковш 0,5 м³', category: 'excavator', city: 'Каракол', deal: 'rent', price: 3000, priceUnit: 'час', photos: ['komatsu-yellow.jpg'], description: 'Фундаменты, септики, снос старых построек.' });
  // Продажа
  mk(b, { title: 'Фронтальный погрузчик Caterpillar 950K', category: 'loader', city: 'Кара-Балта', deal: 'sale', price: 6500000, photos: ['cat-950k.jpg'], description: 'Наработка 4500 м/ч, в хорошем состоянии, торг.' });
  mk(a, { title: 'Экскаватор Komatsu PC200, 2015 г.', category: 'excavator', city: 'Бишкек', deal: 'sale', price: 5200000, photos: ['komatsu-exc.jpg'], description: 'Один владелец, вся техника на ходу. Документы в порядке.' });
  mk(b, { title: 'Самосвал Shacman X3000 8x4, 2022 г.', category: 'dump', city: 'Джалал-Абад', deal: 'sale', price: 4300000, photos: ['shacman.jpg'], description: 'Пробег 85 000 км, кузов 30 м³. Возможен обмен.' });
  mk(b, { title: 'Трактор Беларус 1522', category: 'tractor', city: 'Талас', deal: 'sale', price: 1900000, photos: ['belarus-1522.jpg'], description: 'Мощность 150 л.с., после капремонта двигателя.' });
}

// Обновление старой базы: убрать из демо номера, которые могут быть чьими-то
if (!PROD && !db.demoContacts) {
  for (const x of [...db.listings, ...db.requests, ...db.drivers]) if (OLD_DEMO_PHONES[x.phone]) x.phone = DEMO_CONTACT;
  for (const u of db.users) u.phone = OLD_DEMO_PHONES[u.phone] || u.phone;
  db.demoContacts = 1;
  if (db.users.length) save();
}
// Демо-данные при первом запуске (на рабочем сайте не создаются)
if (!db.users.length && !PROD) {
  const demo = { id: id(), name: 'Азамат (демо)', phone: '+996000000001', email: '', password: hashPassword('demo123'), createdAt: now(), proUntil: now() + 30 * 864e5 };
  const demo2 = { id: id(), name: 'Бакыт (демо)', phone: '+996000000002', email: '', password: hashPassword('demo123'), createdAt: now(), proUntil: 0 };
  db.users.push(demo, demo2);
  addDemoListings(demo, demo2);
  db.demoPhotos = 1;
  db.requests.push({ id: id(), ownerId: demo2.id, category: 'excavator', city: 'Бишкек', date: 'Завтра, 09:00', budget: 15000, description: 'Нужно выкопать траншею 30 м под водопровод.', phone: DEMO_CONTACT, status: 'open', offers: [], photos: [], createdAt: now() - 3600e3 });
  addDemoRequestsAndDrivers(demo, demo2);
  db.demoDrivers = 1;
  db.reviews.push({ id: id(), targetId: demo.id, authorId: demo2.id, rating: 5, text: 'Демо-отзыв: приехал вовремя, работу сделал быстро.', createdAt: now() - 864e5 });
  save();
}
// Обновление старой базы: заменить демо-объявления без фото на новые с фото
if (!db.demoPhotos) {
  const a = db.users.find((u) => u.phone === '+996000000001'), b = db.users.find((u) => u.phone === '+996000000002');
  if (a && b) {
    db.listings = db.listings.filter((l) => !((l.ownerId === a.id || l.ownerId === b.id) && !l.photos.length));
    addDemoListings(a, b);
  }
  db.demoPhotos = 1;
  save();
}
// Обновление старой базы: отметка «документы проверены» у демо-водителей
if (!db.demoDocs) {
  for (const [phone, types] of [['+996000000003', ['Водительское удостоверение', 'Удостоверение машиниста экскаватора']], ['+996000000005', ['Водительское удостоверение', 'Удостоверение крановщика']]]) {
    const u = db.users.find((x) => x.phone === phone), d = u && db.drivers.find((x) => x.ownerId === u.id);
    if (d && !d.docs.length) Object.assign(d, { docs: demoDocs(types), docsStatus: 'verified' });
  }
  db.demoDocs = 1;
}
// Обновление старой базы: добавить демо-водителей и заявки с фото
if (!db.demoDrivers) {
  const a = db.users.find((u) => u.phone === '+996000000001'), b = db.users.find((u) => u.phone === '+996000000002');
  if (a && b) addDemoRequestsAndDrivers(a, b);
  db.demoDrivers = 1;
  save();
}

db.users.forEach((u) => (u.blocked ||= [])); // и для только что созданных демо-пользователей

// Рабочий сайт: пароль демо-аккаунтов известен всем, поэтому закрываем их и прячем их объявления
const DEMO_PHONES = Object.entries(OLD_DEMO_PHONES).flat();
if (PROD) {
  for (const u of db.users.filter((x) => DEMO_PHONES.includes(x.phone) && x.name.endsWith('(демо)') && !x.banned)) {
    u.banned = true;
    for (const [t, s] of Object.entries(db.sessions)) if (s.userId === u.id) delete db.sessions[t];
    save();
  }
}

// Рабочий сайт: аккаунт админа создаёт сервер из ADMIN_PHONES и ADMIN_PASSWORD, зарегистрировать такой номер нельзя.
// Новый ADMIN_PASSWORD в настройках хостинга меняет пароль; если значение прежнее, пароль, сменённый на сайте, не трогаем.
function setupAdmins() {
  const pw = process.env.ADMIN_PASSWORD || '';
  if (!pw) return db.users.some(isAdmin) ? 'настроен' : 'НЕ настроен (задайте ADMIN_PASSWORD)';
  if (pw.length < 10 || passwordError(pw)) return 'НЕ настроен: ADMIN_PASSWORD должен быть от 10 символов, с буквами и цифрами';
  const email = normEmail(process.env.ADMIN_EMAIL);
  ADMIN_PHONES.filter(Boolean).forEach((phone, i) => {
    let u = db.users.find((x) => x.phone === phone);
    if (!u) db.users.push((u = { id: id(), name: 'Администратор', phone, email: '', createdAt: now(), proUntil: 0, blocked: [], agreedAt: now() }));
    if (!u.admin || !u.adminSeed || !checkPassword(pw, u.adminSeed)) {
      u.password = u.adminSeed = hashPassword(pw);
      u.admin = true; u.banned = false; u.phoneVerified = true;
      delete db.resets[u.id];
      for (const [t, s] of Object.entries(db.sessions)) if (s.userId === u.id) delete db.sessions[t];
      // Чужой email на занятом номере дал бы восстановить пароль админа, поэтому берём только ADMIN_EMAIL
      u.email = '';
    }
    if (i === 0 && !u.email && validEmail(email) && !db.users.some((x) => x.email === email)) u.email = email;
  });
  save();
  return 'настроен';
}
const adminState = PROD ? setupAdmins() : 'режим разработки';

// Ограничение попыток: считаем неудачи в памяти, окно — от первой неудачи
const hits = new Map();
function waitMs(key, max) {
  const h = hits.get(key);
  if (!h || h.until <= now()) return 0;
  return h.n >= max ? h.until - now() : 0;
}
function hit(key, ms) {
  if (hits.size > 5000) for (const [k, h] of hits) if (h.until <= now()) hits.delete(k);
  const h = hits.get(key);
  if (!h || h.until <= now()) hits.set(key, { n: 1, until: now() + ms }); else h.n++;
}
const tooMany = (res, ms) => res.status(429).json({ error: `Слишком много попыток. Попробуйте через ${Math.ceil(ms / 60e3)} мин` });

const mask = (s) => s.includes('@') ? s.replace(/^(.{2}).*(@.*)$/, '$1***$2') : s.slice(0, 4) + ' *** ' + s.slice(-3);

// ---------- Приложение ----------
const app = express();
app.set('trust proxy', 1); // хостинг стоит за прокси: настоящий IP посетителя
app.use(express.json({ limit: '25mb' }));
app.get('/healthz', (req, res) => res.json({ ok: true })); // хостинг проверяет, что сервер жив
app.use('/uploads', express.static(UPLOADS, { maxAge: '30d', immutable: true })); // имя файла случайное, содержимое не меняется
// Уменьшенное фото для карточек: делаем при первом показе и храним. Если не вышло — отдаём обычное
let sharp = null;
try { sharp = require('sharp'); if (sharp) { sharp.cache(false); sharp.concurrency(1); } } catch { /* без sharp сайт работает, просто фото тяжелее */ }
const thumbJobs = new Map();
app.use('/thumb', express.static(THUMBS, { maxAge: '30d', immutable: true }));
app.get('/thumb/:name', async (req, res) => {
  const m = /^([a-f0-9]{16}\.(?:jpg|png|webp))\.webp$/.exec(req.params.name);
  const src = m && path.join(UPLOADS, m[1]);
  if (!src || !fs.existsSync(src)) return res.status(404).json({ error: 'Не найдено' });
  const out = path.join(THUMBS, req.params.name);
  try {
    if (!sharp) throw new Error('нет sharp');
    if (!thumbJobs.has(out)) {
      thumbJobs.set(out, sharp(src).rotate().resize({ width: 480, height: 480, fit: 'inside', withoutEnlargement: true }).webp({ quality: 70 }).toFile(out + '.tmp')
        .then(() => fs.renameSync(out + '.tmp', out)).finally(() => thumbJobs.delete(out)));
    }
    await thumbJobs.get(out);
    res.sendFile(out, { maxAge: '30d', immutable: true });
  } catch { res.redirect('/uploads/' + m[1]); }
});
// Сөздүктү мобилдик колдонмо (жана анын веб-версиясы) башка даректен окуйт
app.use('/i18n', (req, res, next) => { res.set('Access-Control-Allow-Origin', '*'); next(); });
// К словарю добавляем названия техники, которые админ задал сам
app.get('/i18n/ky.json', (req, res) => {
  const data = JSON.parse(fs.readFileSync(KY_FILE, 'utf8'));
  for (const c of CATEGORIES) if (c.ky) { data.dict[c.name] = c.ky; data.dict[c.name.split(' (')[0]] = c.ky.split(' (')[0]; }
  res.set('Cache-Control', 'no-cache').json(data);
});
// ---------- Страницы для соцсетей и поиска ----------
// WhatsApp, Telegram и Google не видят адреса с решёткой, поэтому у объявления есть обычный адрес /listing/…
const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const siteUrl = (req) => escHtml(String(process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, ''));
// Версия сайта: открытая вкладка сверяет её с сервером и сама обновляется, когда вышла новая
const VERSION = crypto.createHash('sha1').update(['index.html', 'app.js', 'style.css', 'i18n/ky.json', 'i18n/i18n.js'].map((f) => fs.readFileSync(path.join(PUBLIC, f), 'utf8')).join('\n')).digest('hex').slice(0, 10);
app.get('/api/version', (req, res) => res.set('Cache-Control', 'no-store').json({ v: VERSION }));
const indexHtml = () => fs.readFileSync(path.join(PUBLIC, 'index.html'), 'utf8').replace('%VERSION%', VERSION);
const home = (req, res) => res.type('html').send(indexHtml().replaceAll('%SITE%', () => siteUrl(req)));
app.get('/', home);
app.get('/index.html', home);
function sharePage(req, res, { url, title, text, image, body, index }) {
  const site = siteUrl(req), t = escHtml(title), d = escHtml(String(text).replace(/\s+/g, ' ').trim().slice(0, 200));
  const img = /^\/(uploads|demo)\//.test(image || '') ? escHtml(image) : '/og.png';
  const tags = `<base href="/">
${index ? '' : '<meta name="robots" content="noindex">\n'}<link rel="canonical" href="${site}${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Specteh.KG">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${site}${url}">
<meta property="og:image" content="${site}${img}">
<meta name="twitter:card" content="summary_large_image">`;
  res.type('html').send(indexHtml().replace(/<!--SEO-->[\s\S]*<!--\/SEO-->/, () => tags)
    .replace(/<title>.*<\/title>/, () => `<title>${t} — Specteh.KG</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${d}">`)
    .replace('<main id="app"></main>', () => `<main id="app">${body}</main>`));
}
const shown = (x) => x && !x.adminHidden && !bannedIds().has(x.ownerId);
app.get('/listing/:id', (req, res) => {
  const l = db.listings.find((x) => x.id === req.params.id);
  if (!shown(l)) { res.status(404); return sharePage(req, res, { url: '/', title: 'Объявление не найдено', text: '', body: '' }); }
  const price = l.price ? l.price.toLocaleString('ru-RU') + ' сом' + (l.priceUnit ? ' / ' + l.priceUnit : '') : 'Цена договорная';
  const facts = `${l.deal === 'sale' ? 'Продажа' : 'Аренда'}, ${l.city}. ${price}`;
  sharePage(req, res, { url: '/listing/' + l.id, title: l.title, text: `${facts}. ${l.description}`, image: l.photos[0], index: l.active,
    body: `<h1>${escHtml(l.title)}</h1><p>${escHtml(facts)}</p><p class="desc">${escHtml(l.description)}</p>` });
});
// Анкеты водителей: превью для ссылки есть, но в поиск людей не отдаём
app.get('/driver/:id', (req, res) => {
  const d = db.drivers.find((x) => x.id === req.params.id);
  if (!shown(d) || !d.active) { res.status(404); return sharePage(req, res, { url: '/', title: 'Анкета не найдена', text: '', body: '' }); }
  sharePage(req, res, { url: '/driver/' + d.id, title: `${d.name} — водитель спецтехники`, text: `${d.city}. ${d.about || ''}`, image: d.photo, index: false, body: '' });
});
// Заявки клиентов: ссылка на них приходит в WhatsApp, в поиск не отдаём
app.get('/request/:id', (req, res) => {
  const r = db.requests.find((x) => x.id === req.params.id);
  if (!r || !isOpen(r) || bannedIds().has(r.ownerId)) { res.status(404); return sharePage(req, res, { url: '/', title: 'Заявка закрыта или не найдена', text: '', body: '' }); }
  const name = anyCat(r.category)?.name || 'Спецтехника';
  const facts = [r.city, r.date, r.budget ? 'Бюджет: ' + r.budget.toLocaleString('ru-RU') + ' сом' : ''].filter(Boolean).join(', ');
  sharePage(req, res, { url: '/request/' + r.id, title: 'Заявка: ' + name, text: `${facts}. ${r.description}`, image: r.photos?.[0], index: false, body: '' });
});
app.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nDisallow: /api/\nAllow: /\nSitemap: ${siteUrl(req)}/sitemap.xml\n`));
app.get('/sitemap.xml', (req, res) => {
  const site = siteUrl(req);
  const urls = ['/', '/terms.html', '/privacy.html', '/offer.html', '/refund.html', '/delete.html'].map((u) => `<url><loc>${site}${u}</loc></url>`)
    .concat(db.listings.filter((l) => l.active && shown(l)).map((l) => `<url><loc>${site}/listing/${l.id}</loc><lastmod>${new Date(l.updatedAt || l.createdAt).toISOString().slice(0, 10)}</lastmod></url>`));
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
});
app.use(express.static(PUBLIC));

function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const s = db.sessions[token];
  req.user = s ? db.users.find((u) => u.id === s.userId && !u.banned) || null : null;
  // Ключ посетителя для подсчёта уникальных просмотров/звонков
  const v = String(req.headers['x-visitor'] || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
  req.device = v ? 'v:' + v : ''; // звонил без входа, потом вошёл на том же устройстве
  req.visitor = req.user ? 'u:' + req.user.id : v ? 'v:' + v : 'ip:' + sha(req.ip).slice(0, 16);
  next();
}
const requireAuth = (req, res, next) => (req.user ? next() : res.status(401).json({ error: 'Войдите в аккаунт' }));
const requireAdmin = (req, res, next) => (isAdmin(req.user) ? next() : res.status(403).json({ error: 'Нет доступа' }));
const requireRole = (role) => (req, res, next) => (rolesOf(req.user).includes(role) ? next() : res.status(403).json({ error: 'Нет доступа' }));
// Журнал: кто из админов что сделал. Видит только владелец
function logAct(req, text, extra = {}) {
  (db.adminLog ||= []).unshift({ id: id(), at: now(), userId: req.user.id, name: req.user.name, text, ...extra });
  db.adminLog.length = Math.min(db.adminLog.length, 300);
}
// Мобильное приложение (и его веб-версия при разработке) обращается к API с другого адреса.
// Вход по токену в заголовке, без cookies, поэтому открытый CORS безопасен.
app.use('/api', (req, res, next) => {
  res.set({ 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Visitor, X-Lang', 'Access-Control-Allow-Methods': 'GET, POST, DELETE' });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use('/api', auth);

// ---------- Посещения и поиск: статистика площадки по дням ----------
// Лежит отдельно от базы: пишется часто, и потеря нескольких секунд не страшна. Людей не храним: только короткий отпечаток случайного ключа устройства
const STATS_FILE = path.join(DATA_DIR, 'stats.json');
let days = {}, statsTimer = null, seenKeys = new Set();
try { if (fs.existsSync(STATS_FILE)) days = JSON.parse(fs.readFileSync(STATS_FILE, 'utf8')) || {}; } catch (e) { console.error('[СТАТИСТИКА] файл не читается:', e.message); }
function writeStats() { statsTimer = null; try { fs.writeFileSync(STATS_FILE + '.tmp', JSON.stringify(days)); fs.renameSync(STATS_FILE + '.tmp', STATS_FILE); } catch (e) { console.error('[СТАТИСТИКА] не записана:', e.message); } }
const saveStats = () => { statsTimer ||= setTimeout(writeStats, 5000); };
const kgDay = (ts = now()) => new Date(ts + KG_TIME).toISOString().slice(0, 10);
const bump = (o, k) => { o[k] = (Object.hasOwn(o, k) ? o[k] : 0) + 1; };
const visitCount = (d, app) => (d?.n ? d.n[app ? 1 : 0] : Object.values(d?.v || {}).filter((x) => (x[0] === 'a') === app).length);
function today() {
  const k = kgDay();
  if (!days[k]) {
    // v — посетители: отпечаток → «w|источник» или «a|источник»; q — что искали; miss — не нашли; c — техника; t — города; e — звонки и просмотры
    days[k] = { v: {}, q: {}, miss: {}, c: {}, t: {}, e: {} }; seenKeys = new Set();
    // Старым дням хватает итога
    for (const d of Object.keys(days)) if (d < kgDay(now() - 62 * DAY) && days[d].v) days[d] = { n: [visitCount(days[d], false), visitCount(days[d], true)], e: days[d].e };
  }
  return days[k];
}
const SOURCES = [['whatsapp', /whatsapp|wa\.me/], ['instagram', /instagram/], ['facebook', /facebook|fban|fbav|fb\.me/], ['tiktok', /tiktok|musical_ly|bytedance/], ['telegram', /telegram|t\.me/], ['youtube', /youtu/], ['google', /google/], ['yandex', /yandex|ya\.ru/]];
function visitSource(b, ua, host) {
  const utm = String(b.utm || '').toLowerCase().slice(0, 60), ref = String(b.ref || '').toLowerCase().slice(0, 100);
  for (const s of [utm, ref, ua]) { const hit = s && SOURCES.find(([, re]) => re.test(s)); if (hit && (s !== ua || !/google|yandex/.test(hit[0]))) return hit[0]; }
  const own = utm.replace(/[^a-zа-яё0-9.-]/g, '').slice(0, 24) || ref.replace(/^www\./, '').replace(/[^a-z0-9.-]/g, '').slice(0, 40);
  return !own || own === host.replace(/^www\./, '') ? 'direct' : own;
}
app.post('/api/visit', (req, res) => {
  res.json({ ok: true });
  const ua = String(req.headers['user-agent'] || '').toLowerCase(), b = req.body || {};
  if (!req.device || /bot|crawl|spider|slurp|headless/.test(ua)) return;
  const { v } = today(), k = sha(req.device).slice(0, 10);
  if (isStaff(req.user)) { if (v[k]) { delete v[k]; saveStats(); } return; } // свои заходы не считаем
  if (v[k] || Object.keys(v).length >= 50000) return;
  v[k] = b.app ? 'a|app' : 'w|' + visitSource(b, ua, String(req.headers.host || '').split(':')[0]);
  saveStats();
});
// Один человек за день считается один раз на каждый запрос, вид техники и город
function noteSearch(req, found) {
  if (!req.device || isStaff(req.user)) return;
  const d = today(), once = (x) => { const k = req.device + '|' + x; if (seenKeys.has(k) || seenKeys.size > 200000) return false; seenKeys.add(k); return true; };
  const { category, city } = req.query, q = String(req.query.q || '').toLowerCase().replace(/[^\p{L}\p{N} .-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (q.length > 1 && (Object.hasOwn(d.q, q) || Object.keys(d.q).length < 2000) && once('q' + q)) { bump(d.q, q); if (!found) bump(d.miss, q); }
  if (typeof category === 'string' && anyCat(category) && once('c' + category)) bump(d.c, category);
  if (CITIES.includes(city) && once('t' + city)) bump(d.t, city);
  saveStats();
}

// Удалить фото с диска вместе с уменьшенной копией
const dropPhotos = (urls) => urls.forEach((x) => {
  if (!x || !x.startsWith('/uploads/')) return;
  fs.rmSync(path.join(UPLOADS, x.slice(9)), { force: true });
  fs.rmSync(path.join(THUMBS, x.slice(9) + '.webp'), { force: true });
});
function savePhoto(dataUrl) {
  const m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(dataUrl || '');
  if (!m) return null;
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 3 * 1024 * 1024) return null;
  const name = id() + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]);
  fs.writeFileSync(path.join(UPLOADS, name), buf);
  return '/uploads/' + name;
}
function track(l, type, req) {
  if (req.user && req.user.id === l.ownerId) return;
  if (!l.stats[type].includes(req.visitor)) {
    l.stats[type].push(req.visitor);
    bump(today().e, type); saveStats();
    if (CONTACT_TYPES.includes(type)) addContact(l.ownerId, req.visitor);
    save();
  }
}
// ---------- Место: адрес словами и точка на карте ----------
const inKg = (lat, lng) => lat > 39 && lat < 43.5 && lng > 69 && lng < 80.5;
function readPlace(p) {
  if (!p || typeof p !== 'object') return null;
  const address = String(p.address || '').trim().slice(0, 150);
  const lat = Number(p.lat), lng = Number(p.lng), point = p.lat != null && p.lng != null && inKg(lat, lng);
  return address || point ? { address, ...(point ? { lat: +lat.toFixed(6), lng: +lng.toFixed(6) } : {}) } : null;
}
// Посторонним точку показываем примерно (до ~100 м): по ней не должны находить чей-то дом
const placeView = (p, exact) => (!p ? null : p.lat == null || exact ? p : { address: p.address, lat: +p.lat.toFixed(3), lng: +p.lng.toFixed(3), approx: true });
function listingView(l, withStats) {
  const owner = db.users.find((u) => u.id === l.ownerId);
  const { stats, phone, ...rest } = l;
  return { ...rest, brand: brandOf(l), body: bodyOf(l), place: placeView(l.place, withStats), top: l.topUntil > now(), views: stats.view.length, ownerName: owner?.name || '', ownerPro: paidPro(owner), ownerRating: ratingOf(l.ownerId), ...(withStats ? { stats: statCounts(l), phone } : {}) };
}

// Контент виден, если автор не забанен и зритель его не заблокировал
const bannedIds = () => new Set(db.users.filter((u) => u.banned).map((u) => u.id));
function visibleFor(viewer) {
  const hide = bannedIds();
  (viewer?.blocked || []).forEach((x) => hide.add(x));
  return (ownerId) => !hide.has(ownerId);
}

// --- Справочники
app.get('/api/meta', (req, res) => res.json({ bodies: BODIES, boreCats: BORE_CATS, craneCats: CRANE_CATS, brands: BRANDS, brandsShort: BRANDS_SHORT, categories: CATEGORIES.filter((c) => !c.hidden), hiddenCategories: [...CATEGORIES.filter((c) => c.hidden), PART], parts: { groups: PART_GROUPS, conds: PART_CONDS, origins: PART_ORIGINS }, cities: CITIES, cityPoints: CITY_POINTS, plans: PLANS, promo: promoOn(), free: FREE_LIMITS, pro: PRO_LIMITS, requestPhotos: REQUEST_PHOTOS, licenses: LICENSES, schedules: SCHEDULES, salaryUnits: SALARY_UNITS, docTypes: DOC_TYPES, maxDocs: MAX_DOCS, vip: VIP, top: TOP, finik: finikFor(), pay: payOn(), ai: !!process.env.AI_API_KEY, sms: notify.smsReady() || !PROD }));

// Адрес по точке: OpenStreetMap, бесплатно, но не чаще раза в секунду на весь сайт. Ответы помним
const GEO_URL = process.env.GEO_URL || 'https://nominatim.openstreetmap.org/reverse';
const geoCache = new Map();
let geoNext = 0;
function nearestCity(lat, lng) {
  const km = ([a, b]) => Math.hypot((a - lat) * 111, (b - lng) * 111 * Math.cos(lat * Math.PI / 180));
  const [name, p] = Object.entries(CITY_POINTS).sort((x, y) => km(x[1]) - km(y[1]))[0];
  return km(p) <= 40 ? name : null;
}
async function addressOf(lat, lng, lang) {
  const key = [lat.toFixed(4), lng.toFixed(4), lang].join();
  if (geoCache.has(key)) return geoCache.get(key);
  const wait = Math.max(0, geoNext - now());
  if (wait > 4000) return ''; // очередь длинная — человек напишет адрес сам
  geoNext = now() + wait + 1100;
  if (wait) await new Promise((ok) => setTimeout(ok, wait));
  const r = await fetch(`${GEO_URL}?format=jsonv2&zoom=18&lat=${lat.toFixed(5)}&lon=${lng.toFixed(5)}&accept-language=${lang === 'ky' ? 'ky,ru' : 'ru'}`,
    { headers: { 'User-Agent': process.env.GEO_USER_AGENT || 'marketplace-geocoder/1.0' }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('геокодер ответил ' + r.status);
  const a = (await r.json()).address || {};
  const town = a.city || a.town || a.village || a.hamlet || a.municipality || a.county || '';
  const area = a.neighbourhood || a.residential || a.suburb || a.quarter || a.city_district || '';
  const street = a.road || ''; // номер дома не подставляем: адрес видят все, человек допишет его сам
  const text = [...new Set([town.replace(/^город /, ''), area, street].filter(Boolean))].join(', ').slice(0, 150);
  if (geoCache.size > 3000) geoCache.clear();
  geoCache.set(key, text);
  return text;
}
app.get('/api/geo', async (req, res) => {
  const lat = Number(req.query.lat), lng = Number(req.query.lng);
  if (!req.query.lat || !req.query.lng || !inKg(lat, lng)) return res.status(400).json({ error: 'Место за пределами Кыргызстана. Напишите адрес' });
  const key = 'geo:' + (req.user?.id || req.ip); // заявку заполняют и до входа
  let address = '';
  if (!waitMs(key, 60)) { hit(key, 60 * 60e3); try { address = await addressOf(lat, lng, req.headers['x-lang'] === 'ky' ? 'ky' : 'ru'); } catch (e) { console.error('[АДРЕС]', e.message); } }
  res.json({ address, city: nearestCity(lat, lng) });
});

// --- Авторизация
function newSession(u) {
  const token = crypto.randomBytes(24).toString('hex');
  db.sessions[token] = { userId: u.id, createdAt: now() };
  save();
  return token;
}
// Вход по SMS: номер → код → готово. Аккаунт создаётся сам, отдельной регистрации нет
const codes = new Map(); // телефон → { code, exp, tries, sentAt }; живут 10 минут, поэтому только в памяти
const SMS_DAY_LIMIT = Number(process.env.SMS_DAY_LIMIT) || 500; // каждая SMS платная: предел на весь сайт за сутки
app.post('/api/auth/code', async (req, res) => {
  const phone = normPhone(req.body.phone);
  if (!notify.smsReady() && PROD) return res.status(400).json({ error: 'Вход по SMS пока не подключён. Войдите по паролю' });
  if (!/^\+996[2-9]\d{8}$/.test(phone)) return res.status(400).json({ error: 'Укажите номер Кыргызстана: 9 цифр после +996' });
  const u = db.users.find((x) => x.phone === phone);
  // Деньги и документы: для админа одной SMS мало
  if (PROD && (isAdmin(u) || ADMIN_PHONES.includes(phone))) return res.status(400).json({ error: 'Администратор входит по паролю', password: true });
  if (u?.banned) return res.status(403).json({ error: 'Аккаунт заблокирован за нарушение правил площадки' });
  const prev = codes.get(phone);
  if (prev && now() - prev.sentAt < 60e3) return res.status(429).json({ error: 'Код уже отправлен. Повторить можно через минуту' });
  const keys = [['sms:' + phone, 5, 60 * 60e3], ['smsd:' + phone, 10, DAY], ['smsip:' + req.ip, 20, 60 * 60e3], ['sms:all', SMS_DAY_LIMIT, DAY]];
  const wait = Math.max(...keys.map(([k, max]) => waitMs(k, max)));
  if (wait) return tooMany(res, wait);
  keys.forEach(([k, , ms]) => hit(k, ms));
  if (codes.size > 2000) for (const [p, c] of codes) if (c.exp < now()) codes.delete(p);
  const code = String(crypto.randomInt(1000, 10000));
  codes.set(phone, { code, exp: now() + 10 * 60e3, tries: 0, sentAt: now() });
  const r = await notify.sendSms(phone, (req.headers['x-lang'] === 'ky' ? 'Specteh.KG тастыктоо коду: ' : 'Код подтверждения Specteh.KG: ') + code);
  if (!r.ok) {
    console.error(`[SMS не отправлено] ${r.error}`);
    if (PROD) { codes.delete(phone); return res.status(500).json({ error: 'Не удалось отправить SMS. Попробуйте позже' }); }
  }
  res.json({ to: phone, devCode: r.ok ? undefined : code });
});
app.post('/api/auth/code-login', (req, res) => {
  const phone = normPhone(req.body.phone), c = codes.get(phone);
  if (!c || c.exp < now()) return res.status(400).json({ error: 'Код устарел. Запросите новый' });
  if (c.tries >= 3) return res.status(400).json({ error: 'Слишком много попыток. Запросите новый код' });
  if (String(req.body.code || '').trim() !== c.code) { c.tries++; return res.status(400).json({ error: c.tries < 3 ? `Неверный код (осталось попыток: ${3 - c.tries})` : 'Слишком много попыток. Запросите новый код' }); }
  codes.delete(phone);
  let u = db.users.find((x) => x.phone === phone);
  const isNew = !u;
  if (u?.banned) return res.status(403).json({ error: 'Аккаунт заблокирован за нарушение правил площадки' });
  if (isNew) db.users.push((u = { id: id(), name: 'Клиент', phone, email: '', password: '', createdAt: now(), proUntil: 0, blocked: [], agreedAt: now() }));
  // Раньше номер при регистрации не проверяли. Владелец номера подтвердил его впервые — чужие входы, пароль и почту сбрасываем
  if (!u.phoneVerified && !isNew && !isAdmin(u)) {
    u.password = ''; u.email = ''; delete db.resets[u.id];
    for (const [t, s] of Object.entries(db.sessions)) if (s.userId === u.id) delete db.sessions[t];
  }
  u.phoneVerified = true;
  res.json({ token: newSession(u), user: publicUser(u), isNew });
});
// Старая регистрация с паролем и почтой: только пока SMS не подключены
app.post('/api/auth/register', (req, res) => {
  if (notify.smsReady()) return res.status(400).json({ error: 'Вход теперь по номеру и коду из SMS' });
  const name = String(req.body.name || '').trim().slice(0, 60);
  const phone = normPhone(req.body.phone);
  const email = normEmail(req.body.email);
  const password = String(req.body.password || '');
  if (!name) return res.status(400).json({ error: 'Укажите имя' });
  if (phone.length < 12) return res.status(400).json({ error: 'Укажите телефон в формате +996 XXX XXX XXX' });
  if (!email || !validEmail(email)) return res.status(400).json({ error: 'Укажите email — на него придёт код, если забудете пароль' });
  const pe = passwordError(password); if (pe) return res.status(400).json({ error: pe });
  if (req.body.password2 !== undefined && req.body.password2 !== password) return res.status(400).json({ error: 'Пароли не совпадают' });
  if (req.body.agree !== true) return res.status(400).json({ error: 'Примите правила площадки и политику конфиденциальности' });
  if (PROD && ADMIN_PHONES.includes(phone)) return res.status(400).json({ error: 'Этот номер уже зарегистрирован' });
  if (db.users.some((u) => u.phone === phone)) return res.status(400).json({ error: 'Этот номер уже зарегистрирован' });
  if (email && db.users.some((u) => u.email === email)) return res.status(400).json({ error: 'Этот email уже используется' });
  const wait = waitMs('reg:' + req.ip, 20); if (wait) return tooMany(res, wait);
  hit('reg:' + req.ip, 60 * 60e3);
  const u = { id: id(), name, phone, email, password: hashPassword(password), createdAt: now(), proUntil: 0, blocked: [], agreedAt: now() };
  db.users.push(u);
  res.json({ token: newSession(u), user: publicUser(u) });
});
// Окно входа: по номеру решаем, что показать дальше — код из SMS, пароль или создание профиля
app.post('/api/auth/check', (req, res) => {
  const phone = normPhone(req.body.phone);
  if (phone.length < 12) return res.status(400).json({ error: 'Введите номер полностью: 9 цифр' });
  const key = 'chk:' + req.ip, wait = waitMs(key, 100); if (wait) return tooMany(res, wait);
  hit(key, 15 * 60e3);
  const u = db.users.find((x) => x.phone === phone);
  const sms = notify.smsReady() || !PROD;
  if (sms) return res.json({ next: PROD && (isAdmin(u) || ADMIN_PHONES.includes(phone)) ? 'password' : 'code' });
  res.json({ next: u ? 'password' : 'register' });
});
app.post('/api/auth/login', (req, res) => {
  const login = String(req.body.phone || '').trim();
  const u = login.includes('@') ? db.users.find((x) => x.email === normEmail(login)) : db.users.find((x) => x.phone === normPhone(login));
  // 5 ошибок с одного адреса на аккаунт, 30 ошибок на аккаунт со всех адресов, 100 ошибок с одного адреса — пауза до 15 минут
  const who = u ? u.id : 'нет:' + login.slice(0, 60), keys = [['in:' + who + ':' + req.ip, 5], ['in:' + who, 30], ['ip:' + req.ip, 100]];
  const wait = Math.max(...keys.map(([k, max]) => waitMs(k, max)));
  if (wait) return tooMany(res, wait);
  if (!u || !checkPassword(String(req.body.password || ''), u.password)) {
    keys.forEach(([k]) => hit(k, 15 * 60e3));
    return res.status(400).json({ error: 'Неверный телефон или пароль' });
  }
  hits.delete(keys[0][0]);
  if (u.banned) return res.status(403).json({ error: 'Аккаунт заблокирован за нарушение правил площадки' });
  res.json({ token: newSession(u), user: publicUser(u) });
});
app.post('/api/auth/logout', (req, res) => {
  delete db.sessions[(req.headers.authorization || '').replace('Bearer ', '')];
  save();
  res.json({ ok: true });
});

// --- Восстановление пароля: код на email аккаунта (вход — телефон или email)
function findByLogin(login) {
  login = String(login || '').trim();
  return login.includes('@') ? db.users.find((x) => x.email && x.email === normEmail(login)) : db.users.find((x) => x.phone === normPhone(login));
}
app.post('/api/auth/forgot', async (req, res) => {
  const login = String(req.body.login || '').trim();
  const u = findByLogin(login);
  if (!u) return res.status(404).json({ error: login.includes('@') ? 'Пользователь с таким email не найден' : 'Пользователь с таким номером не найден' });
  if (!u.email) return res.status(400).json({ error: 'К этому аккаунту не привязан email. Напишите в поддержку' });
  const prev = db.resets[u.id];
  if (prev && now() - prev.sentAt < 60e3) return res.status(429).json({ error: 'Код уже отправлен. Повторить можно через минуту' });
  // Не больше 5 кодов в час на аккаунт: иначе код можно подбирать, запрашивая новые
  const wait = waitMs('code:' + u.id, 5); if (wait) return tooMany(res, wait);
  hit('code:' + u.id, 60 * 60e3);
  const code = String(crypto.randomInt(100000, 1000000));
  db.resets[u.id] = { hash: sha(code), exp: now() + 15 * 60e3, tries: 0, sentAt: now() };
  save();
  const ky = req.headers['x-lang'] === 'ky';
  const text = ky ? `Specteh.KG: сырсөздү калыбына келтирүү коду ${code}. Аны эч кимге айтпаңыз.` : `Specteh.KG: код для восстановления пароля ${code}. Никому не сообщайте его.`;
  const r = await notify.sendEmail(u.email, ky ? 'Сырсөздү калыбына келтирүү — Specteh.KG' : 'Восстановление пароля — Specteh.KG', text);
  if (!r.ok) {
    console.error(`[EMAIL не отправлено] ${r.error}`);
    if (!PROD) console.log(`[КОД ВОССТАНОВЛЕНИЯ] ${u.email}: ${code}`);
    if (PROD) { delete db.resets[u.id]; save(); return res.status(500).json({ error: 'Не удалось отправить письмо. Попробуйте позже' }); }
  }
  res.json({ channel: 'email', to: mask(u.email), devCode: r.ok ? undefined : code });
});
app.post('/api/auth/reset', (req, res) => {
  const u = findByLogin(req.body.login);
  const r = u && db.resets[u.id];
  if (!r || r.exp < now()) return res.status(400).json({ error: 'Код устарел. Запросите новый' });
  if (r.tries >= 5) return res.status(400).json({ error: 'Слишком много попыток. Запросите новый код' });
  if (sha(String(req.body.code || '').trim()) !== r.hash) { r.tries++; save(); return res.status(400).json({ error: `Неверный код (осталось попыток: ${5 - r.tries})` }); }
  const pw = String(req.body.password || '');
  const pe = passwordError(pw); if (pe) return res.status(400).json({ error: pe });
  u.password = hashPassword(pw);
  delete db.resets[u.id];
  for (const k of hits.keys()) if (k.startsWith('in:' + u.id)) hits.delete(k);
  for (const [t, s] of Object.entries(db.sessions)) if (s.userId === u.id) delete db.sessions[t];
  res.json({ token: newSession(u), user: publicUser(u) });
});

app.get('/api/me', requireAuth, (req, res) => {
  const u = req.user;
  const today = new Date().toDateString();
  const offersToday = db.requests.reduce((n, r) => n + r.offers.filter((o) => o.userId === u.id && new Date(o.createdAt).toDateString() === today).length, 0);
  const lastPayment = db.payments.filter((p) => p.userId === u.id && p.status !== 'awaiting').sort((a, b) => b.createdAt - a.createdAt)[0];
  res.json({
    user: publicUser(u), limits: limits(u),
    usage: { listings: db.listings.filter((l) => l.ownerId === u.id && l.active).length, offersToday },
    stats: userStats(u.id), rating: ratingOf(u.id),
    telegram: tgBot ? (u.tg ? 'on' : 'off') : '',
    favorites: u.favorites || [], payTest: finikTest(u),
    lastPayment: lastPayment && { id: lastPayment.id, status: lastPayment.status, reason: lastPayment.reason || '', amount: lastPayment.amount, refund: lastPayment.refund?.at > now() - 14 * DAY ? lastPayment.refund.amount : 0 },
  });
});
// --- Личные уведомления в Telegram: профиль → бот по одноразовой ссылке → «Запустить»
let tgBot = ''; // имя бота; пусто — бот не подключён, кнопки в профиле нет
const tgCodes = new Map(); // код из ссылки → { userId, ky, until }
const TG_HOOK = '/api/telegram/webhook', tgSecret = () => sha('webhook:' + process.env.TELEGRAM_BOT_TOKEN);
async function startBot(tries = 5) {
  if (!notify.botReady()) return;
  const me = await notify.telegram('getMe');
  const site = String(process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, '');
  const hook = me.ok ? await notify.telegram('setWebhook', { url: site + TG_HOOK, secret_token: tgSecret(), allowed_updates: ['message', 'my_chat_member'] }) : me;
  if (hook.ok) { tgBot = me.result.username; return console.log(`Telegram-бот: @${tgBot}`); }
  console.error('[Telegram]', hook.error);
  if (tries > 1) setTimeout(() => startBot(tries - 1), 60e3).unref?.();
}
// Пишем человеку на том языке, на котором он подключал бота. Заблокировал бота — отключаем
async function tell(userId, ru, ky, link) {
  const u = db.users.find((x) => x.id === userId);
  if (!tgBot || !u?.tg || u.banned) return;
  const r = await notify.sendTelegram((u.tgKy ? ky : ru) + '\n\n' + link, u.tg);
  if (r.ok) return;
  if (r.code === 403) { u.tg = ''; save(); } else console.error('[Telegram]', r.error);
}
app.post('/api/me/telegram', requireAuth, (req, res) => {
  if (!tgBot) return res.status(503).json({ error: 'Telegram пока не подключён' });
  for (const [k, c] of tgCodes) if (c.until < now() || c.userId === req.user.id) tgCodes.delete(k);
  const code = crypto.randomBytes(16).toString('hex');
  tgCodes.set(code, { userId: req.user.id, ky: req.headers['x-lang'] === 'ky', until: now() + 15 * 60e3 });
  res.json({ url: `https://t.me/${tgBot}?start=${code}` });
});
app.delete('/api/me/telegram', requireAuth, (req, res) => { req.user.tg = ''; save(); res.json({ ok: true }); });
app.post(TG_HOOK, (req, res) => {
  if (!notify.botReady() || sha(req.headers['x-telegram-bot-api-secret-token']) !== sha(tgSecret())) return res.status(403).json({ error: 'Нет доступа' });
  res.json({ ok: true });
  const m = req.body.message, gone = req.body.my_chat_member;
  const off = (chat) => { const was = db.users.filter((u) => u.tg === chat); was.forEach((u) => (u.tg = '')); if (was.length) save(); return was[0]; };
  if (gone?.chat?.type === 'private' && gone.new_chat_member?.status === 'kicked') return off(gone.chat.id);
  if (m?.chat?.type !== 'private' || typeof m.text !== 'string') return;
  const chat = m.chat.id, [cmd, code] = m.text.trim().split(/\s+/), c = cmd === '/start' && tgCodes.get(code);
  const u = c && c.until > now() && db.users.find((x) => x.id === c.userId && !x.banned);
  let text = 'Билдирүүлөрдү күйгүзүү үчүн сайттагы профилиңизден «Telegram туташтыруу» баскычын басыңыз.\n\nЧтобы включить уведомления, нажмите «Подключить Telegram» в профиле на сайте.\n\n' + siteUrl(req) + '/#/profile';
  if (u) {
    tgCodes.delete(code); off(chat); u.tg = chat; u.tgKy = c.ky; save();
    text = c.ky ? '✅ Билдирүүлөр күйгүзүлдү. Буйрутмаңызга жооп келгенде же кардар сизди тандаганда ушул жерге жазабыз.\n\nӨчүрүү: /stop' : '✅ Уведомления включены. Напишем сюда, когда откликнутся на вашу заявку или клиент выберет вас.\n\nОтключить: /stop';
  } else if (cmd === '/stop') {
    const w = off(chat); text = w?.tgKy ? 'Билдирүүлөр өчүрүлдү.' : w ? 'Уведомления отключены.' : 'Билдирүүлөр өчүк.\nУведомления выключены.';
  }
  notify.sendTelegram(text, chat).then((x) => x.ok || console.error('[Telegram]', x.error));
});
app.post('/api/me', requireAuth, (req, res) => {
  const u = req.user;
  if (req.body.name !== undefined) { const n = String(req.body.name).trim().slice(0, 60); if (n) u.name = n; }
  if (req.body.email !== undefined) {
    const e = normEmail(req.body.email);
    if (!validEmail(e)) return res.status(400).json({ error: 'Укажите правильный email: он нужен для восстановления пароля' });
    if (e && db.users.some((x) => x.email === e && x.id !== u.id)) return res.status(400).json({ error: 'Этот email уже используется' });
    u.email = e;
  }
  save();
  res.json(publicUser(u));
});

// --- Публичный профиль, рейтинг и отзывы
// Отзыв — только от того, кто связывался: звонил, писал или встретился с человеком в отклике на заявку (в любую сторону)
function wasInTouch(req, target) {
  const me = req.user, keys = ['u:' + me.id, req.device].filter(Boolean);
  return keys.some((k) => target.contacts?.includes(k))
    || db.requests.some((r) => (r.ownerId === target.id && r.offers.some((o) => o.userId === me.id)) || (r.ownerId === me.id && r.offers.some((o) => o.userId === target.id)));
}
app.get('/api/users/:id', (req, res) => {
  const u = db.users.find((x) => x.id === req.params.id);
  if (!u) return res.status(404).json({ error: 'Пользователь не найден' });
  const vis = visibleFor(req.user);
  const reviews = db.reviews.filter((r) => r.targetId === u.id && vis(r.authorId)).sort((a, b) => b.createdAt - a.createdAt)
    .map((r) => ({ ...r, authorName: db.users.find((x) => x.id === r.authorId)?.name || 'Пользователь', mine: req.user?.id === r.authorId }));
  res.json({
    id: u.id, name: u.name, pro: paidPro(u), createdAt: u.createdAt,
    rating: ratingOf(u.id), stats: userStats(u.id), reviews,
    canReview: !!req.user && req.user.id !== u.id && (reviews.some((r) => r.mine) || wasInTouch(req, u)),
    listings: db.listings.filter((l) => l.ownerId === u.id && l.active && !l.adminHidden).map((l) => listingView(l)),
    blocked: !!req.user?.blocked.includes(u.id), banned: !!u.banned,
  });
});
app.post('/api/users/:id/reviews', requireAuth, (req, res) => {
  const target = db.users.find((x) => x.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'Пользователь не найден' });
  if (target.id === req.user.id) return res.status(400).json({ error: 'Нельзя оставить отзыв себе' });
  const rating = Math.round(Number(req.body.rating));
  if (!(rating >= 1 && rating <= 5)) return res.status(400).json({ error: 'Поставьте оценку от 1 до 5 звёзд' });
  const text = String(req.body.text || '').trim().slice(0, 1000);
  let r = db.reviews.find((x) => x.targetId === target.id && x.authorId === req.user.id);
  if (!r && !wasInTouch(req, target)) return res.status(403).json({ error: 'Отзыв может оставить только тот, кто звонил, писал или откликался на заявку' });
  if (r) Object.assign(r, { rating, text, createdAt: now() });
  else db.reviews.push((r = { id: id(), targetId: target.id, authorId: req.user.id, rating, text, createdAt: now() }));
  save();
  res.json({ ok: true, rating: ratingOf(target.id) });
});
app.delete('/api/reviews/:id', requireAuth, (req, res) => {
  const i = db.reviews.findIndex((r) => r.id === req.params.id && (r.authorId === req.user.id || isAdmin(req.user) || (rolesOf(req.user).includes('content') && r.targetId !== req.user.id)));
  if (i < 0) return res.status(404).json({ error: 'Не найдено' });
  if (db.reviews[i].authorId !== req.user.id) logAct(req, 'Удалил отзыв', { title: String(db.reviews[i].text || '').slice(0, 100) });
  db.reviews.splice(i, 1); save();
  res.json({ ok: true });
});

// --- Объявления
// ---------- Поиск: понимает окончания («экскаваторы»), кыргызские слова и опечатки («эксковатор») ----------
const searchWords = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/ү/g, 'у').replace(/ө/g, 'о').replace(/ң/g, 'н').split(/[^a-zа-я0-9]+/).filter(Boolean);
const STOP_WORDS = new Set(['в', 'на', 'с', 'и', 'для', 'из', 'по', 'от', 'до', 'за', 'керек', 'жана',
  'нужен', 'нужна', 'нужно', 'нужны', 'надо', 'ищу', 'найти', 'хочу', 'можно', 'сколько', 'стоит', 'цена', 'срочно', 'издейм', 'издеп', 'жатам', 'бар', 'барбы', 'канча', 'турат', 'баасы', 'мага', 'бизге', 'тез', 'учун']);
const RU_END = /(ами|ями|ого|ому|ыми|ими|ов|ев|ей|ам|ям|ах|ях|ом|ем|ой|ый|ий|ая|яя|ое|ее|ые|ие|ую|а|я|ы|и|у|ю|е|о|ь|й)$/;
const KY_END = /(лар|лер|лор|дар|дер|дор|тар|тер|тор)(ды|ди|ду|га|ге|го|ы|и|у)?$/;
// Кыргызские падежи: «кранды», «экскаваторго», «Бишкекте»
const KY_CASE = /(нын|нин|нун|дын|дин|дун|тын|тин|тун|дан|ден|дон|тан|тен|тон|ды|ди|ду|ты|ти|ту|ны|ни|ну|га|ге|го|ка|ке|ко|да|де|до|та|те|то)$/;
const cut = (w, re) => { const s = w.replace(re, ''); return s.length >= 4 ? s : w; };
// ---------- Марки: «Xowo», «ХОВО» и «Howo» — одно и то же ----------
// Порядок важен: первые BRANDS_SHORT видны в форме сразу, остальные по кнопке «Ещё марки»
const BRAND_NAMES = {
  'Howo': 'howo xowo hovo хово хаво sinotruk синотрак', 'Shacman': 'shacman shakman shaanxi шакман шахман шанкси', 'КамАЗ': 'камаз kamaz', 'FAW': 'faw фав фау', 'Dongfeng': 'dongfeng donfeng донгфенг донфенг дунфэн дунфен',
  'МАЗ': 'маз maz', 'ЗИЛ': 'зил zil зилок', 'ГАЗ-53': 'газ газ53 gaz gaz53 газон', 'КрАЗ': 'краз kraz', 'Урал': 'урал ural', 'БелАЗ': 'белаз belaz',
  'Sitrak': 'sitrak ситрак', 'Foton': 'foton фотон', 'JAC': 'jac джак', 'Beiben': 'beiben бейбен', 'Hongyan': 'hongyan хонян', 'Dayun': 'dayun даюн', 'XCMG': 'xcmg',
  'Isuzu': 'isuzu исузу', 'Hino': 'hino хино', 'Mitsubishi Fuso': 'mitsubishi fuso митсубиси мицубиси фусо', 'Hyundai': 'hyundai хундай хендай хендэ хюндай', 'Daewoo': 'daewoo дэу деу',
  'Mercedes-Benz': 'mercedes мерседес мерс', 'MAN': 'man ман', 'Volvo': 'volvo вольво', 'Scania': 'scania скания', 'DAF': 'daf даф', 'Iveco': 'iveco ивеко', 'Renault': 'renault рено', 'Ford': 'ford форд', 'Tatra': 'tatra татра', 'Газель': 'газель газелька', 'Volkswagen': 'volkswagen фольксваген',
  'Hitachi': 'hitachi хитачи', 'Komatsu': 'komatsu комацу коматсу', 'Caterpillar': 'caterpillar cat катерпиллар катерпиллер катерпилар кат', 'Doosan': 'doosan дусан доосан', 'Kobelco': 'kobelco кобелко', 'Sany': 'sany сани',
  'Liebherr': 'liebherr либхер', 'JCB': 'jcb джисиби', 'Case': 'case кейс', 'New Holland': 'holland холланд', 'SDLG': 'sdlg', 'LiuGong': 'liugong люгонг', 'Lonking': 'lonking лонкинг', 'Zoomlion': 'zoomlion зумлион', 'Sumitomo': 'sumitomo сумитомо', 'Kubota': 'kubota кубота', 'Yanmar': 'yanmar янмар', 'Takeuchi': 'takeuchi такеучи',
  'Terex': 'terex терекс', 'John Deere': 'deere дир', 'Bobcat': 'bobcat бобкэт бобкет', 'Manitou': 'manitou маниту', 'Lovol': 'lovol ловол', 'XGMA': 'xgma', 'Changlin': 'changlin чанглин',
  'Shantui': 'shantui шантуй', 'ЧТЗ': 'чтз т130 т170 б10', 'ДТ-75': 'дт75', 'ДЗ-98': 'дз98', 'ЭО': 'эо2621 эо3323',
  'Ивановец': 'ивановец ивановский', 'Клинцы': 'клинцы клинцовский', 'Челябинец': 'челябинец', 'Галичанин': 'галичанин', 'Угличмаш': 'угличмаш', 'Kato': 'kato като', 'Tadano': 'tadano тадано', 'Grove': 'grove гроув',
  'Palfinger': 'palfinger палфингер', 'Fassi': 'fassi фасси', 'Hiab': 'hiab хиаб', 'Unic': 'unic юник', 'Kanglim': 'kanglim канглим', 'Dongyang': 'dongyang донгянг', 'Soosan': 'soosan сусан', 'HKTC': 'hktc',
  'JLG': 'jlg', 'Genie': 'genie джини', 'Haulotte': 'haulotte', 'Dingli': 'dingli',
  'Bomag': 'bomag бомаг', 'Hamm': 'hamm хамм', 'Dynapac': 'dynapac динапак', 'Ammann': 'ammann амманн', 'Sakai': 'sakai сакай', 'Wacker Neuson': 'wacker вакер', 'Раскат': 'раскат', 'Vögele': 'vogele voegele фогель', 'Wirtgen': 'wirtgen виртген', 'АСФ': 'асф',
  'Putzmeister': 'putzmeister путцмейстер', 'Schwing': 'schwing швинг', 'CIFA': 'cifa чифа',
  'МТЗ (Беларус)': 'мтз mtz беларус belarus', 'ЮМЗ': 'юмз', 'Т-40': 'т40', 'Т-25': 'т25', 'Кировец': 'кировец к700 к701', 'Massey Ferguson': 'massey ferguson фергюсон', 'Claas': 'claas клаас', 'YTO': 'yto',
  'Furukawa': 'furukawa фурукава', 'Delta': 'delta дельта', 'MSB': 'msb', 'Impulse': 'impulse импульс', 'Atlas Copco': 'copco копко', 'Vermeer': 'vermeer вермеер', 'Ditch Witch': 'ditch', 'ЭТЦ': 'этц',
  'Cummins': 'cummins камминз каминс', 'Perkins': 'perkins перкинс', 'FG Wilson': 'wilson вилсон', 'SDMO': 'sdmo', 'Aksa': 'aksa акса', 'Weichai': 'weichai вейчай', 'Ricardo': 'ricardo рикардо', 'Honda': 'honda хонда',
  'Krone': 'krone кроне', 'Schmitz': 'schmitz шмитц', 'Kögel': 'kogel когель', 'CIMC': 'cimc', 'ЧМЗАП': 'чмзап', 'Bauer': 'bauer бауэр бауер', 'УРБ': 'урб', 'Kia': 'kia киа кия', 'Toyota': 'toyota тойота', 'Nissan': 'nissan ниссан нисан', 'Mazda': 'mazda мазда', 'Fiat': 'fiat фиат', 'УАЗ': 'уаз uaz', 'Changan': 'changan чанган', 'JMC': 'jmc',
  'Heli': 'heli хели', 'Hangcha': 'hangcha хангча', 'TCM': 'tcm', 'Балканкар': 'балканкар balkancar', 'Linde': 'linde линде', 'Still': 'still', 'Jungheinrich': 'jungheinrich юнгхайнрих', 'Hyster': 'hyster хистер', 'Yale': 'yale', 'Maximal': 'maximal максимал', 'Львовский': 'львовский',
  'Soilmec': 'soilmec соилмек', 'Casagrande': 'casagrande касагранде',
};
const BRAND_OTHER = 'Другая', BRANDS_SHORT = 8;
const TRUCKS = 'Howo|Shacman|КамАЗ|FAW|Dongfeng|МАЗ|ЗИЛ|ГАЗ-53|КрАЗ|Урал|БелАЗ|Sitrak|Foton|JAC|Beiben|Hongyan|Dayun|XCMG|Isuzu|Hino|Mitsubishi Fuso|Hyundai|Daewoo|Mercedes-Benz|MAN|Volvo|Scania|DAF|Iveco|Renault|Ford|Tatra';
const DIGGERS = 'Hitachi|Komatsu|Caterpillar|Hyundai|Doosan|Volvo|Kobelco|Sany|XCMG|JCB|Liebherr|LiuGong|Lonking|Zoomlion|SDLG|Shantui|Sumitomo|Case|New Holland|Terex|John Deere|Daewoo';
const CHASSIS = TRUCKS.replace('|БелАЗ', '');
// У каких видов техники спрашиваем марку: сначала те, что у нас встречаются чаще
const BRANDS = Object.fromEntries(Object.entries({
  dump: TRUCKS,
  excavator: DIGGERS,
  wheel_excavator: 'Hyundai|Doosan|Hitachi|Komatsu|Volvo|Caterpillar|JCB|Sany|' + DIGGERS + '|ЭО',
  mini_excavator: 'Komatsu|Kubota|Yanmar|Takeuchi|Hitachi|Bobcat|JCB|Caterpillar|Sany|XCMG|Hyundai|Doosan|Volvo|Kobelco|Zoomlion|LiuGong|Wacker Neuson|Case|Lonking',
  backhoe: 'JCB|Caterpillar|Case|МТЗ (Беларус)|New Holland|Terex|Komatsu|Volvo|XCMG|John Deere|Hyundai|ЮМЗ|ЭО',
  loader: 'SDLG|XCMG|LiuGong|Lonking|Shantui|Zoomlion|Lovol|Sany|XGMA|Changlin|Caterpillar|Komatsu|Volvo|Hyundai|Doosan|JCB|Hitachi|Liebherr|Case|Foton|Manitou',
  mini_loader: 'Bobcat|JCB|Caterpillar|Case|New Holland|John Deere|XCMG|SDLG|Sany|LiuGong|Lonking|Komatsu|Hyundai|Doosan|Manitou|Volvo',
  forklift: 'Toyota|Komatsu|Heli|Hangcha|TCM|Nissan|Mitsubishi Fuso|Hyundai|Doosan|Балканкар|Linde|Still|Jungheinrich|Hyster|Yale|Caterpillar|Maximal|Lonking|Львовский',
  crane: 'Ивановец|XCMG|Zoomlion|Sany|Клинцы|Челябинец|Галичанин|Угличмаш|Kato|Tadano|Grove|Liebherr|Terex|КамАЗ|МАЗ|КрАЗ|Урал|ЗИЛ|Howo|Dongfeng',
  bulldozer: 'Shantui|ЧТЗ|Komatsu|Caterpillar|ДТ-75|Liebherr|SDLG|XCMG|Zoomlion|LiuGong|John Deere|Case|New Holland',
  manipulator: 'Hyundai|Isuzu|Hino|КамАЗ|Daewoo|Howo|Dongfeng|МАЗ|Palfinger|Unic|Tadano|Kanglim|Dongyang|Soosan|Fassi|Hiab|HKTC|XCMG|Mitsubishi Fuso|MAN|Mercedes-Benz|Volvo|Foton|JAC|FAW|ЗИЛ|ГАЗ-53|Урал',
  porter: 'Hyundai|Kia|Газель|Isuzu|Mitsubishi Fuso|Toyota|Mercedes-Benz|Ford|JAC|Foton|Nissan|Mazda|Hino|Volkswagen|Fiat|Iveco|Dongfeng|FAW|Changan|JMC|УАЗ|Renault',
  grab_truck: 'DAF|MAN|Volvo|Scania|Mercedes-Benz|Howo|КамАЗ|' + CHASSIS + '|Palfinger|Fassi|Hiab',
  lift: 'ЗИЛ|ГАЗ-53|КамАЗ|Isuzu|Hyundai|Hino|Газель|JAC|JLG|Genie|Haulotte|Dingli|XCMG|Zoomlion|Foton|Dongfeng|Mitsubishi Fuso|Mercedes-Benz|МАЗ|Урал',
  grader: 'ДЗ-98|XCMG|SDLG|Shantui|LiuGong|Caterpillar|Komatsu|Volvo|ЧТЗ|Sany|John Deere|Case|New Holland|Terex',
  roller: 'XCMG|Bomag|Hamm|Dynapac|Shantui|SDLG|LiuGong|Sany|Zoomlion|Caterpillar|Volvo|Ammann|Sakai|JCB|Lonking|Case|Wirtgen|Wacker Neuson|Раскат',
  paver: 'Vögele|XCMG|Sany|Dynapac|Bomag|Volvo|Caterpillar|Ammann|АСФ|Zoomlion|Sumitomo|SDLG',
  milling: 'Wirtgen|Bomag|XCMG|Caterpillar|Sany|Dynapac|Volvo|Zoomlion',
  mixer: CHASSIS + '|Sany|Zoomlion',
  concrete_pump: 'Putzmeister|Schwing|Sany|Zoomlion|XCMG|CIFA|Howo|КамАЗ|Hyundai|Isuzu|Mercedes-Benz|MAN|Volvo|Daewoo|Foton|Shacman',
  cement: CHASSIS, truck: CHASSIS.replace('ГАЗ-53|', 'ГАЗ-53|Газель|') + '|Volkswagen', container: CHASSIS,
  lowboy: CHASSIS + '|Krone|Schmitz|Kögel|CIMC|ЧМЗАП',
  tow: 'Isuzu|Hyundai|Mercedes-Benz|Hino|Газель|JAC|Mitsubishi Fuso|МАЗ|' + CHASSIS + '|Volkswagen',
  tank: 'ГАЗ-53|ЗИЛ|КамАЗ|МАЗ|' + CHASSIS, garbage: 'КамАЗ|МАЗ|ЗИЛ|ГАЗ-53|' + CHASSIS,
  tractor: 'МТЗ (Беларус)|ЮМЗ|Т-40|Т-25|ДТ-75|Кировец|John Deere|New Holland|Massey Ferguson|Case|Claas|YTO|Foton|Lovol|Dongfeng|Kubota|Yanmar',
  hammer: 'Furukawa|MSB|Soosan|Delta|Impulse|Atlas Copco|Komatsu|Caterpillar|Hitachi|Hyundai|JCB|МТЗ (Беларус)',
  drill: 'Isuzu|КамАЗ|ГАЗ-53|ЗИЛ|Hyundai|Hino|Урал|МТЗ (Беларус)|Bobcat|JCB|Kanglim|Dongyang|Soosan|Tadano|XCMG|Delta',
  drill_rig: 'XCMG|Sany|Bauer|Zoomlion|УРБ|Soilmec|Casagrande|LiuGong|Liebherr|Atlas Copco|КамАЗ|ЗИЛ|Урал|МАЗ|Hyundai',
  trencher: 'ЭТЦ|Vermeer|Ditch Witch|МТЗ (Беларус)|Bobcat|Case',
  generator: 'Cummins|Perkins|FG Wilson|SDMO|Aksa|Caterpillar|Weichai|Ricardo|Doosan|Volvo|Atlas Copco|Komatsu|Kubota|Yanmar|Honda|Hyundai',
}).map(([k, v]) => [k, [...new Set(v.split('|')), BRAND_OTHER]]));
// Запчасти бывают на любую марку: сначала частые
BRANDS.part = [...new Set(['Howo', 'Hyundai', 'Komatsu', 'Caterpillar', 'Hitachi', 'JCB', 'Shacman', 'КамАЗ', ...Object.values(BRANDS).flat().filter((x) => x !== BRAND_OTHER), BRAND_OTHER])];
// Латинские буквы, похожие на русские, считаем русскими: «Ховo» пишут и так
const oneAlphabet = (w) => w.replace(/[aceopxy]/g, (c) => 'асеорху'['aceopxy'.indexOf(c)]);
const BRAND_WORDS = new Map(Object.entries(BRAND_NAMES).flatMap(([name, all]) => all.split(' ').map((w) => [oneAlphabet(w), name])));
function brandOfWord(word) {
  const w = oneAlphabet(word);
  for (const x of [w, cut(w, RU_END), cut(w, KY_CASE)]) if (BRAND_WORDS.has(x)) return BRAND_WORDS.get(x);
  for (const [x, name] of BRAND_WORDS) if (x.length >= 5 && w.startsWith(x)) return name;
  return '';
}
// «Т-40», «ДТ 75», «ДЗ-98» пишут через дефис или пробел: склеиваем с номером
const gluedModels = (s) => String(s || '').replace(/ö/gi, 'o').replace(/(^|(?<!\d\s*)[^a-zа-яё0-9])(т|дт|дз|к|б|эо)[\s-]+(\d{2,4})(?!\d)/gi, (m, a, x, n) => (brandOfWord((x + n).toLowerCase()) ? a + x + n : m));
const brandsIn = (text) => [...new Set(searchWords(gluedModels(text)).map(brandOfWord).filter(Boolean))];
// По модели марку ставим объявлению, а в поиске «спринтер» — это не любой Mercedes
const MODEL_BRANDS = [[/бонго|bongo/i, 'Kia'], [/спринтер|sprinter/i, 'Mercedes-Benz'], [/транзит|transit/i, 'Ford'], [/кантер|canter/i, 'Mitsubishi Fuso'], [/эльф|\belf\b/i, 'Isuzu'], [/дукато|ducato/i, 'Fiat']];
const modelBrand = (l) => (l.category === 'porter' && MODEL_BRANDS.find(([re]) => re.test(l.title))?.[1]) || '';
// Кузов малого грузовика
const BODIES = { porter: ['Открытый борт', 'Тент', 'Будка', 'Рефрижератор'], tank: ['Ассенизатор', 'Водовоз', 'Бензовоз'] }; // у цистерн это вид машины
const TANK_WORDS = [['Бензовоз', /бензовоз|топливозаправ|солярк|бензин/i], ['Водовоз', /водовоз|поливо|суу (таш|жетк)/i], ['Ассенизатор', /асс?[еаи]н[иеа]з|илосос|септик|туалет|откачк|ажаткан|даараткан/i]];
// Вид цистерны выбрал владелец, а если нет — узнаём по названию
const bodyOf = (l) => l.body || (l.category === 'tank' && TANK_WORDS.find(([, re]) => re.test(l.title))?.[0]) || '';
const readBody = (category, v) => (BODIES[category]?.includes(v) ? v : '');
// Марку выбрал владелец, а если нет — узнаём по названию
const brandOf = (l) => (BRANDS[l.category] ? l.brand || brandsIn(l.title).find((b) => BRANDS[l.category].includes(b)) || modelBrand(l) : '');
const readBrand = (category, v) => (BRANDS[category]?.includes(v) ? v : '');
// Число правок между словами (пропуск, лишняя, чужая или переставленная буква)
function typos(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
function similar(q, w) {
  const a = cut(q, RU_END), b = cut(w, RU_END);
  return a.length >= 5 && b.length >= 4 && a[0] === b[0] && Math.abs(a.length - b.length) <= 2 && typos(a, b) <= (a.length >= 8 ? 2 : 1);
}
// ---------- Подсказки при вводе: хватает первой буквы, прощаем опечатки, латиницу и забытую раскладку ----------
// Как ещё называют технику (к официальному и кыргызскому названию)
const ALIASES = {
  excavator: 'гусеница hitachi komatsu', wheel_excavator: 'колесный пневмоколесный', mini_excavator: 'миниэкскаватор', backhoe: 'jcb джисиби', loader: 'фронтальный', mini_loader: 'минипогрузчик бобкэт bobcat', forklift: 'автопогрузчик вилопогрузчик вилы штабелер форклифт forklift кара электрокара', crane: 'кран', dump: 'камаз howo хово',
  bulldozer: 'shantui шантуй', manipulator: 'кран', lift: 'вышка люлька', paver: 'укладчик', milling: 'фреза', mixer: 'миксер бетономиксер бетономешалка бетоновоз', concrete_pump: 'насос', truck: 'бортовой камаз фура',
  lowboy: 'низкорамник тягач', tank: 'цистерна ассанизатор водовоз бензовоз топливозаправщик илосос молоковоз бочка', garbage: 'мусор', porter: 'porter бонго bongo спринтер sprinter кантер canter эльф газель транзит малотоннажник', tractor: 'мтз беларус', hammer: 'отбойник гидромолоток', drill: 'бур', drill_rig: 'бур буровая бурилка урб скважина', grab_truck: 'ломовоз клешня', trencher: 'траншея', generator: 'электростанция',
};
const LAYOUT = Object.fromEntries([..."qwertyuiop[]asdfghjkl;'zxcvbnm,."].map((c, i) => [c, 'йцукенгшщзхъфывапролджэячсмитьбю'[i]]));
const LATIN = { shch: 'щ', sh: 'ш', ch: 'ч', zh: 'ж', kh: 'х', ts: 'ц', yu: 'ю', ya: 'я', a: 'а', b: 'б', c: 'к', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'кс', y: 'й', z: 'з' };
const fromLatin = (s) => s.replace(/shch|sh|ch|zh|kh|ts|yu|ya|[a-z]/g, (x) => LATIN[x]);
// Люди ищут и по работе: «чуңкур казуу», «вывоз мусора». Первая техника подходит лучше
const TASKS = [
  ['яма котлован копать выкопать раскопка чункур казуу каздыруу казып казам', ['excavator', 'wheel_excavator', 'mini_excavator', 'backhoe']],
  ['траншея канава водопровод арык кабель', ['trencher', 'backhoe', 'mini_excavator', 'wheel_excavator']],
  ['песок щебень гравий земля чернозем глина камень кум шагыл топурак таш', ['dump', 'loader']],
  ['мусор вывоз таштанды акыр', ['garbage', 'grab_truck', 'dump']], ['снег кар', ['mini_loader', 'loader', 'grader']],
  ['бетон раствор', ['mixer', 'concrete_pump']], ['фундамент пайдубал', ['excavator', 'mixer']],
  ['поднять плита плиты перекрытие балка которуу которгуч', ['crane', 'manipulator']], ['высота фасад вывеска бийик бийиктик', ['lift']],
  ['асфальт дорога жол', ['paver', 'roller', 'grader', 'milling']], ['планировка ровнять выровнять тегиздоо туздоо', ['bulldozer', 'grader', 'mini_loader']],
  ['утрамбовать уплотнить тыгыздоо', ['roller']], ['вода полив суу септик туалет канализация ажаткана даараткана откачка', ['tank']],
  ['солярка бензин топливо дизель куйуучу', ['tank']], ['склад поддон поддоны паллет паллеты кампа', ['forklift', 'mini_loader']], ['перевозка груз переезд доставка мебель вещи ташуу кочуу кочуруу эмерек', ['porter', 'truck', 'manipulator']],
  ['буксир эвакуация сломалась бузулду', ['tow']], ['свет электричество жарык', ['generator']],
  ['снос демонтаж ломать бузуу талкалоо', ['hammer', 'excavator']], ['столб забор свая мамы тосмо', ['drill', 'drill_rig']], ['скважина скважины бурение бурить пробурить кудук бургулоо', ['drill_rig', 'drill']],
  ['пахать огород айдоо талаа', ['tractor']], ['металлолом темир бревно жыгач', ['grab_truck', 'grapple', 'manipulator']],
];
// Как слышится: «эксковатор» = «экскаватор», «грэйдер» = «грейдер»
const sound = (w) => fromLatin(w).replace(/[ьъ]/g, '').replace(/э/g, 'е').replace(/о/g, 'а').replace(/[ый]/g, 'и').replace(/(.)\1+/g, '$1');
let CAT_WORDS = [];
const buildCatWords = () => { CAT_WORDS = CATEGORIES.filter((c) => c.id !== 'other' && !c.hidden).map((c) => {
  // После переименования ищем и по прежнему названию
  const old = BASE_CATEGORIES.find((x) => x.id === c.id && x.name !== c.name);
  const name = searchWords(c.name), ky = searchWords(kyName(c) + ' ' + (ALIASES[c.id] || '') + (old ? ` ${old.name} ${KY_DICT[old.name] || ''}` : '')).filter((w) => !name.includes(w));
  const tasks = TASKS.flatMap(([w, ids]) => (ids.includes(c.id) ? searchWords(w).map((x) => ({ w: x, s: sound(x), rank: 4 + ids.indexOf(c.id) / 10, task: true })) : []));
  return { id: c.id, words: [...tasks, ...name.map((w, i) => ({ w, s: sound(w), rank: i && !(w === 'экскаватор' && /^(wheel_)?excavator$/.test(c.id)) ? 1 : 0 })), ...ky.map((w) => ({ w, s: sound(w), rank: w === searchWords(kyName(c))[0] ? 1.5 : 2 }))] };
}); };
buildCatWords();
const root = (w) => w.replace(/[аяыиуюоейь]$/, ''); // «яму» = «яма»
// Чем меньше число, тем ближе слово: до 6 — начало слова, 10 и больше — догадка (опечатка или буквы внутри слова)
function closeness(q, x) {
  if (x.task) return q.length < 3 ? 99 : x.w === q || (root(q).length >= 2 && root(q) === root(x.w)) ? x.rank - 5 : x.w.startsWith(q) ? x.rank : sound(q).length >= 3 && x.s.startsWith(sound(q)) ? x.rank + 0.5 : q.length >= 5 && typos(sound(q), x.s) <= 1 ? 12 + x.rank : 99;
  if (x.w.startsWith(q)) return x.rank;
  const s = sound(q);
  if (s.length < 3) return 99;
  if (x.s.startsWith(s)) return 3 + x.rank;
  const max = s.length >= 7 ? 2 : 1;
  let best = 99;
  for (let n = s.length - 1; n <= s.length + 1; n++) if (n >= 2 && n <= x.s.length) best = Math.min(best, typos(s, x.s.slice(0, n)));
  // Первую гласную путают часто («икскаватор»), согласную — редко
  const typo = best <= max ? 10 * best + x.rank + (s[0] === x.s[0] || /[аеиуюя]{2}/.test(s[0] + x.s[0]) ? 0 : 5) : 99;
  return x.s.includes(s) ? Math.min(typo, 13 + x.rank) : typo;
}
function rankCats(words) {
  // Слово с окончанием («кранды», «мусора») сравниваем и без него
  const row = (w) => CAT_WORDS.map((c) => Math.min(...c.words.map((x) => closeness(w, x))));
  let rows = words.map((q) => {
    const own = row(q);
    if (Math.min(...own) < 8) return own;
    return [cut(q, KY_CASE), cut(q, KY_END), cut(q, RU_END)].filter((w) => w !== q).map(row).reduce((a, b) => a.map((n, i) => Math.min(n, b[i] + 0.2)), own);
  });
  // Город, «аренда» и прочие слова не о технике подсказкам не мешают
  rows = rows.filter((r) => Math.min(...r) < 99);
  if (!rows.length) return [];
  // Лучше, когда подходят все слова; если такой техники нет, хватит и одного
  const score = (cap) => CAT_WORDS.map((c, i) => ({ id: c.id, i, first: rows[0][i], n: rows.reduce((sum, r) => sum + Math.min(r[i], cap), 0) / rows.length })).filter((c) => c.n < 30).sort((a, b) => a.n - b.n || a.first - b.first || a.i - b.i);
  let all = score(99);
  if (!all.length) all = score(30);
  const sure = all.filter((c) => c.n < 8);
  return (sure.length ? sure : all).map((c) => c.id);
}
// «в Бишкеке», «Ошто», «Жалал-Абад» — это город, как бы его ни склоняли
const CITY_WORDS = CITIES.flatMap(searchWords);
const cityWord = (w) => { const q = w === 'жалал' ? 'джалал' : w; return CITY_WORDS.find((c) => q === c || (q.startsWith(c) && /^(а|е|у|ом|[дтгкл][аео]|[дт][аео]н|[днт][иыу]н|[дт]ог[иу]|[дт]е[гк]и)$/.test(q.slice(c.length)))); };
const DEAL_WORDS = /^(аренд|ижара|прока|продаж|прода|купить|куплю|сатуу|сатып|сатыл|алам|услуг|кызмат|техник)/;
function suggestCats(text) {
  const raw = String(text || '').toLowerCase().trim().slice(0, 60), every = searchWords(raw).filter((w) => !STOP_WORDS.has(w) || w.length === 1);
  const words = every.length > 1 ? every.filter((w) => !cityWord(w) && !DEAL_WORDS.test(w)) : every;
  if (words.length) { const found = rankCats(words); if (found.length) return found; }
  if (raw && !/[а-я]/.test(raw)) {
    for (const s of [fromLatin(raw), raw.replace(/./g, (c) => LAYOUT[c] || c)]) { const w = searchWords(s), found = w.length ? rankCats(w) : []; if (found.length) return found; }
  }
  // Две-три буквы с ошибкой: показываем всё на первую букву
  return words.length === 1 && words[0].length <= 3 ? rankCats([words[0][0]]) : [];
}
app.get('/api/suggest', (req, res) => res.json(suggestCats(req.query.q).slice(0, 6)));

// Сначала ищем точно, и только если ничего нет — смягчаем: кыргызские окончания, начало слова, опечатки, вид техники
function searchListings(list, q) {
  // Номер детали: дефисы, пробелы и регистр не важны
  const no = partKey(q), byNo = no.length >= 4 && /\d/.test(no) ? list.filter((l) => l.partNo && partKey(l.partNo).includes(no)) : [];
  if (byNo.length) return byNo;
  let words = searchWords(gluedModels(q));
  const main = words.filter((w) => !STOP_WORDS.has(w));
  if (main.length) words = main;
  // «@Howo» — марка, в объявлении она может быть написана иначе
  words = words.map((w) => { const b = brandOfWord(w); return b ? '@' + b : cityWord(w) || w; });
  if (!words.length) return list;
  const docs = list.map((l) => {
    const c = anyCat(l.category) || { name: '' }, fit = l.fitCat && anyCat(l.fitCat);
    const text = [l.title, l.description, brandOf(l)].join(' ');
    return { l, w: [...new Set([...brandsIn(text), brandOf(l)].filter(Boolean).map((b) => '@' + b)), ...new Set(searchWords([brandOf(l), l.title, l.description, ...(c.id === 'tank' && bodyOf(l) ? ['автоцистерна цистерна'] : [c.name, kyName(c)]), bodyOf(l), KY_DICT[bodyOf(l)], ...(c === PART ? [l.partGroup, KY_DICT[l.partGroup], l.partNo, l.cond, l.origin, fit?.name, fit && kyName(fit)] : []), l.city, l.place?.address, l.tons ? `${l.tons} т тонн` : '', l.craneTons ? `${l.craneTons} т тонн` : '', l.deal === 'sale' ? 'продажа сатуу' : 'аренда ижара'].join(' ')))] };
  });
  const has = (q1, w) => w === q1 || w === cut(q1, RU_END);
  // Название техники написано верно — не подменяем похожим: «грейдер» и «грейфер» разные машины
  const known = new Set(CATEGORIES.flatMap((c) => searchWords(c.name + ' ' + kyName(c))).map((w) => cut(w, RU_END)));
  const exact = (q1) => known.has(cut(q1, RU_END));
  const hasKy = (q1, w) => has(q1, w) || (!exact(q1) && (w === cut(q1, KY_END) || w === cut(q1, KY_CASE)));
  const start = (q1, w) => hasKy(q1, w) || (!exact(q1) && q1.length >= 2 && w.startsWith(q1));
  const near = (q1, w) => start(q1, w) || (!exact(q1) && similar(q1, w));
  const cities = words.filter((w) => CITY_WORDS.includes(w)), rest = words.filter((w) => !cities.includes(w)).join(' ');
  const guess = rest.length >= 3 ? suggestCats(rest) : [];
  const some = (test) => (q1, d) => (q1[0] === '@' ? d.w.includes(q1) : d.w.some((w) => test(q1, w)));
  for (const test of [some(has), some(hasKy), some(start), some(near)]) {
    const found = docs.filter((d) => words.every((q1) => test(q1, d)));
    if (found.length) return found.map((d) => d.l);
  }
  // Искали марку, а её нет: другие марки не подсовываем
  // («бобкэт» и «МТЗ» говорят и про сам вид техники)
  if (words.some((w) => w[0] === '@' && !['@Bobcat', '@МТЗ (Беларус)'].includes(w))) return [];
  // В тексте такого нет: показываем технику, которая подходит для этой работы
  return docs.filter((d) => guess.includes(d.l.category) && cities.every((c) => d.w.includes(c))).map((d) => d.l);
}
// ---------- Помощь с объявлением: техника и описание по названию ----------
// Порядок важен: сначала точные названия, потом общие. Побеждает слово, которое стоит в названии раньше
const CAT_HINTS = [
  ['forklift', /(мини ?)?погрузчик\S* (с )?вил(ам|оч)|вилочн|вилопогруз|автопогруз|штабел[её]р|форклифт|forklift|айры\S* жук тиегич/],
  ['backhoe', /экскаватор\S* погрузчик|петуш|экскаватор жук тиегич/], ['mini_excavator', /мини ?экскаватор/], ['wheel_excavator', /(пневмо)?колесн\S* экскаватор(?! погрузчик)|экскаватор(?! погрузчик).* (пневмо)?колесн|экскаватор на колес|донголокту\S* экскаватор/], ['mini_loader', /мини ?погрузчик|мини жук тиегич|бобк[эе]т|bobcat/],
  ['porter', / (портер|porter|бонго|bongo|спринтер|sprinter|кантер|canter|газель|малотоннаж|чакан жук|малый грузовик|мини ?грузовик)(?!.*(манипулятор|вышк|эвакуатор|самосвал|цистерн|водовоз|бензовоз|асс?[еа]низатор))/],
  ['grab_truck', /самосвал\S* (с )?(грейфер|манипулятор|клешн|кран)|грейфер\S* (самосвал|грузовик)|ломовоз/], ['drill_rig', /буров|бурилк| урб ?\d| скважин|бургулоо/],
  ['manipulator', /(авто)?кран\S* манипулятор|манипулятор/], ['concrete_pump', /(авто)?бетононасос/], ['mixer', /(авто|бетоно)?миксер|бетоно(мешал|воз)/], ['cement', /цементовоз/],
  ['crane', /автокран| кран/], ['dump', /самосвал/], ['bulldozer', /бульдозер/], ['lift', /(авто)?вышк/], ['grader', /(авто)?грейдер/], ['roller', / каток| катка| катк/],
  ['paver', /асфальтоуклад/], ['milling', / фрез|дорожн\S* фрез/], ['lowboy', / трал| низкорам/], ['container', /контейнеровоз/], ['tow', /эвакуатор/],
  ['garbage', /мусоровоз/], ['tank', /(авто)?цистерн|водовоз|бензовоз|топливозаправ|илосос|молоковоз|асс?[еа]низатор/], ['hammer', /гидромолот/], ['grapple', /грейфер/],
  ['drill', /ямобур/], ['trencher', /траншеекопат/], ['generator', /генератор/], ['excavator', /экскаватор/], ['loader', /погрузчик|жук тиегич/], ['tractor', / трактор/], ['truck', /грузовик|бортов/],
];
// Если вид техники не назван, узнаём по модели. Только однозначные: КамАЗ и Howo бывают и самосвалами, и бортовыми
const MODEL_HINTS = [
  ['backhoe', / [34] ?[cс][xх] /], ['wheel_excavator', / ew ?\d{3}/], ['excavator', / komatsu pc ?\d| pc ?\d{2,3} | zx ?\d{2,3} | hitachi /], ['crane', / ltm ?\d| ивановец /], ['loader', / zl ?\d{2} | lw ?\d{3} /], ['tractor', / мтз | беларус/],
];
function guessCategory(title) {
  const words = searchWords(title), s = ' ' + words.join(' ') + ' ';
  const first = (hints) => hints.map(([c, re], i) => ({ c, i, at: s.search(re) })).filter((x) => x.at >= 0).sort((a, b) => (a.at + (s[a.at] === ' ')) - (b.at + (s[b.at] === ' ')) || a.i - b.i)[0]?.c;
  // Виды, добавленные админом, точнее общих: «виброплита», «мини самосвал»
  const own = CATEGORIES.find((c) => c.custom && !c.hidden && [c.name, c.ky].some((n) => { const w = searchWords(n); return w.length && w.every((x) => words.some((y) => cut(y, RU_END) === cut(x, RU_END))); }));
  if (own) return own.id;
  const found = first(CAT_HINTS) || first(MODEL_HINTS);
  if (found) return catOpen(found) ? found : null;
  // Опечатки: «эксковатор»
  const one = CATEGORIES.filter((c) => c.id !== 'other' && !c.hidden && searchWords(c.name).length === 1);
  for (const w of words) { const c = one.find((x) => similar(w, searchWords(x.name)[0])); if (c) return c.id; if (similar(w, 'экскаватор') && catOpen('excavator')) return 'excavator'; }
  return null;
}
const KY_PER = { 'час': 'саатына', 'смена': 'сменасына', 'день': 'күнүнө', 'рейс': 'рейсине', 'м³': '1 м³ үчүн', 'метр': 'метрине', 'тонна': 'тоннасына' };
// Описание без ИИ: только то, что человек уже указал
function plainDescription({ title, deal, city, price, unit, tons, crane, craneTons, bore, body, ky }) {
  const d = boreSize(bore || {}), m = bore?.boreDepth ? String(bore.boreDepth).replace('.', ',') : '';
  const t = tons ? String(tons).replace('.', ',') : '', k = craneTons ? String(craneTons).replace('.', ',') : '';
  const sum = price ? price.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' сом' : '';
  return ky
    ? `${title}. ${deal === 'sale' ? 'Сатылат' : 'Ижарага берилет'}, ${city} шаары.${body ? ` ${BODIES.tank.includes(body) ? 'Түрү' : 'Кузову'}: ${(KY_DICT[body] || body).toLowerCase()}.` : ''}${k ? ` Краны ${k} т көтөрөт.` : ''}${t ? (crane ? ` Борту ${t} т көтөрөт.` : ` Тоннажы: ${t} т.`) : ''}${d ? ` Бургунун диаметри: ${d} мм.` : ''}${m ? ` Бургулоо тереңдиги: ${m} м чейин.` : ''}${sum ? ` Баасы: ${deal === 'sale' ? '' : KY_PER[unit] + ' '}${sum}.` : ' Баасы келишим боюнча.'} Толук маалыматты телефон аркылуу тактаңыз.`
    : `${title}. ${deal === 'sale' ? 'Продаётся' : 'Сдаётся в аренду'}, г. ${city}.${body ? ` ${BODIES.tank.includes(body) ? 'Вид' : 'Кузов'}: ${body.toLowerCase()}.` : ''}${k ? ` Кран поднимает ${k} т.` : ''}${t ? (crane ? ` Борт ${t} т.` : ` Тоннаж: ${t} т.`) : ''}${d ? ` Диаметр бура: ${d} мм.` : ''}${m ? ` Глубина бурения: до ${m} м.` : ''}${sum ? ` Цена: ${sum}${deal === 'sale' ? '' : ' за ' + (unit === 'смена' ? 'смену' : unit === 'тонна' ? 'тонну' : unit)}.` : ' Цена договорная.'} Подробности уточняйте по телефону.`;
}
app.get('/api/guess-category', (req, res) => res.json({ category: guessCategory(String(req.query.title || '').slice(0, 100)) }));
// Фото для ИИ: уменьшаем, вместе с этим пропадают скрытые данные снимка (место съёмки, телефон)
async function photoForAi(p) {
  if (!sharp || typeof p !== 'string') return null;
  const own = /^\/uploads\/([a-f0-9]{16}\.(?:jpg|png|webp))$/.exec(p), data = /^data:image\/(?:jpeg|png|webp);base64,(.+)$/.exec(p);
  const src = own ? path.join(UPLOADS, own[1]) : data ? Buffer.from(data[1], 'base64') : null;
  if (!src) return null;
  try { return 'data:image/jpeg;base64,' + (await sharp(src).rotate().resize({ width: 768, height: 768, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 75 }).toBuffer()).toString('base64'); } catch { return null; }
}
app.post('/api/describe', requireAuth, async (req, res) => {
  const b = req.body, u = req.user;
  let title = String(b.title || '').trim().slice(0, 100).replace(/[.\s]+$/, '');
  if (!title && !b.photo) return res.status(400).json({ error: 'Сначала укажите название' });
  const category = CATEGORIES.some((c) => c.id === b.category) ? b.category : guessCategory(title);
  const f = { title, deal: b.deal === 'sale' ? 'sale' : 'rent', city: CITIES.includes(b.city) ? b.city : CITIES[0], price: Math.max(0, Math.round(Number(b.price)) || 0),
    unit: PRICE_UNITS.includes(b.priceUnit) ? b.priceUnit : 'час', tons: readTons(b.tons) || 0, crane: CRANE_CATS.includes(category), craneTons: CRANE_CATS.includes(category) ? readTons(b.craneTons) || 0 : 0, bore: readBore({ ...b, category: b.category || 'drill' }), body: Object.values(BODIES).flat().includes(b.body) ? b.body : '', ky: req.headers['x-lang'] === 'ky' };
  const notes = String(b.notes || '').trim().slice(0, 1000);
  const key = 'ai:' + u.id;
  // Бесплатный ИИ — только для номеров Кыргызстана: в Европе правила Google требуют платный тариф
  if (ai.ready() && u.phone.startsWith('+996') && !waitMs(key, 10)) {
    const image = b.photo ? await photoForAi(b.photo) : null;
    if (title || image) {
      hit(key, 60 * 60e3);
      const noPhone = (s) => s.replace(/\+?\d[\d\s()-]{7,}\d/g, '').replace(/\S+@\S+/g, '');
      const facts = [title ? `Название: ${noPhone(title)}` : 'Название не указано, определи технику по фото', category && `Вид техники: ${CATEGORIES.find((c) => c.id === category).name}`, f.deal === 'sale' ? 'Продажа' : 'Аренда', `Город: ${f.city}`, f.body && `${BODIES.tank.includes(f.body) ? 'Вид' : 'Кузов'}: ${f.body}`, f.craneTons && `Грузоподъёмность крана: ${f.craneTons} т`, f.tons && `${f.crane ? 'Грузоподъёмность борта' : 'Тоннаж'}: ${f.tons} т`, f.bore && boreSize(f.bore) && `Диаметр бура: ${boreSize(f.bore)} мм`, f.bore?.boreDepth && `Глубина бурения: до ${f.bore.boreDepth} м`,
        f.price ? `Цена: ${f.price} сом${f.deal === 'sale' ? '' : ' за ' + f.unit}` : 'Цена договорная', notes && `Что добавил владелец: ${noPhone(notes)}`].filter(Boolean).join('\n');
      try {
        const r = await ai.describe({ facts, image, lang: f.ky ? 'ky' : 'ru', categories: CATEGORIES.filter((c) => !c.hidden) });
        if (!title && !r.title) return res.status(400).json({ error: 'На фото не видно техники. Напишите название' });
        if (r.description) return res.json({ title: title || r.title, category: category || r.category, description: r.description, ai: true });
      } catch (e) { console.error('[ИИ]', e.message); }
    }
  }
  if (!title) return res.status(503).json({ error: 'Не получилось распознать фото. Напишите название' });
  const plain = plainDescription(f);
  const rest = notes.replace(plain, '').trim();
  res.json({ title, category, description: rest ? plain + '\n' + rest : plain, ai: false });
});
// Сортировка по цене сравнивает сравнимое: аренда по единицам (час, смена, день…), продажа отдельно, «договорная» в конце
// Тоннаж пишет владелец, поле необязательное: «21», «1,5 т». null — написано не число
function readTons(v) {
  const s = String(v ?? '').toLowerCase().replace(/\s|тонн[аы]?|т\.?$/g, '').replace(',', '.');
  if (!s) return 0;
  const n = /^\d+(\.\d+)?$/.test(s) ? Math.round(s * 100) / 100 : 0;
  return n > 0 && n <= 2000 ? n : null;
}
// У манипулятора два тоннажа: сколько поднимает кран (craneTons) и сколько везёт борт (tons).
// craneTons нет — объявление старое или из старого приложения: чей это тоннаж, неизвестно
const CRANE_CATS = ['manipulator'];
function readCrane(b, tons, old = {}) {
  if (!CRANE_CATS.includes(b.category)) return undefined;
  if (b.craneTons === undefined) return old.craneTons;
  const n = readTons(b.craneTons);
  return n === 0 && old.craneTons === undefined && old.category === b.category && old.tons === tons ? undefined : n;
}
const TONS_ERROR = 'Тоннаж напишите числом, например 21 или 1,5';
// Бурение: диаметр бура от и до (мм) и глубина (м). Всё по желанию; у другой техники полей нет
const BORE_CATS = ['drill', 'drill_rig'];
const BORE = { boreFrom: 5000, boreTo: 5000, boreDepth: 3000 }; // наибольшие значения
const BORE_ERROR = 'Диаметр бура и глубину напишите числом: диаметр в миллиметрах, глубину в метрах';
// null — написано неверно. old — прежние значения, если старое приложение этих полей не прислало
function readBore(b, old = {}) {
  const r = {};
  for (const [k, max] of Object.entries(BORE)) {
    const n = b[k] === undefined ? old[k] || 0 : Number(String(b[k] ?? '').replace(',', '.').replace(/\s/g, '') || 0);
    if (!BORE_CATS.includes(b.category)) r[k] = 0;
    else if (!(n >= 0 && n <= max) || (k !== 'boreDepth' && n > 0 && n < 20)) return null;
    else r[k] = Math.round(n * 10) / 10;
  }
  if (r.boreFrom && r.boreTo && r.boreFrom > r.boreTo) [r.boreFrom, r.boreTo] = [r.boreTo, r.boreFrom];
  return r;
}
const boreSize = (l) => [...new Set([l.boreFrom, l.boreTo].filter(Boolean))].join('–').replaceAll('.', ',');
const PRICE_UNITS = ['час', 'смена', 'день', 'рейс', 'м³', 'метр', 'тонна'];
function byPrice(dir) {
  const group = (l) => (l.deal === 'sale' ? (dir > 0 ? 99 : -1) : (PRICE_UNITS.indexOf(l.priceUnit) + 1 || 50));
  return (a, b) => (!a.price - !b.price) || (group(a) - group(b)) || dir * (a.price - b.price) || (b.ownerPro - a.ownerPro);
}
// Обычный порядок: ТОП, платный PRO, новые за сутки, остальные вперемешку. Порядок меняется раз в день, поэтому список не прыгает, пока его смотрят
function mixed(list, max = 200) {
  const day = new Date(now() + KG_TIME).toISOString().slice(0, 10), tier = (l) => (l.top ? 0 : l.ownerPro ? 1 : l.createdAt > now() - DAY ? 2 : 3);
  const rows = list.map((l) => ({ l, t: tier(l), key: sha(day + l.id) }))
    .sort((a, b) => a.t - b.t || (a.t === 2 ? b.l.createdAt - a.l.createdAt : a.key < b.key ? -1 : 1));
  // Объявления одного человека не стоят подряд, пока есть чужие
  const out = [];
  for (let t = 0; t < 4; t++) {
    const rest = rows.filter((x) => x.t === t).map((x) => x.l), left = {};
    rest.forEach((l) => (left[l.ownerId] = (left[l.ownerId] || 0) + 1));
    while (rest.length && out.length < max) {
      const last = out.at(-1)?.ownerId, many = Object.keys(left).find((o) => o !== last && left[o] * 2 > rest.length);
      const i = Math.max(0, rest.findIndex((l) => (many ? l.ownerId === many : l.ownerId !== last)));
      const [l] = rest.splice(i, 1);
      left[l.ownerId]--; out.push(l);
    }
  }
  return out;
}
app.get('/api/listings', (req, res) => {
  const { q, category, city, deal } = req.query;
  const sort = req.query.sort || 'mix';
  const vis = visibleFor(req.user);
  const list = searchListings(db.listings.filter((l) => l.active && !l.adminHidden && vis(l.ownerId) &&
    (category ? l.category === category : l.category !== 'part') && (!city || l.city === city) && (!deal || l.deal === deal)), q).map((l) => listingView(l));
  noteSearch(req, list.length);
  const max = category === 'part' ? 1000 : 200; // запчастей у одного магазина десятки, а фильтруем их на странице
  if (sort === 'mix') return res.json(mixed(list, max));
  // ТОП всегда первый. PRO выше остальных, кроме сортировки по цене: там порядок решает только цена
  const order = sort === 'cheap' ? byPrice(1) : sort === 'expensive' ? byPrice(-1)
    : (a, b) => (b.ownerPro - a.ownerPro) || (sort === 'rating' ? b.ownerRating.avg - a.ownerRating.avg : b.createdAt - a.createdAt);
  list.sort((a, b) => (b.top - a.top) || order(a, b));
  res.json(list.slice(0, max));
});
app.get('/api/listings/:id', (req, res) => {
  const l = db.listings.find((x) => x.id === req.params.id);
  if (!l) return res.status(404).json({ error: 'Объявление не найдено' });
  track(l, 'view', req);
  res.json(listingView(l, req.user?.id === l.ownerId));
});
// Номер показывается только по кнопке — так считаем, сколько человек его посмотрели
app.post('/api/listings/:id/phone', (req, res) => {
  const l = db.listings.find((x) => x.id === req.params.id);
  if (!l) return res.status(404).json({ error: 'Объявление не найдено' });
  track(l, 'phone', req);
  res.json({ phone: l.phone });
});
app.post('/api/listings/:id/event', (req, res) => {
  const l = db.listings.find((x) => x.id === req.params.id);
  if (l && ['call', 'wa'].includes(req.body.type)) track(l, req.body.type, req);
  res.json({ ok: true });
});
app.get('/api/my/listings', requireAuth, (req, res) => res.json(db.listings.filter((l) => l.ownerId === req.user.id).map((l) => listingView(l, true)).sort((a, b) => b.createdAt - a.createdAt)));
app.post('/api/listings', requireAuth, (req, res) => {
  const u = req.user, b = req.body, lim = limits(u);
  const active = db.listings.filter((l) => l.ownerId === u.id && l.active).length;
  if (active >= lim.listings) return res.status(402).json({ error: isPro(u) ? 'Достигнут лимит объявлений' : `Бесплатно можно разместить ${lim.listings} объявление. Подключите PRO для неограниченного размещения.`, needPro: !isPro(u) });
  const title = String(b.title || '').trim().slice(0, 100);
  const part = b.category === 'part';
  if (!title || !(part || catOpen(b.category)) || !CITIES.includes(b.city)) return res.status(400).json({ error: 'Заполните название, категорию и город' });
  if (part) Object.assign(b, { deal: 'sale', tons: '' });
  const pf = part ? readPart(b) : {};
  if (part && (!pf.partGroup || !pf.cond)) return res.status(400).json({ error: 'Укажите раздел и состояние запчасти' });
  const tons = readTons(b.tons), craneTons = readCrane(b, tons);
  if (tons === null || craneTons === null) return res.status(400).json({ error: TONS_ERROR });
  const bore = readBore(b);
  if (!bore) return res.status(400).json({ error: BORE_ERROR });
  const photos = (Array.isArray(b.photos) ? b.photos : []).slice(0, lim.photos).map(savePhoto).filter(Boolean);
  const l = {
    id: id(), ownerId: u.id, title, category: b.category, city: b.city,
    deal: b.deal === 'sale' ? 'sale' : 'rent', price: Math.max(0, Number(b.price) || 0),
    priceUnit: b.deal === 'sale' ? '' : String(b.priceUnit || 'час').slice(0, 10),
    description: String(b.description || '').slice(0, 2000), phone: normPhone(b.phone) || u.phone, tons, craneTons, brand: readBrand(b.category, b.brand), body: readBody(b.category, b.body), ...bore, ...pf,
    place: readPlace(b.place), photos, stats: Object.fromEntries(STAT_TYPES.map((t) => [t, []])), active: true, createdAt: now(),
  };
  db.listings.push(l); save();
  res.json(listingView(l, true));
});
// Фото при редактировании: старые (свои пути) оставляем, новые (data:) сохраняем, убранные удаляем с диска
function mergePhotos(oldPhotos, incoming, max) {
  const list = (Array.isArray(incoming) ? incoming : []).slice(0, max);
  const kept = list.map((p) => (typeof p === 'string' && p.startsWith('data:') ? savePhoto(p) : oldPhotos.includes(p) ? p : null)).filter(Boolean);
  dropPhotos(oldPhotos.filter((p) => !kept.includes(p)));
  return kept;
}
// Редактирование своего объявления
app.post('/api/listings/:id/edit', requireAuth, (req, res) => {
  const l = db.listings.find((x) => x.id === req.params.id && x.ownerId === req.user.id);
  if (!l) return res.status(404).json({ error: 'Объявление не найдено' });
  const b = req.body;
  const title = String(b.title || '').trim().slice(0, 100);
  const part = l.category === 'part'; // запчасть не превращается в технику и наоборот
  if (part) Object.assign(b, { category: 'part', deal: 'sale', tons: '' });
  if (!title || !(catOpen(b.category) || b.category === l.category) || !CITIES.includes(b.city)) return res.status(400).json({ error: 'Заполните название, категорию и город' });
  const tons = b.tons === undefined ? l.tons || 0 : readTons(b.tons), craneTons = readCrane(b, tons, l);
  if (tons === null || craneTons === null) return res.status(400).json({ error: TONS_ERROR });
  const bore = readBore(b, l);
  if (!bore) return res.status(400).json({ error: BORE_ERROR });
  Object.assign(l, {
    title, tons, craneTons, body: readBody(b.category, b.body === undefined ? l.body : b.body), ...bore, brand: readBrand(b.category, b.brand === undefined ? l.brand : b.brand), category: b.category, city: b.city, deal: b.deal === 'sale' ? 'sale' : 'rent', price: Math.max(0, Number(b.price) || 0),
    priceUnit: b.deal === 'sale' ? '' : String(b.priceUnit || 'час').slice(0, 10),
    description: String(b.description || '').slice(0, 2000), phone: normPhone(b.phone) || req.user.phone,
    ...(part ? readPart(b, l) : {}),
    place: readPlace(b.place), photos: mergePhotos(l.photos, b.photos, Math.max(limits(req.user).photos, l.photos.length)), updatedAt: now(),
  });
  save();
  res.json(listingView(l, true));
});
app.post('/api/listings/:id/toggle', requireAuth, (req, res) => {
  const l = db.listings.find((x) => x.id === req.params.id && x.ownerId === req.user.id);
  if (!l) return res.status(404).json({ error: 'Не найдено' });
  if (l.adminHidden) return res.status(400).json({ error: 'Объявление снято модератором после жалобы' });
  if (!l.active && db.listings.filter((x) => x.ownerId === req.user.id && x.active).length >= limits(req.user).listings)
    return res.status(402).json({ error: 'Лимит активных объявлений. Подключите PRO.', needPro: true });
  l.active = !l.active; save();
  res.json({ ok: true });
});
app.delete('/api/listings/:id', requireAuth, (req, res) => {
  const i = db.listings.findIndex((x) => x.id === req.params.id && x.ownerId === req.user.id);
  if (i < 0) return res.status(404).json({ error: 'Не найдено' });
  dropPhotos(db.listings[i].photos);
  db.listings.splice(i, 1); save();
  res.json({ ok: true });
});

// --- Избранное: у вошедшего хранится в аккаунте, у гостя — на его устройстве (приходит списком ids)
const MAX_FAVORITES = 200;
const cleanIds = (ids) => [...new Set((Array.isArray(ids) ? ids : []).map(String))].filter((x) => db.listings.some((l) => l.id === x));
app.get('/api/favorites', (req, res) => {
  const ids = (req.user ? req.user.favorites || [] : String(req.query.ids || '').split(',').filter(Boolean)).slice(0, MAX_FAVORITES);
  const vis = visibleFor(req.user);
  const items = ids.map((x) => db.listings.find((l) => l.id === x)).filter((l) => l && l.active && !l.adminHidden && vis(l.ownerId)).map((l) => listingView(l));
  res.json({ items, gone: ids.length - items.length });
});
// После входа переносим в аккаунт то, что человек сохранил до входа
app.post('/api/favorites', requireAuth, (req, res) => {
  req.user.favorites = cleanIds([...(Array.isArray(req.body.ids) ? req.body.ids : []), ...(req.user.favorites || [])]).slice(0, MAX_FAVORITES);
  save();
  res.json(req.user.favorites);
});
app.post('/api/favorites/:id', requireAuth, (req, res) => {
  const rest = (req.user.favorites || []).filter((x) => x !== req.params.id);
  if (req.body.on) {
    if (!db.listings.some((l) => l.id === req.params.id)) return res.status(404).json({ error: 'Объявление не найдено' });
    rest.unshift(req.params.id);
  }
  req.user.favorites = rest.slice(0, MAX_FAVORITES);
  save();
  res.json(req.user.favorites);
});

// --- Заявки клиентов (как inDriver)
// ---------- Срок заявки и точная дата ----------
const REQUEST_DAYS = 14; // сколько дней заявка видна исполнителям
const REQUESTS_PER_DAY = 3; // новых заявок от одного человека за сутки: защита от спама
const DAY = 864e5, KG_TIME = 6 * 36e5; // Бишкек: UTC+6, без перехода на летнее время
const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const DATE_RE = new RegExp('(\\d{1,2})[\\s-]+(' + MONTHS.join('|') + ')', 'i');
// «Завтра, 09:00» через день станет неправдой, поэтому храним «чт, 17 декабря, 09:00»
function exactDate(text, from) {
  text = String(text || '').trim().slice(0, 40);
  if (DATE_RE.test(text)) return text;
  return text.replace(/(^|[^а-яёңөү])(сегодня|послезавтра|завтра|бүгүн|бүрсүгүнү|эртең)(?![а-яёңөү])/i, (_, pre, w) => {
    const plus = { сегодня: 0, бүгүн: 0, завтра: 1, эртең: 1 }[w.toLowerCase()] ?? 2;
    const d = new Date(from + KG_TIME + plus * DAY);
    return pre + WEEKDAYS[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
  });
}
// Конец дня работ по Бишкеку или 0, если точной даты нет
function workDayEnd(text, from) {
  const m = DATE_RE.exec(text || '');
  if (!m) return 0;
  const base = new Date(from + KG_TIME), month = MONTHS.indexOf(m[2].toLowerCase());
  const end = (y) => Date.UTC(y, month, +m[1] + 1) - KG_TIME;
  const t = end(base.getUTCFullYear());
  return t < from - 60 * DAY ? end(base.getUTCFullYear() + 1) : t;
}
const requestUntil = (text, from) => Math.max(from + REQUEST_DAYS * DAY, workDayEnd(text, from));
const visibleUntil = (r) => Math.max(r.expiresAt || 0, r.vipUntil || 0); // оплаченный VIP досматриваем до конца
const isOpen = (r) => r.status === 'open' && visibleUntil(r) > now();
// Старые заявки: точная дата и срок от дня создания
db.requests.filter((r) => !r.expiresAt).forEach((r) => {
  const from = r.updatedAt || r.createdAt;
  r.date = exactDate(r.date, from); r.expiresAt = requestUntil(r.date, from);
  save();
});
function requestView(r, viewer) {
  const mine = viewer && r.ownerId === viewer.id;
  const owner = db.users.find((u) => u.id === r.ownerId);
  const { chosenId, ...rest } = r, myOffer = viewer ? r.offers.find((o) => o.userId === viewer.id) || null : null;
  return {
    ...rest, chosen: !chosenId ? '' : mine ? 'done' : !myOffer ? '' : chosenId === viewer.id ? 'me' : 'other', visibleUntil: visibleUntil(r), expired: r.status === 'open' && !isOpen(r), ownerName: owner?.name || '', ownerRating: ratingOf(r.ownerId), mine, vip: r.vipUntil > now(), phoneOk: !!owner?.phoneVerified && normPhone(r.phone) === owner.phone,
    offersCount: r.offers.length,
    myOffer,
    offers: mine ? r.offers.map((o) => { const u = db.users.find((x) => x.id === o.userId); return { ...o, chosen: o.userId === chosenId, name: u?.name, phone: u?.phone, pro: paidPro(u), rating: ratingOf(o.userId) }; }) : undefined,
    phone: mine || (viewer && r.offers.some((o) => o.userId === viewer.id)) ? r.phone : undefined,
    place: placeView(r.place, mine || (viewer && r.offers.some((o) => o.userId === viewer.id))),
  };
}
app.get('/api/requests', (req, res) => {
  const { category, city } = req.query;
  const vis = visibleFor(req.user);
  res.json(db.requests.filter((r) => isOpen(r) && vis(r.ownerId) && (!category || r.category === category) && (!city || r.city === city))
    .sort((a, b) => ((b.vipUntil > now()) - (a.vipUntil > now())) || b.createdAt - a.createdAt).map((r) => requestView(r, req.user)));
});
// Одна заявка по ссылке. Закрытую видят только клиент и те, кто на неё откликнулся
app.get('/api/requests/:id', (req, res) => {
  const r = db.requests.find((x) => x.id === req.params.id), me = req.user;
  const own = r && me && (r.ownerId === me.id || r.offers.some((o) => o.userId === me.id));
  if (!r || !visibleFor(me)(r.ownerId) || !(isOpen(r) || own)) return res.status(404).json({ error: 'Заявка закрыта или не найдена' });
  res.json(requestView(r, me));
});
app.get('/api/my/requests', requireAuth, (req, res) => res.json(db.requests.filter((r) => r.ownerId === req.user.id).sort((a, b) => b.createdAt - a.createdAt).map((r) => requestView(r, req.user))));
// Сообщение о новой заявке в канал Telegram. Телефона в нём нет: номер клиента видит только тот, кто откликнулся на сайте
const requestPost = (r, site) => {
  const c = anyCat(r.category), ky = kyName(c), fit = r.fitCat && anyCat(r.fitCat);
  const about = [fit && fit.name, r.brand, r.partNo && '№ ' + r.partNo].filter(Boolean).join(', ');
  return [`🆕 Жаңы буйрутма · Новая заявка`, '', `${c.name}${ky && ky !== c.name ? ' · ' + ky : ''}`, about ? `🔩 ${about}` : null, `📍 ${r.city}`, r.date ? `🗓 ${r.date}` : null, r.budget ? `💰 ${r.budget.toLocaleString('ru-RU')} сом` : null, '', r.description.slice(0, 500), '', `${site}/request/${r.id}`]
    .filter((x) => x !== null).join('\n');
};
app.post('/api/requests', requireAuth, (req, res) => {
  const b = req.body;
  const part = b.category === 'part';
  if (!(part || catOpen(b.category)) || !CITIES.includes(b.city) || !String(b.description || '').trim()) return res.status(400).json({ error: part ? 'Укажите город и какая запчасть нужна' : 'Укажите технику, город и что нужно сделать' });
  if (db.requests.filter((x) => x.ownerId === req.user.id && x.createdAt > now() - DAY).length >= REQUESTS_PER_DAY) return res.status(429).json({ error: `За сутки можно подать до ${REQUESTS_PER_DAY} заявок. Попробуйте завтра` });
  const r = { id: id(), ownerId: req.user.id, category: b.category, city: b.city, date: exactDate(b.date, now()), budget: Math.max(0, Number(b.budget) || 0), description: String(b.description).slice(0, 1000), phone: normPhone(b.phone) || req.user.phone, noWa: b.noWa === true, status: 'open', offers: [], createdAt: now(), ...(part ? readPart(b) : {}),
    place: readPlace(b.place), photos: (Array.isArray(b.photos) ? b.photos : []).slice(0, REQUEST_PHOTOS).map(savePhoto).filter(Boolean) };
  r.expiresAt = requestUntil(r.date, r.createdAt);
  db.requests.push(r); save();
  res.json(requestView(r, req.user));
  if (notify.telegramReady()) notify.sendTelegram(requestPost(r, siteUrl(req))).then((x) => x.ok || console.error('[Telegram]', x.error));
});
// Редактирование своей открытой заявки (отклики сохраняются)
app.get('/api/my/requests/:id', requireAuth, (req, res) => {
  const r = db.requests.find((x) => x.id === req.params.id && x.ownerId === req.user.id);
  if (!r) return res.status(404).json({ error: 'Заявка не найдена' });
  res.json(requestView(r, req.user));
});
app.post('/api/requests/:id/edit', requireAuth, (req, res) => {
  const r = db.requests.find((x) => x.id === req.params.id && x.ownerId === req.user.id);
  if (!r) return res.status(404).json({ error: 'Заявка не найдена' });
  if (r.status !== 'open') return res.status(400).json({ error: 'Закрытую заявку изменить нельзя' });
  const b = req.body;
  if (r.category === 'part') b.category = 'part';
  if (!(catOpen(b.category) || b.category === r.category) || !CITIES.includes(b.city) || !String(b.description || '').trim()) return res.status(400).json({ error: 'Укажите технику, город и что нужно сделать' });
  Object.assign(r, {
    category: b.category, city: b.city, date: exactDate(b.date, now()), budget: Math.max(0, Number(b.budget) || 0),
    description: String(b.description).slice(0, 1000), phone: normPhone(b.phone) || req.user.phone, noWa: b.noWa === true, ...(r.category === 'part' ? readPart(b, r) : {}),
    place: readPlace(b.place), photos: mergePhotos(r.photos, b.photos, REQUEST_PHOTOS), updatedAt: now(),
  });
  // Правка не продлевает живую заявку, но срок не раньше дня работ; истёкшую снова показываем
  r.expiresAt = isOpen(r) ? Math.max(r.expiresAt, workDayEnd(r.date, now())) : requestUntil(r.date, now());
  save();
  res.json(requestView(r, req.user));
});
app.post('/api/requests/:id/offers', requireAuth, (req, res) => {
  const r = db.requests.find((x) => x.id === req.params.id && isOpen(x));
  if (!r) return res.status(404).json({ error: 'Заявка закрыта или не найдена' });
  if (r.ownerId === req.user.id) return res.status(400).json({ error: 'Нельзя откликнуться на свою заявку' });
  if (r.offers.some((o) => o.userId === req.user.id)) return res.status(400).json({ error: 'Вы уже откликнулись' });
  const today = new Date().toDateString();
  const used = db.requests.reduce((n, x) => n + x.offers.filter((o) => o.userId === req.user.id && new Date(o.createdAt).toDateString() === today).length, 0);
  if (used >= limits(req.user).offersPerDay) return res.status(402).json({ error: `Бесплатно — ${FREE_LIMITS.offersPerDay} отклика в день. С PRO отклики без ограничений.`, needPro: true });
  r.offers.push({ id: id(), userId: req.user.id, price: Math.max(0, Number(req.body.price) || 0), comment: String(req.body.comment || '').trim().slice(0, 300), createdAt: now() });
  save();
  res.json(requestView(r, req.user));
  const o = r.offers.at(-1), who = req.user.name, [ru, ky] = reqNames(r), sum = o.price ? `💰 ${o.price.toLocaleString('ru-RU')} сом\n` : '', note = o.comment ? `💬 ${o.comment}\n` : '';
  if (!db.users.find((u) => u.id === r.ownerId)?.blocked?.includes(req.user.id)) tell(r.ownerId, `📩 Новый отклик на вашу заявку «${ru}»\n\n👤 ${who}\n${sum}${note}\nПозвонить или выбрать исполнителя:`, `📩 «${ky}» буйрутмаңызга жаңы жооп келди\n\n👤 ${who}\n${sum}${note}\nЧалуу же аткаруучуну тандоо:`, siteUrl(req) + '/#/profile');
});
// Продлить свою заявку ещё на 14 дней. Прошедшую дату убираем, чтобы не вводить исполнителей в заблуждение
app.post('/api/requests/:id/renew', requireAuth, (req, res) => {
  const r = db.requests.find((x) => x.id === req.params.id && x.ownerId === req.user.id && x.status === 'open');
  if (!r) return res.status(404).json({ error: 'Заявка закрыта или не найдена' });
  const end = workDayEnd(r.date, r.updatedAt || r.createdAt);
  if (end && end < now()) r.date = '';
  r.expiresAt = requestUntil(r.date, now()); save();
  res.json(requestView(r, req.user));
});
// Вид техники и город для уведомлений, на двух языках
const reqNames = (r) => { const c = anyCat(r.category) || { name: 'Техника' }; return [c.name, kyName(c) || c.name].map((n) => n + ', ' + r.city); };
// Клиент выбрал исполнителя: заявка закрывается. Пустой offerId отменяет выбор и снова открывает заявку
app.post('/api/requests/:id/choose', requireAuth, (req, res) => {
  const r = db.requests.find((x) => x.id === req.params.id && x.ownerId === req.user.id);
  if (!r) return res.status(404).json({ error: 'Заявка не найдена' });
  if (r.adminClosed || (r.status !== 'open' && !r.chosenId)) return res.status(400).json({ error: 'Заявка уже закрыта' });
  const o = r.offers.find((x) => x.id === req.body.offerId);
  if (req.body.offerId && !o) return res.status(404).json({ error: 'Отклик не найден' });
  if (!o && !r.chosenId) return res.status(400).json({ error: 'Отклик не найден' });
  const was = r.chosenId || '';
  r.chosenId = o ? o.userId : ''; r.status = o ? 'closed' : 'open'; save();
  res.json(requestView(r, req.user));
  if (was === r.chosenId) return;
  const [ru, ky] = reqNames(r), link = siteUrl(req) + '/request/' + r.id;
  if (o) tell(o.userId, `🎉 Клиент выбрал вас! Заявка «${ru}»\n\nСвяжитесь с клиентом, его номер в заявке:`, `🎉 Кардар сизди тандады! Буйрутма: «${ky}»\n\nКардар менен байланышыңыз, номери буйрутмада:`, link);
  if (was) tell(was, `Клиент отменил выбор по заявке «${ru}».`, `Кардар «${ky}» буйрутмасы боюнча тандоосун жокко чыгарды.`, link);
  else r.offers.filter((x) => x.userId !== r.chosenId).forEach((x) => tell(x.userId, `Клиент выбрал другого исполнителя. Заявка «${ru}»`, `Кардар башка аткаруучуну тандады. Буйрутма: «${ky}»`, link));
});
// Мои отклики: исполнитель видит, выбрали ли его
app.get('/api/my/offers', requireAuth, (req, res) => {
  const at = (r) => r.offers.find((o) => o.userId === req.user.id)?.createdAt || 0, vis = visibleFor(req.user);
  res.json(db.requests.filter((r) => at(r) > now() - 60 * DAY && vis(r.ownerId)).sort((a, b) => at(b) - at(a)).slice(0, 30).map((r) => requestView(r, req.user)));
});
app.post('/api/requests/:id/close', requireAuth, (req, res) => {
  const r = db.requests.find((x) => x.id === req.params.id && x.ownerId === req.user.id);
  if (!r) return res.status(404).json({ error: 'Не найдено' });
  r.status = 'closed'; save();
  res.json({ ok: true });
});

// --- Водители: анкеты водителей и машинистов, поиск по технике, городу и стажу
function driverView(d, viewer) {
  const owner = db.users.find((u) => u.id === d.ownerId);
  const { stats, phone, docs, docsReason, ...rest } = d;
  const mine = viewer && viewer.id === d.ownerId;
  return {
    ...rest, views: stats.view.length, ownerPro: paidPro(owner), rating: ratingOf(d.ownerId), mine,
    docTypes: [...new Set(docs.map((x) => x.type))], // заказчикам — только названия документов
    ...(mine ? { stats: statCounts(d), phone, docs: docs.map((x) => ({ id: x.id, type: x.type, at: x.at })), docsReason: docsReason || '' } : {}),
  };
}
// Файлы документов лежат в закрытой папке; отдаём их только владельцу и админу
function savePrivateDoc(dataUrl) {
  const m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(dataUrl || '');
  if (!m) return null;
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 3 * 1024 * 1024) return null;
  const name = id() + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]);
  fs.writeFileSync(path.join(PRIVATE, name), buf);
  return name;
}
const docImage = (file) => {
  if (!file) return '';
  const p = path.join(PRIVATE, file);
  if (!fs.existsSync(p)) return '';
  const ext = file.split('.').pop();
  return `data:image/${ext === 'jpg' ? 'jpeg' : ext};base64,` + fs.readFileSync(p).toString('base64');
};
const docsWithImages = (d) => d.docs.map((x) => ({ id: x.id, type: x.type, at: x.at, image: docImage(x.file) }));
app.get('/api/drivers', (req, res) => {
  const { category, city } = req.query;
  const minExp = Number(req.query.minExp) || 0;
  const qq = String(req.query.q || '').toLowerCase().trim();
  const verified = req.query.verified === '1';
  const vis = visibleFor(req.user);
  const list = db.drivers.filter((d) => d.active && !d.adminHidden && vis(d.ownerId) && (!category || d.categories.includes(category)) && (!city || d.city === city) && d.experience >= minExp &&
    (!verified || d.docsStatus === 'verified') &&
    (!qq || (d.name + ' ' + d.about + ' ' + d.licenses.join(' ')).toLowerCase().includes(qq)))
    .map((d) => driverView(d, req.user))
    .sort((a, b) => (b.ownerPro - a.ownerPro) || ((b.docsStatus === 'verified') - (a.docsStatus === 'verified')) || (b.rating.avg - a.rating.avg) || (b.experience - a.experience));
  res.json(list.slice(0, 200));
});
app.get('/api/drivers/:id', (req, res) => {
  const d = db.drivers.find((x) => x.id === req.params.id);
  if (!d) return res.status(404).json({ error: 'Анкета не найдена' });
  track(d, 'view', req);
  res.json(driverView(d, req.user));
});
app.post('/api/drivers/:id/phone', (req, res) => {
  const d = db.drivers.find((x) => x.id === req.params.id);
  if (!d) return res.status(404).json({ error: 'Анкета не найдена' });
  track(d, 'phone', req);
  res.json({ phone: d.phone });
});
app.post('/api/drivers/:id/event', (req, res) => {
  const d = db.drivers.find((x) => x.id === req.params.id);
  if (d && ['call', 'wa'].includes(req.body.type)) track(d, req.body.type, req);
  res.json({ ok: true });
});
app.get('/api/my/driver', requireAuth, (req, res) => {
  const d = db.drivers.find((x) => x.ownerId === req.user.id);
  res.json(d ? driverView(d, req.user) : null);
});
// Создать или обновить свою анкету. Обязательно: город, техника, права, стаж, опыт
app.post('/api/my/driver', requireAuth, (req, res) => {
  const b = req.body, u = req.user;
  const name = String(b.name || u.name).trim().slice(0, 60);
  const categories = (Array.isArray(b.categories) ? b.categories : []).filter((c) => CATEGORIES.some((x) => x.id === c));
  const licenses = (Array.isArray(b.licenses) ? b.licenses : []).filter((l) => LICENSES.includes(l));
  const experience = Math.floor(Number(b.experience));
  const about = String(b.about || '').trim().slice(0, 1500);
  if (!name) return res.status(400).json({ error: 'Укажите имя' });
  if (!CITIES.includes(b.city)) return res.status(400).json({ error: 'Выберите город' });
  if (!categories.length) return res.status(400).json({ error: 'Отметьте технику, на которой умеете работать' });
  if (!licenses.length) return res.status(400).json({ error: 'Отметьте категории прав или удостоверения' });
  if (String(b.experience ?? '').trim() === '' || !(experience >= 0 && experience <= 60)) return res.status(400).json({ error: 'Укажите стаж в годах (от 0 до 60)' });
  if (about.length < 30) return res.status(400).json({ error: 'Опишите опыт подробнее (не меньше 30 символов): где работали, на какой технике, какие работы' });
  const fields = {
    name, city: b.city, categories, licenses, experience, about,
    schedule: SCHEDULES.includes(b.schedule) ? b.schedule : SCHEDULES[0],
    salary: Math.max(0, Number(b.salary) || 0), salaryUnit: SALARY_UNITS.includes(b.salaryUnit) ? b.salaryUnit : SALARY_UNITS[0],
    phone: normPhone(b.phone) || u.phone,
  };
  let d = db.drivers.find((x) => x.ownerId === u.id);
  const photo = b.photo && String(b.photo).startsWith('data:') ? savePhoto(b.photo) : undefined;
  if (d) Object.assign(d, fields, photo ? { photo } : {}, b.photo === '' ? { photo: '' } : {}, { updatedAt: now() });
  else db.drivers.push((d = { id: id(), ownerId: u.id, ...fields, photo: photo || '', active: true, stats: newStats(), docs: [], docsStatus: 'none', createdAt: now() }));
  save();
  res.json(driverView(d, u));
});
// Документы: свои — с картинками (только владелец), добавить, удалить
const myDriver = (req) => db.drivers.find((x) => x.ownerId === req.user.id);
app.get('/api/my/driver/docs', requireAuth, (req, res) => {
  const d = myDriver(req);
  res.json(d ? docsWithImages(d) : []);
});
app.post('/api/my/driver/docs', requireAuth, (req, res) => {
  const d = myDriver(req);
  if (!d) return res.status(400).json({ error: 'Сначала сохраните анкету водителя' });
  if (d.docs.length >= MAX_DOCS) return res.status(400).json({ error: `Можно прикрепить до ${MAX_DOCS} документов` });
  if (!DOC_TYPES.includes(req.body.type)) return res.status(400).json({ error: 'Выберите, какой это документ' });
  const file = savePrivateDoc(req.body.image);
  if (!file) return res.status(400).json({ error: 'Прикрепите фото документа (JPG или PNG, до 3 МБ)' });
  d.docs.push({ id: id(), type: req.body.type, file, at: now() });
  d.docsStatus = 'pending'; d.docsReason = ''; // новый документ — снова на проверку
  save();
  res.json({ ok: true, docsStatus: d.docsStatus });
});
app.delete('/api/my/driver/docs/:docId', requireAuth, (req, res) => {
  const d = myDriver(req);
  const i = d ? d.docs.findIndex((x) => x.id === req.params.docId) : -1;
  if (i < 0) return res.status(404).json({ error: 'Документ не найден' });
  const [doc] = d.docs.splice(i, 1);
  if (doc.file) fs.rmSync(path.join(PRIVATE, doc.file), { force: true });
  if (!d.docs.length) d.docsStatus = 'none';
  save();
  res.json({ ok: true, docsStatus: d.docsStatus });
});
app.post('/api/my/driver/toggle', requireAuth, (req, res) => {
  const d = db.drivers.find((x) => x.ownerId === req.user.id);
  if (!d) return res.status(404).json({ error: 'Анкета не найдена' });
  if (d.adminHidden) return res.status(400).json({ error: 'Анкета скрыта модератором после жалобы' });
  d.active = !d.active; save();
  res.json({ ok: true, active: d.active });
});
app.delete('/api/my/driver', requireAuth, (req, res) => {
  const i = db.drivers.findIndex((x) => x.ownerId === req.user.id);
  if (i < 0) return res.status(404).json({ error: 'Анкета не найдена' });
  db.drivers[i].docs.forEach((x) => x.file && fs.rmSync(path.join(PRIVATE, x.file), { force: true }));
  db.drivers.splice(i, 1); save();
  res.json({ ok: true });
});

// --- Удаление аккаунта (требование App Store и Google Play): удаляем профиль и весь контент
app.delete('/api/me', requireAuth, (req, res) => {
  const u = req.user;
  // Вошедшие по SMS пароля не имеют: им достаточно подтверждения на экране
  if (u.password && !checkPassword(String(req.body.password || ''), u.password)) return res.status(400).json({ error: 'Неверный пароль' });
  db.listings.filter((l) => l.ownerId === u.id).forEach((l) => dropPhotos(l.photos));
  db.requests.filter((r) => r.ownerId === u.id).forEach((r) => dropPhotos(r.photos));
  db.drivers.filter((d) => d.ownerId === u.id).forEach((d) => { dropPhotos([d.photo]); d.docs.forEach((x) => x.file && fs.rmSync(path.join(PRIVATE, x.file), { force: true })); });
  db.listings = db.listings.filter((l) => l.ownerId !== u.id);
  db.requests = db.requests.filter((r) => r.ownerId !== u.id);
  db.requests.forEach((r) => (r.offers = r.offers.filter((o) => o.userId !== u.id)));
  db.drivers = db.drivers.filter((d) => d.ownerId !== u.id);
  db.reviews = db.reviews.filter((r) => r.authorId !== u.id && r.targetId !== u.id);
  db.reports = db.reports.filter((r) => r.authorId !== u.id);
  db.users.forEach((x) => (x.blocked = x.blocked.filter((b) => b !== u.id)));
  for (const [t, s] of Object.entries(db.sessions)) if (s.userId === u.id) delete db.sessions[t];
  delete db.resets[u.id];
  // Платежи храним для бухгалтерии, но без связи с удалённым человеком
  db.payments.filter((p) => p.userId === u.id).forEach((p) => { p.userId = null; p.deletedUser = true; });
  db.users = db.users.filter((x) => x.id !== u.id);
  save();
  res.json({ ok: true });
});

// --- Жалобы и блокировка (требование App Store для площадок с контентом пользователей)
const REPORT_TYPES = ['listing', 'request', 'driver', 'review', 'user'];
function reportTarget(type, tid) {
  const col = { listing: db.listings, request: db.requests, driver: db.drivers, review: db.reviews, user: db.users }[type];
  const item = col && col.find((x) => x.id === tid);
  if (!item) return null;
  const ownerId = type === 'user' ? item.id : type === 'review' ? item.authorId : item.ownerId;
  const title = type === 'listing' ? item.title : type === 'request' ? item.description : type === 'driver' ? item.name + ': ' + item.about : type === 'review' ? item.text : item.name;
  return { item, ownerId, title: String(title || '').slice(0, 200) };
}
app.post('/api/reports', requireAuth, (req, res) => {
  const { type, id: tid } = req.body;
  const reason = String(req.body.reason || '').trim().slice(0, 500);
  if (!REPORT_TYPES.includes(type)) return res.status(400).json({ error: 'Неверная жалоба' });
  const t = reportTarget(type, tid);
  if (!t) return res.status(404).json({ error: 'Не найдено' });
  if (!reason) return res.status(400).json({ error: 'Выберите причину жалобы' });
  if (db.reports.some((r) => r.authorId === req.user.id && r.type === type && r.targetId === tid && r.status === 'open')) return res.json({ ok: true });
  db.reports.push({ id: id(), authorId: req.user.id, type, targetId: tid, ownerId: t.ownerId, reason, status: 'open', createdAt: now() });
  save();
  res.json({ ok: true });
});
app.post('/api/users/:id/block', requireAuth, (req, res) => {
  const target = db.users.find((x) => x.id === req.params.id);
  if (!target || target.id === req.user.id) return res.status(400).json({ error: 'Нельзя заблокировать' });
  const b = req.user.blocked, i = b.indexOf(target.id);
  if (i >= 0) b.splice(i, 1); else b.push(target.id);
  save();
  res.json({ ok: true, blocked: i < 0 });
});

// --- Админ: жалобы
app.get('/api/admin/reports', requireRole('content'), (req, res) => {
  res.json(db.reports.filter((r) => r.status === 'open').sort((a, b) => b.createdAt - a.createdAt).map((r) => {
    const t = reportTarget(r.type, r.targetId);
    const owner = db.users.find((u) => u.id === r.ownerId), author = db.users.find((u) => u.id === r.authorId);
    return { ...r, title: t ? t.title : '(уже удалено)', ownerName: owner?.name || '', ownerPhone: owner?.phone || '', authorName: author?.name || '', exists: !!t };
  }));
});
// action: hide — убрать контент; ban — заблокировать автора целиком; dismiss — жалоба не подтвердилась
// Помощник не решает сам за себя и не трогает владельца и других админов
const notYours = (req, ownerId) => !isAdmin(req.user) && (ownerId === req.user.id || isStaff(db.users.find((u) => u.id === ownerId)));
const NOT_YOURS = 'Это касается админа. Решает только владелец площадки';
function hideContent(req, type, t) {
  const extra = { type, targetId: t.item.id, title: t.title.slice(0, 100) };
  if (type === 'listing' || type === 'driver') Object.assign(t.item, { active: false, adminHidden: true });
  if (type === 'request') Object.assign(t.item, { status: 'closed', adminClosed: true });
  if (type === 'review') db.reviews = db.reviews.filter((x) => x.id !== t.item.id);
  logAct(req, { listing: 'Снял объявление', driver: 'Скрыл анкету водителя', request: 'Закрыл заявку', review: 'Удалил отзыв' }[type], extra);
}
// Снять контент без жалобы, прямо со страницы объявления, заявки или анкеты
app.post('/api/admin/hide', requireRole('content'), (req, res) => {
  const type = String(req.body.type), t = ['listing', 'request', 'driver'].includes(type) && reportTarget(type, req.body.id);
  if (!t) return res.status(404).json({ error: 'Не найдено' });
  if (notYours(req, t.ownerId)) return res.status(400).json({ error: NOT_YOURS });
  hideContent(req, type, t); save();
  res.json({ ok: true });
});
// Владелец отменяет решение помощника
app.post('/api/admin/restore/:id', requireAdmin, (req, res) => {
  const x = db.adminLog?.find((r) => r.id === req.params.id), t = x?.targetId && ['listing', 'request', 'driver'].includes(x.type) && reportTarget(x.type, x.targetId);
  if (!t || !(t.item.adminHidden || t.item.adminClosed)) return res.status(400).json({ error: 'Возвращать нечего: уже удалено или возвращено' });
  if (x.type === 'request') t.item.status = t.item.chosenId ? 'closed' : 'open'; else t.item.active = true;
  delete t.item.adminHidden; delete t.item.adminClosed;
  logAct(req, 'Вернул на сайт', { title: x.title }); save();
  res.json({ ok: true });
});
app.post('/api/admin/reports/:id', requireRole('content'), (req, res) => {
  const r = db.reports.find((x) => x.id === req.params.id);
  if (!r) return res.status(404).json({ error: 'Не найдено' });
  const action = req.body.action;
  const t = reportTarget(r.type, r.targetId);
  if (notYours(req, r.ownerId)) return res.status(400).json({ error: NOT_YOURS });
  if (action === 'hide' && t && r.type !== 'user') hideContent(req, r.type, t);
  if (action === 'dismiss') logAct(req, 'Отклонил жалобу', { title: t?.title.slice(0, 100) || '' });
  if (action === 'ban') {
    const u = db.users.find((x) => x.id === r.ownerId);
    if (u && !isAdmin(u)) { u.banned = true; logAct(req, 'Заблокировал пользователя', { title: u.name }); for (const [tok, s] of Object.entries(db.sessions)) if (s.userId === u.id) delete db.sessions[tok]; }
  }
  // Закрываем все открытые жалобы на этот же объект
  db.reports.filter((x) => x.status === 'open' && x.type === r.type && x.targetId === r.targetId).forEach((x) => { x.status = action === 'dismiss' ? 'dismissed' : 'resolved'; x.resolvedAt = now(); });
  save();
  res.json({ ok: true });
});

// ---------- Оплата: PRO и VIP-продвижение заявки ----------
// Finik (если настроен): клиент платит на странице Finik из любого банка → Finik присылает уведомление → включается само.
// Перевод в Mbank по номеру (запасной способ): клиент вводит код из чека → админ сверяет с поступлением и подтверждает.
function addMonths(ts, m) { const d = new Date(ts); d.setMonth(d.getMonth() + m); return d.getTime(); }
const payPlan = (p) => PLANS.find((x) => x.id === p.planId);
const payTitle = (p) => (p.kind === 'vip' ? 'VIP-продвижение заявки' : p.kind === 'top' ? 'Объявление в ТОП' : payPlan(p)?.name || 'PRO');
// Что продвигаем по дням: заявка (VIP) или объявление (ТОП)
const boostOf = (p) => p.kind === 'vip' ? { item: db.requests.find((x) => x.id === p.requestId), key: 'vipUntil' }
  : p.kind === 'top' ? { item: db.listings.find((x) => x.id === p.listingId), key: 'topUntil' } : null;
// Где лежит срок услуги: у заявки, объявления или пользователя
const payTarget = (p) => boostOf(p) || { item: db.users.find((x) => x.id === p.userId), key: 'proUntil' };
function activatePayment(p) {
  if (p.activated) return;
  const { item, key } = payTarget(p), plan = payPlan(p);
  if (!item || (key === 'proUntil' && !plan)) return;
  // from и till — срок именно этой оплаты: по нему считаем возврат за оставшиеся дни
  p.from = Math.max(now(), item[key] || 0);
  p.till = key === 'proUntil' ? addMonths(p.from, plan.months) : p.from + p.days * DAY;
  item[key] = p.till;
  p.activated = true;
  save();
}
function revokePayment(p) {
  if (!p.activated) return;
  const boost = boostOf(p);
  if (boost) {
    if (boost.item) boost.item[boost.key] -= p.days * 864e5;
  } else {
    const u = db.users.find((x) => x.id === p.userId), plan = payPlan(p);
    if (u && plan) u.proUntil = addMonths(u.proUntil, -plan.months);
  }
  p.activated = false;
}
// Сколько вернуть за неиспользованное время: полные дни со дня, следующего за обращением (см. «Условия возврата»)
function refundPlan(p) {
  if (!p.activated || !p.till) return { total: 0, left: 0, sum: 0 };
  const total = Math.max(1, Math.round((p.till - p.from) / DAY));
  const tomorrow = (Math.floor((now() + KG_TIME) / DAY) + 1) * DAY - KG_TIME;
  const left = p.from > now() ? total : Math.min(total, Math.max(0, Math.floor((p.till - tomorrow) / DAY)));
  return { total, left, sum: left === total ? p.amount : Math.ceil(p.amount * left / total) };
}
// Отключить услугу после возврата. Оплаты, которые шли следом, сдвигаются ближе, чтобы их дни не пропали
function endService(p) {
  if (!p.activated || !p.till) return revokePayment(p);
  const { item, key } = payTarget(p);
  const cut = p.till - Math.max(now(), p.from);
  if (item && cut > 0) {
    item[key] -= cut;
    db.payments.filter((x) => x !== p && x.activated && x.from >= p.till && payTarget(x).item === item).forEach((x) => { x.from -= cut; x.till -= cut; });
  }
  p.activated = false;
}
const mbankInfo = () => (MBANK.phone ? { phone: MBANK.phone, name: MBANK.name } : null);
// Платные услуги видны, только когда их есть чем оплатить: подключён Finik или включён перевод в Mbank
// Пока Finik в тестовом режиме (FINIK_ENV не production), его оплату видит только админ: иначе любой получил бы PRO или ТОП за тестовые деньги
const finikTest = (u) => finik.ready() && !finik.live && isAdmin(u);
const finikFor = (u) => finik.ready() && (finik.live || isAdmin(u));
const payOn = (u) => finikFor(u) || !!MBANK.phone;
const PAY_OFF = 'Оплата сейчас отключена. Пользоваться площадкой можно бесплатно';
const paymentView = (p, boost = boostOf(p), payer = db.users.find((x) => x.id === p.userId)) => ({
  id: p.id, ref: p.ref, kind: p.kind || 'pro', amount: p.amount, planName: payTitle(p), status: p.status, code: p.code || '', reason: p.reason || '', createdAt: p.createdAt,
  days: p.days, listingId: p.listingId, until: boost?.item?.[boost.key],
  about: String(boost?.item?.title || boost?.item?.description || '').slice(0, 120),
  provider: p.provider, finik: finikFor(payer), test: finikTest(payer), refund: p.refund && { amount: p.refund.amount, at: p.refund.at }, mbank: mbankInfo(),
});

app.post('/api/payments/create', requireAuth, (req, res) => {
  if (!payOn(req.user)) return res.status(400).json({ error: PAY_OFF });
  const { planId, requestId, listingId } = req.body;
  let fields;
  if (listingId) {
    const l = db.listings.find((x) => x.id === listingId && x.ownerId === req.user.id);
    if (!l) return res.status(404).json({ error: 'Объявление не найдено' });
    if (!l.active) return res.status(400).json({ error: 'Сначала верните объявление в каталог' });
    const days = Number(req.body.days);
    if (!TOP.options.includes(days)) return res.status(400).json({ error: 'Выберите количество дней' });
    fields = { kind: 'top', listingId: l.id, amount: TOP.price * days, days };
  } else if (requestId) {
    const r = db.requests.find((x) => x.id === requestId && x.ownerId === req.user.id);
    if (!r) return res.status(404).json({ error: 'Заявка не найдена' });
    if (r.status !== 'open') return res.status(400).json({ error: 'Продвигать можно только открытую заявку' });
    fields = { kind: 'vip', requestId: r.id, amount: VIP.price, days: VIP.days };
  } else {
    const plan = PLANS.find((x) => x.id === planId);
    if (!plan) return res.status(400).json({ error: 'Тариф не найден' });
    if (promoOn() && !finikTest(req.user)) return res.status(400).json({ error: 'Сейчас PRO бесплатный для всех, платить не нужно' });
    fields = { kind: 'pro', planId: plan.id, amount: plan.price };
  }
  // Незавершённый платёж за то же самое не плодим
  let p = db.payments.find((x) => x.userId === req.user.id && x.status === 'awaiting' && x.kind === fields.kind && x.planId === fields.planId && x.requestId === fields.requestId && x.listingId === fields.listingId && x.amount === fields.amount && x.days === fields.days);
  if (!p) {
    p = { id: id(), ref: 'SM' + crypto.randomInt(10000, 100000), userId: req.user.id, ...fields, provider: 'mbank', status: 'awaiting', createdAt: now() };
    db.payments.push(p); save();
  }
  res.json({ paymentId: p.id });
});
app.get('/api/payments/:id', requireAuth, (req, res) => {
  const p = db.payments.find((x) => x.id === req.params.id && x.userId === req.user.id);
  if (!p) return res.status(404).json({ error: 'Платёж не найден' });
  res.json(paymentView(p));
});
// Ссылка на страницу оплаты Finik (выбор банка или QR)
app.post('/api/payments/:id/finik', requireAuth, async (req, res) => {
  const p = db.payments.find((x) => x.id === req.params.id && x.userId === req.user.id);
  if (!p) return res.status(404).json({ error: 'Платёж не найден' });
  if (['paid', 'refunded'].includes(p.status)) return res.status(400).json({ error: 'Уже оплачено' });
  if (!finikFor(req.user)) return res.status(400).json({ error: 'Оплата через банк пока не подключена' });
  if (p.finikUrl && p.finikLive === finik.live && now() - p.finikAt < 15 * 60e3) return res.json({ url: p.finikUrl });
  const paymentId = crypto.randomUUID();
  try {
    const url = await finik.createPayment({
      paymentId, amount: p.amount, lang: req.headers['x-lang'], redirectPath: '/paid.html?id=' + p.id,
      title: 'Specteh.KG ' + (p.kind || 'pro').toUpperCase(), description: `${payTitle(p)} (${p.ref})`,
    });
    // Прежние номера храним: клиент мог оплатить по старой ссылке
    Object.assign(p, { finikIds: [...(p.finikIds || []), paymentId], finikUrl: url, finikAt: now(), finikLive: finik.live });
    save();
    res.json({ url });
  } catch (e) {
    console.error('[Finik]', e.message);
    res.status(502).json({ error: 'Банк временно не отвечает. Попробуйте ещё раз' });
  }
});
// Уведомление от Finik. Верим только запросам с подписью Finik; повторы безопасны
app.post('/api/finik/webhook', (req, res) => {
  const w = finik.readWebhook(req);
  if (!w) return res.status(401).json({ error: 'Неверная подпись' });
  const p = w.succeeded && db.payments.find((x) => x.finikIds?.includes(w.paymentId));
  if (!p) { console.error('[Finik] неизвестный платёж', w.paymentId); return res.json({ ok: true }); }
  if (w.amount < p.amount) { console.error(`[Finik] сумма ${w.amount} меньше ${p.amount}, платёж ${p.ref}`); return res.json({ ok: true }); }
  // Тестовые деньги услугу обычному человеку не включают
  if (!finik.live && !isAdmin(db.users.find((x) => x.id === p.userId))) { console.error(`[Finik] тестовая оплата ${p.ref} не от админа`); return res.json({ ok: true }); }
  if (!['paid', 'refunded'].includes(p.status)) {
    activatePayment(p);
    Object.assign(p, { status: 'paid', provider: 'finik', test: !finik.live, code: w.transactionId, paidAt: now(), codeAt: now(), reason: '' });
    save();
  } else if (p.code !== w.transactionId && !p.doubles?.some((x) => x.code === w.transactionId)) {
    // Заплатили за одно и то же ещё раз: админ увидит это в списке оплат и вернёт деньги
    p.doubles = [...(p.doubles || []), { code: w.transactionId, amount: w.amount, at: now() }];
    save();
    console.error(`[Finik] повторная оплата ${p.ref}, операция ${w.transactionId}: верните деньги клиенту`);
  }
  res.json({ ok: true });
});
app.post('/api/payments/:id/code', requireAuth, (req, res) => {
  if (!MBANK.phone) return res.status(400).json({ error: PAY_OFF });
  const p = db.payments.find((x) => x.id === req.params.id && x.userId === req.user.id);
  if (!p) return res.status(404).json({ error: 'Платёж не найден' });
  if (!['awaiting', 'rejected'].includes(p.status)) return res.status(400).json({ error: 'Код уже отправлен' });
  p.provider = 'mbank';
  const code = String(req.body.code || '').trim().replace(/\s+/g, '');
  if (!/^[A-Za-z0-9\-]{4,40}$/.test(code)) return res.status(400).json({ error: 'Введите код оплаты из чека или SMS Mbank (цифры и буквы)' });
  if (db.payments.some((x) => x.id !== p.id && x.code === code && x.status !== 'rejected')) return res.status(400).json({ error: 'Этот код уже использован' });
  Object.assign(p, { code, status: 'review', codeAt: now(), reason: '' });
  if (MBANK.autoApprove) activatePayment(p);
  save();
  res.json(paymentView(p));
});

// --- Админ: проверка оплат
// ---------- Виды техники ----------
const catUsed = (cid) => [...db.listings, ...db.requests].filter((x) => x.category === cid || x.fitCat === cid).length + db.drivers.filter((d) => d.categories.includes(cid)).length;
const adminCats = () => CATEGORIES.map((c) => ({ ...c, hidden: !!c.hidden, custom: !!c.custom, ky: kyName(c), ownImage: !!db.cats.edit[c.id]?.image, used: catUsed(c.id) }));
const catName = (v) => String(v || '').replace(/[<>"&]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
const catsChanged = (res, req) => { logAct(req, 'Изменил виды техники'); buildCats(); buildCatWords(); save(); res.json(adminCats()); };
function placeCat(cid, to) {
  const order = CATEGORIES.map((c) => c.id).filter((x) => x !== cid);
  order.splice(Math.min(order.length, Math.max(0, Math.round(to) - 1)), 0, cid);
  db.cats.order = order;
}
app.get('/api/admin/categories', requireRole('cats'), (req, res) => res.json(adminCats()));
app.post('/api/admin/categories', requireRole('cats'), (req, res) => {
  const b = req.body, cur = b.id ? CATEGORIES.find((c) => c.id === b.id) : null;
  if (b.id && !cur) return res.status(404).json({ error: 'Не найдено' });
  if (!cur && CATEGORIES.length >= 100) return res.status(400).json({ error: 'Слишком много видов техники' });
  const name = catName(b.name), ky = catName(b.ky);
  if (name.length < 2) return res.status(400).json({ error: 'Напишите название' });
  if (CATEGORIES.some((c) => c !== cur && c.name.toLowerCase() === name.toLowerCase())) return res.status(400).json({ error: 'Такой вид техники уже есть' });
  const image = b.image ? savePhoto(b.image) : null;
  if (b.image && !image) return res.status(400).json({ error: 'Картинка не подошла. Выберите другую, до 3 МБ' });
  const cid = cur?.id || 'c' + id(), e = (db.cats.edit[cid] ||= cur ? {} : { custom: true });
  e.name = name; e.ky = ky;
  if (image || b.resetImage) { if (e.image) dropPhotos([e.image]); if (image) e.image = image; else delete e.image; }
  buildCats();
  if (Number(b.pos) > 0) placeCat(cid, Number(b.pos));
  catsChanged(res, req);
});
app.post('/api/admin/categories/:id/hide', requireRole('cats'), (req, res) => {
  const c = CATEGORIES.find((x) => x.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Не найдено' });
  if (c.id === 'other') return res.status(400).json({ error: '«Другое» скрыть нельзя: сюда попадает техника без своего вида' });
  (db.cats.edit[c.id] ||= {}).hidden = !!req.body.on;
  catsChanged(res, req);
});
app.post('/api/admin/categories/:id/move', requireRole('cats'), (req, res) => {
  if (!CATEGORIES.some((x) => x.id === req.params.id) || !(Number(req.body.to) > 0)) return res.status(404).json({ error: 'Не найдено' });
  placeCat(req.params.id, Number(req.body.to));
  catsChanged(res, req);
});
app.delete('/api/admin/categories/:id', requireRole('cats'), (req, res) => {
  const cid = req.params.id, e = db.cats.edit[cid];
  if (!e?.custom) return res.status(400).json({ error: 'Этот вид можно только скрыть' });
  if (catUsed(cid)) return res.status(400).json({ error: 'С этим видом есть объявления, заявки или анкеты. Его можно только скрыть' });
  if (e.image) dropPhotos([e.image]);
  delete db.cats.edit[cid]; db.cats.order = db.cats.order.filter((x) => x !== cid);
  catsChanged(res, req);
});
const tariffView = () => ({ promo: promoOn(), prices: Object.fromEntries(Object.entries(PRICE_ITEMS).map(([k, x]) => [k, x.price])) });
app.get('/api/admin/tariff', requireAdmin, (req, res) => res.json(tariffView()));
app.post('/api/admin/tariff', requireAdmin, (req, res) => {
  const { promo, prices } = req.body;
  const next = {};
  for (const [k, v] of Object.entries(prices && typeof prices === 'object' ? prices : {})) {
    if (!Object.hasOwn(PRICE_ITEMS, k)) continue;
    if (!Number.isInteger(v) || v < 1 || v > 1e6) return res.status(400).json({ error: 'Цена: целое число от 1 до 1 000 000 сом' });
    next[k] = v;
  }
  if (typeof promo === 'boolean') db.tariff.promo = promo;
  Object.assign(db.tariff.prices, next);
  applyPrices(); save();
  res.json(tariffView());
});
app.get('/api/admin/payments', requireAdmin, (req, res) => {
  const list = db.payments.filter((p) => p.status !== 'awaiting').sort((a, b) => (a.status === 'review' ? 0 : 1) - (b.status === 'review' ? 0 : 1) || b.createdAt - a.createdAt).slice(0, 100)
    .map((p) => { const u = db.users.find((x) => x.id === p.userId); return { ...paymentView(p), activated: !!p.activated, userName: u?.name || 'Аккаунт удалён', userPhone: u?.phone || '', codeAt: p.codeAt, testPaid: !!p.test, doubles: p.doubles || [], refundPlan: p.status === 'paid' ? refundPlan(p) : null }; });
  res.json(list);
});
// --- Админ: проверка документов водителей
app.get('/api/admin/drivers', requireRole('docs'), (req, res) => {
  res.json(db.drivers.filter((d) => d.docsStatus === 'pending').sort((a, b) => b.createdAt - a.createdAt)
    .map((d) => ({ ...driverView(d), phone: d.phone, docs: docsWithImages(d) })));
});
app.post('/api/admin/drivers/:id/verify', requireRole('docs'), (req, res) => {
  const d = db.drivers.find((x) => x.id === req.params.id);
  if (!d) return res.status(404).json({ error: 'Не найдено' });
  if (notYours(req, d.ownerId)) return res.status(400).json({ error: NOT_YOURS });
  logAct(req, 'Подтвердил документы', { title: d.name });
  d.docsStatus = 'verified'; d.docsReason = ''; d.verifiedAt = now(); save();
  res.json({ ok: true });
});
app.post('/api/admin/drivers/:id/reject', requireRole('docs'), (req, res) => {
  const d = db.drivers.find((x) => x.id === req.params.id);
  if (!d) return res.status(404).json({ error: 'Не найдено' });
  if (notYours(req, d.ownerId)) return res.status(400).json({ error: NOT_YOURS });
  logAct(req, 'Отклонил документы', { title: d.name });
  d.docsStatus = 'rejected'; d.docsReason = String(req.body.reason || 'Документ не читается').slice(0, 200); save();
  res.json({ ok: true });
});
app.post('/api/admin/payments/:id/approve', requireAdmin, (req, res) => {
  const p = db.payments.find((x) => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Не найдено' });
  activatePayment(p); p.status = 'paid'; p.paidAt = now(); save();
  res.json({ ok: true });
});
app.post('/api/admin/payments/:id/reject', requireAdmin, (req, res) => {
  const p = db.payments.find((x) => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Не найдено' });
  revokePayment(p); p.status = 'rejected'; p.reason = String(req.body.reason || 'Оплата не найдена').slice(0, 200); save();
  res.json({ ok: true });
});

// Возврат: деньги админ отправляет сам в кабинете Finik, здесь отмечает это и отключает услугу
app.post('/api/admin/payments/:id/refund', requireAdmin, (req, res) => {
  const p = db.payments.find((x) => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Не найдено' });
  if (req.body.double) {
    const d = p.doubles?.find((x) => x.code === req.body.double && !x.refundedAt);
    if (!d) return res.status(400).json({ error: 'Этот возврат уже отмечен' });
    d.refundedAt = now(); save();
    return res.json({ ok: true });
  }
  if (p.status !== 'paid') return res.status(400).json({ error: 'Вернуть можно только подтверждённую оплату' });
  const amount = Number(req.body.amount);
  if (!Number.isInteger(amount) || amount < 1 || amount > p.amount) return res.status(400).json({ error: `Сумма возврата: от 1 до ${p.amount} сом` });
  endService(p);
  Object.assign(p, { status: 'refunded', refund: { amount, reason: String(req.body.reason || '').slice(0, 200), at: now() } });
  save();
  res.json({ ok: true });
});

// --- Админ: помощники. Добавляет и убирает только владелец
const staffView = (u) => ({ id: u.id, name: u.name, phone: u.phone, createdAt: u.createdAt, verified: !!u.phoneVerified, owner: isAdmin(u), banned: !!u.banned, roles: rolesOf(u) });
const staffList = () => ({
  roles: ROLES, staff: db.users.filter(isStaff).map(staffView),
  log: (db.adminLog || []).slice(0, 50).map((x) => { const t = x.targetId && x.type !== 'review' && reportTarget(x.type, x.targetId); return { ...x, canRestore: !!t && !!(t.item.adminHidden || t.item.adminClosed) }; }),
});
app.get('/api/admin/staff', requireAdmin, (req, res) => res.json(staffList()));
app.post('/api/admin/staff/find', requireAdmin, (req, res) => {
  const u = db.users.find((x) => x.phone === normPhone(req.body.phone));
  if (!u) return res.status(404).json({ error: 'Этот номер ещё не зарегистрирован. Пусть человек сначала создаст профиль на сайте' });
  if (u.banned) return res.status(400).json({ error: 'Этот пользователь заблокирован' });
  res.json(staffView(u));
});
app.post('/api/admin/staff', requireAdmin, (req, res) => {
  const u = db.users.find((x) => x.id === req.body.id), roles = ROLES.map((r) => r.id).filter((r) => Array.isArray(req.body.roles) && req.body.roles.includes(r));
  if (!u || u.banned) return res.status(404).json({ error: 'Пользователь не найден' });
  if (isAdmin(u)) return res.status(400).json({ error: 'У владельца и так полный доступ' });
  const had = isStaff(u);
  if (roles.length) u.roles = roles; else delete u.roles;
  logAct(req, !roles.length ? 'Убрал админа' : had ? 'Изменил доступ админа' : 'Добавил админа', { title: u.name }); save();
  res.json(staffList());
});

// --- Админ: статистика площадки за 1, 7 или 30 дней
app.get('/api/admin/stats', requireRole('stats'), (req, res) => {
  const n = [1, 7, 30].includes(Number(req.query.days)) ? Number(req.query.days) : 7;
  const from = Date.parse(kgDay()) - KG_TIME - (n - 1) * DAY; // полночь по Бишкеку
  const lastDays = (k) => Array.from({ length: k }, (_, i) => kgDay(now() - (k - 1 - i) * DAY));
  const people = new Map(), sum = { q: new Map(), miss: new Map(), c: new Map(), t: new Map(), e: new Map() };
  for (const k of lastDays(n)) {
    const d = days[k]; if (!d) continue;
    for (const [p, v] of Object.entries(d.v || {})) if (!people.has(p) || people.get(p).endsWith('|direct')) people.set(p, v);
    for (const f of Object.keys(sum)) for (const [x, c] of Object.entries(d[f] || {})) sum[f].set(x, (sum[f].get(x) || 0) + c);
  }
  const top = (m, k = 10) => [...m].sort((a, b) => b[1] - a[1]).slice(0, k).map(([name, count]) => ({ name, count }));
  const src = new Map(); let inApp = 0;
  for (const v of people.values()) if (v[0] === 'a') inApp++; else src.set(v.slice(2), (src.get(v.slice(2)) || 0) + 1);
  const fresh = (list, ok = () => true) => list.filter((x) => x.createdAt >= from && ok(x)).length;
  const tech = (x) => x.category !== 'part', part = (x) => x.category === 'part', offers = db.requests.flatMap((r) => r.offers), live = db.listings.filter((l) => l.active && shown(l));
  const all = Object.fromEntries(STAT_TYPES.map((t) => [t, [...db.listings, ...db.drivers].reduce((s, x) => s + (x.stats?.[t]?.length || 0), 0)]));
  res.json({
    days: n, since: Object.keys(days).sort()[0] || kgDay(), people: people.size, web: people.size - inApp, app: inApp,
    daily: lastDays(30).map((d) => ({ d, web: visitCount(days[d], false), app: visitCount(days[d], true) })),
    fresh: { users: fresh(db.users), listings: fresh(db.listings, tech), parts: fresh(db.listings, part), requests: fresh(db.requests, tech), partRequests: fresh(db.requests, part), offers: fresh(offers), drivers: fresh(db.drivers) },
    total: { users: db.users.length, listings: live.filter(tech).length, parts: live.filter(part).length, requests: db.requests.filter((r) => isOpen(r) && tech(r)).length, partRequests: db.requests.filter((r) => isOpen(r) && part(r)).length, offers: offers.length, drivers: db.drivers.filter((d) => d.active && shown(d)).length },
    contacts: Object.fromEntries(STAT_TYPES.map((t) => [t, sum.e.get(t) || 0])), contactsAll: all,
    sources: top(src), searches: top(sum.q), missed: top(sum.miss), cats: top(sum.c), cities: top(sum.t),
  });
});

app.listen(PORT, () => {
  console.log(`Specteh.KG запущен: http://localhost:${PORT}`);
  console.log(`Режим: ${PROD ? 'рабочий' : 'разработка'}. Админ: ${adminState}`);
  console.log(`Оплата Finik: ${finik.ready() ? (finik.live ? 'подключена' : 'ТЕСТОВЫЙ режим, видит только админ') : MBANK.phone ? 'НЕ подключена, работает перевод в Mbank с проверкой админом (см. README)' : 'НЕ подключена, платные услуги скрыты'}`);
  console.log(`SMS для входа: ${notify.smsReady() ? 'настроены' : 'НЕ настроены (SMS_LOGIN, SMS_PASSWORD, SMS_SENDER в .env)'}`);
  startBot();
  console.log(`Почта для кодов: ${notify.emailReady() ? 'настроена' : 'НЕ настроена (заполните .env)'}`);
});

})(window.__demoRequire, window.__demoProcess, window.__demoBuffer, "/srv");
