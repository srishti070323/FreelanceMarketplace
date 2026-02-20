import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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

export default function Gigs() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      setErr("");
      setLoading(true);
      const res = await api.get("/gigs");
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.log("GIGS LOAD ERROR:", e);
      setErr(e?.response?.data?.message || "Failed to load gigs");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const sidebarStats = useMemo(() => {
    return {
      label1: "Total",
      value1: String(items.length),
      label2: "Role",
      value2: user?.role || "—",
      label3: "User",
      value3: user?.username || user?.email || "—",
    };
  }, [items.length, user?.role, user?.username, user?.email]);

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
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-white/60 text-sm">Marketplace</div>
                  <h1 className="mt-1 text-3xl font-bold">Browse Gigs</h1>
                  <div className="mt-1 text-xs text-white/60">
                    Click “View” to open gig details.
                  </div>
                </div>

                <button
                  onClick={load}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 font-semibold hover:bg-white/10 transition"
                >
                  ⟳ Refresh
                </button>
              </div>

              {loading && <div className="mt-6 text-white/70">Loading…</div>}

              {!loading && err && (
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-white/70">
                  {err}
                </div>
              )}

              {!loading && !err && items.length === 0 && (
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 text-white/70">
                  No gigs found.
                </div>
              )}

              {!loading && !err && items.length > 0 && (
                <div className="mt-6 grid gap-3">
                  {items.map((g) => {
                    const id = g?._id || g?.id;
                    const title = g?.title || "Untitled Gig";
                    const category = g?.category || "General";
                    const price = g?.price ?? 0;
                    const days = g?.deliveryTime ?? "-";
                    const seller =
                      typeof g?.freelancer === "object"
                        ? g?.freelancer?.username || g?.freelancer?.email || "Freelancer"
                        : "Freelancer";

                    return (
                      <div
                        key={id || title}
                        className="rounded-3xl border border-white/10 bg-white/5 p-5 hover:bg-white/10 transition"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-xl font-bold break-words">{title}</div>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <Badge>{category}</Badge>
                              <Badge>₹ {price}</Badge>
                              <Badge>⏱ {days} days</Badge>
                              <Badge>👤 {seller}</Badge>
                            </div>
                            {g?.description && (
                              <div className="mt-3 text-sm text-white/70">
                                {String(g.description).slice(0, 140)}
                                {String(g.description).length > 140 ? "…" : ""}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                if (!id) return alert("Gig id missing");
                                nav(`/gigs/${id}`);
                              }}
                              className="rounded-2xl bg-white text-black px-4 py-2 font-semibold hover:opacity-90 transition"
                            >
                              View
                            </button>
                          </div>
                        </div>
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