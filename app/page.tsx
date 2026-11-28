
"use client";

import { useEffect, useState } from "react";

type Product = {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
  qty: number;
};

type Order = {
  id: string;
  name: string;
  items: Product[];
  total: number;
  date: string;
  payment: string;
  status: string;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");

  const [step, setStep] = useState<"shop" | "checkout" | "done">("shop");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    payment: "Mock Card",
  });

  const [error, setError] = useState("");

  // Load products and saved orders
  useEffect(() => {
    fetch("https://dummyjson.com/products?limit=100")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Product loading failed");
        }
        return response.json();
      })
      .then((data) => setProducts(data.products))
      .catch(() => {
        setLoadError("Unable to load products. Please refresh.");
      })
      .finally(() => setLoading(false));

    try {
      const saved = localStorage.getItem("orders");
      if (saved) setOrders(JSON.parse(saved));
    } catch {
      setOrders([]);
    }
  }, []);

  // Add to cart
  const addToCart = (product: Product) => {
    setCart((previous) => {
      const existing = previous.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return previous.map((item) =>
          item.id === product.id
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }

      return [...previous, { ...product, qty: 1 }];
    });
  };

  // Change quantity
  const changeQty = (id: number, amount: number) => {
    setCart((previous) =>
      previous
        .map((item) =>
          item.id === id
            ? { ...item, qty: item.qty + amount }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  // Remove item
  const removeItem = (id: number) => {
    setCart((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  // Cart total
  const count = cart.reduce(
    (sum, item) => sum + item.qty,
    0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  // Place order
  const placeOrder = () => {
    if (
      !form.name.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ||
      !/^\d{10}$/.test(form.phone.trim()) ||
      !form.address.trim()
    ) {
      setError(
        "Please fill all fields correctly. Enter a valid email and 10-digit phone number."
      );
      return;
    }

    if (cart.length === 0) {
      setError("Please add a product to your cart.");
      return;
    }

    const order: Order = {
      id: "SS" + Date.now().toString().slice(-6),
      name: form.name,
      items: cart.map((item) => ({ ...item })),
      total,
      date: new Date().toLocaleString(),
      payment: form.payment,
      status: "Placed",
    };

    const updatedOrders = [order, ...orders];

    try {
      localStorage.setItem(
        "orders",
        JSON.stringify(updatedOrders)
      );
    } catch {
      setError("Could not save your order. Please try again.");
      return;
    }

    setOrders(updatedOrders);
    setLastOrder(order);
    setCart([]);
    setError("");
    setStep("done");
  };

  const shownProducts = products.filter((product) =>
    product.title.toLowerCase().includes(search.toLowerCase())
  );

  const inputStyle = {
    width: "100%",
    maxWidth: 450,
    padding: 12,
    marginTop: 12,
    border: "1px solid #ccc",
    borderRadius: 6,
    color: "#111",
    background: "white",
  } as const;

  const greenButton = {
    backgroundColor: "#16a34a",
    color: "white",
    padding: "12px 22px",
    borderRadius: 6,
    border: "none",
    fontWeight: "bold",
    cursor: "pointer",
  } as const;

  // Loading
  if (loading) {
    return <main style={{ padding: 25 }}>Loading products...</main>;
  }

  return (
    <main
      style={{
        padding: 20,
        maxWidth: 1200,
        margin: "auto",
        color: "#111",
        background: "#fff",
        minHeight: "100vh",
      }}
    >
      <h1 style={{ fontSize: 30, fontWeight: "bold" }}>
        ShopSphere AI 🛍️
      </h1>

      <p>Welcome to our online shopping store!</p>

      {loadError && (
        <p style={{ color: "red" }}>{loadError}</p>
      )}

      {/* SHOP PAGE */}
      {step === "shop" && (
        <>
          <div
            style={{
              border: "2px solid #16a34a",
              borderRadius: 10,
              padding: 15,
              marginTop: 20,
              background: "#f0fdf4",
            }}
          >
            <h2 style={{ fontSize: 23, fontWeight: "bold" }}>
              Your Cart 🛒
            </h2>

            <p>Cart Items: {count}</p>

            {cart.length === 0 ? (
              <p>Your cart is empty. Please add a product.</p>
            ) : (
              <>
                {cart.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: 10,
                      marginTop: 12,
                      paddingBottom: 10,
                      borderBottom: "1px solid #ddd",
                    }}
                  >
                    <span style={{ flex: 1 }}>
                      {item.title} - ${item.price}
                    </span>

                    <button onClick={() => changeQty(item.id, -1)}>
                      -
                    </button>

                    <b>{item.qty}</b>

                    <button onClick={() => changeQty(item.id, 1)}>
                      +
                    </button>

                    <button
                      onClick={() => removeItem(item.id)}
                      style={{ color: "red" }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </>
            )}

            <h3 style={{ marginTop: 15 }}>
              Total: ${total.toFixed(2)}
            </h3>

            {/* ALWAYS VISIBLE GREEN CHECKOUT BUTTON */}
            <button
              onClick={() => {
                if (cart.length === 0) {
                  alert("Please add a product before checkout.");
                  return;
                }
                setError("");
                setStep("checkout");
                window.scrollTo(0, 0);
              }}
              style={{
                ...greenButton,
                marginTop: 12,
                display: "inline-block",
                visibility: "visible",
              }}
            >
              Checkout
            </button>

            <button
              onClick={() => setCart([])}
              style={{
                background: "#222",
                color: "white",
                padding: "12px 18px",
                borderRadius: 6,
                border: "none",
                marginLeft: 10,
                cursor: "pointer",
              }}
            >
              Clear Cart
            </button>
          </div>

          {/* SEARCH */}
          <input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={inputStyle}
          />

          {/* PRODUCTS */}
          <h2 style={{ fontSize: 24, marginTop: 25 }}>
            Our Products
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fill, minmax(200px, 1fr))",
              gap: 18,
              marginTop: 18,
            }}
          >
            {shownProducts.map((product) => (
              <div
                key={product.id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: 10,
                  padding: 12,
                }}
              >
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  style={{
                    width: "100%",
                    height: 160,
                    objectFit: "contain",
                  }}
                />

                <h3>{product.title}</h3>

                <p>${product.price}</p>

                <button
                  onClick={() => addToCart(product)}
                  style={{
                    background: "#222",
                    color: "white",
                    padding: "10px 15px",
                    border: "none",
                    borderRadius: 6,
                    cursor: "pointer",
                  }}
                >
                  Add to Cart
                </button>
              </div>
            ))}
          </div>

          {/* ORDER HISTORY */}
          <section style={{ marginTop: 40 }}>
            <h2 style={{ fontSize: 24, fontWeight: "bold" }}>
              Order History 📦
            </h2>

            {orders.length === 0 && (
              <p>No orders yet. Place your first order!</p>
            )}

            {orders.map((order) => (
              <div
                key={order.id}
                style={{
                  border: "1px solid #ccc",
                  padding: 12,
                  borderRadius: 8,
                  marginTop: 10,
                }}
              >
                <p><b>Order ID:</b> {order.id}</p>
                <p><b>Name:</b> {order.name}</p>
                <p><b>Date:</b> {order.date}</p>
                <p><b>Total:</b> ${order.total.toFixed(2)}</p>
                <p><b>Status:</b> {order.status}</p>
                <p>
                  <b>Products:</b>{" "}
                  {order.items.map((item) => item.title).join(", ")}
                </p>
              </div>
            ))}
          </section>
        </>
      )}

      {/* CHECKOUT PAGE */}
      {step === "checkout" && (
        <section style={{ marginTop: 25 }}>
          <h2 style={{ fontSize: 27, fontWeight: "bold" }}>
            Checkout
          </h2>

          <p>Items: {count}</p>
          <h3>Total: ${total.toFixed(2)}</h3>

          <input
            placeholder="Full Name"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            style={inputStyle}
          />

          <br />

          <input
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            style={inputStyle}
          />

          <br />

          <input
            type="tel"
            placeholder="10-digit Phone Number"
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value })
            }
            style={inputStyle}
          />

          <br />

          <textarea
            placeholder="Delivery Address"
            value={form.address}
            onChange={(e) =>
              setForm({ ...form, address: e.target.value })
            }
            style={inputStyle}
          />

          <br />

          <select
            value={form.payment}
            onChange={(e) =>
              setForm({ ...form, payment: e.target.value })
            }
            style={inputStyle}
          >
            <option>Mock Card</option>
            <option>Mock UPI</option>
            <option>Mock Cash on Delivery</option>
          </select>

          {error && (
            <p style={{ color: "red", fontWeight: "bold" }}>
              {error}
            </p>
          )}

          <br />

          <button
            onClick={placeOrder}
            style={{ ...greenButton, marginTop: 15 }}
          >
            Place Order
          </button>

          <button
            onClick={() => {
              setError("");
              setStep("shop");
            }}
            style={{
              padding: 12,
              marginLeft: 10,
              cursor: "pointer",
            }}
          >
            Back
          </button>
        </section>
      )}

      {/* ORDER SUCCESS */}
      {step === "done" && lastOrder && (
        <section
          style={{
            marginTop: 25,
            padding: 25,
            border: "2px solid #16a34a",
            borderRadius: 10,
          }}
        >
          <h2 style={{ color: "#16a34a", fontSize: 26 }}>
            Order placed! 🎉
          </h2>

          <p>
            Order ID: <b>{lastOrder.id}</b>
          </p>

          <p>Name: {lastOrder.name}</p>

          <p>Total: ${lastOrder.total.toFixed(2)}</p>

          <p>Payment: {lastOrder.payment}</p>

          <button
            onClick={() => setStep("shop")}
            style={{ ...greenButton, marginTop: 15 }}
          >
            Continue Shopping
          </button>
        </section>
      )}
    </main>
  );
}
