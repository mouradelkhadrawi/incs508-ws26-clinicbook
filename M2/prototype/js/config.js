/* ClinicBook prototype – configuration.
 * Every value here mirrors one business rule in SRS Section 5.5 (BR-01 … BR-06).
 * Requirements in the code refer to these constants instead of repeating numbers (PDRE: DRY). */

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

const UHC = {
  phone: '+49 30 4711 2000',
  address: 'University Health Center, Building H, ground floor',
  cancelBase: 'https://clinicbook.uni.example/c/'
};

/* BR-01 – Appointment types and eligibility (counseling: 50-minute session in a 60-minute slot) */
const TYPES = {
  gp:      { provider: 'physician',    duration: 15, slot: 15, eligible: ['student', 'employee'] },
  nurse:   { provider: 'nurse',        duration: 15, slot: 15, eligible: ['student', 'employee'] },
  counsel: { provider: 'psychologist', duration: 50, slot: 60, eligible: ['student'] }
};

/* BR-02 – Booking limits */
const BR02 = { earliestMs: 2 * HOUR, windowDays: 14, maxUpcoming: 2, maxPerType: 1 };

/* BR-03 – Changing and cancelling */
const BR03 = { changeMinMs: 24 * HOUR, lateCancelMs: 24 * HOUR };

/* BR-04 – Attendance and no-shows */
const BR04 = {
  markers: { gp: 'reception', nurse: 'reception', counsel: 'psychologist' },
  noShowAfterMs: 15 * MIN,
  strikeLimit: 2,
  strikeWindowDays: 90,
  blockDays: 14
};

/* BR-06 – Opening hours (weekday 1 = Monday … 7 = Sunday) and clinician duty days */
const OPENING = { 1: [8, 16], 2: [8, 16], 3: [8, 16], 4: [8, 16], 5: [8, 13] };
const HOLIDAYS = ['2026-12-25', '2026-12-26', '2027-01-01', '2027-03-08', '2027-03-26', '2027-03-29'];

const CLINICIANS = [
  { id: 'haddad',   name: 'Dr. Samir Haddad',  role: 'physician',    days: [1, 2, 3, 4, 5] },
  { id: 'hoffmann', name: 'Dr. Lea Hoffmann',  role: 'physician',    days: [2, 4] },
  { id: 'klein',    name: 'Petra Klein (Nurse)', role: 'nurse',      days: [1, 2, 3, 4, 5] },
  { id: 'lindgren', name: 'Eva Lindgren (Psychologist)', role: 'psychologist', days: [1, 2, 3, 4], hours: [9, 15] }
];

/* BR-07 – Reception bookings (Iteration 2): General and Nurse only; no 2-hour minimum, so walk-ins can get today's next free slot */
const BR07 = { types: ['gp', 'nurse'], earliestMs: 0 };

/* R22 – target time for a reception phone booking */
const R22_TARGET_S = 60;

/* Demo accounts shown on the simulated university identity page (R01) */
const ACCOUNTS = [
  { id: 'lena',     name: 'Lena Schmidt',  uniId: 's-204311', role: 'patient', affiliation: 'student',  note: 'Student – 1 upcoming + 1 tomorrow' },
  { id: 'omar',     name: 'Omar Farouk',   uniId: 's-219876', role: 'patient', affiliation: 'student',  note: 'International student – SMS reminders' },
  { id: 'max',      name: 'Max Bauer',     uniId: 's-198244', role: 'patient', affiliation: 'student',  note: 'Student – already has 1 strike' },
  { id: 'anna',     name: 'Anna Weiß',     uniId: 'e-07731',  role: 'patient', affiliation: 'employee', note: 'University employee' },
  { id: 'novak',    name: 'Jana Novak',    uniId: 'e-01102',  role: 'reception',    note: 'Lead receptionist – day list and patient desk' },
  { id: 'haddad',   name: 'Dr. Samir Haddad', uniId: 'e-01005', role: 'physician', clinicianId: 'haddad', note: 'General physician – own day list' },
  { id: 'klein',    name: 'Petra Klein',   uniId: 'e-01033',  role: 'nurse',        clinicianId: 'klein', note: 'Nurse – own day list' },
  { id: 'lindgren', name: 'Eva Lindgren',  uniId: 'e-01017',  role: 'psychologist', clinicianId: 'lindgren', note: 'Psychologist – own day list' },
  { id: 'brandt',   name: 'Tobias Brandt', uniId: 'e-00420',  role: 'dpo',          note: 'Data protection officer' }
];

const FILLER_NAMES = ['Jonas Keller', 'Mia Wagner', 'Leon Hartmann', 'Sofia Rossi', 'Ali Kaya', 'Emma Fischer',
  'Noah Becker', 'Hannah Wolf', 'Yusuf Demir', 'Clara Neumann', 'Paul Schröder', 'Lina Haddad', 'Elias Braun',
  'Marie Zimmer', 'Felix Krüger', 'Nora Lang', 'David Cohen', 'Laura Vogel', 'Tim Richter', 'Aisha Rahman',
  'Ben Schulz', 'Julia Frank', 'Karim Saleh', 'Sarah Yilmaz', 'Lukas Weber', 'Ida Larsen', 'Moritz Koch',
  'Zeynep Arslan', 'Anton Meyer', 'Greta Hahn'];
