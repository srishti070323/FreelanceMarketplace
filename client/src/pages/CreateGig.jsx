import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";

export default function CreateGig() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");

  // ✅ fixed list (same idea as filters)
  const CATEGORY_OPTIONS = useMemo(
    () => [
      "Web Development",
      "Graphic Design",
      "Frontend",
      "Backend",
      "Content Writing",
      "Video Editing",
    ],
    []
  );

  const sidebarStats = {
    label1: "Create",
    value1: "Gig",
    label2: "Role",
    value2: user?.role || "—",
    label3: "Mode",
    value3: "New",
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    if (!title.trim() || !description.trim() || !category.trim()) {
      setErr("Title, Description, Category required.");
      return;
    }

    const p = Number(price);
    const d = Number(deliveryTime);

    if (!Number.isFinite(p) || p <= 0) {
      setErr("Price should be a valid number > 0");
      return;
    }
    if (!Number.isFinite(d) || d <= 0) {
      setErr("Delivery time should be a valid number > 0");
      return;
    }

    try {
      setSaving(true);

      await api.post("/gigs", {
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        price: p,
        deliveryTime: d,
      });

      nav("/my-gigs", { state: { justCreated: true } });
    } catch (e2) {
      setErr(e2.response?.data?.message || "Create gig failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* glow */}
      <div className="pointer-events-none fixed inset-0 opacity-30 -z-10">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute top-20 -right-40 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl p-4 md:p-6">
        <div className="flex flex-col md:flex-row gap-5">
          <Sidebar user={user} onLogout={logout} stats={sidebarStats} />

          <main className="flex-1">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div>
                  <div className="text-white/60 text-sm">Freelancer</div>
                  <h1 className="text-3xl font-bold">Create Gig</h1>
                  <div className="mt-1 text-white/60 text-sm">
                    Post a new service (title, category, price, delivery time).
                  </div>
                </div>
              </div>

              {err && (
                <div className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-200">
                  {err}
                </div>
              )}
            </div>

            <form
              onSubmit={onSubmit}
              className="mt-5 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur"
            >
              <div className="grid gap-4">
                <div>
                  <div className="text-white/70 text-sm mb-1">Title</div>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-white/20"
                    placeholder="e.g. I will build your MERN website"
                    required
                  />
                </div>

                <div>
                  <div className="text-white/70 text-sm mb-1">Description</div>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={5}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-white/20"
                    placeholder="Explain what you will deliver..."
                    required
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* ✅ Dropdown Category */}
                  <div>
                    <div className="text-white/70 text-sm mb-1">Category</div>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-white/20"
                      required
                    >
                      <option value="" className="bg-black">
                        Select category
                      </option>
                      {CATEGORY_OPTIONS.map((c) => (
                        <option key={c} value={c} className="bg-black">
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="text-white/70 text-sm mb-1">Price (₹)</div>
                    <input
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      inputMode="numeric"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-white/20"
                      placeholder="e.g. 1500"
                      required
                    />
                  </div>

                  <div>
                    <div className="text-white/70 text-sm mb-1">
                      Delivery Time (days)
                    </div>
                    <input
                      value={deliveryTime}
                      onChange={(e) => setDeliveryTime(e.target.value)}
                      inputMode="numeric"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-white/20"
                      placeholder="e.g. 3"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => nav("/my-gigs")}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 font-semibold hover:bg-white/10 transition"
                  >
                    Cancel
                  </button>

                  <button
                    disabled={saving}
                    className="rounded-2xl bg-white text-black px-5 py-2 font-semibold hover:opacity-90 transition disabled:opacity-50"
                  >
                    {saving ? "Creating…" : "Create Gig"}
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-4 text-xs text-white/40">
              Note: Only freelancers can create gigs (backend roleMiddleware).
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}