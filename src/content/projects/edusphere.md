---
order: 1
name: EduSphere
caption: Schools run courses, exams and certificates on one shared platform. If one school asks for another’s records, the answer is “not found”.
stack: [NestJS, PostgreSQL, Redis, React]
live: https://learning-system-blond.vercel.app
code: https://github.com/mokraizem/Learning-System
scene: house
sceneAlt: A cut-open building. The EduSphere sign-in page is its front, and each school has its own room behind it.
actions:
  - { label: Slide the front page, call: slide }
---

## Keeping schools apart

All schools share one database. Every request is checked against the school the person belongs to.

A school that exists and one that does not give the same answer, so nobody can find out which schools use the platform by guessing. The tests sign in as one school’s administrator, then try to read and change another school’s members and invitations.

## What it covers

Courses and lessons, enrolment, exams and assignments, certificates, invoices for each plan, and progress reports. An instructor’s reports show only their own courses.

## How it is built

One NestJS server is split into modules, with PostgreSQL behind it. Redis keeps the sign-in sessions and the queue of background jobs. The tests run against a real PostgreSQL and Redis, not stand-ins.
