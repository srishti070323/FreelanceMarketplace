import { NavLink } from "react-router-dom";

const NavItem = ({ to, icon, label, end = false }) => (
  <NavLink
    to={to}
    end={end}
    className={({ isActive }) =>
      `flex items-center gap-3 rounded-xl px-3 py-2 transition 
      ${isActive ? "bg-white text-black" : "text-white/80 hover:bg-white/10"}`
    }
  >
    <span className="text-lg">{icon}</span>
    <span className="font-medium">{label}</span>
  </NavLink>
);

export default function Sidebar({ user, onLogout, stats }) {
  const isFreelancer = user?.role === "freelancer";

  return (
    <aside className="w-full md:w-80 shrink-0">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-white text-black flex items-center justify-center font-black">
            FM
          </div>
          <div>
            <div className="font-semibold text-lg">Freelance Marketplace</div>
            <div className="text-white/60 text-sm">Quick Access</div>
          </div>
        </div>

        {/* User Card */}
        <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-white/70 text-sm">Signed in as</div>
          <div className="font-semibold text-lg leading-tight break-words">
            {user?.username || user?.email || "User"}
          </div>
          <div className="text-white/60 text-sm mt-1">
            Role: <span className="font-medium break-words">{user?.role}</span>
          </div>
        </div>

        {/* Links */}
        <div className="mt-5 space-y-2">
          <NavItem to="/dashboard" icon="🏠" label="Dashboard" end />
          <NavItem
            to="/gigs"
            icon="🧾"
            label={isFreelancer ? "All Gigs" : "Browse Gigs"}
            end
          />

          {/* Freelancer only */}
          {isFreelancer && (
            <>
              <NavItem to="/my-gigs" icon="🧑‍💻" label="My Gigs" end />
              <NavItem to="/gigs/new" icon="➕" label="Create Gig" end />
            </>
          )}

          <NavItem to="/orders" icon="📦" label="Orders" />
          {/* ✅ Reviews removed from sidebar */}
          <NavItem to="/notifications" icon="🔔" label="Notifications" />
        </div>

        {/* Mini Stats */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3 min-w-0">
            <div className="text-white/60 text-xs truncate">{stats.label1}</div>
            <div className="font-bold text-lg truncate break-words">
              {stats.value1}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-3 min-w-0">
            <div className="text-white/60 text-xs truncate">{stats.label2}</div>
            <div className="font-bold text-lg truncate break-words">
              {stats.value2}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-3 min-w-0">
            <div className="text-white/60 text-xs truncate">{stats.label3}</div>
            <div className="font-bold text-lg truncate break-words">
              {stats.value3}
            </div>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={onLogout}
          className="mt-5 w-full rounded-2xl bg-white text-black py-3 font-semibold hover:opacity-90 transition flex items-center justify-center gap-2"
        >
          <span>🚪</span> Logout
        </button>
      </div>
    </aside>
  );
}