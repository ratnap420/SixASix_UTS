"use client";
import { useState } from "react";

type Item = {
  id: string;
  quantity: number;
  price?: number; // tidak ada field price di relasi kamu, jadi opsional aja
  product: { id: string; title: string };
};

type Order = {
  id: string;
  dateTime: string | null;
  total: number;
  status: "PENDING"|"PROCESSING"|"SHIPPED"|"DELIVERED"|"CANCELED";
  products: Item[];
};

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null); setOrder(null);
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      if (!res.ok) throw new Error("Order tidak ditemukan");
      const data = await res.json();
      setOrder(data.order);
    } catch (err:any) {
      setError(err.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-semibold mb-4">Track Order</h1>
      <form onSubmit={submit} className="flex gap-2 mb-6">
        <input
          value={orderId}
          onChange={e=>setOrderId(e.target.value)}
          placeholder="Masukkan Order ID (UUID)"
          className="input input-bordered flex-1"
        />
        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Loading..." : "Lacak"}
        </button>
      </form>

      {error && <div className="alert alert-error mb-4">{error}</div>}

      {order && (
        <div className="card border">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Order #{order.id.slice(0,8)}</h2>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-sm opacity-70">
              Tanggal: {order.dateTime ? new Date(order.dateTime).toLocaleString() : "-"}
            </p>
            <p className="mt-2">Total: <b>Rp {order.total}</b></p>

            <div className="divider">Items</div>
            <ul className="space-y-2">
              {order.products.map((it)=>(
                <li key={it.id} className="flex items-center justify-between">
                  <span>{it.product?.title} × {it.quantity}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }:{
  status: "PENDING"|"PROCESSING"|"SHIPPED"|"DELIVERED"|"CANCELED"
}) {
  const map: Record<string, string> = {
    PENDING: "badge-warning",
    PROCESSING: "badge-info",
    SHIPPED: "badge-accent",
    DELIVERED: "badge-success",
    CANCELED: "badge-error",
  };
  return <span className={`badge ${map[status]}`}>{status}</span>;
}
