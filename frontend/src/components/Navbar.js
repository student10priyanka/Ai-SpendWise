import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="navbar">
      <div className="brand">
        <span className="brand-mark" />
        SpendWise
      </div>
      <div className="nav-links">
        <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
          Expenses
        </NavLink>
        <NavLink to="/reports" className={({ isActive }) => (isActive ? "active" : "")}>
          Reports
        </NavLink>
        <NavLink to="/ask" className={({ isActive }) => (isActive ? "active" : "")}>
          Ask SpendWise
        </NavLink>
      </div>
      <div className="nav-user">
        <span style={{ fontSize: 14, color: "var(--ink-soft)" }}>Hi, {user.name.split(" ")[0]}</span>
        <button className="btn-ghost" onClick={handleLogout}>
          Sign out
        </button>
      </div>
    </div>
  );
}
