import { loadState, saveState, requestPersistence } from './db.js';
import * as U from './utils.js';

const { esc, eur, toMin, fromMin } = U;
const $ = (s, r = document) => r.querySelector(s);

// ===== Costanti =====
const PPM = 1.6; // pixel per minuto nell'agenda (96 px = 1 ora)
const COLORS = ['#c97b84', '#7a9e9f', '#b59a6d', '#8f86b8', '#d49a6a', '#6f9a7a', '#c78fb3', '#6b8fb3', '#a3a3a3'];
const METHODS = ['Contanti', 'Carta', 'Satispay', 'Bonifico', 'Altro'];
const WEEKDAYS = [[1, 'Lun'], [2, 'Mar'], [3, 'Mer'], [4, 'Gio'], [5, 'Ven'], [6, 'Sab'], [0, 'Dom']];
const DEFAULT_TPL =
  'Ciao {nome}! Ti ricordiamo il tuo appuntamento da {salone} {data} alle {ora} per {servizi}. Se hai bisogno di spostarlo rispondi pure a questo messaggio. A presto!';
const DEFAULT_CONFIRM_TPL =
  'Ciao {nome}! Il tuo appuntamento da {salone} è fissato per {data} alle {ora}: {servizi}. Se hai bisogno di spostarlo rispondi pure a questo messaggio. A presto!';

const I = {
  left: '<svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>',
  right: '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  wa: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path d="M9 10c0 3 2 5 5 5"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
  cash: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="3"/><circle cx="12" cy="12.5" r="2.5"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>',
  noshow: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.5-5 6.5-5s5.7 1.5 6.5 5M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.2 2.2 3.5 5"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  disk: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
  mobile: '<svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>',
  person: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>',
  scissors: '<svg viewBox="0 0 24 24"><circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.5 8.5 20 18M8.5 15.5 20 6"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
};

// ===== Stato =====
let S = null;
const ui = {
  tab: 'agenda',
  date: U.today(),
  mode: 'day', // day | week
  opFilter: 'all',
  clientQuery: '',
  cassaRange: 'day', // day | week | month
  cassaRef: U.today(),
  agKey: null,
};
let installPrompt = null;

function defaultState() {
  const svc = (name, category, duration, price) => ({ id: U.uid(), name, category, duration, price });
  return {
    version: 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    settings: {
      salonName: 'Il mio salone',
      openFrom: '09:00',
      openTo: '19:00',
      slotMin: 15,
      workDays: [2, 3, 4, 5, 6],
      waTemplate: DEFAULT_TPL,
      waConfirmTemplate: DEFAULT_CONFIRM_TPL,
    },
    operators: [
      { id: U.uid(), name: 'Operatore 1', color: COLORS[0], active: true },
      { id: U.uid(), name: 'Operatore 2', color: COLORS[1], active: true },
    ],
    services: [
      svc('Taglio donna', 'Capelli', 45, 35),
      svc('Piega', 'Capelli', 30, 20),
      svc('Colore', 'Capelli', 90, 55),
      svc('Taglio uomo', 'Capelli', 30, 22),
      svc('Manicure', 'Mani e piedi', 45, 25),
      svc('Pedicure', 'Mani e piedi', 50, 30),
    ],
    clients: [],
    appointments: [],
    blocks: [],
  };
}

let saveTimer = null;
function commit() {
  S.updatedAt = Date.now();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => saveState(S).catch(() => toast('Errore nel salvataggio dei dati')), 120);
  render();
}

// ===== Ricerche nei dati =====
const opById = (id) => S.operators.find((o) => o.id === id);
const svcById = (id) => S.services.find((s) => s.id === id);
const clientById = (id) => S.clients.find((c) => c.id === id);
const apptById = (id) => S.appointments.find((a) => a.id === id);
const clientName = (c) => (c ? [c.firstName, c.lastName].filter(Boolean).join(' ') : '');
const apptClientName = (a) => {
  if (!a.clientId) return 'Cliente senza nome';
  return clientName(clientById(a.clientId)) || 'Cliente eliminato';
};
const apptServices = (a) => (a.serviceNames && a.serviceNames.length ? a.serviceNames.join(', ') : 'Appuntamento');
const apptEnd = (a) => fromMin(toMin(a.start) + a.duration);
const activeOps = () => S.operators.filter((o) => o.active);
const apptsOn = (date) => S.appointments.filter((a) => a.date === date);
const sortAppts = (list) => list.sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
const isWorkDay = (date) => S.settings.workDays.includes(U.parseISO(date).getDay());
const nowMin = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};
// Il prossimo giorno in cui il salone è aperto (es. di sabato → martedì): è quello dei promemoria
const nextOpenDay = () => {
  for (let i = 1; i <= 7; i++) {
    const d = U.addDays(U.today(), i);
    if (isWorkDay(d) || apptsOn(d).some((a) => a.status === 'booked')) return d;
  }
  return U.addDays(U.today(), 1);
};
const isPast = (a) => a.date < U.today() || (a.date === U.today() && toMin(a.start) + a.duration <= nowMin());

// ===== Pause e assenze =====
// block = { id, kind: 'pause'|'absence', operatorId ('' = tutto il salone), from, to ('' = senza fine),
//           start, end (solo pause), repeat: 'none'|'daily'|'weekly' (solo pause), reason, note, skip: [date] }
const BLOCK_REASONS = { pause: ['Pausa pranzo', 'Pausa', 'Formazione', 'Riunione', 'Altro'], absence: ['Ferie', 'Malattia', 'Permesso', 'Chiusura', 'Altro'] };
const REPEAT_LABEL = { none: 'Solo questo giorno', daily: 'Ogni giorno di apertura', weekly: 'Ogni settimana' };

function blockOccurs(b, date) {
  if ((b.skip || []).includes(date)) return false;
  if (b.kind === 'absence') return date >= b.from && date <= (b.to || b.from);
  if (b.repeat === 'none' || !b.repeat) return date === b.from;
  if (date < b.from || (b.to && date > b.to)) return false;
  if (b.repeat === 'daily') return isWorkDay(date);
  if (b.repeat === 'weekly') return U.parseISO(date).getDay() === U.parseISO(b.from).getDay();
  return false;
}
// Pause/assenze valide quel giorno per quell'operatore (comprese quelle di tutto il salone)
function blocksOn(date, opId) {
  return (S.blocks || [])
    .filter((b) => (!b.operatorId || !opId || b.operatorId === opId) && blockOccurs(b, date))
    .map((b) => ({
      b,
      s: b.kind === 'absence' ? 0 : toMin(b.start),
      e: b.kind === 'absence' ? 24 * 60 : toMin(b.end),
    }));
}
// Prima pausa/assenza che si sovrappone all'intervallo [s, e)
function blockClash(date, opId, s, e) {
  return blocksOn(date, opId).find((x) => s < x.e && x.s < e);
}
const blockLabel = (b) => (b.reason || (b.kind === 'absence' ? 'Assenza' : 'Pausa'));
const blockWho = (b) => (b.operatorId ? opById(b.operatorId)?.name || 'Operatore eliminato' : 'Tutto il salone');
function blockWhen(b) {
  if (b.kind === 'absence') return b.to && b.to !== b.from ? `dal ${U.fmtDay(b.from)} al ${U.fmtDay(b.to)}` : U.cap(U.fmtLong(b.from));
  const t = `${b.start}–${b.end}`;
  if (b.repeat === 'daily') return `${t}, ogni giorno di apertura${b.to ? ' fino al ' + U.fmtDay(b.to) : ''}`;
  if (b.repeat === 'weekly') return `${t}, ogni ${U.fmtLong(b.from).split(' ')[0]}${b.to ? ' fino al ' + U.fmtDay(b.to) : ''}`;
  return `${U.cap(U.fmtLong(b.from))}, ${t}`;
}

// ===== Notifiche brevi =====
let toastTimer = null;
function toast(msg, action) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>`;
  if (action) {
    const b = document.createElement('button');
    b.textContent = action.label;
    b.onclick = () => {
      t.classList.remove('show');
      action.fn();
    };
    t.appendChild(b);
  }
  t.classList.toggle('has-action', !!action);
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), action ? 5000 : 2200);
}

// ===== Fogli (finestre che salgono dal basso) =====
const sheetStack = [];
function openSheet({ title, wide } = {}) {
  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  overlay.innerHTML = `
    <div class="sheet" role="dialog" ${wide ? 'style="max-width:760px"' : ''}>
      <div class="sheet-head"><h2>${esc(title || '')}</h2><button class="icon-btn" data-k="close" aria-label="Chiudi">${I.close}</button></div>
      <div class="sheet-body"></div>
      <div class="sheet-foot"></div>
    </div>`;
  $('#sheets').appendChild(overlay);
  const handlers = {};
  const sheet = {
    el: overlay,
    body: $('.sheet-body', overlay),
    foot: $('.sheet-foot', overlay),
    setTitle: (t) => ($('h2', overlay).textContent = t),
    on: (k, fn) => (handlers[k] = fn),
    close: () => closeSheet(sheet),
    onInput: null,
    onChange: null,
  };
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) return sheet.close();
    const t = e.target.closest('[data-k]');
    if (!t) return;
    if (t.dataset.k === 'close') return sheet.close();
    handlers[t.dataset.k]?.(t, e);
  });
  overlay.addEventListener('input', (e) => sheet.onInput?.(e.target, e));
  overlay.addEventListener('change', (e) => sheet.onChange?.(e.target, e));
  sheetStack.push(sheet);
  return sheet;
}
function closeSheet(sheet) {
  const i = sheetStack.indexOf(sheet);
  if (i >= 0) sheetStack.splice(i, 1);
  sheet.el.remove();
  sheet.onClose?.();
}
// Conferma "Sei sicura?" disegnata dall'app (al posto di confirm() del browser,
// che in alcuni ambienti non compare e risponde da solo "Annulla")
function askConfirm(text, { ok = 'Conferma', danger = false, title = 'Conferma' } = {}) {
  return new Promise((resolve) => {
    const sh = openSheet({ title });
    let answer = false;
    sh.body.innerHTML = `<div style="font-size:16px;line-height:1.5">${esc(text)}</div>`;
    sh.foot.innerHTML = `<button class="btn ghost grow" data-k="close">Annulla</button><button class="btn grow ${danger ? 'danger-solid' : ''}" data-k="ok">${esc(ok)}</button>`;
    sh.on('ok', () => {
      answer = true;
      sh.close();
    });
    sh.onClose = () => resolve(answer);
  });
}

function closeAllSheets() {
  while (sheetStack.length) closeSheet(sheetStack[sheetStack.length - 1]);
}

// ===== Rendering principale =====
function render() {
  if (!S) return;
  document.querySelectorAll('#tabbar button').forEach((b) => b.classList.toggle('on', b.dataset.tab === ui.tab));
  const view = $('#view');
  view.classList.toggle('no-pad', ui.tab === 'agenda');
  ({ agenda: renderAgenda, clienti: renderClients, servizi: renderServices, cassa: renderCassa, altro: renderAltro })[ui.tab]();
}

// ---------- AGENDA ----------
function renderAgenda() {
  const top = $('#topbar');
  const view = $('#view');
  const isDay = ui.mode === 'day';
  const ws = U.weekStart(ui.date);
  const we = U.addDays(ws, 6);
  const key = ui.mode + '|' + (isDay ? ui.date : ws);
  const old = $('#agScroll');
  const keep = old && ui.agKey === key ? { t: old.scrollTop, l: old.scrollLeft } : null;

  let label;
  if (isDay) label = U.cap(innerWidth < 420 ? U.fmtDayShortMonth(ui.date) : U.fmtLong(ui.date));
  else {
    const a = U.parseISO(ws);
    const b = U.parseISO(we);
    const mon = (d) => new Intl.DateTimeFormat('it-IT', { month: 'short' }).format(d).replace('.', '');
    label = a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${mon(b)}` : `${a.getDate()} ${mon(a)} – ${b.getDate()} ${mon(b)}`;
  }
  const inView = isDay ? ui.date === U.today() : U.today() >= ws && U.today() <= we;
  const tomorrow = nextOpenDay();
  const toRemind = apptsOn(tomorrow).filter((a) => !a.reminded && a.status === 'booked').length;

  top.innerHTML = `
    <div class="tb-sub">${esc(S.settings.salonName)}</div>
    <div class="tb-row">
      <div class="datenav">
        <button class="icon-btn" data-act="prev" aria-label="Indietro">${I.left}</button>
        <label class="date-label">${esc(label)}<input type="date" value="${ui.date}" data-change="pickDate"></label>
        <button class="icon-btn" data-act="next" aria-label="Avanti">${I.right}</button>
      </div>
      ${inView ? '' : '<button class="pill" data-act="today">Oggi</button>'}
      <button class="icon-btn" data-act="search" aria-label="Cerca appuntamento">${I.search}</button>
      <button class="icon-btn" data-act="reminders" aria-label="Promemoria" style="position:relative">${I.bell}${
        toRemind ? `<i class="nbadge">${toRemind}</i>` : ''
      }</button>
    </div>
    <div class="chips">
      <div class="seg">
        <button data-act="mode" data-mode="day" class="${isDay ? 'on' : ''}">Giorno</button>
        <button data-act="mode" data-mode="week" class="${isDay ? '' : 'on'}">Settimana</button>
      </div>
      ${
        isDay
          ? ''
          : `<button class="pill ${ui.opFilter === 'all' ? 'on' : ''}" data-act="opFilter" data-id="all">Tutti</button>` +
            activeOps()
              .map((o) => `<button class="pill ${ui.opFilter === o.id ? 'on' : ''}" data-act="opFilter" data-id="${o.id}"><span class="dot" style="background:${o.color}"></span> ${esc(o.name)}</button>`)
              .join('')
      }
    </div>`;

  // Colonne
  let cols = [];
  if (isDay) {
    const dayAppts = apptsOn(ui.date);
    const ops = S.operators.filter((o) => o.active || dayAppts.some((a) => a.operatorId === o.id));
    cols = ops.map((o) => ({
      head: `<div class="ag-head"><span class="avatar" style="background:${U.hexToRgba(o.color, 0.2)};color:${o.color}">${esc(U.initials(o.name))}</span>${esc(o.name)}</div>`,
      date: ui.date,
      op: o.id,
      appts: dayAppts.filter((a) => a.operatorId === o.id),
      closed: !isWorkDay(ui.date),
      cls: '',
    }));
    const orphan = dayAppts.filter((a) => !opById(a.operatorId));
    if (orphan.length) cols.push({ head: '<div class="ag-head">Senza operatore</div>', date: ui.date, op: '', appts: orphan, closed: false, cls: '' });
  } else {
    // Con "Tutti" ogni operatore ha una corsia fissa dentro al giorno
    const weekAppts = S.appointments.filter((a) => a.date >= ws && a.date <= we);
    var weekOps = ui.opFilter === 'all' ? S.operators.filter((o) => o.active || weekAppts.some((a) => a.operatorId === o.id)) : null;
    for (let i = 0; i < 7; i++) {
      const d = U.addDays(ws, i);
      const { wd, n } = U.fmtWeekdayNum(d);
      const closed = !isWorkDay(d);
      const appts = apptsOn(d).filter((a) => ui.opFilter === 'all' || a.operatorId === ui.opFilter);
      // I giorni di chiusura senza appuntamenti non occupano spazio
      if (closed && !appts.length) continue;
      const count = appts.filter((a) => a.status !== 'noshow').length;
      cols.push({
        head: `<div class="ag-head day ${d === U.today() ? 'today' : ''} ${closed ? 'closed' : ''} ${d === ui.date ? 'sel' : ''}" data-act="gotoDay" data-date="${d}">
          <span class="wd">${wd}</span><span class="n">${n}</span><span class="cnt">${count ? count + ' app.' : 'libero'}</span></div>`,
        date: d,
        op: ui.opFilter === 'all' ? '' : ui.opFilter,
        appts,
        closed,
        cls: 'week',
      });
    }
  }

  if (!cols.length) {
    view.innerHTML = `<div class="empty">${I.users}<div>Non ci sono operatori attivi.</div><button class="btn" data-act="operators">Aggiungi un operatore</button></div>`;
    return;
  }

  // Intervallo orario visibile
  const open = toMin(S.settings.openFrom);
  const close = toMin(S.settings.openTo);
  let first = open;
  let last = close;
  cols.forEach((c) =>
    c.appts.forEach((a) => {
      first = Math.min(first, toMin(a.start));
      last = Math.max(last, toMin(a.start) + a.duration);
    })
  );
  const gStart = Math.floor(first / 60) * 60;
  const gEnd = Math.ceil(last / 60) * 60;
  const height = (gEnd - gStart) * PPM;
  const slot = S.settings.slotMin;

  let lines = '';
  for (let m = gStart; m < gEnd; m += slot) lines += `<div class="ag-line ${m % 60 === 0 ? 'hour' : ''}" style="top:${(m - gStart) * PPM}px"></div>`;
  let hours = '';
  for (let m = gStart; m < gEnd; m += 60) hours += `<div class="ag-hour" style="top:${(m - gStart) * PPM}px;${m === gStart ? 'transform:none' : ''}">${fromMin(m)}</div>`;
  const off =
    (open > gStart ? `<div class="ag-off" style="top:0;height:${(open - gStart) * PPM}px"></div>` : '') +
    (close < gEnd ? `<div class="ag-off" style="top:${(close - gStart) * PPM}px;height:${(gEnd - close) * PPM}px"></div>` : '');
  const nm = nowMin();
  const nowLine = nm >= gStart && nm <= gEnd ? `<div class="ag-now" style="top:${(nm - gStart) * PPM}px"></div>` : '';

  // Larghezza stimata di una colonna, per decidere quanto testo mostrare nei blocchi
  const colW = isDay ? 150 : Math.max(40, ($('#view').clientWidth || innerWidth) - 40) / cols.length;
  const colsHtml = cols
    .map(
      (c) => `
    <div class="ag-col ${c.cls}">
      ${c.head}
      <div class="ag-body ${c.closed ? 'closed' : ''}" data-date="${c.date}" data-op="${c.op}" data-start="${gStart}" style="height:${height}px">
        ${lines}${c.closed ? '' : off}${c.date === U.today() ? nowLine : ''}
        ${
          !isDay && weekOps && weekOps.length > 1
            ? weekOps.map((o, i) => blocksHtml(c.date, o.id, gStart, gEnd, { i, n: weekOps.length, colW })).join('')
            : c.op || !isDay
            ? blocksHtml(c.date, c.op, gStart, gEnd, { i: 0, n: 1, colW })
            : ''
        }
        ${
          !isDay && weekOps && weekOps.length > 1
            ? weekOps
                .map(
                  (o, i) =>
                    (i ? `<div class="ag-sub" style="left:${(i * 100) / weekOps.length}%"></div>` : '') +
                    layoutLanes(c.appts.filter((a) => a.operatorId === o.id))
                      .map((a) => apptBlock(a, gStart, true, { i, n: weekOps.length, colW }))
                      .join('')
                )
                .join('')
            : layoutLanes(c.appts).map((a) => apptBlock(a, gStart, !isDay, { i: 0, n: 1, colW })).join('')
        }
      </div>
    </div>`
    )
    .join('');

  view.innerHTML = `
    <div class="ag-scroll" id="agScroll">
      <div class="ag-grid ${isDay ? '' : 'fit'}">
        <div class="ag-times"><div class="ag-corner"></div><div class="ag-times-body" style="height:${height}px">${hours}</div></div>
        ${colsHtml}
      </div>
    </div>
    <button class="fab" data-act="newAppt" aria-label="Nuovo appuntamento">${I.plus}</button>`;

  const sc = $('#agScroll');
  if (keep) {
    sc.scrollTop = keep.t;
    sc.scrollLeft = keep.l;
  } else {
    const target = (inView && nm > open ? nm : open) - 45;
    sc.scrollTop = Math.max(0, (target - gStart) * PPM);
    // In settimana porta in vista il giorno selezionato
    if (!isDay) {
      const col = sc.querySelector(`.ag-head.day[data-date="${ui.date}"]`)?.parentElement;
      if (col) sc.scrollLeft = Math.max(0, col.offsetLeft - 48 - 40);
    }
  }
  ui.agKey = key;
}

// Pause e assenze di un operatore in una colonna (o in una corsia della settimana)
function blocksHtml(date, opId, gStart, gEnd, sub) {
  return blocksOn(date, opId)
    .map(({ b, s, e }) => {
      const from = Math.max(s, gStart);
      const to = Math.min(e, gEnd);
      if (to <= from) return '';
      const w = 100 / sub.n;
      const px = (sub.colW * w) / 100;
      const label = px < 30 ? '' : `<span>${esc(blockLabel(b))}${b.kind === 'pause' && px >= 70 ? `<small>${b.start}–${b.end}</small>` : ''}</span>`;
      return `<div class="ag-block ${b.kind}" data-block="${b.id}" data-date="${date}" title="${esc(blockLabel(b) + ' · ' + blockWho(b))}"
        style="top:${(from - gStart) * PPM}px;height:${(to - from) * PPM}px;left:calc(${sub.i * w}% + 1px);width:calc(${w}% - 2px)">${label}</div>`;
    })
    .join('');
}

// Affianca gli appuntamenti che si sovrappongono nella stessa colonna
function layoutLanes(list) {
  const items = list.map((a) => ({ ...a })).sort((a, b) => toMin(a.start) - toMin(b.start));
  const clusters = [];
  let cur = [];
  let end = -1;
  for (const a of items) {
    const s = toMin(a.start);
    if (cur.length && s >= end) {
      clusters.push(cur);
      cur = [];
      end = -1;
    }
    cur.push(a);
    end = Math.max(end, s + a.duration);
  }
  if (cur.length) clusters.push(cur);
  for (const cl of clusters) {
    const laneEnds = [];
    for (const a of cl) {
      const s = toMin(a.start);
      let lane = laneEnds.findIndex((e) => e <= s);
      if (lane < 0) lane = laneEnds.length;
      laneEnds[lane] = s + a.duration;
      a._lane = lane;
    }
    cl.forEach((a) => (a._lanes = laneEnds.length));
  }
  return items;
}

function apptBlock(a, gStart, compact, sub = { i: 0, n: 1, colW: 150 }) {
  const o = opById(a.operatorId);
  const color = o ? o.color : '#a3a3a3';
  const top = (toMin(a.start) - gStart) * PPM + 1;
  const h = Math.max(a.duration * PPM - 2, 20);
  const w = 100 / a._lanes;
  if (compact) {
    // Settimana: solo l'essenziale, il dettaglio è nella vista Giorno
    const lw = 100 / (sub.n * a._lanes); // larghezza in %
    const left = (sub.i + a._lane / a._lanes) * (100 / sub.n);
    const px = (sub.colW * lw) / 100; // larghezza stimata in pixel
    const c = clientById(a.clientId);
    const full = c ? clientName(c) : apptClientName(a);
    const name = px < 56 ? U.initials(full) : c ? c.firstName + (c.lastName ? ' ' + c.lastName[0] + '.' : '') : full;
    const bar = px < 30; // troppo stretto per il testo: solo colore
    return `<div class="appt mini ${a.status} ${bar ? 'bar' : ''}" data-appt="${a.id}" title="${esc(a.start + ' ' + full + ' · ' + apptServices(a))}"
      style="top:${top}px;height:${h}px;left:calc(${left}% + 1px);width:calc(${lw}% - 2px);background:${bar ? U.tint(color, 0.55) : U.tint(color, 0.2)};border-color:${color}">
      ${bar ? '' : `${h >= 30 && px >= 40 ? `<div class="t">${a.start}</div>` : ''}<div class="c">${esc(name)}</div>${h >= 76 && px >= 70 ? `<div class="s">${esc(apptServices(a))}</div>` : ''}`}
      <div class="rz"></div>
    </div>`;
  }
  const short = h < 44;
  return `<div class="appt ${a.status} ${short ? 'short' : ''}" data-appt="${a.id}"
    style="top:${top}px;height:${h}px;left:calc(${a._lane * w}% + 2px);width:calc(${w}% - 4px);background:${U.tint(color, 0.17)};border-color:${color}">
    <div class="t">${a.start} – ${apptEnd(a)}</div>
    <div class="c">${short ? a.start + ' ' : ''}${esc(apptClientName(a))}</div>
    <div class="s">${esc(apptServices(a))}</div>
    <div class="rz" title="Trascina per cambiare la durata"></div>
  </div>`;
}

// Orario di ripiego quando non c'è posto: oggi il prossimo quarto d'ora, altrimenti l'apertura
function defaultNewStart(date) {
  const slot = S.settings.slotMin;
  const open = toMin(S.settings.openFrom);
  if (date === U.today()) {
    const n = Math.ceil(nowMin() / slot) * slot;
    if (n > open && n < toMin(S.settings.openTo)) return fromMin(n);
  }
  return S.settings.openFrom;
}

// Primo orario libero di quel giorno (per un operatore, o il più presto tra tutti)
function firstFreeOn(date, duration, operatorId, excludeId) {
  const days = findFreeSlots({ duration, operatorId, from: date, maxDays: 1, horizon: 1, excludeId });
  if (!days.length) return null;
  let best = null;
  days[0].ops.forEach(({ op, times }) => {
    if (!best || times[0] < best.start) best = { start: times[0], operatorId: op.id };
  });
  return best;
}

// Trattamenti più prenotati (per i pulsanti veloci)
function frequentServices(n) {
  const count = {};
  S.appointments.forEach((a) => (a.serviceIds || []).forEach((id) => (count[id] = (count[id] || 0) + 1)));
  return S.services
    .slice()
    .sort((x, y) => (count[y.id] || 0) - (count[x.id] || 0))
    .slice(0, n);
}

// Elenco dei trattamenti con ricerca: tocchi e viene aggiunto
function openServicePicker(selected, onPick) {
  const sh = openSheet({ title: 'Aggiungi trattamento' });
  let q = '';
  sh.body.innerHTML = `<input class="search" type="search" placeholder="Cerca trattamento" data-f="q" autocomplete="off" style="margin-bottom:6px"><div id="svcList"></div>`;
  sh.foot.remove();
  const draw = () => {
    const n = U.normalize(q.trim());
    const list = S.services.filter((s) => !n || U.normalize(s.name + ' ' + s.category).includes(n));
    const cats = groupBy(list, (s) => s.category || 'Altro');
    $('#svcList', sh.body).innerHTML = list.length
      ? Object.entries(cats)
          .map(
            ([cat, l]) => `<div class="section-title">${esc(cat)}</div><div class="card">${l
              .map(
                (s) => `<button class="list-item" data-k="pick" data-id="${s.id}"><div class="main"><div class="title">${esc(s.name)}${
                  selected.includes(s.id) ? ' <span class="badge ok">già scelto</span>' : ''
                }</div><div class="sub">${U.fmtDuration(Number(s.duration))}</div></div><div class="right"><b>${eur(s.price)}</b></div></button>`
              )
              .join('')}</div>`
          )
          .join('')
      : '<div class="empty" style="padding:30px">Nessun trattamento trovato.</div>';
  };
  sh.onInput = (t) => {
    if (t.dataset.f === 'q') {
      q = t.value;
      draw();
    }
  };
  sh.on('pick', (t) => {
    sh.close();
    onPick(t.dataset.id);
  });
  draw();
  setTimeout(() => $('.search', sh.body)?.focus(), 50);
}

// ---------- APPUNTAMENTO ----------
function openApptSheet({ id, date, start, operatorId, clientId, serviceIds } = {}) {
  const orig = id ? apptById(id) : null;
  if (id && !orig) return;
  const firstOp = (ui.mode === 'week' && ui.opFilter !== 'all' ? ui.opFilter : null) || activeOps()[0]?.id || '';
  const pre = (serviceIds || []).map(svcById).filter(Boolean);
  const a = orig
    ? JSON.parse(JSON.stringify(orig))
    : {
        id: null,
        date: date || ui.date,
        start: start || defaultNewStart(date || ui.date),
        duration: pre.reduce((n, s) => n + Number(s.duration), 0) || 30,
        operatorId: operatorId || firstOp,
        clientId: clientId || null,
        serviceIds: pre.map((s) => s.id),
        serviceNames: [],
        price: pre.reduce((n, s) => n + Number(s.price), 0),
        notes: '',
        status: 'booked',
        payment: null,
        reminded: false,
      };
  let autoDur = !orig;
  let autoPrice = !orig;
  let clientQuery = '';
  // Orario automatico: se apri con + (senza toccare un punto dell'agenda) l'app propone il primo posto libero
  let autoTime = !orig && !start;
  let opTouched = !!(orig || operatorId || (ui.mode === 'week' && ui.opFilter !== 'all'));
  let autoResult = null; // 'first' = trovato, 'none' = giorno pieno/chiuso
  let showWhen = false; // campi giorno/ora/operatore aperti
  let showMore = !!(orig && orig.notes); // durata, prezzo, note
  const sh = openSheet({ title: orig ? 'Appuntamento' : 'Nuovo appuntamento' });

  function autoPlace() {
    if (!autoTime) return;
    if (a.date < U.today()) a.date = U.today();
    const best = firstFreeOn(a.date, a.duration, opTouched ? a.operatorId : '', a.id);
    if (best) {
      a.start = best.start;
      a.operatorId = best.operatorId;
      autoResult = 'first';
    } else {
      a.start = defaultNewStart(a.date);
      autoResult = 'none';
    }
  }
  autoPlace();
  const recalc = () => {
    const chosen = a.serviceIds.map(svcById).filter(Boolean);
    if (autoDur) a.duration = chosen.reduce((n, s) => n + Number(s.duration), 0) || 30;
    if (autoPrice) a.price = chosen.reduce((n, s) => n + Number(s.price), 0);
    autoPlace();
  };

  const timeOptions = () => {
    const slot = S.settings.slotMin;
    const set = new Set();
    for (let m = 6 * 60; m <= 23 * 60; m += slot) set.add(fromMin(m));
    set.add(a.start);
    return [...set].sort().map((t) => `<option ${t === a.start ? 'selected' : ''}>${t}</option>`).join('');
  };

  const clientBlock = () => {
    if (a.clientId) {
      const c = clientById(a.clientId);
      return `<div class="client-sel">
        <span class="avatar">${esc(U.initials(clientName(c) || '?'))}</span>
        <div class="main"><div style="font-weight:600">${esc(apptClientName(a))}</div><div class="help">${esc(c?.phone || 'Nessun telefono')}</div></div>
        ${c ? `<button class="btn ghost small" data-k="openClient">Scheda</button>` : ''}
        <button class="btn ghost small" data-k="clearClient">Cambia</button>
      </div>`;
    }
    return `<div class="client-pick">
      <input class="search" type="search" placeholder="Cerca cliente o scrivi un nome nuovo" data-f="clientSearch" value="${esc(clientQuery)}" autocomplete="off">
      <div class="results"></div>
    </div>`;
  };

  const servicesBlock = () => {
    if (!S.services.length) return '<div class="help" style="margin-bottom:12px">Nessun servizio nel listino. Puoi aggiungerli dalla sezione Servizi.</div>';
    const chosen = a.serviceIds.map((id) => svcById(id) || { id, name: (orig?.serviceNames || [])[orig?.serviceIds.indexOf(id)] || 'Servizio eliminato', duration: 0, price: 0 });
    const quick = chosen.length ? [] : frequentServices(4);
    return `<div class="svc-chips" style="margin-bottom:14px">
      ${chosen
        .map(
          (s) => `<span class="svc-chip on svc-picked">${esc(s.name)}<small>${s.duration ? U.fmtDuration(Number(s.duration)) + ' · ' : ''}${eur(s.price)}</small>
            <button data-k="rmSvc" data-id="${s.id}" aria-label="Togli">${I.close}</button></span>`
        )
        .join('')}
      ${quick.map((s) => `<button class="svc-chip" data-k="svc" data-id="${s.id}">${esc(s.name)}<small>${U.fmtDuration(Number(s.duration))}</small></button>`).join('')}
      <button class="svc-chip svc-add" data-k="addSvc">${I.plus} ${chosen.length ? 'Aggiungi' : 'Altri trattamenti'}</button>
    </div>`;
  };

  // Riquadro "Quando": una riga chiara, i campi si aprono con "Cambia"
  const whenBlock = () => {
    const ops = S.operators.filter((o) => o.active || o.id === a.operatorId);
    const o = opById(a.operatorId);
    return `<div class="when">
      <div class="when-line" id="whenLine">${whenLine()}</div>
      <div class="when-sub"><span class="dot" style="background:${o?.color || '#aaa'}"></span> con ${esc(o?.name || '—')}
        ${autoTime && autoResult === 'first' ? '<span class="badge ok">Primo orario libero</span>' : ''}</div>
      ${
        autoTime && autoResult === 'none'
          ? `<div class="notice" style="margin:10px 0 0">${isWorkDay(a.date) ? 'Nessun posto libero in questo giorno.' : 'Il salone è chiuso in questo giorno.'} Tocca <b>Altri posti liberi</b>.</div>`
          : ''
      }
      <div class="when-btns">
        <button class="btn ghost small grow" data-k="toggleWhen">${showWhen ? 'Chiudi' : 'Cambia giorno/ora'}</button>
        <button class="btn ghost small grow" data-k="freeSlot">${I.search} Altri posti liberi</button>
      </div>
      ${
        showWhen
          ? `<div class="when-fields">
              <div class="row">
                <label class="field"><span>Giorno</span><input type="date" data-f="date" value="${a.date}"></label>
                <label class="field"><span>Ora</span><select data-f="start">${timeOptions()}</select></label>
              </div>
              <label class="field" style="margin-bottom:0"><span>Operatore</span><select data-f="operatorId">${ops
                .map((x) => `<option value="${x.id}" ${x.id === a.operatorId ? 'selected' : ''}>${esc(x.name)}</option>`)
                .join('')}</select></label>
            </div>`
          : ''
      }
    </div>`;
  };
  const whenLine = () => `${U.cap(U.fmtLong(a.date))} · <b>${a.start}–${fromMin(toMin(a.start) + Number(a.duration || 0))}</b>`;

  // Durata, prezzo e note: chiusi, si aprono se servono
  const moreBlock = () => `
    <button class="more-toggle" data-k="toggleMore">${showMore ? I.up : I.down}<span>Altri dettagli</span><small id="moreSum">${U.fmtDuration(Number(a.duration) || 0)} · ${eur(a.price)}${a.notes ? ' · nota' : ''}</small></button>
    ${
      showMore
        ? `<div class="row">
            <label class="field"><span>Durata (min)</span><input type="number" inputmode="numeric" min="5" step="5" data-f="duration" value="${a.duration}"></label>
            <label class="field"><span>Prezzo €</span><input type="number" inputmode="decimal" min="0" step="0.5" data-f="price" value="${a.price}"></label>
          </div>
          <label class="field"><span>Note</span><textarea data-f="notes" placeholder="Es. colore 7.1, portare la foto…">${esc(a.notes)}</textarea></label>`
        : ''
    }`;

  function drawResults() {
    const box = $('.results', sh.body);
    if (!box) return;
    const q = U.normalize(clientQuery.trim());
    let list;
    if (q) {
      list = S.clients
        .filter((c) => U.normalize(clientName(c) + ' ' + (c.phone || '')).includes(q))
        .sort((x, y) => clientName(x).localeCompare(clientName(y)))
        .slice(0, 30);
    } else {
      // Senza ricerca: solo gli ultimi 3 clienti prenotati
      const seen = new Set();
      list = [...S.appointments]
        .sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0))
        .map((x) => clientById(x.clientId))
        .filter((c) => c && !seen.has(c.id) && seen.add(c.id))
        .slice(0, 3);
    }
    box.innerHTML =
      `<button class="list-item" data-k="newClient"><span class="avatar">${I.plus}</span><div class="main"><div class="title">${
        clientQuery.trim() ? `Nuovo cliente «${esc(clientQuery.trim())}»` : 'Nuovo cliente'
      }</div></div></button>` +
      (!q && list.length ? '<div class="letter" style="position:static;padding-top:8px">Ultimi clienti</div>' : '') +
      list
        .map(
          (c) => `<button class="list-item" data-k="pickClient" data-id="${c.id}"><span class="avatar">${esc(U.initials(clientName(c)))}</span><div class="main"><div class="title">${esc(
            clientName(c)
          )}</div><div class="sub">${esc(c.phone || '')}</div></div></button>`
        )
        .join('');
  }

  function drawWarnings() {
    const box = $('#apptWarn', sh.body);
    if (!box) return;
    const msgs = [];
    const s = toMin(a.start);
    const e = s + Number(a.duration || 0);
    S.appointments
      .filter((x) => x.id !== a.id && x.date === a.date && x.operatorId === a.operatorId && x.status !== 'noshow')
      .forEach((x) => {
        const xs = toMin(x.start);
        if (s < xs + x.duration && xs < e) msgs.push(`${esc(opById(x.operatorId)?.name || '')} ha già ${esc(apptClientName(x))} ${x.start}–${apptEnd(x)}`);
      });
    const bc = blockClash(a.date, a.operatorId, s, e);
    if (bc) msgs.push(`${esc(bc.b.operatorId ? opById(a.operatorId)?.name || '' : 'Il salone')} è in ${esc(blockLabel(bc.b).toLowerCase())}${bc.b.kind === 'pause' ? ` (${bc.b.start}–${bc.b.end})` : ''}`);
    if (!isWorkDay(a.date)) msgs.push('Il salone risulta chiuso in questo giorno');
    else if (s < toMin(S.settings.openFrom) || e > toMin(S.settings.openTo)) msgs.push("L'orario è fuori dall'apertura del salone");
    box.innerHTML = msgs.map((m) => `<div class="notice">${m}</div>`).join('');
  }

  function draw() {
    const paid = orig && orig.payment;
    sh.body.innerHTML = `
      ${
        orig
          ? `<div class="actions-grid">
              <button class="btn ${paid ? 'ok' : 'soft'}" data-k="checkout">${paid ? I.check : I.cash}${paid ? 'Pagato ' + eur(orig.payment.amount) : 'Incassa'}</button>
              <button class="btn soft" data-k="wa">${I.wa}${orig.reminded ? 'Promemoria ✓' : orig.confirmSent ? 'Confermato ✓' : 'WhatsApp'}</button>
              <button class="btn soft" data-k="noshow">${I.noshow}${a.status === 'noshow' ? 'Era assente' : 'Non venuto'}</button>
            </div>`
          : ''
      }
      <div class="step-title">Cliente</div>
      ${clientBlock()}
      <div class="step-title">Trattamento</div>
      ${servicesBlock()}
      <div class="step-title">Quando</div>
      ${whenBlock()}
      <div id="apptWarn"></div>
      ${moreBlock()}
      ${orig ? '' : `<button class="link-btn" data-k="toBlock">Inserisci invece una pausa o un’assenza</button>`}`;
    sh.foot.innerHTML = orig
      ? `<button class="btn danger" data-k="delete">Elimina</button><button class="btn grow" data-k="save">Salva</button>`
      : `<button class="btn ghost" data-k="close">Annulla</button><button class="btn grow" data-k="save">Salva appuntamento</button>`;
    drawResults();
    drawWarnings();
  }

  // Mentre scrivi (testo e numeri): aggiorno solo i riepiloghi, senza ridisegnare
  sh.onInput = (t) => {
    const f = t.dataset.f;
    if (!f) return;
    if (f === 'clientSearch') {
      clientQuery = t.value;
      drawResults();
      return;
    }
    if (f === 'duration') {
      a.duration = Number(t.value) || 0;
      autoDur = false;
    } else if (f === 'price') {
      a.price = Number(t.value) || 0;
      autoPrice = false;
    } else if (f === 'notes') a.notes = t.value;
    else return;
    const wl = $('#whenLine', sh.body);
    if (wl) wl.innerHTML = whenLine();
    const ms = $('#moreSum', sh.body);
    if (ms) ms.textContent = `${U.fmtDuration(Number(a.duration) || 0)} · ${eur(a.price)}${a.notes ? ' · nota' : ''}`;
    drawWarnings();
  };
  // Scelte (giorno, ora, operatore, durata confermata): ricalcolo e ridisegno
  sh.onChange = (t) => {
    const f = t.dataset.f;
    if (!f || f === 'clientSearch' || f === 'notes' || f === 'price') return;
    if (f === 'date' && t.value) a.date = t.value;
    if (f === 'start') {
      a.start = t.value;
      autoTime = false; // ora scelta a mano: non la tocco più
    }
    if (f === 'operatorId') {
      a.operatorId = t.value;
      opTouched = true;
    }
    autoPlace();
    draw();
  };

  const addService = (sid) => {
    if (!a.serviceIds.includes(sid)) a.serviceIds = [...a.serviceIds, sid];
    recalc();
    draw();
  };
  sh.on('svc', (t) => addService(t.dataset.id));
  sh.on('addSvc', () => openServicePicker(a.serviceIds, addService));
  sh.on('rmSvc', (t) => {
    a.serviceIds = a.serviceIds.filter((x) => x !== t.dataset.id);
    recalc();
    draw();
  });
  sh.on('toggleWhen', () => {
    showWhen = !showWhen;
    draw();
  });
  sh.on('toggleMore', () => {
    showMore = !showMore;
    draw();
  });
  sh.on('freeSlot', () => {
    openFreeSlotSheet({
      serviceIds: a.serviceIds,
      duration: a.duration,
      operatorId: opTouched ? a.operatorId : '',
      from: a.date < U.today() ? U.today() : a.date,
      excludeId: a.id,
      onPick: (slot) => {
        a.date = slot.date;
        a.start = slot.start;
        a.operatorId = slot.operatorId;
        autoTime = false;
        opTouched = true;
        draw();
      },
    });
  });
  sh.on('toBlock', () => {
    sh.close();
    openBlockSheet({ date: a.date, start: a.start, operatorId: a.operatorId });
  });
  sh.on('pickClient', (t) => {
    a.clientId = t.dataset.id;
    draw();
  });
  sh.on('clearClient', () => {
    a.clientId = null;
    clientQuery = '';
    draw();
    $('.search', sh.body)?.focus();
  });
  sh.on('openClient', () => openClientSheet(a.clientId));
  sh.on('newClient', () =>
    openClientSheet(null, {
      prefill: clientQuery.trim(),
      onSave: (cid) => {
        a.clientId = cid;
        draw();
      },
    })
  );

  const persist = () => {
    if (!a.operatorId) {
      toast('Scegli un operatore');
      return false;
    }
    if (!a.duration || a.duration < 5) {
      toast('Durata non valida');
      return false;
    }
    a.serviceNames = a.serviceIds.map((x) => svcById(x)?.name).filter(Boolean);
    if (orig) {
      // Se il servizio è stato eliminato dal listino teniamo il vecchio nome
      if (!a.serviceNames.length && orig.serviceNames?.length && a.serviceIds.length) a.serviceNames = orig.serviceNames;
      a.updatedAt = Date.now();
      Object.assign(orig, a);
    } else {
      a.id = U.uid();
      a.createdAt = a.updatedAt = Date.now();
      S.appointments.push(a);
    }
    return true;
  };

  // Com'era l'appuntamento all'apertura: serve per capire se avvisare il cliente
  const before = orig ? orig.date + orig.start + (orig.serviceIds || []).join() : null;
  sh.on('save', () => {
    if (!persist()) return;
    // L'agenda va al giorno dell'appuntamento
    ui.date = a.date;
    sh.close();
    commit();
    const saved = orig || apptById(a.id);
    const changed = !orig || before !== saved.date + saved.start + saved.serviceIds.join();
    if (changed && hasPhone(saved) && saved.status === 'booked') {
      if (orig) saved.confirmSent = false; // orario o servizi cambiati: la conferma va rimandata
      showSendBar(saved);
    } else toast(orig ? 'Appuntamento aggiornato' : 'Appuntamento salvato');
  });
  sh.on('delete', async () => {
    if (!(await askConfirm('Eliminare questo appuntamento?', { ok: 'Elimina', danger: true }))) return;
    S.appointments = S.appointments.filter((x) => x.id !== orig.id);
    sh.close();
    commit();
    toast('Appuntamento eliminato');
  });
  sh.on('checkout', () => {
    if (!persist()) return;
    commit();
    openCheckoutSheet(orig.id, () => sh.close());
  });
  sh.on('wa', () => {
    if (!persist()) return;
    commit();
    openWhatsAppChoice(orig, draw);
  });
  sh.on('noshow', () => {
    a.status = a.status === 'noshow' ? 'booked' : 'noshow';
    if (a.status === 'noshow') a.payment = null;
    if (!persist()) return;
    commit();
    draw();
    toast(a.status === 'noshow' ? 'Segnato come non presentato' : 'Segnato come presente');
  });

  draw();
}

// ---------- PRIMO POSTO LIBERO ----------
// Restituisce i primi giorni con posti liberi: [{ date, ops: [{ op, times: ['10:00', ...] }] }]
function findFreeSlots({ duration, operatorId, from, part, excludeId, maxDays = 5, horizon = 120 }) {
  const slot = S.settings.slotMin;
  const ops = operatorId ? S.operators.filter((o) => o.id === operatorId) : activeOps();
  const today = U.today();
  const out = [];
  for (let i = 0; i < horizon && out.length < maxDays; i++) {
    const d = U.addDays(from, i);
    if (d < today || !isWorkDay(d)) continue;
    let open = toMin(S.settings.openFrom);
    let close = toMin(S.settings.openTo);
    if (part === 'am') close = Math.min(close, 13 * 60);
    if (part === 'pm') open = Math.max(open, 13 * 60);
    if (d === today) open = Math.max(open, Math.ceil((nowMin() + 5) / slot) * slot);
    const start0 = Math.ceil(open / slot) * slot;
    const day = { date: d, ops: [] };
    for (const op of ops) {
      const busy = S.appointments
        .filter((a) => a.date === d && a.operatorId === op.id && a.status !== 'noshow' && a.id !== excludeId)
        .map((a) => [toMin(a.start), toMin(a.start) + a.duration])
        .concat(blocksOn(d, op.id).map((x) => [x.s, x.e]));
      const times = [];
      for (let t = start0; t + duration <= close; t += slot) {
        if (!busy.some(([s, e]) => t < e && s < t + duration)) times.push(fromMin(t));
      }
      if (times.length) day.ops.push({ op, times });
    }
    if (day.ops.length) out.push(day);
  }
  return out;
}

function openFreeSlotSheet({ serviceIds = [], duration, operatorId = '', from, excludeId, onPick } = {}) {
  const sh = openSheet({ title: 'Primo posto libero' });
  const f = { serviceIds: [...serviceIds], operatorId, from: from || U.today(), part: 'any' };
  let customDur = duration || null; // durata già impostata nel modulo dell'appuntamento
  const dur = () => customDur || f.serviceIds.map(svcById).filter(Boolean).reduce((n, s) => n + Number(s.duration), 0);
  const draw = () => {
    const cats = groupBy(S.services, (s) => s.category || 'Altro');
    const d = dur();
    sh.body.innerHTML = `
      ${onPick ? '' : `<div class="seg" style="margin-bottom:14px;display:flex"><button style="flex:1" data-k="toSearch">Cerca appuntamento</button><button style="flex:1" class="on">Posto libero</button></div>`}
      <div class="field"><span>Trattamento</span></div>
      ${Object.entries(cats)
        .map(
          ([cat, list]) => `<div class="svc-cat">${esc(cat)}</div><div class="svc-chips">${list
            .map((s) => `<button class="svc-chip ${f.serviceIds.includes(s.id) ? 'on' : ''}" data-k="svc" data-id="${s.id}">${esc(s.name)}<small>${U.fmtDuration(Number(s.duration))}</small></button>`)
            .join('')}</div>`
        )
        .join('')}
      <div class="row" style="margin-top:12px">
        <label class="field"><span>Operatore</span><select data-f="operatorId">
          <option value="">Qualsiasi</option>
          ${activeOps()
            .map((o) => `<option value="${o.id}" ${o.id === f.operatorId ? 'selected' : ''}>${esc(o.name)}</option>`)
            .join('')}
        </select></label>
        <label class="field"><span>Dal giorno</span><input type="date" data-f="from" value="${f.from}"></label>
      </div>
      <div class="seg" style="margin-bottom:14px;display:flex">
        ${[['any', 'Qualsiasi ora'], ['am', 'Mattina'], ['pm', 'Pomeriggio']]
          .map(([k, l]) => `<button style="flex:1" data-k="part" data-v="${k}" class="${f.part === k ? 'on' : ''}">${l}</button>`)
          .join('')}
      </div>
      <div id="freeRes">${results(d)}</div>`;
  };
  const results = (d) => {
    if (!d) return '<div class="help" style="text-align:center;padding:24px 10px">Scegli uno o più trattamenti: cerco il primo orario in cui c’è abbastanza tempo.</div>';
    const days = findFreeSlots({ duration: d, operatorId: f.operatorId, from: f.from, part: f.part, excludeId });
    if (!days.length) return '<div class="empty" style="padding:30px">Nessun posto libero nei prossimi 4 mesi con questi filtri.</div>';
    return `<div class="help" style="margin:0 2px 4px">Servono <b>${U.fmtDuration(d)}</b>. Tocca un orario per ${onPick ? 'usarlo nell’appuntamento' : 'fissare l’appuntamento'}.</div>
      ${days
        .map(
          (day) => `<div class="section-title">${U.cap(U.fmtLong(day.date))}${day.date === U.today() ? ' · oggi' : ''}</div>
          <div class="card">${day.ops
            .map(
              ({ op, times }) => `<div class="free-row"><div class="free-op"><span class="dot" style="background:${op.color}"></span>${esc(op.name)}</div>
                <div class="free-times">${times
                  .slice(0, 8)
                  .map((t) => `<button class="svc-chip" data-k="pick" data-date="${day.date}" data-op="${op.id}" data-t="${t}">${t}</button>`)
                  .join('')}${times.length > 8 ? `<span class="help">+${times.length - 8}</span>` : ''}</div></div>`
            )
            .join('')}</div>`
        )
        .join('')}`;
  };
  const refresh = () => ($('#freeRes', sh.body).innerHTML = results(dur()));
  sh.on('svc', (t) => {
    const id = t.dataset.id;
    f.serviceIds = f.serviceIds.includes(id) ? f.serviceIds.filter((x) => x !== id) : [...f.serviceIds, id];
    customDur = null;
    draw();
  });
  sh.on('part', (t) => {
    f.part = t.dataset.v;
    draw();
  });
  sh.onChange = (t) => {
    if (t.dataset.f === 'operatorId') f.operatorId = t.value;
    if (t.dataset.f === 'from' && t.value) f.from = t.value;
    refresh();
  };
  sh.on('pick', (t) => {
    const slot = { date: t.dataset.date, start: t.dataset.t, operatorId: t.dataset.op };
    sh.close();
    if (onPick) return onPick(slot);
    ui.tab = 'agenda';
    ui.mode = 'day';
    ui.date = slot.date;
    render();
    openApptSheet({ ...slot, serviceIds: f.serviceIds });
  });
  sh.on('toSearch', () => {
    sh.close();
    openSearchSheet();
  });
  sh.foot.remove();
  draw();
}

// ---------- CERCA APPUNTAMENTO ----------
function openSearchSheet() {
  const sh = openSheet({ title: 'Cerca' });
  let q = '';
  sh.body.innerHTML = `
    <div class="seg" style="margin-bottom:14px;display:flex"><button style="flex:1" class="on">Cerca appuntamento</button><button style="flex:1" data-k="toFree">Posto libero</button></div>
    <input class="search" type="search" placeholder="Nome, telefono o trattamento" data-f="q" autocomplete="off" style="margin-bottom:12px">
    <div id="searchRes"></div>`;
  sh.on('toFree', () => {
    sh.close();
    openFreeSlotSheet();
  });
  sh.foot.remove();
  const row = (a) => {
    const o = opById(a.operatorId);
    return `<button class="list-item" data-k="open" data-id="${a.id}">
      <span class="dot" style="background:${o?.color || '#aaa'}"></span>
      <div class="main"><div class="title">${U.cap(U.fmtShort(a.date))} · ${a.start} · ${esc(apptClientName(a))}</div>
      <div class="sub">${esc(apptServices(a))}${o ? ' · ' + esc(o.name) : ''}</div></div>
      <div class="right">${statusBadge(a)}</div></button>`;
  };
  const draw = () => {
    const box = $('#searchRes', sh.body);
    const n = U.normalize(q.trim());
    if (!n) {
      box.innerHTML = '<div class="help" style="text-align:center;padding:30px 10px">Scrivi il nome del cliente, il telefono o il trattamento.<br>Vedrai prima i prossimi appuntamenti, poi quelli passati.</div>';
      return;
    }
    const words = n.split(/\s+/);
    const found = S.appointments.filter((a) => {
      const c = clientById(a.clientId);
      const hay = U.normalize([clientName(c), c?.phone, (c?.phone || '').replace(/\D/g, ''), apptServices(a), a.notes, opById(a.operatorId)?.name].join(' '));
      return words.every((w) => hay.includes(w));
    });
    const next = sortAppts(found.filter((a) => !isPast(a))).slice(0, 30);
    const past = sortAppts(found.filter((a) => isPast(a))).reverse().slice(0, 30);
    box.innerHTML = !found.length
      ? '<div class="empty" style="padding:30px">Nessun appuntamento trovato.</div>'
      : `${next.length ? `<div class="section-title">Prossimi <span class="badge">${next.length}</span></div><div class="card">${next.map(row).join('')}</div>` : '<div class="help" style="margin:4px 2px 0">Nessun appuntamento in programma.</div>'}
         ${past.length ? `<div class="section-title">Passati</div><div class="card">${past.map(row).join('')}</div>` : ''}`;
  };
  sh.onInput = (t) => {
    if (t.dataset.f === 'q') {
      q = t.value;
      draw();
    }
  };
  sh.on('open', (t) => {
    const a = apptById(t.dataset.id);
    if (!a) return;
    sh.close();
    ui.tab = 'agenda';
    ui.mode = 'day';
    ui.date = a.date;
    render();
    openApptSheet({ id: a.id });
  });
  draw();
  setTimeout(() => $('.search', sh.body)?.focus(), 50);
}

// ---------- PAUSA / ASSENZA ----------
function openBlockSheet({ id, date, start, operatorId, kind } = {}) {
  const orig = id ? (S.blocks || []).find((x) => x.id === id) : null;
  if (id && !orig) return;
  const d0 = date || ui.date;
  const st = start || '13:00';
  const b = orig
    ? JSON.parse(JSON.stringify(orig))
    : {
        id: null,
        kind: kind || 'pause',
        operatorId: operatorId ?? (activeOps()[0]?.id || ''),
        from: d0,
        to: '',
        start: st,
        end: fromMin(Math.min(toMin(st) + 60, 23 * 60 + 45)),
        repeat: 'none',
        reason: '',
        note: '',
        skip: [],
      };
  if (!b.reason) b.reason = BLOCK_REASONS[b.kind][0];
  const sh = openSheet({ title: orig ? 'Pausa o assenza' : 'Nuova pausa o assenza' });
  const times = (sel) => {
    const set = new Set();
    for (let m = 6 * 60; m <= 23 * 60; m += S.settings.slotMin) set.add(fromMin(m));
    set.add(sel);
    return [...set].sort().map((t) => `<option ${t === sel ? 'selected' : ''}>${t}</option>`).join('');
  };
  // Appuntamenti che cadono dentro la pausa/assenza (nei prossimi 3 mesi per quelle che si ripetono)
  const clashes = () => {
    const last = b.kind === 'absence' ? b.to || b.from : b.repeat === 'none' ? b.from : b.to || U.addDays(b.from, 90);
    return S.appointments.filter((a) => {
      if (a.status === 'noshow' || a.date < b.from || a.date > last) return false;
      if (b.operatorId && a.operatorId !== b.operatorId) return false;
      if (!blockOccurs(b, a.date)) return false;
      if (b.kind === 'absence') return true;
      const s = toMin(a.start);
      return s < toMin(b.end) && toMin(b.start) < s + a.duration;
    });
  };
  const drawWarn = () => {
    const box = $('#blockWarn', sh.body);
    if (!box) return;
    const list = clashes();
    box.innerHTML = list.length
      ? `<div class="notice">Attenzione: ${list.length === 1 ? 'c’è 1 appuntamento' : `ci sono ${list.length} appuntamenti`} in questo periodo (${list
          .slice(0, 3)
          .map((a) => `${U.fmtShort(a.date)} ${a.start} ${esc(apptClientName(a))}`)
          .join(', ')}${list.length > 3 ? '…' : ''}). Restano in agenda: spostali se serve.</div>`
      : '';
  };
  const draw = () => {
    const isPause = b.kind === 'pause';
    sh.body.innerHTML = `
      <div class="seg" style="margin-bottom:14px;display:flex">
        <button style="flex:1" data-k="kind" data-v="pause" class="${isPause ? 'on' : ''}">Pausa (alcune ore)</button>
        <button style="flex:1" data-k="kind" data-v="absence" class="${isPause ? '' : 'on'}">Assenza (giorni interi)</button>
      </div>
      <label class="field"><span>Chi</span><select data-f="operatorId">
        <option value="" ${!b.operatorId ? 'selected' : ''}>Tutto il salone</option>
        ${S.operators
          .filter((o) => o.active || o.id === b.operatorId)
          .map((o) => `<option value="${o.id}" ${o.id === b.operatorId ? 'selected' : ''}>${esc(o.name)}</option>`)
          .join('')}
      </select></label>
      <div class="field"><span>Motivo</span></div>
      <div class="svc-chips" style="margin-bottom:12px">${BLOCK_REASONS[b.kind]
        .map((r) => `<button class="svc-chip ${r === b.reason ? 'on' : ''}" data-k="reason" data-v="${r}">${r}</button>`)
        .join('')}</div>
      ${
        isPause
          ? `<div class="row">
              <label class="field"><span>${b.repeat === 'none' ? 'Giorno' : 'Dal giorno'}</span><input type="date" data-f="from" value="${b.from}"></label>
              <label class="field"><span>Ripeti</span><select data-f="repeat">${Object.entries(REPEAT_LABEL)
                .map(([k, v]) => `<option value="${k}" ${k === b.repeat ? 'selected' : ''}>${v}</option>`)
                .join('')}</select></label>
            </div>
            <div class="row">
              <label class="field"><span>Dalle</span><select data-f="start">${times(b.start)}</select></label>
              <label class="field"><span>Alle</span><select data-f="end">${times(b.end)}</select></label>
            </div>
            ${b.repeat !== 'none' ? `<label class="field"><span>Fino al (lascia vuoto se non finisce)</span><input type="date" data-f="to" value="${b.to}"></label>` : ''}`
          : `<div class="row">
              <label class="field"><span>Dal</span><input type="date" data-f="from" value="${b.from}"></label>
              <label class="field"><span>Al</span><input type="date" data-f="to" value="${b.to || b.from}"></label>
            </div>`
      }
      <div id="blockWarn"></div>
      <label class="field"><span>Note</span><textarea data-f="note" placeholder="Facoltative">${esc(b.note)}</textarea></label>`;
    sh.foot.innerHTML = orig
      ? '<button class="btn danger" data-k="delete">Elimina</button><button class="btn grow" data-k="save">Salva</button>'
      : '<button class="btn ghost" data-k="close">Annulla</button><button class="btn grow" data-k="save">Salva</button>';
    drawWarn();
  };
  sh.onChange = (t) => {
    const f = t.dataset.f;
    if (!f) return;
    b[f] = t.value;
    if (f === 'repeat') return draw();
    drawWarn();
  };
  sh.onInput = (t) => {
    if (t.dataset.f === 'note') b.note = t.value;
  };
  sh.on('kind', (t) => {
    b.kind = t.dataset.v;
    b.reason = BLOCK_REASONS[b.kind][0];
    if (b.kind === 'absence') b.to = b.to && b.to >= b.from ? b.to : b.from;
    else b.to = '';
    draw();
  });
  sh.on('reason', (t) => {
    b.reason = t.dataset.v;
    draw();
  });
  sh.on('save', () => {
    if (!b.from) return toast('Scegli il giorno');
    if (b.kind === 'pause') {
      if (toMin(b.end) <= toMin(b.start)) return toast("L'ora di fine deve essere dopo l'inizio");
      if (b.repeat === 'none') b.to = '';
      else if (b.to && b.to < b.from) return toast('La data di fine è prima di quella di inizio');
    } else {
      if (!b.to || b.to < b.from) b.to = b.from;
      b.repeat = 'none';
      b.start = b.end = '';
    }
    b.updatedAt = Date.now();
    if (orig) Object.assign(orig, b);
    else {
      b.id = U.uid();
      (S.blocks ||= []).push(b);
    }
    sh.close();
    commit();
    toast(`${blockLabel(b)} salvata`);
  });
  sh.on('delete', async () => {
    const recurring = (orig.kind === 'pause' && orig.repeat !== 'none') || (orig.kind === 'absence' && orig.to && orig.to !== orig.from);
    if (recurring && date && blockOccurs(orig, date)) {
      const only = await askChoice(`"${blockLabel(orig)}" si ripete. Cosa vuoi eliminare?`, [
        ['one', `Solo ${U.fmtLong(date)}`],
        ['all', 'Tutte le volte'],
      ]);
      if (!only) return;
      if (only === 'one') {
        orig.skip = [...(orig.skip || []), date];
        orig.updatedAt = Date.now();
      } else S.blocks = S.blocks.filter((x) => x.id !== orig.id);
    } else {
      if (!(await askConfirm(`Eliminare "${blockLabel(orig)}"?`, { ok: 'Elimina', danger: true }))) return;
      S.blocks = S.blocks.filter((x) => x.id !== orig.id);
    }
    sh.close();
    commit();
    toast('Eliminata');
  });
  draw();
  return sh;
}

function openBlocksListSheet() {
  const sh = openSheet({ title: 'Pause e assenze' });
  const draw = () => {
    const t = U.today();
    const isCurrent = (b) => (b.kind === 'absence' ? (b.to || b.from) >= t : b.repeat === 'none' ? b.from >= t : !b.to || b.to >= t);
    const all = [...(S.blocks || [])].sort((x, y) => x.from.localeCompare(y.from));
    const cur = all.filter(isCurrent);
    const past = all.filter((b) => !isCurrent(b)).reverse().slice(0, 15);
    const row = (b) => `<button class="list-item" data-k="edit" data-id="${b.id}">
        <span class="avatar" style="${b.operatorId ? `background:${U.hexToRgba(opById(b.operatorId)?.color || '#aaa', 0.2)};color:${opById(b.operatorId)?.color || '#888'}` : ''}">${esc(
      b.operatorId ? U.initials(blockWho(b)) : 'Tutti'.slice(0, 2)
    )}</span>
        <div class="main"><div class="title">${esc(blockLabel(b))} · ${esc(blockWho(b))}</div><div class="sub" style="white-space:normal">${esc(blockWhen(b))}</div></div>${I.chev}</button>`;
    sh.body.innerHTML = `
      <div class="help" style="margin-bottom:12px">Pause (es. pranzo) e assenze (ferie, malattia, chiusure). In agenda compaiono come blocchi grigi e ti avvisano se fissi un appuntamento sopra.</div>
      ${cur.length ? `<div class="section-title">In corso e prossime</div><div class="card">${cur.map(row).join('')}</div>` : '<div class="empty" style="padding:30px">Nessuna pausa o assenza in programma.</div>'}
      ${past.length ? `<div class="section-title">Passate</div><div class="card">${past.map(row).join('')}</div>` : ''}`;
    sh.foot.innerHTML = `<button class="btn block" data-k="add">${I.plus} Nuova pausa o assenza</button>`;
  };
  sh.on('edit', (t) => {
    const s2 = openBlockSheet({ id: t.dataset.id });
    if (s2) s2.onClose = draw;
  });
  sh.on('add', () => {
    const s2 = openBlockSheet({ date: U.today() });
    if (s2) s2.onClose = draw;
  });
  draw();
}

// Domanda con più risposte (restituisce la chiave scelta, o null se annulla)
function askChoice(text, options, title = 'Scegli') {
  return new Promise((resolve) => {
    const sh = openSheet({ title });
    let answer = null;
    sh.body.innerHTML = `<div style="font-size:16px;line-height:1.5;margin-bottom:14px">${esc(text)}</div>
      <div class="card">${options.map(([k, label]) => `<button class="list-item" data-k="pick" data-v="${k}"><div class="main"><div class="title">${esc(label)}</div></div>${I.chev}</button>`).join('')}</div>`;
    sh.foot.innerHTML = '<button class="btn ghost block" data-k="close">Annulla</button>';
    sh.on('pick', (t) => {
      answer = t.dataset.v;
      sh.close();
    });
    sh.onClose = () => resolve(answer);
  });
}

// ---------- INCASSO ----------
function openCheckoutSheet(id, onDone) {
  const a = apptById(id);
  if (!a) return;
  const sh = openSheet({ title: 'Incassa' });
  let amount = a.payment ? a.payment.amount : a.price;
  let method = a.payment ? a.payment.method : METHODS[0];
  const draw = () => {
    sh.body.innerHTML = `
      <div class="card card-pad" style="margin-bottom:14px">
        <div style="font-weight:600">${esc(apptClientName(a))}</div>
        <div class="help">${esc(apptServices(a))}</div>
        <div class="help">${U.cap(U.fmtLong(a.date))}, ${a.start} · ${esc(opById(a.operatorId)?.name || '')}</div>
      </div>
      <label class="field"><span>Importo incassato €</span><input type="number" inputmode="decimal" step="0.5" min="0" data-f="amount" value="${amount}" style="font-size:24px;font-weight:600"></label>
      <div class="field"><span>Metodo di pagamento</span></div>
      <div class="svc-chips">${METHODS.map((m) => `<button class="svc-chip ${m === method ? 'on' : ''}" data-k="method" data-m="${m}">${m}</button>`).join('')}</div>`;
    sh.foot.innerHTML = `${a.payment ? '<button class="btn danger" data-k="undo">Annulla incasso</button>' : ''}<button class="btn grow ok" data-k="confirm">${I.check} Conferma ${eur(amount)}</button>`;
  };
  sh.onInput = (t) => {
    if (t.dataset.f === 'amount') {
      amount = Number(t.value) || 0;
      $('[data-k="confirm"]', sh.foot).innerHTML = `${I.check} Conferma ${eur(amount)}`;
    }
  };
  sh.on('method', (t) => {
    method = t.dataset.m;
    draw();
  });
  sh.on('confirm', () => {
    a.payment = { amount, method, at: Date.now() };
    a.status = 'done';
    a.updatedAt = Date.now();
    sh.close();
    onDone?.();
    commit();
    toast('Incasso registrato: ' + eur(amount));
  });
  sh.on('undo', () => {
    a.payment = null;
    a.status = 'booked';
    a.updatedAt = Date.now();
    sh.close();
    onDone?.();
    commit();
    toast('Incasso annullato');
  });
  draw();
}

// ---------- MESSAGGI WHATSAPP ----------
// kind: 'confirm' = appuntamento appena fissato, 'reminder' = promemoria del giorno prima
function messageText(a, kind) {
  const c = clientById(a.clientId);
  const t = U.today();
  let data = U.fmtLong(a.date);
  if (a.date === t) data = 'oggi';
  else if (a.date === U.addDays(t, 1)) data = 'domani (' + U.fmtLong(a.date) + ')';
  else data = U.fmtLong(a.date);
  const vars = {
    nome: c?.firstName || '',
    cognome: c?.lastName || '',
    data,
    ora: a.start,
    servizi: apptServices(a).toLowerCase(),
    salone: S.settings.salonName,
    operatore: opById(a.operatorId)?.name || '',
  };
  const tpl = kind === 'confirm' ? S.settings.waConfirmTemplate || DEFAULT_CONFIRM_TPL : S.settings.waTemplate || DEFAULT_TPL;
  return tpl.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}

const hasPhone = (a) => !!clientById(a.clientId)?.phone;

function sendWhatsApp(a, kind) {
  const c = clientById(a.clientId);
  if (!c || !c.phone) {
    toast('Il cliente non ha un numero di telefono');
    return false;
  }
  const url = `https://wa.me/${U.waNumber(c.phone)}?text=${encodeURIComponent(messageText(a, kind))}`;
  window.open(url, '_blank');
  if (kind === 'confirm') a.confirmSent = true;
  else a.reminded = true;
  a.updatedAt = Date.now();
  commit();
  return true;
}
const sendReminder = (a) => sendWhatsApp(a, 'reminder');

// Barra in basso "Invia su WhatsApp" che compare dopo aver fissato un appuntamento
let sendBarTimer = null;
function hideSendBar() {
  $('#sendbar').classList.remove('show');
  clearTimeout(sendBarTimer);
}
function showSendBar(a) {
  const bar = $('#sendbar');
  bar.innerHTML = `
    <span class="sb-icon">${I.wa}</span>
    <div class="sb-text"><b>Appuntamento salvato</b><span>Avvisa ${esc(clientById(a.clientId)?.firstName || 'il cliente')} su WhatsApp</span></div>
    <button class="btn small sb-go" data-sb="go">Invia</button>
    <button class="icon-btn" data-sb="x" aria-label="Chiudi">${I.close}</button>`;
  bar.onclick = (e) => {
    const k = e.target.closest('[data-sb]')?.dataset.sb;
    if (!k) return;
    hideSendBar();
    if (k === 'go') sendWhatsApp(a, 'confirm');
  };
  bar.classList.add('show');
  clearTimeout(sendBarTimer);
  sendBarTimer = setTimeout(hideSendBar, 20000);
}

// Nella scheda appuntamento: scegli quale messaggio mandare
function openWhatsAppChoice(a, onSent) {
  const sh = openSheet({ title: 'Messaggio WhatsApp' });
  const item = (k, title, sent) =>
    `<button class="list-item" data-k="${k}"><span class="avatar">${I.wa}</span><div class="main"><div class="title">${title}${sent ? ' <span class="badge ok">inviato</span>' : ''}</div><div class="sub" style="white-space:normal">${esc(
      messageText(a, k)
    )}</div></div></button>`;
  sh.body.innerHTML = `<div class="card">${item('confirm', 'Conferma appuntamento', a.confirmSent)}${item('reminder', 'Promemoria', a.reminded)}</div>`;
  sh.foot.remove();
  const go = (kind) => {
    sh.close();
    if (sendWhatsApp(a, kind)) onSent?.();
  };
  sh.on('confirm', () => go('confirm'));
  sh.on('reminder', () => go('reminder'));
}

function openRemindersSheet() {
  const sh = openSheet({ title: 'Promemoria WhatsApp' });
  let date = nextOpenDay();
  let queue = null; // invio "a tutti": appuntamenti ancora da mandare
  let queueTotal = 0;
  const draw = () => {
    const list = sortAppts(apptsOn(date).filter((a) => a.status === 'booked'));
    const pending = list.filter((a) => !a.reminded && hasPhone(a));
    let top = '';
    if (queue && queue.length) {
      const next = apptById(queue[0]);
      const done = queueTotal - queue.length;
      top = `<div class="queue">
          <div class="help" style="margin-bottom:8px">Inviati <b>${done} di ${queueTotal}</b>. Dopo ogni invio torna qui e tocca il pulsante.</div>
          <button class="btn block sb-go" data-k="queueNext">${I.wa} Invia a ${esc(apptClientName(next))} (${done + 1} di ${queueTotal})</button>
          <button class="btn ghost small" data-k="queueStop" style="margin-top:8px">Interrompi</button>
        </div>`;
    } else if (queue) {
      top = `<div class="queue done"><b>Fatto!</b> Promemoria inviati a tutti i clienti di ${date === U.addDays(U.today(), 1) ? 'domani' : U.fmtLong(date)} ✓</div>`;
    } else if (pending.length) {
      top = `<button class="btn block sb-go" data-k="sendAll" style="margin-bottom:12px">${I.wa} Invia a tutti (${pending.length})</button>`;
    }
    sh.body.innerHTML = `
      <div class="tb-row" style="margin-bottom:10px">
        <button class="icon-btn" data-k="prev">${I.left}</button>
        <div style="flex:1;text-align:center;font-family:var(--serif);font-size:18px;font-weight:600">${U.cap(U.fmtLong(date))}</div>
        <button class="icon-btn" data-k="next">${I.right}</button>
      </div>
      ${top}
      <div class="help" style="margin-bottom:12px">Si apre WhatsApp con il messaggio già scritto: devi solo premere invio.</div>
      ${
        list.length
          ? `<div class="card">${list
              .map((a) => {
                const c = clientById(a.clientId);
                const btn = !c?.phone
                  ? '<span class="badge">Nessun numero</span>'
                  : `<button class="btn small ${a.reminded ? 'ghost' : ''}" data-k="send" data-id="${a.id}">${a.reminded ? 'Inviato ✓' : 'Invia'}</button>`;
                return `<div class="list-item"><span class="dot" style="background:${opById(a.operatorId)?.color || '#aaa'}"></span><div class="main"><div class="title">${a.start} · ${esc(
                  apptClientName(a)
                )}</div><div class="sub">${esc(apptServices(a))}</div></div>${btn}</div>`;
              })
              .join('')}</div>`
          : '<div class="empty">Nessun appuntamento da ricordare in questo giorno.</div>'
      }`;
    sh.foot.innerHTML = `<button class="btn ghost block" data-k="tpl">Modifica il testo del messaggio</button>`;
  };
  sh.on('prev', () => {
    date = U.addDays(date, -1);
    queue = null;
    draw();
  });
  sh.on('next', () => {
    date = U.addDays(date, 1);
    queue = null;
    draw();
  });
  sh.on('send', (t) => {
    const a = apptById(t.dataset.id);
    if (a && sendReminder(a)) {
      if (queue) queue = queue.filter((id) => id !== a.id);
      draw();
    }
  });
  const sendNext = () => {
    while (queue.length) {
      const a = apptById(queue.shift());
      if (a && !a.reminded && hasPhone(a)) {
        sendReminder(a);
        break;
      }
    }
    draw();
  };
  sh.on('sendAll', () => {
    queue = sortAppts(apptsOn(date).filter((a) => a.status === 'booked' && !a.reminded && hasPhone(a))).map((a) => a.id);
    queueTotal = queue.length;
    sendNext();
  });
  sh.on('queueNext', sendNext);
  sh.on('queueStop', () => {
    queue = null;
    draw();
  });
  sh.on('tpl', () => openSettingsSheet());
  draw();
}

// ---------- CLIENTI ----------
function renderClients() {
  $('#topbar').innerHTML = `
    <div class="tb-row"><h1 class="tb-title">Clienti</h1><span class="badge">${S.clients.length}</span></div>
    <div style="padding-top:10px"><input class="search" type="search" placeholder="Cerca per nome o telefono" data-input="clientSearch" value="${esc(ui.clientQuery)}"></div>`;
  $('#view').innerHTML = `<div class="page" style="padding-top:0"><div id="clientList"></div></div><button class="fab" data-act="newClient" aria-label="Nuovo cliente">${I.plus}</button>`;
  drawClientList();
}

function drawClientList() {
  const box = $('#clientList');
  if (!box) return;
  const q = U.normalize(ui.clientQuery.trim());
  const list = S.clients
    .filter((c) => !q || U.normalize(clientName(c) + ' ' + (c.phone || '') + ' ' + (c.email || '')).includes(q))
    .sort((x, y) => clientName(x).localeCompare(clientName(y), 'it'));
  if (!S.clients.length) {
    box.innerHTML = `<div class="empty">${I.person}<div>Ancora nessun cliente.</div><button class="btn" data-act="newClient">Aggiungi il primo cliente</button></div>`;
    return;
  }
  if (!list.length) {
    box.innerHTML = '<div class="empty">Nessun cliente trovato.</div>';
    return;
  }
  const groups = groupBy(list, (c) => (U.normalize(clientName(c))[0] || '#').toUpperCase());
  box.innerHTML = Object.entries(groups)
    .map(
      ([letter, cs]) => `<div class="letter">${esc(letter)}</div><div class="card">${cs
        .map((c) => {
          const next = nextAppt(c.id);
          return `<button class="list-item" data-act="openClient" data-id="${c.id}">
            <span class="avatar">${esc(U.initials(clientName(c)))}</span>
            <div class="main"><div class="title">${esc(clientName(c))}</div><div class="sub">${esc(c.phone || 'Nessun telefono')}${
            next ? ' · prossimo ' + U.fmtShort(next.date) : ''
          }</div></div>${I.chev}</button>`;
        })
        .join('')}</div>`
    )
    .join('');
}

const clientAppts = (cid) => sortAppts(S.appointments.filter((a) => a.clientId === cid));
const nextAppt = (cid) => clientAppts(cid).find((a) => !isPast(a) && a.status === 'booked');

function openClientSheet(id, { prefill, onSave } = {}) {
  const orig = id ? clientById(id) : null;
  const c = orig ? { ...orig } : { firstName: '', lastName: '', phone: '', email: '', birthday: '', notes: '' };
  if (!orig && prefill) {
    const parts = prefill.split(/\s+/);
    c.firstName = U.cap(parts.shift());
    c.lastName = parts.map(U.cap).join(' ');
  }
  const sh = openSheet({ title: orig ? clientName(orig) : 'Nuovo cliente' });
  const draw = () => {
    let head = '';
    if (orig) {
      const hist = clientAppts(orig.id).reverse();
      const done = hist.filter((a) => a.status === 'done');
      const spent = done.reduce((n, a) => n + (a.payment?.amount || 0), 0);
      const last = done[0];
      const next = nextAppt(orig.id);
      const noshow = hist.filter((a) => a.status === 'noshow').length;
      head = `
        <div class="actions-grid">
          <a class="btn soft" ${c.phone ? `href="tel:${esc(c.phone.replace(/\s/g, ''))}"` : 'data-k="nophone"'}>${I.phone}Chiama</a>
          <a class="btn soft" ${c.phone ? `href="https://wa.me/${U.waNumber(c.phone)}" target="_blank"` : 'data-k="nophone"'}>${I.wa}WhatsApp</a>
          <button class="btn soft" data-k="book">${I.cal}Prenota</button>
        </div>
        <div class="stats" style="margin-bottom:14px">
          <div class="stat"><div class="k">Visite</div><div class="v">${done.length}</div></div>
          <div class="stat"><div class="k">Speso</div><div class="v">${eur(spent)}</div></div>
          <div class="stat"><div class="k">Assenze</div><div class="v">${noshow}</div></div>
        </div>
        ${next ? `<div class="notice" style="background:var(--accent-soft);color:var(--accent-dark)">Prossimo appuntamento: <b>${U.fmtShort(next.date)} alle ${next.start}</b> · ${esc(apptServices(next))}</div>` : ''}
        ${last ? `<div class="help" style="margin:0 2px 12px">Ultima visita: ${U.fmtDay(last.date)} · ${esc(apptServices(last))}</div>` : ''}`;
    }
    sh.body.innerHTML = `
      ${head}
      <div class="row">
        <label class="field"><span>Nome</span><input data-f="firstName" value="${esc(c.firstName)}" autocapitalize="words"></label>
        <label class="field"><span>Cognome</span><input data-f="lastName" value="${esc(c.lastName)}" autocapitalize="words"></label>
      </div>
      <label class="field"><span>Telefono</span><input type="tel" data-f="phone" value="${esc(c.phone)}" placeholder="333 1234567"></label>
      <div class="row">
        <label class="field"><span>Email</span><input type="email" data-f="email" value="${esc(c.email)}"></label>
        <label class="field"><span>Compleanno</span><input type="date" data-f="birthday" value="${esc(c.birthday)}"></label>
      </div>
      <label class="field"><span>Note e scheda tecnica</span><textarea data-f="notes" placeholder="Colore usato, allergie, preferenze…">${esc(c.notes)}</textarea></label>
      ${
        orig
          ? `<div class="section-title">Storico appuntamenti</div>${(() => {
              const hist = clientAppts(orig.id).reverse();
              if (!hist.length) return '<div class="help">Nessun appuntamento.</div>';
              return `<div class="card">${hist
                .map(
                  (a) => `<button class="list-item" data-k="appt" data-id="${a.id}"><span class="dot" style="background:${opById(a.operatorId)?.color || '#aaa'}"></span>
                    <div class="main"><div class="title">${U.fmtDay(a.date)} · ${a.start}</div><div class="sub">${esc(apptServices(a))} · ${esc(opById(a.operatorId)?.name || '')}</div></div>
                    <div class="right">${statusBadge(a)}</div></button>`
                )
                .join('')}</div>`;
            })()}`
          : ''
      }`;
    sh.foot.innerHTML = orig
      ? '<button class="btn danger" data-k="delete">Elimina</button><button class="btn grow" data-k="save">Salva</button>'
      : '<button class="btn ghost" data-k="close">Annulla</button><button class="btn grow" data-k="save">Salva cliente</button>';
  };
  sh.onInput = (t) => {
    if (t.dataset.f) c[t.dataset.f] = t.value;
  };
  sh.on('nophone', () => toast('Aggiungi prima un numero di telefono'));
  sh.on('save', () => {
    c.firstName = c.firstName.trim();
    c.lastName = c.lastName.trim();
    c.phone = c.phone.trim();
    if (!c.firstName && !c.lastName) return toast('Scrivi almeno il nome');
    let cid;
    if (orig) {
      Object.assign(orig, c, { updatedAt: Date.now() });
      cid = orig.id;
    } else {
      cid = U.uid();
      S.clients.push({ ...c, id: cid, createdAt: Date.now(), updatedAt: Date.now() });
    }
    sh.close();
    commit();
    onSave?.(cid);
    toast('Cliente salvato');
  });
  sh.on('delete', async () => {
    const n = clientAppts(orig.id).length;
    const msg = `Eliminare ${clientName(orig)}?` + (n ? ` I suoi ${n} appuntamenti resteranno in agenda senza nome.` : '');
    if (!(await askConfirm(msg, { ok: 'Elimina', danger: true }))) return;
    S.clients = S.clients.filter((x) => x.id !== orig.id);
    sh.close();
    commit();
    toast('Cliente eliminato');
  });
  sh.on('book', () => {
    closeAllSheets();
    ui.tab = 'agenda';
    render();
    openApptSheet({ clientId: orig.id, date: ui.date });
  });
  sh.on('appt', (t) => openApptSheet({ id: t.dataset.id }));
  draw();
}

function statusBadge(a) {
  if (a.status === 'done') return `<span class="badge ok">${eur(a.payment?.amount || 0)}</span>`;
  if (a.status === 'noshow') return '<span class="badge danger">Assente</span>';
  if (isPast(a)) return '<span class="badge warn">Da incassare</span>';
  return '<span class="badge">Prenotato</span>';
}

// ---------- SERVIZI ----------
function renderServices() {
  $('#topbar').innerHTML = `<div class="tb-row"><h1 class="tb-title">Servizi</h1><span class="badge">${S.services.length}</span></div>`;
  const cats = groupBy([...S.services].sort((a, b) => a.name.localeCompare(b.name, 'it')), (s) => s.category || 'Altro');
  $('#view').innerHTML = `<div class="page">${
    S.services.length
      ? Object.entries(cats)
          .sort(([a], [b]) => a.localeCompare(b, 'it'))
          .map(
            ([cat, list]) => `<div class="section-title">${esc(cat)}</div><div class="card">${list
              .map(
                (s) => `<button class="list-item" data-act="openService" data-id="${s.id}"><div class="main"><div class="title">${esc(s.name)}</div><div class="sub">${U.fmtDuration(
                  Number(s.duration)
                )}</div></div><div class="right"><b>${eur(s.price)}</b></div>${I.chev}</button>`
              )
              .join('')}</div>`
          )
          .join('')
      : `<div class="empty">${I.scissors}<div>Il listino è vuoto.</div><button class="btn" data-act="newService">Aggiungi un servizio</button></div>`
  }</div><button class="fab" data-act="newService" aria-label="Nuovo servizio">${I.plus}</button>`;
}

function openServiceSheet(id) {
  const orig = id ? svcById(id) : null;
  const s = orig ? { ...orig } : { name: '', category: '', duration: 30, price: 0 };
  const sh = openSheet({ title: orig ? 'Modifica servizio' : 'Nuovo servizio' });
  const cats = [...new Set(S.services.map((x) => x.category).filter(Boolean))];
  sh.body.innerHTML = `
    <label class="field"><span>Nome del servizio</span><input data-f="name" value="${esc(s.name)}" placeholder="Es. Taglio e piega"></label>
    <label class="field"><span>Categoria</span><input data-f="category" value="${esc(s.category)}" list="catList" placeholder="Es. Capelli"></label>
    <datalist id="catList">${cats.map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
    <div class="row">
      <label class="field"><span>Durata (minuti)</span><input type="number" inputmode="numeric" step="5" min="5" data-f="duration" value="${s.duration}"></label>
      <label class="field"><span>Prezzo €</span><input type="number" inputmode="decimal" step="0.5" min="0" data-f="price" value="${s.price}"></label>
    </div>`;
  sh.foot.innerHTML = orig
    ? '<button class="btn danger" data-k="delete">Elimina</button><button class="btn grow" data-k="save">Salva</button>'
    : '<button class="btn ghost" data-k="close">Annulla</button><button class="btn grow" data-k="save">Salva servizio</button>';
  sh.onInput = (t) => {
    const f = t.dataset.f;
    if (!f) return;
    s[f] = f === 'duration' || f === 'price' ? Number(t.value) || 0 : t.value;
  };
  sh.on('save', () => {
    s.name = s.name.trim();
    s.category = s.category.trim();
    if (!s.name) return toast('Scrivi il nome del servizio');
    if (s.duration < 5) return toast('Durata non valida');
    if (orig) Object.assign(orig, s, { updatedAt: Date.now() });
    else S.services.push({ ...s, id: U.uid(), updatedAt: Date.now() });
    sh.close();
    commit();
    toast('Servizio salvato');
  });
  sh.on('delete', async () => {
    if (!(await askConfirm(`Eliminare "${orig.name}" dal listino? Gli appuntamenti già fissati non cambiano.`, { ok: 'Elimina', danger: true }))) return;
    S.services = S.services.filter((x) => x.id !== orig.id);
    sh.close();
    commit();
  });
}

// ---------- CASSA ----------
function cassaRange() {
  const r = ui.cassaRef;
  if (ui.cassaRange === 'day') return [r, r, U.cap(U.fmtLong(r))];
  if (ui.cassaRange === 'week') {
    const s = U.weekStart(r);
    const e = U.addDays(s, 6);
    return [s, e, `${U.fmtShort(s)} – ${U.fmtShort(e)}`];
  }
  return [U.monthStart(r), U.monthEnd(r), U.cap(U.fmtMonth(r))];
}

function renderCassa() {
  const [from, to, label] = cassaRange();
  const seg = (k, t) => `<button data-act="cassaRange" data-r="${k}" class="${ui.cassaRange === k ? 'on' : ''}">${t}</button>`;
  $('#topbar').innerHTML = `
    <div class="tb-row"><h1 class="tb-title">Cassa</h1><div class="seg">${seg('day', 'Giorno')}${seg('week', 'Settimana')}${seg('month', 'Mese')}</div></div>
    <div class="tb-row" style="padding-top:6px">
      <button class="icon-btn" data-act="cassaPrev">${I.left}</button>
      <div style="flex:1;text-align:center;font-weight:600">${esc(label)}</div>
      <button class="icon-btn" data-act="cassaNext">${I.right}</button>
    </div>`;

  const inRange = S.appointments.filter((a) => a.date >= from && a.date <= to);
  const paid = sortAppts(inRange.filter((a) => a.status === 'done' && a.payment));
  const total = paid.reduce((n, a) => n + a.payment.amount, 0);
  const pending = sortAppts(inRange.filter((a) => a.status === 'booked' && isPast(a)));
  const noshow = inRange.filter((a) => a.status === 'noshow').length;

  const byOp = {};
  paid.forEach((a) => (byOp[a.operatorId] = (byOp[a.operatorId] || 0) + a.payment.amount));
  const byMethod = {};
  paid.forEach((a) => (byMethod[a.payment.method] = (byMethod[a.payment.method] || 0) + a.payment.amount));
  const bars = (obj, nameFn, colorFn) => {
    const entries = Object.entries(obj).sort((a, b) => b[1] - a[1]);
    const max = Math.max(...entries.map((e) => e[1]), 1);
    return `<div class="card">${entries
      .map(
        ([k, v]) => `<div class="bar-row"><div class="name">${esc(nameFn(k))}</div><div class="bar"><i style="width:${(v / max) * 100}%;background:${colorFn(k)}"></i></div><div class="val">${eur(v)}</div></div>`
      )
      .join('')}</div>`;
  };

  $('#view').innerHTML = `<div class="page">
    <div class="stats">
      <div class="stat big"><div class="k">Incassato</div><div class="v">${eur(total)}</div></div>
      <div class="stat"><div class="k">Clienti</div><div class="v">${paid.length}</div></div>
      <div class="stat"><div class="k">Media</div><div class="v">${eur(paid.length ? total / paid.length : 0)}</div></div>
      <div class="stat"><div class="k">Assenti</div><div class="v">${noshow}</div></div>
    </div>
    ${
      pending.length
        ? `<div class="section-title">Da incassare <span class="badge warn">${pending.length}</span></div><div class="card">${pending
            .map(
              (a) => `<button class="list-item" data-appt="${a.id}"><div class="main"><div class="title">${esc(apptClientName(a))}</div><div class="sub">${
                ui.cassaRange === 'day' ? '' : U.fmtShort(a.date) + ' · '
              }${a.start} · ${esc(apptServices(a))}</div></div><div class="right">${eur(a.price)}</div>${I.chev}</button>`
            )
            .join('')}</div>`
        : ''
    }
    ${paid.length ? `<div class="section-title">Per operatore</div>${bars(byOp, (k) => opById(k)?.name || '—', (k) => opById(k)?.color || 'var(--accent)')}` : ''}
    ${paid.length ? `<div class="section-title">Per metodo di pagamento</div>${bars(byMethod, (k) => k, () => 'var(--accent)')}` : ''}
    <div class="section-title">Movimenti</div>
    ${
      paid.length
        ? `<div class="card">${paid
            .map(
              (a) => `<button class="list-item" data-appt="${a.id}"><span class="dot" style="background:${opById(a.operatorId)?.color || '#aaa'}"></span><div class="main"><div class="title">${esc(
                apptClientName(a)
              )}</div><div class="sub">${ui.cassaRange === 'day' ? '' : U.fmtShort(a.date) + ' · '}${a.start} · ${esc(a.payment.method)} · ${esc(apptServices(a))}</div></div><div class="right"><b>${eur(
                a.payment.amount
              )}</b></div></button>`
            )
            .join('')}</div>`
        : '<div class="empty" style="padding:30px">Nessun incasso in questo periodo.<br>Tocca un appuntamento in agenda e poi <b>Incassa</b>.</div>'
    }
  </div>`;
}

// ---------- ALTRO ----------
function renderAltro() {
  $('#topbar').innerHTML = `<div class="tb-row"><h1 class="tb-title">Altro</h1></div>`;
  const item = (act, icon, title, sub) =>
    `<button class="list-item" data-act="${act}"><span class="avatar">${icon}</span><div class="main"><div class="title">${title}</div><div class="sub">${sub}</div></div>${I.chev}</button>`;
  const nextDay = nextOpenDay();
  const tomorrowCount = apptsOn(nextDay).filter((a) => a.status === 'booked' && !a.reminded && hasPhone(a)).length;
  $('#view').innerHTML = `<div class="page">
    <div class="section-title">Clienti</div>
    <div class="card">${item('reminders', I.wa, 'Promemoria WhatsApp', tomorrowCount ? `${tomorrowCount} da inviare per ${nextDay === U.addDays(U.today(), 1) ? 'domani' : U.fmtLong(nextDay)}` : 'Ricorda gli appuntamenti ai clienti')}</div>
    <div class="section-title">Salone</div>
    <div class="card">
      ${item('operators', I.users, 'Operatori', `${activeOps().length} in agenda`)}
      ${item('blocks', I.cal, 'Pause e assenze', 'Pausa pranzo, ferie, malattia, chiusure')}
      ${item('settings', I.gear, 'Impostazioni', 'Nome, orari, giorni di apertura, messaggio')}
    </div>
    <div class="section-title">Dati</div>
    <div class="card">
      ${item('backup', I.disk, 'Backup e ripristino', 'Salva una copia dei dati sul telefono')}
      ${item('install', I.mobile, "Installa l'app", 'Aggiungila alla schermata Home')}
    </div>
    <div class="section-title">Prove</div>
    <div class="card">
      ${item('demoAdd', I.plus, 'Genera dati di prova', 'Clienti, servizi e appuntamenti finti per provare')}
      ${
        S.clients.some((c) => c.demo) || S.appointments.some((a) => a.demo)
          ? item('demoRemove', I.noshow, 'Rimuovi dati di prova', 'Toglie solo quelli generati, i tuoi restano')
          : ''
      }
    </div>
    <div class="help" style="text-align:center;margin-top:24px">Planner Clienti · i dati restano su questo dispositivo</div>
  </div>`;
}

function openOperatorsSheet() {
  const sh = openSheet({ title: 'Operatori' });
  const draw = () => {
    sh.body.innerHTML = `
      <div class="help" style="margin-bottom:12px">Ogni operatore ha la sua colonna in agenda. Puoi nasconderlo senza perdere lo storico.</div>
      <div class="card">${S.operators
        .map(
          (o, i) => `<div class="list-item">
            <span class="avatar" style="background:${U.hexToRgba(o.color, 0.2)};color:${o.color}">${esc(U.initials(o.name))}</span>
            <div class="main" data-k="edit" data-id="${o.id}" style="cursor:pointer"><div class="title">${esc(o.name)}</div><div class="sub">${o.active ? 'In agenda' : 'Nascosto'}</div></div>
            <button class="icon-btn" data-k="up" data-i="${i}" ${i === 0 ? 'disabled style="opacity:.3"' : ''}>${I.up}</button>
            <button class="icon-btn" data-k="down" data-i="${i}" ${i === S.operators.length - 1 ? 'disabled style="opacity:.3"' : ''}>${I.down}</button>
          </div>`
        )
        .join('')}</div>`;
    sh.foot.innerHTML = `<button class="btn block" data-k="add">${I.plus} Aggiungi operatore</button>`;
  };
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= S.operators.length) return;
    [S.operators[i], S.operators[j]] = [S.operators[j], S.operators[i]];
    commit();
    draw();
  };
  sh.on('up', (t) => move(Number(t.dataset.i), -1));
  sh.on('down', (t) => move(Number(t.dataset.i), 1));
  sh.on('edit', (t) => openOperatorSheet(t.dataset.id, draw));
  sh.on('add', () => openOperatorSheet(null, draw));
  draw();
}

function openOperatorSheet(id, onDone) {
  const orig = id ? opById(id) : null;
  const used = new Set(S.operators.map((o) => o.color));
  const o = orig ? { ...orig } : { name: '', color: COLORS.find((c) => !used.has(c)) || COLORS[0], active: true };
  const sh = openSheet({ title: orig ? 'Modifica operatore' : 'Nuovo operatore' });
  const draw = () => {
    sh.body.innerHTML = `
      <label class="field"><span>Nome</span><input data-f="name" value="${esc(o.name)}" placeholder="Es. Giulia" autocapitalize="words"></label>
      <div class="field"><span>Colore in agenda</span></div>
      <div class="colors" style="margin-bottom:16px">${COLORS.map((c) => `<button data-k="color" data-c="${c}" class="${c === o.color ? 'on' : ''}" style="background:${c}"></button>`).join('')}</div>
      <label class="list-item card" style="cursor:pointer"><div class="main"><div class="title">Mostra in agenda</div><div class="sub">Se lo spegni la colonna sparisce, lo storico resta</div></div>
        <input type="checkbox" data-f="active" ${o.active ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--accent)"></label>`;
    sh.foot.innerHTML = orig
      ? '<button class="btn danger" data-k="delete">Elimina</button><button class="btn grow" data-k="save">Salva</button>'
      : '<button class="btn ghost" data-k="close">Annulla</button><button class="btn grow" data-k="save">Aggiungi</button>';
  };
  sh.onInput = (t) => {
    if (t.dataset.f === 'name') o.name = t.value;
    if (t.dataset.f === 'active') o.active = t.checked;
  };
  sh.onChange = sh.onInput;
  sh.on('color', (t) => {
    o.color = t.dataset.c;
    draw();
  });
  sh.on('save', () => {
    o.name = o.name.trim();
    if (!o.name) return toast('Scrivi il nome');
    if (orig) Object.assign(orig, o, { updatedAt: Date.now() });
    else S.operators.push({ ...o, id: U.uid(), updatedAt: Date.now() });
    sh.close();
    commit();
    onDone?.();
  });
  sh.on('delete', async () => {
    const n = S.appointments.filter((a) => a.operatorId === orig.id).length;
    if (n) {
      openDeleteOperatorSheet(orig, () => {
        sh.close();
        onDone?.();
      });
      return;
    }
    if (!(await askConfirm(`Eliminare ${orig.name}?`, { ok: 'Elimina', danger: true }))) return;
    S.operators = S.operators.filter((x) => x.id !== orig.id);
    sh.close();
    commit();
    onDone?.();
  });
  draw();
}

// Eliminare un operatore che ha appuntamenti: si sceglie cosa farne
function openDeleteOperatorSheet(op, onDone) {
  const mine = S.appointments.filter((a) => a.operatorId === op.id);
  const future = mine.filter((a) => !isPast(a) && a.status === 'booked').length;
  const paid = mine.filter((a) => a.payment).length;
  const others = S.operators.filter((o) => o.id !== op.id);
  let choice = others.length ? 'move' : 'all';
  let target = others.find((o) => o.active)?.id || others[0]?.id || '';
  const sh = openSheet({ title: `Elimina ${op.name}` });
  const opt = (k, title, sub) =>
    `<button class="list-item" data-k="choice" data-c="${k}"><span class="radio ${choice === k ? 'on' : ''}"></span><div class="main"><div class="title" style="white-space:normal">${title}</div><div class="sub" style="white-space:normal">${sub}</div></div></button>`;
  const draw = () => {
    sh.body.innerHTML = `
      <div class="help" style="margin-bottom:14px">${esc(op.name)} ha <b>${mine.length} appuntamenti</b> (${future} ancora da fare, ${paid} già incassati). Cosa ne faccio?</div>
      <div class="card" style="margin-bottom:14px">
        ${others.length ? opt('move', 'Passali a un altro operatore', 'Gli appuntamenti e gli incassi restano, cambiano solo di colonna') : ''}
        ${opt('all', 'Elimina anche tutti i suoi appuntamenti', 'Spariscono dall’agenda e dalla cassa. Non si può annullare')}
        ${opt('hide', 'Non eliminare, nascondi soltanto', 'La colonna sparisce dall’agenda, lo storico resta com’è')}
      </div>
      ${
        choice === 'move'
          ? `<label class="field"><span>Passa gli appuntamenti a</span><select data-f="target">${others
              .map((o) => `<option value="${o.id}" ${o.id === target ? 'selected' : ''}>${esc(o.name)}${o.active ? '' : ' (nascosto)'}</option>`)
              .join('')}</select></label>`
          : ''
      }`;
    const label = { move: 'Sposta ed elimina', all: `Elimina operatore e ${mine.length} appuntamenti`, hide: 'Nascondi' }[choice];
    sh.foot.innerHTML = `<button class="btn ghost" data-k="close">Annulla</button><button class="btn grow ${choice === 'all' ? 'danger' : ''}" data-k="go">${label}</button>`;
  };
  sh.on('choice', (t) => {
    choice = t.dataset.c;
    draw();
  });
  sh.onChange = (t) => {
    if (t.dataset.f === 'target') target = t.value;
  };
  sh.on('go', async () => {
    if (choice === 'hide') {
      op.active = false;
      op.updatedAt = Date.now();
      toast(`${op.name} nascosto dall'agenda`);
    } else {
      if (choice === 'all') {
        if (!(await askConfirm(`Eliminare ${op.name} e tutti i suoi ${mine.length} appuntamenti? Non si può annullare.`, { ok: 'Elimina tutto', danger: true }))) return;
        S.appointments = S.appointments.filter((a) => a.operatorId !== op.id);
      } else {
        if (!target) return toast('Scegli a chi passare gli appuntamenti');
        mine.forEach((a) => {
          a.operatorId = target;
          a.updatedAt = Date.now();
        });
      }
      S.operators = S.operators.filter((x) => x.id !== op.id);
      if (ui.opFilter === op.id) ui.opFilter = 'all';
      toast(`${op.name} eliminato`);
    }
    sh.close();
    commit();
    onDone?.();
  });
  draw();
}

function openSettingsSheet() {
  const s = JSON.parse(JSON.stringify(S.settings));
  const sh = openSheet({ title: 'Impostazioni' });
  const draw = () => {
    sh.body.innerHTML = `
      <label class="field"><span>Nome del salone</span><input data-f="salonName" value="${esc(s.salonName)}"></label>
      <div class="row">
        <label class="field"><span>Apre alle</span><input type="time" data-f="openFrom" value="${s.openFrom}" step="900"></label>
        <label class="field"><span>Chiude alle</span><input type="time" data-f="openTo" value="${s.openTo}" step="900"></label>
      </div>
      <label class="field"><span>Griglia agenda</span><select data-f="slotMin">${[5, 10, 15, 20, 30, 60]
        .map((m) => `<option value="${m}" ${m === s.slotMin ? 'selected' : ''}>Ogni ${m} minuti</option>`)
        .join('')}</select></label>
      <div class="field"><span>Giorni di apertura</span></div>
      <div class="svc-chips" style="margin-bottom:14px">${WEEKDAYS.map(
        ([d, n]) => `<button class="svc-chip ${s.workDays.includes(d) ? 'on' : ''}" data-k="day" data-d="${d}">${n}</button>`
      ).join('')}</div>
      <label class="field"><span>Messaggio quando fissi l'appuntamento</span><textarea data-f="waConfirmTemplate" style="min-height:110px">${esc(s.waConfirmTemplate)}</textarea></label>
      <label class="field"><span>Messaggio promemoria (giorno prima)</span><textarea data-f="waTemplate" style="min-height:110px">${esc(s.waTemplate)}</textarea></label>
      <div class="help" style="margin-bottom:6px">Parole che vengono sostituite: <b>{nome}</b> <b>{cognome}</b> <b>{data}</b> <b>{ora}</b> <b>{servizi}</b> <b>{operatore}</b> <b>{salone}</b></div>
      <button class="btn ghost small" data-k="resetTpl">Ripristina i messaggi predefiniti</button>`;
    sh.foot.innerHTML = '<button class="btn block" data-k="save">Salva impostazioni</button>';
  };
  sh.onInput = (t) => {
    const f = t.dataset.f;
    if (!f) return;
    s[f] = f === 'slotMin' ? Number(t.value) : t.value;
  };
  sh.onChange = sh.onInput;
  sh.on('day', (t) => {
    const d = Number(t.dataset.d);
    s.workDays = s.workDays.includes(d) ? s.workDays.filter((x) => x !== d) : [...s.workDays, d];
    draw();
  });
  sh.on('resetTpl', () => {
    s.waTemplate = DEFAULT_TPL;
    s.waConfirmTemplate = DEFAULT_CONFIRM_TPL;
    draw();
  });
  sh.on('save', () => {
    if (!s.openFrom || !s.openTo || toMin(s.openTo) <= toMin(s.openFrom)) return toast("L'orario di chiusura deve essere dopo l'apertura");
    s.salonName = s.salonName.trim() || 'Il mio salone';
    S.settings = s;
    sh.close();
    commit();
    toast('Impostazioni salvate');
  });
  draw();
}

function openBackupSheet() {
  const sh = openSheet({ title: 'Backup e ripristino' });
  sh.body.innerHTML = `
    <div class="card card-pad" style="margin-bottom:14px">
      <div class="kv"><span>Clienti</span><b>${S.clients.length}</b></div>
      <div class="kv"><span>Appuntamenti</span><b>${S.appointments.length}</b></div>
      <div class="kv"><span>Servizi</span><b>${S.services.length}</b></div>
      <div class="kv"><span>Operatori</span><b>${S.operators.length}</b></div>
    </div>
    <div class="help" style="margin-bottom:14px">I dati sono salvati solo su questo dispositivo. Ogni tanto <b>salva un backup</b> (ad esempio su Drive, iCloud o inviandolo a te stessa): ti serve se cambi telefono o se il browser cancella i dati.</div>
    <button class="btn block" data-k="export" style="margin-bottom:10px">${I.disk} Salva backup</button>
    <label class="btn ghost block" style="margin-bottom:24px">Ripristina da un backup<input type="file" accept=".json,application/json" data-f="import" hidden></label>
    <div class="section-title">Zona pericolosa</div>
    <button class="btn danger block" data-k="wipe">Cancella tutti i dati</button>`;
  sh.foot.remove();
  sh.on('export', async () => {
    const name = `planner-backup-${U.today()}.json`;
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Backup Planner' });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
  sh.onChange = async (t) => {
    if (t.dataset.f !== 'import' || !t.files[0]) return;
    try {
      const data = JSON.parse(await t.files[0].text());
      if (!data || !Array.isArray(data.appointments) || !Array.isArray(data.clients) || !data.settings) throw new Error('formato');
      const okRestore = await askConfirm(`Il backup contiene ${data.clients.length} clienti e ${data.appointments.length} appuntamenti. Sostituire i dati attuali?`, {
        ok: 'Sostituisci',
        danger: true,
      });
      if (!okRestore) {
        t.value = '';
        return;
      }
      S = migrate(data);
      closeAllSheets();
      commit();
      toast('Dati ripristinati');
    } catch {
      toast('File non valido');
    }
    t.value = '';
  };
  sh.on('wipe', async () => {
    const ok = await askConfirm('Cancellare TUTTI i dati (clienti, appuntamenti, incassi)? Non si può annullare: ti consiglio di salvare prima un backup.', {
      ok: 'Cancella tutto',
      danger: true,
      title: 'Cancella tutti i dati',
    });
    if (!ok) return;
    S = defaultState();
    closeAllSheets();
    commit();
    toast('Dati cancellati');
  });
}

function openInstallSheet() {
  const sh = openSheet({ title: "Installa l'app" });
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  sh.body.innerHTML = `
    ${standalone ? '<div class="notice" style="background:#e6f0e9;color:var(--ok)">L\'app è già installata su questo dispositivo ✓</div>' : ''}
    ${installPrompt ? `<button class="btn block" data-k="install" style="margin-bottom:16px">${I.mobile} Installa ora</button>` : ''}
    <div class="section-title">iPhone / iPad</div>
    <div class="card card-pad help"><ol>
      <li>Apri questa pagina con <b>Safari</b></li>
      <li>Tocca il pulsante <b>Condividi</b> (il quadrato con la freccia in su)</li>
      <li>Scegli <b>Aggiungi alla schermata Home</b> e poi <b>Aggiungi</b></li>
    </ol></div>
    <div class="section-title">Android</div>
    <div class="card card-pad help"><ol>
      <li>Apri questa pagina con <b>Chrome</b></li>
      <li>Tocca il menu <b>⋮</b> in alto a destra</li>
      <li>Scegli <b>Installa app</b> (o <b>Aggiungi a schermata Home</b>)</li>
    </ol></div>
    <div class="help" style="margin-top:14px">Una volta installata si apre a schermo intero come le altre app e funziona anche senza internet.</div>`;
  sh.foot.remove();
  sh.on('install', async () => {
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    sh.close();
  });
}

// ===== Dati di prova =====
// Tutto ciò che viene creato qui ha demo:true, così si può togliere con "Rimuovi dati di prova".
// I telefoni iniziano con 000: sono finti apposta, così un promemoria WhatsApp non arriva a nessuno.
const DEMO_SERVICES = [
  ['Taglio donna', 'Capelli', 45, 35], ['Taglio uomo', 'Capelli', 30, 22], ['Taglio bambino', 'Capelli', 20, 15],
  ['Piega corta', 'Capelli', 30, 20], ['Piega lunga', 'Capelli', 45, 28], ['Colore', 'Capelli', 60, 45],
  ['Colore e piega', 'Capelli', 90, 65], ['Balayage', 'Capelli', 150, 120], ['Trattamento ristrutturante', 'Capelli', 20, 15],
  ['Barba', 'Capelli', 20, 12],
  ['Manicure', 'Mani e piedi', 45, 25], ['Semipermanente mani', 'Mani e piedi', 60, 30], ['Ricostruzione unghie', 'Mani e piedi', 90, 55],
  ['Pedicure', 'Mani e piedi', 50, 30], ['Pedicure curativo', 'Mani e piedi', 60, 40],
  ['Pulizia viso', 'Viso e corpo', 60, 45], ['Ceretta gambe', 'Viso e corpo', 30, 25], ['Ceretta completa', 'Viso e corpo', 60, 45],
  ['Massaggio rilassante', 'Viso e corpo', 50, 50], ['Laminazione ciglia', 'Viso e corpo', 60, 50],
];
const DEMO_FIRST_F = ['Giulia', 'Francesca', 'Chiara', 'Sara', 'Martina', 'Elena', 'Valentina', 'Alessia', 'Federica', 'Silvia', 'Paola', 'Anna', 'Laura', 'Roberta', 'Ilaria', 'Beatrice', 'Camilla', 'Noemi', 'Serena', 'Monica', 'Elisa', 'Cristina', 'Barbara', 'Daniela', 'Sofia', 'Aurora'];
const DEMO_FIRST_M = ['Luca', 'Marco', 'Andrea', 'Matteo', 'Davide', 'Simone', 'Stefano', 'Alessandro', 'Lorenzo', 'Riccardo'];
const DEMO_LAST = ['Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco', 'Bruno', 'Gallo', 'Conti', 'De Luca', 'Mancini', 'Costa', 'Giordano', 'Rizzo', 'Lombardi', 'Moretti', 'Barbieri', 'Fontana', 'Santoro', 'Mariani', 'Rinaldi', 'Caruso', 'Ferrara', 'Galli', 'Martini', 'Leone'];
const DEMO_NOTES = ['Colore 7.1 + 20 vol, posa 35 min', 'Allergica al nichel', 'Preferisce acqua tiepida, cute sensibile', 'Porta sempre la foto del taglio', 'Colore 5.3, ricrescita ogni 5 settimane', 'Unghie fragili: niente lima elettrica', 'Ama le chiacchiere, prende il caffè senza zucchero', 'Balayage caramello, tonalizzante 9.13', 'Arriva spesso in ritardo di 10 minuti', 'Pelle grassa, usare prodotti seboregolatori'];
const DEMO_OPS = [['Giulia', ['Capelli']], ['Marco', ['Capelli']], ['Sara', ['Mani e piedi', 'Viso e corpo']]];

function generateDemo() {
  const rnd = (n) => Math.floor(Math.random() * n);
  const pick = (arr) => arr[rnd(arr.length)];
  const chance = (p) => Math.random() < p;

  // Operatori: se sono meno di 3 ne aggiungo fino ad arrivare a 3
  const used = new Set(S.operators.map((o) => o.color));
  for (let i = S.operators.filter((o) => o.active).length; i < 3; i++) {
    const color = COLORS.find((c) => !used.has(c)) || COLORS[i];
    used.add(color);
    S.operators.push({ id: U.uid(), name: DEMO_OPS[i][0], color, active: true, demo: true, updatedAt: Date.now() });
  }
  const ops = activeOps();

  // Servizi: aggiungo quelli che mancano (per nome)
  const have = new Set(S.services.map((s) => U.normalize(s.name)));
  DEMO_SERVICES.forEach(([name, category, duration, price]) => {
    if (!have.has(U.normalize(name))) S.services.push({ id: U.uid(), name, category, duration, price, demo: true, updatedAt: Date.now() });
  });

  // Clienti
  const clients = [];
  const names = new Set(S.clients.map((c) => clientName(c)));
  let tries = 0;
  while (clients.length < 45 && tries++ < 500) {
    const male = chance(0.2);
    const first = pick(male ? DEMO_FIRST_M : DEMO_FIRST_F);
    const last = pick(DEMO_LAST);
    if (names.has(first + ' ' + last)) continue;
    names.add(first + ' ' + last);
    const by = 1960 + rnd(45);
    const c = {
      id: U.uid(),
      firstName: first,
      lastName: last,
      phone: chance(0.9) ? `000 555 ${U.pad(rnd(100))}${U.pad(rnd(100))}` : '',
      email: chance(0.4) ? `${U.normalize(first)}.${U.normalize(last).replace(/\s/g, '')}@esempio.it` : '',
      birthday: chance(0.6) ? `${by}-${U.pad(1 + rnd(12))}-${U.pad(1 + rnd(28))}` : '',
      notes: chance(0.35) ? pick(DEMO_NOTES) : '',
      male,
      demo: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    clients.push(c);
  }
  // Alcuni clienti tornano spesso, altri raramente
  const weighted = clients.flatMap((c, i) => Array(i % 5 === 0 ? 5 : i % 3 === 0 ? 2 : 1).fill(c));

  // Appuntamenti: dalle ultime 3 settimane alle prossime 2
  const open = toMin(S.settings.openFrom);
  const close = toMin(S.settings.openTo);
  const slot = S.settings.slotMin;
  const now = nowMin();
  const t0 = U.today();
  let appts = 0;
  const methods = ['Contanti', 'Contanti', 'Carta', 'Carta', 'Carta', 'Satispay', 'Bonifico'];
  for (let d = -21; d <= 14; d++) {
    const date = U.addDays(t0, d);
    if (!isWorkDay(date)) continue;
    const busy = d < 0 ? 0.8 : d <= 3 ? 0.7 : 0.45; // più avanti l'agenda è più vuota
    ops.forEach((op, oi) => {
      const cats = (DEMO_OPS[oi] || DEMO_OPS[oi % 3])[1];
      const pool = S.services.filter((s) => cats.includes(s.category));
      const svcPool = pool.length ? pool : S.services;
      if (!svcPool.length) return;
      let t = open + rnd(3) * slot;
      while (t < close) {
        const n = chance(0.25) ? 2 : 1;
        const chosen = [];
        for (let k = 0; k < n; k++) {
          const s = pick(svcPool);
          if (!chosen.includes(s)) chosen.push(s);
        }
        const dur = chosen.reduce((m, s) => m + Number(s.duration), 0);
        if (t + dur > close) break;
        if (chance(busy)) {
          const male = chosen.some((s) => s.name === 'Barba' || s.name === 'Taglio uomo');
          const candidates = weighted.filter((c) => c.male === male);
          const c = pick(candidates.length ? candidates : weighted);
          const price = chosen.reduce((m, s) => m + Number(s.price), 0);
          const past = d < 0 || (d === 0 && t + dur <= now);
          let status = 'booked';
          let payment = null;
          if (past) {
            const r = Math.random();
            if (r < 0.06) status = 'noshow';
            else if (r < 0.1) status = 'booked'; // dimenticato da incassare
            else {
              status = 'done';
              const amount = chance(0.15) ? Math.max(0, price - pick([2, 5, 5, 10])) : price;
              payment = { amount, method: pick(methods), at: Date.now() };
            }
          }
          S.appointments.push({
            id: U.uid(),
            date,
            start: fromMin(t),
            duration: dur,
            operatorId: op.id,
            clientId: c.id,
            serviceIds: chosen.map((s) => s.id),
            serviceNames: chosen.map((s) => s.name),
            price,
            notes: chance(0.08) ? pick(['Vuole provare un colore più chiaro', 'Portare campione colore', 'Prima volta da noi']) : '',
            status,
            payment,
            reminded: d === 1 ? chance(0.4) : d <= 0,
            demo: true,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
          appts++;
          t += dur;
        }
        t += pick([0, 0, 15, 15, 30, 45]);
        t = Math.ceil(t / slot) * slot;
      }
    });
  }
  clients.forEach((c) => delete c.male);
  S.clients.push(...clients);
  return { clients: clients.length, appts };
}

function removeDemo() {
  // Tolgo anche gli appuntamenti fissati a mano per clienti di prova
  const demoClients = new Set(S.clients.filter((c) => c.demo).map((c) => c.id));
  S.appointments = S.appointments.filter((a) => !a.demo && !demoClients.has(a.clientId));
  S.clients = S.clients.filter((c) => !c.demo);
  const usedSvc = new Set(S.appointments.flatMap((a) => a.serviceIds));
  S.services = S.services.filter((s) => !s.demo || usedSvc.has(s.id));
  const usedOps = new Set(S.appointments.map((a) => a.operatorId));
  S.operators = S.operators.filter((o) => !o.demo || usedOps.has(o.id));
}

// ===== Utilità varie =====
function groupBy(list, fn) {
  const out = {};
  list.forEach((x) => (out[fn(x)] ||= []).push(x));
  return out;
}

function migrate(data) {
  const base = defaultState();
  data.settings = { ...base.settings, ...(data.settings || {}) };
  data.operators ||= [];
  data.services ||= [];
  data.clients ||= [];
  data.appointments ||= [];
  data.blocks ||= [];
  data.version = 1;
  return data;
}

// ===== Azioni globali (bottoni con data-act) =====
const ACT = {
  prev: () => {
    ui.date = U.addDays(ui.date, ui.mode === 'day' ? -1 : -7);
    render();
  },
  next: () => {
    ui.date = U.addDays(ui.date, ui.mode === 'day' ? 1 : 7);
    render();
  },
  today: () => {
    ui.date = U.today();
    render();
  },
  mode: (t) => {
    ui.mode = t.dataset.mode;
    render();
  },
  opFilter: (t) => {
    ui.opFilter = t.dataset.id;
    render();
  },
  gotoDay: (t) => {
    ui.date = t.dataset.date;
    ui.mode = 'day';
    render();
  },
  newAppt: () => openApptSheet({ date: ui.date }),
  reminders: () => openRemindersSheet(),
  newClient: () => openClientSheet(null),
  openClient: (t) => openClientSheet(t.dataset.id),
  newService: () => openServiceSheet(null),
  openService: (t) => openServiceSheet(t.dataset.id),
  cassaRange: (t) => {
    ui.cassaRange = t.dataset.r;
    render();
  },
  cassaPrev: () => {
    ui.cassaRef = ui.cassaRange === 'month' ? U.addMonths(ui.cassaRef, -1) : U.addDays(ui.cassaRef, ui.cassaRange === 'week' ? -7 : -1);
    render();
  },
  cassaNext: () => {
    ui.cassaRef = ui.cassaRange === 'month' ? U.addMonths(ui.cassaRef, 1) : U.addDays(ui.cassaRef, ui.cassaRange === 'week' ? 7 : 1);
    render();
  },
  operators: () => openOperatorsSheet(),
  blocks: () => openBlocksListSheet(),
  search: () => openSearchSheet(),
  settings: () => openSettingsSheet(),
  backup: () => openBackupSheet(),
  install: () => openInstallSheet(),
  demoAdd: async () => {
    const ok = await askConfirm('Aggiungo clienti, servizi e appuntamenti di prova (ultime 3 settimane e prossime 2). Potrai toglierli quando vuoi.', {
      ok: 'Genera',
      title: 'Dati di prova',
    });
    if (!ok) return;
    const n = generateDemo();
    commit();
    toast(`Creati ${n.clients} clienti e ${n.appts} appuntamenti di prova`);
  },
  demoRemove: async () => {
    const ok = await askConfirm('Rimuovere tutti i dati di prova? I dati inseriti da te restano.', { ok: 'Rimuovi', danger: true, title: 'Dati di prova' });
    if (!ok) return;
    removeDemo();
    commit();
    toast('Dati di prova rimossi');
  },
};

// ===== Trascinamento appuntamenti =====
// Telefono: tieni premuto l'appuntamento e trascinalo. Computer: trascina col mouse.
const LONG_PRESS = 350;
let drag = null;
let suppressClick = false;

function dragPrepare(el, x, y, isTouch, resize) {
  const a = apptById(el.dataset.appt);
  if (!a) return;
  const r = el.getBoundingClientRect();
  drag = { a, el, x0: x, y0: y, x, y, offY: y - r.top, offB: r.bottom - y, active: false, isTouch, timer: null, target: null, ghost: null, resize, newDur: a.duration };
  if (isTouch) {
    el.classList.add('pressing');
    drag.timer = setTimeout(dragStart, LONG_PRESS);
  }
}

function dragStart() {
  if (!drag) return;
  drag.active = true;
  navigator.vibrate?.(12);
  drag.el.classList.remove('pressing');
  if (drag.resize) {
    drag.el.classList.add('resizing');
    document.body.classList.add('dragging', 'resizing');
    dragMove(drag.x, drag.y);
    requestAnimationFrame(autoScroll);
    return;
  }
  drag.el.classList.add('drag-src');
  document.body.classList.add('dragging');
  const g = document.createElement('div');
  g.className = 'appt drag-ghost';
  g.style.background = drag.el.style.background;
  g.style.borderColor = drag.el.style.borderColor;
  g.style.height = drag.el.style.height;
  g.innerHTML = `<div class="t"></div><div class="c">${esc(apptClientName(drag.a))}</div><div class="s">${esc(apptServices(drag.a))}</div>`;
  drag.ghost = g;
  dragMove(drag.x, drag.y);
  requestAnimationFrame(autoScroll);
}

function dragMove(x, y) {
  if (!drag) return;
  drag.x = x;
  drag.y = y;
  if (!drag.active) return;
  if (drag.resize) return resizeMove(y);
  const body = document.elementFromPoint(x, y)?.closest('.ag-body');
  if (!body) return;
  const rect = body.getBoundingClientRect();
  const slot = S.settings.slotMin;
  const gs = Number(body.dataset.start);
  const ge = gs + body.offsetHeight / PPM;
  let m = gs + (y - drag.offY - rect.top) / PPM;
  m = Math.round(m / slot) * slot;
  m = Math.max(gs, Math.min(m, ge - drag.a.duration));
  drag.target = { date: body.dataset.date, op: body.dataset.op, start: fromMin(m) };
  if (drag.ghost.parentElement !== body) body.appendChild(drag.ghost);
  drag.ghost.style.top = (m - gs) * PPM + 1 + 'px';
  $('.t', drag.ghost).textContent = `${fromMin(m)} – ${fromMin(m + drag.a.duration)}`;
}

// Cambia la durata trascinando il bordo inferiore
function resizeMove(y) {
  const body = drag.el.closest('.ag-body');
  if (!body) return;
  const rect = body.getBoundingClientRect();
  const slot = S.settings.slotMin;
  const gs = Number(body.dataset.start);
  const ge = gs + body.offsetHeight / PPM;
  const start = toMin(drag.a.start);
  let end = gs + (y + drag.offB - rect.top) / PPM;
  end = Math.round(end / slot) * slot;
  end = Math.max(start + slot, Math.min(end, ge));
  drag.newDur = end - start;
  drag.el.style.height = Math.max(drag.newDur * PPM - 2, 20) + 'px';
  drag.el.classList.remove('short');
  $('.t', drag.el).textContent = `${drag.a.start} – ${fromMin(end)} · ${U.fmtDuration(drag.newDur)}`;
}

function applyResize(a, dur) {
  if (dur === a.duration) return;
  const prev = { duration: a.duration, updatedAt: a.updatedAt };
  a.duration = dur;
  a.updatedAt = Date.now();
  commit();
  const s = toMin(a.start);
  const clash = S.appointments.find(
    (x) => x.id !== a.id && x.date === a.date && x.operatorId === a.operatorId && x.status !== 'noshow' && s < toMin(x.start) + x.duration && toMin(x.start) < s + a.duration
  );
  toast(clash ? `Durata ${U.fmtDuration(dur)}: si sovrappone a ${apptClientName(clash)}` : `Durata ${U.fmtDuration(dur)}, fino alle ${apptEnd(a)}`, {
    label: 'Annulla',
    fn: () => {
      Object.assign(a, prev);
      commit();
    },
  });
}

// Scorre l'agenda quando trascini vicino ai bordi
function autoScroll() {
  if (!drag || !drag.active) return;
  const sc = $('#agScroll');
  if (sc) {
    const r = sc.getBoundingClientRect();
    const bottom = Math.min(r.bottom, $('#tabbar').getBoundingClientRect().top);
    const edge = 48;
    const speed = (d) => Math.ceil(((edge - d) / edge) * 14);
    let dx = 0;
    let dy = 0;
    if (drag.y < r.top + 52 + edge) dy = -speed(drag.y - r.top - 52);
    else if (drag.y > bottom - edge) dy = speed(bottom - drag.y);
    if (drag.x < r.left + 48 + edge) dx = -speed(drag.x - r.left - 48);
    else if (drag.x > r.right - edge) dx = speed(r.right - drag.x);
    if (dx || dy) {
      sc.scrollBy(dx, dy);
      dragMove(drag.x, drag.y);
    }
  }
  requestAnimationFrame(autoScroll);
}

// Ritorna true se c'è stato un trascinamento vero
function dragEnd(cancel) {
  const st = drag;
  drag = null;
  if (!st) return false;
  clearTimeout(st.timer);
  st.el.classList.remove('pressing');
  if (!st.active) return false;
  st.ghost?.remove();
  st.el.classList.remove('drag-src', 'resizing');
  document.body.classList.remove('dragging', 'resizing');
  if (st.resize) {
    if (cancel) render();
    else applyResize(st.a, st.newDur);
    return true;
  }
  if (!cancel && st.target) applyMove(st.a, st.target);
  return true;
}

function applyMove(a, t) {
  const op = ui.mode === 'day' && t.op ? t.op : a.operatorId;
  if (a.date === t.date && a.start === t.start && a.operatorId === op) return;
  const prev = { date: a.date, start: a.start, operatorId: a.operatorId, reminded: a.reminded, updatedAt: a.updatedAt };
  const changedTime = a.date !== t.date || a.start !== t.start;
  Object.assign(a, { date: t.date, start: t.start, operatorId: op, updatedAt: Date.now() });
  if (changedTime) a.reminded = false; // il promemoria va rimandato con il nuovo orario
  commit();
  const s = toMin(a.start);
  const clash = S.appointments.find(
    (x) => x.id !== a.id && x.date === a.date && x.operatorId === a.operatorId && x.status !== 'noshow' && s < toMin(x.start) + x.duration && toMin(x.start) < s + a.duration
  );
  const where = a.date === prev.date ? '' : U.fmtShort(a.date) + ' ';
  const who = op !== prev.operatorId ? ' con ' + (opById(op)?.name || '') : '';
  const bc = blockClash(a.date, a.operatorId, s, s + a.duration);
  const msg = clash
    ? `Spostato: si sovrappone a ${apptClientName(clash)}`
    : bc
    ? `Spostato: cade in ${blockLabel(bc.b).toLowerCase()}`
    : `Spostato ${where}alle ${a.start}${who}`;
  toast(msg, {
    label: 'Annulla',
    fn: () => {
      Object.assign(a, prev);
      commit();
    },
  });
}

const viewEl = $('#view');
viewEl.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  const el = e.target.closest('.appt');
  if (el) dragPrepare(el, e.clientX, e.clientY, false, !!e.target.closest('.rz'));
});
document.addEventListener('mousemove', (e) => {
  if (!drag || drag.isTouch) return;
  if (!drag.active && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > (drag.resize ? 2 : 6)) dragStart();
  dragMove(e.clientX, e.clientY);
  if (drag?.active) e.preventDefault();
});
document.addEventListener('mouseup', () => {
  if (!drag || drag.isTouch) return;
  if (dragEnd()) {
    // Blocca solo il clic generato da questo rilascio, non i successivi
    suppressClick = true;
    setTimeout(() => (suppressClick = false), 60);
  }
});
viewEl.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length !== 1) return dragEnd(true);
    const el = e.target.closest('.appt');
    if (el) dragPrepare(el, e.touches[0].clientX, e.touches[0].clientY, true, !!e.target.closest('.rz'));
  },
  { passive: true }
);
document.addEventListener(
  'touchmove',
  (e) => {
    if (!drag || !drag.isTouch) return;
    const t = e.touches[0];
    if (!drag.active) {
      // Il dito si è mosso prima della pressione lunga: è uno scorrimento normale
      if (Math.hypot(t.clientX - drag.x0, t.clientY - drag.y0) > 8) dragEnd(true);
      return;
    }
    e.preventDefault();
    dragMove(t.clientX, t.clientY);
  },
  { passive: false }
);
document.addEventListener('touchend', (e) => {
  if (!drag || !drag.isTouch) return;
  if (dragEnd()) e.preventDefault(); // evita che si apra la scheda
});
document.addEventListener('touchcancel', () => dragEnd(true));
viewEl.addEventListener('contextmenu', (e) => {
  if (e.target.closest('.appt')) e.preventDefault();
});

document.addEventListener('click', (e) => {
  if (suppressClick) {
    suppressClick = false;
    return;
  }
  if (e.target.closest('#sheets')) return;
  const t = e.target;
  const tab = t.closest('#tabbar button');
  if (tab) {
    ui.tab = tab.dataset.tab;
    $('#view').scrollTop = 0;
    render();
    return;
  }
  const dateInput = t.closest('.date-label input');
  if (dateInput) {
    try {
      dateInput.showPicker?.();
    } catch {}
    return;
  }
  const appt = t.closest('[data-appt]');
  if (appt) return openApptSheet({ id: appt.dataset.appt });
  const blk = t.closest('[data-block]');
  if (blk) return openBlockSheet({ id: blk.dataset.block, date: blk.dataset.date });
  const act = t.closest('[data-act]');
  if (act && ACT[act.dataset.act]) return ACT[act.dataset.act](act, e);
  const body = t.closest('.ag-body');
  if (body && !body.classList.contains('closed-x')) {
    const rect = body.getBoundingClientRect();
    const slot = S.settings.slotMin;
    const m = Number(body.dataset.start) + (e.clientY - rect.top) / PPM;
    const start = fromMin(Math.floor(m / slot) * slot);
    openApptSheet({ date: body.dataset.date, start, operatorId: body.dataset.op || undefined });
  }
});

document.addEventListener('change', (e) => {
  if (e.target.closest('#sheets')) return;
  if (e.target.dataset.change === 'pickDate' && e.target.value) {
    ui.date = e.target.value;
    render();
  }
});

document.addEventListener('input', (e) => {
  if (e.target.dataset.input === 'clientSearch') {
    ui.clientQuery = e.target.value;
    drawClientList();
  }
});

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
});

// Aggiorna la linea "adesso" ogni minuto
setInterval(() => {
  if (ui.tab === 'agenda' && !sheetStack.length && !drag) render();
}, 60000);

// ===== Avvio =====
async function start() {
  try {
    const saved = await loadState();
    S = saved ? migrate(saved) : defaultState();
    if (!saved) await saveState(S);
  } catch (err) {
    console.error(err);
    S = defaultState();
    toast('Attenzione: salvataggio non disponibile in questo browser');
  }
  requestPersistence();
  render();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

// Per i test dal browser
window.__planner = { get state() { return S; }, commit, ui };

start();
