# **Software Requirements Specification**

# **for**

# **ClinicBook: Online Appointment Booking for the University Health Center**

**Table of Contents**

**Revision History**

**1\. Introduction**

**1.1 Purpose**

**1.2 Document Conventions**

**1.3 Intended Audience and Reading Suggestions**

**1.4 Product Scope**

**1.5 References**

**2\. Overall Description**

**2.1 Product Perspective**

**2.2 Product Functions**

**2.3 User Classes and Characteristics**

**2.4 Operating Environment**

**2.5 Design \&Implementation Constraints**

**2.6 User Documentation**

**2.7 Assumptions and Dependencies**

**3\. External Interface Requirements**

**3.1 User Interfaces**

**3.2 Hardware Interfaces**

**3.3 Software Interfaces**

**3.4 Communications Interfaces**

**4\. System Features**

**4.1 F1: Secure Sign-in and Confidentiality**

**4.2 F2: Find and Book an Appointment**

**4.3 F3: Change and Cancel an Appointment**

**4.4 F4: Reminders and No-show Handling**

**4.5 F5: Staff Schedule and Practice-System Synchronization**

**5\. Other Nonfunctional Requirements**

**5.1 Performance Requirements**

**5.2 Safety Requirements**

**5.3 Security Requirements**

**5.4 Software Quality Attributes**

**5.5 Business Rules**

**6\. Other Requirements: Traceability**

**Appendix A: Glossary**

**Appendix B: Analysis Models**

**Appendix C: To Be Determined List**

1. # **Introduction**

   1. ## **Purpose**

This document is the Software Requirements Specification for ClinicBook, release 1.0. ClinicBook is a web system for the University Health Center (UHC). Students and university employees can use it to book, change and cancel their appointments online, and the UHC staff use it to see the schedule for the day. The document covers the five features of the first release (F1 to F5) and the fifteen requirements that belong to them.

2. ## **Document Conventions**

We followed the IEEE SRS template, and the requirements were written using Principle-Driven Requirements Engineering (PDRE).  
Requirements are numbered R01 to R15 and business rules are numbered BR-01 to BR-06. Each requirement is labeled FR for functional, NFR for non-functional or C for a constraint.

3. ## **Intended Audience and Reading Suggestions**

This SRS is meant for the following readers:

\- The client, who approves the features and decides their priorities.  
\- The users: patients (students and employees) and the UHC staff (reception and clinicians). They can check that the system fits how they work.  
\- The data protection officer, to check how personal and health data is protected.  
\- University IT, since they handle the connections to the other university systems.  
\- Developers, who will build the system from these requirements.  
\- Testers, who will use the acceptance criteria to test it.  
\- The instructor and TA, who will assess the requirements and their traceability.

4. ## **Product Scope**

With ClinicBook, students and university employees can book, change and cancel appointments online and get a reminder before each one. UHC staff get a day schedule and a way to record who attended.

5. ## **References**

1\. Milestone Description.

2\. The IEEE SRS template.

3\. Principle-Driven Requirements Engineering (PDRE).

2. # **Overall Description**

   1. ## **Product Perspective**

ClinicBook is a new, standalone web system. Right now patients have to call the UHC or go there in person to book an appointment. ClinicBook adds online booking on top of that, and patients can still book by phone or in person if they want.

2. ## **Product Functions**

ClinicBook has five features, listed below from highest to lowest priority. Section 4 describes each one in more detail along with its requirements.

\- F1 Secure Sign-in and Confidentiality (priority 1): Users sign in with their university account. Each type of user only sees the data they are allowed to see, so for example a patient cannot open the staff pages.  
\- F2 Find and Book an Appointment (priority 2): Patients look for a free slot by appointment type, day and clinician and then book it.  
\- F3 Change and Cancel an Appointment (priority 3): Patients can move or cancel an appointment online, and the slot becomes free for someone else.  
\- F4 Reminders and No-show Handling (priority 4): Patients get a reminder before every appointment and staff record whether they came. A patient who misses too many appointments is blocked from booking online for a while.  
\- F5 Staff Schedule and Practice-System Synchronization (priority 5): Reception can see the day schedule for all clinicians, and bookings are kept in line with the clinicians' calendars in MediDesk.

3. ## **User Classes and Characteristics**

The most important users are:  
\- Students: They book, change and cancel appointments and can book every appointment type. They use the system in English or German and choose email or SMS for reminders.  
\- Employees: Same as students, except they cannot book counseling.  
\- Reception: They use the system every day. They look at the day schedule and mark attendance for general and nurse appointments. For counseling appointments they only see "Booked".

Other users:  
\- Physicians and nurses: They work in MediDesk, where they see their bookings and block time.  
\- Psychologist: Sees her own counseling patients and marks attendance for counseling sessions.  
\- DPO: Can only view the access log.

4. ## **Operating Environment**

\- ClinicBook is a web application.  
\- Users don't need to install anything on their device.  
\- It runs on servers hosted by University IT.  
\- It has to work alongside the university single sign-on service, the MediDesk practice management system, and the university email and SMS services.

5. ## **Design and Implementation Constraints**

\- Sign-in has to use the existing university single sign-on service.  
\- Personal and health data has to be processed under the GDPR and stored only in the EU.  
\- The connection to MediDesk is limited to calendar data.  
\- The system has to handle 300 patients using it at the same time.

6. ## **User Documentation**

\- A privacy notice for patients, shown inside the system.  
\- An online help page for patients.  
\- A short quick-reference guide (PDF) for reception and the psychologist.  
\- A README with instructions for running the prototype and a demo script.

7. ## **Assumptions and Dependencies**

Assumptions:  
\- A1: MediDesk has an interface for reading and writing calendar entries.  
\- A2: The university single sign-on service tells ClinicBook if a user is a student or an employee.  
\- A3: Every patient has a university email address.  
\- A4: There is an SMS service available that stores its data in the EU.  
\- A5: The client has approved the values in the business rules.

Dependencies:  
\- ClinicBook relies on the university single sign-on service, MediDesk, the university email service and the SMS service. If one of these goes down or changes its interface, the parts of ClinicBook that use it will not work as described here.

3. # **External Interface Requirements**

   1. ## **User Interfaces**

\- ClinicBook runs in the browser and works on both desktop and phone screens.  
\- Every screen has a header showing the user's name and role and a Sign out button. Patient screens also have a switch between English and German.  
\- Every screen has a footer that says "Data hosted in the EU" with a link to the privacy notice. Patient screens also show an emergency notice.  
\- Confirmations, errors and warnings show up in a bar at the top of the screen. When something fails, the error message says which rule was broken.  
\- The screens each user gets:  
\- Patient: Book, My appointments, and Settings for language and reminder channel.  
\- Reception: Day schedule.  
\- Psychologist: My counseling sessions.  
\- DPO: Access log.  
\- Physicians and nurses don't have any ClinicBook screens because they use MediDesk.

2. ## **Hardware Interfaces**

\- ClinicBook doesn't connect to any hardware directly. Users open it in the web browser on their own device, and the browser and the hosting servers take care of everything on the hardware side.

3. ## **Software Interfaces**

\- University single sign-on service: All users sign in through it. It gives ClinicBook the user's name, university ID, email and affiliation, which decide what the user can book and see. ClinicBook does not store any passwords.  
\- MediDesk: Only calendar data is exchanged. ClinicBook sends new, moved and cancelled appointments within 1 minute and checks for blocked time every 5 minutes. No medical records are shared. The exact interface has not been decided yet.

4. ## **Communications Interfaces**

\- Reminders are sent 24 hours before each appointment by email, or by SMS if the patient picks it, in the patient's language.  
\- A reminder only contains the date, time, UHC address and a link to cancel. It does not mention the appointment type, the clinician or the reason for the visit.  
\- All traffic between the browser and the system uses HTTPS.

4. # **System Features**

**4.1 Secure Sign-in and Confidentiality (F1)**

4.1.1 Description and Priority  
Only university members can use ClinicBook. Each user class can only see its own data, and every time staff access an appointment it gets logged.  
Priority: High.  
Case source: TBD.

4.1.2 Stimulus/Response Sequences  
\- User opens ClinicBook → user is sent to the university sign-in.  
\- User signs in → the start screen for their user class opens.  
\- Staff member opens a schedule → only the data allowed by BR-05 is shown and the access is logged.

4.1.3 Functional Requirements  
\- R01 (C): Users shall sign in only through the university single sign-on service. ClinicBook has no accounts or passwords of its own.  
\- R02 (C): Personal and appointment data shall be processed under the GDPR and stored only in the EU.  
\- R03 (FR): Each user class shall see only the appointment data allowed by BR-05.  
\- R04 (NFR): Every time a staff member views or changes an appointment, the system shall log the user, role, time, appointment ID and action. The log is read-only, kept for 12 months, and only the DPO can see it.

Acceptance criteria  
\- R01: Given a user who is not signed in, when they open ClinicBook, then the only sign-in option is the university sign-in.  
\- R02: Given any user, when they open the privacy notice, then it says that data is stored in the EU and processed under the GDPR.  
\- R03: Given a counseling appointment, when reception views it, then they only see "Booked". When the psychologist views it, then she sees the patient's name and the reason.  
\- R04: Given reception has viewed the schedule, when the DPO opens the access log, then every view is listed. No other role can open the log.

**4.2 Find and Book an Appointment (F2)**

Description: Patients find a free slot and book it online. Priority: High. Source: TBD.  
Stimulus/Response: Patient picks a type and a day → free slots are shown → patient books one → the booking is confirmed and the slot disappears for everyone else.  
\- R05 (FR): Patients shall be able to view free slots by type, day and clinician, following BR-01 and BR-02.  
\- R06 (FR): Patients shall be able to book a free slot. A booking that breaks BR-02 shall be rejected, and the patient is told why.  
\- R07 (NFR): With 300 patients using the system at the same time, 95% of searches and bookings shall finish within 2 seconds.  
\- R08 (NFR): Patient screens shall be available in English and German.

**4.3 Change and Cancel an Appointment (F3)**

Description: Patients move or cancel an appointment online, which frees the slot. Priority: High. Source: TBD.  
Stimulus/Response: Patient changes or cancels → the slot becomes free. If the cancellation is late → the patient gets a warning and a strike.  
\- R09 (FR): Patients shall be able to move an appointment to another slot of the same type when BR-03 allows it.  
\- R10 (FR): Patients shall be able to cancel any time before the appointment starts. A late cancellation counts as a strike.

**4.4 Reminders and No-show Handling (F4)**

Description: Patients get reminders before their appointments, and patients who keep not showing up get blocked from booking online. Priority: High. Source: TBD.  
Stimulus/Response: 24 hours before the appointment → reminder is sent. After the appointment starts → staff mark attendance. No-show limit reached → online booking is blocked.  
\- R11 (FR): The system shall send a reminder by email or SMS 24 hours before each appointment, following BR-05.  
\- R12 (FR): The staff role named in BR-04 shall mark each appointment as Attended or No-show.  
\- R13 (FR): When a patient reaches the no-show limit in BR-04, their online booking shall be blocked for the period in BR-04 and then unblocked automatically.

**4.5 Staff Schedule and MediDesk Synchronization (F5)**

Description: Reception can see the day schedule, and MediDesk is kept in sync. Priority: Medium. Source: TBD.  
Stimulus/Response: Reception picks a day → the schedule for that day is shown. A booking changes → MediDesk is updated. A clinician blocks time in MediDesk → those slots are removed from ClinicBook.  
\- R14 (FR): Reception shall be able to view the schedule for any day in the booking window, following BR-05.  
\- R15 (FR): Changes made in ClinicBook shall reach MediDesk within 1 minute, and time blocked in MediDesk shall be removed from ClinicBook within 5 minutes.

5. # **Other Nonfunctional Requirements**

   1. ## **Performance Requirements**

\- R07: With 300 patients using the system at the same time, 95% of searches and bookings finish within 2 seconds. This is so patients can still book quickly at busy times.  
\- R15: Changes reach MediDesk within 1 minute, and time blocked in MediDesk is removed within 5 minutes. This stops the same slot from being booked twice in the two systems.

2. ## **Safety Requirements**

\- ClinicBook is not meant for emergencies. Every patient screen shows the message "Emergency? Call 112."

3. ## **Security Requirements**

\- The security requirements are R01 for university sign-in, R02 for GDPR and EU storage, R03 for what data each user class can see, and R04 for the access log.

4. ## **Software Quality Attributes**

\- Usability: Patient screens are available in English and German, and the system works on both desktop and phone.

5. ## **Business Rules**

BR-01 Appointment types: General and Nurse appointments are 15 minutes and open to students and employees. Counseling appointments are 60 minutes and only students can book them.  
BR-02 Booking limits: Patients can book from 2 hours up to 14 days ahead. A patient can have at most 2 upcoming appointments, and only 1 of each type.  
BR-03 Changes and cancellations: An appointment can only be changed 24 hours or more before it starts. Cancelling less than 24 hours before counts as a late cancellation.  
BR-04 No-shows: Reception marks attendance for General and Nurse appointments and the psychologist marks it for Counseling, starting 15 minutes after the appointment begins. A no-show or a late cancellation is a strike, and 2 strikes within 90 days block the patient from booking online for 14 days.  
BR-05 Visibility: Patients see only their own appointments. Reception sees patient names, but counseling appointments only show as "Booked". Clinicians see their own patients and the reasons for the visits. The DPO only sees the access log. Reminders only show the date, time, address and a cancel link.  
BR-06 Opening hours: Monday to Thursday 08:00 to 16:00 and Friday 08:00 to 13:00. Closed on weekends and holidays.

6. # **Other Requirements**

There are no other requirements for this release. The table tracing each requirement to the case and the prototype will be added once the case sources are confirmed.

**Appendix A: Glossary**

\- UHC: University Health Center.  
\- MediDesk: The practice management system the UHC already uses.  
\- DPO: Data protection officer.  
\- Strike: A no-show or a late cancellation.  
\- Booking window: The period in which a patient can book, from 2 hours to 14 days ahead.  
\- FR / NFR / C: Functional requirement / non-functional requirement / constraint.

**Appendix B: Analysis Models**

\- S (Single Responsibility): Booking, changing, cancelling and reminders are each their own requirement.  
\- O (Open/Closed): Appointment types are listed in BR-01, so adding a new type doesn't mean changing any requirement.  
\- L (Liskov): Employees can't book counseling, so every patient type still follows the same booking rule.  
\- I (Interface Segregation): Each user class has its own screens and only sees its own data.  
\- D (Dependency Inversion): Outside systems are only named in Sections 3.3 and 3.4.  
\- DRY: Values like 24 hours, 14 days and 2 strikes are only written once, in Section 5.5.  
\- KISS: Rules with several cases are kept as short lists with exact values.  
\- YAGNI: Medical records, billing and video consultations are not part of release 1.0.

**Appendix C: To Be Determined List**

\- TBD-1: The case sources for F1 to F5.  
\- TBD-2: The exact MediDesk interface and data format.  
\- TBD-3: The budget and deadline, if there are any.
