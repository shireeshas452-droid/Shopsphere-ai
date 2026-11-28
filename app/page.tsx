"use client";
import { useEffect, useState } from "react";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<any[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [viewed, setViewed] = useState<number[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [showWishlist, setShowWishlist] = useState(false);
  const [step, setStep] = useState<"shop" | "checkout" | "done">("shop");
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", payment: "Mock Card" });
  const [error, setError] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [lastOrder, setLastOrder] = useState<any>(null);

  useEffect(() => {
    fetch("https://dummyjson.com/products?limit=100")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products);
        setLoading(false);
      });
    try {
      const w = localStorage.getItem("wishlist");
      if (w) setWishlist(JSON.parse(w));
      const v = localStorage.getItem("viewed");
      if (v) setViewed(JSON.parse(v));
      const o = localStorage.getItem("orders");
      if (o) setOrders(JSON.parse(o));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("wishlist", JSON.stringify(wishlist));
      localStorage.setItem("viewed", JSON.stringify(viewed));
    } catch {}
  }, [wishlist, viewed, ready]);

  const toggleWish = (id: number) => {
    setWishlist(wishlist.includes(id) ? wishlist.filter((w) => w !== id) : [...wishlist, id]);
  };

  const openProduct = (p: any) => {
    setSelected(p);
    setViewed([p.id, ...viewed.filter((i) => i !== p.id)].slice(0, 8));
    window.scrollTo(0, 0);
  };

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

  const placeOrder = () => {
    if (!form.name.trim() || !form.address.trim()) {
      setError("Please enter your name and delivery address.");
      return;
    }
    if (!form.email.includes("@")) {
      setError("Please enter a valid email.");
      return;
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      setError("Phone number must be exactly 10 digits.");
      return;
    }
    const order = {
      id: "SS" + Date.now().toString().slice(-6),
      total: total,
      payment: form.payment,
      name: form.name,
      status: "Placed",
      date: new Date().toLocaleString(),
    };
    const updated = [order, ...orders];
    setOrders(updated);
    try {
      localStorage.setItem("orders", JSON.stringify(updated));
    } catch {}
    setLastOrder(order);
    setCart([]);
    setError("");
    setStep("done");
  };

  // ---------- Recommendation rules ----------
  const trending = [...products].sort((a, b) => b.rating - a.rating).slice(0, 6);

  const recentlyViewed = viewed
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  const interest: Record<string, number> = {};
  [...viewed, ...wishlist].forEach((id) => {
    const p = products.find((x) => x.id === id);
    if (p) interest[p.category] = (interest[p.category] || 0) + 1;
  });

  const forYou =
    viewed.length + wishlist.length === 0
      ? []
      : products
          .filter((p) => !viewed.includes(p.id))
          .map((p) => ({ p, score: (interest[p.category] || 0) * 2 + p.rating / 5 }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 6)
          .map((x) => x.p);

  const similar = selected
    ? products.filter((p) => p.category === selected.category && p.id !== selected.id).slice(0, 4)
    : [];

  const shown = products.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) &&
      (!showWishlist || wishlist.includes(p.id))
  );

  const box = { border: "1px solid #999", padding: 8, marginTop: 10, width: "100%", maxWidth: 400 } as const;
  const dark = { background: "black", color: "white", padding: "6px 12px", borderRadius: 6 } as const;
  const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginTop: 12 } as const;

  const card = (p: any) => (
    <div key={p.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12, position: "relative" }}>
      <button
        onClick={() => toggleWish(p.id)}
        aria-label="Toggle wishlist"
        style={{ position: "absolute", top: 8, right: 8, fontSize: 24, color: "crimson", background: "white", borderRadius: 20, width: 36, height: 36 }}
      >
        {wishlist.includes(p.id) ? "♥" : "♡"}
      </button>
      <img src={p.thumbnail} alt={p.title} onClick={() => openProduct(p)} style={{ width: "100%", cursor: "pointer" }} />
      <h3 onClick={() => openProduct(p)} style={{ cursor: "pointer" }}>{p.title}</h3>
      <p>${p.price} | ⭐ {p.rating}</p>
      <button onClick={() => addToCart(p)} style={dark}>Add to Cart</button>
    </div>
  );

  const row = (title: string, list: any[]) =>
    list.length === 0 ? null : (
      <div key={title} style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: "bold" }}>{title}</h2>
        <div style={grid}>{list.map(card)}</div>
      </div>
    );

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;

  if (step === "checkout") {
    return (
      <main style={{ padding: 20 }}>
        <h1 style={{ fontSize: 26, fontWeight: "bold" }}>Checkout</h1>
        <p>Items: {count} | Total: ${total.toFixed(2)}</p>
        <input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={box} />
        <br />
        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={box} />
        <br />
        <input placeholder="10-digit phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={box} />
        <br />
        <textarea placeholder="Delivery address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} style={box} />
        <br />
        <select value={form.payment} onChange={(e) => setForm({ ...form, payment: e.target.value })} style={box}>
          <option>Mock Card</option>
          <option>Mock UPI</option>
          <option>Mock Cash on Delivery</option>
        </select>
        <p style={{ fontSize: 12, marginTop: 6 }}>This is a demo. No real payment is made.</p>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <button onClick={placeOrder} style={{ ...dark, background: "green", padding: "8px 16px", marginTop: 10 }}>
          Place Order
        </button>{" "}
        <button onClick={() => setStep("shop")} style={{ padding: "8px 16px", marginTop: 10 }}>
          Back
        </button>
      </main>
    );
  }

  if (step === "done" && lastOrder) {
    return (
      <main style={{ padding: 20 }}>
        <h1 style={{ fontSize: 26, fontWeight: "bold" }}>Order placed! 🎉</h1>
        <p>Order ID: <b>{lastOrder.id}</b></p>
        <p>Total: ${lastOrder.total.toFixed(2)} ({lastOrder.payment})</p>
        <p>Thank you, {lastOrder.name}.</p>
        <button onClick={() => setStep("shop")} style={{ ...dark, marginTop: 10 }}>
          Continue Shopping
        </button>
      </main>
    );
  }

  return (
    <main style={{ padding: 20 }}>
      <h1 style={{ fontSize: 28, fontWeight: "bold" }}>ShopSphere AI 🛍️</h1>
      <p>Cart items: {count} | Wishlist: {wishlist.length}</p>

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
          <button onClick={() => setStep("checkout")} style={{ ...dark, background: "green" }}>Checkout</button>{" "}
          <button onClick={() => setCart([])} style={dark}>Clear Cart</button>
        </div>
      )}

      {selected ? (
        <div style={{ border: "2px solid #333", borderRadius: 8, padding: 16, marginTop: 16 }}>
          <button onClick={() => setSelected(null)} style={{ ...dark }}>← Back to all products</button>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 12 }}>
            <img src={selected.thumbnail} alt={selected.title} style={{ width: 220 }} />
            <div style={{ flex: 1, minWidth: 200 }}>
              <h2 style={{ fontSize: 22, fontWeight: "bold" }}>{selected.title}</h2>
              <p>Category: {selected.category} | ⭐ {selected.rating}</p>
              <p style={{ marginTop: 8 }}>{selected.description}</p>
              <p style={{ marginTop: 8 }}><b>${selected.price}</b></p>
              <button onClick={() => addToCart(selected)} style={{ ...dark, marginTop: 8 }}>Add to Cart</button>{" "}
              <button onClick={() => toggleWish(selected.id)} style={{ fontSize: 22, color: "crimson" }}>
                {wishlist.includes(selected.id) ? "♥" : "♡"}
              </button>
            </div>
          </div>
          {row("Similar Products", similar)}
        </div>
      ) : (
        <>
          <div style={{ marginTop: 16 }}>
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ border: "1px solid #999", padding: 8, width: 250 }}
            />{" "}
            <button
              onClick={() => setShowWishlist(!showWishlist)}
              style={{ ...dark, background: showWishlist ? "crimson" : "black" }}
            >
              {showWishlist ? "Show All Products" : "♥ My Wishlist (" + wishlist.length + ")"}
            </button>
          </div>

          {!showWishlist && search === "" && (
            <>
              {row("Recommended for You", forYou)}
              {row("Recently Viewed", recentlyViewed)}
              {row("Trending (Top Rated)", trending)}
            </>
          )}

          <h2 style={{ fontSize: 20, fontWeight: "bold", marginTop: 24 }}>
            {showWishlist ? "My Wishlist" : "All Products"}
          </h2>
          {showWishlist && wishlist.length === 0 && <p>Your wishlist is empty. Tap the ♡ on a product.</p>}
          {shown.length === 0 && !(showWishlist && wishlist.length === 0) && <p>No products found.</p>}
          <div style={grid}>{shown.map(card)}</div>
        </>
      )}

      <h2 style={{ fontSize: 22, fontWeight: "bold", marginTop: 30 }}>Order History</h2>
      {orders.length === 0 && <p>No orders yet.</p>}
      {orders.map((o) => (
        <div key={o.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 10, marginTop: 8 }}>
          <b>{o.id}</b> | {o.date} | ${o.total.toFixed(2)} | {o.status}
        </div>
      ))}
    </main>
  );
}  