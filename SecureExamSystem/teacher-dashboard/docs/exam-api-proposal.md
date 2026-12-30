# Draft API proposal for Het

No shared API definitions were found. The route, fields, error format and timezone are proposals awaiting review. The current demo uses a local adapter only.

## POST /api/v1/exams/drafts

```ts
type CreateDraft = {
  title: string
  subjectId: string
  classId: string
  durationMinutes: number
  startsAt: string | null
  questions: Array<{ questionId: string, marks: number }>
}
type Created = CreateDraft & { id: string, status: "Draft" }
type Failure = { code: string, message: string, field?: keyof CreateDraft }
```

Send the trimmed title and no client-provided owner, ID or publication status. Derive the teacher from the authenticated session. Convert a local IST schedule to UTC ISO 8601 before sending. For example, 10:00 IST on 14 January 2035 becomes 2035-01-14T04:30:00.000Z.

### 201 Created

The request consists of the same fields below excluding id and status.

```json
{"id":"demo-17","status":"Draft","title":"Search Techniques","subjectId":"ds","classId":"a","durationMinutes":45,"startsAt":null,"questions":[]}
```

### 422 Unprocessable Content

```json
{"code":"INVALID_DURATION","field":"durationMinutes","message":"Enter a whole number of minutes greater than zero."}
```

### 503 Service Unavailable

```json
{"code":"TEMPORARY_FAILURE","message":"Please retry shortly."}
```

## Adapter and retry behavior

Map title to Exam title, subjectId to Subject, classId to Class, durationMinutes to Duration, startsAt to the IST control and questions to the bank heading. For per-question errors, propose returning questionId so focus can move to the matching marks input. Reject invalid data on the server even after client checks. Unknown or temporary errors belong in a form alert. Keep values and offer Retry.

The mock upserts one local ID. A real adapter should remove local metadata on create, use the returned ID for edits and agree on idempotency keys before retrying uncertain writes. Confirm separate update and publish routes, status casing, authorization, clock rules and version conflicts with Het before integration.
