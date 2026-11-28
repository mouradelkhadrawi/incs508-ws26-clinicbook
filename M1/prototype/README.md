# ClinicBook – Prototype (Milestone 1)

A vibe-coded, front-end-only prototype of ClinicBook. It demonstrates all five features (F1–F5) and all fifteen requirements (R01–R15) from `../SRS.md`. External systems (university sign-in, MediDesk, email/SMS) are **simulated** inside the page.

## How to run

**Option A, no installation:** open `index.html` in Chrome, Firefox, Edge or Safari (double-click the file).

**Option B, local web server:**
```bash
cd M1/prototype
python3 -m http.server 8000
# then open http://localhost:8000
```

**Option C, GitHub Pages:** *Settings → Pages → Branch `Itr1`, folder `/ (root)`*, then open `…/M1/prototype/`.

No build step and no dependencies: plain HTML, CSS and JavaScript.

## Demo tools (bottom-right button)

The dark **"Demo tools & traceability"** button is not part of ClinicBook. It helps the instructor and TA demonstrate the requirements:

| Tab | Use |
|---|---|
| **Traceability R01–R15** | One row per requirement. **Show** signs in as the right user, opens the right screen and highlights the element. *Show requirement tags* puts an `Rxx` badge on every traced element. |
| **Clock & jobs** | Simulated clock (+5 min, +1 h, +1 day, +14 days); run the reminder job (R11) and the MediDesk poll (R15); reset all data. |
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
| Jana Novak | Reception | Day schedule |
| Dr. Samir Haddad | Physician | Simulated MediDesk calendar |
| Eva Lindgren | Psychologist | Counseling sessions and MediDesk calendar |
| Tobias Brandt | DPO | Access log |

## Suggested 5-minute demo script

1. **R01:** Open the app → *Sign in with your university account* → the simulated university page. Choose **Lena**.
2. **R05 / R08:** *Book*: types, days, slots. Switch **DE/EN**.
3. **R06:** Pick a slot → *Book* → rejected: Lena already has 2 upcoming appointments (BR-02).
4. **R10:** *My appointments* → *Cancel* tomorrow's nurse visit → late-cancellation warning → confirm.
5. **R06:** *Book* → book a slot → confirmation.
6. **R09:** *My appointments* → *Change* the appointment in 3 days → pick a new time.
7. **R03 / R14 / R12:** Sign out → **Jana Novak**. Counseling is shown only as "🔒 Booked". Mark **Max Bauer 08:15** as **No-show**.
8. **R13:** Sign out → **Max Bauer**: online booking is paused (2 strikes). *Demo tools → Clock → +14 days* → block lifted.
9. **R03:** Sign out → **Eva Lindgren**: she sees names and reasons for her own sessions.
10. **R15:** Sign out → **Dr. Haddad** → MediDesk shows ClinicBook bookings. Block 14:00–15:00 → *+5 min* → synced. Those slots are no longer offered to patients.
11. **R11:** *Demo tools → Clock → Run reminder job*, then *+1 hour* → *Outbox*: email and SMS with no appointment type or clinician (BR-05).
12. **R04:** Sign out → **Tobias Brandt** → the access log contains every reception view and the no-show change.
13. **R07:** *Demo tools → Load test → Run*.
14. **R02:** Footer "Data hosted in the EU" → *Privacy*.

## Files

```
index.html      page shell
styles.css      styles
js/config.js    business rules BR-01 … BR-06 as constants (mirrors SRS 5.5)
js/i18n.js      English / German texts (R08)
js/core.js      booking logic, rules, reminders, MediDesk sync, access log
js/app.js       screens, demo tools, traceability panel
```

Requirement IDs appear in code comments and as `data-req="Rxx"` attributes on the UI elements.

## What is simulated

| Real system | Prototype |
|---|---|
| University identity service (SAML) | Account picker on a page styled as the university sign-in |
| MediDesk calendar interface | "MediDesk 7" view plus sync log; outbound sync immediate, inbound poll every 5 simulated minutes |
| Mail relay / SMS gateway | Outbox list |
| Server, database, EU hosting | Browser memory + localStorage; EU hosting shown in footer and privacy notice |
| Server load test | Client-side simulation of 300 concurrent patients |
