"use client";
import { useState } from "react";

const ALL = ["PENDING","PROCESSING","SHIPPED","DELIVERED","CANCELED"] as const;
type Status = typeof ALL[number];

export default function OrderStatusSelect({ orderId, initial }:{
  orderId: string; initial: Status;
}) {
  const [status, setStatus] = useState<Status>(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const save = async () => {
    setSaving(true); setMsg(null);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type":"application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Gagal update status");
      setMsg("Status diperbarui");
    } catch (e:any) {
      setMsg(e.message || "Error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <select
        className="select select-bordered"
        value={status}
        onChange={e=>setStatus(e.target.value as Status)}
      >
        {ALL.map(s=> <option key={s} value={s}>{s}</option>)}
      </select>
      <button className="btn btn-primary" onClick={save} disabled={saving}>
        {saving ? "Saving..." : "Save"}
      </button>
      {msg && <span className="text-sm opacity-70">{msg}</span>}
    </div>
  );
}
