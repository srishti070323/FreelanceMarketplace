import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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

export default function MyGigs() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();

  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ success message after create
  const [showCreatedMsg, setShowCreatedMsg] = useState(
    !!loc.state?.justCreated
  );

  // ✅ app-style delete modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const uid = user?.id || user?._id;

  const myGigs = useMemo(() => {
    return gigs.filter((g) => (g.freelancer?._id || g.freelancer) === uid);
  }, [gigs, uid]);

  const sidebarStats = useMemo(() => {
    const avg =
      myGigs.length === 0
        ? 0
        : myGigs.reduce((s, g) => {
            const reviews = Number(g.totalReviews || 0);
            const rating = reviews > 0 ? Number(g.averageRating || 0) : 0; // ✅ no reviews => 0
            return s + rating;
          }, 0) / myGigs.length;

    return {
      label1: "My Gigs",
      value1: loading ? "…" : myGigs.length,
      label2: "Avg Rating",
      value2: loading ? "…" : avg.toFixed(1),
      label3: "Role",
      value3: user?.role || "—",
    };
  }, [myGigs, loading, user?.role]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.get("/gigs");
        setGigs(Array.isArray(res.data) ? res.data : []);
      } catch {
        setGigs([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const goEdit = (gigId) => {
    // ✅ SPA navigation (no reload)
    nav(`/gigs/edit/${gigId}`);
  };

  const askDelete = (gig) => setDeleteTarget(gig);

  const confirmDelete = async () => {
    if (!deleteTarget?._id) return;
    try {
      setDeleting(true);
      await api.delete(`/gigs/${deleteTarget._id}`);
      setGigs((prev) => prev.filter((g) => g._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (e) {
      alert(e?.response?.data?.message || "Delete failed. Please try again.");
    } finally {
      setDeleting(false);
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
              <div className="text-white/60 text-sm">Freelancer</div>
              <h1 className="text-3xl font-bold">My Gigs</h1>
              <div className="mt-1 text-white/60 text-sm">
                Manage only your gigs (edit / delete).
              </div>

              <div className="mt-3 text-sm text-white/60">
                Total:{" "}
                <span className="font-semibold text-white">
                  {loading ? "…" : myGigs.length}
                </span>
              </div>

              {showCreatedMsg && (
                <div className="mt-4 rounded-2xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-200 flex items-center justify-between gap-3">
                  <span>✅ Gig created successfully!</span>
                  <button
                    onClick={() => setShowCreatedMsg(false)}
                    className="rounded-xl bg-white/10 hover:bg-white/20 px-3 py-1 text-xs"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-3xl border border-white/10 bg-white/5 p-5 animate-pulse"
                  />
                ))
              ) : myGigs.length === 0 ? (
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                  <div className="text-xl font-bold">No gigs yet</div>
                  <div className="mt-1 text-white/70">
                    Create your first gig now and start selling your services.
                  </div>

                  <button
                    onClick={() => nav("/gigs/new")}
                    className="mt-4 inline-flex items-center justify-center rounded-2xl bg-white text-black px-5 py-3 font-semibold hover:opacity-90 transition"
                  >
                    ➕ Create your first gig
                  </button>
                </div>
              ) : (
                myGigs.map((g) => {
                  const reviews = Number(g.totalReviews || 0);
                  const rating = reviews > 0 ? Number(g.averageRating || 0) : 0;

                  return (
                    <div
                      key={g._id}
                      className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur hover:bg-white/10 transition overflow-hidden"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-white/60 text-xs">Category</div>
                          <div className="font-semibold truncate">
                            {g.category}
                          </div>
                        </div>
                        <Badge>₹ {g.price}</Badge>
                      </div>

                      <div className="mt-3">
                        <div className="text-lg font-bold leading-snug">
                          {g.title}
                        </div>
                        <div className="mt-2 text-white/70 text-sm line-clamp-3">
                          {g.description}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <Badge>⏱ {g.deliveryTime} days</Badge>
                        <Badge>⭐ {rating.toFixed(1)} ({reviews})</Badge>
                      </div>

                      <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Stars value={rating} />
                          <span className="text-xs text-white/60">
                            ({reviews} reviews)
                          </span>
                        </div>

                        {/* ✅ VIEW removed as you asked */}
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            onClick={() => goEdit(g._id)}
                            className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10 transition"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => askDelete(g)}
                            className="rounded-2xl bg-white text-black px-4 py-2 text-sm font-semibold hover:opacity-90 transition"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </main>
        </div>
      </div>

      {/* ✅ App-style Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => (!deleting ? setDeleteTarget(null) : null)}
          />
          <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-black/80 p-5 backdrop-blur">
            <div className="text-xl font-bold">Delete gig?</div>
            <div className="mt-2 text-white/70 text-sm">
              This will permanently delete:{" "}
              <span className="text-white font-semibold">
                {deleteTarget.title}
              </span>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 font-semibold hover:bg-white/10 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-2xl bg-white text-black px-4 py-2 font-semibold hover:opacity-90 transition disabled:opacity-50"
              >
                {deleting ? "Deleting…" : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}