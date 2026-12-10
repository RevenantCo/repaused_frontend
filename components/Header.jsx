import Button from "./Button";
import { useLocation } from "react-router-dom";
import { Logo, Shield, Shovel } from "./icons";

//mock selector for logged user variables/checks
const loggedIn = true;
const user = {
  initials: `PB`,
  admin: true,
};

function NavItem({ label, href, active, admin }) {
  if (admin) {
    return (
      <a
        href={href}
        className={`text-[#E9A55B] flex items-center gap-1 px-2 py-1 border-b transition-colors hover:border-[#E9A55B] group ${active ? "font-semibold" : "border-b-transparent"}`}
      >
        <Shield className={active ? "fill-current": "group-hover:fill-current transition-all"} size={20} />
        {label}
      </a>
    );
  }

  return (
    <a
      href={href}
      className={`px-2 py-1 border-b transition-colors hover:border-b-white ${active ? "font-semibold" : "border-b-transparent"}`}
    >
      {label}
    </a>
  );
}

export default function Header() {
  const location = useLocation();

  // A nav item is active on its own route or any sub-route.
  const isActive = (href) =>
    location.pathname === href ||
    location.pathname.startsWith(`${href}/`);

  return (
    <header className="w-full py-4 px-10 flex justify-between border-b border-b-[#232823]">
      <div className="flex gap-10 items-center">
        <a
          href="/"
          className="flex gap-2 italic font-[instrument-serif] text-2xl items-center"
        >
          <Logo className={'text-[#B3E378]'} size={24} />
          RePaused
        </a>
        <div className="flex gap-3 items-center">
          <NavItem href="/explore" label="Explore" active={isActive("/explore")} />
          <NavItem href="/resurrected" label="Resurrected" active={isActive("/resurrected")} />
          <NavItem href="/how" label="How it works" active={isActive("/how")} />
          {loggedIn && user.admin && (
            <NavItem href="/admin" label="Admin" admin active={isActive("/admin")} />
          )}
        </div>
      </div>
      {loggedIn ? (
        <div className="flex gap-3 items-center">
          <Button href="/bury-project" icon={<Shovel />}>
            Bury a project
          </Button>
          <div
            aria-hidden="true"
            className="flex size-10 items-center justify-center relative bg-[#1d211d] rounded-full border border-solid border-[#363c36]"
          >
            <span className="relative w-fit font-mono font-normal text-[#a5a89f] text-1xl">
              {user.initials}
            </span>
          </div>
        </div>
      ) : (
        <div className="flex gap-3">
          <Button href="/signin" filled={false}>
            Log in
          </Button>
          <Button href="/signup">Sign up</Button>
        </div>
      )}
    </header>
  );
}
