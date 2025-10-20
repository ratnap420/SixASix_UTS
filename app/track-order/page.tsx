"use client";
import { useEffect, useState } from "react";

type Item = { id: string; quantity: number; product: { id: string; title: string } };
type Order = {
  id: string;
  orderNumber?: number;
  dateTime: string | null;
  total: number;
  status: "PENDING"|"PROCESSING"|"SHIPPED"|"DELIVERED"|"CANCELED";
  products: Item[];
};

export default function MyOrdersPage() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function loadOrders(query?: string) {
    setLoading(true); setError(null);
    try {
      const url = query?.trim() ? `/api/my-orders?q=${encodeURIComponent(query.trim())}` : "/api/my-orders";
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setOrders(data.orders ?? []);
    } catch {
      setError("Gagal memuat pesanan. Pastikan Anda sudah login.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadOrders(); }, []);

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">My Orders</h1>
        <div className="flex gap-2">
          <input
            value={q}
            onChange={(e)=>setQ(e.target.value)}
            placeholder="Cari: #Nomor, Produk, Nama"
            className="input input-bordered px-3 py-2 rounded-md"
          />
          <button onClick={()=>loadOrders(q)} className="btn px-4 py-2 rounded-md">Cari</button>
        </div>
      </div>

      {loading && <div className="text-sm text-neutral-500">Memuat…</div>}
      {error && <div className="text-sm text-error">{error}</div>}

      {!loading && !error && orders.length === 0 && (
        <p className="text-sm text-neutral-500">Belum ada pesanan.</p>
      )}

      <ul className="space-y-3">
        {orders.map((o) => (
          <li key={o.id} className="border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="font-medium">Order #{o.orderNumber ?? "-"}</div>
              <div className="text-sm">{o.dateTime ? new Date(o.dateTime).toLocaleString() : ""}</div>
            </div>
            <div className="text-sm mt-1">Status: <StatusBadge status={o.status} /></div>
            <div className="mt-2 text-sm text-neutral-700">Total: Rp {o.total?.toLocaleString?.("id-ID") ?? o.total}</div>
            <ul className="mt-2 text-sm list-disc pl-5">
              {o.products?.map((it) => (
                <li key={it.id}>{it.product?.title} × {it.quantity}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StatusBadge({ status }:{ status: "PENDING"|"PROCESSING"|"SHIPPED"|"DELIVERED"|"CANCELED" }) {
  const map: Record<string, string> = {
    PENDING: "badge-warning",
    PROCESSING: "badge-info",
    SHIPPED: "badge-accent",
    DELIVERED: "badge-success",
    CANCELED: "badge-error",
  };
  return <span className={`badge ${map[status]}`}>{status}</span>;
}