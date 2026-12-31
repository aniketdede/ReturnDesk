import { input, label, REASONS, Req } from "@/lib/client";

export function readFields(form: HTMLFormElement) {
  const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
  return { ...f, quantity: Number(f.quantity), customerPhone: f.customerPhone.trim() || null };
}

const FIELDS = [
  ["customerName", "Customer name", "text"],
  ["customerEmail", "Email", "email"],
  ["customerPhone", "Phone (optional)", "tel"],
  ["orderNo", "Order number", "text"],
  ["itemName", "Item", "text"],
  ["quantity", "Quantity", "number"],
] as const;

export default function RequestFields({ row }: { row?: Req }) {
  return (
    <>
      {FIELDS.map(([name, text, type]) => (
        <label key={name} className="block">
          {text}
          <input className={input} name={name} type={type} min={1}
            required={name !== "customerPhone"}
            defaultValue={row?.[name] ?? (name === "quantity" ? 1 : "")} />
        </label>
      ))}
      <label className="block">
        Reason
        <select className={input} name="reason" defaultValue={row?.reason}>
          {REASONS.map((r) => <option key={r} value={r}>{label(r)}</option>)}
        </select>
      </label>
    </>
  );
}