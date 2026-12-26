# Private Evidence Storage Security

**Status:** Storage design and pending live verification.

## Bucket

Use private bucket `submission-evidence` with:

- Public access: disabled
- Per-object limit: 10 MiB
- Allowed types: JPEG, PNG, and WebP
- Server-generated object paths

The migration creates or updates this bucket. Dashboard configuration must not add public access or broad upload policies.

## Object key

```text
{user-id}/{submission-id}/{attachment-id}
```

The key does not include the original filename. The application stores only the object path and attachment metadata in PostgreSQL.

## Storage policies

The migration adds authenticated policies for:

- Insert: first path segment equals `auth.uid()`
- Select: first path segment equals `auth.uid()`
- Update: first path segment equals `auth.uid()`
- Delete: first path segment equals `auth.uid()`

These policies are a baseline. Before launch, test that:

- Another user cannot list or read objects.
- A guessed path cannot be opened.
- A revoked session cannot upload/download.
- A user cannot upload a second user's path.
- A pending or deleted attachment cannot be exposed by metadata alone.
- Signed upload/download tokens expire.

The policy intentionally does not give reviewers blanket read access; reviewer Storage access is deferred to a later scoped implementation.

## Server-side validation

Only a browser MIME claim is insufficient. Validate:

- Content length and final object size
- MIME allow-list
- Signed upload authorization
- Submission ownership
- Draft status
- File count
- Task deadline and participation

Supabase bucket limits and the database attachment record enforce separate bounds. Image bytes, metadata, and malware scanning require a separate production decision.

## Failure handling

An interrupted upload should leave attachment metadata pending and not be eligible for finalization. Retrying creates a new attachment or is rejected by the UI; it must not silently replace a submission. Orphan cleanup and deletion policy remain operational requirements.

## Sensitive data

Evidence is private by default. Do not log signed URLs, tokens, original filenames, file contents, or SQL errors. Show a brief warning that images may contain identifying or location metadata until a tested metadata-handling process exists.
