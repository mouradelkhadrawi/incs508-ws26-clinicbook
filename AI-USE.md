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

### Session 2 – _date_ – _member name_

**Tool / model:**
**Prompt(s):**
**Output used (files/sections):**
**What we changed or verified ourselves:**
