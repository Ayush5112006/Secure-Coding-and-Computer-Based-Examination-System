# Week 2 · Dashboard and exam editor
28 December 2026–3 January 2027 · PRJ_CSE_6_2027_60 · Thummar Ayush Bharatbhai · 24DCS139 · Semester 6, Computer Science & Engineering

## Working prototype

The teacher dashboard highlights the earliest future exam and links to drafts. Counts come from local records. The desktop sidebar collapses to icons. On smaller screens the header opens navigation and Escape closes it. Dev role switches between separate route groups and persists for the tab. Direct requests to the other group return to the current dashboard.

| Role | Navigation |
|---|---|
| /teacher | dashboard → exams → exams/new or exams/:id → inline review and confirmation. Also questions and results |
| /admin | dashboard → users, classes or subjects |

[React Router nested routes](https://reactrouter.com/start/declarative/routing#nested-routes) informed the shared layout and outlet. [React input state](https://react.dev/learn/reacting-to-input-with-state) informed controlled values and disabling submission during saves. [WAI notifications](https://www.w3.org/WAI/tutorials/forms/notifications/) informed field descriptions, focus on the first invalid input, text alerts and save status.

## Validation

| Inputs | Save draft | Review and confirm |
|---|---|---|
| Title, subject, class | Nonblank trimmed title and both choices required | Same |
| Minutes | Positive whole digits within safe integer range | Same |
| Start | Optional, IST (UTC+05:30), saved in UTC | Must still be in the future |
| Questions | Zero or more unique IDs | At least one |
| Marks | Positive whole marks per selected question | Same, with total shown |

Use Dev only · next save to inject a duration error or a temporary failure. Retry uses the same local record ID. Only saved records survive reload. Local storage is scoped to PRJ_CSE_6_2027_60 and demo teacher 01 on the current origin.

## Verification

Chrome via Playwright, four tests passed in 21.4 seconds. TypeScript, ESLint and Vite build passed. The first run exposed a favicon 404 and an incorrect initial focus assumption in the test. Both were corrected before rerunning.

| Scenario | Result | Observed checks |
|---|---|---|
| 1. Navigation | Pass | Teacher and admin pages, cross-role redirects, history, reload and sidebar |
| 2. Draft rules | Pass | Whitespace title, empty selectors and blank, zero, negative, fractional and alphabetic minutes rejected. Saved 45 minutes without questions, edited and reloaded |
| 3. Questions | Pass | 5 + 10 = 15, removing 5 leaves 10. Selected IDs replace Add with Remove and cannot repeat |
| 4. Review | Pass | Empty bank selection, missing or past schedule and zero marks blocked. Cancelled dialog and review retained marks. Confirmation showed local scheduled state |
| 5. Failure recovery | Pass | Duration error attached to input. Network failure preserved title. Save disabled during retry. One record remained after refresh |
| 6. Layout and accessibility | Pass for sampled views | 1440, 768 and 375 px dashboards and 375 px invalid form had no page overflow. Keyboard focus, labelled controls, associated error and Escape checked. No Chrome console warnings or errors in final tests |

## Chrome evidence

[Teacher dashboard](evidence/teacher-dashboard.png) · [Admin navigation](evidence/admin-navigation.png) · [Tablet](evidence/teacher-768.png) · [Phone](evidence/teacher-375.png) · [Invalid duration](evidence/invalid-duration.png) · [Review](evidence/review.png)

## Pending

Real authentication, server authorization, API integration and administrative writes are outside this prototype. The production build displays an unavailable message. Other browsers, assistive technology and live server behavior remain untested. Review the [API proposal](exam-api-proposal.md) before replacing the local service.
