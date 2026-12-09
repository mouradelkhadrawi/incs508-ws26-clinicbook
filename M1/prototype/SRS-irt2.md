

**Software Requirements Specification**

**Made for**

**ClinicBook Online appointment booking for university health center**

**Version 2.0 ( 2nd iteration )**

**Prepared by Team Abyad**

**Requirement Engineering, Winter 2026**

**5 December 2026**

**Table of Contents**

**Revision History	III**

[**1\.	Introduction	1**](#introduction)  
[1.1	Purpose	1](#purpose)  
[1.2	Document Conventions	1](#document-conventions)  
[1.3	Intended Audience and Reading Suggestions	1](#intended-audience-and-reading-suggestions)  
[1.4	Product Scope	2](#product-scope)  
[1.5	References	2](#references)

[**2\.	Overall Description	2**](#overall-description)  
[2.1	Product Perspective	2](#product-perspective)  
[2.2	Product Functions	3](#product-functions)  
[2.3	User Classes and Characteristics	3](#user-classes-and-characteristics)  
[2.4	Operating Environment	4](#operating-environment)  
[2.5	Design and Implementation Constraints	4](#design-and-implementation-constraints)  
[2.6	User Documentation	4](#user-documentation)  
[2.7	Assumptions and Dependencies	4](#assumptions-and-dependencies)

[**3\.	External Interface Requirements	5**](#external-interface-requirements)  
[3.1	User Interfaces	5](#user-interfaces)  
[3.2	Hardware Interfaces	5](#hardware-interfaces)  
[3.3	Software Interfaces	5](#software-interfaces)  
[3.4	Communications Interfaces	5](#communications-interfaces)

[**4\.	System Features	6**](#system-features)  
[4.1	F1: Secure SignIn and Confidentiality	6](#f1:-secure-sign-in-and-confidentiality)  
[4.2	F2: Find and Book an Appointment	7](#f2:-find-and-book-an-appointment)  
[4.3	F3: Change and Cancel an Appointment	8](#f3:-change-and-cancel-an-appointment)  
[4.4	F4: Reminders and NoShow Handling 	8](#f4:-reminders-and-no-show-handling)  
[4.5	F5: \[deleted\] Staff Schedule and Practice System Synchronization	9](#[deleted]-f5:-staff-schedule-and-practice-system-synchronization)  
[4.6	F6: \[new\] Reception desk and StaffDay Lists 	10](#[new]-f6:-reception-desk-and-staff-day-lists)

[**5\.	Other Nonfunctional Requirements	11**](#other-nonfunctional-requirements)  
[5.1	Performance Requirements	11](#performance-requirements)  
[5.2	Safety Requirements	12](#safety-requirements)  
[5.3	Security Requirements	12](#security-requirements)  
[5.4	Software Quality Attributes	12](#software-quality-attributes)  
[5.5	Business Rules	12](#business-rules)

[**6\.	Other Requirements: Traceability	13**](#other-requirements:)

[**Appendix A: Glossary	15**](#appendix-a:-glossary)

[**Appendix B: Analysis Models	15**](#appendix-b:-analysis-models)

[**Appendix C: To Be Determined List	17**](#appendix-c:-to-be-determined-list)

**Revision History**

| Name | Date | Reason For Changes | Version |
| :---- | :---- | :---- | :---- |
| Team ClinicBook | 30 Nov 2026 | Following the the finding form the case study  | 1.0 |
| Team ClinicBook | 5 Dec 2026 | The removing of one feature \[deleted\] F5 , \[deleted\] R14 , \[deleted\] R15 and adding \[new\] F6 , \[new\] R16 ,\[new\] R20 and \[modified\] R10 , \[modified\] R11, \[modified\] R12 | 2.0 |

1. # **Introduction** {#introduction}

   1. ## **Purpose** {#purpose}

This Software Requirement Specification Document is made for ClinicBook, it's a web system for the university health center. Made for students and employees to book , change and cancel their appointments online. Staff will use it to book for patients who call or walk in, and to see their daylists and record their attendance.

2. ## **Document Conventions** {#document-conventions}

* Requirements are numbered R01-R22  
* Business rules are numbered BR-01 to BR-07  
* Requirements are labeled as FR for Functional requirement, NFR for Non Functional requirements, and C for constraints  
* Iterations are labeled as Itr1 to Itr2   
* Features are labeled as F1–F5   
* Assumptions are labeled as A1 \- A5

**Change tags** 

* \[new\] The requirement did not exist in Itr1   
* \[modified\] An Itr1 requirement changed in wording, meaning, classification or feature   
* \[deleted\] An Itr1 requirement was removed   
* No tag no change was done since Itr1 

  3. ## **Intended Audience and Reading Suggestions** {#intended-audience-and-reading-suggestions}

Made for:

* The client to approve and decide features  
* The users to test whether it fits their use as staff or patients  
* Developers to build the system  
* University IT to integrate it into the university system

  4. ## **Product Scope** {#product-scope}

The students and university employees can book, change and cancel appointments online while also getting reminders before each booking. Reception will be able to make a booking for walking ins, change and cancel. The staff will be able to get a day list of their appointments and record their attendance. 

5. ## **References** {#references}

1\. Case study ClinicBook 

2\. Milestones Descriptions

3\. SRS Template

4\. PDRE ( Principle drivin Requirements Engineering )

2. # **Overall Description** {#overall-description}

   1. ## **Product Perspective** {#product-perspective}

ClinicBook is a web system to book appointments to add another way other than calling the university health system so all appointments could be seen or modified from one place.  
This system does not exchange data with MediDesk, they would use ClinicBook to see their appointments and make changes to it while also tracking their attendances, while MediDesk might still be used for Medical Records only. The integration of both would be postponed to release 1.1or later until it's decided what the client wants to do.

2. ## **Product Functions** {#product-functions}

* **F1: Secure SignIn and Confidentiality** ( priority 1\) users will sign in using their university account, each user will only see what they are allowed to see

* **F2: Find and Book an Appointment** ( priority 2\) patients and staff will look for free slots decided by the type of appointment and they can book it

* **F3: change and cancel Appointments** ( priority 3\) patients and staff can move and cancel appointments and the change would free up a slot for someone else

* **F4: Reminders and No show Handling** ( priority 4 ) patients will be reminded before their appointments and the staff will be able to record if they came or not, if a patient misses too many appointments they would be blocked for a specified time

* **\[deleted\] F5: Staff Schedule and Practice System Synchronization**

* **\[new\] F6: Reception Desk and StaffDay lists** ( priority 5\) reception finds patients and books , moves and cancel for walkins, staff will get a day list of appointments and who is responsible for what appointment

  3. ## **User Classes and Characteristics** {#user-classes-and-characteristics}

| Role | usage |
| :---- | :---- |
| General physician | They see their own day list in ClinicBook and Medical records stay in MediDesk. |
| receptionist | They will book, move and cancel for patients who call or walkins (BR-07),will be able to look at the day list, and mark attendance for general and nurse appointments. For counseling appointments they only see "Booked" |
| Psychologist | Sees their own counseling patients in their day list and marks attendance for counseling sessions |
| DPO | View the logs of the web app  |
| Students | They can book, change and cancel appointments and can book every appointment type, They will use the system in English or German and will be able to choose email or SMS for reminders |
| Employees | almost the same as students but won't be able to book counseling |

  4. ## **Operating Environment** {#operating-environment}

* ClinicBook is a web application will run on a device

* No need to download anything on the device

* It will run on university servers

* It will run along the university sign in system and MediDesk.

  5. ## **Design and Implementation Constraints** {#design-and-implementation-constraints}

* Sign in has to be using university sign in service (R01).

* Personal and health data has to be processed under the university secure system and stored only in the university server (R02).

* The budget is fixed for this financial year ( C ) for that reason the MediDesk connection is not part of release 1.0.

  6. ## **User Documentation** {#user-documentation}

* A privacy notice for patients, shown inside the system.

* An online help page for patients.

* A README with instructions for running the prototype

  7. ## **Assumptions and Dependencies** {#assumptions-and-dependencies}

Assumptions made:

* A1: Staff can work from the ClinicBook day list without MediDesk calendar being in sync

* A2: The university sign in service tells ClinicBook if a user is a student or an employee.

* A3: Every patient has a university email address.

* A4: There is an SMS service available that stores its data in the university server.

Dependencies:

* ClinicBook depends on the university sign in service and the university email service and the SMS service.

3. # **External Interface Requirements** {#external-interface-requirements}

   1. ## **User Interfaces** {#user-interfaces}

* Every screen has a header showing the user's name and role and a Sign out button.

*  Patient screens also have a switch between English and German.

* Confirmations, errors and warnings show up in a bar at the top of the screen. When something fails, the error message says which rule was broken.

* The screens each user sees:

  * Patient: Book, My appointments, and Settings for language and reminder channel.  
  * Reception: Day list and Patient desk.  
  * Physicians, nurses and the psychologist: My day list.  
  * DPO: sees the logs.

  2. ## **Hardware Interfaces** {#hardware-interfaces}

* ClinicBook runs on the web on both computers and mobile.

  3. ## **Software Interfaces** {#software-interfaces}

* **University sign in system :** All users sign in through it. It gives ClinicBook the user's name, university ID, email and affiliation, which decide what the user can book and see.

  4. ## **Communications Interfaces** {#communications-interfaces}

* **Reminder channels:** email to the patient's university address, or sending a sms to a mobile number the patient enters in Settings.

* What a reminder consists of is defined in BR-05.

* The system uses HTTPS.

4. # **System Features** {#system-features}

   1. ## **F1: Secure Sign in and Confidentiality** {#f1:-secure-sign-in-and-confidentiality}

4.1.1	Description and Priority

Only university members can use ClinicBook. Each user class can only see its own data, and every time staff access an appointment it gets logged.

Priority: High (1).

4.1.2	Stimulus/Response Sequences

* The user opens ClinicBook then the user is sent to the university to sign in.

* User signs in then the start screen for their user class opens.

* Staff member opens a day list then only the data allowed (BR-05) is shown and the access is logged.

4.1.3	Requirements

**R01 (C):** Users should sign in only through the university sign in service. 

**R02 (C):** Personal and appointment data shall be processed  under the university secure system and stored only in the university server

**R03 (FR):** Each user class should see only the appointment data allowed (BR-05).

**R04 (NFR):** Every time a staff member views or changes an appointment, the system should log the user, role, time, appointment ID and action. The log is read only, kept for 12 months, and only the DPO can see it.

2. ## **F2: Find and Book an Appointment** {#f2:-find-and-book-an-appointment}

4.2.1	Description and Priority

Patients find a free slot and book it online.

Priority: High (2).

4.2.2	Stimulus/Response Sequences

* Patient picks a type and a day then free slots are shown.

* Patient books one then the booking is confirmed and the slot disappears for everyone else.

4.2.3	Requirements

**R05 (FR):** Patients shall be able to view free slots by type, day and clinician, (BR-01) and (BR-02).

**R06 (FR):** Patients should be able to book a free slot. If a booking that breaks (BR-02) it should be rejected, and the patient is told why.

**R07 (NFR):** With 300 patients using the system at the same time, 95% of searches and bookings should be done within 2 seconds.

**R08 (NFR):** Patient screens shall be available in English and German.

3. ## **F3: Change and Cancel an Appointment** {#f3:-change-and-cancel-an-appointment}

4.3.1	Description and Priority

Patients move or cancel an appointment online and that frees the slot.

Priority: High (3).

4.3.2	Stimulus/Response Sequences

* Patient changes or cancels then the slot becomes free.

* If the cancellation is late then the patient gets a warning and a strike.

4.3.3	Requirements

**R09 (FR):**	Patients shall be able to move an appointment to another slot of the same type when BR-03 allows it.

**\[modified\] R10 (FR):**	Patients shall be able to cancel an appointment at any time before it starts. A cancellation that BR-03 defines as late shall be recorded as a strike under BR-04.

4. ## **F4: Reminders and No show Handling** {#f4:-reminders-and-no-show-handling}

4.4.1	Description and Priority

Patients get reminders before their appointments, and patients who keep not showing up get blocked from booking online.

Priority: High (4).

4.4.2	Stimulus/Response Sequences

* 24 hours before the appointment reminder should be sent.

* After the appointment starts then staff mark attendance.

* No show limit reached then online booking is blocked.

4.4.3	Requirements

**\[modified\] R11 (FR):**	The system shall send each patient a reminder 24 hours before each appointment. The reminder content should follow (BR-05).

**\[modified\] R12 (FR):**	The system should let the staff mark an appointment that has started as Attended or no show.

**R13 (FR):**	When a patient reaches the no show limit (BR-04) their online booking will be blocked for the period (BR-04) then unblocked automatically.

5. ## **\[deleted\] F5: Staff Schedule and Practice System Synchronization**  {#[deleted]-f5:-staff-schedule-and-practice-system-synchronization}

   **\[deleted\] R14 (FR):**	Reception shall be able to view the schedule for any day in the booking window, following BR-05.

   **\[deleted\] R15 (FR):**	Changes made in ClinicBook shall reach MediDesk within 1 minute, and time blocked in MediDesk shall be removed from ClinicBook within 5 minutes.

   6. ## **\[new\] F6: Reception Desk and Staff Day Lists** {#[new]-f6:-reception-desk-and-staff-day-lists}

4.6.1	Description and Priority

Patients who call or walk in are booked by reception in ClinicBook so all appointments are in one system. Reception and each clinician will be able to see a day list of the appointments they are responsible for.

Priority: Medium (5).

4.6.2	Stimulus/Response Sequences

* Patient calls or walks in then reception searches by name or university ID then the patient's appointments and strike count are shown.

* Reception picks a free slot then the appointment is booked for the patient and a reminder will be sent (R11).

* Patient asks reception to move or cancel then reception does it (BR-03).

* Staff member opens their day list then only their appointments and the data allowed are shown(BR-05).

4.6.3	Requirements

**\[new\] R16 (FR):**	Reception should be able to find a patient by name or university ID and see that patient's upcoming appointments and number of strikes(BR-05).

**\[new\] R17 (FR):**	Reception should be able to book a free slot for a patient who calls or walks in (BR-07).

**\[new\] R18 (FR):**	Reception should be able to move a patient's appointment to another free slot of the same type at the patient's request (BR-03) ,(BR-07).

**\[new\] R19 (FR):**	Reception should be able to cancel a patient's appointment at the patient's request. A late cancellation(BR-03) will be recorded as a strike(BR-04).

**\[new\] R20 (FR):**	Reception is able to view a day list of all appointments for any day in the booking window (BR-05).

**\[new\] R21 (FR):**	Each clinician is able to view a day list of only their own appointments for any day in the booking window (BR-05).

**\[new\] R22 (NFR):**	receptionist should be able to complete a booking  in 60 seconds or less in 90% of phone bookings.

5. # **Other Nonfunctional Requirements** {#other-nonfunctional-requirements}

   1. ## **Performance Requirements** {#performance-requirements}

* R07: 300 patients using the system at the same time, 95% of searches and bookings should finish within 2 seconds.

* R22: receptionist should be able to complete a booking  in 60 seconds or less in 90% of phone bookings.

  2. ## **Safety Requirements** {#safety-requirements}

* ClinicBook is not meant for emergencies. If its an emergency the system should show "Emergency? Call 112."

  3. ## **Security Requirements** {#security-requirements}

* **R01 :** Users should sign in only through the university sign in service.

* **R02 :** Personal and appointment data shall be processed  under the university secure system and stored only in the university server

* **R03 :** Each user class should see only the appointment data allowed (BR-05).

* **R04 :** Every time a staff member views or changes an appointment, the system should log the user, role, time, appointment ID and action. The log is read only, kept for 12 months, and only the DPO can see it.

  4. ## **Software Quality Attributes** {#software-quality-attributes}

* **R22**: receptionist should be able to complete a booking  in 60 seconds or less in 90% of phone bookings.

* **R08 :** Patient screens shall be available in English and German.

  5. ## **Business Rules** {#business-rules}

**BR-01 Appointment types:** appointments are 15 minutes and open to students and employees. Counseling sessions last 50 minutes in a 60 minute slot, and only students can book them.

**BR-02 Booking limits:** Patients can book from 2 hours up to 14 days before the appointment. A patient can have at most 2 upcoming appointments, and only 1 of each type.

**BR-03 Changes and cancellations:** An appointment can only be changed 24 hours or more before it starts. Cancelling less than 24 hours before counts as a late cancellation. These rules apply in the same way whether the patient or reception makes the change.

**BR-04 No shows:** Reception marks attendance for appointments, and the psychologist marks it for Counseling. An appointment can be marked once it has started, and No show only from 15 minutes after the start. A no show or a late cancellation are considered as a strike, and 2 strikes within 90 days block the patient from booking online for 14 days but Phone and walk in booking through reception stay available.

**BR-05 Visibility:**

* Patients see only their own appointments.

* Reception sees patient names, university IDs, appointment times, clinicians and strike counts, but counseling appointments only show as "Booked", and reception never sees the reason for visit.

* Clinicians see only their own appointments and patient names and the reasons for the visits.

* The DPO only sees the access log.

* Reminders only show the date, time, address and a cancel link.

**BR-06 Opening hours:** Monday to Wednesday 08:00 to 16:00 and Thursday 08:00 to 13:00. Closed on weekends and holidays.

**\[new\] BR-07 Reception bookings**:

* Reception can book appointments only. Counseling is booked online by the student, to keep it confidential (BR-05).

* The limits of BR-02 on the number of upcoming appointments apply.

* The 2 hour minimum does not apply, so a walk in patient can get the next free slot today.

* A block from BR-04 does not stop reception from booking.

* Reception does not record a reason for visit.

6. # **Other Requirements:** {#other-requirements:}

**Appendix A: Glossary**

* **UHC:** University Health Center.

* **MediDesk:** The practice management system the UHC already uses for medical records. Not connected to ClinicBook.

* **DPO:** Data protection officer.

* **Strike:** A no show or a late cancellation.

* **Booking window:** The period in which a patient can book, from 2 hours to 14 days ahead.

* **Day list:** The list of one day's appointments that a staff member is responsible for (R20, R21).

* **Reminder channel:** Email or SMS, as chosen by the patient (3.4).

**Appendix B: Analysis Models**

## **B.1  PDRE principles applied**

* **S (Single Responsibility):** Booking, changing, cancelling and reminders are each their own requirement. 

* **O (Open/Closed):** Appointment types are listed in BR-01, so adding a new type doesn't mean changing any requirement. Reception rules were added as a new rule (BR-07)

* **L (Liskov):** Employees can't book counseling, so every patient type still follows the same booking rule. 

* **I (Interface Segregation):** Each user class has its own screens and only sees its own data. 

* **D (Dependency Inversion):** The requirements don't depend on specific outside systems such as the sign in service, email or SMS. the patient gets a reminder on the channel they chose 

* **DRY:** Values like 24 hours, 14 days and 2 strikes are only written once

* **KISS:** Rules with several cases are kept as short lists with exact values. 

**Appendix C: To Be Determined List**

* TBD-1: The case sources for F1 to F5. Resolved in Iteration 2 (Section 4 and Section 6).

* TBD-2: The exact MediDesk interface and data format.

* TBD-3: The budget and deadline, if there are any.