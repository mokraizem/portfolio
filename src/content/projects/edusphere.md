---
order: 1
name: EduSphere
caption: Schools run courses, exams and certificates on one shared platform. If one school asks for another’s records, the answer is “not found”.
stack: [NestJS, PostgreSQL, Redis, React]
live: https://learning-system-blond.vercel.app
code: https://github.com/mokraizem/Learning-System
---

## Keeping schools apart

All schools share one database. Every request is checked against the school the person belongs to, and the tests sign in as one school’s administrator and try to read or change another school’s courses.

## What it covers

Courses and lessons, enrolment, exams and assignments, certificates, invoices for each plan, and progress reports.
