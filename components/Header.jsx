import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, MoundShovel, X } from "lucide-react";
import { useAuth } from "../src/context/authContext";
import Button from "./Button";
import { ChevronDown, Grid, Logo, LogOut, Shield } from "./icons";

function getInitials(user) {
  const source = (user?.name || user?.nickname || "").trim();
  if (!source) return "··";

  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length > 1) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

function NavItem({ label, to, active, admin, className, mobile, onNavigate }) {
  if (mobile) {
    if (admin) {
      return (
        <Link
          to={to}
          aria-current={active ? "page" : undefined}
          onClick={onNavigate}
          className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm transition-colors ${
            active
              ? "bg-[#E9A55B]/10 text-[#E9A55B] font-semibold"
              : "text-[#E9A55B]/90 hover:bg-[#1A1D1A]"
          } ${className || ""}`}
        >
          <Shield className={active ? "fill-current" : ""} size={16} />
          {label}
        </Link>
      );
    }

    return (
      <Link
        to={to}
        aria-current={active ? "page" : undefined}
        onClick={onNavigate}
        className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm transition-colors ${
          active
            ? "bg-[#B3E378]/10 text-[#B3E378] font-semibold"
            : "text-[#C9CCC5] hover:bg-[#1A1D1A] hover:text-[#ece8df]"
        } ${className || ""}`}
      >
        <span
          aria-hidden="true"
          className={`size-1.5 rounded-full ${active ? "bg-[#B3E378]" : "bg-[#4A4F49]"}`}
        />
        {label}
      </Link>
    );
  }

  if (admin) {
    return (
      <Link
        to={to}
        aria-current={active ? "page" : undefined}
        className={`text-[#E9A55B] flex items-center gap-1 px-2 py-1 border-b transition-colors hover:border-[#E9A55B] group ${active ? "font-semibold" : "border-b-transparent"} ${className || ""}`}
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  // A nav item is active on its own route or any sub-route.
  const isActive = (to) =>
    location.pathname === to ||
    location.pathname.startsWith(`${to}/`);

  // Close menus when the route changes.
  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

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

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!mobileOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") setMobileOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  function handleLogout() {
    setMenuOpen(false);
    setMobileOpen(false);
    logout();
    navigate("/");
  }

  const initials = getInitials(user);
  const displayName = user?.name?.trim() || user?.nickname || "Graveyard keeper";
  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="relative z-50 w-full border-b border-b-[#232823] bg-[#0A0B0A]/95 backdrop-blur-sm">
      <div className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10 lg:py-4">
        <div className="flex min-w-0 items-center gap-4 lg:gap-10">
          <Link
            to="/"
            className="group flex items-center gap-2 italic font-[instrument-serif] text-2xl text-[#ece8df]"
            aria-label="RePaused home"
          >
            <span className="relative flex items-center justify-center">
              <span className="absolute -right-1 -top-1 size-2 rounded-full bg-[#B3E378]/70 blur-[1px] transition-transform group-hover:scale-125" />
              <Logo className="text-[#B3E378]" size={24} />
            </span>
            <span className="hidden leading-none sm:block">RePaused</span>
          </Link>
          <nav className="hidden items-center gap-3 sm:flex">
            <NavItem to="/explore" label="Explore" active={isActive("/explore")} />
            <NavItem to="/resurrected" label="Resurrected" active={isActive("/resurrected")} />
            <NavItem className="hidden md:inline-flex" to="/how" label="How it works" active={isActive("/how")} />
            {isAuthenticated && user?.admin && (
              <NavItem to="/admin" label="Admin" admin active={isActive("/admin")} />
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {isAuthenticated ? (
            <>
              <Button
                to="/bury-project"
                icon={<MoundShovel size={18} />}
                className="!rounded-full !px-3 !py-2 sm:!px-4 sm:!py-2.5"
                aria-label="Bury a project"
              >
                <span className="hidden sm:block">Bury a project</span>
              </Button>

              <div className="relative hidden sm:block" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label={`Account menu for ${displayName}`}
                  className="flex items-center gap-2 rounded-full border border-solid border-[#363c36] bg-[#1d211d] py-1 pl-1 pr-3 text-[#a5a89f] transition-colors hover:border-[#B3E378] hover:text-[#B3E378]"
                >
                  <span className="flex size-8 items-center justify-center rounded-full bg-[#0D0F0D] font-mono text-sm text-[#B3E378]">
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
            </>
          ) : (
            <div className="hidden items-center gap-3 sm:flex">
              <Button to="/signin" filled={false}>
                Log in
              </Button>
              <Button to="/signup">Sign up</Button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex size-10 items-center justify-center rounded-full border border-[#2D332D] bg-[#151815] text-[#C9CCC5] transition-colors hover:border-[#B3E378]/60 hover:text-[#B3E378] sm:hidden"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-nav"
        className={`overflow-hidden border-t border-[#1E221E] bg-[#0F120F] sm:hidden ${
          mobileOpen ? "max-h-[32rem]" : "max-h-0 border-t-transparent"
        } transition-[max-height] duration-200 ease-out`}
      >
        <div className="space-y-3 px-4 pb-4 pt-3">
          <div className="flex items-center gap-2 px-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E726A]">
            <span className="h-px flex-1 bg-[#232823]" />
            <span className="inline-flex items-center gap-1">
              <span aria-hidden="true" className="text-[#B3E378]">✦</span>
              wander around
            </span>
            <span className="h-px flex-1 bg-[#232823]" />
          </div>

          <nav className="flex flex-col gap-1">
            <NavItem mobile to="/explore" label="Explore" active={isActive("/explore")} onNavigate={closeMobile} />
            <NavItem mobile to="/resurrected" label="Resurrected" active={isActive("/resurrected")} onNavigate={closeMobile} />
            <NavItem mobile to="/how" label="How it works" active={isActive("/how")} onNavigate={closeMobile} />
            {isAuthenticated && user?.admin && (
              <NavItem mobile to="/admin" label="Admin" admin active={isActive("/admin")} onNavigate={closeMobile} />
            )}
          </nav>

          <div className="rounded-2xl border border-[#232823] bg-[#131613] p-3">
            {isAuthenticated ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-[#0D0F0D] font-mono text-sm text-[#B3E378] ring-1 ring-[#2D332D]">
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm text-[#ece8df]">{displayName}</p>
                    <p className="truncate font-mono text-[11px] text-[#6E726A]">
                      {user?.nickname ? `@${user.nickname}` : "keeping the graveyard cozy"}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/dashboard"
                    onClick={closeMobile}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2D332D] bg-[#191C19] px-3 py-2.5 text-sm text-[#D7DAD2] transition-colors hover:border-[#B3E378]/40 hover:text-[#B3E378]"
                  >
                    <Grid size={16} />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#3A2E2D] bg-[#191514] px-3 py-2.5 text-sm text-[#E8CFCB] transition-colors hover:border-[#B96B66]/50 hover:text-[#F0C8C3]"
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="px-1 font-mono text-[11px] text-[#7E837A]">
                  got an unfinished idea? bring it in.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    to="/signin"
                    filled={false}
                    className="!rounded-xl !px-3 !py-2.5 !text-sm"
                    onClick={closeMobile}
                  >
                    Log in
                  </Button>
                  <Button
                    to="/signup"
                    className="!rounded-xl !px-3 !py-2.5 !text-sm"
                    onClick={closeMobile}
                  >
                    Sign up
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
