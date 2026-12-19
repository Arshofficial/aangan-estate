// Vedara Resort booking: availability calendar → details → quote → send request / pay advance online.
// Everything marked PLACEHOLDER is pitch data to replace before going live. BOOKING.md has the full plan.

// ---- configuration -------------------------------------------------------
const CONTACT = { phone: '+91 55555 01000', whatsapp: '915555501000', email: 'enquiries@example.com' }; // PLACEHOLDER
// Online payment stays off until a payment backend exists. To turn on Razorpay, define before this script:
//   window.VEDARA_PAY = { provider: 'razorpay', key: 'rzp_live_…', createOrderUrl: 'https://api…/orders', verifyUrl: 'https://api…/verify' };
// The key here is the public Key ID only. The secret stays on the server, which also recomputes the amount.
const PAY = Object.assign({ provider: 'none', key: '', createOrderUrl: '', verifyUrl: '' }, window.VEDARA_PAY || {});
// The booking API (vedara-api on Render). It holds dates, keeps the calendar live and runs Razorpay once its keys are set.
// If it is asleep or unreachable, the page falls back to availability.json and WhatsApp/email hand-off.
const API = (window.VEDARA_API ?? 'https://vedara-api-81pa.onrender.com').replace(/\/$/, '');
const SPACES = { // PLACEHOLDER rates in rupees, before GST
  hall: { name: 'Marriage hall', sub: '40′ × 60′ · up to 220 guests', max: 220, rate: { morning: 75000, evening: 125000, full: 180000 } },
  puja: { name: 'Puja and havan hall', sub: 'Ground floor · up to 40 guests', max: 40, rate: { morning: 15000, evening: 15000, full: 25000 } },
  lawns: { name: 'Pool deck and lawns', sub: 'Mehendi, sangeet, cocktails', max: 150, rate: { morning: 40000, evening: 60000, full: 90000 } },
  estate: { name: 'Whole estate', sub: 'Every space, just for you', max: 300, rate: { morning: 250000, evening: 350000, full: 500000 } },
};
const SLOTS = { morning: ['Morning', '8 am – 2 pm'], evening: ['Evening', '5 pm – midnight'], full: ['Full day', '8 am – midnight'] };
const ADDONS = { // PLACEHOLDER
  decor: { name: 'Décor and flowers', price: 60000, per: 'event' },
  catering: { name: 'Catering, veg buffet', price: 950, per: 'plate' },
  rooms: { name: 'Residences for the family', price: 45000, per: 'day' },
  dj: { name: 'DJ, sound and lights', price: 25000, per: 'event' },
};
const GST = 0.18, ADVANCE = 0.25, HOLD_HOURS = 48, MONTHS_AHEAD = 12;

// ---- helpers ---------------------------------------------------------------
const $ = s => document.querySelector(s);
const inr = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.round(n));
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const longDate = d => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = new Date(); today.setHours(0, 0, 0, 0);
const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1);
const lastDay = addDays(new Date(today.getFullYear(), today.getMonth() + MONTHS_AHEAD + 1, 1), -1);

const S = { space: 'hall', slot: 'evening', days: 1, date: null, month: new Date(firstMonth), step: 1, bookings: [], loaded: false, details: null, ref: null, api: false, pay: false, hold: null, serverQuote: null };
const byDate = new Map();

// a booking blocks a request when the spaces overlap (the whole estate overlaps everything) and the slots overlap (full day overlaps both)
function slotState(dateIso, space, slot) {
  let st = null;
  for (const b of byDate.get(dateIso) || []) {
    const spaceHit = b.space === space || b.space === 'estate' || space === 'estate';
    const slotHit = b.slot === slot || b.slot === 'full' || slot === 'full';
    if (spaceHit && slotHit) { if (b.status === 'booked') return 'booked'; st = 'hold'; }
  }
  return st;
}
function dayState(d) {
  if (d < today || d > lastDay) return 'past';
  const k = iso(d), m = slotState(k, S.space, 'morning'), e = slotState(k, S.space, 'evening');
  if (!m && !e) return 'free';
  if (m && e) return m === 'booked' || e === 'booked' ? 'booked' : 'hold';
  return 'part';
}
function rangeFree(start, slot, days) {
  for (let i = 0; i < days; i++) { const d = addDays(start, i); if (d > lastDay || slotState(iso(d), S.space, slot)) return false; }
  return true;
}

// ---- step 1: space, slot, calendar ------------------------------------------
function renderSpaces() {
  $('#bkSpaces').innerHTML = Object.entries(SPACES).map(([k, s]) =>
    `<button type="button" role="radio" aria-checked="${k === S.space}" data-k="${k}"><b>${s.name}</b><span>${s.sub}</span><em>from ${inr(Math.min(...Object.values(s.rate)))}</em></button>`).join('');
}
function renderSlots() {
  const d = S.date;
  $('#bkSlots').innerHTML = Object.entries(SLOTS).map(([k, [n, t]]) => {
    const taken = d && !rangeFree(d, k, S.days);
    return `<button type="button" role="radio" aria-checked="${k === S.slot}" data-k="${k}" ${taken ? 'disabled' : ''}><b>${n}</b><span>${taken ? 'Taken on this date' : t}</span></button>`;
  }).join('');
}
const LABEL = { free: 'available', part: 'one slot left', hold: 'on hold', booked: 'booked', past: 'not bookable' };
function renderCal() {
  const m = S.month, y = m.getFullYear(), mo = m.getMonth();
  $('#bkMonth').textContent = m.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  $('#bkPrev').disabled = m <= firstMonth;
  $('#bkNext').disabled = new Date(y, mo + 1, 1) > lastDay;
  const lead = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate();
  let h = '';
  for (let i = 0; i < lead; i++) h += '<span class="pad"></span>';
  for (let i = 1; i <= n; i++) {
    const d = new Date(y, mo, i), st = dayState(d), sel = S.date && d >= S.date && d < addDays(S.date, S.days);
    const ok = st === 'free' || st === 'part' || st === 'hold';
    h += `<button type="button" class="d ${st}${sel ? ' sel' : ''}${+d === +today ? ' today' : ''}" data-d="${iso(d)}" ${ok ? '' : 'disabled'} aria-pressed="${!!sel}" aria-label="${longDate(d)}, ${LABEL[st]}">${i}</button>`;
  }
  $('#bkGrid').innerHTML = h;
}
function renderPick() {
  const el = $('#bkPick'), go = $('#bkGo1');
  if (!S.loaded) { el.innerHTML = 'Loading availability…'; go.disabled = true; return; }
  if (!S.date) { el.innerHTML = 'Pick a date on the calendar.'; go.disabled = true; return; }
  const free = rangeFree(S.date, S.slot, S.days), end = addDays(S.date, S.days - 1);
  const hold = !free ? false : [...Array(S.days)].some((_, i) => slotState(iso(addDays(S.date, i)), S.space, S.slot) === 'hold');
  el.innerHTML = `<b>${longDate(S.date)}${S.days > 1 ? ' – ' + longDate(end) : ''}</b> · ${SLOTS[S.slot][0]} · ${SPACES[S.space].name}<br>` +
    (free ? `<span class="ok">Available</span>` : `<span class="no">Not available for this slot. Try another slot or date.</span>`) + (hold ? ' <span class="no">· someone has this on hold</span>' : '');
  go.disabled = !free;
}
function renderStep1() { renderSpaces(); renderSlots(); renderCal(); renderPick(); }

// ---- step 3: quote ----------------------------------------------------------
function quote(det) {
  const sp = SPACES[S.space], lines = [[`${sp.name}, ${SLOTS[S.slot][0].toLowerCase()}${S.days > 1 ? ` × ${S.days} days` : ''}`, sp.rate[S.slot] * S.days]];
  for (const k of det.addons) {
    const a = ADDONS[k];
    if (a.per === 'plate') lines.push([`${a.name}, ${det.guests} plates${S.days > 1 ? ` × ${S.days} days` : ''}`, a.price * det.guests * S.days]);
    else if (a.per === 'day') lines.push([`${a.name}${S.days > 1 ? ` × ${S.days} days` : ''}`, a.price * S.days]);
    else lines.push([a.name, a.price]);
  }
  const sub = lines.reduce((s, l) => s + l[1], 0), tax = sub * GST, total = sub + tax;
  return { lines, sub, tax, total, advance: Math.round(total * ADVANCE) };
}
function makeRef() {
  const d = S.date, r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `VR-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${r}`;
}
function requestText(det, q) {
  const end = addDays(S.date, S.days - 1);
  return [`Booking request ${S.ref} · Vedara Resort`,
    `Space: ${SPACES[S.space].name}`,
    `Date: ${longDate(S.date)}${S.days > 1 ? ' to ' + longDate(end) : ''} (${SLOTS[S.slot][0]}, ${SLOTS[S.slot][1]})`,
    `Occasion: ${det.occasion}`, `Guests: ${det.guests}`,
    `Add-ons: ${det.addons.length ? det.addons.map(k => ADDONS[k].name).join(', ') : 'none'}`,
    `Name: ${det.name}`, `Phone: ${det.phone}`, det.email ? `Email: ${det.email}` : '', det.note ? `Notes: ${det.note}` : '',
    `Estimate: ${inr(q.total)} incl. GST · advance to block the date ${inr(q.advance)}`].filter(Boolean).join('\n');
}
function renderStep3() {
  const det = S.details, q = S.serverQuote || quote(det);
  $('#bkRef').textContent = S.ref;
  $('#bkSum').innerHTML = `<div><dt>Space</dt><dd>${SPACES[S.space].name}</dd></div><div><dt>Date</dt><dd>${longDate(S.date)}${S.days > 1 ? ' – ' + longDate(addDays(S.date, S.days - 1)) : ''}</dd></div>` +
    `<div><dt>Time</dt><dd>${SLOTS[S.slot][0]}, ${SLOTS[S.slot][1]}</dd></div><div><dt>Guests</dt><dd>${det.guests} · ${esc(det.occasion)}</dd></div><div><dt>Contact</dt><dd>${esc(det.name)} · ${esc(det.phone)}</dd></div>`;
  $('#bkQuote').innerHTML = q.lines.map(([n, v]) => `<tr><td>${esc(n)}</td><td>${inr(v)}</td></tr>`).join('') +
    `<tr class="sub"><td>Subtotal</td><td>${inr(q.sub)}</td></tr><tr><td>GST ${GST * 100}%</td><td>${inr(q.tax)}</td></tr>` +
    `<tr class="tot"><td>Estimated total</td><td>${inr(q.total)}</td></tr><tr class="adv"><td>Advance to block the date (${ADVANCE * 100}%)</td><td>${inr(q.advance)}</td></tr>`;
  const txt = requestText(det, q);
  $('#bkWa').href = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(txt)}`;
  $('#bkMail').href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Booking request ' + S.ref)}&body=${encodeURIComponent(txt)}`;
  $('#bkCall').href = `tel:${CONTACT.phone.replace(/\s/g, '')}`;
  $('#bkCall span').textContent = CONTACT.phone;
  $('#bkHeld').textContent = S.hold ? `Your date is held for you until ${new Date(S.hold).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}.` : '';
  const pay = $('#bkPay'), live = S.pay || (PAY.provider === 'razorpay' && PAY.key && PAY.createOrderUrl);
  pay.disabled = !live; pay.querySelector('b').textContent = `Pay ${inr(q.advance)} advance online`;
  $('#bkPayNote').textContent = live ? 'Secure checkout by Razorpay: UPI, cards, net banking and wallets. The date is confirmed as soon as the payment clears.'
    : 'Online payment is being set up. For now, send the request and our team will confirm the date and share a secure payment link.';
}

// ---- payment (inactive until PAY is configured) -------------------------------
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
async function payOnline() {
  const det = S.details, msg = $('#bkStatus');
  try {
    msg.textContent = 'Opening secure checkout…';
    if (!window.Razorpay) await loadScript('https://checkout.razorpay.com/v1/checkout.js');
    // The server re-checks availability, recomputes the amount from its own rate card, places a hold and creates the order.
    const order = await fetch(S.pay ? `${API}/api/orders` : PAY.createOrderUrl, { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ref: S.ref, space: S.space, slot: S.slot, date: iso(S.date), days: S.days, details: det }) }).then(r => { if (!r.ok) throw new Error('order'); return r.json(); });
    new window.Razorpay({
      key: order.keyId || PAY.key, order_id: order.id, amount: order.amount, currency: order.currency || 'INR',
      name: 'Vedara Resort', description: `Advance for ${S.ref}`, prefill: { name: det.name, email: det.email, contact: det.phone },
      notes: { ref: S.ref }, theme: { color: '#5c1426' },
      handler: async r => {
        const v = await fetch(S.pay ? `${API}/api/verify` : PAY.verifyUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ref: S.ref, ...r }) }).then(x => x.json()).catch(() => ({}));
        msg.textContent = v.ok ? `Payment received. ${S.ref} is confirmed, and a receipt is on its way.` : `Payment sent. We are confirming it and will message you about ${S.ref}.`;
        save('paid');
      },
      modal: { ondismiss: () => { msg.textContent = 'Checkout closed. Your date is not blocked until the advance is paid.'; } },
    }).open();
    msg.textContent = '';
  } catch { msg.textContent = 'Online payment could not start. Please send the request on WhatsApp or call us instead.'; }
}

// ---- requests saved on this device -----------------------------------------
function save(how) {
  const list = JSON.parse(localStorage.getItem('vedara:requests') || '[]').filter(r => r.ref !== S.ref);
  list.unshift({ ref: S.ref, space: S.space, slot: S.slot, date: iso(S.date), days: S.days, how, at: new Date().toISOString() });
  localStorage.setItem('vedara:requests', JSON.stringify(list.slice(0, 10)));
  renderSaved();
}
function renderSaved() {
  const list = JSON.parse(localStorage.getItem('vedara:requests') || '[]'), el = $('#bkSaved');
  el.hidden = !list.length;
  el.innerHTML = list.length ? `<h3>Your requests on this device</h3><ul>${list.map(r => `<li><b>${esc(r.ref)}</b> · ${esc(SPACES[r.space]?.name || r.space)} · ${longDate(new Date(r.date + 'T00:00'))} · ${r.how === 'paid' ? 'advance paid' : 'sent by ' + esc(r.how)}</li>`).join('')}</ul>` : '';
}

// ---- steps -------------------------------------------------------------------
function go(step, scroll = true) {
  S.step = step;
  document.querySelectorAll('.bk-pane').forEach((p, i) => { p.hidden = i + 1 !== step; });
  document.querySelectorAll('#bkSteps li').forEach((li, i) => { li.classList.toggle('on', i + 1 === step); li.classList.toggle('done', i + 1 < step); li.querySelector('button').disabled = i + 1 > step; });
  if (step === 3) renderStep3(); else if (step === 1) renderStep1();
  const top = $('#book').getBoundingClientRect().top;
  if (scroll && top < 0) $('#bkSteps').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

function wire() {
  $('#bkSpaces').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.space = b.dataset.k; if (S.date && dayState(S.date) === 'booked') S.date = null; renderStep1(); });
  $('#bkSlots').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; S.slot = b.dataset.k; renderStep1(); });
  $('#bkDays').addEventListener('change', e => { S.days = +e.target.value; renderStep1(); });
  $('#bkPrev').onclick = () => { S.month = new Date(S.month.getFullYear(), S.month.getMonth() - 1, 1); renderCal(); };
  $('#bkNext').onclick = () => { S.month = new Date(S.month.getFullYear(), S.month.getMonth() + 1, 1); renderCal(); };
  $('#bkGrid').addEventListener('click', e => {
    const b = e.target.closest('button.d'); if (!b) return;
    S.date = new Date(b.dataset.d + 'T00:00');
    if (!rangeFree(S.date, S.slot, S.days)) { const alt = ['evening', 'morning', 'full'].find(k => rangeFree(S.date, k, S.days)); if (alt) S.slot = alt; }
    renderStep1();
  });
  $('#bkGo1').onclick = () => go(2);
  $('#bkSteps').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) go(+b.dataset.s); });
  document.querySelectorAll('[data-back]').forEach(b => { b.onclick = () => go(+b.dataset.back); });
  $('#bkForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, err = $('#bkErr'), v = n => f.elements[n].value.trim();
    const guests = parseInt(v('guests'), 10), phone = v('phone').replace(/[^\d+]/g, ''), max = SPACES[S.space].max;
    let problem = '';
    if (!v('name')) problem = 'Please add your name.';
    else if (phone.replace(/\D/g, '').length < 10) problem = 'Please add a phone number we can call or WhatsApp.';
    else if (!(guests > 0)) problem = 'Please add roughly how many guests to expect.';
    else if (guests > max) problem = `${SPACES[S.space].name} takes up to ${max} guests. Choose the whole estate for more.`;
    err.textContent = problem;
    if (problem) return;
    S.details = { name: v('name'), phone: v('phone'), email: v('email'), guests, occasion: v('occasion'), note: v('note'),
      addons: [...f.querySelectorAll('input[name=addon]:checked')].map(i => i.value) };
    const key = [S.space, S.slot, iso(S.date), S.days, S.details.guests, S.details.addons.join(), S.details.phone].join('|');
    if (S.heldKey === key) { go(3); return; } // already holding this exact request on the server
    const replaces = S.heldKey ? S.ref : undefined;
    S.ref = makeRef(); S.hold = null; S.serverQuote = null; S.heldKey = null;
    const btn = f.querySelector('[type=submit]');
    if (S.api) {
      btn.disabled = true; btn.textContent = 'Holding your date…';
      try {
        const r = await fetch(`${API}/api/requests`, { method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ space: S.space, slot: S.slot, date: iso(S.date), days: S.days, details: S.details, replaces }) });
        const j = await r.json();
        if (r.status === 409) { err.textContent = j.error; await loadApi(); renderStep1(); btn.disabled = false; btn.textContent = 'See the estimate'; return; }
        if (r.ok) { S.ref = j.ref; S.hold = j.holdUntil; S.serverQuote = j.quote; S.heldKey = key; loadApi(); }
        else if (r.status === 400) { err.textContent = j.error; btn.disabled = false; btn.textContent = 'See the estimate'; return; }
      } catch { /* API unreachable: carry on with the local estimate and the WhatsApp/email hand-off */ }
      btn.disabled = false; btn.textContent = 'See the estimate';
    }
    go(3);
  });
  $('#bkWa').addEventListener('click', () => save('WhatsApp'));
  $('#bkMail').addEventListener('click', () => save('email'));
  $('#bkPay').addEventListener('click', payOnline);
  $('#bkAddons').innerHTML = Object.entries(ADDONS).map(([k, a]) => `<label class="chk"><input type="checkbox" name="addon" value="${k}"><span>${a.name}<em>${inr(a.price)} ${a.per === 'plate' ? 'a plate' : a.per === 'day' ? 'a day' : ''}</em></span></label>`).join('');
  $('#bkHold').textContent = HOLD_HOURS;
}

function setBookings(list) { S.bookings = list; byDate.clear(); for (const b of list) { if (!byDate.has(b.date)) byDate.set(b.date, []); byDate.get(b.date).push(b); } }
const timed = (url, ms, opt) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(url, { ...opt, signal: c.signal }).finally(() => clearTimeout(t)); };
// live calendar from the API; the free Render plan can take ~50 s to wake, so the static file shows first
async function loadApi() {
  if (!API) return false;
  try {
    const [a, c] = await Promise.all([timed(`${API}/api/availability`, 60000).then(r => r.json()), timed(`${API}/api/config`, 60000).then(r => r.json())]);
    setBookings(a.bookings || []); S.api = true; S.pay = !!c.payments; $('#bkLoadErr').hidden = true; $('#bkLive').hidden = false;
    if (S.step === 1) renderStep1(); else if (S.step === 3) renderStep3();
    return true;
  } catch { return false; }
}
async function load() {
  try {
    const j = await fetch('availability.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.json(); });
    if (!S.api) setBookings(j.bookings || []);
  } catch { if (!S.api) $('#bkLoadErr').hidden = false; }
  S.loaded = true; renderStep1();
}

wire(); renderStep1(); renderSaved(); go(1, false); load(); loadApi();
