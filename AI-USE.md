# AI Usage Log

This file records all use of AI tools for Milestone 1. Each team member adds their own entries below.

## Tools used

| Tool | Model | Used for |
|---|---|---|
| Claude (claude.ai, agent mode) | Claude Opus 5.5 | Drafting the SRS and generating the prototype |

## Log

### Session 1 – 24 Nov 2026 – SRS draft and prototype (Claude)

**Input given to the AI:** the case description (*Case – ClinicBook.pdf*), the milestone brief (*Milestone 1*), the Lecture 7 SRS template slides and the Lecture 8 PDRE slides.

**Prompts (summary):**
1. Attached the case and the milestone brief and asked for help with the milestone. The AI asked which deliverables we wanted (we chose: SRS + prototype + README + AI-USE), asked for the template and PDRE slides, and asked about the prototype technology.
2. We attached the Lecture 7 and Lecture 8 slides. We were unsure which prototype type was expected; the AI recommended a static HTML/JavaScript web app with simulated external systems, because it needs no installation for the instructor and TA.

**What the AI produced:**
| Output | Details |
|---|---|
| Values for the case's "deliberately left open" items | Opening hours, appointment types and durations, booking/cancellation rules, no-show policy, data visibility, MediDesk exchange, reminder channels, languages, volumes, budget and deadline (SRS 2.4, 2.5, 5.5) |
| `M1/SRS.md` | IEEE template structure (Lecture 7); 5 features, 15 requirements (10 FR, 3 NFR, 2 C); business rules BR-01–BR-06; acceptance criteria; traceability matrix; PDRE review (Appendix B) |
| `M1/prototype/` | HTML/CSS/JS prototype (≈ 1,100 lines), demo tools, traceability panel |
| `README.md`, `M1/prototype/README.md` | Run instructions and demo script |

**How the AI checked its work:** it ran the prototype in a headless browser (Playwright + Chrome) through a scripted walkthrough of R01–R15. All checks passed with no JavaScript errors. The walkthrough found one defect, which was fixed: on the first clock move, the reminder job sent 55 reminders for seed appointments.

**Things the team must review (AI assumptions):**
- All figures marked as estimates (4 h of phone time, 18 % no-shows, EUR 80,000 budget, go-live 1 March 2027, 19,000 users) were **invented** to fill the case's open items. They are not from the case.
- Invented names: Dr. Lea Hoffmann, Nurse Petra Klein, demo patients.
- The policy choices (no-show limit 2 strikes / 90 days, 14-day block, 24 h cancellation, counseling for students only, reception does not see counseling patients' names).
- The "draft v0.1" requirements in Appendix B are illustrative before/after examples written by the AI to show the PDRE review. The team should replace them with, or confirm them against, its own drafts.

---

### Session 2 – 30 Nov 2026 – SRS rewrite by the team

The team rewrote and shortened `M1/SRS.md` itself before the Milestone 1 deadline (commit "Update M1 SRS"). This shortened version is the one graded for Iteration 1 and the base for Milestone 2. _(Team: add here which tool, if any, was used for this rewrite.)_

---

# Milestone 2

### Session 3 – 5 Dec 2026 – Iteration 2 SRS and prototype (Claude)

**Tool / model:** Claude (claude.ai, agent mode), Claude Opus 5.5

**Input given to the AI:** the Milestone 2 brief, the `Itr1` branch of this repository (the team's Iteration 1 SRS and the prototype), and the case description.

**Prompts (summary):**
1. Attached the Milestone 2 brief. The AI read the `Itr1` SRS, listed its inconsistencies, and proposed three options for the feature to remove and for F6. The team chose: **remove F5 (Staff Schedule and MediDesk sync), add F6 Reception Desk and Staff Day Lists**.
2. "Okay do it": the AI produced the Iteration 2 files.

**What the AI produced:**
| Output | Details |
|---|---|
| `M2/SRS.md` | Edited from the `Itr1` SRS. [deleted] R14, R15 (F5); [new] R16–R22 (F6); [modified] R10, R11, R12; new BR-07; inconsistencies fixed; case sources, traceability table and acceptance criteria added. Every change is justified in Appendix B.2. |
| `M2/prototype/` | Copy of the Iteration 1 prototype, updated: MediDesk view removed; reception Patient desk (R16–R19, R22), reception Day list (R20) and clinician My day list (R21) added; R10–R12 updated; traceability panel shows R01–R22 with tags. |
| `M2/prototype/README.md` | Changes since Iteration 1, run instructions and demo script |

**How the AI checked its work:**
- A script compared every requirement in `M2/SRS.md` with the `Itr1` text. Untagged requirements are word-for-word identical, `[deleted]` ones keep their original text, and every changed one is tagged `[modified]`.
- A headless-browser walkthrough (Playwright + Chrome) ran 41 checks covering every active requirement and the removal of F5. All passed with no JavaScript errors.
- The checks found one data problem, which was fixed: demo "background" patients had more upcoming appointments than BR-02 allows.

**Things the team must review:**
- The choice of removed feature (F5) and its justification (MediDesk interface undecided, fixed budget).
- The new rule BR-07 (reception books General and Nurse only, no 2-hour minimum, blocks do not apply).
- The R22 target (60 s in 90 % of phone bookings).

---

### Session 4 – _date_ – _member name_

**Tool / model:**
**Prompt(s):**
**Output used (files/sections):**
**What we changed or verified ourselves:**
