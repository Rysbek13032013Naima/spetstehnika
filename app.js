// Specteh.KG — клиентская часть (без фреймворков)
const $app = document.getElementById('app');
let META = null, ME = null;
const IOS_APP = window.Capacitor?.getPlatform?.() === 'ios';
// Платные услуги показываем, только когда их есть чем оплатить (сервер: meta.pay), и никогда — в приложении для iPhone
// Пока Finik в тестовом режиме, оплату видит только админ (ME.payTest)
const testPay = () => !!ME?.payTest;
const canPay = () => !IOS_APP && (!!META?.pay || testPay());
const testNote = () => testPay() ? '<div class="probar">🧪 Тестовый режим Finik: оплату видите только вы</div>' : '';
if (IOS_APP) document.documentElement.classList.add('ios-app');
const state = { q: '', category: '', brand: '', body: '', crane: '', tons: '', unit: '', city: localStorage.getItem('city') || '', deal: '', sort: 'mix', newTab: 'listing', authTab: 'login' };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => Number(n || 0).toLocaleString('ru-RU') + ' сом';
const cat = (id) => META.categories.find((c) => c.id === id) || META.hiddenCategories?.find((c) => c.id === id) || { name: id, icon: '⚙️' };
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 60 ? `${m || 1} мин назад` : m < 1440 ? `${Math.round(m / 60)} ч назад` : `${Math.round(m / 1440)} дн назад`; };
const date = (t) => new Date(t).toLocaleDateString('ru-RU');
const token = () => localStorage.getItem('token');
const visitor = (() => { let v = localStorage.getItem('visitor'); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('visitor', v); } return v; })();
const stars = (avg) => '★★★★★'.slice(0, Math.round(avg)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(avg));
const ratingHtml = (r, small) => r && r.count ? `<span class="rating ${small ? 'sm' : ''}"><span class="stars">${stars(r.avg)}</span> ${r.avg.toFixed(1)} <span class="muted">(${r.count})</span></span>` : `<span class="muted" style="font-size:13px">Нет отзывов</span>`;

function toast(msg, ms = 3000) {
  const t = document.getElementById('toast');
  t.innerHTML = `<div>${esc(msg)}</div>`;
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.innerHTML = ''), ms);
}
async function api(url, opts = {}) {
  const r = await fetch(url, { ...opts, headers: { 'Content-Type': 'application/json', 'X-Visitor': visitor, 'X-Lang': window.I18N?.lang || 'ru', ...(token() ? { Authorization: 'Bearer ' + token() } : {}) }, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(data.error || 'Ошибка'); e.needPro = data.needPro; e.status = r.status; throw e; }
  return data;
}
const ping = (url, body) => fetch(url, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', 'X-Visitor': visitor, ...(token() ? { Authorization: 'Bearer ' + token() } : {}) }, body: JSON.stringify(body) }).catch(() => {});
// Избранное: до входа лежит на устройстве, после входа — в аккаунте
const favs = {
  local() { try { return JSON.parse(localStorage.getItem('favs')) || []; } catch { return []; } },
  ids() { return ME ? ME.favorites || [] : this.local(); },
  has(id) { return this.ids().includes(id); },
  async merge() {
    const mine = this.local();
    if (!mine.length) return;
    try { ME.favorites = await api('/api/favorites', { method: 'POST', body: { ids: mine } }); localStorage.removeItem('favs'); } catch { /* перенесём при следующем входе */ }
  },
  async toggle(id) {
    const on = !this.has(id);
    if (ME) ME.favorites = await api('/api/favorites/' + id, { method: 'POST', body: { on } });
    else localStorage.setItem('favs', JSON.stringify(on ? [id, ...this.local()].slice(0, 100) : this.local().filter((x) => x !== id)));
    return on;
  },
};
const heart = (id) => `<button type="button" class="heart ${favs.has(id) ? 'on' : ''}" data-fav="${id}" aria-label="${favs.has(id) ? 'Убрать из избранного' : 'В избранное'}">${favs.has(id) ? '❤️' : '🤍'}</button>`;
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-fav]');
  if (!b) return;
  e.preventDefault();
  const id = b.dataset.fav;
  try {
    const on = await favs.toggle(id);
    toast(on ? 'Добавлено в избранное' : 'Убрано из избранного');
    document.querySelectorAll(`[data-fav="${id}"]`).forEach((x) => {
      x.classList.toggle('on', on); x.setAttribute('aria-label', on ? 'Убрать из избранного' : 'В избранное');
      if (x.classList.contains('heart')) x.textContent = on ? '❤️' : '🤍'; else x.textContent = on ? '❤️ В избранном' : '🤍 В избранное';
    });
    if (location.hash === '#/favorites' && !on) pageFavorites();
  } catch (err) { toast(err.message); }
});
// Адрес страницы, который можно отправить другому человеку.
// В демо нет сервера, поэтому там только адрес с решёткой. На сайте — обычный: у него есть превью
const pageUrl = (path) => window.__demoRequire ? location.origin + location.pathname + '#' + path : location.origin + path;
// Поделиться: меню телефона, а где его нет — WhatsApp или копирование ссылки
async function share(path, text) {
  const url = pageUrl(path);
  if (navigator.share) {
    try { await navigator.share({ title: 'Specteh.KG', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const m = modal(`<h2 style="margin-top:0">Поделиться</h2><p class="desc" style="margin-top:0">${esc(text)}</p>
    <a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}">Отправить в WhatsApp</a>
    <input readonly value="${esc(url)}" aria-label="Ссылка" style="margin:12px 0"><button type="button" class="btn ghost" data-copy>Скопировать ссылку</button>`);
  m.querySelector('[data-copy]').onclick = async () => {
    const i = m.querySelector('input');
    try { await navigator.clipboard.writeText(url); } catch { i.select(); if (!document.execCommand('copy')) return toast('Выделите и скопируйте ссылку'); }
    m.remove(); toast('Ссылка скопирована');
  };
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-share]'); if (b) share(b.dataset.share, b.dataset.text); });
async function loadMe() {
  if (!token()) return (ME = null);
  try { ME = await api('/api/me'); await favs.merge(); } catch (e) { if (e.status === 401) localStorage.removeItem('token'); ME = null; }
}
function handleErr(e) {
  if (e.needPro && IOS_APP) toast('Достигнут лимит бесплатного тарифа');
  else if (e.needPro) proSheet(e.message);
  else toast(e.message);
}
// Скрытый админом вид остаётся в списке у тех, кто его уже выбрал
const catsWith = (...ids) => [...META.categories, ...(META.hiddenCategories || []).filter((c) => ids.includes(c.id))];
// Выбор техники: обычный select (форма и черновик работают с ним), но список открывается свой, с картинками
const catSelect = (attr, sel, empty) => `<div class="csel"><select ${attr} tabindex="-1">${opts(catsWith(sel).map(({ id, name }) => ({ id, name })), sel, empty)}</select><button type="button" data-csel aria-label="Выберите технику"></button></div>`;
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-csel]');
  if (!b) return;
  const sel = b.parentElement.querySelector('select');
  const m = modal(`<h2 style="margin-top:0">Техника</h2><div class="clist">${[...sel.options].filter((o) => o.value || !sel.required).map((o) => `<button type="button" data-v="${esc(o.value)}" class="${o.value === sel.value ? 'on' : ''}"><img src="${catImg(o.value)}" alt=""><span>${esc(o.text)}</span></button>`).join('')}</div>`);
  m.querySelector('.clist').onclick = (ev) => {
    const v = ev.target.closest('[data-v]');
    if (!v) return;
    sel.value = v.dataset.v; m.remove();
    sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true }));
  };
});
const opts = (arr, sel, empty) => (empty ? `<option value="">${empty}</option>` : '') + arr.map((x) => { const v = x.id ?? x, n = x.name ?? x; return `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc((x.icon ? x.icon + ' ' : '') + n)}</option>`; }).join('');
// Первое сообщение в WhatsApp сразу на двух языках: неизвестно, на каком говорит собеседник.
// В конце — ссылка, чтобы было видно, о каком именно объявлении речь
const WA_TEXT = {
  listing: (title, id) => `Ассалааму алайкум!\nSpecteh.KG сайтындагы «${title}» жарыяңыз боюнча жазып жатам.\n\nПишу по вашему объявлению «${title}» на Specteh.KG.\n\n${pageUrl('/listing/' + id)}`,
  driver: (id) => `Ассалааму алайкум!\nSpecteh.KG сайтынан айдоочу анкетаңызды көрүп жазып жатам.\n\nПишу по вашей анкете водителя на Specteh.KG.\n\n${pageUrl('/driver/' + id)}`,
  offer: (tech, id) => `Ассалааму алайкум!\nSpecteh.KG сайтындагы буйрутмама жооп бериптирсиз, ошол боюнча жазып жатам.\n\nВы откликнулись на мою заявку на Specteh.KG: ${tech}.\n\n${pageUrl('/request/' + id)}`,
  request: (tech, id) => `Ассалааму алайкум!\nSpecteh.KG сайтындагы буйрутмаңыз боюнча жазып жатам.\n\nПишу по вашей заявке на Specteh.KG: ${tech}.\n\n${pageUrl('/request/' + id)}`,
};
const waLink = (p, text) => `https://wa.me/${String(p).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
const fmtPhone = (p) => String(p).replace(/^\+996(\d{3})(\d{3})(\d{3})$/, '+996 $1 $2 $3');
// Номер при вводе: код +996 ставим сами, ноль в начале убираем («0555…» → «+996 555…»), цифры делим по три.
const phoneMask = (value, old = '') => {
  let v = value;
  if (v.includes('+')) v = v.slice(v.lastIndexOf('+'));
  let d = v.replace(/\D/g, '');
  if (v.startsWith('+')) {
    if (!d.startsWith('996')) return '+' + d.slice(0, 15); // номер другой страны
    d = d.slice(3);
  } else if (!d) return '';
  else if (d.length > 9 && !/^(0|996)/.test(d)) return '+' + d.slice(0, 15);
  d = d.replace(/^0+/, '');
  if (d.length > 9 && d.startsWith('996')) d = d.slice(3).replace(/^0+/, '');
  if (!d) return value.length < old.length ? '+996' : '+996 ';
  return '+996 ' + d.slice(0, 9).replace(/(\d{3})(?=\d)/g, '$1 ');
};
// Поле «телефон или email»: начали с цифр — номер с +996, появилась буква или @ — почта.
// raw — что человек набрал на самом деле: для почты вернём его без +996, вместе с нулём («0555aigul@mail.ru»)
const loginMask = (value, old = '', raw = '') => {
  const added = !!old && value.startsWith(old) ? value.slice(old.length) : null;
  if (/[^\d\s()+-]/.test(value)) {
    if (/^\+(9|99|996)?\s*$/.test(old) || old.startsWith('+996 ')) return { text: added !== null ? (raw + added).trim() : value.replace(/^\+996\s/, '').replace(/\s/g, ''), raw: '' };
    return { text: value, raw: '' };
  }
  return { text: phoneMask(value, old), raw: added !== null ? raw + added : value.startsWith('+996') ? value.slice(4).replace(/\D/g, '') : value };
};
const isLogin = (el) => el.autocomplete === 'username' && el.type === 'text';
const isPhone = (el) => el.matches?.('input[type=tel]') || (el.matches?.('input') && isLogin(el));
document.addEventListener('input', (e) => {
  const el = e.target;
  if (!isPhone(el)) return;
  const local = !!el.closest('.telf'), at = el.selectionStart ?? el.value.length, end = at >= el.value.length;
  const left = el.value.slice(0, at).replace(/\D/g, '').length, all = el.value.replace(/\D/g, '').length;
  const login = isLogin(el) && loginMask(el.value, el.dataset.was, el.dataset.raw);
  const next = local ? phoneMask('+996' + el.value.replace(/\D/g, '')).slice(5) : login ? login.text : phoneMask(el.value, el.dataset.was || '');
  if (login) el.dataset.raw = login.raw;
  el.dataset.was = next;
  if (next === el.value) return;
  el.value = next;
  // Правка в середине номера: курсор остаётся у той же цифры
  let pos = next.length;
  if (!end) for (let rest = all - left; pos > 0 && rest > 0;) if (/\d/.test(next[--pos])) rest--;
  try { el.setSelectionRange(pos, pos); } catch { /* */ }
}, true);
document.addEventListener('focusin', (e) => {
  const el = e.target;
  if (!isPhone(el) || el.closest('.telf') || el.readOnly) return;
  if (!el.value) el.value = '+996 ';
  else if (!/[^\d\s()+-]/.test(el.value)) el.value = phoneMask(el.value);
  el.dataset.was = el.value; el.dataset.raw = '';
  setTimeout(() => caretEnd(el));
});
// Нажали в начало поля, где пока только код: курсор ставим после него
const caretEnd = (el) => { if (isPhone(el) && el.value === '+996 ') try { el.setSelectionRange(5, 5); } catch { /* */ } };
document.addEventListener('click', (e) => caretEnd(e.target));
document.addEventListener('focusout', (e) => { const el = e.target; if (isPhone(el) && /^\+(9|99|996)?\s*$/.test(el.value)) el.value = el.dataset.was = ''; });
// Черновики форм: текст не теряется при переходе на другую вкладку или закрытии сайта. Фото помним, пока сайт открыт
const draft = {
  photos: {},
  get(k) { try { return JSON.parse(localStorage.getItem('draft:' + k)) || {}; } catch { return {}; } },
  set(k, v) { try { localStorage.setItem('draft:' + k, JSON.stringify(v)); } catch { /* память браузера заполнена */ } },
  clear(k) { localStorage.removeItem('draft:' + k); delete this.photos[k]; },
  clearAll() { ['listing', 'request', 'driver', 'part', 'needpart'].forEach((k) => this.clear(k)); },
  // extra — то, чего нет в полях формы (аренда или продажа, отмеченная техника)
  bind(k, form, extra = () => ({})) {
    const saved = this.get(k).fields || {};
    for (const [n, v] of Object.entries(saved)) if (form.elements[n]) form.elements[n][form.elements[n].type === 'checkbox' ? 'checked' : 'value'] = v;
    const save = () => this.set(k, { fields: Object.fromEntries([...form.elements].filter((x) => x.name).map((x) => [x.name, x.type === 'checkbox' ? x.checked : x.value])), ...extra() });
    form.addEventListener('input', save); form.addEventListener('change', save);
    return save;
  },
};
const LOGIN_TITLE = 'Войти или создать профиль';
// Окно входа поверх страницы; вошёл — открываем back. page — без входа показать нечего, после закрытия уходим на главную
async function needLogin(back, page) {
  if (await ensureLogin(back)) { if (location.hash === back) route(); else location.hash = back; } else if (page && location.hash === back) location.hash = '#/';
}
const toAccount = (hash, back) => { sessionStorage.setItem('back', back); document.querySelectorAll('.modal').forEach((m) => m.remove()); if (location.hash === hash) route(); else location.hash = hash; };
// Фото: миниатюры, просмотр на весь экран, выбор файлов
const small = (p) => p.startsWith('/uploads/') ? '/thumb/' + p.slice(9) + '.webp' : p; // уменьшенная копия для карточек
const thumbs = (photos) => photos?.length ? `<div class="rphotos">${photos.map((p) => `<img class="zoom" src="${esc(small(p))}" data-full="${esc(p)}" alt="Фото" loading="lazy">`).join('')}</div>` : '';
const arrows = '<button type="button" class="garr prev" aria-label="Предыдущее фото">‹</button><button type="button" class="garr next" aria-label="Следующее фото">›</button>';
// Стрелки ← → на клавиатуре листают открытое фото или галерею объявления
document.addEventListener('keydown', (e) => {
  if (e.target.closest?.('input, textarea, select')) return;
  const box = document.querySelector('.lightbox');
  if (e.key === 'Escape' && box) return box.remove();
  if (document.querySelector('.modal')) return;
  const cls = { ArrowLeft: '.prev', ArrowRight: '.next' }[e.key], b = cls && (box || document).querySelector('.garr' + cls);
  if (b) { e.preventDefault(); b.click(); }
});
document.addEventListener('click', (e) => {
  const img = e.target.closest('img.zoom');
  if (!img) return;
  e.preventDefault();
  const box = document.createElement('div'); box.className = 'lightbox';
  const all = img.closest('.gallery, .rphotos') ? [...img.parentElement.querySelectorAll('img.zoom')] : [img];
  let i = all.indexOf(img);
  box.innerHTML = `<img src="${esc(img.dataset.full || img.src)}" alt=""><button type="button" class="lbx" aria-label="Закрыть">✕</button>${all.length > 1 ? arrows + '<span class="gcount"></span>' : ''}`;
  box.onclick = () => box.remove();
  if (all.length > 1) {
    const go = (d) => { i = (i + d + all.length) % all.length; box.firstChild.src = all[i].dataset.full || all[i].src; box.querySelector('.gcount').textContent = `${i + 1} / ${all.length}`; };
    const turn = (d) => (ev) => { ev.stopPropagation(); go(d); };
    box.querySelector('.prev').onclick = turn(-1); box.querySelector('.next').onclick = turn(1);
    let x = 0, y = 0;
    box.addEventListener('touchstart', (ev) => { x = ev.touches.length === 1 ? ev.touches[0].clientX : NaN; y = ev.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchend', (ev) => { const t = ev.changedTouches[0], dx = t.clientX - x; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(t.clientY - y)) { ev.preventDefault(); go(dx < 0 ? 1 : -1); } });
    go(0);
  }
  document.body.appendChild(box);
});
// Модальное окно (жалоба, удаление аккаунта)
function modal(html) {
  const box = document.createElement('div'); box.className = 'modal';
  box.innerHTML = `<div class="sheet">${html}</div>`;
  box.onclick = (e) => { if (e.target === box) box.remove(); };
  document.body.appendChild(box);
  return box;
}
// ---------- Предложения оплаты: VIP для заявки клиента, PRO для владельца техники ----------
const offerSheet = (title, text, points, price, btn) => modal(`<div class="offer-sheet"><button type="button" class="x" data-x aria-label="Закрыть">✕</button>
  <h2>${title}</h2>${text ? `<p class="muted">${esc(text)}</p>` : ''}
  <ul>${points.map((t) => `<li><span class="ck">✓</span><span>${t}</span></li>`).join('')}</ul>
  <div class="cost">${price}</div><button type="button" class="btn gold" data-go>${btn}</button><button type="button" class="later" data-x>Не сейчас</button></div>`);
const bindOffer = (m, go) => { m.querySelectorAll('[data-x]').forEach((b) => b.onclick = () => m.remove()); m.querySelector('[data-go]').onclick = go; };
const startPay = async (body, m) => {
  try { const r = await api('/api/payments/create', { method: 'POST', body }); m?.remove(); location.hash = '#/pay/' + r.paymentId; } catch (e) { toast(e.message); }
};
function vipSheet(requestId) {
  if (!canPay()) return;
  const v = META.vip;
  const m = offerSheet('Хотите быстрее? Оформите <span class="vip">👑 VIP</span>', '', ['Заявка — в самом верху списка', 'Золотая рамка и значок VIP', `Действует дней: ${v.days}`, 'Для срочных работ'], money(v.price), `Поднять в топ — ${money(v.price)}`);
  bindOffer(m, () => startPay({ requestId }, m));
}
// ТОП для объявления: владелец сам выбирает, на сколько дней
const daysText = (n) => `${n} ${n === 1 ? 'день' : n === 3 ? 'дня' : 'дней'}`;
function topSheet(listingId) {
  if (!canPay()) return;
  const { price, options } = META.top;
  let days = options[0];
  const m = offerSheet('Поднимите объявление в <span class="vip">🔥 ТОП</span>', '', ['Объявление — в самом верху каталога', 'Значок ТОП и яркая рамка', 'Платите только за выбранные дни'], `${money(price)} <small>в день</small>`, '');
  const go = m.querySelector('[data-go]'), box = document.createElement('div');
  box.className = 'day-pick'; m.querySelector('.cost').before(box);
  const draw = () => {
    box.innerHTML = options.map((n) => `<button type="button" data-days="${n}" class="${n === days ? 'on' : ''}"><b>${daysText(n)}</b><span>${money(n * price)}</span></button>`).join('');
    go.textContent = `Поднять в топ — ${money(days * price)}`;
    box.querySelectorAll('[data-days]').forEach((b) => b.onclick = () => { days = +b.dataset.days; draw(); });
  };
  draw();
  bindOffer(m, () => startPay({ listingId, days }, m));
}
function proSheet(text) {
  if (!canPay() || (META.promo && !testPay())) return toast(text);
  const p = META.plans[0];
  const m = offerSheet('Больше клиентов с <span class="vip">⭐ PRO</span>', text, ['Ваши объявления выше остальных', `Активных объявлений: до ${META.pro.listings}`, `Фото в объявлении: до ${META.pro.photos}`, 'Отклики на заявки без ограничений'], `${money(p.price)} <small>в месяц</small>`, 'Подключить PRO');
  bindOffer(m, () => { m.remove(); location.hash = '#/pro'; });
}
const REPORT_REASONS = ['Мошенничество или обман', 'Оскорбления или неприемлемый контент', 'Спам или реклама', 'Неверная информация', 'Другое'];
const reportBtn = (type, rid, label = 'Пожаловаться') => `<button type="button" class="linkbtn" data-report="${type}" data-rid="${rid}">⚠️ ${label}</button>${can('content') && ['listing', 'request', 'driver'].includes(type) ? ` · <button type="button" class="linkbtn" data-modhide="${type}" data-rid="${rid}">🛡 Снять с сайта</button>` : ''}`;
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-report]');
  if (!b) return;
  e.preventDefault();
  if (!ME) return needLogin(location.hash);
  const m = modal(`<h2 style="margin-top:0">Пожаловаться</h2><p class="muted">Модератор проверит жалобу и удалит нарушение. Автор не узнает, кто пожаловался.</p>
    <form id="repf">${REPORT_REASONS.map((r, i) => `<label class="check"><input type="radio" name="reason" value="${esc(r)}" ${i ? '' : 'checked'}> ${esc(r)}</label>`).join('')}
    <textarea name="text" placeholder="Подробнее (необязательно)" style="min-height:70px"></textarea>
    <div class="row" style="margin-top:12px"><button type="button" class="btn ghost" id="repCancel">Отмена</button><button class="btn">Отправить</button></div></form>`);
  m.querySelector('#repCancel').onclick = () => m.remove();
  m.querySelector('#repf').onsubmit = async (ev) => {
    ev.preventDefault(); const f = ev.target;
    try {
      await api('/api/reports', { method: 'POST', body: { type: b.dataset.report, id: b.dataset.rid, reason: f.reason.value + (f.text.value.trim() ? ': ' + f.text.value.trim() : '') } });
      m.remove(); toast('Спасибо! Жалоба отправлена модератору');
    } catch (err) { toast(err.message); }
  };
});
function bindPhotoPicker(boxId, inputId, photos, max, limitMsg) {
  const box = document.getElementById(boxId);
  const draw = () => {
    box.querySelectorAll('.pv').forEach((x) => x.remove());
    box.insertAdjacentHTML('afterbegin', photos.map((p, i) => `<div class="pv"><img src="${p}"><button type="button" data-rm="${i}" aria-label="Убрать фото">✕</button>${photos.length > 1 ? `${i ? '' : '<b class="main">Главное</b>'}<div class="mv"><button type="button" data-mv="${i}" data-to="${i - 1}" aria-label="Фото левее" ${i ? '' : 'disabled'}>‹</button><span>${i + 1}</span><button type="button" data-mv="${i}" data-to="${i + 1}" aria-label="Фото правее" ${i < photos.length - 1 ? '' : 'disabled'}>›</button></div>` : ''}</div>`).join(''));
    box.querySelectorAll('[data-mv]').forEach((b) => b.onclick = () => { const i = +b.dataset.mv, to = +b.dataset.to; [photos[i], photos[to]] = [photos[to], photos[i]]; draw(); });
    box.querySelectorAll('[data-rm]').forEach((b) => b.onclick = () => { photos.splice(+b.dataset.rm, 1); draw(); });
    box.querySelector('.add').style.display = photos.length >= max ? 'none' : '';
  };
  document.getElementById(inputId).onchange = async (e) => {
    for (const f of [...e.target.files]) { if (photos.length >= max) { toast(limitMsg || `Максимум ${max} фото`); break; } photos.push(await resize(f)); }
    e.target.value = ''; draw();
  };
  draw();
}
const statsHtml = (s) => `<div class="stats"><div><b>${s.view}</b><span>👁 смотрели</span></div><div><b>${s.phone}</b><span>📱 открыли номер</span></div><div><b>${s.call}</b><span>📞 позвонили</span></div><div><b>${s.wa}</b><span>💬 написали</span></div></div>`;

// ---------- Пароль: показать/скрыть, подсказки, подтверждение ----------
const PW_RULES = [[(p) => p.length >= 6, 'Не короче 6 символов'], [(p) => /[a-zA-Zа-яА-ЯёЁ]/.test(p), 'Хотя бы одна буква'], [(p) => /\d/.test(p), 'Хотя бы одна цифра']];
const pwField = (name, ph, ac) => `<div class="pw"><input name="${name}" type="password" placeholder="${ph}" autocomplete="${ac}" required><button type="button" class="eye" aria-label="Показать пароль">👁</button></div>`;
function bindEyes() {
  document.querySelectorAll('.eye').forEach((b) => b.onclick = () => {
    const old = b.previousElementSibling, show = old.type === 'password';
    // Пароль, который предложил сам Safari, он держит под точками и в открытом поле. Поэтому ставим новое поле с тем же паролем
    const i = document.createElement('input');
    for (const a of old.attributes) i.setAttribute(a.name, a.value);
    i.type = show ? 'text' : 'password'; i.value = old.value;
    for (const [k, v] of [['autocapitalize', 'off'], ['autocorrect', 'off'], ['spellcheck', 'false']]) i.setAttribute(k, v);
    old.replaceWith(i);
    b.textContent = show ? '🙈' : '👁'; b.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
  });
}
function bindPwHints(f) {
  const box = f.querySelector('.hints');
  const upd = () => {
    const p = f.password.value, p2 = f.password2?.value;
    box.innerHTML = PW_RULES.map(([fn, t]) => `<div class="${fn(p) ? 'ok' : ''}">${fn(p) ? '✓' : '○'} ${t}</div>`).join('') +
      (p2 ? `<div class="${p === p2 ? 'ok' : 'bad'}">${p === p2 ? '✓ Пароли совпадают' : '✕ Пароли не совпадают'}</div>` : '');
  };
  f.addEventListener('input', upd); upd();
}
const pwCheck = (f) => !PW_RULES.every(([fn]) => fn(f.password.value)) ? 'Пароль не подходит: смотрите подсказки под полем' : f.password2 && f.password.value !== f.password2.value ? 'Пароли не совпадают' : null;

// ---------- Карточка объявления ----------
const tonsText = (n) => String(n).replace('.', ',');
const brandTag = (l) => l.brand && l.brand !== 'Другая' ? `<span class="tag notr">${esc(l.brand)}</span>` : '';
const bodyTag = (l) => l.body ? `<span class="tag">${esc(l.body)}</span>` : '';
// Бурение: диаметр бура и глубина
const boreSize = (l) => [...new Set([l.boreFrom, l.boreTo].filter(Boolean))].map(tonsText).join('–');
const boreTag = (l) => (boreSize(l) ? `<span class="tag">⌀ ${boreSize(l)} мм</span>` : '') + (l.boreDepth ? `<span class="tag">Глубина до ${tonsText(l.boreDepth)} м</span>` : '');
const BORE_KEYS = ['boreFrom', 'boreTo', 'boreDepth'];
const boreBody = (f) => Object.fromEntries(BORE_KEYS.map((k) => [k, f.elements[k].value]));
function boreField(l = {}) {
  const inp = (k, ph) => `<input name="${k}" inputmode="decimal" maxlength="7" value="${l[k] ? tonsText(l[k]) : ''}" placeholder="${ph}">`;
  return `<div data-borebox hidden><label>Диаметр бура, мм</label><div class="row">${inp('boreFrom', 'от, например 300')}${inp('boreTo', 'до, например 1500')}</div>
    <label>Глубина бурения, м</label>${inp('boreDepth', 'До скольких метров, например 40')}</div>`;
}
// Манипулятор: тоннаж крана и борта отдельно. Нет craneTons — объявление старое, чей это тоннаж, неизвестно
const tonsTag = (l) => (l.craneTons ? `<span class="tag">Кран ${tonsText(l.craneTons)} т</span>` : '') + (l.tons ? `<span class="tag">${l.craneTons === undefined ? '⚖️' : 'Борт'} ${tonsText(l.tons)} т</span>` : '');
const tonsField = (l = {}) => `<div data-cranebox hidden><label>Сколько поднимает кран, т</label><input name="craneTons" inputmode="decimal" maxlength="10" value="${l.craneTons ? tonsText(l.craneTons) : ''}" placeholder="Необязательно, например 7"></div>
  <label data-tonslabel>Тоннаж, т</label><input name="tons" inputmode="decimal" maxlength="10" value="${l.tons ? tonsText(l.tons) : ''}" placeholder="Необязательно, например 21">`;
const shortTime = (t) => new Date(t).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const topInfo = (l) => l.top ? `<p style="margin:0 0 8px"><span class="vip">🔥 ТОП</span> <span class="muted">Действует до</span> <b>${shortTime(l.topUntil)}</b></p>` : '';
document.addEventListener('click', (e) => { const b = e.target.closest('[data-top]'); if (b) topSheet(b.dataset.top); });
function cardHtml(l) {
  const c = cat(l.category);
  return `<a class="card ${l.ownerPro ? 'pro' : ''} ${l.top ? 'is-top' : ''}" href="#/listing/${l.id}">
    <div class="ph">${l.photos?.[0] ? `<img class="pimg" src="${esc(small(l.photos[0]))}" alt="${esc(l.title)}" loading="lazy" decoding="async">` : `<img class="cimg" src="${catImg(l.category)}" alt="${esc(c.name)}">`}${l.ownerPro ? '<span class="badge">⭐ PRO</span>' : ''}${l.top ? '<span class="vip">🔥 ТОП</span>' : ''}${heart(l.id)}</div>
    <div class="b"><div class="price">${l.price ? money(l.price) : 'Договорная'}${l.priceUnit ? ` <span class="muted">/ ${esc(l.priceUnit)}</span>` : ''}</div>
    <div class="ttl">${esc(l.title)}</div>
    ${l.category === 'part' ? partTags(l) : `<span class="tag">${l.deal === 'sale' ? 'Продажа' : 'Аренда'}</span>`}<span class="tag">📍 ${esc(l.city)}</span>${brandTag(l)}${bodyTag(l)}${tonsTag(l)}${boreTag(l)}
    ${l.ownerRating?.count ? `<div class="rating sm" style="margin-top:4px"><span class="stars">★</span> ${l.ownerRating.avg.toFixed(1)} <span class="muted">(${l.ownerRating.count})</span></div>` : ''}</div></a>`;
}

// ---------- Страницы ----------
// Картинка категории (рисуются в tools/draw-tech.js)
const catImg = (id) => esc((id && cat(id).image) || `cat/${id || 'all'}.svg`);
// Длинные названия переносим по слогам, а не где попало
const tileName = (c) => c.name.split(' (')[0].replace(/^(Асфальто|Траншее|Контейнеро)(?=[а-я])/, '$1\u00AD');
const CATS_SHORT = 7; // сколько видов техники видно на телефоне до «Показать все»
// Марка и тоннаж: кнопки над списком, только те, для которых есть объявления
const TONS = [{ id: 'to15', name: 'до 15 т', ok: (n) => n <= 15 }, { id: 'to25', name: '15–25 т', ok: (n) => n > 15 && n <= 25 }, { id: 'over25', name: 'больше 25 т', ok: (n) => n > 25 }];
const TONS_LIGHT = [{ id: 'to1', name: 'до 1 т', ok: (n) => n <= 1 }, { id: 'to2', name: '1–2 т', ok: (n) => n > 1 && n <= 2 }, { id: 'over2', name: 'больше 2 т', ok: (n) => n > 2 }]; // малые грузовики
const CRANE_TONS = [{ id: 'cr5', name: 'Кран до 5 т', ok: (n) => n <= 5 }, { id: 'cr10', name: 'Кран 5–10 т', ok: (n) => n > 5 && n <= 10 }, { id: 'crover', name: 'Кран больше 10 т', ok: (n) => n > 10 }];
const UNITS = [['час', 'за час'], ['смена', 'за смену'], ['день', 'за день'], ['рейс', 'за рейс'], ['м³', 'за м³'], ['метр', 'за метр'], ['тонна', 'за тонну'], ['sale', 'Продажа']].map(([id, name]) => ({ id, name })); // цены сравниваем только внутри одной единицы
const FILTERS = {
  unit: (l, v) => (l.deal === 'sale' ? 'sale' : l.priceUnit) === v,
  brand: (l, v) => l.brand === v,
  body: (l, v) => l.body === v,
  crane: (l, v) => l.craneTons > 0 && CRANE_TONS.find((x) => x.id === v).ok(l.craneTons),
  tons: (l, v) => l.tons > 0 && [...TONS, ...TONS_LIGHT].find((x) => x.id === v).ok(l.tons),
};
const chipRow = (k, all, arr, cur) => {
  const items = arr.filter((x) => x.n || cur === x.id);
  return items.length ? `<div class="chips">${[{ id: '', name: all }, ...items].map((x) => `<button type="button" class="chip ${cur === x.id ? 'on' : ''}" data-f="${k}" data-v="${esc(x.id)}" aria-pressed="${cur === x.id}"><span>${esc(x.name)}</span>${x.n === undefined ? '' : ` <small>${x.n}</small>`}</button>`).join('')}</div>` : '';
};
const fits = (l, skip) => Object.keys(FILTERS).every((k) => k === skip || !state[k] || FILTERS[k](l, state[k]));
function chipsHtml(list) {
  const row = (k, all, arr) => chipRow(k, all, arr.map((x) => ({ ...x, n: list.filter((l) => fits(l, k) && FILTERS[k](l, x.id)).length })), state[k]);
  const names = META.brands?.[state.category];
  const units = state.unit || new Set(list.map((l) => (l.deal === 'sale' ? 'sale' : l.priceUnit))).size > 1;
  const byUnit = units && ['cheap', 'expensive'].includes(state.sort) ? row('unit', 'Любая цена', UNITS) : '';
  return byUnit + (!names ? '' : row('brand', 'Все марки', same(names)) + row('body', state.category === 'tank' ? 'Любой вид' : 'Любой кузов', same(META.bodies?.[state.category] || [])) + row('crane', 'Любой кран', CRANE_TONS) + row('tons', 'Любой тоннаж', ['porter', 'forklift'].includes(state.category) ? TONS_LIGHT : TONS));
}
// Марка в форме: видна только у техники, где она есть. Популярные сразу, остальные по кнопке
const brandField = (l = {}) => [['brand', 'Марка'], ['body', 'Кузов']].map(([k, name]) => `<div data-pick="${k}" hidden><label>${name}</label><input type="hidden" name="${k}" value="${esc(l[k] || '')}"><div class="pick"></div></div>`).join('');
function bindBrand(form, changed = () => {}) {
  const draws = [['brand', () => META.brands], ['body', () => META.bodies]].map(([k, all]) => {
    const box = form.querySelector(`[data-pick="${k}"]`), pick = box.querySelector('.pick'), val = form.elements[k];
    let open = false;
    const draw = () => {
      const names = all()?.[form.category.value] || [];
      box.hidden = !names.length;
      if (k === 'body') box.querySelector('label').textContent = form.category.value === 'tank' ? 'Вид' : 'Кузов';
      if (!names.includes(val.value)) val.value = '';
      const shown = names.filter((b, i) => open || i < META.brandsShort || b === val.value);
      pick.innerHTML = shown.map((b) => `<button type="button" class="chip ${b === val.value ? 'on' : ''}" data-b="${esc(b)}" aria-pressed="${b === val.value}">${esc(b)}</button>`).join('')
        + (shown.length < names.length ? '<button type="button" class="chip" data-more>Ещё марки ▾</button>' : '');
    };
    pick.onclick = (e) => {
      const b = e.target.closest('.chip'); if (!b) return;
      if ('more' in b.dataset) open = true; else { val.value = val.value === b.dataset.b ? '' : b.dataset.b; changed(); }
      draw();
    };
    return draw;
  });
  const drawAll = () => { draws.forEach((d) => d()); form.querySelector('[data-borebox]').hidden = !META.boreCats?.includes(form.category.value);
    const crane = META.craneCats?.includes(form.category.value);
    form.querySelector('[data-cranebox]').hidden = !crane;
    form.querySelector('[data-tonslabel]').textContent = crane ? 'Сколько везёт борт, т' : 'Тоннаж, т';
    form.tons.placeholder = crane ? 'Необязательно, например 15' : 'Необязательно, например 21'; };
  form.category.addEventListener('change', drawAll);
  drawAll();
  return drawAll;
}
async function pageHome() {
  $app.innerHTML = `<div id="installSlot"></div>${partsSeg()}
    <form class="search" id="sf"><input id="q" type="search" autocomplete="off" placeholder="Кран, яма, мусор…" value="${esc(state.q)}"><button class="btn sm">Найти</button><a class="favlink" href="#/favorites" aria-label="Избранное">❤️</a><div class="sugg" id="sugg" hidden></div></form>
    <div class="cats">${[{ id: '', name: 'Все' }, ...META.categories].map((c) => `<button type="button" class="cat ${state.category === c.id ? 'on' : ''}" data-c="${c.id}"><img src="${catImg(c.id)}" alt=""><span>${esc(tileName(c))}</span></button>`).join('')}</div>
    <button type="button" class="allcats" id="allcats" aria-expanded="false"></button>
    <div class="filters">
      <select id="city">${opts(META.cities, state.city, 'Все города')}</select>
      <select id="deal">${opts([{ id: 'rent', name: 'Аренда' }, { id: 'sale', name: 'Продажа' }], state.deal, 'Аренда и продажа')}</select>
      <select id="sort">${opts([{ id: 'mix', name: 'Рекомендуемые' }, { id: 'new', name: 'Новые' }, { id: 'cheap', name: 'Дешевле' }, { id: 'expensive', name: 'Дороже' }, { id: 'rating', name: 'По рейтингу' }], state.sort)}</select>
    </div>
    <div id="chips"></div>
    <div id="list" class="grid"><div class="muted">Загрузка…</div></div>`;
  let found = [];
  const reload = async () => {
    const p = new URLSearchParams({ q: state.q, category: state.category, city: state.city, deal: state.deal, sort: state.sort });
    found = await api('/api/listings?' + p);
    draw();
  };
  const draw = () => {
    const box = document.getElementById('chips'); if (!box) return;
    box.innerHTML = chipsHtml(found);
    const list = found.filter((l) => fits(l));
    document.getElementById('list').innerHTML = list.length ? list.map(cardHtml).join('')
      : `<div class="empty" style="grid-column:1/-1"><div>🔍</div>Ничего не найдено.<br>Оставьте заявку — владельцы техники сами предложат цену.<br><br><a class="btn sm" href="#/new?t=request">Оставить заявку</a>${state.q ? '<br><br><a class="btn sm ghost" href="#/parts" id="inparts">🔩 Искать в запчастях</a>' : ''}</div>`;
    const inParts = document.getElementById('inparts'); if (inParts) inParts.onclick = () => { pstate.q = state.q; };
  };
  document.getElementById('chips').onclick = (e) => { const b = e.target.closest('[data-f]'); if (b) { state[b.dataset.f] = b.dataset.v; draw(); } };
  document.getElementById('sf').onsubmit = (e) => { e.preventDefault(); state.q = q.value; hideSugg(); q.blur(); reload(); };
  // Видны первые виды и выбранный, остальные — по кнопке (и на телефоне, и на компьютере)
  const tiles = [...document.querySelectorAll('.cat')], all = document.getElementById('allcats');
  let open = false;
  const drawCats = () => {
    const at = tiles.findIndex((x) => x.dataset.c === state.category);
    tiles.forEach((x, i) => { x.classList.toggle('on', i === at); x.classList.toggle('hid', !open && i !== at && i > (at > CATS_SHORT ? CATS_SHORT - 1 : CATS_SHORT)); });
    all.textContent = open ? 'Свернуть ▴' : 'Показать все виды техники ▾'; all.setAttribute('aria-expanded', open);
  };
  const pickCat = (id) => { hideSugg(); q.blur(); state.category = id; state.brand = state.body = state.crane = state.tons = state.unit = ''; open = false; drawCats(); reload(); };
  all.onclick = () => { q.blur(); open = !open; drawCats(); };
  tiles.forEach((x) => x.onclick = () => pickCat(x.dataset.c));
  drawCats();
  // Подсказки: вид техники уже с первой буквы
  const q = document.getElementById('q'), sugg = document.getElementById('sugg');
  let asked = 0, timer;
  const hideSugg = () => { asked++; clearTimeout(timer); sugg.hidden = true; };
  const ask = async () => {
    const n = ++asked, ids = q.value.trim() ? await api('/api/suggest?q=' + encodeURIComponent(q.value)).catch(() => []) : [];
    if (n !== asked) return;
    sugg.innerHTML = ids.map((id) => `<button type="button" data-s="${id}"><img src="${catImg(id)}" alt=""><span>${esc(cat(id).name)}</span></button>`).join('');
    sugg.hidden = !ids.length;
  };
  q.oninput = () => { clearTimeout(timer); if (!q.value.trim()) { hideSugg(); if (state.q) { state.q = ''; reload(); } return; } timer = setTimeout(ask, 120); };
  q.onfocus = () => { if (q.value.trim() && q.value !== state.q) ask(); };
  document.getElementById('sf').addEventListener('focusout', (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setTimeout(hideSugg, 150); });
  document.getElementById('sf').addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return hideSugg();
    if (sugg.hidden || !['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const list = [q, ...sugg.children], i = list.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1);
    e.preventDefault(); list[(i + list.length) % list.length].focus();
  });
  sugg.onmousedown = (e) => e.preventDefault(); // иначе Safari закроет список раньше нажатия
  sugg.onclick = (e) => { const b = e.target.closest('[data-s]'); if (b) { state.q = q.value = ''; hideSugg(); q.blur(); pickCat(b.dataset.s); } };
  ['city', 'deal', 'sort'].forEach((k) => document.getElementById(k).onchange = (e) => { state[k] = e.target.value; if (k !== 'city') state.unit = ''; if (k === 'city') localStorage.setItem('city', state.city); reload(); });
  renderInstall();
  await reload();
}

async function pageListing(id) {
  const l = await api('/api/listings/' + id);
  const c = cat(l.category);
  const gal = l.photos.length ? l.photos.map((p, i) => `<img class="zoom" src="${esc(p)}" alt="${esc(l.title)}${i ? ', ' + (i + 1) : ''}"${i ? ' loading="lazy"' : ''}>`).join('') : `<div class="noimg"><img class="cimg" src="${catImg(l.category)}" alt="${esc(c.name)}"></div>`;
  const priceText = l.price ? money(l.price) + (l.priceUnit ? ' / ' + l.priceUnit : '') : 'Договорная';
  const msg = WA_TEXT.listing(l.title, l.id);
  $app.innerHTML = `
    ${l.active ? '' : '<div class="probar">Объявление снято с публикации. Уточните у владельца, актуально ли оно.</div>'}
    <div class="box">
      <div class="gwrap"><div class="gallery">${gal}</div>${l.photos.length > 1 ? arrows + `<span class="gcount">1 / ${l.photos.length}</span>` : ''}</div>${l.photos.length > 1 ? `<div class="gthumbs">${l.photos.map((p, i) => `<button type="button" class="${i ? '' : 'on'}" aria-label="Фото ${i + 1}"><img src="${esc(small(p))}" alt=""></button>`).join('')}</div>` : ''}
      <h1 style="margin-top:8px">${esc(l.title)}</h1>
      <div class="price" style="font-size:24px">${l.price ? money(l.price) : 'Договорная'}${l.priceUnit ? ` <span class="muted">/ ${esc(l.priceUnit)}</span>` : ''}</div>
      <p><span class="tag">${catIcon(l.category)} ${esc(c.name)}</span>${l.category === 'part' ? partTags(l, true) : `<span class="tag">${l.deal === 'sale' ? 'Продажа' : 'Аренда'}</span>`}<span class="tag">📍 ${esc(l.city)}</span>${brandTag(l)}${bodyTag(l)}${tonsTag(l)}${boreTag(l)}</p>${placeHtml(l.place)}
      <div class="desc">${esc(l.description) || '<span class="muted">Без описания</span>'}</div>
      <p class="muted">${ago(l.createdAt)} · 👁 ${l.views}</p>${l.stats ? '' : reportBtn('listing', l.id)}
    </div>
    <div class="row" style="margin-bottom:12px"><button type="button" class="btn ghost sm" data-fav="${l.id}">${favs.has(l.id) ? '❤️ В избранном' : '🤍 В избранное'}</button><button type="button" class="btn ghost sm" data-share="/listing/${l.id}" data-text="${esc(l.title + ' — ' + priceText)}">↗️ Поделиться</button></div>
    <a class="box seller" href="#/user/${l.ownerId}">
      <div class="ava">👤</div>
      <div style="flex:1"><b>${esc(l.ownerName)}</b> ${l.ownerPro ? '<span class="badge">⭐ PRO</span>' : ''}<div>${ratingHtml(l.ownerRating)}</div></div>
      <span class="muted">Отзывы ›</span></a>
    ${l.stats && l.active && canPay() ? `<div class="box">${topInfo(l)}<button type="button" class="btn gold" data-top="${l.id}">${l.top ? '🔥 Продлить ТОП' : '🔥 Поднять в топ'}</button></div>` : ''}
    ${l.stats ? `<div class="box"><b>Статистика объявления</b>${statsHtml(l.stats)}<a class="btn ghost" href="#/edit-listing/${l.id}" style="margin-top:10px">✏️ Изменить объявление</a></div>` : ''}
    ${callBar}`;
  bindCall('/api/listings/' + l.id, msg);
  bindGallery();
}
// Маленькие фото под большим: нажатие листает, рамка показывает, какое фото открыто
function bindGallery() {
  const g = $app.querySelector('.gallery'), row = $app.querySelector('.gthumbs');
  if (!row) return;
  const btns = [...row.children], wrap = g.parentElement, count = wrap.querySelector('.gcount');
  let at = 0, timer; // at — куда листаем: быстрые нажатия подряд не теряются
  const go = (n) => { at = (n + btns.length) % btns.length; g.scrollTo({ left: at * g.clientWidth, behavior: 'smooth' }); };
  wrap.querySelector('.prev').onclick = () => go(at - 1);
  wrap.querySelector('.next').onclick = () => go(at + 1);
  const mark = () => {
    const n = Math.round(g.scrollLeft / (g.clientWidth || 1));
    clearTimeout(timer); timer = setTimeout(() => { at = Math.round(g.scrollLeft / (g.clientWidth || 1)); }, 150);
    if (btns[n]?.classList.contains('on')) return;
    count.textContent = `${n + 1} / ${btns.length}`;
    btns.forEach((b, i) => b.classList.toggle('on', i === n));
    const b = btns[n];
    if (b) row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.clientWidth) / 2, behavior: 'smooth' });
  };
  g.addEventListener('scroll', mark, { passive: true });
  btns.forEach((b, i) => b.onclick = () => go(i));
}

async function pageFavorites() {
  const { items, gone } = await api('/api/favorites' + (ME ? '' : '?ids=' + favs.local().join(',')));
  $app.innerHTML = `<h1>Избранное</h1>
    ${items.length ? `<div class="grid">${items.map(cardHtml).join('')}</div>` : '<div class="empty"><div>🤍</div>Здесь будет техника, которую вы сохранили.<br>Нажмите на сердечко в объявлении.<br><br><a class="btn sm" href="#/">Смотреть технику</a></div>'}
    ${gone ? `<p class="muted center">Снято с публикации: ${gone}</p>` : ''}
    ${!ME && items.length ? '<p class="muted center">Войдите, чтобы избранное сохранилось в аккаунте</p>' : ''}`;
}
async function pageUser(id) {
  const u = await api('/api/users/' + id);
  const canReview = u.canReview;
  const myReview = u.reviews.find((r) => r.mine);
  $app.innerHTML = `
    <div class="box" style="text-align:center">
      <div style="font-size:56px">👤</div>
      <h1 style="margin:4px 0">${esc(u.name)} ${u.pro ? '<span class="badge">⭐ PRO</span>' : ''}</h1>
      <div class="big-rating">${u.rating.count ? `<span class="stars">${stars(u.rating.avg)}</span> <b>${u.rating.avg.toFixed(1)}</b> <span class="muted">· ${u.rating.count} отзыв(ов)</span>` : '<span class="muted">Пока нет отзывов</span>'}</div>
      <p class="muted">На Specteh.KG с ${date(u.createdAt)}</p>
      ${statsHtml(u.stats)}
      ${ME?.user.id === u.id ? '' : `<div class="row" style="margin-top:12px;justify-content:center;gap:14px">${reportBtn('user', u.id, 'Пожаловаться на пользователя')}
        ${ME ? `<button type="button" class="linkbtn" id="blockBtn">${u.blocked ? '✅ Разблокировать' : '🚫 Заблокировать'}</button>` : ''}</div>
        ${u.blocked ? '<p class="muted">Вы заблокировали этого пользователя: его объявления, заявки и отзывы скрыты от вас.</p>' : ''}`}
    </div>
    ${canReview ? `<form class="box" id="rvf"><b>${myReview ? 'Изменить ваш отзыв' : 'Оставить отзыв'}</b>
      <div class="star-pick" id="sp">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-n="${n}">★</button>`).join('')}</div>
      <textarea name="text" placeholder="Как прошла работа? Приехал вовремя, качество, цена…">${esc(myReview?.text || '')}</textarea>
      <br><button class="btn" style="margin-top:8px">Отправить отзыв</button></form>`
      : !ME ? `<div class="box muted">Чтобы оставить отзыв, <a href="#/profile" style="color:var(--acc2)" onclick="sessionStorage.setItem('back','#/user/${u.id}')">войдите</a></div>` : ME.user.id !== u.id ? '<div class="box muted">Отзыв может оставить только тот, кто звонил, писал или откликался на заявку</div>' : ''}
    <h2>Отзывы</h2>
    ${u.reviews.length ? u.reviews.map((r) => `<div class="box review"><div class="hd"><b>${esc(r.authorName)}</b><span class="stars">${stars(r.rating)}</span></div>
      ${r.text ? `<div class="desc">${esc(r.text)}</div>` : ''}<div class="muted">${date(r.createdAt)}${r.mine || can('content') ? ` · <a href="#" data-delrv="${r.id}" style="color:var(--err)">удалить</a>` : ''}${r.mine ? '' : ' · ' + reportBtn('review', r.id)}</div></div>`).join('') : '<div class="box muted">Отзывов пока нет</div>'}
    <h2>Объявления (${u.listings.length})</h2><div class="grid">${u.listings.map(cardHtml).join('') || '<div class="muted">Нет активных объявлений</div>'}</div>`;
  if (canReview) {
    let rating = myReview?.rating || 0;
    const paint = () => document.querySelectorAll('#sp button').forEach((b) => b.classList.toggle('on', +b.dataset.n <= rating));
    document.querySelectorAll('#sp button').forEach((b) => b.onclick = () => { rating = +b.dataset.n; paint(); });
    paint();
    document.getElementById('rvf').onsubmit = async (e) => {
      e.preventDefault();
      if (!rating) return toast('Поставьте оценку — нажмите на звёзды');
      try { await api(`/api/users/${u.id}/reviews`, { method: 'POST', body: { rating, text: e.target.text.value } }); toast('Спасибо за отзыв!'); pageUser(u.id); } catch (err) { toast(err.message); }
    };
  }
  const bb = document.getElementById('blockBtn');
  if (bb) bb.onclick = async () => {
    if (!u.blocked && !confirm(`Заблокировать «${u.name}»? Вы больше не увидите его объявления, заявки и отзывы.`)) return;
    try { const r = await api(`/api/users/${u.id}/block`, { method: 'POST' }); toast(r.blocked ? 'Пользователь заблокирован' : 'Пользователь разблокирован'); pageUser(u.id); } catch (err) { toast(err.message); }
  };
  document.querySelectorAll('[data-delrv]').forEach((a) => a.onclick = async (e) => { e.preventDefault(); if (confirm('Удалить отзыв?')) { await api('/api/reviews/' + a.dataset.delrv, { method: 'DELETE' }); pageUser(u.id); } });
}

async function pageRequests() {
  $app.innerHTML = `
    <div class="hero"><h1>Заявки клиентов</h1><p>Клиент пишет, что нужно, и свою цену. Владельцы техники откликаются со своим предложением.</p>
    <a class="btn" href="#/new?t=request">+ Оставить заявку</a></div>
    <div class="seg" id="rkind">${[['', 'Все'], ['tech', '🚜 Техника'], ['part', '🔩 Запчасти']].map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('')}</div>
    <div class="filters">${catSelect('id="rc"', state.category, 'Вся техника')}<select id="rcity">${opts(META.cities, state.city, 'Все города')}</select></div>
    <div id="rl"><div class="muted">Загрузка…</div></div>`;
  const reload = async () => {
    const k = state.reqKind || '', all = await api('/api/requests?' + new URLSearchParams({ city: state.city }));
    const list = all.filter((r) => (!k || (r.category === 'part') === (k === 'part')) && (!state.category || r.category === state.category || r.fitCat === state.category));
    document.querySelectorAll('#rkind button').forEach((b) => b.classList.toggle('on', b.dataset.k === k));
    document.querySelector('.hero .btn').href = '#/new?t=' + (k === 'part' ? 'needpart' : 'request');
    document.getElementById('rl').innerHTML = list.length ? list.map(reqHtml).join('') : '<div class="empty"><div>📋</div>Пока нет открытых заявок</div>';
    bindOffers(reload);
  };
  document.querySelectorAll('#rkind button').forEach((b) => b.onclick = () => { state.reqKind = b.dataset.k; reload(); });
  document.getElementById('rc').onchange = (e) => { state.category = e.target.value; reload(); };
  document.getElementById('rcity').onchange = (e) => { state.city = e.target.value; localStorage.setItem('city', state.city); reload(); };
  await reload();
}
// Одна заявка: сюда ведёт ссылка из WhatsApp
async function pageRequest(id) {
  const r = await api('/api/requests/' + id);
  $app.innerHTML = `<h1>Заявка клиента</h1>${r.status === 'open' && !r.expired ? '' : '<div class="probar">Заявка закрыта</div>'}${reqHtml(r)}<a class="btn ghost" href="#/requests">Все заявки</a>`;
  bindOffers(() => pageRequest(id), '#/request/' + id);
}
// Есть ли WhatsApp, узнать по номеру нельзя, поэтому спрашиваем клиента
const waField = (noWa) => `<label class="check" style="margin:14px 0 0"><input type="checkbox" name="wa" ${noWa ? '' : 'checked'}> На этом номере есть WhatsApp</label>`;
function reqHtml(r) {
  const c = cat(r.category);
  let action = '';
  if (r.mine) action = `<p class="muted">Это ваша заявка · откликов: ${r.offersCount}. <a href="#/profile" style="color:var(--acc2)">Смотреть отклики</a></p>`;
  else if (r.chosen === 'other') action = '<p class="muted">Клиент выбрал другого исполнителя.</p>';
  else if (r.myOffer) action = `${r.chosen === 'me' ? '<div class="okbar">🎉 Клиент выбрал вас! Свяжитесь с ним.</div>' : r.status !== 'open' ? '<p class="muted">Клиент закрыл заявку.</p>' : ''}${r.status !== 'open' ? (r.myOffer.price ? `<p class="muted">Ваша цена: ${money(r.myOffer.price)}</p>` : '') : `<p class="muted">${r.myOffer.price ? `✅ Вы предложили ${money(r.myOffer.price)}. Клиент свяжется с вами.` : '✅ Вы откликнулись. Клиент свяжется с вами.'}</p>`}${r.myOffer.comment ? `<div class="desc muted">${esc(r.myOffer.comment)}</div>` : ''}${r.phone ? `<div class="row rcall"><a class="btn green sm" href="tel:${esc(r.phone)}">📞 Позвонить</a>${r.noWa ? '' : `<a class="btn wa sm" target="_blank" rel="noopener" href="${esc(waLink(r.phone, WA_TEXT.request(c.name, r.id)))}">WhatsApp</a>`}</div>` : ''}`;
  else action = `<form class="offer-f" data-id="${r.id}" style="margin-top:10px"><input name="comment" maxlength="300" placeholder="${r.category === 'part' ? 'Есть в наличии, новая, отправлю сегодня…' : 'Приеду завтра, доставка включена…'}" aria-label="Комментарий к отклику" style="margin-bottom:8px"><div class="row"><input name="price" type="number" inputmode="numeric" placeholder="Ваша цена, сом" value="${r.budget || ''}" required><button class="btn sm dark">Откликнуться</button></div></form>`;
  return `<div class="req ${r.vip ? 'is-vip' : ''}"><div class="hd"><span><b class="cname">${catIcon(r.category)} ${esc(c.name)}</b>${r.vip ? ' <span class="vip">👑 VIP</span>' : ''}</span><span class="muted">${ago(r.createdAt)}</span></div>
    <div class="desc">${esc(r.description)}</div>${thumbs(r.photos)}
    <p style="margin:8px 0">${r.category === 'part' ? partTags(r, true) + brandTag(r) : ''}<span class="tag">📍 ${esc(r.city)}</span>${r.date ? `<span class="tag">🗓 ${esc(r.date)}</span>` : ''}<span class="tag">Откликов: ${r.offersCount}</span></p>${placeHtml(r.place)}
    <div class="muted" style="font-size:13px">Клиент: <a href="#/user/${r.ownerId}">${esc(r.ownerName)}</a> ${r.phoneOk ? '<span class="vbadge">✅ Номер подтверждён</span> ' : ''}${r.ownerRating.count ? `<span class="stars">★</span> ${r.ownerRating.avg.toFixed(1)}` : ''}${r.mine ? '' : ' · ' + reportBtn('request', r.id)}</div>
    <div class="price">${r.budget ? 'Бюджет: ' + money(r.budget) : 'Цена — по предложению'}</div>${action}</div>`;
}
function bindOffers(reload, back = '#/requests') {
  document.querySelectorAll('.offer-f').forEach((f) => f.onsubmit = async (e) => {
    e.preventDefault();
    if (!ME && !(await ensureLogin(back, 'Чтобы откликнуться, введите номер телефона. Клиент увидит его и сможет позвонить.'))) return;
    try { await api(`/api/requests/${f.dataset.id}/offers`, { method: 'POST', body: { price: f.price.value, comment: f.comment.value } }); toast('Отклик отправлен! Теперь можно позвонить клиенту'); reload(); await loadMe(); }
    catch (err) { handleErr(err); }
  });
}

const bindTabs = () => document.querySelectorAll('.seg [data-t]').forEach((b) => b.onclick = () => { state.newTab = b.dataset.t; history.replaceState(history.state, '', '#/new'); pageNew(new URLSearchParams()); });
async function pageNew(params) {
  if (params.get('t')) state.newTab = ['request', 'driver', 'part', 'needpart'].includes(params.get('t')) ? params.get('t') : 'listing';
  const t = state.newTab;
  const city = state.city || META.cities[0];
  let html = `<h1>Подать</h1><div class="seg seg3"><button data-t="listing" class="${t === 'listing' ? 'on' : ''}">Есть техника</button><button data-t="request" class="${t === 'request' ? 'on' : ''}">Нужна техника</button><button data-t="driver" class="${t === 'driver' ? 'on' : ''}">Я водитель</button></div><div class="seg seg3"><button data-t="part" class="${t === 'part' ? 'on' : ''}">🔩 Продаю запчасть</button><button data-t="needpart" class="${t === 'needpart' ? 'on' : ''}">🔍 Ищу запчасть</button></div>`;
  // Заявку заполняют без входа, номер спросим при отправке. Для объявления и анкеты номер нужен сразу
  if (t === 'needpart') return pagePartRequest(html);
  if (!ME && t !== 'request') {
    const [what, icon] = t === 'driver' ? ['заполнить анкету водителя', '👷'] : t === 'part' ? ['подать объявление', '🔩'] : ['подать объявление', '🚜'];
    $app.innerHTML = html + `<div class="box center guest"><div class="ic">${icon}</div><p>Чтобы ${what}, войдите или создайте профиль. Это бесплатно.</p><button type="button" class="btn" id="enter">${LOGIN_TITLE}</button></div>`; bindTabs();
    const enter = async () => { if (await ensureLogin('#/new?t=' + t, `Чтобы ${what}, введите номер телефона. Это бесплатно.`)) pageNew(new URLSearchParams()); };
    document.getElementById('enter').onclick = enter;
    return void enter();
  }
  if (t === 'driver') return pageDriverForm(html, city);
  if (t === 'part') return pagePartForm(html);
  if (t === 'listing') {
    const left = ME.limits.listings - ME.usage.listings;
    if (!ME.user.pro && canPay()) html += `<div class="probar"><span>Бесплатно: ${ME.limits.listings} объявление, до ${ME.limits.photos} фото. С PRO — без ограничений и в топе поиска.</span><a class="btn sm" href="#/pro">PRO</a></div>`;
    html += `<form id="lf" class="box">
      <div class="seg" style="margin:0"><button type="button" data-d="rent" class="on">Сдаю в аренду</button><button type="button" data-d="sale">Продаю</button></div>
      <label>Фото (до ${ME.limits.photos})</label><div class="photos" id="ph"><label class="add">＋<input type="file" accept="image/*" multiple hidden id="pf"></label></div>${photoBtn()}
      <label>Название *</label><input name="title" maxlength="100" placeholder="Например: Экскаватор JCB 3CX с оператором" required>
      <div class="row"><div><label>Техника *</label>${catSelect('name="category" required', '', 'Выберите')}</div><div><label>Город *</label><select name="city">${opts(META.cities, city)}</select></div></div>
      ${brandField()}${boreField()}${tonsField()}
      ${placeField(null, ...PLACE_LISTING)}
      <div class="row"><div><label>Цена, сом</label><input name="price" type="number" inputmode="numeric" placeholder="0 = договорная"></div>
      <div id="unitw"><label>За</label><select name="priceUnit">${opts(['час', 'смена', 'день', 'рейс', 'м³', 'метр', 'тонна'], 'час')}</select></div></div>
      <label>Описание</label><textarea name="description" placeholder="Характеристики, год, с оператором или без, условия"></textarea>${describeBtn()}
      <label>Телефон для связи</label><input name="phone" type="tel" value="${esc(ME.user.phone)}">
      <br><button class="btn" ${left <= 0 ? 'disabled' : ''}>Опубликовать</button>
      ${left <= 0 ? `<p class="muted">Лимит объявлений исчерпан.${!canPay() ? '' : ' <a href="#/pro" style="color:var(--acc2)">Подключите PRO</a> или'} Снимите старое объявление в профиле.</p>` : ''}
    </form>`;
  } else {
    html += `<form id="rf" class="box">
      <p class="muted" style="margin-top:0">Опишите задачу и предложите цену — владельцы техники откликнутся, вы выберете лучшее предложение.</p>
      <div class="row"><div><label>Какая техника *</label>${catSelect('name="category" required', '', 'Выберите')}</div><div><label>Город *</label><select name="city">${opts(META.cities, city)}</select></div></div>
      ${placeField(null, ...PLACE_REQUEST)}
      <label>Что нужно сделать *</label><textarea name="description" required placeholder="Например: выкопать траншею 30 м, вывезти грунт"></textarea>
      ${whenField()}
      <label>Ваша цена, сом</label><input name="budget" type="number" inputmode="numeric" placeholder="Необязательно">
      <label>Фото места работ (до ${META.requestPhotos})</label>
      <p class="hint">📸 Сфотографируйте грунт, мусор, место, где копать, или материал. Так исполнители заранее увидят объём работ и назовут точную цену.</p>
      <div class="photos" id="rph"><label class="add">＋<input type="file" accept="image/*" multiple hidden id="rpf"></label></div>
      ${ME ? `<label>Телефон</label><input name="phone" type="tel" value="${esc(ME.user.phone)}">` : ''}
      ${waField()}
      <br><button class="btn">Отправить заявку</button></form>`;
  }
  $app.innerHTML = html;
  bindTabs();

  if (t === 'listing') {
    let deal = draft.get('listing').deal === 'sale' ? 'sale' : 'rent';
    const photos = (draft.photos.listing ||= []);
    const setDeal = (d) => { deal = d; document.querySelectorAll('[data-d]').forEach((x) => x.classList.toggle('on', x.dataset.d === d)); document.getElementById('unitw').style.display = d === 'sale' ? 'none' : ''; };
    const saveDraft = draft.bind('listing', document.getElementById('lf'), () => ({ deal }));
    document.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => { setDeal(b.dataset.d); saveDraft(); });
    setDeal(deal);
    const drawBrand = bindBrand(document.getElementById('lf'), saveDraft);
    bindHelper(document.getElementById('lf'), () => deal, photos, () => { drawBrand(); saveDraft(); });
    bindPlace(document.getElementById('lf'), true, saveDraft);
    bindPhotoPicker('ph', 'pf', photos, ME.limits.photos, `Максимум ${ME.limits.photos} фото` + (ME.user.pro ? '' : ' (с PRO — 10)'));
    document.getElementById('lf').onsubmit = async (e) => {
      e.preventDefault(); const f = e.target, btn = f.querySelector('button.btn:not([type])'); btn.disabled = true; btn.textContent = 'Публикуем…';
      try {
        const l = await api('/api/listings', { method: 'POST', body: { deal, title: f.title.value, category: f.category.value, city: f.city.value, price: f.price.value, priceUnit: f.priceUnit.value, tons: f.tons.value, craneTons: f.craneTons.value, brand: f.brand.value, body: f.body.value, ...boreBody(f), description: f.description.value, phone: f.phone.value, place: readPlace(f), photos } });
        draft.clear('listing'); toast('Объявление опубликовано!'); await loadMe(); location.hash = '#/listing/' + l.id;
        setTimeout(() => topSheet(l.id), 900);
      } catch (err) { handleErr(err); btn.disabled = false; btn.textContent = 'Опубликовать'; }
    };
  } else {
    const photos = (draft.photos.request ||= []);
    bindPhotoPicker('rph', 'rpf', photos, META.requestPhotos);
    const saveDraft = draft.bind('request', document.getElementById('rf'));
    bindPlace(document.getElementById('rf'), true, saveDraft); bindWhen(document.getElementById('rf'), saveDraft);
    document.getElementById('rf').onsubmit = async (e) => {
      e.preventDefault(); const f = e.target, btn = f.querySelector('button.btn:not([type])');
      if (!ME && !(await ensureLogin('#/new?t=request', 'Заявка готова. Введите номер телефона, на него придут ответы владельцев техники.'))) return;
      btn.disabled = true; btn.textContent = 'Отправляем…';
      try { const nr = await api('/api/requests', { method: 'POST', body: { category: f.category.value, city: f.city.value, description: f.description.value, date: f.date.value, budget: f.budget.value, phone: f.phone?.value, noWa: !f.wa.checked, place: readPlace(f), photos } }); draft.clear('request'); toast('Заявка отправлена! Ждите откликов'); location.hash = '#/profile'; setTimeout(() => vipSheet(nr.id), 900); }
      catch (err) { handleErr(err); btn.disabled = false; btn.textContent = 'Отправить заявку'; }
    };
  }
}
// ---------- Когда: календарь и время телефона. На сервер уходит понятный текст: «чт, 17 декабря, 09:00» ----------
const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const two = (n) => String(n).padStart(2, '0');
const toLocal = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`;
const whenText = (d) => `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}, ${two(d.getHours())}:${two(d.getMinutes())}`;
const WHEN_QUICK = [['Как можно скорее', '⚡ Как можно скорее'], ['По договорённости', 'По договорённости']];
const whenField = (value) => `<label>Когда</label><input type="hidden" name="date" value="${esc(value || '')}">
  <div class="when"><span class="whent"></span><input type="datetime-local" aria-label="Выберите дату и время"><button type="button" class="whenx" aria-label="Очистить" hidden>✕</button></div>
  <div class="pick" style="margin-top:8px">${WHEN_QUICK.map(([v, n]) => `<button type="button" class="chip" data-when="${v}">${n}</button>`).join('')}</div>`;
// Дата из готового текста, чтобы календарь открылся на ней
function whenDate(text) {
  const m = /(\d+) ([а-я]+), (\d\d?):(\d\d)$/.exec(text), month = m ? MONTHS.indexOf(m[2]) : -1;
  if (month < 0) return null;
  const n = new Date(), d = new Date(n.getFullYear(), month, +m[1], +m[3], +m[4]);
  if (d < n - 60 * 864e5) d.setFullYear(d.getFullYear() + 1);
  return d;
}
function bindWhen(form, changed = () => {}) {
  const box = form.querySelector('.when'), inp = box.querySelector('input'), text = box.querySelector('.whent'), x = box.querySelector('.whenx');
  const chips = form.querySelectorAll('[data-when]');
  const show = () => {
    const v = form.date.value;
    text.textContent = v || 'Выберите дату и время'; box.classList.toggle('empty', !v); x.hidden = !v;
    chips.forEach((c) => c.classList.toggle('on', c.dataset.when === v));
  };
  const set = (v) => { form.date.value = v; show(); changed(); };
  const start = whenDate(form.date.value);
  if (start) inp.value = toLocal(start);
  inp.onclick = () => {
    const n = new Date(); inp.min = toLocal(new Date(n.getFullYear(), n.getMonth(), n.getDate()));
    // Пусто — предлагаем завтра в 9:00, остаётся поправить
    if (!inp.value) { inp.value = toLocal(new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 9)); set(whenText(new Date(inp.value))); }
    try { inp.showPicker(); } catch { /* телефон открывает календарь сам */ }
  };
  inp.oninput = () => { if (inp.value) set(whenText(new Date(inp.value))); };
  inp.onchange = () => {
    if (!inp.value || new Date(inp.value) >= new Date(new Date().toDateString())) return;
    inp.value = ''; set(''); toast('Эта дата уже прошла. Выберите другую');
  };
  x.onclick = () => { inp.value = ''; set(''); };
  chips.forEach((c) => c.onclick = () => { inp.value = ''; set(form.date.value === c.dataset.when ? '' : c.dataset.when); });
  show();
}
// ---------- Место: определить, поправить адрес, поставить точку ----------
const mapUrl = (p, extra = '') => `map.html?lat=${p.lat}&lng=${p.lng}${p.approx ? '&approx=1' : ''}${extra}`;
// Показ места в объявлении и заявке. Карта грузится только по нажатию, чтобы не тратить трафик
const placeHtml = (p) => !p ? '' : `<div class="place">${p.address ? `<div class="desc">📍 ${esc(p.address)}</div>` : ''}${p.lat != null ? `<button type="button" class="linkb" data-map="${esc(mapUrl(p))}">🗺 ${p.approx ? 'Примерное место на карте' : 'Показать на карте'}</button>${p.approx ? '' : ` <a class="linkb" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}">Маршрут</a>`}` : ''}</div>`;
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-map]');
  if (b) b.closest('.place').insertAdjacentHTML('beforeend', `<iframe class="map" src="${esc(b.dataset.map)}" title="Карта"></iframe>`), b.remove();
});
const placeField = (p, label, hint) => `<label>${label}</label><input name="address" maxlength="150" value="${esc(p?.address || '')}" placeholder="Например: Ак-Жар, ул. 28, дом 7">
  <input type="hidden" name="point" value="${p?.lat != null ? p.lat + ',' + p.lng : ''}">
  <div class="helper"><button type="button" class="btn sm ghost" data-here>📍 Моё место</button><button type="button" class="btn sm ghost" data-onmap>🗺 На карте</button><button type="button" class="linkb" data-nopoint hidden>Убрать точку</button></div>
  <div data-mapbox></div><p class="muted" style="margin:6px 0 0;font-size:12px">${hint}</p>`;
const PLACE_LISTING = ['Где техника', 'Адрес увидят все. Точку на карте показываем примерно, без точного дома.'], PLACE_REQUEST = ['Где работать', 'Адрес увидят все. Точное место на карте увидит тот, кто откликнулся.'];
const readPlace = (f) => { const [lat, lng] = f.point.value ? f.point.value.split(',').map(Number) : []; return { address: f.address.value, lat, lng }; };
function bindPlace(form, isNew, changed = () => {}) {
  const box = form.querySelector('[data-mapbox]'), here = form.querySelector('[data-here]'), no = form.querySelector('[data-nopoint]');
  const frame = (url) => { box.innerHTML = `<iframe class="map" src="${esc(url)}" title="Карта"></iframe><p class="muted" style="margin:6px 0 0;font-size:12px">Нажмите на карту или передвиньте точку</p>`; };
  const draw = () => {
    const p = readPlace(form); no.hidden = p.lat == null;
    if (p.lat != null) frame(mapUrl(p, '&edit=1')); else box.innerHTML = '';
  };
  const setPoint = async (lat, lng, redraw) => {
    form.point.value = lat + ',' + lng; no.hidden = false; changed();
    if (redraw) draw();
    const r = await api(`/api/geo?lat=${lat}&lng=${lng}`).catch((e) => { toast(e.message); form.point.value = ''; draw(); changed(); });
    if (!r) return;
    if (r.address) form.address.value = r.address; else toast('Место отмечено. Напишите адрес');
    if (r.city) form.city.value = r.city;
    changed();
  };
  const locate = (quiet) => {
    const fail = () => { here.disabled = false; here.textContent = '📍 Моё место'; if (!quiet) toast('Не получилось определить место. Напишите адрес или отметьте на карте'); };
    if (!navigator.geolocation) return fail();
    here.disabled = true; here.textContent = 'Определяем…';
    navigator.geolocation.getCurrentPosition(async (g) => {
      await setPoint(+g.coords.latitude.toFixed(6), +g.coords.longitude.toFixed(6), true);
      here.disabled = false; here.textContent = '📍 Моё место';
    }, fail, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  };
  here.onclick = () => locate(false);
  form.querySelector('[data-onmap]').onclick = () => { if (form.point.value) return draw(); const [a, b] = META.cityPoints[form.city.value]; frame(`map.html?edit=1&clat=${a}&clng=${b}`); };
  no.onclick = () => { form.point.value = ''; draw(); changed(); };
  const onMsg = (e) => {
    if (!form.isConnected) return window.removeEventListener('message', onMsg);
    if (e.origin !== location.origin || e.source !== box.querySelector('iframe')?.contentWindow) return;
    try { const m = JSON.parse(e.data); if (m.type === 'map-point') setPoint(m.lat, m.lng, false); } catch { /* чужое сообщение */ }
  };
  window.addEventListener('message', onMsg);
  draw();
  // Человек уже разрешал геолокацию — в новой форме место появляется само
  if (isNew && !form.address.value && !form.point.value) navigator.permissions?.query({ name: 'geolocation' }).then((p) => p.state === 'granted' && form.isConnected && locate(true), () => {});
}
// ---------- Связь: позвонить и написать можно без регистрации ----------
const callBar = '<div class="sticky-call" id="call"><button type="button" class="btn green" data-go="call">📞 Позвонить</button><button type="button" class="btn wa" data-go="wa">WhatsApp</button></div>';
function bindCall(url, msg) {
  let phone = '';
  document.querySelectorAll('#call [data-go]').forEach((b) => b.onclick = async () => {
    const type = b.dataset.go;
    try {
      const first = !phone;
      if (first) phone = (await api(url + '/phone', { method: 'POST' })).phone;
      const callBtn = document.querySelector('#call [data-go="call"]');
      if (!callBtn) return; // пока грузился номер, человек ушёл со страницы
      callBtn.innerHTML = '📞 <span class="notr">' + esc(fmtPhone(phone)) + '</span>';
      // С компьютера не звонят: по первому нажатию просто показываем номер
      if (type === 'call' && first && matchMedia('(hover: hover)').matches) return;
      ping(url + '/event', { type });
      location.href = type === 'call' ? 'tel:' + phone : waLink(phone, msg);
    } catch (e) { toast(e.message); }
  });
}
// ---------- Вход по номеру. SMS подключены: номер → код → имя новым. Не подключены: номер → пароль или новый профиль ----------
function authBox(box, done, { lead = '', back = '#/profile' } = {}) {
  let phone = '', timer;
  const stepPhone = () => {
    clearInterval(timer);
    box.innerHTML = `<form novalidate><h2 style="margin-top:0">${LOGIN_TITLE}</h2>${lead ? `<p class="muted" style="margin-top:0">${lead}</p>` : ''}
      <label>Номер телефона</label><div class="telf"><span class="notr">🇰🇬 +996</span><input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="555 123 456" value="${esc(phone)}" aria-label="Номер телефона"></div>
      <button class="btn" style="margin-top:14px">Продолжить</button>
      <p class="muted center" style="font-size:12px">Нажимая «Продолжить», вы принимаете <a href="terms.html" target="_blank">правила площадки</a> и <a href="privacy.html" target="_blank">политику конфиденциальности</a></p>
      <p class="center" style="margin:0"><button type="button" class="linkb" data-pw>${META.sms ? 'Войти по паролю' : 'Войти по email'}</button></p></form>`;
    const f = box.querySelector('form'), go = f.querySelector('.btn'); f.phone.focus({ preventScroll: true });
    const ready = () => go.classList.toggle('wait', f.phone.value.replace(/\D/g, '').length < 9); // бледная, пока номер неполный
    f.phone.addEventListener('input', ready); ready();
    box.querySelector('[data-pw]').onclick = () => { state.authTab = 'login'; state.byPassword = true; toAccount('#/profile', back); };
    f.onsubmit = async (e) => {
      e.preventDefault(); phone = f.phone.value.trim();
      if (phone.replace(/\D/g, '').length < 9) return toast('Введите номер полностью: 9 цифр');
      const btn = f.querySelector('.btn'); btn.disabled = true;
      try {
        const { next } = await api('/api/auth/check', { method: 'POST', body: { phone } });
        if (next === 'password') stepPassword(); else if (next === 'register') stepRegister();
        else stepCode(await api('/api/auth/code', { method: 'POST', body: { phone } }));
      } catch (err) { toast(err.message); btn.disabled = false; }
    };
  };
  const stepCode = (r) => {
    box.innerHTML = `<form novalidate><h2 style="margin-top:0">Введите код</h2><p class="muted" style="margin-top:0">Мы отправили SMS с кодом на номер <b class="notr" style="white-space:nowrap">${esc(fmtPhone(r.to))}</b></p>
      ${r.devCode ? `<div class="probar">Тестовый режим, SMS не отправлена: код <b>${r.devCode}</b></div>` : ''}
      <input class="codef" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="4" placeholder="••••" aria-label="Код из SMS">
      <button class="btn" style="margin-top:14px">Подтвердить</button>
      <p class="center" style="margin-bottom:0"><button type="button" class="linkb" data-again disabled></button> · <button type="button" class="linkb" data-back>Изменить номер</button></p></form>`;
    const f = box.querySelector('form'), again = box.querySelector('[data-again]'); f.code.focus({ preventScroll: true });
    const until = Date.now() + 60e3; let busy = false;
    const tick = () => {
      const s = Math.ceil((until - Date.now()) / 1000);
      again.disabled = s > 0; again.textContent = s > 0 ? `Отправить снова через ${s} с` : 'Отправить снова';
      if (s <= 0 || !box.isConnected) clearInterval(timer);
    };
    clearInterval(timer); timer = setInterval(tick, 1000); tick();
    box.querySelector('[data-back]').onclick = stepPhone;
    again.onclick = async () => { again.disabled = true; try { stepCode(await api('/api/auth/code', { method: 'POST', body: { phone } })); toast('Код отправлен снова'); } catch (err) { toast(err.message); again.disabled = false; } };
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (busy) return;
      if (!/^\d{4}$/.test(f.code.value.trim())) return toast('Введите 4 цифры кода');
      busy = true;
      try {
        const res = await api('/api/auth/code-login', { method: 'POST', body: { phone, code: f.code.value } });
        clearInterval(timer); localStorage.setItem('token', res.token); await loadMe();
        if (res.isNew) stepName(res); else done(res);
      } catch (err) { toast(err.message); f.code.value = ''; f.code.focus(); }
      busy = false;
    };
    f.code.oninput = () => { if (/^\d{4}$/.test(f.code.value)) f.requestSubmit(); };
  };
  const full = () => '+996 ' + phone;
  const whose = () => `<p class="muted" style="margin:0"><b class="notr" style="white-space:nowrap">${esc(full())}</b> · <button type="button" class="linkb" data-back>Изменить номер</button></p>
    <input class="forpw" type="text" autocomplete="username" value="${esc(full())}" readonly tabindex="-1" aria-hidden="true">`; // чтобы браузер сохранил пароль вместе с номером
  // Отправка шага с паролем: вошли — продолжаем то, что человек делал
  const enter = (f, url, body) => async (e) => {
    e.preventDefault(); const b = body(); if (!b) return;
    const btn = f.querySelector('.btn'); btn.disabled = true;
    try { const res = await api(url, { method: 'POST', body: { phone: full(), ...b } }); localStorage.setItem('token', res.token); await loadMe(); done(res); } catch (err) { toast(err.message); btn.disabled = false; }
  };
  const stepPassword = () => {
    box.innerHTML = `<form novalidate><h2 style="margin-top:0">Введите пароль</h2>${whose()}
      <label>Пароль</label>${pwField('password', 'Ваш пароль', 'current-password')}
      <button type="button" class="linkb" data-forgot>Забыли пароль?</button>
      <button class="btn" style="margin-top:8px">Войти</button></form>`;
    const f = box.querySelector('form'); bindEyes(); f.password.focus({ preventScroll: true });
    box.querySelector('[data-back]').onclick = stepPhone;
    box.querySelector('[data-forgot]').onclick = () => { state.resetLogin = full(); toAccount('#/reset', back); };
    f.onsubmit = enter(f, '/api/auth/login', () => f.password.value ? { password: f.password.value } : toast('Введите пароль'));
  };
  const stepRegister = () => {
    box.innerHTML = `<form novalidate><h2 style="margin-top:0">Создайте профиль</h2>${whose()}
      <label>Имя</label><input name="name" maxlength="60" autocomplete="name" placeholder="Как к вам обращаться">
      <label>Email</label><input name="email" type="email" placeholder="you@mail.com" autocomplete="email"><div class="muted" style="font-size:13px;margin-top:4px">Сюда придёт код, если забудете пароль</div>
      <label>Пароль</label>${pwField('password', 'Придумайте пароль', 'new-password')}<div class="hints"></div>
      <button class="btn" style="margin-top:14px">Создать профиль</button></form>`;
    const f = box.querySelector('form'); bindEyes(); bindPwHints(f); f.elements.name.focus({ preventScroll: true });
    box.querySelector('[data-back]').onclick = stepPhone;
    f.onsubmit = enter(f, '/api/auth/register', () => {
      const name = f.elements.name.value.trim(), email = f.email.value.trim();
      if (!name) return toast('Укажите имя');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast('Укажите email — на него придёт код, если забудете пароль');
      const err = pwCheck(f); if (err) return toast(err);
      return { name, email, password: f.password.value, agree: true }; // согласие — под кнопкой «Продолжить»
    });
  };
  const stepName = (res) => {
    box.innerHTML = `<form novalidate><h2 style="margin-top:0">Номер подтверждён ✅</h2><label>Как к вам обращаться?</label><input name="name" maxlength="60" autocomplete="name" placeholder="Ваше имя">
      <button class="btn" style="margin-top:14px">Продолжить</button></form>`;
    const f = box.querySelector('form'); f.name.focus?.({ preventScroll: true });
    f.onsubmit = async (e) => {
      e.preventDefault(); const name = f.elements.name.value.trim();
      if (!name) return toast('Укажите имя');
      try { res.user = await api('/api/me', { method: 'POST', body: { name } }); await loadMe(); done(res); } catch (err) { toast(err.message); }
    };
  };
  stepPhone();
}
// Действие требует входа: спрашиваем номер прямо здесь и продолжаем. true — человек вошёл
function ensureLogin(back, lead = 'Введите номер телефона. Если профиля ещё нет, создадим его за минуту.') {
  if (ME) return Promise.resolve(true);
  document.querySelectorAll('.modal.login').forEach((m) => m.remove());
  return new Promise((ok) => {
    const m = modal('<button type="button" class="x" aria-label="Закрыть">✕</button><div></div>');
    // Закрыли окно после кода, но до имени — человек уже вошёл
    new MutationObserver((_, o) => { if (!m.isConnected) { o.disconnect(); ok(!!ME); } }).observe(document.body, { childList: true });
    m.querySelector('.x').onclick = () => m.remove();
    m.classList.add('login'); m.querySelector('.sheet').classList.add('login-sheet');
    authBox(m.querySelector('.sheet > div'), () => m.remove(), { lead, back });
  });
}
// ---------- Редактирование своего объявления и заявки ----------
// Помощь с объявлением: вид техники подбирается по названию, описание пишется по кнопке
const describeBtn = () => `<div class="helper"><button type="button" class="btn sm ghost" data-describe>✨ Написать описание</button><button type="button" class="linkb" data-undo hidden>Вернуть мой текст</button></div>${META.ai ? '<p class="muted" style="margin:6px 0 0;font-size:12px">Текст пишет ИИ Google по данным объявления. Телефон ему не передаём.</p>' : ''}`;
const photoBtn = () => META.ai ? '<div class="helper"><button type="button" class="btn sm ghost" data-byphoto>✨ Заполнить по фото</button></div><p class="muted" style="margin:6px 0 0;font-size:12px">ИИ Google посмотрит первое фото и заполнит название, технику и описание.</p>' : '';
function bindHelper(form, getDeal, photos, changed = () => {}) {
  let chosen = !!form.category.value, timer; // выбрал сам человек — не меняем
  form.category.addEventListener('change', () => { chosen = true; });
  form.title.addEventListener('input', () => {
    clearTimeout(timer);
    if (chosen) return;
    timer = setTimeout(async () => {
      const r = await api('/api/guess-category?title=' + encodeURIComponent(form.title.value)).catch(() => null);
      if (r?.category && !chosen) { form.category.value = r.category; changed(); }
    }, 500);
  });
  const btn = form.querySelector('[data-describe]'), undo = form.querySelector('[data-undo]'), area = form.description;
  let before = '';
  const fill = async (b, photo) => {
    const label = b.textContent;
    b.disabled = true; b.textContent = photo ? 'Смотрим фото…' : 'Пишем…';
    try {
      const notes = area.value;
      const r = await api('/api/describe', { method: 'POST', body: { title: form.title.value, category: chosen ? form.category.value : '', deal: getDeal(), city: form.city.value, price: form.price.value, priceUnit: form.priceUnit.value, tons: form.tons.value, craneTons: form.craneTons.value, ...boreBody(form), body: form.elements.body.value, notes, photo } });
      before = notes; undo.hidden = !before.trim();
      area.value = r.description; area.style.height = 'auto'; area.style.height = area.scrollHeight + 4 + 'px';
      if (!form.title.value.trim()) form.title.value = r.title;
      if (r.category && !chosen) form.category.value = r.category;
      changed(); toast('Готово. Проверьте текст и дополните: год, состояние, условия');
    } catch (e) { handleErr(e); }
    b.disabled = false; b.textContent = label;
  };
  btn.onclick = () => {
    if (!form.title.value.trim()) { toast('Сначала укажите название'); return form.title.focus(); }
    fill(btn);
  };
  const byPhoto = form.querySelector('[data-byphoto]');
  if (byPhoto) byPhoto.onclick = () => photos.length ? fill(byPhoto, photos[0]) : toast('Сначала добавьте фото');
  undo.onclick = () => { area.value = before; undo.hidden = true; changed(); };
}
async function pageEditListing(id) {
  if (!ME) return void needLogin('#/edit-listing/' + id, true);
  const l = await api('/api/listings/' + id);
  if (!l.stats) return ($app.innerHTML = '<div class="empty"><div>🔒</div>Можно изменить только своё объявление</div>');
  if (l.category === 'part') return pagePartForm('<h1>Изменить объявление</h1>', l);
  let deal = l.deal;
  const photos = [...l.photos];
  $app.innerHTML = `<h1>Изменить объявление</h1><form id="lf" class="box">
    <div class="seg" style="margin:0"><button type="button" data-d="rent" class="${deal === 'rent' ? 'on' : ''}">Сдаю в аренду</button><button type="button" data-d="sale" class="${deal === 'sale' ? 'on' : ''}">Продаю</button></div>
    <label>Фото (до ${Math.max(ME.limits.photos, l.photos.length)})</label><div class="photos" id="ph"><label class="add">＋<input type="file" accept="image/*" multiple hidden id="pf"></label></div>${photoBtn()}
    <label>Название *</label><input name="title" maxlength="100" value="${esc(l.title)}" required>
    <div class="row"><div><label>Техника *</label>${catSelect('name="category"', l.category)}</div><div><label>Город *</label><select name="city">${opts(META.cities, l.city)}</select></div></div>
    ${brandField(l)}${boreField(l)}${tonsField(l)}
    ${placeField(l.place, ...PLACE_LISTING)}
    <div class="row"><div><label>Цена, сом</label><input name="price" type="number" inputmode="numeric" value="${l.price || ''}" placeholder="0 = договорная"></div>
    <div id="unitw" style="${deal === 'sale' ? 'display:none' : ''}"><label>За</label><select name="priceUnit">${opts(['час', 'смена', 'день', 'рейс', 'м³', 'метр', 'тонна'], l.priceUnit || 'час')}</select></div></div>
    <label>Описание</label><textarea name="description">${esc(l.description)}</textarea>${describeBtn()}
    <label>Телефон для связи</label><input name="phone" type="tel" value="${esc(l.phone || ME.user.phone)}">
    <br><div class="row"><a class="btn ghost" href="#/profile">Отмена</a><button class="btn">Сохранить изменения</button></div></form>`;
  document.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => { deal = b.dataset.d; document.querySelectorAll('[data-d]').forEach((x) => x.classList.toggle('on', x === b)); document.getElementById('unitw').style.display = deal === 'sale' ? 'none' : ''; });
  bindPhotoPicker('ph', 'pf', photos, Math.max(ME.limits.photos, l.photos.length));
  bindHelper(document.getElementById('lf'), () => deal, photos, bindBrand(document.getElementById('lf')));
  bindPlace(document.getElementById('lf'));
  document.getElementById('lf').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target;
    try {
      await api(`/api/listings/${id}/edit`, { method: 'POST', body: { deal, title: f.title.value, category: f.category.value, city: f.city.value, price: f.price.value, priceUnit: f.priceUnit.value, tons: f.tons.value, craneTons: f.craneTons.value, brand: f.brand.value, body: f.body.value, ...boreBody(f), description: f.description.value, phone: f.phone.value, place: readPlace(f), photos } });
      toast('Изменения сохранены'); location.hash = '#/listing/' + id;
    } catch (err) { handleErr(err); }
  };
}
async function pageEditRequest(id) {
  if (!ME) return void needLogin('#/edit-request/' + id, true);
  const r = await api('/api/my/requests/' + id);
  if (r.status !== 'open') return ($app.innerHTML = '<div class="empty"><div>🔒</div>Закрытую заявку изменить нельзя</div>');
  if (r.category === 'part') return pagePartRequest('<h1>Изменить заявку</h1>', r);
  const photos = [...(r.photos || [])];
  $app.innerHTML = `<h1>Изменить заявку</h1><form id="rf" class="box">
    <div class="row"><div><label>Какая техника *</label>${catSelect('name="category"', r.category)}</div><div><label>Город *</label><select name="city">${opts(META.cities, r.city)}</select></div></div>
    ${placeField(r.place, ...PLACE_REQUEST)}
    <label>Что нужно сделать *</label><textarea name="description" required>${esc(r.description)}</textarea>
    ${whenField(r.date)}
    <label>Ваша цена, сом</label><input name="budget" type="number" inputmode="numeric" value="${r.budget || ''}" placeholder="Необязательно">
    <label>Фото места работ (до ${META.requestPhotos})</label>
    <div class="photos" id="rph"><label class="add">＋<input type="file" accept="image/*" multiple hidden id="rpf"></label></div>
    <label>Телефон</label><input name="phone" type="tel" value="${esc(r.phone || ME.user.phone)}">
    ${waField(r.noWa)}
    <br><div class="row"><a class="btn ghost" href="#/profile">Отмена</a><button class="btn">Сохранить изменения</button></div></form>`;
  bindPhotoPicker('rph', 'rpf', photos, META.requestPhotos);
  bindPlace(document.getElementById('rf')); bindWhen(document.getElementById('rf'));
  document.getElementById('rf').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target;
    try {
      await api(`/api/requests/${id}/edit`, { method: 'POST', body: { category: f.category.value, city: f.city.value, description: f.description.value, date: f.date.value, budget: f.budget.value, phone: f.phone.value, noWa: !f.wa.checked, place: readPlace(f), photos } });
      toast('Изменения сохранены'); location.hash = '#/profile';
    } catch (err) { handleErr(err); }
  };
}

// ---------- Запчасти: объявления и заявки с category 'part' ----------
const partsSeg = (on) => `<div class="seg"><button type="button" data-go="#/" class="${on ? '' : 'on'}">🚜 Техника</button><button type="button" data-go="#/parts" class="${on ? 'on' : ''}">🔩 Запчасти</button></div>`;
document.addEventListener('click', (e) => { const b = e.target.closest('[data-go^="#/"]'); if (b && location.hash !== b.dataset.go) location.hash = b.dataset.go; });
const partTags = (l, full) => [l.cond, full && l.origin, full && l.partGroup, l.fitCat && cat(l.fitCat).name].filter(Boolean).map((x) => `<span class="tag">${esc(x)}</span>`).join('') + (full && l.partNo ? `<span class="tag notr">№ ${esc(l.partNo)}</span>` : '');
const pstate = { q: '', fitCat: '', sort: 'mix', partGroup: '', cond: '', brand: '' };
const same = (arr) => arr.map((x) => ({ id: x, name: x }));
async function pageParts() {
  $app.innerHTML = `${partsSeg(true)}
    <form class="search" id="sf"><input id="q" type="search" autocomplete="off" placeholder="Название или номер" value="${esc(pstate.q)}"><button class="btn sm">Найти</button><a class="favlink" href="#/favorites" aria-label="Избранное">❤️</a></form>
    <div class="row" style="margin-bottom:12px"><a class="btn sm" href="#/new?t=needpart">🔍 Ищу запчасть</a><a class="btn sm ghost" href="#/new?t=part">+ Продать запчасть</a></div>
    <div class="filters">${catSelect('id="pfit"', pstate.fitCat, 'Вся техника')}<select id="city">${opts(META.cities, state.city, 'Все города')}</select>
      <select id="sort">${opts([{ id: 'mix', name: 'Рекомендуемые' }, { id: 'new', name: 'Новые' }, { id: 'cheap', name: 'Дешевле' }, { id: 'expensive', name: 'Дороже' }, { id: 'rating', name: 'По рейтингу' }], pstate.sort)}</select></div>
    <div id="chips"></div>
    <div id="list" class="grid"><div class="muted">Загрузка…</div></div>`;
  let found = [];
  const KEYS = ['partGroup', 'cond', 'brand'];
  // Запчасть без указанной техники подходит к любой, поэтому при выборе техники её тоже показываем
  const ok = (l, skip) => (!pstate.fitCat || !l.fitCat || l.fitCat === pstate.fitCat) && KEYS.every((k) => k === skip || !pstate[k] || l[k] === pstate[k]);
  const draw = () => {
    const box = document.getElementById('chips'); if (!box) return;
    const row = (k, all, arr) => chipRow(k, all, arr.map((x) => ({ ...x, n: found.filter((l) => ok(l, k) && l[k] === x.id).length })), pstate[k]);
    box.innerHTML = row('partGroup', 'Все запчасти', same(META.parts.groups)) + row('cond', 'Новые и б/у', same(META.parts.conds)) + row('brand', 'Все марки', same(META.brands.part));
    const list = found.filter((l) => ok(l));
    document.getElementById('list').innerHTML = list.length ? list.map(cardHtml).join('')
      : '<div class="empty" style="grid-column:1/-1"><div>🔩</div>Такой запчасти пока нет.<br>Напишите, что ищете, и продавцы ответят сами.<br><br><a class="btn sm" href="#/new?t=needpart">Ищу запчасть</a></div>';
  };
  const reload = async () => { found = await api('/api/listings?' + new URLSearchParams({ category: 'part', q: pstate.q, city: state.city, sort: pstate.sort })); draw(); };
  const q = document.getElementById('q');
  document.getElementById('chips').onclick = (e) => { const b = e.target.closest('[data-f]'); if (b) { pstate[b.dataset.f] = b.dataset.v; draw(); } };
  document.getElementById('sf').onsubmit = (e) => { e.preventDefault(); pstate.q = q.value; q.blur(); reload(); };
  q.oninput = () => { if (!q.value.trim() && pstate.q) { pstate.q = ''; reload(); } };
  document.getElementById('pfit').onchange = (e) => { pstate.fitCat = e.target.value; draw(); };
  document.getElementById('city').onchange = (e) => { state.city = e.target.value; localStorage.setItem('city', state.city); reload(); };
  document.getElementById('sort').onchange = (e) => { pstate.sort = e.target.value; reload(); };
  await reload();
}
// Марки зависят от техники: для экскаватора одни, для самосвала другие. Выбранную раньше марку не теряем
const partBrands = (fit, v) => { const a = META.brands[fit] || META.brands.part; return opts(v && !a.includes(v) ? [v, ...a] : a, v, 'Любая марка'); };
const partFields = (l, need) => `
  <div class="row"><div><label>Для какой техники</label>${catSelect('name="fitCat"', l.fitCat || '', 'Любая техника')}</div><div><label>Марка техники</label><select name="brand">${partBrands(l.fitCat, l.brand)}</select></div></div>
  <div class="row"><div><label>${need ? 'Раздел' : 'Раздел *'}</label><select name="partGroup" ${need ? '' : 'required'}>${opts(META.parts.groups, l.partGroup, need ? 'Не знаю' : 'Выберите')}</select></div><div><label>Номер детали</label><input name="partNo" maxlength="40" autocomplete="off" value="${esc(l.partNo || '')}" placeholder="Если знаете"></div></div>`;
const partBody = (f) => ({ category: 'part', ...Object.fromEntries(['fitCat', 'brand', 'partGroup', 'partNo', 'cond', 'origin'].filter((k) => f.elements[k]).map((k) => [k, f.elements[k].value])) });
const bindPart = (f) => f.fitCat.addEventListener('change', () => { f.brand.innerHTML = partBrands(f.fitCat.value, f.brand.value); });
// Продаю запчасть: новое объявление (l нет) или правка своего
function pagePartForm(head, l) {
  const x = l || {}, max = Math.max(ME.limits.photos, x.photos?.length || 0), left = l ? 1 : ME.limits.listings - ME.usage.listings;
  const photos = l ? [...l.photos] : (draft.photos.part ||= []);
  $app.innerHTML = head + `<form id="pf1" class="box">
    <label style="margin-top:0">Фото (до ${max})</label><div class="photos" id="ph"><label class="add">＋<input type="file" accept="image/*" multiple hidden id="pf"></label></div>
    <label>Название *</label><input name="title" maxlength="100" value="${esc(x.title || '')}" placeholder="Например: Гидронасос Komatsu PC200" required>
    <div class="row"><div><label>Состояние *</label><select name="cond" required>${opts(META.parts.conds, x.cond, 'Выберите')}</select></div><div><label>Оригинал или аналог</label><select name="origin">${opts(META.parts.origins, x.origin, 'Не указано')}</select></div></div>
    ${partFields(x)}
    <div class="row"><div><label>Цена, сом</label><input name="price" type="number" inputmode="numeric" value="${x.price || ''}" placeholder="0 = договорная"></div><div><label>Город *</label><select name="city">${opts(META.cities, x.city || state.city || META.cities[0])}</select></div></div>
    ${placeField(x.place, 'Где забрать', PLACE_LISTING[1])}
    <label>Описание</label><textarea name="description" placeholder="Для каких моделей подходит, состояние, доставка">${esc(x.description || '')}</textarea>
    <label>Телефон для связи</label><input name="phone" type="tel" value="${esc(x.phone || ME.user.phone)}">
    <br>${l ? '<div class="row"><a class="btn ghost" href="#/profile">Отмена</a><button class="btn">Сохранить изменения</button></div>' : `<button class="btn" ${left <= 0 ? 'disabled' : ''}>Опубликовать</button>${left <= 0 ? '<p class="muted">Лимит объявлений исчерпан. Снимите старое объявление в профиле.</p>' : ''}`}</form>`;
  if (!l) bindTabs();
  const form = document.getElementById('pf1'), save = l ? () => {} : draft.bind('part', form);
  bindPart(form); bindPlace(form, !l, save);
  bindPhotoPicker('ph', 'pf', photos, max);
  form.onsubmit = async (e) => {
    e.preventDefault(); const f = e.target, btn = f.querySelector('button.btn:not([type])'), name = btn.textContent; btn.disabled = true; btn.textContent = l ? 'Сохраняем…' : 'Публикуем…';
    try {
      const r = await api(l ? `/api/listings/${l.id}/edit` : '/api/listings', { method: 'POST', body: { ...partBody(f), title: f.title.value, city: f.city.value, price: f.price.value, description: f.description.value, phone: f.phone.value, place: readPlace(f), photos } });
      if (!l) { draft.clear('part'); await loadMe(); setTimeout(() => topSheet(r.id), 900); }
      toast(l ? 'Изменения сохранены' : 'Объявление опубликовано!'); location.hash = '#/listing/' + r.id;
    } catch (err) { handleErr(err); btn.disabled = false; btn.textContent = name; }
  };
}
// Ищу запчасть: новая заявка (r нет) или правка своей
function pagePartRequest(head, r) {
  const x = r || {}, photos = r ? [...(r.photos || [])] : (draft.photos.needpart ||= []);
  $app.innerHTML = head + `<form id="pr1" class="box">
    ${r ? '' : '<p class="muted" style="margin-top:0">Напишите, какая запчасть нужна. Продавцы увидят заявку и предложат свою цену.</p>'}
    <label>Какая запчасть нужна *</label><textarea name="description" required placeholder="Например: гидронасос на Komatsu PC200-8, можно б/у">${esc(x.description || '')}</textarea>
    <label>Фото (до ${META.requestPhotos})</label><p class="hint">📸 Сфотографируйте старую деталь и номер на ней, а также табличку техники. Так продавец точно поймёт, что подойдёт.</p>
    <div class="photos" id="rph"><label class="add">＋<input type="file" accept="image/*" multiple hidden id="rpf"></label></div>
    ${partFields(x, true)}
    <div class="row"><div><label>Ваша цена, сом</label><input name="budget" type="number" inputmode="numeric" value="${x.budget || ''}" placeholder="Необязательно"></div><div><label>Город *</label><select name="city">${opts(META.cities, x.city || state.city || META.cities[0])}</select></div></div>
    ${ME ? `<label>Телефон</label><input name="phone" type="tel" value="${esc(x.phone || ME.user.phone)}">` : ''}
    ${waField(x.noWa)}
    <br>${r ? '<div class="row"><a class="btn ghost" href="#/profile">Отмена</a><button class="btn">Сохранить изменения</button></div>' : '<button class="btn">Отправить заявку</button>'}</form>`;
  if (!r) bindTabs();
  const form = document.getElementById('pr1');
  if (!r) draft.bind('needpart', form);
  bindPart(form);
  bindPhotoPicker('rph', 'rpf', photos, META.requestPhotos);
  form.onsubmit = async (e) => {
    e.preventDefault(); const f = e.target, btn = f.querySelector('button.btn:not([type])'), name = btn.textContent;
    if (!ME && !(await ensureLogin('#/new?t=needpart', 'Заявка готова. Введите номер телефона, на него придут ответы продавцов.'))) return;
    btn.disabled = true; btn.textContent = 'Отправляем…';
    try {
      const nr = await api(r ? `/api/requests/${r.id}/edit` : '/api/requests', { method: 'POST', body: { ...partBody(f), description: f.description.value, city: f.city.value, budget: f.budget.value, phone: f.phone?.value, noWa: !f.wa.checked, photos } });
      if (!r) { draft.clear('needpart'); setTimeout(() => vipSheet(nr.id), 900); }
      toast(r ? 'Изменения сохранены' : 'Заявка отправлена! Ждите откликов'); location.hash = '#/profile';
    } catch (err) { handleErr(err); btn.disabled = false; btn.textContent = name; }
  };
}

// ---------- Водители ----------
const EXP_OPTS = [{ id: '', name: 'Любой стаж' }, { id: '1', name: 'Стаж от 1 года' }, { id: '3', name: 'от 3 лет' }, { id: '5', name: 'от 5 лет' }, { id: '10', name: 'от 10 лет' }];
const years = (n) => n === 0 ? 'менее года' : `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'год' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'года' : 'лет'}`;
const catIcon = (id) => `<img class="cic" src="${catImg(id)}" alt="">`;
const avatar = (d, cls = 'dava') => d.photo ? `<div class="${cls}" style="background-image:url('${esc(small(d.photo))}')"></div>` : `<div class="${cls}">👷</div>`;
const DOC_STATUS = { pending: '⏳ Документы на проверке', verified: '✅ Документы проверены', rejected: '❌ Документы не приняты' };
const verifiedBadge = (d) => d.docsStatus === 'verified' ? '<span class="vbadge">✅ Документы проверены</span>' : '';
const salaryText = (d) => d.salary ? `${money(d.salary)} <span class="muted">/ ${esc(d.salaryUnit)}</span>` : 'Оплата договорная';

function driverCard(d) {
  return `<a class="dcard ${d.ownerPro ? 'pro' : ''}" href="#/driver/${d.id}">
    ${avatar(d)}
    <div class="in"><div class="nm"><b>${esc(d.name)}</b>${d.ownerPro ? ' <span class="badge">⭐ PRO</span>' : ''}</div>
      ${verifiedBadge(d)}
      <div class="exp">Стаж: <b>${years(d.experience)}</b> · 📍 ${esc(d.city)}</div>
      <div class="muted cats1">${d.categories.map((c) => `<span>${esc(cat(c).name)}</span>`).join(', ')}</div>
      <div>${d.licenses.map((l) => `<span class="tag">${esc(l)}</span>`).join('')}</div>
      <div class="price" style="font-size:15px">${salaryText(d)}</div>
      ${d.rating.count ? `<div class="rating sm"><span class="stars">★</span> ${d.rating.avg.toFixed(1)} <span class="muted">(${d.rating.count})</span></div>` : ''}</div></a>`;
}

async function pageDrivers() {
  state.minExp ??= '';
  $app.innerHTML = `
    <div class="hero"><h1>👷 Водители и машинисты</h1><p>Ищете водителя самосвала, машиниста экскаватора или крановщика? Смотрите стаж, опыт и отзывы — звоните напрямую.</p>
    <a class="btn" href="#/new?t=driver">+ Я водитель — добавить анкету</a></div>
    <div class="filters">${catSelect('id="dc"', state.category, 'Вся техника')}<select id="dcity">${opts(META.cities, state.city, 'Все города')}</select><select id="dexp">${opts(EXP_OPTS, state.minExp)}</select></div>
    <label class="check"><input type="checkbox" id="dver" ${state.verified ? 'checked' : ''}> ✅ Только с проверенными документами</label>
    <div id="dl"><div class="muted">Загрузка…</div></div>`;
  const reload = async () => {
    const list = await api('/api/drivers?' + new URLSearchParams({ category: state.category, city: state.city, minExp: state.minExp, verified: state.verified ? '1' : '' }));
    document.getElementById('dl').innerHTML = list.length ? list.map(driverCard).join('')
      : '<div class="empty"><div>👷</div>Пока нет водителей по этим условиям.<br>Попробуйте другой город или стаж.</div>';
  };
  document.getElementById('dc').onchange = (e) => { state.category = e.target.value; reload(); };
  document.getElementById('dcity').onchange = (e) => { state.city = e.target.value; localStorage.setItem('city', state.city); reload(); };
  document.getElementById('dexp').onchange = (e) => { state.minExp = e.target.value; reload(); };
  document.getElementById('dver').onchange = (e) => { state.verified = e.target.checked; reload(); };
  await reload();
}

async function pageDriver(id) {
  const d = await api('/api/drivers/' + id);
  const msg = WA_TEXT.driver(d.id);
  $app.innerHTML = `
    <div class="box">
      <div style="display:flex;gap:14px;align-items:center">${avatar(d, 'dava big')}
        <div><h1 style="margin:0">${esc(d.name)}</h1>${d.ownerPro ? '<span class="badge">⭐ PRO</span> ' : ''}${d.active ? '' : '<span class="tag">Анкета скрыта</span>'}
        <div>${ratingHtml(d.rating)}</div><div class="muted">📍 ${esc(d.city)}</div>${verifiedBadge(d)}</div></div>
      <div class="dinfo">
        <div><span>Стаж</span><b>${years(d.experience)}</b></div>
        <div><span>График</span><b>${esc(d.schedule)}</b></div>
        <div><span>Оплата</span><b>${salaryText(d)}</b></div>
      </div>
      <h3>Права и удостоверения</h3><p>${d.licenses.map((l) => `<span class="tag">${esc(l)}</span>`).join('')}</p>
      <h3>Техника</h3><p>${d.categories.map((c) => `<span class="tag">${catIcon(c)} ${esc(cat(c).name)}</span>`).join('')}</p>
      <h3>Опыт работы</h3><div class="desc">${esc(d.about)}</div>
      ${d.docTypes.length && (d.docsStatus === 'verified' || d.mine) ? `<h3>Документы</h3>
        <div class="docstat ${d.docsStatus}">${DOC_STATUS[d.docsStatus] || ''}${d.mine && d.docsStatus === 'rejected' && d.docsReason ? ': ' + esc(d.docsReason) : ''}</div>
        <ul class="doclist">${d.docTypes.map((t) => `<li>${d.docsStatus === 'verified' ? '✅' : '📄'} ${esc(t)}</li>`).join('')}</ul>
        ${d.docsStatus === 'verified' ? '<p class="muted" style="font-size:12px">Документы проверил администратор Specteh.KG. Сами фото документов не публикуются.</p>' : ''}` : ''}
      <p class="muted">Анкета от ${date(d.createdAt)} · 👁 ${d.views}</p>${d.mine ? '' : reportBtn('driver', d.id)}
    </div>
    <button type="button" class="btn ghost sm" style="width:100%;margin-bottom:12px" data-share="/driver/${d.id}" data-text="${esc(d.name + ' — водитель, стаж ' + years(d.experience) + ', ' + d.city)}">↗️ Поделиться</button>
    <a class="box seller" href="#/user/${d.ownerId}"><div class="ava">⭐</div><div style="flex:1"><b>Отзывы о водителе</b><div>${ratingHtml(d.rating)}</div></div><span class="muted">Открыть ›</span></a>
    ${d.mine ? `<div class="box"><b>Статистика анкеты</b>${statsHtml(d.stats)}<a class="btn ghost" href="#/new?t=driver" style="margin-top:10px">✏️ Изменить анкету</a></div>` : ''}
    ${callBar}`;
  bindCall('/api/drivers/' + d.id, msg);
}

// Анкета водителя: стаж, опыт, права и техника — обязательны
async function pageDriverForm(head, city) {
  const d = await api('/api/my/driver');
  const dr = draft.get('driver');
  const sel = { categories: new Set(dr.categories || d?.categories || []), licenses: new Set(dr.licenses || d?.licenses || []) };
  const chips = (key, items) => `<div class="pick" data-key="${key}">${items.map((x) => { const v = x.id ?? x; return `<span class="chip ${sel[key].has(v) ? 'on' : ''}" data-v="${esc(v)}">${key === 'categories' ? catIcon(v) : ''}${esc(x.name ?? x)}</span>`; }).join('')}</div>`;
  $app.innerHTML = head + `<form id="df" class="box">
    <div class="probar" style="margin-top:0"><span>📋 <b>Требования к анкете:</b> укажите стаж, опишите опыт, отметьте права и технику. Заказчики видят анкету и звонят вам напрямую — бесплатно.</span></div>
    ${d ? `<p class="muted">У вас уже есть анкета — здесь можно её изменить. ${d.active ? '🟢 Видна заказчикам' : '⚪ Скрыта'}</p>` : ''}
    <label>Имя *</label><input name="name" maxlength="60" value="${esc(d?.name || ME.user.name)}" required>
    <label>Город *</label><select name="city">${opts(META.cities, d?.city || city)}</select>
    <label>На какой технике работаете *</label>${chips('categories', catsWith(...sel.categories))}
    <label>Права и удостоверения *</label>${chips('licenses', META.licenses)}
    <label>Стаж, лет *</label><input name="experience" type="number" inputmode="numeric" min="0" max="60" value="${d ? d.experience : ''}" placeholder="Например: 5" required>
    <label>Опыт работы *</label><textarea name="about" maxlength="1500" required placeholder="Где и сколько работали, на какой технике (марки), какие работы выполняли. Например: 5 лет на JCB 3CX в стройкомпании — траншеи, котлованы, погрузка">${esc(d?.about || '')}</textarea>
    <div class="hint" id="aboutHint"></div>
    <label>График работы</label><select name="schedule">${opts(META.schedules, d?.schedule)}</select>
    <label>Желаемая оплата, сом</label>
    <div class="row"><input name="salary" type="number" inputmode="numeric" value="${d?.salary || ''}" placeholder="Договорная">
      <select name="salaryUnit" style="flex:0 0 120px">${opts(META.salaryUnits.map((u) => ({ id: u, name: 'за ' + u })), d?.salaryUnit)}</select></div>
    <label>Телефон для связи</label><input name="phone" type="tel" value="${esc(d?.phone || ME.user.phone)}">
    <label>Ваше фото (необязательно)</label>
    <div class="photos" id="dph"><label class="add">＋<input type="file" accept="image/*" hidden id="dpf"></label></div>
    <label>Подтверждающие документы</label>
    <p class="hint">🔒 Фото документов видит только администратор, чтобы проверить их. Заказчики увидят отметку «✅ Документы проверены» — таким водителям доверяют больше. Номер документа можно прикрыть.</p>
    ${d && d.docsStatus !== 'none' ? `<div class="docstat ${d.docsStatus}">${DOC_STATUS[d.docsStatus]}${d.docsStatus === 'rejected' && d.docsReason ? ': ' + esc(d.docsReason) + '. Загрузите документ заново' : ''}</div>` : ''}
    <div id="docList"></div>
    <div class="row" id="docAdd"><select id="docType">${opts(META.docTypes, '', 'Какой документ?')}</select>
      <label class="btn sm ghost" style="flex:0 0 auto;margin:0">📎 Фото<input type="file" accept="image/*" hidden id="docFile"></label></div>
    <br><button class="btn">${d ? 'Сохранить анкету' : 'Опубликовать анкету'}</button></form>`;
  document.querySelectorAll('.seg [data-t]').forEach((b) => b.onclick = () => { state.newTab = b.dataset.t; history.replaceState(history.state, '', '#/new'); pageNew(new URLSearchParams()); });
  document.querySelectorAll('.pick .chip').forEach((c) => c.onclick = () => {
    const set = sel[c.parentElement.dataset.key];
    set.has(c.dataset.v) ? set.delete(c.dataset.v) : set.add(c.dataset.v);
    c.classList.toggle('on');
    saveDraft();
  });
  const f = document.getElementById('df');
  const saveDraft = draft.bind('driver', f, () => ({ categories: [...sel.categories], licenses: [...sel.licenses] }));
  const hint = () => { const n = f.about.value.trim().length; document.getElementById('aboutHint').innerHTML = n >= 30 ? '<span class="ok">✓ Хорошо</span>' : `Ещё минимум ${30 - n} символов`; };
  f.about.oninput = hint; hint();
  const photo = d?.photo ? [d.photo] : [];
  const initial = photo[0];
  bindPhotoPicker('dph', 'dpf', photo, 1, 'Можно одно фото');
  // Документы: уже загруженные (с сервера) и новые (отправим после сохранения анкеты)
  let oldDocs = d ? await api('/api/my/driver/docs') : [];
  const newDocs = [];
  const drawDocs = () => {
    const all = [...oldDocs.map((x) => ({ ...x, old: true })), ...newDocs];
    document.getElementById('docList').innerHTML = all.map((x, i) => `<div class="docrow">
      ${x.image ? `<img class="zoom" src="${esc(x.image)}" alt="">` : '<div class="noimgdoc">📄</div>'}
      <div class="in"><b>${esc(x.type)}</b><div class="muted">${x.old ? 'Загружен ' + date(x.at) : 'Новый — сохранится вместе с анкетой'}</div></div>
      <button type="button" class="btn sm danger" data-doc="${i}" aria-label="Убрать документ">✕</button></div>`).join('');
    document.getElementById('docAdd').style.display = all.length >= META.maxDocs ? 'none' : '';
    document.querySelectorAll('[data-doc]').forEach((b) => b.onclick = async () => {
      const x = all[+b.dataset.doc];
      if (x.old) {
        if (!confirm('Удалить документ «' + x.type + '»?')) return;
        try { await api('/api/my/driver/docs/' + x.id, { method: 'DELETE' }); oldDocs = oldDocs.filter((o) => o.id !== x.id); } catch (err) { return toast(err.message); }
      } else newDocs.splice(newDocs.indexOf(x), 1);
      drawDocs();
    });
  };
  document.getElementById('docFile').onchange = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    const type = document.getElementById('docType').value;
    if (!type) return toast('Сначала выберите, какой это документ');
    if (!file) return;
    newDocs.push({ type, image: await resize(file) });
    document.getElementById('docType').value = '';
    drawDocs();
  };
  drawDocs();
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (!sel.categories.size) return toast('Отметьте технику, на которой работаете');
    if (!sel.licenses.size) return toast('Отметьте права или удостоверения');
    const btn = f.querySelector('button.btn:not([type])'); btn.disabled = true;
    try {
      const body = { name: f.name.value, city: f.city.value, categories: [...sel.categories], licenses: [...sel.licenses], experience: f.experience.value, about: f.about.value, schedule: f.schedule.value, salary: f.salary.value, salaryUnit: f.salaryUnit.value, phone: f.phone.value };
      if (photo[0] !== initial) body.photo = photo[0] || '';
      const r = await api('/api/my/driver', { method: 'POST', body });
      draft.clear('driver');
      const sent = newDocs.length;
      while (newDocs.length) { await api('/api/my/driver/docs', { method: 'POST', body: { type: newDocs[0].type, image: newDocs[0].image } }); newDocs.shift(); }
      toast((d ? 'Анкета сохранена' : 'Анкета опубликована! Заказчики уже могут вам звонить') + (sent ? '. Документы отправлены на проверку' : ''), 4000);
      location.hash = '#/driver/' + r.id;
    } catch (err) { handleErr(err); btn.disabled = false; }
  };
}

// Сжатие фото на телефоне перед загрузкой
function resize(file) {
  return new Promise((ok) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1280 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src); ok(c.toDataURL('image/jpeg', 0.82));
    };
    img.src = URL.createObjectURL(file);
  });
}

async function pagePro() {
  const pro = ME?.user.pro;
  if (META.promo && !testPay()) {
    $app.innerHTML = `<div class="hero"><h1>🎁 PRO бесплатно для всех</h1><p>Акция на время запуска площадки. Платить и включать ничего не нужно: PRO уже работает у каждого.</p></div>
      <div class="box promo"><ul>${[`Активных объявлений: до ${META.pro.listings}`, `Фото в объявлении: до ${META.pro.photos}`, 'Отклики на заявки без ограничений'].map((t) => `<li><span class="ck">✓</span><span>${t}</span></li>`).join('')}</ul>
        ${!canPay() ? '' : `<div class="cost"><s>${money(META.plans[0].price)}</s> <b>0 сом</b> <small>в месяц</small></div>`}
        <a class="btn" href="#/new?t=listing">Подать объявление</a></div>
      <p class="muted">Когда акция закончится, PRO станет платным. Деньги сами не спишутся, а размещённые объявления останутся.</p>`;
    return;
  }
  if (!canPay()) return pageNoPay();
  $app.innerHTML = `${testNote()}
    <div class="hero"><h1>⭐ Specteh.KG PRO</h1><p>Больше клиентов для владельцев техники: ваши объявления выше всех, безлимитные отклики на заявки.</p>
    ${ME?.user.proUntil > Date.now() ? `<b>PRO активен до ${date(ME.user.proUntil)}</b>` : ''}</div>
    <div class="plans">${META.plans.map((p) => `<div class="plan ${p.badge ? 'best' : ''}">${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
      <b>${esc(p.name)}</b><div class="sum">${money(p.price)}</div><div class="muted" style="margin:-8px 0 12px">${Math.round(p.price / p.months)} сом в месяц</div>
      <button class="btn ${p.badge ? '' : 'ghost'}" data-plan="${p.id}">${pro ? 'Продлить' : 'Подключить'}</button></div>`).join('')}</div>
${META.finik || testPay() ? '' : '<p class="muted" style="text-align:center">Оплата: перевод в Mbank по номеру</p>'}
    <h2>Что даёт PRO</h2>
    <div class="box"><table class="compare">
      <tr><td></td><td><b>Бесплатно</b></td><td><b>PRO</b></td></tr>
      <tr><td>Активных объявлений</td><td>${META.free.listings}</td><td>до ${META.pro.listings}</td></tr>
      <tr><td>Фото в объявлении</td><td>${META.free.photos}</td><td>${META.pro.photos}</td></tr>
      <tr><td>Откликов на заявки в день</td><td>${META.free.offersPerDay}</td><td>∞</td></tr>
      <tr><td>Объявления выше в поиске</td><td>—</td><td>✅</td></tr>
      <tr><td>Значок ⭐ PRO</td><td>—</td><td>✅</td></tr>
    </table></div>
    <p class="muted">Клиенты пользуются площадкой бесплатно: поиск, звонки и заявки без ограничений.</p>`;
  document.querySelectorAll('[data-plan]').forEach((b) => b.onclick = async () => {
    if (!ME) return needLogin('#/pro');
    try { const r = await api('/api/payments/create', { method: 'POST', body: { planId: b.dataset.plan } }); location.hash = '#/pay/' + r.paymentId; }
    catch (err) { handleErr(err); }
  });
}

// Оплата через Finik; пока его нет — перевод в Mbank по номеру и код операции
async function pagePay(id) {
  if (!ME) return void needLogin('#/pay/' + id, true);
  const p = await api('/api/payments/' + id);
  const m = p.mbank;
  if (!canPay() && ['awaiting', 'rejected'].includes(p.status)) return pageNoPay();
  const vip = p.kind === 'vip';
  const top = p.kind === 'top', until = vip || top ? p.until : ME.user.proUntil;
  let body;
  if (p.status === 'paid') body = `<div class="box center"><div style="font-size:56px">✅</div><h1>Оплата подтверждена</h1><p>${vip ? 'Заявка поднята в топ до' : top ? 'Объявление поднято в топ до' : 'PRO активен до'} <b>${until ? shortTime(until) : ''}</b></p><a class="btn" href="${vip ? '#/requests' : top ? '#/listing/' + p.listingId : '#/profile'}">${vip ? 'Посмотреть заявку' : top ? 'Посмотреть объявление' : 'В профиль'}</a></div>`;
  else if (p.status === 'refunded') body = `<div class="box center"><div style="font-size:56px">↩️</div><h1>Деньги возвращены</h1><p><b>${money(p.refund.amount)}</b></p><p class="muted">Услуга отключена.</p><a class="btn ghost" href="#/profile">В профиль</a></div>`;
  else if (p.status === 'review') body = `<div class="box center"><div style="font-size:56px">⏳</div><h1>Проверяем оплату</h1>
      <p>Код <b class="notr">${esc(p.code)}</b></p><p>Сверяем с поступлением в Mbank — обычно до 30 минут. Страница обновится сама.</p><a class="btn ghost" href="#/profile">В профиль</a></div>`;
  else body = `
    ${p.status === 'rejected' ? `<div class="probar" style="background:#fef2f2;border-color:#fecaca">❌ Оплата не подтверждена: ${esc(p.reason)}. Проверьте код и отправьте снова.</div>` : ''}
    <div class="box"><div style="font-size:18px">${esc(p.planName)}</div>${p.days ? `<div class="muted">${daysText(p.days)}</div>` : ''}<div class="sum-big" style="text-align:left">${money(p.amount)}</div>${p.about ? `<div class="desc muted">${esc(p.about)}</div>` : ''}</div>
    ${p.finik ? `<div class="box center"><button type="button" class="btn gold" id="finikGo">Оплатить ${money(p.amount)}</button>
      <p class="muted">Откроется защищённая страница Finik: выберите приложение своего банка или отсканируйте QR. Всё включится сразу после оплаты, код вводить не нужно.</p></div>` : `
    <div class="box center">
      <p style="margin:0">Получатель: <b>${esc(m.name)}</b><br>Номер Mbank: <b>${esc(m.phone)}</b></p>
    </div>
    <div class="box"><b>Как оплатить</b><ol class="steps">
      <li>Переведите в Mbank по номеру <b>${esc(m.phone)}</b>.</li>
      <li>Введите сумму <b>${money(p.amount)}</b>.</li>
      <li>В комментарии к платежу укажите <b class="ref">${esc(p.ref)}</b>.</li>
      <li>После оплаты Mbank покажет чек и пришлёт SMS с <b>кодом (номером) операции</b>. Введите его ниже.</li></ol></div>
    <form class="box" id="cf"><label style="margin-top:0">Код (номер) операции из чека или SMS банка</label>
      <input name="code" inputmode="text" autocomplete="one-time-code" placeholder="Например: 123456789" required>
      <br><button class="btn green" style="margin-top:10px">Подтвердить оплату</button></form>`}`;
  $app.innerHTML = `<h1>Оплата</h1>${p.test ? testNote() : ''}${body}`;
  const fg = document.getElementById('finikGo');
  if (fg) fg.onclick = async () => { fg.disabled = true; try { location.href = (await api(`/api/payments/${id}/finik`, { method: 'POST' })).url; } catch (err) { toast(err.message); fg.disabled = false; } };
  const f = document.getElementById('cf');
  if (f) f.onsubmit = async (e) => {
    e.preventDefault();
    try { await api(`/api/payments/${id}/code`, { method: 'POST', body: { code: f.code.value } }); await loadMe(); toast('Код отправлен на проверку'); pagePay(id); } catch (err) { toast(err.message); }
  };
  // Ждём подтверждения: перерисовываем, только когда статус изменился, чтобы не сбить ввод кода
  if (!['paid', 'refunded'].includes(p.status)) {
    const wait = async () => {
      if (location.hash !== '#/pay/' + id || !$app.contains(mark)) return;
      const st = await api('/api/payments/' + id).then((x) => x.status, () => p.status);
      if (location.hash !== '#/pay/' + id || !$app.contains(mark)) return;
      if (st !== p.status) { await loadMe(); pagePay(id); } else setTimeout(wait, 5000);
    };
    const mark = $app.firstElementChild;
    setTimeout(wait, 5000);
  }
}

async function pageProfile() {
  if (!ME) return pageAuth();
  const [listings, reqs, drv, answers] = await Promise.all([api('/api/my/listings'), api('/api/my/requests'), api('/api/my/driver'), api('/api/my/offers')]);
  const u = ME.user, lp = ME.lastPayment;
  $app.innerHTML = `
    <div class="box" style="display:flex;align-items:center;gap:12px">
      <div style="font-size:40px">👤</div><div style="flex:1"><b>${esc(u.name)}</b> ${u.proUntil > Date.now() ? '<span class="badge">⭐ PRO</span>' : ''}<div class="muted">${fmtPhone(u.phone)}</div>
      <div>${ratingHtml(ME.rating, true)}</div></div>
      <button class="btn sm ghost" id="logout">Выйти</button></div>
    ${lp && lp.status === 'review' ? `<a class="probar" href="#/pay/${lp.id}">⏳ Оплата ${money(lp.amount)} на проверке</a>` : ''}
    ${lp?.refund ? `<a class="probar" href="#/pay/${lp.id}"><span>↩️ Вам вернули ${money(lp.refund)}</span></a>` : ''}
    ${lp && lp.status === 'rejected' ? `<a class="probar" href="#/pay/${lp.id}" style="background:#fef2f2;border-color:#fecaca">❌ Оплата не подтверждена: ${esc(lp.reason)}. Нажмите, чтобы отправить код снова</a>` : ''}
    ${META.promo ? `<div class="probar"><span>🎁 PRO бесплатно на время запуска</span><a class="btn sm ghost" href="#/pro" style="margin-left:auto">Что входит</a></div>` : u.pro ? `<div class="probar">⭐ PRO активен до <b>${date(u.proUntil)}</b><a class="btn sm ghost" href="#/pro" style="margin-left:auto">Продлить</a></div>`
      : `<div class="probar"><span>Бесплатный тариф: ${ME.usage.listings}/${ME.limits.listings} объявлений, откликов сегодня ${ME.usage.offersToday}/${ME.limits.offersPerDay}</span><a class="btn sm" href="#/pro" style="margin-left:auto">PRO</a></div>`}
    ${ME.telegram === 'off' ? '<div class="probar"><span>🔔 Узнавайте об откликах сразу: бот напишет вам в Telegram</span><button type="button" class="btn sm" id="tgOn" style="margin-left:auto">Подключить Telegram</button></div>' : ME.telegram === 'on' ? '<div class="probar"><span>✅ Уведомления в Telegram включены</span><button type="button" class="btn sm ghost" id="tgOff" style="margin-left:auto">Отключить</button></div>' : ''}
    ${u.admin ? '<a class="btn dark" href="#/admin" style="margin-bottom:12px">🛠 Админ-панель</a>' : ''}
    <div class="box"><b>Ваша статистика</b> <span class="muted">— сколько человек</span>${statsHtml(ME.stats)}
      <a href="#/user/${u.id}" style="color:var(--acc2);display:block;margin-top:10px">Мой публичный профиль и отзывы ›</a></div>
    <a class="btn ghost" href="#/favorites">❤️ Избранное</a>
    <h2>Мои объявления</h2>
    <div class="box">${listings.length ? listings.map((l) => `<div class="mylist">
      <a class="th" href="#/listing/${l.id}" style="${l.photos[0] ? `background-image:url('${esc(small(l.photos[0]))}')` : ''}">${l.photos[0] ? '' : `<img class="cimg" src="${catImg(l.category)}" alt="">`}</a>
      <div class="in"><div class="ttl">${esc(l.title)}</div><div class="muted">${l.active ? '🟢 Активно' : '⚪ Снято'}</div>
        <div class="muted" style="font-size:12px">👁 ${l.stats.view} · 📱 ${l.stats.phone} · 📞 ${l.stats.call} · 💬 ${l.stats.wa}</div></div>
      ${l.active && canPay() ? `<div style="flex:1 0 100%">${topInfo(l)}<button type="button" class="btn gold sm" data-top="${l.id}">${l.top ? '🔥 Продлить ТОП' : '🔥 Поднять в топ'}</button></div>` : ''}
      <div class="acts"><a class="btn sm ghost" href="#/edit-listing/${l.id}" aria-label="Изменить">✏️</a>
      <button class="btn sm ghost" data-toggle="${l.id}">${l.active ? 'Снять' : 'Вернуть'}</button>
      <button class="btn sm danger" data-del="${l.id}">✕</button></div></div>`).join('') : '<div class="muted">Нет объявлений. <a href="#/new?t=listing" style="color:var(--acc2)">Подать</a></div>'}</div>
    <h2>Анкета водителя</h2>
    <div class="box">${drv ? `<div class="mylist" style="border:0;padding:0">
      <a href="#/driver/${drv.id}">${avatar(drv, 'dava')}</a>
      <div class="in"><div class="ttl">${esc(drv.name)} · стаж ${years(drv.experience)}</div><div class="muted">${drv.active ? '🟢 Видна заказчикам' : '⚪ Скрыта'}${drv.docsStatus !== 'none' ? ' · ' + DOC_STATUS[drv.docsStatus] : ' · <a href="#/new?t=driver" style="color:var(--acc2)">📎 Прикрепить документы</a>'}</div>
        <div class="muted" style="font-size:12px">👁 ${drv.stats.view} · 📱 ${drv.stats.phone} · 📞 ${drv.stats.call} · 💬 ${drv.stats.wa}</div></div>
      <a class="btn sm ghost" href="#/new?t=driver">✏️</a>
      <button class="btn sm ghost" id="drvToggle">${drv.active ? 'Скрыть' : 'Показать'}</button>
      <button class="btn sm danger" id="drvDel">✕</button></div>`
      : '<div class="muted">Вы водитель или машинист? <a href="#/new?t=driver" style="color:var(--acc2)">Добавьте анкету</a> — заказчики будут звонить вам напрямую.</div>'}</div>
    <h2>Мои заявки</h2>
    ${reqs.length ? reqs.map((r) => `<div class="req ${r.vip ? 'is-vip' : ''}"><div class="hd"><b class="cname">${catIcon(r.category)} ${esc(cat(r.category).name)} · ${esc(r.city)}</b><span class="muted">${r.chosen ? '✅ Исполнитель выбран' : r.expired ? '⏰ Срок вышел' : r.status === 'open' ? '🟢 Открыта' : 'Закрыта'}</span></div>
      <div class="desc">${esc(r.description)}</div>${r.date || r.budget ? `<p style="margin:6px 0">${r.date ? `<span class="tag">🗓 ${esc(r.date)}</span>` : ''}${r.budget ? `<span class="tag">💰 ${money(r.budget)}</span>` : ''}</p>` : ''}${thumbs(r.photos)}
      ${r.offers.length ? r.offers.map((o) => `<div class="offer ${o.chosen ? 'on' : ''}"><div>${o.chosen ? '<div class="okt">✅ Вы выбрали этого исполнителя</div>' : ''}<b>${money(o.price)}</b> ${o.pro ? '<span class="badge">PRO</span>' : ''}
        <div class="muted"><a href="#/user/${o.userId}" style="text-decoration:underline">${esc(o.name)}</a> ${o.rating.count ? `<span class="stars">★</span> ${o.rating.avg.toFixed(1)} (${o.rating.count})` : ''}</div>${o.comment ? `<div class="desc">${esc(o.comment)}</div>` : ''}</div>
        <div class="row"><a class="btn sm green" href="tel:${esc(o.phone)}">📞 Позвонить</a><a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(o.phone, WA_TEXT.offer(cat(r.category).name, r.id)))}">WhatsApp</a>
        ${o.chosen ? `<button type="button" class="btn sm ghost" data-unpick="${r.id}">Отменить выбор</button>` : r.status === 'open' ? `<button type="button" class="btn sm" data-pick-offer="${o.id}" data-r="${r.id}">Выбрать этого</button>` : ''}</div></div>`).join('') : r.expired ? '' : '<p class="muted">Откликов пока нет — владельцы техники скоро ответят</p>'}
      ${r.expired ? `<div class="probar"><span>Заявка скрыта из списка. Ещё актуально?</span><button class="btn sm" data-renew="${r.id}" style="margin-left:auto">Продлить</button></div>` : r.status === 'open' ? `<p class="muted" style="font-size:13px">Исполнители видят заявку до ${date(r.visibleUntil)}</p>` : ''}
      ${r.vip && r.status === 'open' ? `<p style="margin:8px 0"><span class="vip">👑 VIP</span> <span class="muted">Действует до</span> <b>${shortTime(r.vipUntil)}</b></p>` : ''}
      ${r.status === 'open' && !r.expired && canPay() ? `<button type="button" class="btn gold" data-vip="${r.id}" style="margin:8px 0">${r.vip ? '👑 Продлить VIP' : '👑 Продвинуть заявку'}</button>` : ''}
      ${r.status === 'open' ? `<div class="row" style="flex-wrap:wrap"><a class="btn sm ghost" href="#/edit-request/${r.id}">✏️ Изменить</a><button class="btn sm ghost" data-close="${r.id}">Закрыть заявку</button></div>` : ''}</div>`).join('') : '<div class="box muted">Нет заявок. <a href="#/new?t=request" style="color:var(--acc2)">Оставить заявку</a></div>'}
    ${answers.length ? '<h2>Мои отклики</h2>' + answers.map(reqHtml).join('') : ''}
    <h2>Настройки</h2>
    ${u.hasPassword ? `<form class="box" id="ef"><label style="margin-top:0">Email для восстановления пароля</label>
      <div class="row"><input name="email" type="email" value="${esc(u.email)}" placeholder="you@mail.com"><button class="btn sm ghost" style="flex:0 0 auto">Сохранить</button></div></form>` : ''}
    <div class="box"><a href="terms.html" target="_blank" class="forgot" style="margin:0">📄 Правила площадки</a><br><a href="offer.html" target="_blank" class="forgot">📃 Публичная оферта</a><br><a href="refund.html" target="_blank" class="forgot">↩️ Условия возврата</a><br><a href="privacy.html" target="_blank" class="forgot">🔒 Политика конфиденциальности</a>
      <br><button class="btn danger" id="delAcc" style="margin-top:14px">Удалить аккаунт</button>
      <p class="muted" style="font-size:12px">Удалятся профиль, объявления, заявки, анкета водителя, документы и отзывы. Это нельзя отменить.</p></div>`;
  document.getElementById('delAcc').onclick = () => {
    const m = modal(`<h2 style="margin-top:0">Удалить аккаунт?</h2><p>Будут удалены профиль, объявления, заявки, анкета водителя, документы и отзывы. <b>Восстановить их будет нельзя.</b></p>
      <form id="delf">${ME.user.hasPassword ? `<label>Введите пароль для подтверждения</label>${pwField('password', 'Ваш пароль', 'current-password')}` : ''}
      <div class="row" style="margin-top:12px"><button type="button" class="btn ghost" id="delCancel">Отмена</button><button class="btn danger">Удалить навсегда</button></div></form>`);
    bindEyes();
    m.querySelector('#delCancel').onclick = () => m.remove();
    m.querySelector('#delf').onsubmit = async (e) => {
      e.preventDefault();
      try { await api('/api/me', { method: 'DELETE', body: { password: e.target.password?.value } }); m.remove(); localStorage.removeItem('token'); draft.clearAll(); ME = null; toast('Аккаунт удалён'); location.hash = '#/'; }
      catch (err) { toast(err.message); }
    };
  };
  document.getElementById('logout').onclick = async () => { await api('/api/auth/logout', { method: 'POST' }).catch(() => {}); localStorage.removeItem('token'); draft.clearAll(); ME = null; route(); };
  const ef = document.getElementById('ef'); if (ef) ef.onsubmit = async (e) => { e.preventDefault(); try { await api('/api/me', { method: 'POST', body: { email: e.target.email.value } }); await loadMe(); toast('Email сохранён'); } catch (err) { toast(err.message); } };
  const act = (sel, fn) => document.querySelectorAll(sel).forEach((b) => b.onclick = async () => { try { await fn(b); await loadMe(); pageProfile(); } catch (e) { handleErr(e); } });
  const tgOn = document.getElementById('tgOn');
  if (tgOn) tgOn.onclick = async () => { try { location.href = (await api('/api/me/telegram', { method: 'POST' })).url; } catch (e) { toast(e.message); } };
  act('#tgOff', () => api('/api/me/telegram', { method: 'DELETE' }));
  act('[data-toggle]', (b) => api(`/api/listings/${b.dataset.toggle}/toggle`, { method: 'POST' }));
  act('[data-del]', (b) => confirm('Удалить объявление?') ? api('/api/listings/' + b.dataset.del, { method: 'DELETE' }) : Promise.resolve());
  document.querySelectorAll('[data-vip]').forEach((b) => b.onclick = () => vipSheet(b.dataset.vip));
  act('[data-renew]', async (b) => { const had = reqs.find((r) => r.id === b.dataset.renew)?.date, r = await api(`/api/requests/${b.dataset.renew}/renew`, { method: 'POST' }); toast(had && !r.date ? 'Заявка снова видна. Укажите новую дату работ' : 'Заявка снова видна исполнителям'); });
  act('[data-pick-offer]', (b) => confirm('Выбрать этого исполнителя? Заявка закроется, остальные увидят, что выбран другой.') ? api(`/api/requests/${b.dataset.r}/choose`, { method: 'POST', body: { offerId: b.dataset.pickOffer } }) : Promise.resolve());
  act('[data-unpick]', (b) => confirm('Отменить выбор? Заявка снова откроется.') ? api(`/api/requests/${b.dataset.unpick}/choose`, { method: 'POST', body: {} }) : Promise.resolve());
  act('[data-close]', (b) => api(`/api/requests/${b.dataset.close}/close`, { method: 'POST' }));
  act('#drvToggle', () => api('/api/my/driver/toggle', { method: 'POST' }));
  act('#drvDel', () => confirm('Удалить анкету водителя?') ? api('/api/my/driver', { method: 'DELETE' }) : Promise.resolve());
}

function afterLogin(r) {
  localStorage.setItem('token', r.token); state.byPassword = false;
  return loadMe().then(() => {
    toast('Добро пожаловать, ' + r.user.name + '!');
    const back = sessionStorage.getItem('back'); sessionStorage.removeItem('back');
    if (back && back !== location.hash) location.hash = back; else if (location.hash.startsWith('#/reset')) location.hash = '#/profile'; else route();
  });
}

function pageAuth() {
  if (!state.byPassword) {
    $app.innerHTML = '<div class="narrow"><div class="box" id="smsb"></div><p class="muted center">Смотреть объявления, звонить и писать можно без входа</p></div>';
    return authBox(document.getElementById('smsb'), afterLogin, { lead: META.sms ? 'Введите номер, мы пришлём SMS с кодом. Пароль не нужен.' : 'Введите номер телефона. Если профиля ещё нет, создадим его за минуту.' });
  }
  const t = META.sms ? 'login' : state.authTab; // с SMS новые аккаунты создаются по номеру
  $app.innerHTML = `<div class="narrow"><h1>${t === 'login' ? 'Вход' : 'Регистрация'}</h1>
    ${META.sms ? '' : `<div class="seg"><button data-a="login" class="${t === 'login' ? 'on' : ''}">Вход</button><button data-a="register" class="${t === 'register' ? 'on' : ''}">Регистрация</button></div>`}
    <form id="af" class="box" novalidate>
      ${t === 'register' ? '<label style="margin-top:0">Имя</label><input name="name" required autocomplete="name" placeholder="Как к вам обращаться">' : ''}
      <label ${t === 'login' ? 'style="margin-top:0"' : ''}>${t === 'login' ? 'Телефон или email' : 'Телефон'}</label>
      <input name="phone" type="${t === 'login' ? 'text' : 'tel'}" placeholder="+996 555 123 456" required autocomplete="${t === 'login' ? 'username' : 'tel'}">
      ${t === 'register' ? '<label>Email</label><input name="email" type="email" placeholder="you@mail.com" autocomplete="email" required><div class="muted" style="font-size:13px;margin-top:4px">Сюда придёт код, если забудете пароль</div>' : ''}
      <label>Пароль</label>${pwField('password', t === 'login' ? 'Ваш пароль' : 'Придумайте пароль', t === 'login' ? 'current-password' : 'new-password')}
      ${t === 'register' ? `<label>Повторите пароль</label>${pwField('password2', 'Ещё раз тот же пароль', 'new-password')}<div class="hints"></div>` : ''}
      ${t === 'login' ? '<a href="#/reset" class="forgot">Забыли пароль?</a>' : `<label class="check" style="margin-top:14px;align-items:flex-start"><input type="checkbox" name="agree" style="margin-top:2px">
        <span>Принимаю <a href="terms.html" target="_blank" style="color:var(--acc2)">правила площадки</a> и <a href="privacy.html" target="_blank" style="color:var(--acc2)">политику конфиденциальности</a>. Оскорбления, мошенничество и недопустимый контент запрещены.</span></label>`}
      <br><button class="btn">${t === 'login' ? 'Войти' : 'Создать аккаунт'}</button></form>
    <p class="center"><button type="button" class="linkb" id="bySms">${META.sms ? '← Войти по SMS' : '← Войти по номеру'}</button></p></div>`;
  document.getElementById('bySms').onclick = () => { state.byPassword = false; pageAuth(); };
  bindEyes();
  const f = document.getElementById('af');
  if (t === 'register') bindPwHints(f);
  document.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => { state.authTab = b.dataset.a; pageAuth(); });
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (t === 'register') {
      if (!f.name.value.trim()) return toast('Укажите имя');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) return toast('Укажите email — на него придёт код, если забудете пароль');
      const err = pwCheck(f); if (err) return toast(err);
      if (!f.agree.checked) return toast('Примите правила площадки');
    }
    try { await afterLogin(await api('/api/auth/' + t, { method: 'POST', body: { name: f.name?.value, phone: f.phone.value, email: f.email?.value, password: f.password.value, password2: f.password2?.value, agree: f.agree?.checked } })); }
    catch (err) { toast(err.message); }
  };
}

// Восстановление пароля: шаг 1 — телефон или email, шаг 2 — код из письма + новый пароль
function pageReset() {
  let login = state.resetLogin || ''; state.resetLogin = '';
  const step1 = () => {
    $app.innerHTML = `<div class="narrow"><h1>Восстановление пароля</h1>
      <form class="box" id="f1"><label style="margin-top:0">Телефон или email вашего аккаунта</label>
      <input name="login" type="text" placeholder="+996 555 123 456 или you@mail.com" required value="${esc(login)}" autocomplete="username">
      <p class="muted">Пришлём письмо с 6-значным кодом на почту, указанную в аккаунте</p><button class="btn">Получить код</button></form>
      <p class="center"><a href="#/profile" class="forgot">← Вернуться ко входу</a></p></div>`;
    document.getElementById('f1').onsubmit = async (e) => {
      e.preventDefault(); login = e.target.login.value;
      try { const r = await api('/api/auth/forgot', { method: 'POST', body: { login } }); step2(r); } catch (err) { toast(err.message); }
    };
  };
  const step2 = (r) => {
    $app.innerHTML = `<div class="narrow"><h1>Введите код</h1>
      <form class="box" id="f2" novalidate><p class="muted" style="margin-top:0">Код отправлен на почту <b>${esc(r.to)}</b>. Действует 15 минут. Не пришло — проверьте папку «Спам».</p>
      ${r.devCode ? `<div class="probar">Тестовый режим (отправка не настроена): код <b>${r.devCode}</b></div>` : ''}
      <label>Код из письма</label><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456" required>
      <label>Новый пароль</label>${pwField('password', 'Придумайте новый пароль', 'new-password')}
      <label>Повторите пароль</label>${pwField('password2', 'Ещё раз тот же пароль', 'new-password')}<div class="hints"></div>
      <br><button class="btn">Сохранить пароль</button></form>
      <p class="center"><a href="#" id="again" class="forgot">Отправить код ещё раз</a></p></div>`;
    bindEyes();
    const f = document.getElementById('f2'); bindPwHints(f);
    document.getElementById('again').onclick = async (e) => { e.preventDefault(); try { step2(await api('/api/auth/forgot', { method: 'POST', body: { login } })); toast('Код отправлен снова'); } catch (err) { toast(err.message); } };
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (!/^\d{6}$/.test(f.code.value.trim())) return toast('Введите 6 цифр кода');
      const err = pwCheck(f); if (err) return toast(err);
      try { const res = await api('/api/auth/reset', { method: 'POST', body: { login, code: f.code.value, password: f.password.value } }); toast('Пароль изменён'); await afterLogin(res); } catch (er) { toast(er.message); }
    };
  };
  step1();
}

// Возврат: сумму считаем по «Условиям возврата», деньги админ отправляет сам, здесь только отмечает и отключает услугу
function refundSheet(p) {
  const { total, left, sum } = p.refundPlan, finik = p.provider === 'finik';
  const why = [['Клиент передумал', sum], ['Услуга не включилась или не работала', p.amount], ['Клиент заплатил дважды', p.amount]];
  const m = modal(`<h2 style="margin-top:0">Возврат денег</h2>
    <p class="muted"><span class="notr">${esc(p.userName)}</span> · ${esc(p.planName)} · ${money(p.amount)}</p>
    <form id="rff">${why.map(([t, s], i) => `<label class="check"><input type="radio" name="why" value="${i}" ${i ? '' : 'checked'}> <span><span>${t}</span> — <b>${money(s)}</b></span></label>`).join('')}
      <p class="muted" style="margin:0 0 12px">${left ? `Осталось полных дней: ${left} из ${total}` : 'Полных дней не осталось: если клиент передумал, возвращать нечего'}</p>
      <label>Сколько вернуть, сом</label><input name="amount" type="number" inputmode="numeric" min="1" max="${p.amount}" step="1" value="${sum || ''}" required>
      <div class="box" style="margin:12px 0;background:var(--bg)">Сначала верните деньги ${finik ? 'в личном кабинете Finik' : 'переводом в Mbank'}. Код операции: <b class="notr">${esc(p.code)}</b>. Сайт сам деньги не отправляет.</div>
      <label class="check"><input type="checkbox" required> Деньги клиенту уже возвращены</label>
      <div class="row"><button type="button" class="btn ghost" data-x>Отмена</button><button class="btn danger">Отключить услугу</button></div></form>`);
  const f = m.querySelector('#rff');
  m.querySelector('[data-x]').onclick = () => m.remove();
  f.querySelectorAll('[name=why]').forEach((r) => r.onchange = () => { f.amount.value = why[r.value][1] || ''; });
  f.onsubmit = async (e) => {
    e.preventDefault();
    const btn = f.querySelector('.danger'); btn.disabled = true;
    try { await api(`/api/admin/payments/${p.id}/refund`, { method: 'POST', body: { amount: +f.amount.value, reason: why[f.why.value][0] } }); m.remove(); toast('Возврат отмечен, услуга отключена'); await loadMe(); pageAdmin(); }
    catch (err) { toast(err.message); btn.disabled = false; }
  };
}
// ---------- Админ-панель: разделы видны по правам ----------
const can = (role) => !!ME?.user.roles?.includes(role);
const ADMIN_PAGES = [['#/admin', '🛠 Жалобы и документы', () => can('content') || can('docs')], ['#/stats', '📊 Статистика', () => can('stats')], ['#/cats', '🚜 Виды техники', () => can('cats')], ['#/tariff', '💰 Тарифы и акция', () => ME?.user.owner], ['#/staff', '👥 Админы', () => ME?.user.owner]];
const adminNav = (cur) => { const list = ADMIN_PAGES.filter((p) => p[2]()); return list.length < 2 ? '' : `<div class="chips">${list.map(([h, n]) => `<a class="chip ${h === cur ? 'on' : ''}" href="${h}">${n}</a>`).join('')}</div>`; };
const noAccess = () => { $app.innerHTML = '<div class="empty"><div>🔒</div>Нет доступа</div>'; };
// Модератор снимает контент прямо со страницы, без жалобы
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-modhide]');
  if (!b) return;
  e.preventDefault();
  if (!confirm('Снять с сайта? Вернуть сможет только владелец площадки.')) return;
  try { await api('/api/admin/hide', { method: 'POST', body: { type: b.dataset.modhide, id: b.dataset.rid } }); toast('Снято с сайта'); location.hash = { listing: '#/', request: '#/requests', driver: '#/drivers' }[b.dataset.modhide]; if (b.isConnected) route(); }
  catch (er) { toast(er.message, 4000); }
});

const SRC_NAMES = { direct: 'Прямая ссылка', whatsapp: 'WhatsApp', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', telegram: 'Telegram', youtube: 'YouTube', google: 'Google', yandex: 'Яндекс' };
const AD_LINKS = [['whatsapp', 'WhatsApp'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['telegram', 'Telegram'], ['vizitka', 'Визитка или QR-код']];
async function pageStats() {
  if (!can('stats')) return noAccess();
  let days = 7;
  const dm = (d) => d.slice(8) + '.' + d.slice(5, 7);
  const rows = (list, name, empty) => (list.length ? `<table class="stattab">${list.map((x) => `<tr><td>${name(x.name)}</td><td>${x.count}</td></tr>`).join('')}</table>` : `<p class="muted">${empty}</p>`);
  const own = (x) => `<span class="notr">${esc(x)}</span>`;
  const draw = async () => {
    const s = await api('/api/admin/stats?days=' + days), max = Math.max(1, ...s.daily.map((d) => d.web + d.app));
    const line = (label, k) => `<tr><td>${label}</td><td>${s.fresh[k]}</td><td>${s.total[k]}</td></tr>`;
    if (!location.hash.startsWith('#/stats')) return;
    $app.innerHTML = `${adminNav('#/stats')}<h1>Статистика</h1>
      <div class="seg">${[[1, 'Сегодня'], [7, '7 дней'], [30, '30 дней']].map(([n, t]) => `<button type="button" data-days="${n}" class="${n === days ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div class="box"><b>Сколько людей заходило</b>
        <div class="stats three"><div><b>${s.people}</b><span>👥 всего</span></div><div><b>${s.web}</b><span>🌐 на сайт</span></div><div><b>${s.app}</b><span>📱 в приложение</span></div></div>
        <p class="muted" style="margin:14px 0 0">По дням за 30 дней. Нажмите на столбик, чтобы увидеть число.</p>
        <div class="vbars">${s.daily.map((d) => { const n = d.web + d.app, t = `${dm(d.d)} · ${n}`; return `<button type="button" title="${t}" aria-label="${t}" data-bar="${t}"><i style="height:${n ? Math.max(3, Math.round(n / max * 100)) : 0}%"></i></button>`; }).join('')}</div>
        <div class="vaxis notr"><span>${dm(s.daily[0].d)}</span><b id="barv" style="color:var(--tx)"></b><span>${dm(s.daily.at(-1).d)}</span></div>
        <details style="margin-top:10px"><summary class="muted">Показать таблицей</summary><table class="stattab"><tr><th>День</th><th>Сайт</th><th>Приложение</th></tr>${[...s.daily].reverse().filter((d) => d.d >= s.since).map((d) => `<tr><td>${dm(d.d)}</td><td>${d.web}</td><td>${d.app}</td></tr>`).join('')}</table></details>
        <p class="muted" style="margin-bottom:0;font-size:13px"><span>Посещения считаются с</span> <span class="notr">${dm(s.since)}</span>. <span>Заходы админов не считаются.</span></p></div>
      <div class="box"><b>Связь с владельцами</b> <span class="muted">— сколько раз</span>${statsHtml(s.contacts)}
        <p class="muted" style="margin:12px 0 0">За всё время</p>${statsHtml(s.contactsAll)}</div>
      <div class="box"><b>Что добавили</b><table class="stattab"><tr><th></th><th>Новых</th><th>Сейчас всего</th></tr>
        ${line('Пользователи', 'users')}${line('Объявления о технике', 'listings')}${line('Объявления о запчастях', 'parts')}${line('Заявки на технику', 'requests')}${line('Заявки на запчасти', 'partRequests')}${line('Отклики', 'offers')}${line('Анкеты водителей', 'drivers')}</table></div>
      <div class="box"><b>Искали и не нашли</b><p class="muted" style="margin:4px 0 0">Кого звать на площадку в первую очередь</p>${rows(s.missed, own, 'Пока пусто')}</div>
      <div class="box"><b>Что ищут</b>${rows(s.searches, own, 'Пока пусто')}</div>
      <div class="box"><b>Какой раздел открывают</b>${rows(s.cats, (x) => esc(cat(x).name), 'Пока пусто')}</div>
      <div class="box"><b>Какой город выбирают</b>${rows(s.cities, esc, 'Пока пусто')}</div>
      <div class="box"><b>Откуда пришли на сайт</b>${rows(s.sources, (x) => (Object.hasOwn(SRC_NAMES, x) ? SRC_NAMES[x] : x === 'vizitka' ? 'Визитка или QR-код' : own(x)), 'Пока пусто')}
        <p class="muted" style="margin:14px 0 8px">Чтобы видеть, какая реклама работает, ставьте в каждое место свою ссылку:</p>
        <div class="pick">${AD_LINKS.map(([k, n]) => `<button type="button" class="chip" data-ad="${k}">${n}</button>`).join('')}</div></div>`;
    $app.querySelectorAll('[data-days]').forEach((b) => b.onclick = () => { days = +b.dataset.days; draw().catch((er) => toast(er.message)); });
    $app.querySelectorAll('[data-bar]').forEach((b) => b.onclick = b.onpointerenter = () => { $app.querySelectorAll('[data-bar]').forEach((x) => x.classList.toggle('on', x === b)); document.getElementById('barv').textContent = b.dataset.bar; });
    $app.querySelectorAll('[data-ad]').forEach((b) => b.onclick = async () => {
      const url = `${location.origin}/?utm_source=${b.dataset.ad}`;
      try { await navigator.clipboard.writeText(url); toast('Ссылка скопирована'); } catch { prompt('Скопируйте ссылку', url); }
    });
  };
  await draw();
}

async function pageStaff() {
  if (!ME?.user.owner) return noAccess();
  let s = await api('/api/admin/staff');
  const name = (id) => s.roles.find((r) => r.id === id).name;
  const edit = (u) => {
    const m = modal(`<form><h2 style="margin-top:0">${u.roles.length ? 'Доступ админа' : 'Новый админ'}</h2>
      <p style="margin:0"><b class="notr">${esc(u.name)}</b><br><span class="muted notr">${fmtPhone(u.phone)}</span></p>
      ${u.roles.length ? '' : `<p class="muted">${u.verified ? '✅ Номер подтверждён' : '⚠️ Номер не подтверждён. Позвоните человеку и убедитесь, что это его профиль.'}</p>`}
      ${s.roles.map((r) => `<label class="check" style="align-items:flex-start"><input type="checkbox" name="r" value="${r.id}" ${u.roles.includes(r.id) ? 'checked' : ''}><span><b>${r.name}</b><br><span class="muted">${r.about}</span></span></label>`).join('')}
      <button class="btn" style="margin-top:14px">Сохранить</button>
      ${u.roles.length ? '<button type="button" class="btn danger" data-off style="margin-top:8px">Убрать из админов</button>' : ''}
      <button type="button" class="linkb" data-x style="margin-top:10px">Закрыть</button></form>`);
    const send = async (roles) => { try { s = await api('/api/admin/staff', { method: 'POST', body: { id: u.id, roles } }); m.remove(); toast('Сохранено'); draw(); } catch (er) { toast(er.message, 4000); } };
    m.querySelector('[data-x]').onclick = () => m.remove();
    const off = m.querySelector('[data-off]'); if (off) off.onclick = () => { if (confirm('Убрать доступ к админ-панели?')) send([]); };
    m.querySelector('form').onsubmit = (e) => { e.preventDefault(); const roles = [...e.target.querySelectorAll('[name=r]:checked')].map((x) => x.value); if (!roles.length) return toast('Отметьте хотя бы один раздел'); send(roles); };
  };
  const draw = () => {
    $app.innerHTML = `${adminNav('#/staff')}<h1>Админы</h1>
      <form class="box" id="stAdd"><b>Добавить админа</b><p class="muted" style="margin:4px 0 0">Человек должен быть зарегистрирован на сайте. Вы сами выберете, что ему доступно.</p>
        <label>Номер телефона</label><input name="phone" type="tel" inputmode="tel" required placeholder="0555 123 456"><button class="btn" style="margin-top:12px">Найти</button></form>
      ${s.staff.map((u) => `<div class="box"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><div><b class="notr">${esc(u.name)}</b><div class="muted notr">${fmtPhone(u.phone)}</div></div>${u.owner ? '<span class="tag">Владелец</span>' : `<button type="button" class="btn sm ghost" data-st="${u.id}">Изменить</button>`}</div>
        <div style="margin-top:8px">${u.owner ? '<span class="muted">Полный доступ</span>' : u.roles.map((r) => `<span class="tag">${name(r)}</span>`).join(' ')}</div></div>`).join('')}
      <p class="muted">Оплаты, тарифы и список админов видит только владелец.</p>
      <h2>Кто что сделал</h2>
      ${s.log.length ? s.log.map((x) => `<div class="box"><div style="display:flex;justify-content:space-between;gap:8px"><b>${x.text}</b><span class="muted">${ago(x.at)}</span></div>
        ${x.title ? `<div class="notr">${esc(x.title)}</div>` : ''}<div class="muted notr">${esc(x.name)}</div>${x.canRestore ? `<button type="button" class="btn sm ghost" data-back="${x.id}" style="margin-top:8px">Вернуть на сайт</button>` : ''}</div>`).join('') : '<div class="box muted">Пока пусто</div>'}`;
    document.getElementById('stAdd').onsubmit = async (e) => { e.preventDefault(); try { const u = await api('/api/admin/staff/find', { method: 'POST', body: { phone: e.target.phone.value } }); if (u.owner) return toast('У владельца и так полный доступ'); edit(u); } catch (er) { toast(er.message, 4000); } };
    $app.querySelectorAll('[data-st]').forEach((b) => b.onclick = () => edit(s.staff.find((u) => u.id === b.dataset.st)));
    $app.querySelectorAll('[data-back]').forEach((b) => b.onclick = async () => { try { await api('/api/admin/restore/' + b.dataset.back, { method: 'POST' }); s = await api('/api/admin/staff'); toast('Готово'); draw(); } catch (er) { toast(er.message, 4000); } });
  };
  draw();
}

async function pageAdmin() {
  const owner = ME?.user.owner, mod = can('content'), docs = can('docs');
  if (!mod && !docs) { const other = ADMIN_PAGES.find((p) => p[2]()); return other ? location.replace(other[0]) : noAccess(); }
  const [list, drv, reps] = await Promise.all([owner ? api('/api/admin/payments') : [], docs ? api('/api/admin/drivers') : [], mod ? api('/api/admin/reports') : []]);
  const RT = { listing: '🚜 Объявление', request: '📋 Заявка', driver: '👷 Анкета водителя', review: '⭐ Отзыв', user: '👤 Пользователь' };
  const link = (r) => ({ listing: '#/listing/', request: '#/requests', driver: '#/driver/', user: '#/user/', review: '#/user/' }[r.type]) + ({ listing: r.targetId, driver: r.targetId, user: r.targetId }[r.type] || (r.type === 'request' ? '' : r.ownerId));
  const st = { review: '⏳ На проверке', paid: '✅ Подтверждено', rejected: '❌ Отклонено', refunded: '↩️ Возвращено' };
  $app.innerHTML = `${adminNav('#/admin')}${mod ? `<h1>Жалобы ${reps.length ? `<span class="badge">${reps.length}</span>` : ''}</h1><p class="muted">Проверяйте жалобы в течение суток — это требование App Store.</p>
    ${reps.length ? reps.map((r) => `<div class="box"><div style="display:flex;justify-content:space-between;gap:8px"><b>${RT[r.type]}</b><span class="muted">${ago(r.createdAt)}</span></div>
      <div class="desc" style="margin:6px 0">${r.exists ? `<a href="${link(r)}" style="text-decoration:underline">${esc(r.title) || '(без текста)'}</a>` : '<span class="muted">Уже удалено</span>'}</div>
      <div class="muted">Автор: ${esc(r.ownerName)} ${r.ownerPhone ? '· ' + fmtPhone(r.ownerPhone) : ''}</div>
      <div style="margin:6px 0">Причина: <b>${esc(r.reason)}</b> <span class="muted">— от ${esc(r.authorName)}</span></div>
      <div class="row" style="flex-wrap:wrap"><button class="btn sm" data-rep="${r.id}" data-act="hide">Удалить контент</button><button class="btn sm danger" data-rep="${r.id}" data-act="ban">Заблокировать автора</button><button class="btn sm ghost" data-rep="${r.id}" data-act="dismiss">Нет нарушения</button></div></div>`).join('')
      : '<div class="box muted">Новых жалоб нет</div>'}` : ''}
    ${docs ? `<h1 style="margin-top:24px">Документы водителей</h1><p class="muted">Проверьте, что документ читается и имя совпадает с анкетой. Нажмите на фото, чтобы увеличить.</p>
    ${drv.length ? drv.map((d) => `<div class="box"><div style="display:flex;justify-content:space-between;gap:8px"><a href="#/driver/${d.id}"><b>${esc(d.name)}</b></a><span class="muted">стаж ${years(d.experience)} · ${esc(d.city)}</span></div>
      <div class="muted"><a href="tel:${esc(d.phone)}">${fmtPhone(d.phone)}</a></div>
      ${d.docs.map((x) => `<div class="docrow">${x.image ? `<img class="zoom" src="${esc(x.image)}" alt="">` : '<div class="noimgdoc">📄</div>'}<div class="in"><b>${esc(x.type)}</b><div class="muted">${date(x.at)}</div></div></div>`).join('')}
      <div class="row" style="margin-top:8px"><button class="btn green sm" data-dok="${d.id}">✅ Документы верны</button><button class="btn danger sm" data-dno="${d.id}">Отклонить</button></div></div>`).join('')
      : '<div class="box muted">Нет документов на проверке</div>'}` : ''}
    ${owner ? `<h1 style="margin-top:24px">Оплаты и возвраты</h1><p class="muted">Оплата через Finik подтверждается сама. Перевод в Mbank сверьте по коду и сумме, затем подтвердите.</p>
    ${list.length ? list.map((p) => `<div class="box"><div class="hd" style="display:flex;justify-content:space-between"><span><b>${money(p.amount)}</b>${p.testPaid ? ' <span class="tag">🧪 Тест</span>' : ''}</span><span>${st[p.status] || p.status}</span></div>
      <div>${esc(p.userName)} · <a href="tel:${esc(p.userPhone)}">${fmtPhone(p.userPhone)}</a></div>
      <div class="muted">${esc(p.planName)} · комментарий <b>${esc(p.ref)}</b> · ${p.codeAt ? new Date(p.codeAt).toLocaleString('ru-RU') : ''}</div>
      <div style="margin:8px 0">Код оплаты: <b class="ref">${esc(p.code)}</b>${p.activated && p.status === 'review' ? ' <span class="tag">Уже включено (авто)</span>' : ''}</div>
      ${p.reason ? `<div class="muted">Причина: ${esc(p.reason)}</div>` : ''}
      ${p.refund ? `<div class="muted">Вернули ${money(p.refund.amount)} · ${new Date(p.refund.at).toLocaleString('ru-RU')}</div>` : ''}
      ${p.doubles.map((d) => d.refundedAt ? `<div class="muted">Повторная оплата ${money(d.amount)} возвращена</div>` : `<div class="probar" style="background:#fef2f2;border-color:#fecaca"><span>Клиент заплатил ещё раз: <b>${money(d.amount)}</b>, код <b class="notr">${esc(d.code)}</b>. Верните эти деньги в кабинете Finik.</span><button class="btn sm ghost" data-dbl="${esc(d.code)}" data-pid="${p.id}">Деньги возвращены</button></div>`).join('')}
      ${p.status === 'paid' ? `<button class="btn ghost sm" data-refund="${p.id}">↩️ Возврат</button>` : ''}
      ${p.status === 'review' ? `<div class="row"><button class="btn green sm" data-ok="${p.id}">Подтвердить</button><button class="btn danger sm" data-no="${p.id}">Отклонить</button></div>` : ''}</div>`).join('') : '<div class="box muted">Оплат пока нет</div>'}` : ''}`;
  document.querySelectorAll('[data-rep]').forEach((b) => b.onclick = async () => {
    if (b.dataset.act === 'ban' && !confirm('Заблокировать автора? Он не сможет войти, весь его контент скроется.')) return;
    await api('/api/admin/reports/' + b.dataset.rep, { method: 'POST', body: { action: b.dataset.act } }); toast('Готово'); pageAdmin();
  });
  document.querySelectorAll('[data-dok]').forEach((b) => b.onclick = async () => { await api(`/api/admin/drivers/${b.dataset.dok}/verify`, { method: 'POST' }); toast('Отметка «Документы проверены» поставлена'); pageAdmin(); });
  document.querySelectorAll('[data-dno]').forEach((b) => b.onclick = async () => { const reason = prompt('Причина (увидит водитель):', 'Документ не читается, загрузите чёткое фото'); if (reason === null) return; await api(`/api/admin/drivers/${b.dataset.dno}/reject`, { method: 'POST', body: { reason } }); toast('Отклонено'); pageAdmin(); });
  document.querySelectorAll('[data-refund]').forEach((b) => b.onclick = () => refundSheet(list.find((p) => p.id === b.dataset.refund)));
  document.querySelectorAll('[data-dbl]').forEach((b) => b.onclick = async () => { if (!confirm('Вы уже вернули эти деньги в кабинете Finik?')) return; try { await api(`/api/admin/payments/${b.dataset.pid}/refund`, { method: 'POST', body: { double: b.dataset.dbl } }); toast('Готово'); pageAdmin(); } catch (e) { toast(e.message); } });
  document.querySelectorAll('[data-ok]').forEach((b) => b.onclick = async () => { await api(`/api/admin/payments/${b.dataset.ok}/approve`, { method: 'POST' }); toast('Оплата подтверждена'); pageAdmin(); });
  document.querySelectorAll('[data-no]').forEach((b) => b.onclick = async () => { const reason = prompt('Причина отказа (увидит клиент):', 'Оплата с таким кодом не найдена'); if (reason === null) return; await api(`/api/admin/payments/${b.dataset.no}/reject`, { method: 'POST', body: { reason } }); toast('Отклонено'); pageAdmin(); });
}

// ---------- Админ: виды техники ----------
// Картинка для плитки: уменьшаем и сохраняем прозрачный фон
function tileImage(file) {
  return new Promise((ok, no) => {
    const img = new Image();
    img.onerror = () => no(new Error('Не удалось открыть картинку'));
    img.onload = () => {
      const k = Math.min(1, 400 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.max(1, img.width * k); c.height = Math.max(1, img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src); ok(c.toDataURL('image/webp', 0.85));
    };
    img.src = URL.createObjectURL(file);
  });
}
async function pageTariff() {
  if (!ME?.user.owner) return noAccess();
  let t = await api('/api/admin/tariff');
  const send = async (body) => {
    try { t = await api('/api/admin/tariff', { method: 'POST', body }); META = await api('/api/meta'); await loadMe(); toast('Сохранено'); draw(); }
    catch (er) { toast(er.message, 4000); }
  };
  const field = (k, label) => `<label>${label}, сом</label><input name="${k}" type="number" inputmode="numeric" min="1" max="1000000" step="1" required value="${t.prices[k]}">`;
  const draw = () => {
    $app.innerHTML = `${adminNav('#/tariff')}<h1>Тарифы и акция</h1>
      <div class="box"><b>${t.promo ? '🎁 Акция включена' : 'Акция выключена'}</b>
        <p class="muted">${t.promo ? 'PRO бесплатно у всех. Купить PRO сейчас нельзя.' : 'PRO работает только у тех, кто оплатил.'}</p>
        <button type="button" class="btn ${t.promo ? 'ghost' : ''}" id="promo">${t.promo ? 'Выключить акцию' : 'Включить акцию: PRO бесплатно всем'}</button></div>
      <form class="box" id="prices"><b>Цены</b>
        ${field('pro1', 'PRO на 1 месяц')}${field('pro3', 'PRO на 3 месяца')}${field('pro12', 'PRO на 12 месяцев')}${field('top', 'ТОП за 1 день')}${field('vip', `VIP за ${META.vip.days} дня`)}
        <p class="muted">Скидка за 3 и 12 месяцев считается сама. Кто уже оплатил, у того ничего не изменится.</p>
        <button class="btn">Сохранить цены</button></form>`;
    document.getElementById('promo').onclick = () => {
      if (t.promo && !confirm('Выключить акцию? Бесплатно останется 1 объявление, 3 фото и 3 отклика в день. Уже размещённые объявления останутся.')) return;
      send({ promo: !t.promo });
    };
    document.getElementById('prices').onsubmit = (e) => { e.preventDefault(); send({ prices: Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, Number(v)])) }); };
  };
  draw();
}
async function pageCats() {
  if (!can('cats')) return noAccess();
  let list = await api('/api/admin/categories');
  const changed = async (next) => { list = next; META = await api('/api/meta'); draw(); };
  const run = async (fn) => { try { await changed(await fn()); } catch (er) { toast(er.message, 4000); } };
  const img = (c) => esc(c.image || `cat/${c.id}.svg`);
  const draw = () => {
    $app.innerHTML = `${adminNav('#/cats')}<h1>Виды техники</h1><p class="muted">Изменения сразу видны на сайте. В приложении — после повторного открытия.</p>
      <button type="button" class="btn" id="catAdd" style="margin-bottom:12px">+ Добавить вид техники</button>
      ${list.map((c, i) => `<div class="box catrow ${c.hidden ? 'off' : ''}"><img src="${img(c)}" alt=""><div class="in"><b class="notr">${esc(c.name)}</b><div class="muted notr">${esc(c.ky || '—')}</div>${c.hidden ? '<span class="tag">Скрыт</span>' : ''}</div>
        <div class="mvs"><button type="button" data-up="${i}" aria-label="Выше" ${i ? '' : 'disabled'}>↑</button><button type="button" data-down="${i}" aria-label="Ниже" ${i < list.length - 1 ? '' : 'disabled'}>↓</button></div>
        <button type="button" class="btn sm ghost" data-edit="${c.id}">Изменить</button></div>`).join('')}`;
    document.getElementById('catAdd').onclick = () => form();
    $app.querySelectorAll('[data-edit]').forEach((b) => b.onclick = () => form(list.find((c) => c.id === b.dataset.edit)));
    $app.querySelectorAll('[data-up],[data-down]').forEach((b) => b.onclick = () => {
      const i = +(b.dataset.up ?? b.dataset.down), to = b.dataset.up ? i : i + 2;
      run(() => api(`/api/admin/categories/${list[i].id}/move`, { method: 'POST', body: { to } }));
    });
  };
  const form = (c) => {
    let image = null, resetImage = false;
    const start = c ? img(c) : 'cat/other.svg', pos = c ? list.indexOf(c) + 1 : list.length;
    const m = modal(`<form class="catform"><h2 style="margin-top:0">${c ? 'Изменить вид техники' : 'Новый вид техники'}</h2>
      <label>Название на русском *</label><input name="name" maxlength="40" required value="${esc(c?.name || '')}">
      <label>Название на кыргызском</label><input name="ky" maxlength="40" value="${esc(c?.ky || '')}">
      <label>Картинка</label><div class="catpic"><img src="${start}" alt=""><label class="btn sm ghost">Выбрать картинку<input type="file" accept="image/*" hidden></label><button type="button" class="linkb" data-reset ${c?.ownImage ? '' : 'hidden'}>Вернуть прежнюю</button></div>
      <p class="muted" style="font-size:12px">Лучше всего техника сбоку, на белом или прозрачном фоне</p>
      <label>Место в списке</label><input name="pos" type="number" inputmode="numeric" min="1" max="${list.length + (c ? 0 : 1)}" value="${pos}">
      <button class="btn" style="margin-top:14px">Сохранить</button>
      ${c && c.id !== 'other' ? `<button type="button" class="btn ghost" data-hide style="margin-top:8px">${c.hidden ? 'Показать на сайте' : 'Скрыть с сайта'}</button>` : ''}
      ${c?.custom && !c.used ? '<button type="button" class="btn danger" data-del style="margin-top:8px">Удалить</button>' : ''}
      ${c?.used ? `<p class="muted" style="font-size:12px">Объявлений, заявок и анкет с этим видом: ${c.used}. Если скрыть, они останутся.</p>` : ''}
      <button type="button" class="linkb" data-x style="margin-top:10px">Закрыть</button></form>`);
    const f = m.querySelector('form'), pic = m.querySelector('.catpic img'), reset = m.querySelector('[data-reset]');
    f.querySelector('[type=file]').onchange = async (e) => {
      if (!e.target.files[0]) return;
      try { image = await tileImage(e.target.files[0]); resetImage = false; pic.src = image; reset.hidden = false; } catch (er) { toast(er.message); }
      e.target.value = '';
    };
    reset.onclick = () => { image = null; resetImage = !!c?.ownImage; pic.src = !c || c.custom ? 'cat/other.svg' : `cat/${c.id}.svg`; reset.hidden = true; };
    m.querySelector('[data-x]').onclick = () => m.remove();
    f.onsubmit = async (e) => {
      e.preventDefault();
      const btn = f.querySelector('button.btn'); btn.disabled = true;
      try {
        const next = await api('/api/admin/categories', { method: 'POST', body: { id: c?.id, name: f.elements.name.value, ky: f.elements.ky.value, pos: +f.elements.pos.value, image, resetImage } });
        m.remove(); await changed(next); toast('Сохранено');
      } catch (er) { toast(er.message, 4000); btn.disabled = false; }
    };
    const hide = m.querySelector('[data-hide]'), del = m.querySelector('[data-del]');
    if (hide) hide.onclick = () => { m.remove(); run(() => api(`/api/admin/categories/${c.id}/hide`, { method: 'POST', body: { on: !c.hidden } })); };
    if (del) del.onclick = () => { if (!confirm('Удалить этот вид техники?')) return; m.remove(); run(() => api('/api/admin/categories/' + c.id, { method: 'DELETE' })); };
  };
  draw();
}

// ---------- Установка приложения на телефон ----------
let installEvt = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || !!window.Capacitor?.isNativePlatform?.();
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; renderInstall(); });
window.addEventListener('appinstalled', () => { installEvt = null; renderInstall(); toast('Приложение установлено! Ищите иконку на главном экране'); });
function renderInstall() {
  const slot = document.getElementById('installSlot');
  if (!slot) return;
  let hidden = false; try { hidden = localStorage.getItem('installHidden') === '1'; } catch {}
  if (isStandalone() || hidden || (!installEvt && !isIOS)) return (slot.innerHTML = '');
  slot.innerHTML = `<div class="install"><img src="icons/icon-192.png" alt=""><div style="flex:1"><b>Приложение Specteh.KG</b>
    <div class="muted" style="font-size:13px">${installEvt ? 'Иконка на главном экране, открывается в один тап' : 'Нажмите <b>Поделиться</b> <span style="font-size:15px">⎋</span> внизу Safari → <b>«На экран Домой»</b>'}</div></div>
    ${installEvt ? '<button class="btn sm" id="instBtn">Установить</button>' : ''}<button class="x" id="instX" aria-label="Скрыть">✕</button></div>`;
  document.getElementById('instX').onclick = () => { try { localStorage.setItem('installHidden', '1'); } catch {} slot.innerHTML = ''; };
  const b = document.getElementById('instBtn');
  if (b) b.onclick = async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; renderInstall(); };
}
// В демо service worker отключён

// В приложении для iPhone оплата не показывается (правила App Store)
function pageNoPay() { $app.innerHTML = `<div class="empty"><div>⭐</div>${IOS_APP ? 'Этот раздел недоступен в приложении для iPhone.' : 'Оплата сейчас отключена. Пользоваться площадкой можно бесплатно'}<br><br><a class="btn sm" href="#/">На главную</a></div>`; }

// ---------- Роутер ----------
// Возврат «Назад» — на то же место страницы: позицию помним для каждого шага истории
history.scrollRestoration = 'manual';
const scrollPos = (() => { try { return JSON.parse(sessionStorage.getItem('scroll')) || {}; } catch { return {}; } })();
let pageKey = null, routeNo = 0;
window.addEventListener('scroll', () => { if (pageKey && !route.busy) scrollPos[pageKey] = Math.round(window.scrollY); }, { passive: true });
window.addEventListener('pagehide', () => { try { sessionStorage.setItem('scroll', JSON.stringify(scrollPos)); } catch { /* память браузера заполнена */ } });
async function route() {
  const no = ++routeNo;
  let key = history.state?.page;
  const back = key && key !== pageKey ? scrollPos[key] : 0;
  if (!key) { key = Date.now().toString(36) + no; history.replaceState({ page: key }, ''); }
  pageKey = key; route.busy = true;
  // Обычный адрес /listing/… приходит из соцсетей и поиска. Дальше сайт живёт на адресах с решёткой
  const direct = /^\/(listing|driver|request)\/\w+$/.test(location.pathname);
  if (direct && location.hash) history.replaceState(history.state, '', '/' + location.hash);
  const [p, qs] = (location.hash.slice(1) || (direct ? location.pathname : '/')).split('?');
  const params = new URLSearchParams(qs || '');
  const parts = p.split('/').filter(Boolean);
  const tab = { '': 'home', parts: 'home', favorites: 'home', listing: 'home', user: 'home', requests: 'requests', request: 'requests', new: 'new', drivers: 'drivers', driver: 'drivers', 'edit-listing': 'profile', 'edit-request': 'profile', pro: 'profile', pay: 'profile', profile: 'profile', reset: 'profile', admin: 'profile', cats: 'profile', tariff: 'profile', stats: 'profile', staff: 'profile' }[parts[0] || ''];
  document.querySelectorAll('.tabbar a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
  window.scrollTo(0, 0);
  document.querySelectorAll('.modal.login').forEach((m) => m.remove());
  try {
    const pages = { stats: pageStats, staff: pageStaff, parts: pageParts, favorites: pageFavorites, listing: () => pageListing(parts[1]), user: () => pageUser(parts[1]), requests: pageRequests, request: () => pageRequest(parts[1]), drivers: pageDrivers, driver: () => pageDriver(parts[1]), 'edit-listing': () => pageEditListing(parts[1]), 'edit-request': () => pageEditRequest(parts[1]), new: () => pageNew(params), pro: IOS_APP ? pageNoPay : pagePro, pay: IOS_APP ? pageNoPay : () => pagePay(parts[1]), profile: pageProfile, reset: pageReset, admin: pageAdmin, cats: pageCats, tariff: pageTariff };
    if (!parts[0]) await pageHome();
    else if (pages[parts[0]]) await pages[parts[0]]();
    else $app.innerHTML = '<div class="empty"><div>🤷</div>Страница не найдена</div>';
    if (no === routeNo && back) window.scrollTo(0, back);
  } catch (e) { if (no === routeNo) $app.innerHTML = `<div class="empty"><div>⚠️</div>${esc(e.message)}</div>`; }
  if (no === routeNo) route.busy = false;
}
// Новая версия сайта: вкладка могла быть открыта давно. Обновляем её сами, но не когда человек что-то заполняет
const PAGE_V = document.querySelector('meta[name=version]')?.content || '%';
let newV = '', typed = false, checkedAt = 0;
const updateSite = (leaving) => {
  if (!newV || sessionStorage.getItem('reloaded') === newV) return false;
  if (Object.values(draft.photos).some((p) => p?.length) || document.querySelector('.modal') || (typed && !leaving)) return false;
  sessionStorage.setItem('reloaded', newV); location.reload(); return true;
};
async function checkVersion() {
  if (PAGE_V.startsWith('%') || document.hidden || Date.now() - checkedAt < 60e3) return;
  checkedAt = Date.now();
  const r = await fetch('/api/version', { cache: 'no-store' }).then((x) => x.json()).catch(() => null);
  if (r?.v && r.v !== PAGE_V) { newV = r.v; updateSite(false); }
}
document.addEventListener('input', () => { typed = true; });
document.addEventListener('visibilitychange', checkVersion);
// Вернулся из Telegram в профиль: сразу показываем, что уведомления включены
document.addEventListener('visibilitychange', async () => {
  const btn = document.getElementById('tgOn');
  if (document.hidden || !btn) return;
  await loadMe();
  if (ME?.telegram === 'on' && btn.isConnected) pageProfile();
});
window.addEventListener('pageshow', checkVersion);
setInterval(checkVersion, 5 * 60e3);
window.addEventListener('hashchange', () => { if (updateSite(true)) return; typed = false; route(); checkVersion(); });
// «Назад» к объявлению, открытому по обычному адресу: решётки нет, и hashchange не срабатывает
window.addEventListener('popstate', () => { if (!location.hash && location.pathname !== '/' && !window.__demoRequire) route(); });
// Тил которгуч: орусча ↔ кыргызча
const langBtn = document.getElementById('langBtn');
if (langBtn) { const ky = window.I18N?.lang === 'ky'; langBtn.textContent = ky ? '🌐 Русский' : '🌐 Кыргызча'; langBtn.onclick = () => window.I18N.setLang(ky ? 'ru' : 'ky'); }
(async () => { await window.I18N?.ready; META = await api('/api/meta'); await loadMe(); route(); visit(); })();
// Посещение для статистики площадки: раз в день, без имени и номера. Метка рекламы приходит в ссылке: /?utm_source=instagram
let visitDay = '';
function visit() {
  const day = new Date().toDateString(); if (day === visitDay || document.hidden) return;
  visitDay = day;
  const qs = new URLSearchParams(location.search), utm = qs.get('utm_source') || (qs.has('igsh') || qs.has('igshid') ? 'instagram' : qs.has('ttclid') ? 'tiktok' : qs.has('gclid') ? 'google' : qs.has('fbclid') ? 'facebook' : '');
  let ref = ''; try { ref = new URL(document.referrer).hostname; } catch { /* пришёл по прямой ссылке */ }
  ping('/api/visit', { utm, ref, ...(window.Capacitor?.isNativePlatform?.() ? { app: 1 } : {}) });
  if (qs.has('utm_source')) history.replaceState(history.state, '', location.pathname + location.hash);
}
document.addEventListener('visibilitychange', () => { if (META) visit(); });
