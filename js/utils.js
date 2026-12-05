// Funzioni di supporto: date, orari, soldi, testo.

export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10));

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const pad = (n) => String(n).padStart(2, '0');

export const toMin = (hhmm) => {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + (m || 0);
};
export const fromMin = (min) => pad(Math.floor(min / 60)) + ':' + pad(Math.round(min % 60));

export const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const parseISO = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const today = () => iso(new Date());
export const addDays = (s, n) => {
  const d = parseISO(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const addMonths = (s, n) => {
  const d = parseISO(s);
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  return iso(d);
};
// Lunedì della settimana che contiene la data
export const weekStart = (s) => {
  const d = parseISO(s);
  const wd = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - wd);
  return iso(d);
};
export const monthStart = (s) => s.slice(0, 8) + '01';
export const monthEnd = (s) => {
  const d = parseISO(monthStart(s));
  d.setMonth(d.getMonth() + 1);
  d.setDate(0);
  return iso(d);
};

const fmt = (opts) => new Intl.DateTimeFormat('it-IT', opts);
export const fmtLong = (s) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(parseISO(s));
export const fmtDayShortMonth = (s) => fmt({ weekday: 'short', day: 'numeric', month: 'short' }).format(parseISO(s)).replace(/\./g, '');
export const fmtShort = (s) => fmt({ weekday: 'short', day: 'numeric', month: 'short' }).format(parseISO(s));
export const fmtDay = (s) => fmt({ day: 'numeric', month: 'short', year: 'numeric' }).format(parseISO(s));
export const fmtMonth = (s) => fmt({ month: 'long', year: 'numeric' }).format(parseISO(s));
export const fmtWeekdayNum = (s) => {
  const d = parseISO(s);
  return { wd: fmt({ weekday: 'short' }).format(d).replace('.', ''), n: d.getDate() };
};

export const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

const money = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
export const eur = (n) => money.format(Number(n) || 0);

export const fmtDuration = (min) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return m + ' min';
  return h + ' h' + (m ? ' ' + m : '');
};

export const initials = (name) =>
  String(name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

export const hexToRgba = (hex, a) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

// Colore pieno (non trasparente): il colore mescolato col bianco
export const tint = (hex, a) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  const mix = (c) => Math.round(255 - (255 - c) * a);
  return `rgb(${mix((n >> 16) & 255)}, ${mix((n >> 8) & 255)}, ${mix(n & 255)})`;
};

// Numero per WhatsApp: solo cifre, con prefisso internazionale (Italia di default).
export const waNumber = (phone) => {
  let p = String(phone || '').replace(/[^\d+]/g, '');
  if (p.startsWith('+')) p = p.slice(1);
  else if (p.startsWith('00')) p = p.slice(2);
  else if (p.length >= 9 && p.length <= 10) p = '39' + p;
  return p;
};

export const normalize = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
