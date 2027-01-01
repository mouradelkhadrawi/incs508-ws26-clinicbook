# ClinicBook – Prototype (Milestone 2, Iteration 2)

A vibe-coded, front-end-only prototype of ClinicBook, updated to match `../SRS.md` (Iteration 2). The university sign-in and the email/SMS reminders are **simulated** inside the page.

## What changed since Iteration 1

| SRS change | In the prototype |
|---|---|
| **F5 removed:** [deleted] R14, [deleted] R15 | The simulated MediDesk calendar, MediDesk sync log, "block time" and MediDesk poll are gone. The old reception "Day schedule" was replaced by the F6 day list. |
| **F6 added:** [new] R16–R22 | Reception › **Patient desk**: search patient (R16), book for a phone/walk-in patient (R17), move (R18), cancel (R19), booking timer (R22). Reception › **Day list** (R20). Clinicians › **My day list** (R21) for Dr. Haddad, Petra Klein and Eva Lindgren. |
| [modified] R10 | A late cancellation (BR-03) is recorded as a strike (BR-04), with a warning first. |
| [modified] R11 | Reminders go to the patient's reminder channel from *Settings*; content follows BR-05. |
| [modified] R12 | Attendance buttons appear only for appointments that have started and only for the role named in BR-04. |
| BR-01 | Counseling: 50-minute session in a 60-minute slot. |
| BR-07 (new) | Reception can book General and Nurse only; no 2-hour minimum; online-booking blocks do not apply; no reason for visit. |

## How to run

**Option A, no installation:** open `index.html` in Chrome, Firefox, Edge or Safari (double-click the file).

**Option B, local web server:**
```bash
cd M2/prototype
python3 -m http.server 8000
# then open http://localhost:8000
```

No build step and no dependencies: plain HTML, CSS and JavaScript.

## Demo tools (bottom-right button)

The dark **"Demo tools & traceability"** button is not part of ClinicBook. It helps the instructor and TA demonstrate the requirements.

| Tab | Use |
|---|---|
| **Traceability R01–R22** | One row per requirement, with its tag. **Show** signs in as the right user, opens the right screen and highlights the element. Deleted R14 and R15 are shown struck through. *Show requirement tags* puts an `Rxx` badge on every traced element. |
| **Clock & jobs** | Simulated clock (+5 min, +1 h, +1 day, +14 days); run the reminder job (R11); reset all data. |
| **Outbox** | Every email/SMS that ClinicBook "sent" (R11). |
| **Load test (R07)** | Simulates 300 patients searching and booking at the same time; shows the p95 time and checks for double bookings. |

The demo starts at **09:00 today**, or on the next Monday if today is Thursday–Sunday. Data is kept in your browser; *Reset all demo data* restores the start state.

## Demo accounts (simulated university sign-in)

| Account | Role | Prepared situation |
|---|---|---|
| Lena Schmidt | Student | 2 upcoming appointments: a GP visit in 3 days and a nurse visit tomorrow at 08:30 (less than 24 h away) |
| Omar Farouk | Student | Counseling tomorrow at 10:00; SMS reminders |
| Max Bauer | Student | 1 strike already; GP visit today at 08:15 that he missed |
| Anna Weiß | Employee | Cannot book counseling (BR-01) |
| Jana Novak | Reception | Day list and patient desk |
| Dr. Samir Haddad | Physician | Own day list |
| Petra Klein | Nurse | Own day list |
| Eva Lindgren | Psychologist | Own day list; records counseling attendance |
| Tobias Brandt | DPO | Access log |

## Suggested demo script (about 7 minutes)

1. **R01:** Open the app → *Sign in with your university account* → the simulated university page. Choose **Lena**.
2. **R05 / R08:** *Book*: types, days, slots. Switch **DE/EN**.
3. **R06:** Pick a slot → *Book* → rejected: Lena already has 2 upcoming appointments (BR-02).
4. **R10 [modified]:** *My appointments* → *Cancel* tomorrow's nurse visit → late-cancellation warning → confirm → strike recorded.
5. **R09:** *Change* the appointment in 3 days → pick a new time.
6. **R03 / R20 / R12:** Sign out → **Jana Novak** → *Day list*. Counseling is shown only as "🔒 Booked". Mark **Max Bauer 08:15** as **No-show**. Appointments that have not started have no buttons.
7. **R13:** Sign out → **Max Bauer**: online booking is paused (2 strikes).
8. **R16 / R17 / R22:** Sign out → **Jana Novak** → *Patient desk* → search `Bauer` → Max's strikes and block are shown → book a General slot today (no 2-hour minimum) → the timer shows how long the booking took. Counseling cannot be selected (BR-07).
9. **R18 / R19:** On the patient desk, search `Schmidt` → *Move* the appointment in 3 days; *Cancel* tomorrow's one → late warning.
10. **R21 / R03:** Sign out → **Dr. Haddad** → *My day list*: only his own appointments, with reasons for visit (📞 marks reception bookings). Then **Eva Lindgren**: she records counseling attendance.
11. **R11 [modified]:** *Demo tools → Clock & jobs → Run reminder job*, then *+1 hour* → *Outbox*: email and SMS with no appointment type or clinician (BR-05).
12. **R04:** Sign out → **Tobias Brandt** → the access log contains the day-list views and the patient-desk bookings, moves and cancellations.
13. **R07:** *Demo tools → Load test → Run*.
14. **R02:** Footer "Data hosted in the EU" → *Privacy*.
15. **R13:** *Demo tools → Clock → +14 days*, sign in as Max → online booking works again.

## Files

```
index.html      page shell
styles.css      styles
js/config.js    business rules BR-01 … BR-07 as constants (mirrors SRS 5.5)
js/i18n.js      English / German texts for patient screens (R08)
js/core.js      booking logic, rules, reminders, patient search, access log
js/app.js       screens, demo tools, traceability panel
```

Requirement IDs appear in code comments and as `data-req="Rxx"` attributes on the UI elements.

## What is simulated

| Real system | Prototype |
|---|---|
| University identity service | Account picker on a page styled as the university sign-in |
| Mail relay / SMS gateway | Outbox list |
| Server, database, EU hosting | Browser memory + localStorage; EU hosting shown in footer and privacy notice |
| Server load test | Client-side simulation of 300 concurrent patients |
| R22 timing with trained receptionists | Timer from the patient search to the booking confirmation |
