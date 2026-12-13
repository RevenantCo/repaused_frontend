import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../src/context/authContext";
import Button from "./Button";
import { ChevronDown, Grid, Logo, LogOut, Shield } from "./icons";
import { MoundShovel } from "lucide-react";

function getInitials(user) {
  const source = (user?.name || user?.nickname || "").trim();
  if (!source) return "··";

  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length > 1) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

function NavItem({ label, to, active, admin }) {
  if (admin) {
    return (
      <Link
        to={to}
        aria-current={active ? "page" : undefined}
        className={`text-[#E9A55B] flex items-center gap-1 px-2 py-1 border-b transition-colors hover:border-[#E9A55B] group ${active ? "font-semibold" : "border-b-transparent"}`}
      >
        <Shield className={active ? "fill-current": "group-hover:fill-current transition-all"} size={20} />
        {label}
      </Link>
    );
  }

  return (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      className={`px-2 py-1 border-b transition-colors hover:border-b-white ${active ? "font-semibold" : "border-b-transparent"}`}
    >
      {label}
    </Link>
  );
}

export default function Header() {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // A nav item is active on its own route or any sub-route.
  const isActive = (to) =>
    location.pathname === to ||
    location.pathname.startsWith(`${to}/`);

  // Close the account menu when clicking outside it or pressing Escape.
  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  function handleLogout() {
    setMenuOpen(false);
    logout();
    navigate("/");
  }

  const initials = getInitials(user);
  const displayName = user?.name?.trim() || user?.nickname || "Graveyard keeper";

  return (
    <header className="relative z-50 w-full py-4 px-10 flex justify-between border-b border-b-[#232823]">
      <div className="flex gap-10 items-center">
        <Link
          to="/"
          className="flex gap-2 italic font-[instrument-serif] text-2xl items-center"
        >
          <Logo className={'text-[#B3E378]'} size={24} />
          RePaused
        </Link>
        <nav className="flex gap-3 items-center">
          <NavItem to="/explore" label="Explore" active={isActive("/explore")} />
          <NavItem to="/resurrected" label="Resurrected" active={isActive("/resurrected")} />
          <NavItem to="/how" label="How it works" active={isActive("/how")} />
          {isAuthenticated && user?.admin && (
            <NavItem to="/admin" label="Admin" admin active={isActive("/admin")} />
          )}
        </nav>
      </div>
      {isAuthenticated ? (
        <div className="flex gap-3 items-center">
          <Button to="/bury-project" icon={<MoundShovel />}>
            Bury a project
          </Button>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={`Account menu for ${displayName}`}
              className="flex items-center gap-2 rounded-full border border-solid border-[#363c36] bg-[#1d211d] py-1 pl-1 pr-3 text-[#a5a89f] transition-colors hover:border-[#B3E378] hover:text-[#B3E378]"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-[#0D0F0D] font-mono text-sm">
                {initials}
              </span>
              <ChevronDown
                size={16}
                className={`transition-transform ${menuOpen ? "rotate-180" : ""}`}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-[#232823] bg-[#101310] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.9)]"
              >
                <div className="border-b border-[#232823] px-4 py-3">
                  <p className="truncate text-sm text-[#ece8df]">{displayName}</p>
                  {user?.nickname && (
                    <p className="truncate font-mono text-xs text-[#6E726A]">
                      @{user.nickname}
                    </p>
                  )}
                </div>
                <div className="p-2">
                  <Link
                    to="/dashboard"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#A3A89F] transition-colors hover:bg-[#161916] hover:text-[#ece8df]"
                  >
                    <Grid size={16} />
                    Dashboard
                  </Link>
                  {user?.admin && (
                    <Link
                      to="/admin"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#E9A55B] transition-colors hover:bg-[#161916]"
                    >
                      <Shield size={16} />
                      Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[#A3A89F] transition-colors hover:bg-[#161916] hover:text-[#f0c8c3]"
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex gap-3">
          <Button to="/signin" filled={false}>
            Log in
          </Button>
          <Button to="/signup">Sign up</Button>
        </div>
      )}
    </header>
  );
}
