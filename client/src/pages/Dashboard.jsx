import { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

function StatCard({ icon, label, value, hint }) {
  return (
    <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/5 p-5 hover:bg-black/5 dark:hover:bg-white/10 transition backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-2xl bg-black/10 dark:bg-black/40 border border-black/10 dark:border-white/10 flex items-center justify-center text-xl">
          {icon}
        </div>
        <div>
          <div className="text-black/60 dark:text-white/60 text-sm">{label}</div>
          <div className="text-2xl font-bold">{value}</div>
        </div>
      </div>
      {hint && (
        <div className="mt-3 text-black/50 dark:text-white/50 text-sm">{hint}</div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();

  // ✅ theme (dark class toggles on <html>)
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");

  useEffect(() => {
    const root = document.documentElement;

    root.classList.remove("dark"); // light = no dark class
    if (theme === "dark") root.classList.add("dark");

    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  // data
  const [allGigs, setAllGigs] = useState([]);
  const [orders, setOrders] = useState([]);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [loading, setLoading] = useState(true);

  const isFreelancer = user?.role === "freelancer";

  const myGigsCount = useMemo(() => {
    if (!isFreelancer) return 0;
    return allGigs.filter((g) => (g.freelancer?._id || g.freelancer) === user?.id).length;
  }, [allGigs, isFreelancer, user?.id]);

  const totalGigsCount = useMemo(() => allGigs.length, [allGigs]);

  const incomingOrdersCount = useMemo(() => {
    if (!isFreelancer) return 0;
    return orders.filter((o) => o.status === "pending" || o.status === "in-progress").length;
  }, [orders, isFreelancer]);

  const myOrdersCount = useMemo(() => orders.length, [orders]);

  const sidebarStats = useMemo(() => {
    if (isFreelancer) {
      return {
        label1: "My Gigs",
        value1: loading ? "…" : myGigsCount,
        label2: "Incoming",
        value2: loading ? "…" : incomingOrdersCount,
        label3: "Unread",
        value3: loading ? "…" : unreadNotifs,
      };
    }
    return {
      label1: "Gigs",
      value1: loading ? "…" : totalGigsCount,
      label2: "Orders",
      value2: loading ? "…" : myOrdersCount,
      label3: "Unread",
      value3: loading ? "…" : unreadNotifs,
    };
  }, [
    isFreelancer,
    loading,
    myGigsCount,
    incomingOrdersCount,
    unreadNotifs,
    totalGigsCount,
    myOrdersCount,
  ]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const gigsRes = await api.get("/gigs");
        setAllGigs(Array.isArray(gigsRes.data) ? gigsRes.data : []);

        const ordersRes = await api.get("/orders");
        setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);

        const notiRes = await api.get("/notifications");
        const notis = Array.isArray(notiRes.data) ? notiRes.data : [];
        setUnreadNotifs(notis.filter((n) => !n.isRead).length);
      } catch {
        setAllGigs([]);
        setOrders([]);
        setUnreadNotifs(0);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <div className="min-h-screen bg-white text-black dark:bg-black dark:text-white">
      {/* glow */}
      <div className="pointer-events-none fixed inset-0 opacity-30">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-black/10 dark:bg-white/10 blur-3xl" />
        <div className="absolute top-20 -right-40 h-96 w-96 rounded-full bg-black/10 dark:bg-white/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl p-4 md:p-6">
        <div className="flex flex-col md:flex-row gap-5">
          <Sidebar
            user={user}
            onLogout={logout}
            stats={sidebarStats}
            theme={theme}
            toggleTheme={toggleTheme}
          />

          <main className="flex-1">
            {/* Header */}
            <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/5 p-6 backdrop-blur">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="text-black/60 dark:text-white/60 text-sm">Welcome back</div>
                  <h1 className="text-3xl font-bold">
                    Hello {user?.username || user?.email || "User"} 👋
                  </h1>
                  <div className="text-black/60 dark:text-white/60 mt-1">
                    Role: <span className="font-semibold">{user?.role}</span>
                  </div>
                </div>

                <a
                  href="/notifications"
                  className="inline-flex items-center gap-2 rounded-2xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/30 px-4 py-3 hover:bg-black/10 dark:hover:bg-white/10 transition"
                >
                  <span className="text-lg">🔔</span>
                  <span className="font-semibold">Unread</span>
                  <span className="ml-1 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-bold px-2 py-1">
                    {loading ? "…" : unreadNotifs}
                  </span>
                </a>
              </div>
            </div>

            {/* Tiles */}
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {isFreelancer ? (
                <>
                  <StatCard icon="🧑‍💻" label="My Gigs" value={loading ? "…" : myGigsCount} hint="Services you created" />
                  <StatCard icon="📦" label="Incoming Orders" value={loading ? "…" : incomingOrdersCount} hint="Pending / In-progress" />
                  <StatCard icon="🔔" label="Unread Notifications" value={loading ? "…" : unreadNotifs} hint="New orders / messages" />
                </>
              ) : (
                <>
                  <StatCard icon="🧾" label="Total Gigs" value={loading ? "…" : totalGigsCount} hint="Explore available services" />
                  <StatCard icon="📦" label="My Orders" value={loading ? "…" : myOrdersCount} hint="Track your purchases" />
                  <StatCard icon="🔔" label="Unread Notifications" value={loading ? "…" : unreadNotifs} hint="Updates & messages" />
                </>
              )}
            </div>

            {/* Quick Actions */}
            <div className="mt-5 rounded-3xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/5 p-6 backdrop-blur">
              <div className="text-xl font-bold">Quick Actions</div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <a className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/30 p-4 hover:bg-black/10 dark:hover:bg-white/10 transition flex items-center gap-3" href="/gigs">
                  <span className="text-xl">🧾</span>
                  <div>
                    <div className="font-semibold">{isFreelancer ? "All Gigs" : "Browse Gigs"}</div>
                    <div className="text-black/60 dark:text-white/60 text-sm">Search & view gigs</div>
                  </div>
                </a>

                {isFreelancer && (
                  <a className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/30 p-4 hover:bg-black/10 dark:hover:bg-white/10 transition flex items-center gap-3" href="/gigs/new">
                    <span className="text-xl">➕</span>
                    <div>
                      <div className="font-semibold">Create Gig</div>
                      <div className="text-black/60 dark:text-white/60 text-sm">Post a new service</div>
                    </div>
                  </a>
                )}

                <a className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/30 p-4 hover:bg-black/10 dark:hover:bg-white/10 transition flex items-center gap-3" href="/orders">
                  <span className="text-xl">📦</span>
                  <div>
                    <div className="font-semibold">Orders</div>
                    <div className="text-black/60 dark:text-white/60 text-sm">View order list</div>
                  </div>
                </a>

                <a className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/30 p-4 hover:bg-black/10 dark:hover:bg-white/10 transition flex items-center gap-3" href="/chat">
                  <span className="text-xl">💬</span>
                  <div>
                    <div className="font-semibold">Chat</div>
                    <div className="text-black/60 dark:text-white/60 text-sm">Messages & rooms</div>
                  </div>
                </a>

                <a className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/30 p-4 hover:bg-black/10 dark:hover:bg-white/10 transition flex items-center gap-3" href="/notifications">
                  <span className="text-xl">🔔</span>
                  <div>
                    <div className="font-semibold">Notifications</div>
                    <div className="text-black/60 dark:text-white/60 text-sm">Unread: {loading ? "…" : unreadNotifs}</div>
                  </div>
                </a>

                <a className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/30 p-4 hover:bg-black/10 dark:hover:bg-white/10 transition flex items-center gap-3" href="/reviews">
                  <span className="text-xl">⭐</span>
                  <div>
                    <div className="font-semibold">Reviews</div>
                    <div className="text-black/60 dark:text-white/60 text-sm">Ratings & feedback</div>
                  </div>
                </a>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}