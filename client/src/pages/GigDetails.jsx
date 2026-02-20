import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";

function Badge({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white/80">
      {children}
    </span>
  );
}

function Stars({ value = 0 }) {
  const v = Math.max(0, Math.min(5, Number(value || 0)));
  const full = Math.floor(v);
  const half = v - full >= 0.5;

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => {
        const idx = i + 1;
        const char = idx <= full ? "★" : half && idx === full + 1 ? "⯪" : "☆";
        return (
          <span key={i} className="text-sm text-white/80">
            {char}
          </span>
        );
      })}
      <span className="ml-1 text-xs text-white/60">{v.toFixed(1)}</span>
    </div>
  );
}

/** ✅ Real-app toast (top-right) */
function Toast({ show, type = "success", message, onClose }) {
  if (!show) return null;
  const isErr = type === "error";

  return (
    <div className="fixed top-6 right-6 z-50 animate-[fadeIn_.25s_ease]">
      <div
        className={`min-w-[260px] max-w-[360px] rounded-2xl border shadow-2xl backdrop-blur-lg px-4 py-3 
        transition-all duration-200 ${
          isErr
            ? "border-red-500/30 bg-gradient-to-br from-red-500/20 to-red-600/10 text-red-100"
            : "border-emerald-400/30 bg-gradient-to-br from-emerald-400/20 to-emerald-600/10 text-emerald-100"
        }`}
      >
        <div className="flex items-start gap-3">
          {/* icon */}
          <div className="text-xl mt-0.5">{isErr ? "⚠️" : "✔️"}</div>

          {/* text */}
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm">
              {isErr ? "Error" : "Success"}
            </div>
            <div className="text-xs opacity-90 leading-relaxed break-words">
              {message}
            </div>
          </div>

          {/* close */}
          <button
            onClick={onClose}
            className="text-xs opacity-70 hover:opacity-100 hover:bg-white/10 rounded-lg px-2 py-1 transition"
          >
            ✕
          </button>
        </div>

        {/* subtle progress bar */}
        <div
          className={`mt-2 h-[3px] rounded-full overflow-hidden ${
            isErr ? "bg-red-400/20" : "bg-emerald-400/20"
          }`}
        >
          <div
            className={`h-full animate-[progress_2.5s_linear] ${
              isErr ? "bg-red-400" : "bg-emerald-400"
            }`}
          />
        </div>
      </div>

      {/* animations */}
      <style>
        {`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-6px) scale(.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes progress {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}
      </style>
    </div>
  );
}

export default function GigDetails() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const { id } = useParams();

  const [gig, setGig] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [err, setErr] = useState("");

  // ✅ toast state
  const [toast, setToast] = useState({
    show: false,
    type: "success",
    message: "",
  });

  const showToast = (type, message) => {
    setToast({ show: true, type, message });
    window.clearTimeout(window.__toastTimer);
    window.__toastTimer = window.setTimeout(() => {
      setToast((t) => ({ ...t, show: false }));
    }, 2500);
  };

  useEffect(() => {
    const load = async () => {
      try {
        setErr("");
        setLoading(true);

        const res = await api.get(`/gigs/${id}`);
        const g = res.data || null;
        setGig(g);

        const gigIdForReviews = g?._id || id;
        const rev = await api.get(`/reviews/${gigIdForReviews}`);
        setReviews(Array.isArray(rev.data) ? rev.data : []);
      } catch (e) {
        setErr(e?.response?.data?.message || e?.message || "Failed to load gig");
        setGig(null);
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const currentUserId = user?.id || user?._id;
  const gigOwnerId =
    typeof gig?.freelancer === "object" ? gig?.freelancer?._id : gig?.freelancer;

  const isOwnGig = Boolean(
    currentUserId && gigOwnerId && String(gigOwnerId) === String(currentUserId)
  );

  const placeOrder = async () => {
    try {
      setOrdering(true);

      await api.post("/orders", { gigId: gig._id });

      // ✅ real app toast (no console, no alert)
      showToast("success", "Order placed successfully 🎉 Redirecting to your orders…");

      setTimeout(() => {
        nav("/orders");
      }, 900);
    } catch (e) {
      showToast("error", e?.response?.data?.message || "Failed to place order");
    } finally {
      setOrdering(false);
    }
  };

  const sidebarStats = useMemo(() => {
    const total = Number(gig?.totalReviews || 0);
    const avg = total > 0 ? Number(gig?.averageRating || 0) : 0;
    return {
      label1: "Price",
      value1: gig ? `₹ ${gig.price}` : "…",
      label2: "Rating",
      value2: gig ? avg.toFixed(1) : "…",
      label3: "Role",
      value3: user?.role || "—",
    };
  }, [gig, user?.role]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white overflow-x-hidden">
        <div className="relative mx-auto max-w-7xl p-4 md:p-6">
          <div className="flex flex-col md:flex-row gap-5">
            <Sidebar user={user} onLogout={logout} stats={sidebarStats} />
            <main className="flex-1">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                <div className="text-white/70">Loading…</div>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  if (err) {
    return (
      <div className="min-h-screen bg-black text-white overflow-x-hidden">
        <div className="relative mx-auto max-w-7xl p-4 md:p-6">
          <div className="flex flex-col md:flex-row gap-5">
            <Sidebar user={user} onLogout={logout} stats={sidebarStats} />
            <main className="flex-1">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                <div className="text-red-300 font-semibold">Error</div>
                <div className="mt-2 text-white/70">{err}</div>

                <div className="mt-4 flex gap-2 flex-wrap">
                  <button
                    onClick={() => nav("/gigs")}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 font-semibold hover:bg-white/10 transition"
                  >
                    ← Back to Gigs
                  </button>
                  <button
                    onClick={() => window.location.reload()}
                    className="rounded-2xl bg-white text-black px-4 py-2 font-semibold hover:opacity-90 transition"
                  >
                    Reload
                  </button>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  if (!gig) {
    return (
      <div className="min-h-screen bg-black text-white overflow-x-hidden">
        <div className="relative mx-auto max-w-7xl p-4 md:p-6">
          <div className="flex flex-col md:flex-row gap-5">
            <Sidebar user={user} onLogout={logout} stats={sidebarStats} />
            <main className="flex-1">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                <div className="text-white/70">Gig not found.</div>
                <button
                  onClick={() => nav("/gigs")}
                  className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 font-semibold hover:bg-white/10 transition"
                >
                  ← Back to Gigs
                </button>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  const totalReviews = Number(gig.totalReviews || 0);
  const avg = totalReviews > 0 ? Number(gig.averageRating || 0) : 0;

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* ✅ Toast */}
      <Toast
        show={toast.show}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast((t) => ({ ...t, show: false }))}
      />

      <div className="pointer-events-none fixed inset-0 opacity-30 -z-10">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute top-20 -right-40 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl p-4 md:p-6">
        <div className="flex flex-col md:flex-row gap-5">
          <Sidebar user={user} onLogout={logout} stats={sidebarStats} />

          <main className="flex-1">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-white/60 text-sm">Gig Details</div>
                  <h1 className="mt-1 text-3xl font-bold break-words">{gig.title}</h1>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge>{gig.category}</Badge>
                    <Badge>⏱ {gig.deliveryTime} days</Badge>
                    <Badge>₹ {gig.price}</Badge>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <Stars value={avg} />
                    <span className="text-xs text-white/60">
                      ({totalReviews} reviews)
                    </span>
                  </div>

                  {isOwnGig && (
                    <div className="mt-3 text-xs text-white/50">
                      This is your gig — you can’t place an order on your own gig.
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isOwnGig && user?.role === "client" && (
                    <button
                      disabled={ordering}
                      onClick={placeOrder}
                      className="rounded-2xl bg-white text-black px-5 py-3 font-semibold hover:opacity-90 transition disabled:opacity-60"
                    >
                      {ordering ? "Placing…" : "🧾 Place Order"}
                    </button>
                  )}

                  <button
                    onClick={() => nav("/gigs")}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold hover:bg-white/10 transition"
                  >
                    ← Back to Gigs
                  </button>
                </div>
              </div>

              <div className="mt-6 text-white/80 leading-relaxed whitespace-pre-wrap">
                {gig.description}
              </div>

              <div className="mt-10">
                <h2 className="text-xl font-bold mb-4">Reviews</h2>

                {reviews.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white/70">
                    No reviews yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((r) => (
                      <div
                        key={r._id}
                        className="rounded-2xl border border-white/10 bg-white/5 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="font-semibold">
                            {r.client?.username || "User"}
                          </div>
                          <Badge>⭐ {r.rating}</Badge>
                        </div>
                        {r.comment && (
                          <div className="mt-2 text-white/70">{r.comment}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}