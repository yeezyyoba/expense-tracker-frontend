import { useAuth } from "../context/AuthContext";

const Navbar = ({ onToggleMenu }) => {
  const { user } = useAuth();

  return (
    <header className="navbar">
      <button type="button" className="icon-btn mobile-only" onClick={onToggleMenu}>
        Menu
      </button>
      <div>
        <h1 className="brand">SpendWise</h1>
        <p className="muted">Friendly personal finance tracker</p>
      </div>
      <div className="navbar-user">
        <span className="user-pill">{user?.name || user?.email || "Finance Hero"}</span>
      </div>
    </header>
  );
};

export default Navbar;
