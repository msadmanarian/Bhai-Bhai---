-- Verification outline for participant submission behavior.
-- This script is not a passed test result.

begin;

-- 1. create_submission
-- Synthetic participant calls public.create_submission(task_id, text).
-- Assert one draft submission and one attempt record.
-- Repeat calls for the same task while draft/submitted must fail.

-- 2. resubmission
-- Set the attempt status to changes_requested only through a future reviewer test.
-- Participant call create_submission must create the next attempt.
-- Approved/rejected/withdrawn attempts must not permit replacement.

-- 3. attachment
-- Participant calls create_submission_attachment with allowed MIME and <=10 MiB.
-- Assert a server-generated path and at most 3 non-deleted attachments.
-- SVG/PDF/text, zero bytes, and >10 MiB must fail.

-- 4. private Storage
-- Upload to submission-evidence/{own-user-id}/{submission-id}/{attachment-id}.
-- Unrelated user read/update/delete must fail.
-- Signed upload/download tokens must expire.

-- 5. finalization
-- Draft with no text and no ready attachment must fail.
-- Draft with text or ready attachment and active participation can submit.
-- Closed/deadline-expired task cannot submit.
-- Repeated submit must fail.

-- 6. history isolation
-- User A cannot select User B submissions or attachments.
-- Public/anon cannot read private submission metadata.

rollback;
