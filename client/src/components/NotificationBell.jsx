import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

export default function NotificationBell() {
  const nav = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [err, setErr] = useState("");

  const unread = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  useEffect(() => {
    let alive = true;

    const load = async () => {
      try {
        setErr("");
        const res = await api.get("/notifications");
        if (!alive) return;
        setNotifications(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        if (!alive) return;
        setErr("Failed to load notifications");
      }
    };

    load();
    const t = setInterval(load, 15000); // light polling (15s)
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  return (
    <button
      onClick={() => nav("/notifications")}
      className="relative rounded-2xl border border-white/10 bg-white/5 px-3 py-2 hover:bg-white/10 transition"
      title={err ? err : "Notifications"}
    >
      🔔
      {unread > 0 && (
        <span className="absolute -top-2 -right-2 rounded-full bg-white text-black text-xs font-bold px-2 py-0.5">
          {unread}
        </span>
      )}
    </button>
  );
}