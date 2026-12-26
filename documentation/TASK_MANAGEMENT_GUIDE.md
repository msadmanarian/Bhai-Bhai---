# Task Management Guide

**Status:** Implementation guide for the community task and participation MVP.

## Routes

- `/communities/{id}` — member-visible task list for a community.
- `/communities/{id}/tasks/new` — authorized community administrator task creation.
- `/tasks/{id}` — task detail and participation/status actions.
- `/tasks/{id}/edit` — creator/admin task edit form.
- `/dashboard/tasks` — session user's joined and withdrawn task history.

## Task fields

The existing `tasks` schema supports:

- Title
- Description
- Draft/published/closed/cancelled/archived status
- Community-only visibility
- Optional capacity
- Optional start date
- Optional deadline
- Creator identity

The MVP does not add evidence fields or submission behavior.

## Creation and editing

`POST /api/v1/communities/{id}/tasks` calls `create_task`. It requires an active community-admin role and creates a draft task owned by the verified session user.

`PATCH /api/v1/tasks/{id}` calls `update_task`. It permits the task creator or active community administrator, and only while the task is draft or published. Published tasks remain editable by the implementation, subject to future policy decisions; changing deadline/capacity may require participant reconfirmation before a broader launch.

## Status transitions

`POST /api/v1/tasks/{id}/status` calls `set_task_status`:

- Draft may publish, close, or cancel.
- Published may close or cancel.
- Closed/cancelled tasks are no longer available.

The function requires creator or community-admin authority.

## Participation

`POST /api/v1/tasks/{taskId}/participation` calls `join_task`. The database locks the task row and rechecks:

- Published status
- Optional start date
- Optional deadline
- Active community membership
- Current participant count against capacity
- Duplicate participation

`DELETE /api/v1/tasks/{taskId}/participation` calls `leave_task` and changes the row to `withdrawn`. Rejoining a previously withdrawn task is rejected by the duplicate-protected participation model.

Frontend checks are never treated as authoritative.

## Availability feedback

The UI distinguishes joined, withdrawn, closed, not-yet-started, deadline-passed, and full states. Exact database error text is not returned to clients.
