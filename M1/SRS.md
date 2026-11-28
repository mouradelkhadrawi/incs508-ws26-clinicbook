# Software Requirements Specification

## for

# ClinicBook – Online Appointment Booking for the University Health Center

**Version 1.0 approved**
**Prepared by:** Team ClinicBook (see `README.md` for members)
**Organization:** German International University – INCS508 Requirements Engineering, Winter 2026
**Date created:** 24 November 2026

---

## Table of Contents

- [Revision History](#revision-history)
- [1. Introduction](#1-introduction)
  - [1.1 Purpose](#11-purpose)
  - [1.2 Document Conventions](#12-document-conventions)
  - [1.3 Intended Audience and Reading Suggestions](#13-intended-audience-and-reading-suggestions)
  - [1.4 Product Scope](#14-product-scope)
  - [1.5 References](#15-references)
- [2. Overall Description](#2-overall-description)
  - [2.1 Product Perspective](#21-product-perspective)
  - [2.2 Product Functions](#22-product-functions)
  - [2.3 User Classes and Characteristics](#23-user-classes-and-characteristics)
  - [2.4 Operating Environment](#24-operating-environment)
  - [2.5 Design and Implementation Constraints](#25-design-and-implementation-constraints)
  - [2.6 User Documentation](#26-user-documentation)
  - [2.7 Assumptions and Dependencies](#27-assumptions-and-dependencies)
- [3. External Interface Requirements](#3-external-interface-requirements)
- [4. System Features](#4-system-features)
  - [F1 Secure Sign-in and Confidentiality](#f1--secure-sign-in-and-confidentiality)
  - [F2 Find and Book an Appointment](#f2--find-and-book-an-appointment)
  - [F3 Change and Cancel an Appointment](#f3--change-and-cancel-an-appointment)
  - [F4 Reminders and No-show Handling](#f4--reminders-and-no-show-handling)
  - [F5 Staff Schedule and Practice-System Synchronization](#f5--staff-schedule-and-practice-system-synchronization)
- [5. Other Nonfunctional Requirements](#5-other-nonfunctional-requirements)
  - [5.5 Business Rules (BR-01 – BR-06)](#55-business-rules)
- [6. Other Requirements – Traceability](#6-other-requirements--traceability)
- [Appendix A: Glossary](#appendix-a-glossary)
- [Appendix B: Analysis Models – PDRE Review](#appendix-b-analysis-models--pdre-review)
- [Appendix C: To Be Determined List](#appendix-c-to-be-determined-list)

---

## Revision History

| Name | Date | Reason For Changes | Version |
|---|---|---|---|
| Team ClinicBook | 20 Nov 2026 | First draft: 7 candidate features, 23 draft requirements | 0.1 |
| Team ClinicBook | 23 Nov 2026 | PDRE review (Appendix B): split, merged and removed requirements; business rules moved to 5.5 | 0.2 |
| Team ClinicBook | 24 Nov 2026 | Reduced to 5 features / 15 requirements; traceability to case and prototype added | 1.0 |

---

## 1. Introduction

### 1.1 Purpose

This SRS specifies **ClinicBook, release 1.0 (MVP)**: an online system that lets students and university employees book, change and cancel appointments at the University Health Center (UHC), and that gives UHC staff the schedule views they need. It covers exactly five features (F1–F5) and fifteen requirements (R01–R15). Medical records, prescriptions, billing and video consultations are outside this release (see 1.4).

### 1.2 Document Conventions

| Convention | Meaning |
|---|---|
| **F1–F5** | System features, ordered by priority (F1 highest). |
| **R01–R15** | The only numbered requirements in this release. Each one has exactly one feature and one type. |
| **FR / NFR / C** | Functional requirement / Non-functional requirement / Constraint. |
| **BR-01 – BR-06** | Business rules in Section 5.5. They hold the values (hours, limits, durations, visibility) that requirements refer to, so each value exists in one place only (PDRE: DRY, avoids *Shotgun Surgery*). They are *not* additional requirements. |
| **BG1–BG4** | Business goals copied from the case description. |
| **"shall"** | Mandatory, verifiable behaviour. |
| **Acceptance** | "Given / When / Then" criteria under each requirement, used for testing and for the prototype demo. |
| **Prototype tag** | Every requirement is shown in the prototype with a badge such as `R06`; Section 6 maps each requirement to a screen. |

**PDRE (Principle-Driven Requirements Engineering).** Every requirement was checked against SOLID (S, O, L, I, D) and the DYK set (DRY, YAGNI, KISS) and against the business smells from Lecture 8. Appendix B records the smells we found in our drafts and how we fixed them.

### 1.3 Intended Audience and Reading Suggestions

| Reader | Read first |
|---|---|
| Dr. Kessler (client) | 1.4, 2.2, Section 4 feature descriptions, 6 |
| Developers and testers | 3, 4 (requirements and acceptance criteria), 5.5 |
| Mr. Brandt (DPO) | F1, BR-05, R11 |
| Mr. Wagner (University IT) | R01, R15, Section 3 |
| Instructor / TA | 6 (traceability to case and prototype), Appendix B |

### 1.4 Product Scope

ClinicBook replaces most phone bookings with self-service online booking. The table below shows how the scope supports the business goals (BG) in the case, and the measures for "success one year after go-live" agreed with Dr. Kessler (answer to the case's first question 6).

| Goal (from case) | Success measure one year after go-live | Supported by |
|---|---|---|
| BG1 – Less reception phone time for booking | Reception booking-call time reduced by at least 50 % compared with the 2026 baseline (about 4 h per day) | F2, F3, F5 |
| BG2 – Fewer appointments not attended | No-show rate down from about 18 % to 8 % or less | F3, F4 |
| BG3 – Patients book without calling | At least 60 % of all appointments booked online | F2, F3 |
| BG4 – Confidentiality at least as good as today | Zero reportable data-protection incidents; DPO sign-off before go-live | F1, R11 |

**In scope (release 1.0):** booking, changing and cancelling appointments; viewing free slots; reminders; no-show handling; reception schedule view; calendar exchange with MediDesk.

**Out of scope (YAGNI, product backlog):** medical records, prescriptions, billing, video consultations, waiting lists, a separate clinician calendar inside ClinicBook (clinicians keep working in MediDesk, see R15), a native mobile app, languages other than English and German.

### 1.5 References

1. *Requirements Engineering – Case Study: ClinicBook*, INCS508, GIU, Winter 2026.
2. *Requirements Engineering Project – Milestone 1*, INCS508, GIU, Winter 2026.
3. Lecture 7 – *IEEE SRS Document*, Dr. John Zaki.
4. Lecture 8 – *Principle-Driven Requirements Engineering (PDRE)*, Dr. John Zaki.
5. IEEE Std 830-1998 / ISO/IEC/IEEE 29148:2018, requirements specification.
6. Regulation (EU) 2016/679 (GDPR), in particular Art. 9 (health data), and the German Federal Data Protection Act (BDSG).

---

## 2. Overall Description

### 2.1 Product Perspective

ClinicBook is a new, web-based system. It sits between the patients and the UHC's existing practice management system, **MediDesk**, which stays the master of clinician calendars and medical records.

```
 Patients (students / employees)          UHC staff
        │  browser                    │ browser            │ MediDesk client
        ▼                             ▼                    ▼
 ┌──────────────────────────────────────────┐   calendar   ┌───────────┐
 │                ClinicBook                │◄────────────►│ MediDesk  │
 │  booking · schedules · reminders · logs  │  (R15, 3.3)  │ (existing)│
 └──────────────────────────────────────────┘              └───────────┘
        │ sign-in (R01, 3.3)        │ email / SMS (R11, 3.4)
        ▼                           ▼
 University Identity Service    University mail relay / SMS gateway
```

**Today's process (answer to case question 1).** Patients phone during a one-hour morning window (08:00–09:00) or walk in. The line is overloaded in the first minutes, many callers give up, and the reception team spends about four hours per day on booking calls. There are no reminders, and about 18 % of booked appointments are not attended (case question 3): today nothing happens after a no-show, and the slot is simply lost.

### 2.2 Product Functions

| Feature | Priority | Summary | Requirements |
|---|---|---|---|
| **F1** Secure sign-in and confidentiality | 1 – High | University sign-in; each user class sees only its own data; access is logged | R01–R04 |
| **F2** Find and book an appointment | 2 – High | Patients see free slots and book them, quickly, in English or German | R05–R08 |
| **F3** Change and cancel an appointment | 3 – High | Patients move or cancel bookings online, so slots are released | R09–R10 |
| **F4** Reminders and no-show handling | 4 – High | Reminders before each appointment; attendance recording; temporary online-booking block | R11–R13 |
| **F5** Staff schedule and practice-system synchronization | 5 – Medium-High | Reception day schedule; calendar consistency with MediDesk | R14–R15 |

**Why these five.** We ranked the client's needs by how directly they serve BG1–BG4 and by what the MVP cannot run without. F1 comes first because without sign-in and confidentiality the system may not process health data at all (case constraints). F2 and F3 are the core self-service functions (BG1, BG3). F4 targets BG2 directly. F5 makes the system usable by staff and keeps MediDesk consistent. Candidate features we dropped are listed in Appendix B.

### 2.3 User Classes and Characteristics

| User class | Members (from case) | Characteristics and needs |
|---|---|---|
| **Patient – Student** | About 16,000 enrolled students | Mobile-first and often non-German-speaking (international students). May book all three appointment types (BR-01). |
| **Patient – Employee** | About 3,000 university employees | Book general and nurse appointments only (BR-01). |
| **Reception** | Ms. Jana Novak (lead) and team (3 people) | Daily power users; still handle phone and walk-in patients; check patients in and record no-shows for general and nurse appointments. |
| **Clinician** | Dr. Samir Haddad, Dr. Lea Hoffmann (part-time physician), Nurse Petra Klein, Ms. Eva Lindgren (psychologist) | Work in MediDesk all day; want new bookings to appear there. The psychologist records attendance for counseling herself (BR-04). |
| **Data protection officer** | Mr. Tobias Brandt | Audits who accessed which appointment. Does not need appointment content. |
| **Client / administrator** | Dr. Miriam Kessler | Owns the budget and the business rules (Section 5.5). |
| **IT integration** | Mr. Felix Wagner | Owns the identity service and the integration with MediDesk. |
| **Patient representative** | Ms. Aylin Demir (student union) | Represents fairness and accessibility for students. |

**Stakeholder conflicts and how this SRS resolves them (answer to case question 5):**

| Conflict | Between | Resolution in this SRS |
|---|---|---|
| Hard penalties for no-shows vs. fair access to care | Dr. Kessler ↔ Ms. Demir | A no-show limit blocks **online** booking for only 14 days; phone and walk-in stay available; strikes expire after 90 days (BR-04, R13). |
| Reception wants to see everything to help callers vs. counseling confidentiality | Ms. Novak ↔ Ms. Lindgren, Mr. Brandt | Reception sees counseling slots only as "booked", with no name; counseling patients check in with the psychologist (BR-05, R03). |
| Physicians want the reason for visit vs. data minimisation | Dr. Haddad ↔ Mr. Brandt | The reason is optional, limited to 200 characters and visible only to the assigned clinician (BR-05, R06). |
| Full real-time integration vs. fixed budget | Mr. Wagner ↔ Dr. Kessler | Calendar exchange only, no medical-record access, with time limits instead of "real time" (R15). |

### 2.4 Operating Environment

- Patients and staff use a current web browser (Chrome, Firefox, Safari, Edge; last two versions) on desktop or smartphone (screen width of 360 px or more).
- Hosted by University IT in an EU data centre (R02).
- **Expected volumes:** about 19,000 eligible users; about 120 appointments per day on average and up to 250 on peak days. **Peak periods:** the first three weeks of each semester (October, April) and flu season (November–February). Peak concurrency: 300 patients at the same time (R07).

### 2.5 Design and Implementation Constraints

- Sign-in through the existing university account (R01).
- Processing of health-related data under GDPR Art. 9 / BDSG (R02).
- **Budget:** fixed at EUR 80,000 for financial year 2027, covering development, MediDesk integration and the first year of hosting. **Deadline:** go-live on 1 March 2027, before the summer semester peak. These project constraints limit the scope to the five features in this SRS.

### 2.6 User Documentation

- A one-page online help for patients (English and German) inside the system.
- A short quick-reference guide for reception and clinicians, plus one hour of training before go-live.

### 2.7 Assumptions and Dependencies

- **A1:** MediDesk offers an interface for reading and writing calendar entries (to be confirmed, Appendix C, TBD-1).
- **A2:** The university identity service tells ClinicBook whether a user is a student or an employee (needed for BR-01).
- **A3:** Patients have a university email address. A mobile number is optional and given by the patient.
- **A4:** Baseline figures in 1.4 and 2.1 (four hours of phone time, 18 % no-shows) were estimated with Dr. Kessler and Ms. Novak and will be confirmed from 2026 records (TBD-3).

---

## 3. External Interface Requirements

Concrete systems, protocols and vendors are named **only in this section**, so that the requirements in Section 4 depend on stable business abstractions (PDRE: Dependency Inversion). Changing a vendor changes this section, not the requirements.

### 3.1 User Interfaces

- A responsive web interface. Patient screens: *Book*, *My appointments*, *Settings* (language and reminder channel). Staff screens: *Day schedule* (reception), *Attendance* (psychologist), *Access log* (DPO).
- Each patient screen has an English/German language switch (R08).
- Accessibility target: WCAG 2.1 level AA.

### 3.2 Hardware Interfaces

None. ClinicBook needs no special hardware.

### 3.3 Software Interfaces

| Interface | Abstract name used in requirements | Concrete system (this release) |
|---|---|---|
| **Identity interface** | "university single sign-on service" | University Identity Service (Shibboleth, SAML 2.0) providing the attributes *name, university ID, email, affiliation = student / employee* |
| **Practice-system interface** | "the clinic's practice management system" | MediDesk calendar interface: read clinician availability and blocked time; create, move and delete appointment entries. Exchange format to be confirmed (TBD-1). ClinicBook never reads medical records. |

### 3.4 Communications Interfaces

| Channel | Use | Concrete service |
|---|---|---|
| **Email** (default channel) | Booking confirmations, reminders | University mail relay, sending to the patient's university address |
| **SMS** (opt-in channel) | Reminders | Contracted SMS gateway (EU-based), sending to a mobile number entered by the patient |
| **HTTPS** | All browser and system traffic | TLS 1.2 or higher |

"Preferred notification channel" in the requirements means the channel the patient selected in *Settings* (email by default).

---

## 4. System Features

Each feature lists its description and priority, the stimulus/response sequence, and its requirements. Each requirement has a type, a source in the case description (traceability), and acceptance criteria.

### F1 – Secure Sign-in and Confidentiality

**4.1.1 Description and Priority.** Only authorised university members can use ClinicBook, and each user class sees only the data it needs. **Priority: High (1).** Goals: BG4. Case sources: constraints "log in using their existing university account" and "health-related data about identifiable people"; open item "which data each user group may see".

**4.1.2 Stimulus / Response.**
1. A user opens ClinicBook → the system redirects to university sign-in.
2. The user signs in → the system opens the start screen for that user's class.
3. A staff member opens a schedule → the system shows only the fields that BR-05 grants to that class and records the access.

**4.1.3 Requirements.**

| ID | Type | Requirement |
|---|---|---|
| **R01** | C | Patients and staff shall sign in to ClinicBook only through the university single sign-on service (3.3). ClinicBook shall not create its own user accounts or store passwords. |
| **R02** | C | ClinicBook shall process personal and appointment data in compliance with the GDPR (Art. 9) and the BDSG, and shall store and process all such data only within the European Union. |
| **R03** | FR | The system shall show each user class only the appointment data that BR-05 grants to that class. |
| **R04** | NFR (security) | Every time a staff member views or changes an appointment, the system shall record the user, role, time, appointment ID and action in an access log. The log shall not be editable, shall be kept for 12 months, and shall be viewable only by the DPO role. |

**Acceptance.**
- **R01:** *Given* a visitor who is not signed in, *when* they open any ClinicBook page, *then* they are sent to university sign-in, and no ClinicBook password field exists.
- **R02:** *Given* the deployment, *when* the DPO reviews the hosting contract and data-flow record, *then* every component that stores data is located in the EU, and a GDPR Art. 9 record of processing exists.
- **R03:** *Given* a counseling appointment, *when* reception opens the day schedule, *then* it shows "Booked" with no patient name and no reason. *When* the psychologist opens it, *then* she sees the name and the reason.
- **R04:** *Given* reception opens appointment A-17, *when* the DPO opens the access log, *then* one entry shows the user, the role "Reception", the time, A-17 and "view". No other role can open the log.

### F2 – Find and Book an Appointment

**4.2.1 Description and Priority.** Patients find a free, suitable slot and book it themselves, also at peak times. **Priority: High (2).** Goals: BG1, BG3. Case sources: scope "booking appointments" and "viewing available appointment slots"; problem "phone line overloaded … callers give up"; open items "appointment types and durations", "supported languages", "expected volumes and peak periods".

**4.2.2 Stimulus / Response.**
1. The patient selects an appointment type → the system lists the types the patient may book (BR-01).
2. The patient picks a day (and optionally a clinician) → the system shows free slots in the booking window (BR-02).
3. The patient selects a slot, optionally enters a reason, and confirms → the system books it, shows a confirmation, and the slot disappears for everyone else.

**4.2.3 Requirements.**

| ID | Type | Requirement |
|---|---|---|
| **R05** | FR | A signed-in patient shall be able to view the free slots of any appointment type they may book under BR-01, within the booking window of BR-02, for a selected day and, optionally, a selected clinician. |
| **R06** | FR | A patient shall be able to book one free slot, optionally adding a reason for visit of up to 200 characters. The system shall confirm the booking on screen and stop offering the slot to other patients immediately. If the booking would break BR-02, the system shall reject it and state which limit applies. |
| **R07** | NFR (performance) | With 300 patients using ClinicBook at the same time, 95 % of slot searches (R05) and bookings (R06) shall complete within 2 seconds. |
| **R08** | NFR (usability) | All patient screens shall be available in English and German. The patient shall be able to switch language on any screen, and ClinicBook shall keep the chosen language for later visits and for reminders (R11). |

**Acceptance.**
- **R05:** *Given* an employee, *when* they open *Book*, *then* "Counseling session" is not offered. *Given* a student, *when* they choose "General consultation" and a day, *then* only unbooked slots between now + 2 h and now + 14 days are listed.
- **R06:** *Given* two patients viewing the same slot, *when* both press *Book*, *then* exactly one booking succeeds and the other patient is told that the slot is no longer free. *Given* a patient with 2 upcoming appointments, *when* they try a third, *then* the booking is rejected with a message citing the limit of 2.
- **R07:** *Given* a load test with 300 virtual patients, *when* they search and book for 10 minutes, *then* the 95th-percentile response time is 2 s or less.
- **R08:** *Given* a patient on any screen, *when* they select "DE", *then* all labels and messages appear in German, and German stays selected after signing in again.

### F3 – Change and Cancel an Appointment

**4.3.1 Description and Priority.** Patients who cannot attend move or cancel online, which releases the slot for others instead of leaving it empty. **Priority: High (3).** Goals: BG2, BG3. Case sources: scope "changing, and canceling appointments"; problem "booked appointments are not attended, resulting in lost slots"; open item "booking and cancellation rules".

**4.3.2 Stimulus / Response.**
1. The patient opens *My appointments* → the system lists their upcoming appointments.
2. The patient selects *Change* → the system offers free slots of the same type. The patient picks one → the system moves the booking and frees the old slot.
3. The patient selects *Cancel* → the system warns if the cancellation counts as late (BR-03). The patient confirms → the system cancels the appointment and frees the slot.

**4.3.3 Requirements.**

| ID | Type | Requirement |
|---|---|---|
| **R09** | FR | A patient shall be able to move an upcoming appointment to another free slot of the same appointment type while BR-03 allows a change. The old slot shall become free for others immediately. |
| **R10** | FR | A patient shall be able to cancel an upcoming appointment online at any time before it starts. The slot shall become free for others immediately, and a cancellation that BR-03 defines as late shall be recorded as a strike under BR-04. |

**Acceptance.**
- **R09:** *Given* an appointment 3 days ahead, *when* the patient moves it to another slot, *then* the new slot shows as booked and the old slot is offered again. *Given* an appointment 10 hours ahead, *then* *Change* is disabled with the BR-03 reason.
- **R10:** *Given* an appointment 10 hours ahead, *when* the patient cancels, *then* a late-cancellation warning is shown first, the slot is freed, and one strike is recorded.

### F4 – Reminders and No-show Handling

**4.4.1 Description and Priority.** Reminders reduce forgotten appointments. Recorded no-shows lead to a short, fair online-booking block. **Priority: High (4).** Goals: BG2 (and BG4 for reminder content). Case sources: scope "sending appointment reminders"; open items "reminder channels" and "how no-shows are handled"; case question 3.

**4.4.2 Stimulus / Response.**
1. An appointment is 24 hours away → the system sends a reminder on the patient's preferred channel.
2. An appointment has started → the responsible staff role marks it *Attended* or *No-show*.
3. A patient reaches the no-show limit → the system blocks online booking for that patient and explains how to book by phone.

**4.4.3 Requirements.**

| ID | Type | Requirement |
|---|---|---|
| **R11** | FR | The system shall send each patient a reminder 24 hours before each appointment, on the patient's preferred notification channel (3.4). The reminder shall include a link to cancel (R10), and its content shall follow BR-05. |
| **R12** | FR | For each appointment that has started, the staff role responsible under BR-04 shall be able to mark the appointment as "Attended" or "No-show". |
| **R13** | FR | When a patient reaches the no-show limit of BR-04, the system shall block that patient from booking online for the period set in BR-04, show the reason and the UHC phone number on the booking screen, and lift the block automatically when the period ends. |

**Acceptance.**
- **R11:** *Given* a counseling appointment tomorrow at 10:00 and SMS as the preferred channel, *when* it is 10:00 today, *then* one SMS is sent that contains the date, time, UHC address and cancel link, but not the words "counseling" or the clinician's name.
- **R12:** *Given* a general consultation that started 20 minutes ago, *when* reception selects *No-show*, *then* the appointment status changes and one strike is recorded. Reception cannot mark a counseling appointment.
- **R13:** *Given* a patient with one strike in the last 90 days, *when* a second strike is recorded, *then* *Book* shows a blocked message with the UHC phone number for 14 days, after which booking works again without staff action.

### F5 – Staff Schedule and Practice-System Synchronization

**4.5.1 Description and Priority.** Reception sees the whole day at a glance, and clinicians keep working in MediDesk, which always shows the current bookings. **Priority: Medium-High (5).** Goals: BG1. Case sources: scope "reception and clinician views of the schedule"; "UHC expects ClinicBook to work with MediDesk in some way"; open item "how ClinicBook and MediDesk exchange data".

**4.5.2 Stimulus / Response.**
1. Reception opens *Day schedule* and picks a day → the system shows each clinician's appointments with the fields BR-05 allows.
2. A patient books, changes or cancels → the change appears in the clinician's calendar in the practice management system.
3. A clinician blocks time in the practice management system → ClinicBook stops offering those slots.

**4.5.3 Requirements.**

| ID | Type | Requirement |
|---|---|---|
| **R14** | FR | Reception staff shall be able to view a day schedule of all UHC clinicians for any day in the booking window, with each appointment showing only the data BR-05 grants to reception. |
| **R15** | FR | ClinicBook shall keep clinician calendars consistent with the clinic's practice management system (3.3). Bookings, changes and cancellations made in ClinicBook shall appear in the clinician's calendar within 1 minute, and time a clinician blocks in that calendar shall stop being offered in ClinicBook within 5 minutes. |

**Acceptance.**
- **R14:** *Given* today's date, *when* reception opens *Day schedule*, *then* one column per clinician on duty lists booked and free slots, and selecting another day within 14 days shows that day.
- **R15:** *Given* a new booking with Dr. Haddad at 11:00, *when* 1 minute has passed, *then* the entry is in his practice-system calendar. *Given* Dr. Haddad blocks 14:00–15:00 in the practice system, *when* 5 minutes have passed, *then* no patient is offered slots in that period.

---

## 5. Other Nonfunctional Requirements

The numbered non-functional requirements and constraints are part of the features above: **R07** (performance), **R08** (usability), **R04** (security), and **R01** and **R02** (constraints). This section holds the business rules those requirements refer to and adds no new numbered requirements.

### 5.1 Performance Requirements
See **R07**.

### 5.2 Safety Requirements
ClinicBook is not for emergencies. Every patient screen shows: *"In an emergency call 112. For urgent problems today, come to the UHC during opening hours."* (Informational text, part of the user interface in 3.1.)

### 5.3 Security Requirements
See **R01**, **R02**, **R03**, **R04** and BR-05.

### 5.4 Software Quality Attributes
See **R08**, and WCAG 2.1 AA in 3.1.

### 5.5 Business Rules

Business rules are owned by Dr. Kessler. Each value lives here once. Requirements say "under BR-0x" instead of repeating numbers, so a policy change is a single edit plus one revision-history line (PDRE: DRY + D + O; avoids *Shotgun Surgery*). New appointment types or channels are added as rows, without rewriting signed requirements (Open/Closed).

**BR-01 – Appointment types and eligibility** (case question 2)

| Appointment type | Provider | Duration | May be booked online by |
|---|---|---|---|
| General consultation | General physician (Dr. Haddad, Dr. Hoffmann) | 15 min | Students and employees |
| Nurse service (vaccination, blood pressure, wound check) | Nurse (Petra Klein) | 15 min | Students and employees |
| Counseling session | Psychologist (Ms. Lindgren) | 50 min (60-min slot) | Enrolled students only |

*Employees are referred to the university's Employee Assistance Programme for counseling. Liskov fix: see Appendix B, L.*

**BR-02 – Booking limits**

| Rule | Value |
|---|---|
| Earliest bookable slot | 2 hours from now |
| Latest bookable slot | 14 calendar days from today |
| Maximum upcoming appointments per patient | 2 in total, at most 1 per appointment type |

**BR-03 – Changing and cancelling** (first match wins)

| Action | Time before start | Allowed online? | Counts as late? |
|---|---|---|---|
| Change (move) | 24 h or more | Yes | No |
| Change (move) | Less than 24 h | No (cancel instead) | – |
| Cancel | 24 h or more | Yes | No |
| Cancel | Less than 24 h | Yes | **Yes** (late cancellation) |

**BR-04 – Attendance and no-shows** (case question 3)

| Rule | Value |
|---|---|
| Who marks attendance | Reception for general and nurse appointments; the psychologist for counseling sessions |
| When "No-show" may be marked | From 15 minutes after the start time |
| What counts as a strike | One no-show or one late cancellation (BR-03) |
| No-show limit | 2 strikes within the last 90 days |
| Consequence | Online booking blocked for 14 days; phone and walk-in booking stay available |
| Expiry | A strike expires 90 days after it was recorded |

**BR-05 – Data visibility** (case question 4; ✓ = visible, – = not visible)

| Data item | Patient | Reception | Physician / Nurse | Psychologist | DPO |
|---|---|---|---|---|---|
| Own appointments, all fields | ✓ (own only) | – | – | – | – |
| Date, time, clinician of general / nurse appointments | – | ✓ | ✓ (own) | – | – |
| Patient name and university ID, general / nurse | – | ✓ | ✓ (own) | – | – |
| Counseling appointment: time slot | – | ✓ shown as "Booked" | – | ✓ | – |
| Counseling appointment: patient name and ID | – | – | – | ✓ | – |
| Reason for visit | ✓ (own) | – | ✓ (own patients) | ✓ (own patients) | – |
| Strike count / booking block | ✓ (own) | ✓ | – | – | – |
| Access log | – | – | – | – | ✓ |
| **Reminder content** (R11) | Date, time, UHC address, cancel link only. No appointment type, clinician or reason. | | | | |

**BR-06 – Opening hours and slot grid**

| Rule | Value |
|---|---|
| Opening hours | Mon–Thu 08:00–16:00, Fri 08:00–13:00; closed on weekends and Berlin public holidays |
| Physicians | Dr. Haddad Mon–Fri; Dr. Hoffmann Tue and Thu |
| Nurse | Mon–Fri |
| Psychologist | Mon–Thu, 09:00–15:00 |
| Slots | Generated from opening hours and appointment durations (BR-01), minus time blocked in the practice management system (R15) |

---

## 6. Other Requirements – Traceability

**Requirement → feature → case → prototype.** Every row can be demonstrated in the prototype (`M1/prototype`, opened via `index.html`). The prototype also has a *Traceability* screen that opens the right screen for each requirement and highlights the element tagged with its ID.

| Req. | Type | Feature | Case source (traceability) | Goal | Stakeholder | Prototype: where | How to demonstrate |
|---|---|---|---|---|---|---|---|
| R01 | C | F1 | Constraint: existing university account | BG4 | Wagner | *Sign-in* screen (simulated SSO) | Open the app; only the "Sign in with university account" page appears, with no password stored in ClinicBook |
| R02 | C | F1 | Constraint: health-related data | BG4 | Brandt | Footer "Data hosted in the EU" plus *Privacy* dialog | Open *Privacy* from the footer |
| R03 | FR | F1 | Open item: which data each group may see | BG4 | Brandt, Lindgren | *Reception › Day schedule* vs. *Psychologist › My sessions* | Compare the same counseling slot in both roles |
| R04 | NFR | F1 | Constraint: health data; DPO | BG4 | Brandt | *DPO › Access log* | View a schedule as reception, then sign in as DPO |
| R05 | FR | F2 | Scope: viewing available slots | BG3 | Patients | *Patient › Book* | Choose a type and day; sign in as an employee to see counseling hidden |
| R06 | FR | F2 | Scope: booking | BG1, BG3 | Patients, Novak | *Patient › Book* → confirm dialog | Book a slot; try a 3rd booking to see the BR-02 rejection |
| R07 | NFR | F2 | Problem: phone line overloaded at peak | BG1, BG3 | Kessler, patients | *Demo tools › Load test (R07)* | Run the simulated test with 300 concurrent patients and read the p95 time and the double-booking count |
| R08 | NFR | F2 | Open item: supported languages | BG3 | Demir | EN/DE switch in the header | Switch to DE on any patient screen |
| R09 | FR | F3 | Scope: changing appointments | BG2, BG3 | Patients | *Patient › My appointments* → *Change* | Move an appointment; the old slot reappears in *Book* |
| R10 | FR | F3 | Scope: cancelling; open item: cancellation rules | BG2 | Patients, Kessler | *Patient › My appointments* → *Cancel* | Cancel an appointment less than 24 h ahead and see the late warning and strike |
| R11 | FR | F4 | Scope: reminders; open item: channels | BG2, BG4 | Kessler, Brandt | *Demo tools › Run reminder job* → *Outbox* | Run the job and read the email/SMS text |
| R12 | FR | F4 | Problem: appointments not attended | BG2 | Novak, Lindgren | *Reception › Day schedule* (Attended / No-show buttons) | Mark a past appointment as a no-show |
| R13 | FR | F4 | Open item: how no-shows are handled | BG2 | Kessler, Demir | *Patient › Book* blocked banner | Sign in as "Max Bauer" (one strike), add a no-show, and see the block |
| R14 | FR | F5 | Scope: reception view of schedule | BG1 | Novak | *Reception › Day schedule* | Change the day |
| R15 | FR | F5 | MediDesk integration (case) | BG1 | Haddad, Wagner | *Clinician › MediDesk calendar (simulated)* plus sync log | Book as a patient and see the entry in MediDesk; block time in MediDesk and see the slots disappear |

**Coverage check.** Features: 5 (F1–F5). Requirements: 15 (R01–R15). Types: 10 FR, 3 NFR, 2 C. Every requirement has one feature, one case source and one prototype demonstration. Every business goal is covered: BG1 (R06, R07, R14, R15), BG2 (R09–R13), BG3 (R05, R06, R08, R09), BG4 (R01–R04, R11).

---

## Appendix A: Glossary

| Term | Definition |
|---|---|
| **UHC** | University Health Center |
| **MediDesk** | The UHC's existing practice management system for medical records and clinician calendars |
| **Slot** | A bookable time interval for one clinician and one appointment type (BR-06) |
| **Strike** | A no-show or late cancellation recorded against a patient (BR-04) |
| **No-show** | A booked appointment that the patient did not attend and did not cancel |
| **Late cancellation** | A cancellation less than 24 h before the start (BR-03) |
| **Booking window** | From 2 h to 14 days ahead (BR-02) |
| **SSO** | Single sign-on through the university identity service |
| **DPO** | Data protection officer |
| **PDRE** | Principle-Driven Requirements Engineering |
| **MVP** | Minimum viable product, here release 1.0 |

---

## Appendix B: Analysis Models – PDRE Review

Our first draft (v0.1) had 7 candidate features and 23 draft requirements. We reviewed it with the PDRE principles and business smells from Lecture 8. This table records what we found and how v1.0 fixes it.

| Principle / smell | Before (draft v0.1) | After (v1.0) |
|---|---|---|
| **S – Single Responsibility** (*Large Business*) | "D-03: The patient shall be able to book, change and cancel appointments and receive reminders." Four needs and two owners in one requirement. | Split into R06 (book), R09 (change), R10 (cancel) and R11 (reminder), each testable on its own. |
| **O – Open/Closed** | "D-07: Patients can book a 15-minute GP appointment or a 50-minute counseling session." Adding the nurse later would have meant rewriting a signed requirement. | Types live in BR-01 as rows. R05 says "any appointment type they may book under BR-01". A new type is a new row. |
| **L – Liskov Substitution** (*penguin*) | Parent: "Every patient can book every appointment type online." Child: employee counseling, which the UHC does not offer, so it was a penguin. | BR-01 restricts counseling to students. Employees are referred to the Employee Assistance Programme, so no child breaks the parent. |
| **I – Interface Segregation** | "D-15: All staff shall have one dashboard showing all appointments, reasons, strike counts and the access log." | R03 + BR-05 give each class only its own data. R14 is reception's view, the DPO gets R04's log, and clinicians stay in MediDesk (R15). |
| **D – Dependency Inversion** | "D-11: Send an SMS via the Twilio API." "D-12: Read the MediDesk table `CAL_SLOTS`." | R11 says "preferred notification channel (3.4)" and R15 says "practice management system (3.3)". Vendors are named only in Section 3. |
| **KISS** (*Cyclomatic Complexity*) | "D-09: Patients should be able to cancel in reasonable time, and late cancellations may be penalised as appropriate unless the doctor agrees otherwise." | BR-03 as a first-match table with exact hours. R10 has a single reading. |
| **DRY** (*Duplicate Business*, *Shotgun Surgery*) | "24 hours" appeared in D-05, D-09, D-13 and D-14, and "14 days" in D-04 and D-16. | Each value appears once in BR-02/BR-03/BR-04. Requirements say "under BR-0x". |
| **YAGNI** (*Dead Business*) | D-19 AI symptom checker, D-20 video consultation, D-21 waiting list, D-22 a ClinicBook calendar for clinicians, D-23 interface in 6 languages. | Removed. Video consultations are out of scope per the case. No stakeholder asked for the others, and clinicians already have MediDesk. Kept: English and German (Berlin, international students). |
| **Feature Envy** | "D-14: Block a patient when the no-show steps of D-05, D-09 and the reception check-in of D-13 have all happened." | R13 owns its rule by referring to the business rule BR-04 only, not to other requirements' internals. |

**Candidate features not selected (prioritisation).** F6 "Walk-in queue display" (low impact on BG1–BG4, Kessler: "later"); F7 "Statistics dashboard for the client" (needed after go-live to measure success, but not needed to run the MVP, so it is moved to release 1.1).

---

## Appendix C: To Be Determined List

| ID | Item | Owner | Needed by |
|---|---|---|---|
| TBD-1 | Exact MediDesk calendar interface and exchange format (vendor API or HL7 FHIR *Appointment*/*Slot*) | Mr. Wagner and the MediDesk vendor | 15 Jan 2027 |
| TBD-2 | SMS gateway contract (EU-hosted) and cost per message within the budget | Dr. Kessler, Mr. Brandt | 15 Jan 2027 |
| TBD-3 | Confirmation of the baseline figures (phone time, no-show rate) from 2026 records | Ms. Novak | 31 Dec 2026 |
