import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("spendwise_token");
    const savedUser = localStorage.getItem("spendwise_user");
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  function login(userData) {
    localStorage.setItem("spendwise_token", userData.token);
    const { token, ...rest } = userData;
    localStorage.setItem("spendwise_user", JSON.stringify(rest));
    setUser(rest);
  }

  function logout() {
    localStorage.removeItem("spendwise_token");
    localStorage.removeItem("spendwise_user");
    setUser(null);
  }

  async function refreshProfile() {
    const { data } = await api.get("/auth/me");
    localStorage.setItem("spendwise_user", JSON.stringify(data));
    setUser(data);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, refreshProfile, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
