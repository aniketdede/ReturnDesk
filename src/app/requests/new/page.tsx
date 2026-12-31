"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import RequestFields, { readFields } from "@/components/RequestFields";
import { api, button, Req } from "@/lib/client";

export default function NewRequest() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api<{ data: Req }>("/api/requests", "POST", readFields(e.currentTarget));
      router.push(`/requests/${data.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl space-y-3 p-4">
      <Link href="/">← Back</Link>
      <h1 className="text-2xl font-bold">New request</h1>
      <form onSubmit={submit} className="space-y-3">
        <RequestFields />
        {error && <p className="text-red-600">{error}</p>}
        <button className={button} disabled={busy}>{busy ? "Saving…" : "Create"}</button>
      </form>
    </main>
  );
}