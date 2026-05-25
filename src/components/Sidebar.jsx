import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/expenses", label: "Expenses" },
  { to: "/income", label: "Income" },
  { to: "/recurring-expenses", label: "Recurring Expenses" }
];

const Sidebar = ({ open, onClose }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  return (
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="sidebar-header">
        <h2>Navigation</h2>
        <button type="button" className="icon-btn mobile-only" onClick={onClose}>
          Close
        </button>
      </div>
      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            onClick={onClose}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <button type="button" className="btn btn-secondary sidebar-logout" onClick={handleLogout}>
        Logout
      </button>
    </aside>
  );
};

export default Sidebar;
