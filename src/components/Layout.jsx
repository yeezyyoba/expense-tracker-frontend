import { Outlet } from "react-router-dom";
import { useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const Layout = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="app-main">
        <Navbar onToggleMenu={() => setMenuOpen((prev) => !prev)} />
        <main className="content">
          <Outlet />
        </main>
      </div>
      {menuOpen ? <button type="button" className="backdrop" onClick={() => setMenuOpen(false)} /> : null}
    </div>
  );
};

export default Layout;
