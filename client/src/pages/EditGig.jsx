import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";

export default function EditGig() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user, logout } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/gigs/${id}`);
        const g = res.data;

        setTitle(g?.title || "");
        setDescription(g?.description || "");
        setCategory(g?.category || "");
        setPrice(String(g?.price ?? ""));
        setDeliveryTime(String(g?.deliveryTime ?? ""));
      } catch {
        alert("Gig not found or failed to load.");
        nav("/my-gigs");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, nav]);

  const sidebarStats = {
    label1: "Edit",
    value1: "Gig",
    label2: "Role",
    value2: user?.role || "—",
    label3: "ID",
    value3: id?.slice?.(0, 4) || "—",
  };

  const onSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.put(`/gigs/${id}`, {
        title,
        description,
        category,
        price: Number(price),
        deliveryTime: Number(deliveryTime),
      });
      nav("/my-gigs");
    } catch {
      alert("Update failed. Check fields and try again.");
    } finally {
      setSaving(false);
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
              <h1 className="text-3xl font-bold">Edit Gig</h1>
              <div className="mt-1 text-white/60 text-sm">Update your gig details.</div>
            </div>

            <form
              onSubmit={onSave}
              className="mt-5 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur"
            >
              {loading ? (
                <div className="text-white/70">Loading…</div>
              ) : (
                <div className="grid gap-4">
                  <div>
                    <div className="text-white/70 text-sm mb-1">Title</div>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-white/20"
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
                      required
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <div className="text-white/70 text-sm mb-1">Category</div>
                      <input
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-white/20"
                        required
                      />
                    </div>

                    <div>
                      <div className="text-white/70 text-sm mb-1">Price (₹)</div>
                      <input
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        inputMode="numeric"
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-white/20"
                        required
                      />
                    </div>

                    <div>
                      <div className="text-white/70 text-sm mb-1">Delivery Time (days)</div>
                      <input
                        value={deliveryTime}
                        onChange={(e) => setDeliveryTime(e.target.value)}
                        inputMode="numeric"
                        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-white/20"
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
                      {saving ? "Saving…" : "Save Changes"}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </main>
        </div>
      </div>
    </div>
  );
}