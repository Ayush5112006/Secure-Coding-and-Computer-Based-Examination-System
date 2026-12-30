# Week 1 · Requirements and research
21–27 December 2026 · PRJ_CSE_6_2027_60 · Thummar Ayush Bharatbhai · 24DCS139 · Semester 6, Computer Science & Engineering

## Permissions and page map

| Role | Nested pages | Intended permissions | Required API checks |
|---|---|---|---|
| Teacher | /teacher/dashboard, /teacher/exams, /teacher/exams/new, /teacher/exams/:id | Create and edit owned drafts, choose questions, set marks and time, review and publish | Verify identity, teaching assignment, ownership, editable status, valid question access and publish permission |
| Teacher | /teacher/questions, /teacher/results | Browse permitted questions and read assigned results | Filter by course and class and check each requested resource |
| Administrator | /admin/dashboard, /admin/users, /admin/classes, /admin/subjects | Manage users, classes and subjects | Require administrative scope on every read and write, validate permitted role changes and institution boundaries |

Management screens are sample lists only. A hidden link or a redirect cannot stop a direct HTTP request. The server must enforce these rules independently. Admin access does not imply teacher publishing privileges.

## Teacher workflow

Open Dashboard → Create exam → enter details → save a private draft → reopen from Exams → select reusable bank questions → allocate marks → schedule → review → confirm → later consult Results. A draft may be incomplete and must never notify students. Publication would make the exam scheduled and lock editing. Only a local simulation exists. Cancelling review returns to the same values.

| Field | Proposed rule | Example feedback |
|---|---|---|
| title | Trim before saving, reject whitespace | Enter an exam title. |
| subjectId | Choose an assigned subject | Select a subject. |
| classId | Choose an assigned class | Select a class. |
| durationMinutes | Positive safe integer in minutes | Enter a whole number of minutes greater than zero. |
| startsAt | Optional draft, future instant at publication | Choose a future start time in IST. |
| questions | Unique questionId values, at least one for publication | Add at least one question. |
| marks | Positive integer for each selection | Enter positive whole marks. |

## Research applied to this design

- [Moodle quiz building](https://docs.moodle.org/en/Building_Quiz) describes selecting stored questions. Our editor keeps question IDs and per-exam marks so teachers can reuse content and check the final selection together on review.
- [Thinking in React](https://react.dev/learn/thinking-in-react) informed state ownership. The future server supplies assignments, subjects, classes, question text, saved records, permissions and results. The editor owns unsaved title, subject ID, class ID, duration text, local start time, selected IDs with marks, errors and review mode. Compute totals and dashboard counts from records.
- [React Router](https://reactrouter.com/start/declarative/routing#nested-routes) shows how an outlet renders nested routes. Keep one header, collapsible navigation and main landmark across pages. Use active links and visible keyboard focus.
- [WAI labels](https://www.w3.org/WAI/tutorials/forms/labels/) informed a reusable field with a visible label explicitly linked to its native control. Keep errors connected by ID.
- [WAI tables](https://www.w3.org/WAI/tutorials/tables/) informed a results caption, scoped row and column headers, and data cells. Allow local scrolling on narrow displays.

## Questions for Het

Which endpoints return authorized class and subject pairs? Can drafts omit both time and questions? Should marks support fractions? How should the server handle concurrent edits, question revisions and repeated publish requests? See the [proposal](exam-api-proposal.md).
