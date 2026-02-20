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

const iconFor = (type) => {
  if (type === "order") return "🧾";
  if (type === "message") return "💬";
  if (type === "review") return "⭐";
  return "🔔";
};

export default function Notifications() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;

    const load = async () => {
      try {
        setLoading(true);
        setErr("");
        const res = await api.get("/notifications");
        if (!alive) return;
        setItems(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        if (!alive) return;
        setErr(e?.response?.data?.message || "Failed to load notifications");
        setItems([]);
      } finally {
        if (alive) setLoading(false);
      }
    };

    load();
    return () => {
      alive = false;
    };
  }, []);

  const unreadCount = useMemo(
    () => items.filter((n) => !n.isRead).length,
    [items]
  );

  const sidebarStats = useMemo(() => {
    return {
      label1: "Role",
      value1: user?.role || "—",
      label2: "Unread",
      value2: String(unreadCount),
      label3: "Total",
      value3: String(items.length),
    };
  }, [items.length, unreadCount, user?.role]);

  const handleView = async (n) => {
    try {
      // ✅ mark as read when opening
      if (!n.isRead) {
        await api.put(`/notifications/${n._id}`);
        setItems((prev) =>
          prev.map((x) =>
            x._id === n._id ? { ...x, isRead: true, readAt: new Date().toISOString() } : x
          )
        );
      }

      // ✅ navigate based on type + link
      if (n.type === "order") {
        nav("/orders"); // (simple)
        return;
      }
      if (n.type === "review") {
        // link is gigId (as you save in backend)
        if (n.link) nav(`/gigs/${n.link}`);
        else nav("/gigs");
        return;
      }
      if (n.type === "message") {
        // link is conversationId (as you save in socket)
        if (n.link) nav(`/chat?conversationId=${n.link}`);
        else nav("/chat");
        return;
      }

      // fallback
      nav("/");
    } catch (e) {
      alert(e?.response?.data?.message || "Failed to open notification");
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
              <div className="text-white/60 text-sm">Notifications</div>
              <h1 className="mt-1 text-3xl font-bold">All Notifications</h1>

              {loading && (
                <div className="mt-6 text-white/70">Loading…</div>
              )}

              {!loading && err && (
                <div className="mt-6 text-red-300">{err}</div>
              )}

              {!loading && !err && items.length === 0 && (
                <div className="mt-6 text-white/70">No notifications.</div>
              )}

              {!loading && !err && items.length > 0 && (
                <div className="mt-6 grid gap-3">
                  {items.map((n) => (
                    <div
                      key={n._id}
                      className={`rounded-3xl border border-white/10 p-5 ${
                        n.isRead ? "bg-black/20" : "bg-white/5"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{iconFor(n.type)}</span>
                            <div className="font-semibold break-words">
                              {n.message}
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-2">
                            <Badge>{n.type}</Badge>
                            <Badge>{n.isRead ? "read" : "unread"}</Badge>
                          </div>
                        </div>

                        <button
                          onClick={() => handleView(n)}
                          className="rounded-2xl bg-white text-black px-4 py-2 font-semibold hover:opacity-90 transition"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}