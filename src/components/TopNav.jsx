// src/components/TopNav.jsx
import React from "react";
import { NavLink } from "react-router-dom";
import { useAppContext } from "../context/AppContext";

const routes = [
  { path: "/tracker", label: "Tracker" },
  { path: "/breakdown", label: "Breakdown" },
  { path: "/dashboard", label: "Dashboard" },
  { path: "/macros", label: "Macros" },
  { path: "/journal", label: "Journal" },
  { path: "/settings", label: "Settings" },
];

const TopNav = () => {
  const { accent } = useAppContext();
  return (
    <nav className="topnav" style={{ boxShadow: `0 0 30px ${accent}22` }}>
      <div className="brand">
        <span className="brand-title">Graph Tracker Pro</span>
      </div>
      <div className="nav-links">
        {routes.map((r) => (
          <NavLink
            key={r.path}
            to={r.path}
            className={({ isActive }) =>
              `nav-button ${isActive ? "active" : ""}`
            }
            style={({ isActive }) => (isActive ? { boxShadow: `0 0 12px ${accent}80` } : {})}
          >
            {r.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default TopNav;
