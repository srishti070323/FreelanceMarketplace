import { useEffect, useMemo, useState } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";

function Badge({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white/80">
      {children}
    </span>
  );
}

function money(n) {
  const v = Number(n || 0);
  return `₹ ${isNaN(v) ? 0 : v}`;
}

function time(ts) {
  try {
    return new Date(ts).toLocaleString();
  } catch {
    return "";
  }
}

export default function Orders() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const isClient = user?.role === "client";
  const isFreelancer = user?.role === "freelancer";

  const [items, setItems] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState("all"); // all | pending | in-progress | completed
  const [busyId, setBusyId] = useState(null);

  // ✅ NEW: per-order payment method
  const [payMethod, setPayMethod] = useState({}); // { [orderId]: "upi" | "netbanking" | "creditcard" }

  const load = async () => {
    try {
      setErr("");
      setLoading(true);

      const res = await api.get("/orders");
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load orders");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(() => {
    const c = { all: items.length, pending: 0, "in-progress": 0, completed: 0 };
    for (const o of items) {
      if (o?.status && c[o.status] !== undefined) c[o.status] += 1;
    }
    return c;
  }, [items]);

  const filtered = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((o) => o.status === filter);
  }, [items, filter]);

  const sidebarStats = useMemo(() => {
    return {
      label1: "Total",
      value1: String(items.length),
      label2: "Pending",
      value2: String(counts.pending),
      label3: "Role",
      value3: user?.role || "—",
    };
  }, [items.length, counts.pending, user?.role]);

  const payOrder = async (orderId) => {
    try {
      const method = payMethod[orderId] || "upi";
      setBusyId(orderId);
      await api.put(`/orders/pay/${orderId}`, { paymentMethod: method });
      await load();
    } catch (e) {
      alert(e?.response?.data?.message || "Payment failed");
    } finally {
      setBusyId(null);
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      setBusyId(orderId);
      await api.put(`/orders/${orderId}`, { status });
      await load();
    } catch (e) {
      alert(e?.response?.data?.message || "Failed to update status");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 opacity-30 -z-10">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute top-20 -right-40 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl p-4 md:p-6">
        <div className="flex flex-col md:flex-row gap-5">
          <Sidebar user={user} onLogout={logout} stats={sidebarStats} />

          <main className="flex-1">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="text-white/60 text-sm">Workspace</div>
                  <h1 className="mt-1 text-3xl font-bold">
                    {isClient ? "My Purchases" : "Orders Received"}
                  </h1>
                  <div className="mt-1 text-xs text-white/60">
                    {isClient
                      ? "Orders you placed as a client"
                      : "Orders you received on your gigs"}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={load}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 font-semibold hover:bg-white/10 transition"
                  >
                    ⟳ Refresh
                  </button>
                </div>
              </div>

              {/* Filters */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {["all", "pending", "in-progress", "completed"].map((k) => (
                  <button
                    key={k}
                    onClick={() => setFilter(k)}
                    className={`rounded-2xl px-4 py-2 font-semibold border border-white/10 transition ${
                      filter === k
                        ? "bg-white text-black"
                        : "bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    {k === "all"
                      ? "All"
                      : k === "in-progress"
                      ? "In-Progress"
                      : k.charAt(0).toUpperCase() + k.slice(1)}
                    <span className="ml-2 text-xs opacity-70">{counts[k]}</span>
                  </button>
                ))}
              </div>

              {loading && <div className="mt-6 text-white/70">Loading…</div>}

              {!loading && err && (
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-white/70">
                  {err}
                </div>
              )}

              {!loading && !err && filtered.length === 0 && (
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 text-white/70">
                  No orders found.
                </div>
              )}

              {!loading && !err && filtered.length > 0 && (
                <div className="mt-6 space-y-3">
                  {filtered.map((o) => {
                    const isOpen = openId === o._id;

                    const gigTitle = o?.gig?.title || "Gig";

                    const sellerName =
                      o?.freelancer?.username ||
                      o?.freelancer?.email ||
                      "Freelancer";

                    const buyerName =
                      o?.client?.username || o?.client?.email || "Client";

                    const isPaid = o.paymentStatus === "paid";

                    const canPay = isClient && !isPaid;
                    const canUpdateStatus = isFreelancer;

                    return (
                      <div
                        key={o._id}
                        className="rounded-3xl border border-white/10 bg-white/5 p-4 hover:bg-white/10 transition"
                      >
                        <button
                          onClick={() => setOpenId(isOpen ? null : o._id)}
                          className="w-full text-left"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-lg font-bold break-words">
                                {gigTitle}
                              </div>
                              <div className="mt-1 text-xs text-white/60">
                                Created: {time(o.createdAt)}
                              </div>

                              <div className="mt-2 flex flex-wrap items-center gap-2">
                                <Badge>{money(o.price)}</Badge>
                                <Badge>Status: {o.status}</Badge>
                                <Badge>Payment: {o.paymentStatus}</Badge>

                                {isClient ? (
                                  <Badge>Seller: {sellerName}</Badge>
                                ) : (
                                  <Badge>Buyer: {buyerName}</Badge>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <div className="text-white/50">›</div>
                            </div>
                          </div>
                        </button>

                        {isOpen && (
                          <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                              {isClient && (
                                <div className="text-white/70">
                                  <div className="text-white/50 text-xs">
                                    Seller
                                  </div>
                                  <div className="font-semibold">
                                    {sellerName}
                                  </div>
                                </div>
                              )}

                              {isFreelancer && (
                                <div className="text-white/70">
                                  <div className="text-white/50 text-xs">
                                    Buyer
                                  </div>
                                  <div className="font-semibold">{buyerName}</div>
                                </div>
                              )}

                              <div className="text-white/70">
                                <div className="text-white/50 text-xs">
                                  Order Id
                                </div>
                                <div className="font-mono text-xs break-all">
                                  {o._id}
                                </div>
                              </div>

                              <div className="text-white/70">
                                <div className="text-white/50 text-xs">Gig Id</div>
                                <div className="font-mono text-xs break-all">
                                  {o?.gig?._id}
                                </div>
                              </div>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2">
                              {/* ✅ Client Pay + Method */}
                              {canPay && (
                                <>
                                  <select
                                    value={payMethod[o._id] || "upi"}
                                    disabled={busyId === o._id}
                                    onChange={(e) =>
                                      setPayMethod((prev) => ({
                                        ...prev,
                                        [o._id]: e.target.value,
                                      }))
                                    }
                                    className="rounded-2xl border border-white/10 bg-black text-white px-3 py-2 text-sm outline-none"
                                  >
                                    <option className="bg-black text-white" value="upi">
                                      upi
                                    </option>
                                    <option className="bg-black text-white" value="netbanking">
                                      netbanking
                                    </option>
                                    <option className="bg-black text-white" value="creditcard">
                                      creditcard
                                    </option>
                                  </select>

                                  <button
                                    disabled={busyId === o._id}
                                    onClick={() => payOrder(o._id)}
                                    className="rounded-2xl bg-white text-black px-4 py-2 font-semibold hover:opacity-90 transition disabled:opacity-50"
                                  >
                                    💳 Pay
                                  </button>
                                </>
                              )}

                              {/* ✅ Client Leave Review */}
                              {isClient && String(o.status) === "completed" && (
                                <button
                                  onClick={() => nav(`/reviews/new?orderId=${o._id}`)}
                                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 font-semibold hover:bg-white/10 transition"
                                >
                                  ⭐ Leave Review
                                </button>
                              )}

                              {/* ✅ Freelancer Update Status */}
                              {canUpdateStatus && (
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-white/60">
                                    Update status:
                                  </span>

                                  <select
                                    value={o.status}
                                    disabled={busyId === o._id}
                                    onChange={(e) =>
                                      updateStatus(o._id, e.target.value)
                                    }
                                    className="rounded-2xl border border-white/10 bg-black text-white px-3 py-2 text-sm outline-none"
                                  >
                                    <option className="bg-black text-white" value="pending">
                                      pending
                                    </option>
                                    <option className="bg-black text-white" value="in-progress">
                                      in-progress
                                    </option>
                                    <option className="bg-black text-white" value="completed">
                                      completed
                                    </option>
                                  </select>
                                </div>
                              )}

                              <button
                                onClick={() => setOpenId(null)}
                                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 font-semibold hover:bg-white/10 transition"
                              >
                                Close
                              </button>
                            </div>

                            {isClient && !isPaid && (
                              <div className="mt-3 text-xs text-white/50">
                                Payment pending — once paid and completed, you can leave a review.
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}