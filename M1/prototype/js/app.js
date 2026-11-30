/* ClinicBook prototype – user interface.
 * Elements carry data-req="Rxx" so each requirement can be located (Traceability panel, "Show requirement tags"). */

const STORE_KEY = 'clinicbook-demo-v1';
let S, session = null;
let ui = { screen: 'login', bookType: 'gp', bookDay: null, bookClin: '', changeId: null, staffDay: null,
  flash: null, demoOpen: false, demoTab: 'trace', tags: false, load: null };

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
  reception: [['schedule', 'Day schedule']],
  physician: [['medidesk', 'MediDesk calendar (simulated)']],
  psychologist: [['sessions', 'My counseling sessions'], ['medidesk', 'MediDesk calendar (simulated)']],
  dpo: [['log', 'Access log']]
};

function signIn(userId) {
  session = { userId };
  ui.changeId = null; ui.flash = null; ui.bookDay = null; ui.staffDay = dayStart(S.now);
  enterScreen(NAV[me().role][0][0]);
}
function signOut() { session = null; ui.screen = 'login'; ui.flash = null; ui.changeId = null; }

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
  if (u.role === 'reception' && ui.screen === 'schedule') {
    S.appts.filter(onDay).forEach(a => logAccess(S, u, a.id, a.type === 'counsel' ? 'view (restricted: time only)' : 'view'));
  }
  if (u.role === 'psychologist' && ui.screen === 'sessions') {
    S.appts.filter(a => onDay(a) && a.clinId === 'lindgren').forEach(a => logAccess(S, u, a.id, 'view'));
  }
}

/* ---------- simulated clock ---------- */
function advance(ms) {
  const target = S.now + ms;
  while (S.lastPoll + MEDIDESK_POLL_MS <= target) {         // R15 – inbound poll every 5 minutes
    const keep = S.now; S.now = S.lastPoll + MEDIDESK_POLL_MS; pollMediDesk(S, true); S.now = keep;
  }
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
    case 'schedule': return viewSchedule(u);
    case 'sessions': return viewSessions(u);
    case 'medidesk': return viewMediDesk(u);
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
function groupSlots(slots, disabled) {
  const by = {};
  slots.forEach(s => (by[s.clinId] = by[s.clinId] || []).push(s));
  return Object.keys(by).map(cid => `<div class="slotgroup"><div class="cl">${h(clinName(cid))}</div><div class="slots">
    ${by[cid].map(s => `<button class="slot" ${disabled ? 'disabled' : ''} data-act="pickSlot" data-c="${s.clinId}" data-s="${s.start}">${fmtTime(s.start)}</button>`).join('')}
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

/* ---------- Reception: Day schedule (R14, R03, R12) ---------- */
function viewSchedule(u) {
  const day = ui.staffDay, dayEnd = addDays(day, 1);
  const clins = CLINICIANS.filter(c => onDuty(c, day));
  const cols = clins.map(c => {
    const type = Object.keys(TYPES).find(t => TYPES[t].provider === c.role);
    const appts = S.appts.filter(a => a.clinId === c.id && a.start >= day && a.start < dayEnd && a.status !== 'cancelled').sort((a, b) => a.start - b.start);
    const free = generateSlots(c.id, type, day).filter(s => isFree(S, c.id, s.start, s.end)).length;
    const blocks = S.blocks.filter(b => b.clinId === c.id && b.syncedAt != null && b.start >= day && b.start < dayEnd);
    const restricted = type === 'counsel';
    const rows = appts.map(a => {
      if (restricted) return `<div class="srow restricted" data-req="R03"><b>${fmtTime(a.start)}</b><span>🔒 Booked</span><span class="small muted">details restricted (BR-05)</span></div>`;
      const p = S.users[a.patientId], st = activeStrikes(S, a.patientId).length;
      const canA = canMark(S, u, a, 'attended'), canN = canMark(S, u, a, 'noshow');
      return `<div class="srow"><b>${fmtTime(a.start)}</b>
        <span>${h(p.name)} <span class="muted small">${h(p.uniId)}</span>${st ? ` <span class="strike" title="strikes in last 90 days">${st}✕</span>` : ''}</span>
        <span class="small">${typeName(a.type, 'en')}</span> ${statusChip(a)}
        ${a.status === 'booked' && a.start <= S.now ? `<span class="marks" data-req="R12">
          <button class="btn tiny ok" ${canA ? '' : 'disabled'} data-act="mark" data-id="${a.id}" data-st="attended">Attended</button>
          <button class="btn tiny bad" ${canN ? '' : 'disabled'} title="${canN ? '' : 'Possible from 15 min after start (BR-04)'}" data-act="mark" data-id="${a.id}" data-st="noshow">No-show</button></span>` : ''}
      </div>`;
    }).join('') + blocks.map(b => `<div class="srow blocked"><b>${fmtTime(b.start)}–${fmtTime(b.end)}</b><span>Blocked in MediDesk: ${h(b.label)}</span></div>`).join('');
    return `<div class="col ${restricted ? 'col-restricted' : ''}" ${restricted ? 'data-req="R03"' : ''}><div class="colhead"><b>${h(c.name)}</b><span>${appts.length} booked · ${free} free slots</span>
      ${restricted ? '<span class="small">Attendance recorded by the psychologist (BR-04)</span>' : ''}</div>${rows || '<p class="muted small">No appointments.</p>'}</div>`;
  }).join('');
  return `<section class="card wide" data-req="R14"><h3>Day schedule – all clinicians</h3>${dayNav()}
    ${clins.length ? `<div class="cols">${cols}</div>` : '<p class="muted">UHC closed on this day (BR-06).</p>'}
    <p class="small muted">Every view and change is written to the access log (R04).</p></section>`;
}

/* ---------- Psychologist: sessions (R03, R12) ---------- */
function viewSessions(u) {
  const day = ui.staffDay, dayEnd = addDays(day, 1);
  const appts = S.appts.filter(a => a.clinId === 'lindgren' && a.start >= day && a.start < dayEnd && a.status !== 'cancelled').sort((a, b) => a.start - b.start);
  return `<section class="card wide" data-req="R03"><h3>My counseling sessions</h3>${dayNav()}
    ${appts.length ? appts.map(a => {
      const p = S.users[a.patientId], canA = canMark(S, u, a, 'attended'), canN = canMark(S, u, a, 'noshow');
      return `<div class="srow wide"><b>${fmtTime(a.start)}</b><span>${h(p.name)} <span class="muted small">${h(p.uniId)}</span></span>
        <span class="small">${a.reason ? '“' + h(a.reason) + '”' : '<span class="muted">no reason given</span>'}</span>${statusChip(a)}
        ${a.status === 'booked' && a.start <= S.now ? `<span class="marks" data-req="R12">
          <button class="btn tiny ok" ${canA ? '' : 'disabled'} data-act="mark" data-id="${a.id}" data-st="attended">Attended</button>
          <button class="btn tiny bad" ${canN ? '' : 'disabled'} title="${canN ? '' : 'Possible from 15 min after start (BR-04)'}" data-act="mark" data-id="${a.id}" data-st="noshow">No-show</button></span>` : ''}</div>`;
    }).join('') : '<p class="muted">No sessions on this day.</p>'}</section>`;
}

/* ---------- Clinician: simulated MediDesk (R15) ---------- */
function viewMediDesk(u) {
  const cid = u.clinicianId, day = ui.staffDay, dayEnd = addDays(day, 1);
  const entries = Object.values(S.medidesk).filter(e => e.clinId === cid && e.start >= day && e.start < dayEnd)
    .map(e => ({ k: 'appt', start: e.start, end: e.end, e }))
    .concat(S.blocks.filter(b => b.clinId === cid && b.start >= day && b.start < dayEnd).map(b => ({ k: 'block', start: b.start, end: b.end, b })))
    .sort((a, b) => a.start - b.start);
  const nextPoll = S.lastPoll + MEDIDESK_POLL_MS;
  const times = [];
  for (let m = 8 * 60; m <= 16 * 60; m += 15) times.push(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'));
  return `<div class="medidesk" data-req="R15">
    <div class="md-title">MediDesk 7 – Calendar · ${h(clinName(cid))} <span class="tag-sim">simulated existing system</span></div>
    ${dayNav()}
    <div class="md-grid">
      <div class="md-cal">${entries.length ? entries.map(x => x.k === 'appt'
        ? `<div class="md-entry"><b>${fmtTime(x.start)}–${fmtTime(x.end)}</b> ${h(S.users[x.e.patientId].name)} · ${typeName(x.e.type, 'en')} <span class="src">ClinicBook ${x.e.apptId}</span>${x.e.reason ? `<div class="small">Reason: ${h(x.e.reason)}</div>` : ''}</div>`
        : `<div class="md-entry md-block"><b>${fmtTime(x.start)}–${fmtTime(x.end)}</b> BLOCKED: ${h(x.b.label)}
           <span class="src">${x.b.syncedAt != null ? 'synced to ClinicBook ' + fmtTime(x.b.syncedAt) : 'pending – ClinicBook polls at ' + fmtTime(nextPoll)}</span></div>`).join('')
        : '<p class="muted small">No entries.</p>'}</div>
      <div class="md-side">
        <h4>Block time in MediDesk</h4>
        <div class="row"><select id="bFrom">${times.map(t => `<option ${t === '14:00' ? 'selected' : ''}>${t}</option>`).join('')}</select> –
          <select id="bTo">${times.map(t => `<option ${t === '15:00' ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <input id="bLabel" value="Staff meeting">
        <button class="btn" data-act="addBlock">Block</button>
        <p class="small muted">ClinicBook reads new blocked time every 5 minutes (next poll ${fmtTime(nextPoll)}). Use <i>Demo tools → +5 min</i>.</p>
        <h4>Sync log</h4>
        <div class="synclog">${S.syncLog.slice(-10).reverse().map(l => `<div><span class="${l.dir}">${l.dir === 'out' ? '→' : '←'}</span> ${fmtTime(l.at)} ${h(l.text)}</div>`).join('')}</div>
      </div>
    </div></div>`;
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
  ['R02', 'F1', 'C', 'GDPR Art. 9 / BDSG, data only in the EU', { user: 'lena', s: 'book' }, 'Footer and the Privacy dialog.'],
  ['R03', 'F1', 'FR', 'Each user class sees only the data BR-05 grants', { user: 'novak', s: 'schedule' }, 'Counseling column shows only “Booked”. Compare with Eva Lindgren › My counseling sessions.'],
  ['R04', 'F1', 'NFR', 'Staff access logged; append-only; DPO only', { user: 'brandt', s: 'log' }, 'Open the reception schedule first, then sign in as Tobias Brandt.'],
  ['R05', 'F2', 'FR', 'View free slots by type, day, clinician (BR-01, BR-02)', { user: 'lena', s: 'book' }, 'Sign in as Anna Weiß (employee): counseling is not offered.'],
  ['R06', 'F2', 'FR', 'Book a slot; reject if BR-02 is broken', { user: 'lena', s: 'book' }, 'Lena already has 2 upcoming appointments → booking is rejected. Cancel one, then book.'],
  ['R07', 'F2', 'NFR', '300 concurrent patients, p95 ≤ 2 s', { tab: 'load' }, 'Run the simulated peak load test.'],
  ['R08', 'F2', 'NFR', 'Patient screens in English and German', { user: 'lena', s: 'book' }, 'Switch EN/DE in the header.'],
  ['R09', 'F3', 'FR', 'Move an appointment (BR-03)', { user: 'lena', s: 'my' }, 'Change the appointment in 3 days. The one tomorrow cannot be changed (< 24 h).'],
  ['R10', 'F3', 'FR', 'Cancel; late cancellation = strike', { user: 'lena', s: 'my' }, 'Cancel tomorrow\'s nurse appointment → late warning.'],
  ['R11', 'F4', 'FR', 'Reminder 24 h before, preferred channel, BR-05 content', { tab: 'clock' }, 'Run the reminder job, then +1 h for Omar\'s SMS. Read it in Outbox.'],
  ['R12', 'F4', 'FR', 'Responsible role marks Attended / No-show', { user: 'novak', s: 'schedule' }, 'Mark Max Bauer (08:15, Dr. Haddad) as No-show.'],
  ['R13', 'F4', 'FR', 'No-show limit blocks online booking for 14 days', { user: 'max', s: 'book' }, 'After R12, Max has 2 strikes → blocked. Clock +14 days lifts the block.'],
  ['R14', 'F5', 'FR', 'Reception day schedule of all clinicians', { user: 'novak', s: 'schedule' }, 'Use ◀ ▶ to change the day.'],
  ['R15', 'F5', 'FR', 'Calendar consistency with MediDesk (1 min / 5 min)', { user: 'haddad', s: 'medidesk' }, 'Book with Dr. Haddad as a patient → entry appears. Block 14:00–15:00 → +5 min → slots gone.']
];

function viewDemo() {
  if (!ui.demoOpen) return `<button class="demo-toggle" data-act="demo">🛠 Demo tools & traceability</button>`;
  const tabs = [['trace', 'Traceability R01–R15'], ['clock', 'Clock & jobs'], ['outbox', `Outbox (${S.outbox.length})`], ['load', 'Load test (R07)']];
  let body = '';
  if (ui.demoTab === 'trace') {
    body = `<label class="radio"><input type="checkbox" data-change="tags" ${ui.tags ? 'checked' : ''}> Show requirement tags on screen</label>
      <table class="trace"><tbody>${TRACE.map(r => `<tr><td><b>${r[0]}</b><br><span class="small muted">${r[1]} · ${r[2]}</span></td>
        <td>${h(r[3])}<div class="small muted">${h(r[5])}</div></td><td><button class="btn tiny" data-act="trace" data-r="${r[0]}">Show</button></td></tr>`).join('')}</tbody></table>`;
  } else if (ui.demoTab === 'clock') {
    body = `<p>Simulated now: <b>${fmtDateTime(S.now, 'en')}</b></p>
      <div class="row wrap"><button class="btn" data-act="adv" data-ms="${5 * MIN}">+5 min</button><button class="btn" data-act="adv" data-ms="${HOUR}">+1 hour</button>
      <button class="btn" data-act="adv" data-ms="${DAY}">+1 day</button><button class="btn" data-act="adv" data-ms="${14 * DAY}">+14 days</button></div>
      <div class="row wrap"><button class="btn primary" data-req="R11" data-act="reminders">Run reminder job (R11)</button>
      <button class="btn" data-act="poll">Run MediDesk poll now (R15)</button></div>
      <p class="small muted">The reminder job and the MediDesk poll also run automatically when the clock moves. Next poll: ${fmtTime(S.lastPoll + MEDIDESK_POLL_MS)}.</p>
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
  addBlock() {
    const [fh, fm] = $('#bFrom').value.split(':').map(Number), [th, tm] = $('#bTo').value.split(':').map(Number);
    const start = atTime(ui.staffDay, fh, fm), end = atTime(ui.staffDay, th, tm);
    if (end <= start) { setFlash('err', 'End must be after start.'); return; }
    S.blocks.push({ id: 'B' + (S.blocks.length + 1), clinId: me().clinicianId, start, end, label: $('#bLabel').value || 'Blocked', createdAt: S.now, syncedAt: null });
  },
  logFilter() { ui.logFilter = $('#logQ').value; },
  demo() { ui.demoOpen = !ui.demoOpen; },
  demoTab(d) { ui.demoTab = d.t; ui.demoMsg = null; },
  adv(d) { advance(+d.ms); },
  reminders() { const n = runReminders(S); ui.demoMsg = n ? `${n} reminder(s) sent – see Outbox.` : 'No appointments within the next 24 h without a reminder.'; },
  poll() { pollMediDesk(S); ui.demoMsg = 'MediDesk poll done – see the sync log in the MediDesk view.'; },
  reset() { if (window.confirm && !confirm('Reset all demo data?')) return 'keep'; resetDemo(); return 'keep'; },
  load() { if (!(ui.load && ui.load.running)) runLoadTest(300); return 'keep'; },
  trace(d) {
    const r = TRACE.find(x => x[0] === d.r), go = r[4];
    if (go.out) { signOut(); }
    else if (go.tab) { ui.demoTab = go.tab; }
    else { if (!session || session.userId !== go.user) signIn(go.user); enterScreen(go.s); }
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
  if (k === 'sday') { ui.staffDay = +e.target.value; logStaffViews(); }
  if (k === 'tags') ui.tags = e.target.checked;
  render();
});
document.addEventListener('input', e => {
  if (e.target.dataset.input === 'reason') { const l = $('#left'); if (l) l.textContent = 200 - e.target.value.length; }
});

load();
if (session && !S.users[session.userId]) session = null;
if (session) { ui.staffDay = dayStart(S.now); ui.screen = NAV[me().role][0][0]; }
render();
