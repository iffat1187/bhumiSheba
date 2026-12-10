"use client";
import { useActionState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export type FormResult = { error?: string; ok?: string };
export function WorkForm({
  action,
  children,
  label,
}: {
  action: (state: FormResult, data: FormData) => Promise<FormResult>;
  children?: ReactNode;
  label: string;
}) {
  const [result, submit, pending] = useActionState(action, {});
  return (
    <form className="grid gap-3.5" action={submit}>
      {children}
      {result.error && (
        <p className="text-[#9a241b]" role="alert">
          {result.error}
        </p>
      )}
      {result.ok && (
        <p className="text-[#166243]" role="status">
          {result.ok}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : label}
      </Button>
    </form>
  );
}
