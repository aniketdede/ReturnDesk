"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import RequestFields, { readFields } from "@/components/RequestFields";
import { api, button, COLORS, input, label, Req, RESOLUTIONS } from "@/lib/client";
import { EDITABLE, NEXT, REMOVABLE } from "@/lib/rules";

export default function Detail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const url = `/api/requests/${id}`;
  const [row, setRow] = useState<Req>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resolution, setResolution] = useState("REFUND");
  const [amount, setAmount] = useState("");

  const load = useCallback(
    () => api<{ data: Req }>(url).then((r) => setRow(r.data)).catch((e) => setError(e.message)),
    [url],
  );
  useEffect(() => { load(); }, [load]);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try { await action(); } catch (e) { setError((e as Error).message); }
    await load();
    setBusy(false);
  }

  const move = (status: string) =>
    run(() => api(`${url}/status`, "POST", status === "APPROVED"
      ? { status, resolution, refundAmount: resolution === "REFUND" && amount ? Number(amount) : undefined }
      : { status }));

  if (!row) return <p className="p-4">{error || "Loading…"}</p>;

  return (
    <main className="mx-auto max-w-xl space-y-4 p-4 break-words">
      <Link href="/">← Back</Link>
      <h1 className="text-2xl font-bold">{row.reference}</h1>
      <span className={`rounded px-2 text-black ${COLORS[row.status]}`}>{label(row.status)}</span>
      <div>
        <p>{row.customerName} · {row.customerEmail} {row.customerPhone}</p>
        <p>{row.orderNo} · {row.itemName} × {row.quantity}</p>
        <p>Reason: {label(row.reason)}</p>
        {row.resolution && <p>Resolution: {label(row.resolution)} {row.refundAmount && `₹${row.refundAmount}`}</p>}
      </div>
      {error && <p className="text-red-600">{error}</p>}

      {NEXT[row.status].includes("APPROVED") && (
        <div className="space-y-2">
          <select className={input} value={resolution} onChange={(e) => setResolution(e.target.value)}>
            {RESOLUTIONS.map((r) => <option key={r} value={r}>{label(r)}</option>)}
          </select>
          {resolution === "REFUND" && (
            <input className={input} type="number" min="0.01" step="0.01" placeholder="Refund amount"
              value={amount} onChange={(e) => setAmount(e.target.value)} />
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {NEXT[row.status].map((s) => (
          <button key={s} className={button} disabled={busy} onClick={() => move(s)}>
            Mark {label(s)}
          </button>
        ))}
        {REMOVABLE.includes(row.status) && (
          <button className="rounded bg-red-600 px-4 py-2 text-white" disabled={busy}
            onClick={() => confirm("Remove this request?") &&
              run(async () => { await api(url, "DELETE"); router.push("/"); })}>
            Remove
          </button>
        )}
      </div>

      {EDITABLE.includes(row.status) && (
        <details>
          <summary>Edit details</summary>
          <form key={row.updatedAt} className="space-y-3" onSubmit={(e) => {
            e.preventDefault();
            const body = readFields(e.currentTarget);
            run(() => api(url, "PATCH", body));
          }}>
            <RequestFields row={row} />
            <button className={button} disabled={busy}>Save</button>
          </form>
        </details>
      )}

      <h2 className="text-lg font-bold">Notes</h2>
      {row.notes?.length === 0 && <p>No notes yet.</p>}
      {row.notes?.map((n) => (
        <p key={n.id} className="rounded border border-gray-400 p-2">
          {n.body}
          <span className="block text-sm">{new Date(n.createdAt).toLocaleString()}</span>
        </p>
      ))}
      <form className="space-y-2" onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const body = new FormData(form).get("body");
        run(async () => { await api(`${url}/notes`, "POST", { body }); form.reset(); });
      }}>
        <textarea className={input} name="body" required maxLength={2000} placeholder="Add a note" />
        <button className={button} disabled={busy}>Add note</button>
      </form>
    </main>
  );
}