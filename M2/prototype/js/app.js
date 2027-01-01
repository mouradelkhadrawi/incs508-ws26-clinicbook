/* ClinicBook prototype – user interface.
 * Elements carry data-req="Rxx" so each requirement can be located (Traceability panel, "Show requirement tags"). */

const STORE_KEY = 'clinicbook-demo-itr2';
let S, session = null;
let ui = { screen: 'login', bookType: 'gp', bookDay: null, bookClin: '', changeId: null, staffDay: null,
  flash: null, demoOpen: false, demoTab: 'trace', tags: false, load: null,
  desk: { q: '', pid: null, type: 'gp', day: null, clin: '', moveId: null, t0: null, last: null } };

/* ---------- persistence (light, per browser; wrapped because storage may be unavailable) ---------- */
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify({ S, session, ui: { tags: ui.tags } })); } catch (e) { /* in-memory only */ } }
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { const d = JSON.parse(raw); S = d.S; session = d.session; ui.tags = !!(d.ui && d.ui.tags); }
  } catch (e) { S = null; }
  if (!S) S = makeInitialState();
  for (const e of S.accessLog) Object.freeze(e);
}
function resetDemo() { S = makeInitialState(); session = null; ui = Object.assign(ui, { screen: 'login', changeId: null, flash: null, load: null, bookDay: null, staffDay: null }); save(); render(); }

/* ---------- helpers ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const me = () => session && S.users[session.userId];
const lang = () => { const u = me(); return u && u.role === 'patient' ? ((S.prefs[u.id] || {}).lang || 'en') : 'en'; };
const T = k => (STRINGS[lang()] || STRINGS.en)[k] || STRINGS.en[k] || k;
const ROLE_LABEL = { patient: 'Patient', reception: 'Reception', physician: 'Physician', nurse: 'Nurse', psychologist: 'Psychologist', dpo: 'Data protection officer' };
const typeName = (t, L) => (STRINGS[L || lang()] || STRINGS.en)['type_' + t];
const clinName = id => clinicianById(id).name;

function setFlash(kind, html) { ui.flash = { kind, html }; }

/* ---------- navigation ---------- */
const NAV = {
  patient: [['book', 'nav_book'], ['my', 'nav_my'], ['settings', 'nav_settings']],
  reception: [['daylist', 'Day list'], ['desk', 'Patient desk']],
  physician: [['mylist', 'My day list']],
  nurse: [['mylist', 'My day list']],
  psychologist: [['mylist', 'My day list']],
  dpo: [['log', 'Access log']]
};

function signIn(userId) {
  session = { userId };
  ui.changeId = null; ui.flash = null; ui.bookDay = null; ui.staffDay = dayStart(S.now);
  enterScreen(NAV[me().role][0][0]);
}
function signOut() { session = null; ui.screen = 'login'; ui.flash = null; ui.changeId = null; resetDesk(); }
function resetDesk() { ui.desk = { q: '', pid: null, type: 'gp', day: null, clin: '', moveId: null, t0: null, last: ui.desk ? ui.desk.last : null }; }

function enterScreen(screen) {
  ui.screen = screen; ui.flash = null;
  if (screen !== 'book') ui.changeId = null;
  logStaffViews();
}

/* R04 – every staff view of appointment records is logged (on navigation, not on every repaint) */
function logStaffViews() {
  const u = me(); if (!u) return;
  const day = ui.staffDay || dayStart(S.now), dayEnd = addDays(day, 1);
  const onDay = a => a.start >= day && a.start < dayEnd && a.status !== 'cancelled';
  if (u.role === 'reception' && ui.screen === 'daylist') {
    S.appts.filter(onDay).forEach(a => logAccess(S, u, a.id, a.type === 'counsel' ? 'view day list (restricted: time only)' : 'view day list'));
  }
  if (u.clinicianId && ui.screen === 'mylist') {
    S.appts.filter(a => onDay(a) && a.clinId === u.clinicianId).forEach(a => logAccess(S, u, a.id, 'view own day list'));
  }
}

/* ---------- simulated clock ---------- */
function advance(ms) {
  const target = S.now + ms;
  S.now = target;
  const n = runReminders(S);                                   // R11 – reminder job runs with the clock
  if (ui.staffDay && ui.staffDay < dayStart(S.now)) ui.staffDay = dayStart(S.now);
  ui.bookDay = null;
  setFlashDemo(`Clock moved to ${fmtDateTime(S.now, 'en')}.` + (n ? ` ${n} reminder(s) sent – see Outbox.` : ''));
}
function setFlashDemo(msg) { ui.demoMsg = msg; }

/* ================= RENDERING ================= */
function render() {
  document.body.classList.toggle('tags-on', ui.tags);
  const app = $('#app');
  if (!session) app.innerHTML = ui.screen === 'idp' ? viewIdp() : viewLogin();
  else app.innerHTML = viewShell();
  $('#demo').innerHTML = viewDemo();
  save();
}

function viewLogin() {
  return `<div class="login" data-req="R01">
    <div class="login-card">
      <div class="logo">ClinicBook</div>
      <p class="sub">Online appointments at the University Health Center</p>
      <button class="btn primary big" data-act="toIdp">Sign in with your university account</button>
      <p class="muted small">ClinicBook has no passwords of its own. You sign in on the university's sign-in page (R01).</p>
      <p class="muted small">Anmeldung mit Ihrem Uni-Konto · English / Deutsch</p>
    </div>
    ${footer(true)}
  </div>`;
}

function viewIdp() {
  const groups = [['Patients', ACCOUNTS.filter(a => a.role === 'patient')], ['UHC staff', ACCOUNTS.filter(a => a.role !== 'patient')]];
  return `<div class="idp" data-req="R01">
    <div class="idp-card">
      <div class="idp-head">University Identity Service <span class="tag-sim">simulated</span></div>
      <p class="small">In the real system you enter your university username and password <b>here, on the university's page</b>.
      ClinicBook only receives your name, university ID, email and whether you are a student or an employee (SRS 3.3).</p>
      <p class="small muted">For the demo, choose an account:</p>
      ${groups.map(([g, list]) => `<h4>${g}</h4><div class="acc-list">${list.map(a => `
        <button class="acc" data-act="signIn" data-id="${a.id}"><b>${h(a.name)}</b>
        <span>${h(a.uniId)} · ${a.role === 'patient' ? a.affiliation : ROLE_LABEL[a.role]}</span><em>${h(a.note)}</em></button>`).join('')}</div>`).join('')}
      <button class="btn link" data-act="toLogin">← Back to ClinicBook</button>
    </div></div>`;
}

function viewShell() {
  const u = me(), isP = u.role === 'patient', L = lang();
  const nav = NAV[u.role].map(([k, label]) => `<button class="tab ${ui.screen === k ? 'on' : ''}" data-act="nav" data-s="${k}">${h(isP ? T(label) : label)}</button>`).join('');
  return `<header class="top">
      <div class="brand">ClinicBook <span>University Health Center</span></div>
      <div class="right">
        ${isP ? `<div class="lang" data-req="R08">${['en', 'de'].map(l => `<button class="${L === l ? 'on' : ''}" data-act="lang" data-l="${l}">${l.toUpperCase()}</button>`).join('')}</div>` : ''}
        <div class="who"><b>${h(u.name)}</b><span>${isP ? h(u.affiliation) : ROLE_LABEL[u.role]} · ${h(u.uniId)}</span></div>
        <button class="btn ghost" data-act="signOut">${isP ? T('signout') : 'Sign out'}</button>
      </div>
    </header>
    <nav class="tabs">${nav}</nav>
    <main>
      ${ui.flash ? `<div class="flash ${ui.flash.kind}">${ui.flash.html}</div>` : ''}
      ${screenBody(u)}
    </main>
    ${footer(isP)}
    <div id="modal"></div>`;
}

function footer(patient) {
  const t = k => patient ? T(k) : STRINGS.en[k];
  return `<footer>
    ${patient ? `<div class="emergency">⚠ ${h(t('emergency'))}</div>` : ''}
    <div class="foot" data-req="R02">🇪🇺 ${h(t('hosted'))} · <a href="#" data-act="privacy">${h(t('privacy'))}</a></div>
  </footer>`;
}

function screenBody(u) {
  switch (ui.screen) {
    case 'book': return viewBook(u);
    case 'my': return viewMy(u);
    case 'settings': return viewSettings(u);
    case 'daylist': return viewDayList(u);
    case 'desk': return viewDesk(u);
    case 'mylist': return viewMyList(u);
    case 'log': return viewLog(u);
  }
  return '';
}

/* ---------- Patient: Book (R05, R06, R13) ---------- */
function viewBook(u) {
  const L = lang(), block = blockInfo(S, u.id);
  const changing = ui.changeId && S.appts.find(a => a.id === ui.changeId);
  if (changing) ui.bookType = changing.type;
  const types = eligibleTypes(u);
  if (!types.includes(ui.bookType)) ui.bookType = types[0];
  const days = windowDays(S);
  if (!ui.bookDay || !days.includes(ui.bookDay)) ui.bookDay = days.find(d => isOpenDay(d) && freeSlots(S, u, ui.bookType, d).length) || days[0];
  const clins = cliniciansForType(ui.bookType);
  if (ui.bookClin && !clins.find(c => c.id === ui.bookClin)) ui.bookClin = '';
  const slots = freeSlots(S, u, ui.bookType, ui.bookDay, ui.bookClin, changing && changing.id);

  let html = '';
  if (block && !changing) {
    html += `<div class="banner danger" data-req="R13"><h3>${T('blocked_title')}</h3>
      <p>${T('blocked_body').replace('{n}', block.strikes).replace('{date}', fmtDate(block.until, L)).replace('{phone}', `<b>${UHC.phone}</b>`)}</p></div>`;
  }
  if (changing) {
    html += `<div class="banner info">${T('changing')} <b>${changing.id}</b>: ${typeName(changing.type)} · ${fmtDateTime(changing.start, L)}
      <button class="btn ghost small" data-act="stopChange">${T('stop_change')}</button></div>`;
  }
  const disabled = block && !changing;
  html += `<section class="card ${disabled ? 'disabled' : ''}" data-req="R05">
    <h3>${T('step_type')}</h3>
    <div class="types">${Object.keys(TYPES).map(t => {
      const ok = types.includes(t);
      return `<button class="type ${ui.bookType === t ? 'on' : ''}" ${!ok || changing ? 'disabled' : ''} data-act="type" data-t="${t}">
        <b>${typeName(t)}</b><span>${T('type_' + t + '_d')}</span></button>`;
    }).join('')}</div>
    ${u.affiliation === 'employee' ? `<p class="note">${T('counsel_employee')}</p>` : ''}
    <h3>${T('step_day')}</h3>
    <div class="days">${days.map(d => {
      const open = isOpenDay(d);
      return `<button class="day ${d === ui.bookDay ? 'on' : ''}" ${open ? '' : 'disabled'} data-act="day" data-d="${d}">
        ${fmtDate(d, L).replace(',', '')}${open ? '' : `<small>${T('closed')}</small>`}</button>`;
    }).join('')}</div>
    <div class="row"><label>${T('clinician')}
      <select data-change="clin"><option value="">${T('any')}</option>${clins.filter(c => onDuty(c, ui.bookDay)).map(c => `<option value="${c.id}" ${ui.bookClin === c.id ? 'selected' : ''}>${h(c.name)}</option>`).join('')}</select></label></div>
    <h3>${T('step_slot')} – ${fmtDate(ui.bookDay, L)}</h3>
    <div data-req="R06">${slots.length ? groupSlots(slots, disabled) : `<p class="muted">${T('no_slots')}</p>`}</div>
  </section>`;
  return html;
}
function groupSlots(slots, disabled, act) {
  const by = {};
  slots.forEach(s => (by[s.clinId] = by[s.clinId] || []).push(s));
  return Object.keys(by).map(cid => `<div class="slotgroup"><div class="cl">${h(clinName(cid))}</div><div class="slots">
    ${by[cid].map(s => `<button class="slot" ${disabled ? 'disabled' : ''} data-act="${act || 'pickSlot'}" data-c="${s.clinId}" data-s="${s.start}">${fmtTime(s.start)}</button>`).join('')}
  </div></div>`).join('');
}

function modalConfirmBook(clinId, start) {
  const L = lang(), changing = ui.changeId && S.appts.find(a => a.id === ui.changeId);
  openModal(`<h3>${T('confirm_title')}</h3>
    <p class="big-line"><b>${typeName(ui.bookType)}</b><br>${fmtDateTime(+start, L)} · ${h(clinName(clinId))}</p>
    ${changing ? '' : `<label>${T('reason')}<textarea id="reason" maxlength="200" rows="3" data-input="reason"></textarea></label>
    <p class="small muted"><span id="left">200</span> ${T('chars_left')} · ${T('reason_hint')}</p>`}
    <div class="actions"><button class="btn ghost" data-act="closeModal">${T('back')}</button>
    <button class="btn primary" data-act="${changing ? 'confirmMove' : 'confirmBook'}" data-c="${clinId}" data-s="${start}">${changing ? T('change') : T('book')}</button></div>`);
}

/* ---------- Patient: My appointments (R09, R10) ---------- */
function viewMy(u) {
  const L = lang();
  const mine = S.appts.filter(a => a.patientId === u.id);
  const up = mine.filter(a => a.status === 'booked' && a.start > S.now).sort((a, b) => a.start - b.start);
  const past = mine.filter(a => !up.includes(a)).sort((a, b) => b.start - a.start);
  const card = (a, actions) => `<div class="appt">
      <div class="when">${fmtDate(a.start, L)}<b>${fmtTime(a.start)}</b></div>
      <div class="what"><b>${typeName(a.type)}</b> · ${h(clinName(a.clinId))}<br>
        <span class="muted small">${a.id}${a.reason ? ' · “' + h(a.reason) + '”' : ''}</span></div>
      <div class="st"><span class="chip ${a.status}">${T('st_' + a.status)}${a.late ? ' (' + T('late') + ')' : ''}</span></div>
      ${actions ? `<div class="acts">${actions}</div>` : ''}</div>`;
  return `<section class="card"><h3>${T('upcoming')}</h3>
    ${up.length ? up.map(a => {
      const ch = canChange(S, a);
      return card(a, `<button class="btn" data-req="R09" ${ch ? '' : 'disabled'} title="${ch ? '' : h(T('change_disabled'))}" data-act="startChange" data-id="${a.id}">${T('change')}</button>
        <button class="btn danger-ghost" data-req="R10" data-act="askCancel" data-id="${a.id}">${T('cancel')}</button>
        ${ch ? '' : `<div class="small muted w100">${T('change_disabled')}</div>`}`);
    }).join('') : `<p class="muted">${T('none')}</p>`}</section>
    <section class="card"><h3>${T('past')}</h3>${past.length ? past.map(a => card(a)).join('') : `<p class="muted">${T('none')}</p>`}</section>`;
}

/* ---------- Patient: Settings (R08 language, R11 channel) ---------- */
function viewSettings(u) {
  const p = S.prefs[u.id] || (S.prefs[u.id] = { lang: 'en', channel: 'email', mobile: '' });
  const st = activeStrikes(S, u.id).length;
  return `<section class="card narrow">
    <label data-req="R08">${T('settings_lang')}<select id="pLang"><option value="en" ${p.lang === 'en' ? 'selected' : ''}>English</option><option value="de" ${p.lang === 'de' ? 'selected' : ''}>Deutsch</option></select></label>
    <fieldset data-req="R11"><legend>${T('settings_channel')}</legend>
      <label class="radio"><input type="radio" name="ch" value="email" ${p.channel !== 'sms' ? 'checked' : ''}> ${T('email')} (${h(u.email)})</label>
      <label class="radio"><input type="radio" name="ch" value="sms" ${p.channel === 'sms' ? 'checked' : ''}> ${T('sms')}</label>
      <label>${T('mobile')}<input id="pMobile" value="${h(p.mobile)}" placeholder="+49 …"></label>
    </fieldset>
    <button class="btn primary" data-act="saveSettings">${T('save')}</button>
    <p class="small muted" style="margin-top:16px">${T('strikes')}: <b>${st}</b> / ${BR04.strikeLimit}</p>
  </section>`;
}

/* ---------- Staff day navigation ---------- */
function dayNav() {
  const days = windowDays(S);
  return `<div class="daynav"><button class="btn ghost" data-act="sday" data-d="-1">◀</button>
    <select data-change="sday">${days.map(d => `<option value="${d}" ${d === ui.staffDay ? 'selected' : ''}>${fmtDate(d, 'en')}${isOpenDay(d) ? '' : ' (closed)'}${d === dayStart(S.now) ? ' – today' : ''}</option>`).join('')}</select>
    <button class="btn ghost" data-act="sday" data-d="1">▶</button>
    <span class="muted small">Now: ${fmtDateTime(S.now, 'en')}</span></div>`;
}
function statusChip(a) { return `<span class="chip ${a.status}">${STRINGS.en['st_' + a.status]}</span>`; }

/* ---------- Attendance buttons (R12) ---------- */
function markButtons(u, a) {
  if (a.status !== 'booked' || a.start > S.now || BR04.markers[a.type] !== u.role) return '';
  const canA = canMark(S, u, a, 'attended'), canN = canMark(S, u, a, 'noshow');
  return `<span class="marks" data-req="R12">
    <button class="btn tiny ok" ${canA ? '' : 'disabled'} data-act="mark" data-id="${a.id}" data-st="attended">Attended</button>
    <button class="btn tiny bad" ${canN ? '' : 'disabled'} title="${canN ? '' : 'Possible from 15 min after start (BR-04)'}" data-act="mark" data-id="${a.id}" data-st="noshow">No-show</button></span>`;
}
const channelIcon = a => a.channel === 'reception' ? ' <span class="small muted" title="Booked by reception (phone / walk-in)">📞</span>' : '';

/* ---------- Reception: Day list (R20, R03, R12) ---------- */
function viewDayList(u) {
  const day = ui.staffDay, dayEnd = addDays(day, 1);
  const clins = CLINICIANS.filter(c => onDuty(c, day));
  const cols = clins.map(c => {
    const type = Object.keys(TYPES).find(t => TYPES[t].provider === c.role);
    const appts = S.appts.filter(a => a.clinId === c.id && a.start >= day && a.start < dayEnd && a.status !== 'cancelled').sort((a, b) => a.start - b.start);
    const free = generateSlots(c.id, type, day).filter(s => isFree(S, c.id, s.start, s.end)).length;
    const restricted = type === 'counsel';
    const rows = appts.map(a => {
      if (restricted) return `<div class="srow restricted" data-req="R03"><b>${fmtTime(a.start)}</b><span>🔒 Booked</span><span class="small muted">details restricted (BR-05)</span></div>`;
      const p = S.users[a.patientId], st = activeStrikes(S, a.patientId).length;
      return `<div class="srow"><b>${fmtTime(a.start)}</b>
        <span>${h(p.name)} <span class="muted small">${h(p.uniId)}</span>${st ? ` <span class="strike" title="strikes in last 90 days">${st}✕</span>` : ''}${channelIcon(a)}</span>
        <span class="small">${typeName(a.type, 'en')}</span> ${statusChip(a)} ${markButtons(u, a)}</div>`;
    }).join('');
    return `<div class="col ${restricted ? 'col-restricted' : ''}" ${restricted ? 'data-req="R03"' : ''}><div class="colhead"><b>${h(c.name)}</b><span>${appts.length} booked · ${free} free slots</span>
      ${restricted ? '<span class="small">Attendance recorded by the psychologist (BR-04)</span>' : ''}</div>${rows || '<p class="muted small">No appointments.</p>'}</div>`;
  }).join('');
  return `<section class="card wide" data-req="R20"><h3>Day list – all clinicians</h3>${dayNav()}
    ${clins.length ? `<div class="cols">${cols}</div>` : '<p class="muted">UHC closed on this day (BR-06).</p>'}
    <p class="small muted">📞 = booked by reception for a phone or walk-in patient (R17). Every view and change is written to the access log (R04).</p></section>`;
}

/* ---------- Clinicians: My day list (R21, R03, R12) ---------- */
function viewMyList(u) {
  const cid = u.clinicianId, day = ui.staffDay, dayEnd = addDays(day, 1), clin = clinicianById(cid);
  const appts = S.appts.filter(a => a.clinId === cid && a.start >= day && a.start < dayEnd && a.status !== 'cancelled').sort((a, b) => a.start - b.start);
  const marker = Object.keys(TYPES).find(t => TYPES[t].provider === clin.role);
  return `<section class="card wide" data-req="R21"><h3>My day list – ${h(clin.name)}</h3>${dayNav()}
    ${onDuty(clin, day) ? '' : '<p class="muted">Not on duty this day (BR-06).</p>'}
    ${appts.length ? appts.map(a => {
      const p = S.users[a.patientId];
      return `<div class="srow wide"><b>${fmtTime(a.start)}</b><span>${h(p.name)} <span class="muted small">${h(p.uniId)}</span>${channelIcon(a)}</span>
        <span class="small">${typeName(a.type, 'en')}</span>
        <span class="small" data-req="R03">${a.reason ? '“' + h(a.reason) + '”' : '<span class="muted">no reason given</span>'}</span>${statusChip(a)} ${markButtons(u, a)}</div>`;
    }).join('') : (onDuty(clin, day) ? '<p class="muted">No appointments on this day.</p>' : '')}
    <p class="small muted">${BR04.markers[marker] === u.role ? 'You record attendance for your sessions (BR-04).' : 'Attendance for your appointments is recorded by reception (BR-04).'}
    Medical records stay in MediDesk; ClinicBook is not connected to MediDesk in release 1.0.</p></section>`;
}

/* ---------- Reception: Patient desk (R16–R19, R22) ---------- */
function viewDesk(u) {
  const d = ui.desk, times = S.deskTimes || [];
  const within = times.filter(t => t <= R22_TARGET_S).length;
  const results = d.q && !d.pid ? searchPatients(S, d.q) : [];
  let html = `<section class="card wide" data-req="R16"><h3>Patient desk – phone and walk-in patients</h3>
    <div class="row"><input id="deskQ" placeholder="Name or university ID, e.g. Bauer or s-198244" value="${h(d.q)}">
      <button class="btn primary" data-act="deskSearch">Search</button>${d.pid ? '<button class="btn ghost" data-act="deskClear">New patient</button>' : ''}</div>
    <div class="timer small" data-req="R22">⏱ Phone-booking timer (R22, target ≤ ${R22_TARGET_S} s): ${d.t0 ? '<b>running</b> since the search' : 'starts when you search'}
      · last booking: <b>${d.last != null ? Math.round(d.last) + ' s' : '–'}</b>
      · ${times.length ? `${within} of ${times.length} bookings within ${R22_TARGET_S} s (${Math.round(100 * within / times.length)} %, target 90 %)` : 'no bookings timed yet'}</div>
    ${d.q && !d.pid ? (results.length ? `<div class="results">${results.map(p => `<button class="acc" data-act="deskSelect" data-id="${p.id}"><b>${h(p.name)}</b><span>${h(p.uniId)} · ${p.affiliation}</span></button>`).join('')}</div>`
      : `<p class="muted">${d.q.trim().length < 2 ? 'Type at least 2 characters.' : 'No patient found.'}</p>`) : ''}
  </section>`;
  if (d.pid) html += deskPatient(u, S.users[d.pid]);
  return html;
}
function deskPatient(u, p) {
  const d = ui.desk, st = activeStrikes(S, p.id).length, block = blockInfo(S, p.id), up = upcoming(S, p.id);
  const moving = d.moveId && S.appts.find(a => a.id === d.moveId);
  const types = eligibleTypes(p, u);
  if (moving) d.type = moving.type;
  if (!types.includes(d.type)) d.type = types[0];
  const days = windowDays(S);
  if (!d.day || !days.includes(d.day)) d.day = days.find(x => isOpenDay(x) && freeSlots(S, p, d.type, x, '', moving && moving.id, u).length) || days[0];
  const clins = cliniciansForType(d.type).filter(c => onDuty(c, d.day));
  if (d.clin && !clins.find(c => c.id === d.clin)) d.clin = '';
  const slots = freeSlots(S, p, d.type, d.day, d.clin, moving && moving.id, u);
  return `<section class="card wide">
    <h3>${h(p.name)} <span class="muted small">${h(p.uniId)} · ${h(p.affiliation)}</span></h3>
    <div class="small" data-req="R16">Strikes in the last 90 days: <b>${st}</b> / ${BR04.strikeLimit}${block ? ` · <span class="strike">online booking paused until ${fmtDate(block.until, 'en')}</span> – reception can still book (BR-07)` : ''}</div>
    <h4>Upcoming appointments</h4>
    ${up.length ? up.map(a => {
      if (a.type === 'counsel') return `<div class="srow wide"><b>${fmtDateTime(a.start, 'en')}</b><span>🔒 Booked – details restricted (BR-05)</span></div>`;
      const ch = canChange(S, a), late = isLateCancel(S, a);
      return `<div class="srow wide"><b>${fmtDateTime(a.start, 'en')}</b><span>${typeName(a.type, 'en')} · ${h(clinName(a.clinId))} <span class="muted small">${a.id}</span></span>
        <button class="btn tiny" data-req="R18" ${ch ? '' : 'disabled'} title="${ch ? '' : 'Less than 24 h before start – cannot be moved (BR-03)'}" data-act="deskStartMove" data-id="${a.id}">Move</button>
        <button class="btn tiny bad" data-req="R19" data-act="deskAskCancel" data-id="${a.id}">Cancel${late ? ' (late)' : ''}</button></div>`;
    }).join('') : '<p class="muted small">No upcoming appointments.</p>'}
    <div data-req="R17">
    <h4>${moving ? `Move ${moving.id} to another ${typeName(moving.type, 'en')} slot` : 'Book for this patient'}</h4>
    ${moving ? `<div class="banner info small">Pick the new time. <button class="btn ghost small" data-act="deskStopMove">Stop moving</button></div>` : ''}
    <div class="types">${Object.keys(TYPES).map(t => `<button class="type ${d.type === t ? 'on' : ''}" ${types.includes(t) && !moving ? '' : 'disabled'} data-act="deskType" data-t="${t}">
      <b>${typeName(t, 'en')}</b><span>${BR07.types.includes(t) ? STRINGS.en['type_' + t + '_d'] : 'Not bookable by reception – the student books online (BR-07)'}</span></button>`).join('')}</div>
    <div class="days">${days.map(x => { const open = isOpenDay(x);
      return `<button class="day ${x === d.day ? 'on' : ''}" ${open ? '' : 'disabled'} data-act="deskDay" data-d="${x}">${fmtDate(x, 'en').replace(',', '')}${open ? '' : '<small>closed</small>'}</button>`; }).join('')}</div>
    <div class="row"><label>Clinician <select data-change="deskClin"><option value="">Any clinician</option>${clins.map(c => `<option value="${c.id}" ${d.clin === c.id ? 'selected' : ''}>${h(c.name)}</option>`).join('')}</select></label></div>
    ${slots.length ? groupSlots(slots, false, 'deskPick') : '<p class="muted">No free slots on this day.</p>'}
    <p class="small muted">Reception bookings: no 2-hour minimum, BR-02 limits apply, online-booking blocks do not apply, no reason for visit is recorded (BR-07).</p>
    </div></section>`;
}

/* ---------- DPO: Access log (R04) ---------- */
function viewLog(u) {
  const q = (ui.logFilter || '').trim().toUpperCase();
  const rows = S.accessLog.filter(e => !q || e.apptId.toUpperCase().includes(q) || e.user.toUpperCase().includes(q)).slice().reverse();
  return `<section class="card wide" data-req="R04"><h3>Access log</h3>
    <p class="small muted">Append-only · entries cannot be edited or deleted · kept 12 months · visible only to the DPO role.</p>
    <div class="row"><input id="logQ" placeholder="Filter by appointment ID or user" value="${h(ui.logFilter || '')}"><button class="btn" data-act="logFilter">Filter</button></div>
    <table class="log"><thead><tr><th>Time</th><th>User</th><th>Role</th><th>Appointment</th><th>Action</th></tr></thead>
    <tbody>${rows.slice(0, 300).map(e => `<tr><td>${fmtDateTime(e.at, 'en')}</td><td>${h(e.user)}</td><td>${ROLE_LABEL[e.role] || e.role}</td><td>${h(e.apptId)}</td><td>${h(e.action)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">No entries yet. Sign in as reception and open the day schedule.</td></tr>'}</tbody></table>
    <p class="small muted">${rows.length} entries.</p></section>`;
}

/* ---------- Modal ---------- */
function openModal(html) { $('#modal').innerHTML = `<div class="backdrop" data-act="closeModal"></div><div class="modal">${html}</div>`; }
function closeModal() { const m = $('#modal'); if (m) m.innerHTML = ''; }

function privacyModal() {
  const de = lang() === 'de';
  openModal(`<div data-req="R02"><h3>${de ? 'Datenschutz' : 'Privacy'}</h3>
    <ul class="small">
      <li>${de ? 'ClinicBook verarbeitet Gesundheitsdaten nach Art. 9 DSGVO und dem BDSG.' : 'ClinicBook processes health-related data under GDPR Art. 9 and the German BDSG.'}</li>
      <li>${de ? 'Alle Daten werden ausschließlich in der EU gespeichert und verarbeitet (Rechenzentrum Frankfurt).' : 'All data is stored and processed only in the EU (data centre in Frankfurt).'}</li>
      <li>${de ? 'Wir speichern nur, was für Termine nötig ist; der Besuchsgrund ist freiwillig.' : 'We store only what appointments need; the reason for visit is optional.'}</li>
      <li>${de ? 'Wer welche Daten sieht, regelt BR-05; jeder Zugriff des Personals wird protokolliert.' : 'Who sees which data is defined in BR-05; every staff access is logged.'}</li>
      <li>${de ? 'Kontakt Datenschutzbeauftragter: Tobias Brandt' : 'Data protection officer: Tobias Brandt'}</li>
    </ul><div class="actions"><button class="btn primary" data-act="closeModal">${de ? 'Schließen' : 'Close'}</button></div></div>`);
}

/* ================= DEMO TOOLS (not part of ClinicBook) ================= */
const TRACE = [
  ['R01', 'F1', 'C', 'Sign-in only through university SSO; no own passwords', { out: true }, 'Sign out: only the university sign-in is offered.'],
  ['R02', 'F1', 'C', 'GDPR, data stored only in the EU', { user: 'lena', s: 'book' }, 'Footer and the Privacy dialog.'],
  ['R03', 'F1', 'FR', 'Each user class sees only the data BR-05 allows', { user: 'novak', s: 'daylist' }, 'Counseling shows only “Booked”. Compare with Eva Lindgren › My day list.'],
  ['R04', 'F1', 'NFR', 'Staff views and changes logged; DPO only', { user: 'brandt', s: 'log' }, 'Use the reception day list or patient desk first, then sign in as Tobias Brandt.'],
  ['R05', 'F2', 'FR', 'View free slots by type, day, clinician (BR-01, BR-02)', { user: 'lena', s: 'book' }, 'Sign in as Anna Weiß (employee): counseling is not offered.'],
  ['R06', 'F2', 'FR', 'Book a slot; reject if BR-02 is broken', { user: 'lena', s: 'book' }, 'Lena already has 2 upcoming appointments → booking is rejected. Cancel one, then book.'],
  ['R07', 'F2', 'NFR', '300 concurrent patients, p95 ≤ 2 s', { tab: 'load' }, 'Run the simulated peak load test.'],
  ['R08', 'F2', 'NFR', 'Patient screens in English and German', { user: 'lena', s: 'book' }, 'Switch EN/DE in the header.'],
  ['R09', 'F3', 'FR', 'Move an appointment (BR-03)', { user: 'lena', s: 'my' }, 'Change the appointment in 3 days. The one tomorrow cannot be changed (< 24 h).'],
  ['R10', 'F3', 'FR', '[modified] Cancel; late (BR-03) = strike (BR-04)', { user: 'lena', s: 'my' }, 'Cancel tomorrow\'s nurse appointment → late warning and strike.'],
  ['R11', 'F4', 'FR', '[modified] Reminder 24 h before on the reminder channel; content per BR-05', { tab: 'clock' }, 'Run the reminder job, then +1 h for Omar\'s SMS. Read it in Outbox.'],
  ['R12', 'F4', 'FR', '[modified] System lets the BR-04 role mark a started appointment', { user: 'novak', s: 'daylist' }, 'Mark Max Bauer (08:15, Dr. Haddad) as No-show. Future appointments have no buttons.'],
  ['R13', 'F4', 'FR', 'No-show limit blocks online booking for 14 days', { user: 'max', s: 'book' }, 'After R12, Max has 2 strikes → blocked. Clock +14 days lifts the block.'],
  ['R14', 'F5', 'FR', '[deleted] Reception schedule (F5 removed)', null, 'Removed with F5. The reception day list is now R20 (F6).'],
  ['R15', 'F5', 'FR', '[deleted] MediDesk synchronization (F5 removed)', null, 'Removed with F5. The MediDesk view is no longer in the prototype.'],
  ['R16', 'F6', 'FR', '[new] Reception finds a patient by name or ID', { user: 'novak', s: 'desk' }, 'Search “Bauer” or “s-198244”.'],
  ['R17', 'F6', 'FR', '[new] Reception books for a phone / walk-in patient (BR-07)', { user: 'novak', s: 'desk', pid: 'max' }, 'Max is blocked online but reception can still book. Counseling cannot be selected.'],
  ['R18', 'F6', 'FR', '[new] Reception moves an appointment (BR-03)', { user: 'novak', s: 'desk', pid: 'lena' }, 'Move Lena\'s appointment in 3 days. Tomorrow\'s cannot be moved.'],
  ['R19', 'F6', 'FR', '[new] Reception cancels; late = strike', { user: 'novak', s: 'desk', pid: 'lena' }, 'Cancel Lena\'s nurse visit tomorrow → late warning.'],
  ['R20', 'F6', 'FR', '[new] Reception day list of all appointments', { user: 'novak', s: 'daylist' }, 'Use ◀ ▶ to change the day. 📞 marks reception bookings.'],
  ['R21', 'F6', 'FR', '[new] Each clinician sees only their own day list', { user: 'haddad', s: 'mylist' }, 'Dr. Haddad sees only his patients, with reasons. Try Petra Klein and Eva Lindgren too.'],
  ['R22', 'F6', 'NFR', '[new] Phone booking ≤ 60 s in 90 % of cases', { user: 'novak', s: 'desk' }, 'Search a patient and book: the timer shows the time and the share within 60 s.']
];

function viewDemo() {
  if (!ui.demoOpen) return `<button class="demo-toggle" data-act="demo">🛠 Demo tools & traceability</button>`;
  const tabs = [['trace', 'Traceability R01–R22'], ['clock', 'Clock & jobs'], ['outbox', `Outbox (${S.outbox.length})`], ['load', 'Load test (R07)']];
  let body = '';
  if (ui.demoTab === 'trace') {
    body = `<label class="radio"><input type="checkbox" data-change="tags" ${ui.tags ? 'checked' : ''}> Show requirement tags on screen</label>
      <p class="small muted">Iteration 2: F5 removed (R14, R15 deleted), F6 added (R16–R22), R10–R12 modified.</p>
      <table class="trace"><tbody>${TRACE.map(r => `<tr class="${r[4] ? '' : 'deleted'}"><td><b>${r[0]}</b><br><span class="small muted">${r[1]} · ${r[2]}</span></td>
        <td>${h(r[3])}<div class="small muted">${h(r[5])}</div></td><td>${r[4] ? `<button class="btn tiny" data-act="trace" data-r="${r[0]}">Show</button>` : ''}</td></tr>`).join('')}</tbody></table>`;
  } else if (ui.demoTab === 'clock') {
    body = `<p>Simulated now: <b>${fmtDateTime(S.now, 'en')}</b></p>
      <div class="row wrap"><button class="btn" data-act="adv" data-ms="${5 * MIN}">+5 min</button><button class="btn" data-act="adv" data-ms="${HOUR}">+1 hour</button>
      <button class="btn" data-act="adv" data-ms="${DAY}">+1 day</button><button class="btn" data-act="adv" data-ms="${14 * DAY}">+14 days</button></div>
      <div class="row wrap"><button class="btn primary" data-req="R11" data-act="reminders">Run reminder job (R11)</button></div>
      <p class="small muted">The reminder job also runs automatically when the clock moves.</p>
      ${ui.demoMsg ? `<div class="flash ok small">${h(ui.demoMsg)}</div>` : ''}
      <hr><button class="btn danger-ghost" data-act="reset">Reset all demo data</button>`;
  } else if (ui.demoTab === 'outbox') {
    body = S.outbox.length ? S.outbox.slice().reverse().map(m => `<div class="msg" data-req="R11"><div class="small"><b>${m.channel}</b> to ${h(m.to)} · ${m.lang.toUpperCase()} · ${fmtDateTime(m.at, 'en')} · ${m.apptId}</div>
      ${m.subject ? `<div><b>${h(m.subject)}</b></div>` : ''}<pre>${h(m.body)}</pre></div>`).join('')
      : '<p class="muted">No messages yet. Go to <i>Clock & jobs</i> and run the reminder job.</p>';
  } else {
    const r = ui.load;
    body = `<p class="small">Simulates <b>300 patients at the same time</b> searching and booking against the prototype's booking engine (on a copy of the data). Each patient searches, waits a moment, and books one of the first free slots, so many compete for the same slot.</p>
      <button class="btn primary" data-req="R07" data-act="load">${r && r.running ? 'Running…' : 'Run peak load test'}</button>
      ${r && !r.running ? `<table class="kv">
        <tr><td>Concurrent virtual patients</td><td>${r.n}</td></tr><tr><td>Operations (searches + bookings)</td><td>${r.ops}</td></tr>
        <tr><td>95th percentile</td><td><b>${r.p95.toFixed(1)} ms</b></td></tr><tr><td>Slowest</td><td>${r.max.toFixed(1)} ms</td></tr>
        <tr><td>Bookings confirmed</td><td>${r.ok}</td></tr><tr><td>"Slot just taken" (retried)</td><td>${r.taken}</td></tr>
        <tr><td>Rejected by other rules (BR-01/02)</td><td>${r.other}</td></tr><tr><td>Double bookings</td><td><b>${r.dbl}</b></td></tr>
        <tr><td>Result vs. R07 (p95 ≤ 2000 ms)</td><td><b class="${r.p95 <= 2000 && !r.dbl ? 'pass' : 'fail'}">${r.p95 <= 2000 && !r.dbl ? 'PASS' : 'FAIL'}</b></td></tr></table>
        <p class="small muted">Prototype measurement only, in this browser. In the real system R07 is checked with a server load test (e.g. k6, 300 virtual users for 10 min).</p>` : ''}`;
  }
  return `<div class="demo-panel"><div class="demo-head"><b>Demo tools</b> <span class="small muted">not part of ClinicBook</span><button class="btn ghost tiny" data-act="demo">✕</button></div>
    <div class="demo-tabs">${tabs.map(([k, l]) => `<button class="${ui.demoTab === k ? 'on' : ''}" data-act="demoTab" data-t="${k}">${l}</button>`).join('')}</div>
    <div class="demo-body">${body}</div></div>`;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function runLoadTest(n) {
  ui.load = { running: true }; render();
  await sleep(30);
  const sim = JSON.parse(JSON.stringify(S));
  const days = windowDays(sim).filter(d => isOpenDay(d)).slice(1, 4);
  const lat = []; let ok = 0, taken = 0, other = 0;
  const users = [];
  for (let i = 0; i < n; i++) { const u = { id: 'v' + i, name: 'Virtual patient ' + i, role: 'patient', affiliation: i % 6 ? 'student' : 'employee' }; sim.users[u.id] = u; users.push(u); }
  await Promise.all(users.map(async (u, i) => {
    await sleep(Math.random() * 40);
    let type = ['gp', 'gp', 'nurse', 'counsel'][i % 4]; if (!eligibleTypes(u).includes(type)) type = 'gp';
    const day = days[i % days.length];
    for (let attempt = 0; attempt < 3; attempt++) {
      let t0 = performance.now(); const slots = freeSlots(sim, u, type, day); lat.push(performance.now() - t0);
      if (!slots.length) { other++; return; }
      await sleep(Math.random() * 15);
      const s = slots[Math.floor(Math.random() * Math.min(3, slots.length))];
      t0 = performance.now(); const r = book(sim, u, s.clinId, type, s.start, ''); lat.push(performance.now() - t0);
      if (r.ok) { ok++; return; }
      if (r.code === 'err_taken') { taken++; continue; }
      other++; return;
    }
  }));
  const seen = {}; let dbl = 0;
  for (const a of sim.appts) if (ACTIVE(a.status)) { const k = a.clinId + '|' + a.start; if (seen[k]) dbl++; seen[k] = 1; }
  lat.sort((a, b) => a - b);
  ui.load = { n, ops: lat.length, p95: lat[Math.floor(lat.length * 0.95)] || 0, max: lat[lat.length - 1] || 0, ok, taken, other, dbl };
  render();
}

function highlight(req) {
  setTimeout(() => {
    const el = document.querySelector(`[data-req~="${req}"]`);
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.add('pulse'); setTimeout(() => el.classList.remove('pulse'), 2600);
  }, 60);
}

/* ================= EVENTS ================= */
const ACT = {
  toIdp() { ui.screen = 'idp'; },
  toLogin() { ui.screen = 'login'; },
  signIn(d) { signIn(d.id); },
  signOut() { signOut(); },
  nav(d) { enterScreen(d.s); },
  lang(d) { const u = me(); S.prefs[u.id] = Object.assign({ channel: 'email', mobile: '' }, S.prefs[u.id], { lang: d.l }); },
  privacy() { privacyModal(); return 'keep'; },
  closeModal() { closeModal(); return 'keep'; },
  type(d) { ui.bookType = d.t; ui.bookDay = null; ui.bookClin = ''; ui.flash = null; },
  day(d) { ui.bookDay = +d.d; },
  pickSlot(d) { modalConfirmBook(d.c, d.s); return 'keep'; },
  confirmBook(d) {
    const u = me(), reason = ($('#reason') || {}).value || '';
    const r = book(S, u, d.c, ui.bookType, +d.s, reason);
    setFlash(r.ok ? 'ok' : 'err', r.ok ? `${T('booked_ok')} <b>${typeName(r.appt.type)}</b>, ${fmtDateTime(r.appt.start, lang())}, ${h(clinName(r.appt.clinId))} (${r.appt.id})` : T(r.code));
  },
  startChange(d) { ui.changeId = d.id; ui.screen = 'book'; ui.bookDay = null; ui.bookClin = ''; ui.flash = null; },
  stopChange() { ui.changeId = null; },
  confirmMove(d) {
    const r = move(S, me(), ui.changeId, d.c, +d.s);
    if (r.ok) { ui.changeId = null; ui.screen = 'my'; }
    setFlash(r.ok ? 'ok' : 'err', r.ok ? `${T('moved_ok')} <b>${fmtDateTime(r.appt.start, lang())}</b>, ${h(clinName(r.appt.clinId))}` : T(r.code));
  },
  askCancel(d) {
    const a = S.appts.find(x => x.id === d.id), late = isLateCancel(S, a);
    openModal(`<div data-req="R10"><h3>${T('cancel_title')}</h3><p><b>${typeName(a.type)}</b> · ${fmtDateTime(a.start, lang())}</p><p>${T('cancel_q')}</p>
      ${late ? `<div class="banner warn small">${T('late_warning')}</div>` : ''}
      <div class="actions"><button class="btn ghost" data-act="closeModal">${T('keep')}</button><button class="btn danger" data-act="doCancel" data-id="${a.id}">${T('confirm_cancel')}</button></div></div>`);
    return 'keep';
  },
  doCancel(d) { const r = cancel(S, me(), d.id); setFlash(r.ok ? 'ok' : 'err', r.ok ? T(r.late ? 'cancelled_late_ok' : 'cancelled_ok') : T(r.code)); },
  saveSettings() {
    const u = me(), ch = (document.querySelector('input[name=ch]:checked') || {}).value || 'email';
    const mobile = $('#pMobile').value.trim();
    S.prefs[u.id] = { lang: $('#pLang').value, channel: ch === 'sms' && mobile ? 'sms' : 'email', mobile };
    setFlash('ok', T('saved') + (ch === 'sms' && !mobile ? ' (SMS needs a mobile number – email kept.)' : ''));
  },
  sday(d) { const days = windowDays(S), i = days.indexOf(ui.staffDay) + (+d.d); if (i >= 0 && i < days.length) { ui.staffDay = days[i]; logStaffViews(); } },
  mark(d) { const r = mark(S, me(), d.id, d.st); if (!r.ok) setFlash('err', 'Not allowed for your role or not yet possible (BR-04).'); },
  /* Patient desk (R16–R19, R22) */
  deskSearch() { const d = ui.desk; d.q = ($('#deskQ') || {}).value || ''; d.pid = null; d.moveId = null; d.t0 = performance.now(); ui.flash = null; },
  deskSelect(dd) { deskOpenPatient(dd.id); },
  deskClear() { resetDesk(); ui.flash = null; },
  deskType(dd) { ui.desk.type = dd.t; ui.desk.day = null; ui.desk.clin = ''; },
  deskDay(dd) { ui.desk.day = +dd.d; },
  deskPick(dd) {
    const d = ui.desk, p = S.users[d.pid], moving = d.moveId && S.appts.find(a => a.id === d.moveId);
    openModal(`<h3>${moving ? 'Move appointment' : 'Book for ' + h(p.name)}</h3>
      <p class="big-line"><b>${typeName(d.type, 'en')}</b><br>${fmtDateTime(+dd.s, 'en')} · ${h(clinName(dd.c))}</p>
      <p class="small muted">${moving ? 'Old time: ' + fmtDateTime(moving.start, 'en') + '. ' : ''}Reception does not record a reason for visit (BR-07). The patient gets the usual reminder (R11).</p>
      <div class="actions"><button class="btn ghost" data-act="closeModal">Back</button>
      <button class="btn primary" data-act="deskConfirm" data-c="${dd.c}" data-s="${dd.s}">${moving ? 'Move' : 'Book'}</button></div>`);
    return 'keep';
  },
  deskConfirm(dd) {
    const d = ui.desk, p = S.users[d.pid], staff = me();
    if (d.moveId) {
      const r = move(S, p, d.moveId, dd.c, +dd.s, staff);
      if (r.ok) { d.moveId = null; setFlash('ok', `Moved ${r.appt.id} to <b>${fmtDateTime(r.appt.start, 'en')}</b>, ${h(clinName(r.appt.clinId))}.`); }
      else setFlash('err', deskError(r.code));
      return;
    }
    const r = book(S, p, dd.c, d.type, +dd.s, '', staff);
    if (!r.ok) { setFlash('err', deskError(r.code)); return; }
    let timing = '';
    if (d.t0 != null) { d.last = (performance.now() - d.t0) / 1000; S.deskTimes.push(d.last); d.t0 = null;
      timing = ` Completed in <b>${Math.round(d.last)} s</b> (R22 target ≤ ${R22_TARGET_S} s).`; }
    setFlash('ok', `Booked ${r.appt.id} for ${h(p.name)}: <b>${typeName(r.appt.type, 'en')}</b>, ${fmtDateTime(r.appt.start, 'en')}, ${h(clinName(r.appt.clinId))}.` + timing);
  },
  deskStartMove(dd) { ui.desk.moveId = dd.id; ui.desk.day = null; ui.desk.clin = ''; ui.flash = null; },
  deskStopMove() { ui.desk.moveId = null; },
  deskAskCancel(dd) {
    const a = S.appts.find(x => x.id === dd.id), late = isLateCancel(S, a);
    openModal(`<div data-req="R19"><h3>Cancel for the patient?</h3><p><b>${typeName(a.type, 'en')}</b> · ${fmtDateTime(a.start, 'en')} · ${h(clinName(a.clinId))}</p>
      ${late ? '<div class="banner warn small">Less than 24 hours before the start: this is a late cancellation (BR-03) and counts as a strike for the patient (BR-04). Tell the patient before confirming.</div>' : '<p>The slot will be offered to other patients.</p>'}
      <div class="actions"><button class="btn ghost" data-act="closeModal">Keep</button><button class="btn danger" data-act="deskDoCancel" data-id="${a.id}">Cancel appointment</button></div></div>`);
    return 'keep';
  },
  deskDoCancel(dd) {
    const p = S.users[ui.desk.pid], r = cancel(S, p, dd.id, me());
    setFlash(r.ok ? 'ok' : 'err', r.ok ? `Cancelled${r.late ? ' – late cancellation, 1 strike recorded' : ''}.` : deskError(r.code));
  },
  logFilter() { ui.logFilter = $('#logQ').value; },
  demo() { ui.demoOpen = !ui.demoOpen; },
  demoTab(d) { ui.demoTab = d.t; ui.demoMsg = null; },
  adv(d) { advance(+d.ms); },
  reminders() { const n = runReminders(S); ui.demoMsg = n ? `${n} reminder(s) sent – see Outbox.` : 'No appointments within the next 24 h without a reminder.'; },
  reset() { if (window.confirm && !confirm('Reset all demo data?')) return 'keep'; resetDemo(); return 'keep'; },
  load() { if (!(ui.load && ui.load.running)) runLoadTest(300); return 'keep'; },
  trace(d) {
    const r = TRACE.find(x => x[0] === d.r), go = r[4];
    if (go.out) { signOut(); }
    else if (go.tab) { ui.demoTab = go.tab; }
    else { if (!session || session.userId !== go.user) signIn(go.user); enterScreen(go.s); if (go.pid) deskOpenPatient(go.pid); }
    render(); highlight(d.r); return 'keep';
  }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  e.preventDefault();
  const res = ACT[el.dataset.act] && ACT[el.dataset.act](el.dataset, el);
  if (res !== 'keep') { closeModal(); render(); }
});
document.addEventListener('change', e => {
  const k = e.target.dataset.change; if (!k) return;
  if (k === 'clin') ui.bookClin = e.target.value;
  if (k === 'deskClin') ui.desk.clin = e.target.value;
  if (k === 'sday') { ui.staffDay = +e.target.value; logStaffViews(); }
  if (k === 'tags') ui.tags = e.target.checked;
  render();
});
function deskOpenPatient(pid) {
  const d = ui.desk, p = S.users[pid];
  if (!d.q) d.q = p.name;
  d.pid = pid; d.day = null; d.clin = ''; d.moveId = null;
  upcoming(S, pid).forEach(a => logAccess(S, me(), a.id, a.type === 'counsel' ? 'view patient desk (restricted)' : 'view patient desk'));
}
function deskError(code) {
  return code === 'err_reception_type' ? 'Reception cannot book this appointment type (BR-07).' : (STRINGS.en[code] || 'Not possible.');
}
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'deskQ') { e.preventDefault(); ACT.deskSearch(); render(); const q = $('#deskQ'); if (q) q.focus(); }
});
document.addEventListener('input', e => {
  if (e.target.dataset.input === 'reason') { const l = $('#left'); if (l) l.textContent = 200 - e.target.value.length; }
});

load();
if (session && !S.users[session.userId]) session = null;
if (session) { ui.staffDay = dayStart(S.now); ui.screen = NAV[me().role][0][0]; }
render();
