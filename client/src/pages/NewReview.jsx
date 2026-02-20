import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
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

export default function NewReview() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [sp] = useSearchParams();

  const orderId = sp.get("orderId");

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!orderId) setErr("Missing orderId");
  }, [orderId]);

  const sidebarStats = useMemo(() => {
    return {
      label1: "Role",
      value1: user?.role || "—",
      label2: "Rating",
      value2: String(rating),
      label3: "Order",
      value3: orderId ? "Selected" : "Missing",
    };
  }, [user?.role, rating, orderId]);

  const submit = async () => {
    try {
      if (user?.role !== "client") {
        setErr("Only clients can leave reviews.");
        return;
      }
      if (!orderId) {
        setErr("Missing orderId");
        return;
      }

      setBusy(true);
      setErr("");

      await api.post("/reviews", {
        orderId,
        rating: Number(rating),
        comment,
      });

      nav("/orders");
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to submit review");
    } finally {
      setBusy(false);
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
              <div className="text-white/60 text-sm">Review</div>
              <h1 className="mt-1 text-3xl font-bold">Leave a Review</h1>

              {err && (
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-red-300">
                  {err}
                </div>
              )}

              <div className="mt-6 space-y-4">
                <div>
                  <div className="text-white/60 text-sm mb-2">Rating</div>
                  <select
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-black text-white px-4 py-3 outline-none"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} className="bg-black text-white" value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <div className="mt-2">
                    <Badge>⭐ {rating}</Badge>
                  </div>
                </div>

                <div>
                  <div className="text-white/60 text-sm mb-2">Comment</div>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={4}
                    className="w-full rounded-2xl border border-white/10 bg-black text-white px-4 py-3 outline-none"
                    placeholder="Write your feedback…"
                  />
                </div>

                <div className="flex gap-2 flex-wrap">
                  <button
                    disabled={busy}
                    onClick={submit}
                    className="rounded-2xl bg-white text-black px-5 py-3 font-semibold hover:opacity-90 transition disabled:opacity-50"
                  >
                    ✅ Submit Review
                  </button>

                  <button
                    onClick={() => nav("/orders")}
                    className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-semibold hover:bg-white/10 transition"
                  >
                    ← Back to Orders
                  </button>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}