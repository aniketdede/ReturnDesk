"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, button, COLORS, input, label, REASONS, Req, STATUSES } from "@/lib/client";

type Result = { url: string; data: Req[]; total: number; error?: string };

export default function Home() {
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [reason, setReason] = useState("");
  const [sort, setSort] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Result>();

  // Debounce: search 400ms after typing stops
  useEffect(() => {
    const t = setTimeout(() => { setQ(text); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [text]);

  const [field, order] = sort.split(":");
  const url = "/api/requests?" + new URLSearchParams({ q, status, reason, sort: field, order, page: String(page) });
  const loading = result?.url !== url;

  useEffect(() => {
    let stale = false;
    api<Result>(url)
      .then((r) => { if (!stale) setResult({ ...r, url }); })
      .catch((e) => { if (!stale) setResult({ url, data: [], total: 0, error: e.message }); });
    return () => { stale = true; };
  }, [url]);

  const pages = Math.max(1, Math.ceil((result?.total ?? 0) / 10));
  const filter = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    set(e.target.value);
    setPage(1);
  };
  const clearFilters = () => {
    setText("");
    setQ("");
    setStatus("");
    setReason("");
    setPage(1);
  };

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">ReturnDesk</h1>
        <Link className={button} href="/requests/new">New request</Link>
      </div>
      <input className={input} placeholder="Search customer, order or reference"
        value={text} maxLength={100} onChange={(e) => setText(e.target.value)} />
      <div className="grid gap-2 sm:grid-cols-3">
        <select className={input} value={status} onChange={filter(setStatus)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        <select className={input} value={reason} onChange={filter(setReason)}>
          <option value="">All reasons</option>
          {REASONS.map((r) => <option key={r} value={r}>{label(r)}</option>)}
        </select>
        <select className={input} value={sort} onChange={filter(setSort)}>
          <option value="createdAt:desc">Newest first</option>
          <option value="createdAt:asc">Oldest first</option>
          <option value="customerName:asc">Customer A–Z</option>
          <option value="orderNo:asc">Order number</option>
          <option value="status:asc">Status</option>
        </select>
      </div>

      <div className="flex justify-between text-sm">
        <span>{!loading && !result.error && `${result.total} requests found`}</span>
        {(text || status || reason) && (
          <button className="text-blue-500 underline" onClick={clearFilters}>Clear filters</button>
        )}
      </div>

      {loading ? <p>Loading…</p>
        : result.error ? <p className="text-red-600">{result.error}</p>
        : result.data.length === 0 ? <p>No requests found.</p>
        : result.data.map((r) => (
          <Link key={r.id} href={`/requests/${r.id}`}
            className="block rounded-xl border border-gray-500/30 p-4 shadow-sm transition hover:border-blue-500 hover:bg-blue-500/5">
            <div className="flex justify-between gap-2">
              <b>{r.reference}</b>
              <span className={`rounded-full px-3 py-0.5 text-sm font-medium text-black ${COLORS[r.status]}`}>
                {label(r.status)}
              </span>
            </div>
            <p className="break-words">{r.customerName} · {r.orderNo}</p>
            <p className="text-sm text-gray-500">{r.itemName} × {r.quantity} · {label(r.reason)}</p>
          </Link>
        ))}

      <div className="flex items-center justify-between">
        <button className={button} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page} of {pages}</span>
        <button className={button} disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </main>
  );
}