import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const { login } = useAuth();
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    const email = form.email.trim();
    const password = form.password.trim();

    if (!email || !password) return setErr("Email and password are required");
    if (!email.includes("@") || !email.includes(".")) return setErr("Enter a valid email");
    if (password.length < 8) return setErr("Password must be at least 8 characters");

    try {
      setLoading(true);
      const res = await api.post("/auth/login", { email, password });

      const token = res.data?.accessToken || res.data?.token || res.data?.jwt;
      const u = res.data?.user;

      if (!token || !u) {
        console.log("LOGIN RESPONSE:", res.data);
        setErr("Login response missing token/user. Check console.");
        return;
      }

      // ✅ pass full payload
      login({ accessToken: token, user: u });
      nav("/dashboard");
    } catch (e2) {
      setErr(e2.response?.data?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="pointer-events-none fixed inset-0 opacity-30">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 -right-40 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-white text-black flex items-center justify-center font-black">
              FM
            </div>
            <div>
              <div className="text-xl font-bold">Welcome back</div>
              <div className="text-white/60 text-sm">Login to continue</div>
            </div>
          </div>

          {err && (
            <div className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-200">
              {err}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label className="text-white/70 text-sm">Email</label>
              <div className="mt-2 flex items-center gap-2 rounded-2xl border border-white/10 bg-black/30 px-3 py-2">
                <span className="text-white/60">📧</span>
                <input
                  className="w-full bg-transparent outline-none text-white"
                  placeholder="you@example.com"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="text-white/70 text-sm">Password</label>
              <div className="mt-2 flex items-center gap-2 rounded-2xl border border-white/10 bg-black/30 px-3 py-2">
                <span className="text-white/60">🔒</span>
                <input
                  className="w-full bg-transparent outline-none text-white"
                  placeholder="Minimum 8 characters"
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="text-xs rounded-xl bg-white/10 hover:bg-white/20 px-3 py-1"
                >
                  {showPass ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-white text-black py-3 font-semibold hover:bg-gray-200 transition disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            <div className="text-center text-sm text-white/70">
              New here?{" "}
              <Link to="/register" className="text-white underline">
                Create account
              </Link>
            </div>
          </form>
        </div>

        <div className="mt-4 text-center text-xs text-white/40">
          Tip: Use a strong password. We enforce min 8 characters.
        </div>
      </div>
    </div>
  );
}