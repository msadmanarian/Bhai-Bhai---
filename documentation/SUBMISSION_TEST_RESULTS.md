# Submission Test Results

**Status:** Test plan and current execution status. No live Supabase project or credentials were available for Task 06.

## Executed checks

| Check | Result |
| --- | --- |
| TypeScript | Passed after build completion |
| ESLint | Passed |
| Production build | Passed after participant pages/routes were added |
| Supabase migration application | Not executed |
| Real signed upload | Not executed |
| RLS evidence isolation | Not executed |
| Authentication and cross-user submit tests | Not executed |
| Duplicate/resubmission database tests | Not executed |

Do not claim live submission or Storage functionality is working.

## Static implementation checks

- Written text is bounded to 10,000 characters.
- Browser validation limits files to JPEG/PNG/WebP and 10 MiB.
- API validation repeats MIME/size bounds.
- Submission creation uses a security-definer database function derived from `auth.uid()`.
- Attachment creation uses server-generated paths and database attachment metadata.
- Finalization verifies text or ready attachment, participation, task state/deadline, and ownership.
- Draft/submitted duplicate prevention is a partial unique index and database function check.
- Download route requires submission ownership and a 5-minute signed URL.

## Live tests required

1. Register two synthetic users and join the same task.
2. Submit written evidence once.
3. Repeat submission and verify duplicate rejection.
4. Attempt submission without participation.
5. Attempt submission after task closure/deadline.
6. Create one, two, and three image attachments.
7. Reject SVG, PDF, text, empty, oversized, and mismatched MIME uploads.
8. Interrupt an upload and verify pending metadata cannot be finalized.
9. Confirm each user cannot read or download another user's evidence.
10. Verify signed upload and signed download URLs expire.
11. Verify direct table insert/update is denied for ordinary users.
12. Verify reviewer feedback can be read by the participant, but reviewer decisions cannot be modified by a participant.
13. Verify only `changes_requested` permits a new submission attempt.
14. Verify approved/rejected/withdrawn attempts remain in history.

## Migration

Apply after all earlier migrations:

```text
20261226160000_bhai_bhai_participant_submissions.sql
```

Required manual setup:

- Ensure the private `submission-evidence` bucket exists.
- Add the migration's bucket and Storage policies.
- Configure public access disabled.
- Configure actual project URL/publishable key in `.env.local`.
- Test with real synthetic files and users.
