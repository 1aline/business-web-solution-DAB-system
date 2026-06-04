import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

function MenuBar({ username, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await onLogout();
    navigate("/");
  };

  return (
    <nav className="bg-green-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <span className="text-xl font-bold">DAB Enterprise</span>
            <NavLink
              to="/products"
              className={({ isActive }) =>
                `px-3 py-2 rounded text-sm font-medium ${isActive ? "bg-green-700" : "hover:bg-green-700"}`
              }
            >
              Products
            </NavLink>
            <NavLink
              to="/sales"
              className={({ isActive }) =>
                `px-3 py-2 rounded text-sm font-medium ${isActive ? "bg-green-700" : "hover:bg-green-700"}`
              }
            >
              Sales
            </NavLink>
            <NavLink
              to="/stock-status"
              className={({ isActive }) =>
                `px-3 py-2 rounded text-sm font-medium ${isActive ? "bg-green-700" : "hover:bg-green-700"}`
              }
            >
              Stock Status
            </NavLink>
            <NavLink
              to="/reports/sales"
              className={({ isActive }) =>
                `px-3 py-2 rounded text-sm font-medium ${isActive ? "bg-green-700" : "hover:bg-green-700"}`
              }
            >
              Sales Report
            </NavLink>
            <NavLink
              to="/reports/stock"
              className={({ isActive }) =>
                `px-3 py-2 rounded text-sm font-medium ${isActive ? "bg-green-700" : "hover:bg-green-700"}`
              }
            >
              Stock Report
            </NavLink>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm">Welcome, {username}</span>
            <button
              onClick={handleLogout}
              className="bg-red-500 px-3 py-2 rounded text-sm font-medium hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default MenuBar;
