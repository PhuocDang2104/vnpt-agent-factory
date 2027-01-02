# SPD Bank Hong Kong · Mortgage Application Follow-up

`spd-mortgage` is the first desktop workflow for Evelyn Chan, Mortgage Specialist. The existing shared demo workspace ID stays stable. The bank, people, forms, OCR fields, payroll links, DMS checks, Teams and Gmail are simulated. No loan assessment or external delivery occurs.

## Studio contract

GET /api/v1/studio/mortgage reads the current casebook. POST accepts a UUID mutation, the integer revision last read and one action. Only the primary employee can access this endpoint. The existing authenticated workspace snapshot supplies subsequent changes under `mortgage` and history under `spd-mortgage`. Unknown fields fail validation. Stale or changed requests fail with 409. Repeating an identical committed mutation returns the current projection. The standard workspace writer cannot create mortgage receipts, forward work to this desk or write mortgage state.

| Action | Effect |
| --- | --- |
| configure | Set followUp and days (1–90) outside an active review. Changing the plan pauses scheduling. |
| run | Join the latest four registers on Application ID, derive the checklist, preview the status sheet and pause. |
| approveSheet | Commit the sheet. For eligible exceptions older than days, create individual draft messages. |
| approveDraft, skipDraft | Resolve one pending applicationId. Approval accepts an edited plain text body with the fixed recipient and channel. Commit only to the simulation log. |
| stop | Cancel outstanding review without undoing committed actions. |
| receive, verify | Update one simulated source by applicationId. Invalidate pending reviews. Rerun against the new source version. |
| schedule, pause | Enable the approved plan at 08:00 Asia/Hong_Kong or disable it. No automatic approvals. |

The sheet shows the branch, applicant, reference, aging, responsible team, missing and unverified items. Each reference opens the underlying records. Missing submissions go to the applicant. Pending verification goes to the document desk. Holds suppress reminders. Ready means the checklist is complete. The same unresolved evidence cannot be sent twice. The Tutorial uses a separate, read-only rehearsal of the same workflow.

## Demonstration

Record one checklist comparison, then reuse the pattern across the portfolio. Inspect the scanned fields and linked payroll or income evidence. Preview the status sheet. Ask Pip to add follow-up for cases older than seven days. Review the plan, run it, approve the sheet and edit the individual drafts. Simulate a submission and an internal verification, then rerun and check Activity.
