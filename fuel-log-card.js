/* Fuel Log Card – a fuel log for one or more cars: fill-ups, consumption, cost and price history, saved in a local calendar.
   All Home Assistant languages, follows the user's language.  MIT License – see LICENSE */
const FLC_VERSION = '1.1.0';
// English and German are built in. All other languages of Home Assistant are in fuel-log-card-lang.js (made from translations/*.json) and are loaded when needed.
const FLC_ALIAS = { 'es-419': 'es', gsw: 'de', nn: 'nb', no: 'nb' };
const FLC_CODES = ['af', 'ar', 'bg', 'bn', 'bs', 'ca', 'cs', 'cy', 'da', 'el', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fr', 'fy', 'ga', 'gl', 'he', 'hi', 'hr', 'hu', 'hy', 'id', 'is', 'it', 'ja', 'ka', 'ko', 'lb', 'lt', 'lv', 'mk', 'ml', 'ms', 'nb', 'nl', 'pl', 'pt', 'pt-BR', 'ro', 'ru', 'sk', 'sl', 'sq', 'sr', 'sr-Latn', 'sv', 'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi', 'zh-Hans', 'zh-Hant'];
const FLC_CARDS = new Set(), FLC_WAIT = {};
const FLC_LOAD = (l) => {
  if (FLC_WAIT[l]) return;
  FLC_WAIT[l] = import(new URL('./fuel-log-card-lang.js?v=' + FLC_VERSION, import.meta.url)).then((m) => {
    const x = m.load(l); if (!x) return;
    FLC_FORM[l] = x.FLC_FORM; FLC_I18N[l] = x.FLC_I18N;
    FLC_CARDS.forEach((ref) => { const c = ref.deref(); if (!c) { FLC_CARDS.delete(ref); return; } const h = c._hass || c._h; if (h) { c._sig = null; c.hass = h; } });
  }).catch((e) => console.warn('fuel-log-card: language file not loaded, texts stay in English', e));
};
const FLC_LANG = (h) => {
  const w = String((h && ((h.locale && h.locale.language) || h.language)) || 'en'), l = FLC_ALIAS[w] || (FLC_CODES.includes(w) ? w : w.split('-')[0]);
  if (FLC_I18N[l]) return l;
  if (FLC_CODES.includes(l)) FLC_LOAD(l);
  return 'en';
};
const FLC_I18N = {
  en: { title: 'Fuel log', car: 'Car', date: 'Date', amount: 'Amount', odo: 'Odometer', per: (u) => `Price per ${u}`, total: 'Total price', full: 'Filled up completely', use: 'Consumption', cost: (u) => `Cost per ${u}`, sum: 'Cost', none: 'No entries yet', del: 'Delete', sure: 'Really delete this entry?', need: 'Please enter the amount', dist: 'Distance driven', add: 'New entry', save: 'Save', saving: 'Saving …', cancel: 'Cancel', fail: 'Saving failed', opt: 'optional', year: 'Last 12 months', loading: 'Loading …', gone: 'not available' },
  de: { title: 'Tankbuch', car: 'Auto', date: 'Datum', amount: 'Menge', odo: 'Kilometerstand', per: (u) => `Preis pro ${u}`, total: 'Gesamtpreis', full: 'Vollgetankt', use: 'Verbrauch', cost: (u) => `Kosten pro ${u}`, sum: 'Kosten', none: 'Noch keine Einträge', del: 'Löschen', sure: 'Diesen Eintrag wirklich löschen?', need: 'Bitte die Menge eintragen', dist: 'Gefahrene Strecke', add: 'Neuer Eintrag', save: 'Speichern', saving: 'Speichert …', cancel: 'Abbrechen', fail: 'Speichern fehlgeschlagen', opt: 'optional', year: 'Letzte 12 Monate', loading: 'Lädt …', gone: 'nicht erreichbar' },
};
// Labels of the visual editor follow the language of the Home Assistant user.
const FLC_UI = (o) => { const el = document.querySelector('home-assistant'); return o[FLC_LANG(el && el.hass)]; };
const FLC_FORM = {
  en: { calendar: 'Local calendar in which the entries are saved', cars: 'Cars, separated by commas', title: 'Title', currency: 'Currency', compact: 'Compact view' },
  de: { calendar: 'Lokaler Kalender, in dem die Einträge gespeichert werden', cars: 'Autos, durch Kommas getrennt', title: 'Titel', currency: 'Währung', compact: 'Kompakte Ansicht' },
};
// Numbers and times follow the user's Home Assistant profile (number format, 12/24 hours).
let FLC_F = { n: 'en', t: {} }, FLC_L = null;
const FLC_SYNC = (h) => {
  const l = (h && h.locale) || null; if (!l || l === FLC_L) return; FLC_L = l;
  const num = { comma_decimal: 'en-US', decimal_comma: 'de', space_comma: 'fr', quote_decimal: 'de-CH', system: undefined }, f = l.number_format in num ? num[l.number_format] : l.language || 'en';
  let n = f; try { new Intl.NumberFormat(f); } catch (e) { n = 'en'; }
  FLC_F = { n, t: l.time_format === '12' ? { hour: 'numeric', hour12: true } : l.time_format === '24' ? { hourCycle: 'h23' } : {} };
};
// Accessibility: keyboard operation, names for screen readers, visible focus, no motion when the system asks for it.
const FLC_A11Y = (card, o) => {
  if (!card._i18n) { card._i18n = true; FLC_CARDS.add(new WeakRef(card)); }
  const root = card.shadowRoot; if (!root || root._a11y) return; root._a11y = true;
  try { const s = new CSSStyleSheet(); s.replaceSync('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}svg{direction:ltr}:is(button,a,input,select,[tabindex]):focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-2px}'); root.adoptedStyleSheets = [...root.adoptedStyleSheets, s]; } catch (e) { /* old browser */ }
  const all = (q) => (q ? [...root.querySelectorAll(q)] : []), set = (e, k, v) => { if (v && !e.hasAttribute(k)) e.setAttribute(k, v); }, txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const foc = () => all('button,a[href],input,select,[tabindex="0"]');
  // Name of a field or group: the label in front of it; for a switch the chosen side.
  const before = (e) => { for (let n = e; n && n !== root; n = n.parentNode) for (let p = n.previousElementSibling; p; p = p.previousElementSibling) if (p.matches(o.label)) return txt(p.querySelector('.on') || p); return ''; };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let last = null;
  // Right-to-left languages: a number and its unit stay together and in their order.
  const ltr = () => {
    if (getComputedStyle(card).direction !== 'rtl') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
    const unit = '(?:°[CF]?|%|mph|km\\/h|m\\/s|kn|Bft|mm|cm|in|hPa|mbar|inHg|mmHg|kPa|psi|kg|g|AM|PM|min|h|s)(?:\\/h)?(?![A-Za-z])(?:\\s?\\/\\s?3\\s?h)?', num = '\\d(?:[\\d.,:/–]*\\d)?'; const re = new RegExp(`(?<![\\w.,])(?:[-+−]?${num}\\s?${unit}|[-+−]${num})|°[CF]`, 'g');
    l.forEach((n) => { if (/[\d°]/.test(n.data) && !n.data.includes('\u2066') && !n.parentNode.closest('style,svg,option')) n.data = n.data.replace(re, '\u2066$&\u2069'); });
  };
  const run = () => {
    ltr();
    all(o.keys).forEach((e) => { if (!e.matches('button,a')) { set(e, 'tabindex', '0'); set(e, 'role', 'button'); } });
    all(o.toggles).forEach((e) => set(e, 'aria-pressed', String(e.classList.contains('on'))));
    all(o.hide).forEach((e) => set(e, 'aria-hidden', 'true'));
    all(o.alert).forEach((e) => set(e, 'role', 'alert'));
    if (o.label) { all('input:not([type=checkbox]),select').forEach((e) => set(e, 'aria-label', before(e))); all(o.groups).forEach((e) => { set(e, 'role', 'group'); set(e, 'aria-label', before(e)); }); }
    all('svg').forEach((e) => { const n = o.svg ? o.svg(e, txt, card) : ''; if (n) { set(e, 'role', 'img'); set(e, 'aria-label', n); } else if (!e.hasAttribute('role')) set(e, 'aria-hidden', 'true'); });
    if (o.more) o.more(root, set, card);
    if (calm) all('animate,animateTransform,animateMotion').forEach((e) => e.remove());
    // The card is redrawn on updates: give the focus back to the same control.
    if (last && !last.el.isConnected && !root.activeElement) { const n = foc()[last.i]; if (n && n.tagName === last.el.tagName) setTimeout(() => { if (n.isConnected && !root.activeElement) n.focus({ preventScroll: true }); }); else last = null; }
  };
  root.addEventListener('focusin', (e) => { last = { el: e.target, i: foc().indexOf(e.target) }; });
  root.addEventListener('focusout', (e) => { const el = e.target; setTimeout(() => { if (last && last.el === el && el.isConnected) last = null; }); });
  root.addEventListener('keydown', (e) => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && o.keys && t.matches(o.keys) && !t.matches('button,a')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); } });
  new MutationObserver(run).observe(root, { childList: true });  new MutationObserver(ltr).observe(root, { childList: true, subtree: true }); run();
};
// Every fill-up is an all-day event of a local calendar. The last line of its description holds the values, e.g.
// fuel-log: {"car":"Golf","fuel":41.2,"unit":"L","odo":156913,"dist":"km","total":64.27,"full":true}
const FLC_MARK = 'fuel-log: ';
const FLC_HUE = ['#2b86c9', '#2f9e5b', '#a05fc4', '#c26a12', '#c2405f', '#52767f'];
// Amounts and distances are kept in the unit they were entered in and converted for display.
const FLC_VOL = { L: 1, gal: 3.785411784 }, FLC_DIST = { km: 1, mi: 1.609344 };
const flcCars = (c) => { const s = c && c.cars, a = (Array.isArray(s) ? s : String(s == null ? '' : s).split(',')).map((x) => String(x && typeof x === 'object' ? x.name || '' : x == null ? '' : x).trim()).filter(Boolean); return a.length ? [...new Set(a)] : ['Car']; };
// "1.234,5", "1,234.5" and "1234.5" are all understood.
const flcNum = (s) => {
  s = String(s == null ? '' : s).replace(/[\s\u00a0\u202f'’]/g, ''); if (!s) return null;
  const c = s.lastIndexOf(','), p = s.lastIndexOf('.');
  if (c >= 0 && p >= 0) s = c > p ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, ''); else if (c >= 0) s = s.replace(',', '.');
  const v = Number(s); return Number.isFinite(v) && v >= 0 ? v : null;
};
// An odometer has no three decimal places: "156.913" and "156,913" are both 156913.
const flcOdo = (s) => { const t = String(s == null ? '' : s).replace(/[\s\u00a0\u202f'’]/g, ''); return /^\d{1,3}([.,]\d{3})+$/.test(t) ? Number(t.replace(/[.,]/g, '')) : flcNum(t); };
const flcDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
class FuelLogCard extends HTMLElement {
  static getStubConfig(h) { const C = Object.keys((h && h.states) || {}).filter((i) => i.startsWith('calendar.')), E = (h && h.entities) || {}; return { calendar: C.find((i) => /fuel|tank/.test(i)) || C.find((i) => E[i] && E[i].platform === 'local_calendar') || '', cars: 'Car' }; }
  static getConfigForm() {
    const T = FLC_UI(FLC_FORM);
    return {
      schema: [
        { name: 'calendar', required: true, selector: { entity: { filter: { domain: 'calendar', integration: 'local_calendar' } } } },
        { name: 'cars', selector: { text: {} } }, { name: 'title', selector: { text: {} } }, { name: 'currency', selector: { text: {} } }, { name: 'compact', selector: { boolean: {} } },
      ],
      computeLabel: (s) => T[s.name] || '',
    };
  }
  setConfig(c) {
    if (!c || !c.calendar || !String(c.calendar).startsWith('calendar.')) throw new Error('calendar (a local calendar) is required');
    this._c = c; this._sig = null; this._ev = null; this._t = 0; this._car = Math.min(this._car || 0, flcCars(c).length - 1);
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    FLC_A11Y(this, { toggles: '.ch', alert: '.err', svg: (e, t, card) => (e.classList.contains('gr') ? card._chart : '') });
  }
  connectedCallback() { if (!this._on) this._on = (e) => { if (e.detail === this._c.calendar) { this._t = 0; if (this._hass) this._load(); } }; window.addEventListener('fuel-log-changed', this._on); }
  disconnectedCallback() { window.removeEventListener('fuel-log-changed', this._on); }
  getCardSize() { return this._c.compact ? 4 : 8; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 6 }; }

  set hass(h) {
    FLC_SYNC(h); this._hass = h;
    const s = h.states[this._c.calendar], sig = FLC_LANG(h) + (s ? s.last_updated : '-');
    if (sig !== this._sig) { this._sig = sig; if (!this._open) this._render(); }
    if (Date.now() - this._t > 600e3) this._load();
  }

  async _load() {
    this._t = Date.now(); const end = new Date(), y = end.getFullYear(); end.setDate(end.getDate() + 2);
    try {
      const r = await this._hass.callApi('GET', `calendars/${encodeURIComponent(this._c.calendar)}?start=${encodeURIComponent(new Date(y - 30, 0, 1).toISOString())}&end=${encodeURIComponent(end.toISOString())}`);
      const out = [];
      (r || []).forEach((e) => {
        const d = String(e.description || ''), i = d.lastIndexOf(FLC_MARK), day = e.start && (e.start.date || String(e.start.dateTime || '').slice(0, 10)); if (i < 0 || !/^\d{4}-\d\d-\d\d$/.test(day || '')) return;
        let v; try { v = JSON.parse(d.slice(i + FLC_MARK.length).split('\n')[0]); } catch (x) { return; }
        const num = (n) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : null), l = num(v.fuel), p = day.split('-').map(Number); if (!l || typeof v.car !== 'string') return;
        const odo = num(v.odo); out.push({ uid: e.uid, day, t: new Date(p[0], p[1] - 1, p[2], 12).getTime(), car: v.car, l: l * (FLC_VOL[v.unit] || 1), km: odo && odo * (FLC_DIST[v.dist] || 1), total: num(v.total), full: v.full !== false });
      });
      this._ev = out.sort((a, b) => a.t - b.t || (a.km || 0) - (b.km || 0)); this._bad = false;
    } catch (e) { this._ev = this._ev || []; this._bad = true; }
    if (!this._open) this._render();
  }

  // Consumption counts from one full tank to the next; everything filled in between belongs to that distance.
  _calc(car) {
    const A = (this._ev || []).filter((e) => e.car === car), legs = []; let last = null, l = 0, cost = 0, known = true;
    A.forEach((e) => {
      l += e.l; if (e.total == null) known = false; else cost += e.total;
      if (!e.full || !e.km) return;
      if (last && e.km > last.km) legs.push({ t: e.t, uid: e.uid, km: e.km - last.km, l, cost: known ? cost : null });
      last = e; l = 0; cost = 0; known = true;
    });
    const from = Date.now() - 365.25 * 864e5, Y = legs.filter((x) => x.t >= from), sum = (a, k) => a.reduce((x, y) => x + (y[k] || 0), 0), P = Y.filter((x) => x.cost != null);
    return { A, legs, year: { l: sum(Y, 'l'), km: sum(Y, 'km'), paid: sum(A.filter((e) => e.t >= from), 'total'), pkm: sum(P, 'km'), pcost: sum(P, 'cost') } };
  }

  _render() {
    const h = this._hass, c = this._c; if (!h) return;
    const T = FLC_I18N[FLC_LANG(h)], loc = (h.locale && h.locale.language) || h.language || 'en', U = (h.config && h.config.unit_system) || {};
    const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    const vol = U.volume === 'gal' ? 'gal' : 'L', dis = U.length === 'mi' ? 'mi' : 'km', V = FLC_VOL[vol], D = FLC_DIST[dis], mpg = vol === 'gal' && dis === 'mi', code = (v) => (/^[A-Za-z]{3}$/.test(String(v || '').trim()) ? String(v).trim().toUpperCase() : ''), cur = code(c.currency) || code(h.config && h.config.currency) || 'EUR';
    const nf = (v, d = 0) => (v == null || !Number.isFinite(v) ? '–' : v.toLocaleString(FLC_F.n, { minimumFractionDigits: d, maximumFractionDigits: d }));
    const money = (v, d = 2) => { if (v == null || !Number.isFinite(v)) return '–'; try { return v.toLocaleString(FLC_F.n, { style: 'currency', currency: cur, minimumFractionDigits: d, maximumFractionDigits: d }); } catch (e) { return `${nf(v, d)} ${cur}`; } };
    const date = (t) => new Date(t).toLocaleDateString(loc, { day: 'numeric', month: 'numeric', year: 'numeric' });
    // mpg in countries with gallons and miles, otherwise litres per 100 km.
    const use = (l, km) => (mpg ? (km / D) / (l / V) : (l / V) / (km / D) * 100), useU = mpg ? 'mpg' : `${vol}/100 ${dis}`;
    const names = flcCars(c), car = names[this._car] || names[0], st = this._ev ? this._calc(car) : null, col = FLC_HUE[this._car % FLC_HUE.length], title = c.title != null ? c.title : T.title;
    const chips = names.length > 1 ? `<div class="cs">${names.map((n, i) => `<button class="ch${n === car ? ' on' : ''}" data-car="${i}">${esc(n)}</button>`).join('')}</div>` : '';
    let main = '';
    if (!st) main = `<div class="note">${T.loading}</div>`;
    else {
      const y = st.year, last = st.A[st.A.length - 1], fact = (k, v, u) => `<div><span>${k}</span><b>${v}${u ? ` <small>${u}</small>` : ''}</b></div>`;
      if (this._bad) main += `<div class="note err">${T.gone}: ${esc(c.calendar)}</div>`;
      if (!last && !this._bad) main += `<div class="note">${T.none}</div>`;
      if (last) main += `<div class="cp">${T.year}</div><div class="fa">${fact(T.use, y.km ? nf(use(y.l, y.km), 1) : '–', useU)}${fact(T.cost('100 ' + dis), y.pkm ? money(y.pcost / (y.pkm / D) * 100) : '–')}${fact(T.dist, y.km ? nf(y.km / D) : '–', dis)}${fact(T.sum, money(y.paid, 0))}</div>`;
      const G = st.legs.slice(-16); this._chart = '';
      if (G.length > 2 && !c.compact) {
        const vals = G.map((x) => use(x.l, x.km)), mx = Math.max(...vals), avg = use(G.reduce((a, x) => a + x.l, 0), G.reduce((a, x) => a + x.km, 0)), w = 300 / G.length, Y = (v) => 56 - 50 * v / mx;
        this._chart = `${T.use}, ${esc(car)}: ${G.map((x, i) => `${date(x.t)} ${nf(vals[i], 1)}`).join(', ')} ${useU}`;
        main += `<div class="cp">${T.use} (${useU})</div><svg viewBox="0 0 300 70" class="gr">${G.map((x, i) => `<g><title>${esc(date(x.t))} · ${nf(vals[i], 1)} ${useU}</title><rect x="${(i * w + 1.5).toFixed(1)}" y="${Y(vals[i]).toFixed(1)}" width="${(w - 3).toFixed(1)}" height="${(56 - Y(vals[i])).toFixed(1)}" rx="1.5"/></g>`).join('')}<path d="M0,${Y(avg).toFixed(1)}H300"/><text x="0" y="67">${esc(date(G[0].t))}</text><text x="300" y="67" text-anchor="end">${esc(date(G[G.length - 1].t))}</text></svg>`;
      }
      const rows = st.A.slice().reverse().slice(0, this._all ? 500 : c.compact ? 3 : 5);
      if (rows.length) main += `<ul>${rows.map((e) => { const leg = st.legs.find((x) => x.uid === e.uid && x.t === e.t); return `<li><div><b>${esc(date(e.t))}</b><span>${nf(e.l / V, 2)} ${vol}${e.total ? ` · ${money(e.total)} · ${money(e.total / (e.l / V), 3)}/${vol}` : ''}</span><span>${[e.km ? `${nf(e.km / D)} ${dis}` : '', leg ? `${nf(use(leg.l, leg.km), 1)} ${useU}` : ''].filter(Boolean).join(' · ')}</span></div>${e.uid ? `<button class="x" data-del="${esc(e.uid)}" aria-label="${T.del}: ${esc(date(e.t))}" title="${T.del}"><svg viewBox="0 0 24 24"><path d="M9 3h6l1 2h4v2H4V5h4zM6 9h12l-1 12H7zM10 11v8M14 11v8"/></svg></button>` : ''}</li>`; }).join('')}</ul>${st.A.length > rows.length ? `<button class="mo">+ ${nf(st.A.length - rows.length)}</button>` : ''}`;
    }
    const F = this._f || {}, field = (id, label, u, extra = '') => `<label><span>${label}${u ? ` <small>${u}</small>` : ''}</span><input id="${id}" autocomplete="off" ${extra} value="${esc(F[id] || '')}"></label>`;
    const today = flcDay(new Date()), form = !this._open ? `<button class="p" id="new">+ ${T.add}</button>` : `<form><div class="cp">${T.add} · ${esc(car)}</div><div class="gd">
${field('d', T.date, '', `type="date" max="${today}"`)}${field('l', T.amount, vol, 'inputmode="decimal"')}${field('u', T.per(vol), esc(cur), 'inputmode="decimal"')}${field('s', T.total, esc(cur), 'inputmode="decimal"')}${field('o', T.odo, dis, 'inputmode="decimal"')}</div>
<label class="ck"><input type="checkbox" id="full"${F.full === false ? '' : ' checked'}>${T.full}</label>${this._msg ? `<div class="err">${esc(this._msg)}</div>` : ''}<div class="bt"><button type="button" class="p" id="ok"${this._busy ? ' disabled' : ''}>${this._busy ? T.saving : T.save}</button><button type="button" id="no">${T.cancel}</button></div></form>`;
    this.shadowRoot.innerHTML = `<style>
ha-card{display:block;padding:16px;--c:${col};--mut:var(--secondary-text-color,#666)}.ti{font-size:19px;margin-bottom:10px}small{font-size:12px;font-weight:400;color:var(--mut)}
.cs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}.cp{font-size:13px;color:var(--mut);margin:14px 0 6px}
.fa{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:10px 16px}.fa div{display:flex;flex-direction:column;min-width:0}.fa span{font-size:12px;color:var(--mut);overflow-wrap:anywhere}.fa b{font-size:20px;line-height:1.2;overflow-wrap:anywhere}
.gr{display:block;width:100%;height:auto}.gr rect{fill:var(--c)}.gr path{stroke:var(--primary-text-color,#222);stroke-width:1;stroke-dasharray:4 3;fill:none;opacity:.6}.gr text{font-size:9px;fill:var(--mut)}
ul{list-style:none;margin:14px 0 0;padding:0}li{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--divider-color,#ddd)}li div{display:flex;flex-direction:column;min-width:0;font-size:13px}li span{color:var(--mut);overflow-wrap:anywhere}
button{font:inherit;font-size:14px;cursor:pointer;min-height:36px;border-radius:99px;border:1px solid var(--divider-color,#ccc);background:none;color:var(--primary-text-color,#212121);padding:6px 16px}button:disabled{opacity:.6;cursor:default}
.p,.ch.on{background:color-mix(in srgb,var(--c) 22%,transparent);border-color:var(--c)}#new{margin-top:14px}.x{border:0;padding:6px;width:36px;flex:none}.x svg{width:20px;height:20px;display:block;fill:none;stroke:var(--mut);stroke-width:1.6}.mo{margin-top:6px;margin-inline-end:8px}
.gd{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px 14px}label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--mut);justify-content:flex-end;min-width:0}
input{font:inherit;font-size:16px;color:var(--primary-text-color,#212121);background:var(--secondary-background-color,#f1f1f1);border:1px solid var(--mut);border-radius:8px;padding:8px 10px;min-width:0;width:100%;box-sizing:border-box}
.ck{flex-direction:row;align-items:center;justify-content:flex-start;margin-top:12px;color:var(--primary-text-color,#212121)}.ck input{width:20px;height:20px;accent-color:var(--c)}.bt{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
.note{font-size:13px;color:var(--mut);margin-top:12px}.err{color:color-mix(in srgb,var(--error-color,#db4437) 70%,var(--primary-text-color,#212121));font-size:13px;margin-top:10px}
</style><ha-card>${title === '' ? '' : `<div class="ti">${esc(title)}</div>`}${chips}${this._open ? form + main : main + form}</ha-card>`;
    this._bind(T, { vol, dis, cur, car, money, nf });
  }

  _bind(T, x) {
    const R = this.shadowRoot, on = (q, ev, f) => R.querySelectorAll(q).forEach((e) => e.addEventListener(ev, () => f(e))), h = this._hass, cal = this._c.calendar;
    const keep = () => { const g = (i) => R.querySelector('#' + i); if (g('l')) this._f = { d: g('d').value, l: g('l').value, u: g('u').value, s: g('s').value, o: g('o').value, full: g('full').checked, by: (this._f || {}).by }; };
    const changed = () => { window.dispatchEvent(new CustomEvent('fuel-log-changed', { detail: cal })); };
    on('[data-car]', 'click', (e) => { keep(); this._car = Number(e.dataset.car); this._all = false; this._render(); });
    on('.mo', 'click', () => { keep(); this._all = true; this._render(); });
    on('#new', 'click', () => { this._open = true; this._msg = ''; this._f = { d: flcDay(new Date()) }; this._render(); const i = R.querySelector('#l'); if (i) i.focus(); });
    on('#no', 'click', () => { this._open = false; this._f = null; this._render(); });
    on('[data-del]', 'click', async (e) => {
      if (!window.confirm(T.sure)) return;
      try { await h.callWS({ type: 'calendar/event/delete', entity_id: cal, uid: e.dataset.del }); changed(); } catch (err) { this._bad = true; this._render(); }
    });
    // Price per litre and total price complete each other.
    const put = (v, d) => { const t = v.toFixed(d); return (1.5).toLocaleString(FLC_F.n).includes(',') ? t.replace('.', ',') : t; }, mix = (from) => { keep(); const F = this._f, l = flcNum(F.l), u = flcNum(F.u), s = flcNum(F.s); if (from !== 'l') F.by = from; if (!l) return; if (F.by === 's' && s != null) R.querySelector('#u').value = (F.u = put(s / l, 3)); else if (F.by === 'u' && u != null) R.querySelector('#s').value = (F.s = put(u * l, 2)); };
    ['l', 'u', 's'].forEach((i) => on('#' + i, 'change', () => mix(i)));
    const fo = R.querySelector('form'); if (fo) fo.addEventListener('submit', (e) => e.preventDefault());
    on('#ok', 'click', async () => {
      keep(); const F = this._f, l = flcNum(F.l), s = flcNum(F.s), o = flcOdo(F.o);
      if (!l || !/^\d{4}-\d\d-\d\d$/.test(F.d) || F.d > flcDay(new Date())) { this._msg = !l ? T.need : T.date; this._render(); return; }
      this._busy = true; this._msg = ''; this._render();
      const p = F.d.split('-').map(Number), val = { car: x.car, fuel: l, unit: x.vol, ...(o ? { odo: o, dist: x.dis } : {}), ...(s ? { total: s } : {}), full: F.full };
      const sum = [x.car, `${x.nf(l, 2)} ${x.vol}`, s ? x.money(s) : '', o ? `${x.nf(o)} ${x.dis}` : ''].filter(Boolean).join(' · ');
      try {
        await h.callService('calendar', 'create_event', { entity_id: cal, summary: sum, description: FLC_MARK + JSON.stringify(val), start_date: F.d, end_date: flcDay(new Date(p[0], p[1] - 1, p[2] + 1)) });
        this._open = false; this._f = null; this._busy = false; this._render(); changed();
      } catch (err) { this._busy = false; this._msg = `${T.fail}: ${(err && err.message) || ''}`; this._render(); }
    });
  }
}
if (!customElements.get('fuel-log-card')) customElements.define('fuel-log-card', FuelLogCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'fuel-log-card')) window.customCards.push({ type: 'fuel-log-card', name: 'Fuel Log Card', description: 'Fuel log with consumption and cost, saved in a local calendar', preview: true, documentationURL: 'https://github.com/matthiasnattke/fuel-log-card', getEntitySuggestion: (h, id) => { const s = h && h.states && h.states[id], e = (h && h.entities && h.entities[id]) || {}; return s && id.startsWith('calendar.') && e.platform === 'local_calendar' && /fuel|refuel|tank/i.test(id + ' ' + (s.attributes.friendly_name || '')) ? { config: { type: 'custom:fuel-log-card', calendar: id, cars: 'Car' } } : null; } });
console.info(`%c FUEL-LOG-CARD %c ${FLC_VERSION} `, 'color:#fff;background:#2b86c9;font-weight:700', 'color:#2b86c9;background:#fff');
{ const el = document.querySelector('home-assistant'); if (el && el.hass) FLC_LANG(el.hass); }
