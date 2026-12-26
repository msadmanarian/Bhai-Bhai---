"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { updateCommunitySchema, createCommunitySchema } from "@/lib/validations/community";

type CommunityFormProps =
  | { mode: "create" }
  | { mode: "edit"; communityId: string; name: string; description: string | null };

export function CommunityForm(props: CommunityFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const values =
      props.mode === "create"
        ? {
            name: String(form.get("name") ?? ""),
            slug: String(form.get("slug") ?? ""),
            description: String(form.get("description") ?? "") || null,
          }
        : {
            name: String(form.get("name") ?? ""),
            description: String(form.get("description") ?? "") || null,
          };
    const parsed =
      props.mode === "create"
        ? createCommunitySchema.safeParse(values)
        : updateCommunitySchema.safeParse(values);

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check community details.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        props.mode === "create" ? "/api/v1/communities" : `/api/v1/communities/${props.communityId}`,
        {
          method: props.mode === "create" ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        },
      );
      const result = (await response.json()) as { message?: string; next?: string };
      if (!response.ok) {
        setError(result.message ?? "Community could not be saved.");
        return;
      }
      router.push(result.next ?? "/dashboard/communities");
      router.refresh();
    } catch {
      setError("Community could not be saved.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block text-sm font-bold text-ink">
        Community name
        <input
          name="name"
          defaultValue={props.mode === "edit" ? props.name : ""}
          maxLength={100}
          required
          className="mt-2 min-h-12 w-full rounded-radius-md border border-line bg-white px-3.5 text-base text-ink outline-none focus:border-emerald focus:ring-3 focus:ring-mint"
        />
      </label>
      {props.mode === "create" ? (
        <label className="block text-sm font-bold text-ink">
          Community link
          <input
            name="slug"
            maxLength={100}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            required
            placeholder="dhaka-study-circle"
            className="mt-2 min-h-12 w-full rounded-radius-md border border-line bg-white px-3.5 text-base text-ink outline-none focus:border-emerald focus:ring-3 focus:ring-mint"
          />
          <span className="mt-1 block text-xs font-normal text-ink-muted">Lowercase letters, numbers, and hyphens.</span>
        </label>
      ) : null}
      <label className="block text-sm font-bold text-ink">
        Description
        <textarea
          name="description"
          defaultValue={props.mode === "edit" ? props.description ?? "" : ""}
          maxLength={2000}
          rows={5}
          className="mt-2 w-full resize-y rounded-radius-md border border-line bg-white px-3.5 py-3 text-base text-ink outline-none focus:border-emerald focus:ring-3 focus:ring-mint"
        />
      </label>
      {error ? <p role="alert" className="rounded-radius-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">{error}</p> : null}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Please wait…" : props.mode === "create" ? "Create community" : "Save changes"}
      </Button>
    </form>
  );
}
