"use client";
import { useEffect, useState } from "react";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<any[]>([]);

  useEffect(() => {
    fetch("https://dummyjson.com/products?limit=100")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products);
        setLoading(false);
      });
  }, []);

  const addToCart = (p: any) => {
    const found = cart.find((c) => c.id === p.id);
    if (found) {
      setCart(cart.map((c) => (c.id === p.id ? { ...c, qty: c.qty + 1 } : c)));
    } else {
      setCart([...cart, { ...p, qty: 1 }]);
    }
  };

  const changeQty = (id: number, d: number) => {
    setCart(
      cart
        .map((c) => (c.id === id ? { ...c, qty: c.qty + d } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const removeItem = (id: number) => setCart(cart.filter((c) => c.id !== id));

  const count = cart.reduce((s, c) => s + c.qty, 0);
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);

  const shown = products.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <main style={{ padding: 20 }}>
      <h1 style={{ fontSize: 28, fontWeight: "bold" }}>ShopSphere AI</h1>
      <p>Cart items: {count}</p>

      {cart.length > 0 && (
        <div style={{ border: "2px solid black", borderRadius: 8, padding: 12, marginTop: 12 }}>
          <h2 style={{ fontWeight: "bold" }}>Your Cart</h2>
          {cart.map((c) => (
            <div key={c.id} style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8 }}>
              <span style={{ flex: 1 }}>{c.title} (${c.price})</span>
              <button onClick={() => changeQty(c.id, -1)}>-</button>
              <span>{c.qty}</span>
              <button onClick={() => changeQty(c.id, 1)}>+</button>
              <button onClick={() => removeItem(c.id)} style={{ color: "red" }}>Remove</button>
            </div>
          ))}
          <p style={{ marginTop: 10, fontWeight: "bold" }}>Total: ${total.toFixed(2)}</p>
          <button onClick={() => setCart([])} style={{ background: "black", color: "white", padding: "6px 12px", borderRadius: 6 }}>
            Clear Cart
          </button>
        </div>
      )}

      <input
        placeholder="Search products..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ border: "1px solid #999", padding: 8, marginTop: 16, width: 250 }}
      />
      {shown.length === 0 && <p>No products found.</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginTop: 16 }}>
        {shown.map((p) => (
          <div key={p.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12 }}>
            <img src={p.thumbnail} alt={p.title} style={{ width: "100%" }} />
            <h3>{p.title}</h3>
            <p>${p.price}</p>
            <button onClick={() => addToCart(p)} style={{ background: "black", color: "white", padding: "6px 12px", borderRadius: 6 }}>
              Add to Cart
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}