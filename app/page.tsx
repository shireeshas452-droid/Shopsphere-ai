"use client";
import { useEffect, useState } from "react";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<any[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [showWishlist, setShowWishlist] = useState(false);
  const [viewed, setViewed] = useState<number[]>([]);
  const [step, setStep] = useState<"shop" | "checkout" | "done">("shop");
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", payment: "Mock Card" });
  const [error, setError] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [lastOrder, setLastOrder] = useState<any>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<any[]>([
    { from: "bot", text: "Hi! Ask me for products, like 'beauty under 20' or 'laptop'." },
  ]);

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
      const o = localStorage.getItem("orders");
      if (o) setOrders(JSON.parse(o));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("wishlist", JSON.stringify(wishlist));
    } catch {}
  }, [wishlist, ready]);

  const toggleWish = (id: number) => {
    setWishlist(wishlist.includes(id) ? wishlist.filter((w) => w !== id) : [...wishlist, id]);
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

  const askBot = () => {
    const q = chatInput.trim().toLowerCase();
    if (!q) return;
    const num = q.match(/(\d+)/);
    const max = num ? Number(num[1]) : Infinity;
    const skip = ["under", "below", "show", "find", "for", "the", "and", "with", "less", "than", "price", "need", "want", "get"];
    const words = q
      .replace(/[^a-z\s]/g, " ")
      .split(" ")
      .map((w) => w.replace(/s$/, ""))
      .filter((w) => w.length > 2 && !skip.includes(w));
    const found = products
      .filter(
        (p) =>
          p.price <= max &&
          (words.length === 0 ||
            words.some((w) => (p.title + " " + p.category).toLowerCase().includes(w)))
      )
      .slice(0, 3);
    const reply =
      found.length > 0
        ? { from: "bot", text: "Here are some picks for you:", items: found }
        : { from: "bot", text: "Sorry, I could not find that. Try 'laptop', 'beauty' or 'under 50'." };
    setMessages([...messages, { from: "user", text: chatInput }, reply]);
    setChatInput("");
  };

  const openProduct = (p: any) => {
    setViewed([p.id, ...viewed.filter((v) => v !== p.id)].slice(0, 5));
  };
  const recentlyViewed: any[] = viewed
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);
  const lastViewed = recentlyViewed[0];
  const similar: any[] = lastViewed
    ? products
        .filter((p) => p.category === lastViewed.category && p.id !== lastViewed.id)
        .slice(0, 4)
    : [];

  const shown = products.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) &&
      (!showWishlist || wishlist.includes(p.id))
  );

  const box = { border: "1px solid #999", padding: 8, marginTop: 10, width: "100%", maxWidth: 400 } as const;
  const dark = { background: "black", color: "white", padding: "6px 12px", borderRadius: 6 } as const;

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

      {showWishlist && wishlist.length === 0 && <p>Your wishlist is empty. Tap the ♡ on a product.</p>}
      {shown.length === 0 && !(showWishlist && wishlist.length === 0) && <p>No products found.</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginTop: 16 }}>
        {shown.map((p) => (
          <div key={p.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12, position: "relative" }}>
            <button
              onClick={() => toggleWish(p.id)}
              aria-label="Toggle wishlist"
              style={{ position: "absolute", top: 8, right: 8, fontSize: 24, color: "crimson", background: "white", borderRadius: 20, width: 36, height: 36 }}
            >
              {wishlist.includes(p.id) ? "♥" : "♡"}
            </button>
            <img src={p.thumbnail} alt={p.title} onClick={() => openProduct(p)} style={{ width: "100%", cursor: "pointer" }} />
            <h3>{p.title}</h3>
            <p>${p.price}</p>
            <button onClick={() => addToCart(p)} style={dark}>Add to Cart</button>
          </div>
        ))}
      </div>

      {recentlyViewed.length > 0 && (
        <div style={{ marginTop: 30 }}>
          <h2 style={{ fontSize: 22, fontWeight: "bold" }}>Recently Viewed</h2>
          <div style={{ display: "flex", gap: 12, overflowX: "auto", marginTop: 8 }}>
            {recentlyViewed.map((p) => (
              <div key={p.id} style={{ minWidth: 120, border: "1px solid #ccc", borderRadius: 8, padding: 8 }}>
                <img src={p.thumbnail} alt={p.title} style={{ width: "100%" }} />
                <p style={{ fontSize: 12 }}>{p.title}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {similar.length > 0 && (
        <div style={{ marginTop: 30 }}>
          <h2 style={{ fontSize: 22, fontWeight: "bold" }}>Similar Products</h2>
          <div style={{ display: "flex", gap: 12, overflowX: "auto", marginTop: 8 }}>
            {similar.map((p) => (
              <div key={p.id} style={{ minWidth: 160, border: "1px solid #ccc", borderRadius: 8, padding: 8 }}>
                <img src={p.thumbnail} alt={p.title} style={{ width: "100%" }} />
                <p style={{ fontSize: 12 }}>{p.title}</p>
                <button onClick={() => addToCart(p)} style={{ background: "black", color: "white", padding: "4px 8px", borderRadius: 6 }}>
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <h2 style={{ fontSize: 22, fontWeight: "bold", marginTop: 30 }}>Order History</h2>
      {orders.length === 0 && <p>No orders yet.</p>}
      {orders.map((o) => (
        <div key={o.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 10, marginTop: 8 }}>
          <b>{o.id}</b> | {o.date} | ${o.total.toFixed(2)} | {o.status}
        </div>
      ))}

      <div style={{ position: "fixed", bottom: 16, right: 16, zIndex: 50 }}>
        {chatOpen && (
          <div style={{ width: 280, height: 360, background: "white", border: "2px solid black", borderRadius: 10, display: "flex", flexDirection: "column", marginBottom: 8 }}>
            <div style={{ background: "black", color: "white", padding: 8, fontWeight: "bold" }}>ShopSphere Assistant</div>
            <div style={{ flex: 1, overflowY: "auto", padding: 8, color: "black" }}>
              {messages.map((m, i) => (
                <div key={i} style={{ marginBottom: 8, textAlign: m.from === "user" ? "right" : "left" }}>
                  <span style={{ display: "inline-block", background: m.from === "user" ? "#d1fae5" : "#eee", padding: "4px 8px", borderRadius: 8 }}>{m.text}</span>
                  {m.items && m.items.map((p: any) => (
                    <div key={p.id} style={{ border: "1px solid #ccc", borderRadius: 6, padding: 6, marginTop: 4 }}>
                      <b style={{ fontSize: 12 }}>{p.title}</b> - ${p.price}
                      <br />
                      <button onClick={() => addToCart(p)} style={{ background: "black", color: "white", padding: "2px 8px", borderRadius: 4, fontSize: 12 }}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 4, padding: 6 }}>
              <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") askBot(); }} placeholder="Type here..." style={{ flex: 1, border: "1px solid #999", padding: 4, color: "black" }} />
              <button onClick={askBot} style={{ background: "black", color: "white", padding: "4px 10px", borderRadius: 6 }}>Send</button>
            </div>
          </div>
        )}
        <button onClick={() => setChatOpen(!chatOpen)} style={{ background: "black", color: "white", padding: "10px 16px", borderRadius: 24, float: "right" }}>
          {chatOpen ? "Close" : "💬 Chat"}
        </button>
      </div>
    </main>
  );
}