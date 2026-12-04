"use client";
import { useEffect, useState } from "react";

export default function Admin() {
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    try {
      const o = localStorage.getItem("orders");
      if (o) setOrders(JSON.parse(o));
    } catch {}
    fetch("https://dummyjson.com/products?limit=100")
      .then((r) => r.json())
      .then((d) => setProducts(d.products));
  }, []);

  const setStatus = (id: string, status: string) => {
    const updated = orders.map((o) => (o.id === id ? { ...o, status } : o));
    setOrders(updated);
    try {
      localStorage.setItem("orders", JSON.stringify(updated));
    } catch {}
  };

  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const lowStock = products.filter((p) => p.stock < 20).length;
  const shown = products.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()));
  const card = { border: "1px solid #ccc", borderRadius: 8, padding: 12, minWidth: 140 } as const;
  const cell = { border: "1px solid #ccc", padding: 6, textAlign: "left" } as const;

  return (
    <main style={{ padding: 20 }}>
      <h1 style={{ fontSize: 28, fontWeight: "bold" }}>ShopSphere Admin</h1>
      <p><a href="/" style={{ color: "blue" }}>Back to shop</a></p>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 12 }}>
        <div style={card}><p>Total Orders</p><b style={{ fontSize: 24 }}>{orders.length}</b></div>
        <div style={card}><p>Revenue</p><b style={{ fontSize: 24 }}>${revenue.toFixed(2)}</b></div>
        <div style={card}><p>Products</p><b style={{ fontSize: 24 }}>{products.length}</b></div>
        <div style={card}><p>Low Stock</p><b style={{ fontSize: 24, color: "red" }}>{lowStock}</b></div>
      </div>

      <h2 style={{ fontSize: 22, fontWeight: "bold", marginTop: 24 }}>Orders</h2>
      {orders.length === 0 && <p>No orders yet. Place an order in the shop first.</p>}
      {orders.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table style={{ borderCollapse: "collapse", width: "100%" }}>
            <thead>
              <tr>
                <th style={cell}>Order ID</th>
                <th style={cell}>Customer</th>
                <th style={cell}>Total</th>
                <th style={cell}>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td style={cell}>{o.id}</td>
                  <td style={cell}>{o.name}</td>
                  <td style={cell}>${o.total.toFixed(2)}</td>
                  <td style={cell}>
                    <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
                      <option>Placed</option>
                      <option>Shipped</option>
                      <option>Delivered</option>
                      <option>Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 style={{ fontSize: 22, fontWeight: "bold", marginTop: 24 }}>Products</h2>
      <input
        placeholder="Search products..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
        style={{ border: "1px solid #999", padding: 6, marginBottom: 8 }}
      />
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th style={cell}>Name</th>
              <th style={cell}>Category</th>
              <th style={cell}>Price</th>
              <th style={cell}>Stock</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id}>
                <td style={cell}>{p.title}</td>
                <td style={cell}>{p.category}</td>
                <td style={cell}>${p.price}</td>
                <td style={{ ...cell, color: p.stock < 20 ? "red" : "black" }}>{p.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}