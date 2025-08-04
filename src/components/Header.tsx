import React from "react";
import "./Header.css";

interface HeaderProps {
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar, sidebarOpen }) => {
  return (
    <header className="header">
      <div className="header-left">
        <button
          className="sidebar-toggle"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          <span className={`hamburger ${sidebarOpen ? "open" : ""}`}>
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
        <h1 className="header-title">Trance Me - Column Lineage Viewer</h1>
      </div>
      <div className="header-right">
        <div className="header-actions">
          <button className="btn btn-secondary">Export</button>
          <button className="btn btn-primary">Settings</button>
        </div>
      </div>
    </header>
  );
};

export default Header;
