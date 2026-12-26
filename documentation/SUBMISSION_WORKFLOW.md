# Submission Workflow

**Status:** Server and UI workflow definition for participant submissions.

## 1. Create draft

`POST /api/v1/tasks/{taskId}/submissions`

- Requires a verified authenticated user and same-origin request.
- Calls `create_submission` using `auth.uid()`.
- The database rechecks active participation, published task state, deadline, and duplicate active attempts.
- Text is optional at creation but the final submission must include text or a ready image.
- Creates an append-preserving attempt record.

## 2. Prepare private image upload

`POST /api/v1/submissions/{submissionId}/attachments`

- Revalidates the owner, draft state, allowed MIME type, and 10 MiB size.
- Calls `create_submission_attachment`.
- Creates server-generated object path:

```text
{authenticated-user-id}/{submission-id}/{attachment-id}
```

- Creates a short-lived Supabase signed upload authorization.
- Does not accept an original filename as the Storage path or durable evidence identifier.

## 3. Upload directly to private Storage

The browser uses the browser Supabase client and signed upload token. The file is sent to the private `submission-evidence` bucket. Bucket limits and policies provide additional MIME/size enforcement.

The UI reports preparation, upload, and finalization states. Failed or interrupted uploads remain metadata with `upload_pending` or return an incomplete attachment that cannot satisfy final submission.

## 4. Confirm upload

`POST /api/v1/submissions/{submissionId}/attachments/{attachmentId}/ready`

- Checks the authenticated owner and matching storage path.
- Changes the attachment to `ready`.

This endpoint does not prove object delivery by itself; actual upload success must be confirmed before the client marks the upload ready. The storage bucket and application should also be operationally verified with real Storage tests.

## 5. Finalize submission

`POST /api/v1/submissions/{submissionId}/submit`

- Calls `submit_submission`.
- Rechecks ownership, draft state, task status/deadline, active participation, text, and ready attachments.
- Atomically changes status to `submitted` and records submission time.
- Appends an audit event.

Repeated finalization is rejected rather than creating duplicate attempts or notifications.

## 6. View private evidence

`POST /api/v1/submissions/{submissionId}/download/{attachmentId}`

- Rechecks participant ownership in PostgreSQL and RLS.
- Creates a 5-minute signed download URL.
- Returns no permanent or public URL.

No public evidence URL is stored in the database.
