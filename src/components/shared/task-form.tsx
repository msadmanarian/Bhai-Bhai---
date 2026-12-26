"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { taskSchema } from "@/lib/validations/task";

type TaskFormProps =
  | { mode: "create"; communityId: string }
  | {
      mode: "edit";
      taskId: string;
      title: string;
      description: string;
      capacity: number | null;
      startsAt: string | null;
      endsAt: string | null;
    };

export function TaskForm(props: TaskFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const parsed = taskSchema.safeParse({
      title: String(form.get("title") ?? ""),
      description: String(form.get("description") ?? ""),
      capacity: String(form.get("capacity") ?? ""),
      startsAt: String(form.get("startsAt") ?? "") || null,
      endsAt: String(form.get("endsAt") ?? "") || null,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check task details.");
      setLoading(false);
      return;
    }

    try {
      const url =
        props.mode === "create"
          ? `/api/v1/communities/${props.communityId}/tasks`
          : `/api/v1/tasks/${props.taskId}`;
      const response = await fetch(url, {
        method: props.mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: parsed.data.title,
          description: parsed.data.description,
          capacity: parsed.data.capacity,
          startsAt: parsed.data.startsAt?.toISOString() ?? null,
          endsAt: parsed.data.endsAt?.toISOString() ?? null,
        }),
      });
      const result = (await response.json()) as { message?: string; next?: string };
      if (!response.ok) {
        setError(result.message ?? "Task could not be saved.");
        return;
      }
      router.push(result.next ?? "/dashboard/tasks");
      router.refresh();
    } catch {
      setError("Task could not be saved.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block text-sm font-bold text-ink">
        Task title
        <input
          name="title"
          defaultValue={props.mode === "edit" ? props.title : ""}
          maxLength={120}
          required
          className="mt-2 min-h-12 w-full rounded-radius-md border border-line bg-white px-3.5 text-base text-ink outline-none focus:border-emerald focus:ring-3 focus:ring-mint"
        />
      </label>
      <label className="block text-sm font-bold text-ink">
        Description and participation requirements
        <textarea
          name="description"
          defaultValue={props.mode === "edit" ? props.description : ""}
          maxLength={10000}
          rows={7}
          required
          className="mt-2 w-full resize-y rounded-radius-md border border-line bg-white px-3.5 py-3 text-base text-ink outline-none focus:border-emerald focus:ring-3 focus:ring-mint"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-bold text-ink">
          Start date
          <input
            name="startsAt"
            type="datetime-local"
            defaultValue={props.mode === "edit" ? props.startsAt?.slice(0, 16) ?? "" : ""}
            className="mt-2 min-h-12 w-full rounded-radius-md border border-line bg-white px-3.5 text-base text-ink outline-none focus:border-emerald"
          />
        </label>
        <label className="block text-sm font-bold text-ink">
          Deadline
          <input
            name="endsAt"
            type="datetime-local"
            defaultValue={props.mode === "edit" ? props.endsAt?.slice(0, 16) ?? "" : ""}
            className="mt-2 min-h-12 w-full rounded-radius-md border border-line bg-white px-3.5 text-base text-ink outline-none focus:border-emerald"
          />
        </label>
      </div>
      <label className="block text-sm font-bold text-ink">
        Participant capacity
        <input
          name="capacity"
          type="number"
          min={1}
          defaultValue={props.mode === "edit" ? props.capacity ?? "" : ""}
          placeholder="Unlimited"
          className="mt-2 min-h-12 w-full rounded-radius-md border border-line bg-white px-3.5 text-base text-ink outline-none focus:border-emerald"
        />
      </label>
      {error ? <p role="alert" className="rounded-radius-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">{error}</p> : null}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Please wait…" : props.mode === "create" ? "Create task" : "Save task"}
      </Button>
    </form>
  );
}
