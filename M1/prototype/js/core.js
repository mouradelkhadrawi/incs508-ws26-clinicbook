/* ClinicBook prototype – business logic.
 * Pure functions over a state object S, so the same code serves the UI and the R07 load test.
 * Each function names the requirement(s) it implements. */

/* ---------- date helpers ---------- */
function dayStart(ms) { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }
function addDays(ms, n) { const d = new Date(ms); d.setDate(d.getDate() + n); return d.getTime(); }
function weekday(ms) { const d = new Date(ms).getDay(); return d === 0 ? 7 : d; }
function isoDate(ms) {
  const d = new Date(ms);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function atTime(dayMs, h, m) { const d = new Date(dayMs); d.setHours(h, m || 0, 0, 0); return d.getTime(); }

/* BR-06 */
function isOpenDay(dayMs) { return !!OPENING[weekday(dayMs)] && !HOLIDAYS.includes(isoDate(dayMs)); }
function clinicianById(id) { return CLINICIANS.find(c => c.id === id); }
function onDuty(clin, dayMs) { return isOpenDay(dayMs) && clin.days.includes(weekday(dayMs)); }
function cliniciansForType(type) { return CLINICIANS.filter(c => c.role === TYPES[type].provider); }

/* BR-06 + BR-01: slot grid for one clinician, one type, one day */
function generateSlots(clinId, type, dayMs) {
  const clin = clinicianById(clinId);
  if (!onDuty(clin, dayMs) || clin.role !== TYPES[type].provider) return [];
  let [open, close] = OPENING[weekday(dayMs)];
  if (clin.hours) { open = Math.max(open, clin.hours[0]); close = Math.min(close, clin.hours[1]); }
  const step = TYPES[type].slot * MIN, out = [];
  for (let t = atTime(dayMs, open); t + step <= atTime(dayMs, close); t += step) {
    out.push({ clinId, type, start: t, end: t + step });
  }
  return out;
}

const ACTIVE = s => s === 'booked' || s === 'attended' || s === 'noshow';
function overlaps(a1, a2, b1, b2) { return a1 < b2 && b1 < a2; }
function apptEnd(a) { return a.start + TYPES[a.type].slot * MIN; }

/* Slot is free if no active appointment and no *synced* practice-system block overlaps (R06, R15) */
function isFree(S, clinId, start, end, ignoreId) {
  for (const a of S.appts) {
    if (a.id !== ignoreId && a.clinId === clinId && ACTIVE(a.status) && overlaps(start, end, a.start, apptEnd(a))) return false;
  }
  for (const b of S.blocks) {
    if (b.clinId === clinId && b.syncedAt != null && overlaps(start, end, b.start, b.end)) return false;
  }
  return true;
}

/* BR-02 window */
function inWindow(S, start) {
  return start >= S.now + BR02.earliestMs && start < addDays(dayStart(S.now), BR02.windowDays + 1);
}
function windowDays(S) {
  const out = [];
  for (let i = 0; i <= BR02.windowDays; i++) out.push(addDays(dayStart(S.now), i));
  return out;
}

/* R05 – free slots a patient may see */
function eligibleTypes(user) { return Object.keys(TYPES).filter(t => TYPES[t].eligible.includes(user.affiliation)); }
function freeSlots(S, user, type, dayMs, clinFilter, ignoreApptId) {
  if (!eligibleTypes(user).includes(type)) return [];
  const clins = cliniciansForType(type).filter(c => !clinFilter || c.id === clinFilter);
  const out = [];
  for (const c of clins) {
    for (const s of generateSlots(c.id, type, dayMs)) {
      if (inWindow(S, s.start) && isFree(S, c.id, s.start, s.end, ignoreApptId)) out.push(s);
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

function upcoming(S, pid) {
  return S.appts.filter(a => a.patientId === pid && a.status === 'booked' && a.start > S.now).sort((a, b) => a.start - b.start);
}

/* BR-04 – strikes and booking block (R13) */
function activeStrikes(S, pid) {
  const from = S.now - BR04.strikeWindowDays * DAY;
  return S.strikes.filter(s => s.patientId === pid && s.at > from && s.at <= S.now);
}
function blockInfo(S, pid) {
  const st = activeStrikes(S, pid).sort((a, b) => a.at - b.at);
  if (st.length < BR04.strikeLimit) return null;
  const until = st[st.length - 1].at + BR04.blockDays * DAY;
  return S.now < until ? { until, strikes: st.length } : null;
}
function addStrike(S, pid, kind, apptId) {
  S.strikes.push({ patientId: pid, at: S.now, kind, apptId });
}

function nextId(S) { S.seq += 1; return 'A-' + String(S.seq).padStart(3, '0'); }

/* R06 – book (applies BR-01, BR-02, R13) */
function book(S, user, clinId, type, start, reason) {
  if (blockInfo(S, user.id)) return { ok: false, code: 'err_blocked' };
  if (!eligibleTypes(user).includes(type)) return { ok: false, code: 'err_eligible' };
  const end = start + TYPES[type].slot * MIN;
  if (!inWindow(S, start)) return { ok: false, code: 'err_window' };
  if (!isFree(S, clinId, start, end)) return { ok: false, code: 'err_taken' };
  const up = upcoming(S, user.id);
  if (up.length >= BR02.maxUpcoming) return { ok: false, code: 'err_limit_total' };
  if (up.filter(a => a.type === type).length >= BR02.maxPerType) return { ok: false, code: 'err_limit_type' };
  const appt = { id: nextId(S), patientId: user.id, clinId, type, start, status: 'booked',
    reason: (reason || '').slice(0, 200), createdAt: S.now };
  S.appts.push(appt);
  pushMediDesk(S, appt, 'create');
  return { ok: true, appt };
}

/* R09 – move (applies BR-03) */
function canChange(S, appt) { return appt.status === 'booked' && appt.start - S.now >= BR03.changeMinMs; }
function move(S, user, apptId, clinId, start) {
  const appt = S.appts.find(a => a.id === apptId && a.patientId === user.id);
  if (!appt || !canChange(S, appt)) return { ok: false, code: 'err_change_late' };
  const end = start + TYPES[appt.type].slot * MIN;
  if (!inWindow(S, start)) return { ok: false, code: 'err_window' };
  if (!isFree(S, clinId, start, end, appt.id)) return { ok: false, code: 'err_taken' };
  appt.clinId = clinId; appt.start = start;
  pushMediDesk(S, appt, 'update');
  return { ok: true, appt };
}

/* R10 – cancel (BR-03 late → strike under BR-04) */
function isLateCancel(S, appt) { return appt.start - S.now < BR03.lateCancelMs; }
function cancel(S, user, apptId) {
  const appt = S.appts.find(a => a.id === apptId && a.patientId === user.id);
  if (!appt || appt.status !== 'booked' || appt.start <= S.now) return { ok: false, code: 'err_cancel' };
  const late = isLateCancel(S, appt);
  appt.status = 'cancelled'; appt.cancelledAt = S.now; appt.late = late;
  if (late) addStrike(S, user.id, 'late-cancel', appt.id);
  pushMediDesk(S, appt, 'delete');
  return { ok: true, late };
}

/* R12 – mark attendance (role per BR-04) */
function canMark(S, staff, appt, status) {
  if (BR04.markers[appt.type] !== staff.role) return false;
  if (appt.status !== 'booked' || S.now < appt.start) return false;
  if (status === 'noshow' && S.now < appt.start + BR04.noShowAfterMs) return false;
  return true;
}
function mark(S, staff, apptId, status) {
  const appt = S.appts.find(a => a.id === apptId);
  if (!appt || !canMark(S, staff, appt, status)) return { ok: false };
  appt.status = status;
  if (status === 'noshow') addStrike(S, appt.patientId, 'no-show', appt.id);
  logAccess(S, staff, appt.id, 'change: ' + status);
  return { ok: true };
}

/* R04 – append-only access log */
function logAccess(S, staff, apptId, action) {
  S.accessLog.push(Object.freeze({ at: S.now, user: staff.name, role: staff.role, apptId, action }));
}

/* R15 – outbound: ClinicBook → practice system (simulated MediDesk) */
function pushMediDesk(S, appt, action) {
  const latency = (0.2 + Math.random() * 0.7).toFixed(1);
  if (action === 'delete') delete S.medidesk[appt.id];
  else S.medidesk[appt.id] = { apptId: appt.id, clinId: appt.clinId, start: appt.start, end: appt.start + TYPES[appt.type].duration * MIN,
    type: appt.type, patientId: appt.patientId, reason: appt.reason };
  S.syncLog.push({ at: S.now, dir: 'out', text: `${action} ${appt.id} (${clinicianById(appt.clinId).name}) → MediDesk calendar, delivered in ${latency} s` });
}
/* R15 – inbound: blocked time from practice system, polled every 5 minutes */
function pollMediDesk(S, quiet) {
  let n = 0;
  for (const b of S.blocks) if (b.syncedAt == null) { b.syncedAt = S.now; n++;
    S.syncLog.push({ at: S.now, dir: 'in', text: `MediDesk → ClinicBook: blocked ${clinicianById(b.clinId).name} ${fmtTime(b.start)}–${fmtTime(b.end)} (created ${Math.round((S.now - b.createdAt) / MIN)} min ago). Slots no longer offered.` }); }
  if (!n && !quiet) S.syncLog.push({ at: S.now, dir: 'in', text: 'MediDesk poll: no calendar changes.' });
  S.lastPoll = S.now;
}

/* R11 – reminder job: 24 h before each appointment, preferred channel, BR-05 content */
function runReminders(S) {
  let sent = 0;
  for (const a of S.appts) {
    if (a.status !== 'booked' || S.reminded[a.id]) continue;
    if (a.start > S.now && a.start - S.now <= 24 * HOUR) {
      const p = S.users[a.patientId], pref = S.prefs[a.patientId] || { lang: 'en', channel: 'email' };
      S.outbox.push(buildReminder(a, p, pref, S.now));
      S.reminded[a.id] = true; sent++;
    }
  }
  return sent;
}
function buildReminder(a, p, pref, now) {
  const L = pref.lang === 'de' ? 'de' : 'en';
  const date = fmtDate(a.start, L), time = fmtTime(a.start);
  const link = UHC.cancelBase + a.id.replace('A-', 'x7') + 'k';
  const sms = pref.channel === 'sms' && pref.mobile;
  const text = L === 'de'
    ? (sms ? `UHC: Termin am ${date} um ${time}. ${UHC.address}. Absagen: ${link}`
           : `Hallo ${p.name.split(' ')[0]},\n\nzur Erinnerung: Sie haben am ${date} um ${time} einen Termin im Gesundheitszentrum der Universität.\nOrt: ${UHC.address}\n\nSie können nicht kommen? Bitte sagen Sie ab: ${link}\n\nIhr UHC-Team`)
    : (sms ? `UHC: appointment on ${date} at ${time}. ${UHC.address}. Cancel: ${link}`
           : `Hello ${p.name.split(' ')[0]},\n\nThis is a reminder that you have an appointment at the University Health Center on ${date} at ${time}.\nPlace: ${UHC.address}\n\nCan't make it? Please cancel: ${link}\n\nYour UHC team`);
  return { at: now, apptId: a.id, to: sms ? pref.mobile : p.email, channel: sms ? 'SMS' : 'Email', lang: L,
    subject: sms ? '' : (L === 'de' ? 'Erinnerung an Ihren UHC-Termin' : 'Reminder: your UHC appointment'), body: text };
}

/* formatting */
function fmtTime(ms) { const d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
function fmtDate(ms, lang) {
  return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(ms));
}
function fmtDateTime(ms, lang) { return fmtDate(ms, lang) + ', ' + fmtTime(ms); }

/* ---------- seed data ---------- */
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function initialNow() {
  // Demo day: today at 09:00, moved to the next Monday if today is Thu–Sun, so the seeded "tomorrow" cases work.
  let d = dayStart(Date.now());
  while (![1, 2, 3].includes(weekday(d)) || HOLIDAYS.includes(isoDate(d)) || HOLIDAYS.includes(isoDate(addDays(d, 1)))) d = addDays(d, 1);
  return atTime(d, 9, 0);
}

function makeInitialState() {
  const now = initialNow(), today = dayStart(now), tomorrow = addDays(today, 1);
  const S = { now, seq: 0, appts: [], strikes: [], blocks: [], medidesk: {}, syncLog: [], lastPoll: now,
    outbox: [], accessLog: [], reminded: {}, users: {}, prefs: {} };
  for (const a of ACCOUNTS) S.users[a.id] = Object.assign({ email: a.id + '@uni.example' }, a);
  FILLER_NAMES.forEach((n, i) => {
    const id = 'f' + i;
    S.users[id] = { id, name: n, uniId: (i % 5 === 0 ? 'e-' : 's-') + (300000 + i * 137), role: 'patient',
      affiliation: i % 5 === 0 ? 'employee' : 'student', email: id + '@uni.example' };
  });
  S.prefs = { lena: { lang: 'en', channel: 'email', mobile: '' }, omar: { lang: 'en', channel: 'sms', mobile: '+49 151 2345 6789' },
    max: { lang: 'de', channel: 'email', mobile: '' }, anna: { lang: 'de', channel: 'email', mobile: '' } };

  const add = (pid, clinId, type, start, status, reason) => {
    const a = { id: nextId(S), patientId: pid, clinId, type, start, status: status || 'booked', reason: reason || '', createdAt: now - 3 * DAY };
    S.appts.push(a);
    if (a.status !== 'cancelled') S.medidesk[a.id] = { apptId: a.id, clinId, start, end: start + TYPES[type].duration * MIN, type, patientId: pid, reason: a.reason };
    return a;
  };
  // Named demo cases (see prototype README)
  add('lena', 'haddad', 'gp', atTime(addDays(today, 3), 10, 0), 'booked', 'Persistent cough for two weeks');
  add('lena', 'klein', 'nurse', atTime(tomorrow, 8, 30), 'booked', 'Flu vaccination');
  add('omar', 'lindgren', 'counsel', atTime(tomorrow, 10, 0), 'booked', 'Exam stress');
  add('max', 'haddad', 'gp', atTime(today, 8, 15), 'booked', 'Knee pain after football');
  add('sara', 'lindgren', 'counsel', atTime(today, 9, 0), 'booked', 'Follow-up session');
  S.users.sara = { id: 'sara', name: 'Sara Yilmaz', uniId: 's-221905', role: 'patient', affiliation: 'student', email: 'sara@uni.example' };
  S.strikes.push({ patientId: 'max', at: now - 30 * DAY, kind: 'no-show', apptId: 'A-OLD' });

  // Other patients' bookings so the schedule looks realistic
  const rnd = mulberry32(42), fillers = Object.keys(S.users).filter(k => k[0] === 'f');
  let fi = 0;
  for (let d = 0; d < 6; d++) {
    const day = addDays(today, d);
    for (const c of CLINICIANS) {
      const type = Object.keys(TYPES).find(t => TYPES[t].provider === c.role);
      for (const s of generateSlots(c.id, type, day)) {
        const p = type === 'counsel' ? 0.3 : (d === 0 ? 0.55 : 0.4 - d * 0.04);
        if (rnd() < p && isFree(S, c.id, s.start, s.end)) {
          let pid = fillers[fi++ % fillers.length];
          if (type === 'counsel' && S.users[pid].affiliation !== 'student') pid = fillers[fi++ % fillers.length];
          const past = s.start + 15 * MIN <= now;
          add(pid, c.id, type, s.start, past && rnd() < 0.8 ? 'attended' : 'booked');
        }
      }
    }
  }
  // The reminder job has been running before the demo starts: everything due before 09:00 is already reminded,
  // except the two named demo cases (Lena's nurse visit tomorrow 08:30, Omar's counseling tomorrow 10:00).
  for (const a of S.appts) {
    const demoCase = (a.patientId === 'lena' && a.type === 'nurse') || a.patientId === 'omar';
    if (!demoCase && a.start - now <= 24 * HOUR) S.reminded[a.id] = true;
  }
  S.syncLog.push({ at: now, dir: 'in', text: 'Initial MediDesk calendar load complete.' });
  return S;
}
