---
order: 3
name: HealthCareApp
caption: Patients book appointments, order lab tests and medicine, and save their prescriptions as PDFs. Staff approve bookings and email patients.
stack: [Laravel, Livewire, MySQL, Tailwind CSS]
scene: pulse
sceneAlt: A medical cross made of blocks, with a heartbeat running through it.
actions:
  - { label: Send an extra beat, call: extraBeat }
---

## For patients

Book or cancel an appointment, order lab tests and medicine with cash on delivery, and download a prescription as a PDF.

A booking needs a signed-in patient, a doctor from the list, and a date that is not in the past.

## For staff

Approve or cancel appointments, email patients, write prescriptions, and manage doctors, lab tests and medicines. Marking an order as delivered also marks it as paid, because the patient pays in cash at the door.

## How it is built

Laravel serves every page and MySQL keeps the records. Sign-in and password resets come from Laravel’s own Jetstream package. The app is not online today.
