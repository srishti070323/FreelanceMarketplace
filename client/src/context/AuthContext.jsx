import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });

  // ✅ Normalize token: backend may send accessToken OR token
  const saveAuth = ({ accessToken, token, user }) => {
    const t = accessToken || token;
    if (t) {
      localStorage.setItem("token", t);
      localStorage.setItem("accessToken", t); // optional safety
    }
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);
  };

  const login = (payload) => saveAuth(payload);

  const registerLogin = (payload) => saveAuth(payload);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    setUser(null);
    window.location.href = "/login";
  };

  const value = useMemo(() => ({ user, login, registerLogin, logout }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);