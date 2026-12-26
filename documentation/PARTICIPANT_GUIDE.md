# Participant Guide

**Status:** Participant workflow implementation guide. Live Supabase behavior is not claimed until credentials and migrations are verified.

## Participant journey

1. Discover a community and join it.
2. Open a published task.
3. Join while the task is available and capacity permits.
4. Read the task instructions.
5. Complete the real-world activity.
6. Open **Submit evidence** and provide written evidence and/or permitted images.
7. Review the submission page and submission history.

The dashboard provides joined tasks, community links, submission history, and participant activity entry points.

## Submission types

The implemented MVP accepts:

- Written evidence, up to 10,000 characters.
- JPEG, PNG, or WebP images, up to 10 MiB each.
- Maximum 3 images per submission attempt.

Document formats are not enabled because the canonical database schema and Storage policy allow only raster image MIME types. Do not interpret an uploaded filename or browser MIME claim as sufficient server validation.

## Statuses

Existing submission statuses remain:

- `draft`
- `submitted`
- `changes_requested`
- `approved`
- `rejected`
- `withdrawn`

Participant-facing labels map these states to understandable text. The UI does not create or modify reviewer decisions.

## Attempt rules

A participant may create the first attempt if active task participation exists and the task is published and open. A later attempt is permitted only after `changes_requested`; approved, rejected, and withdrawn attempts are preserved and are not silently replaced. There can be only one `draft` or `submitted` attempt per task/participant.

## Submission history

`/dashboard/submissions` lists the participant's attempts. `/submissions/{id}` shows task name, attempt number, status, written evidence, private image summary, submission date, and reviewer feedback when it exists.

Participants cannot view another user's submission or attachment through the application. Storage downloads use short-lived signed URLs after an ownership check.
