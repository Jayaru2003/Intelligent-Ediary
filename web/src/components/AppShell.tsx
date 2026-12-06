import { useState } from "react";
import {
  BookOpen,
  CheckSquare2,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Smile,
  X,
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

const navigation = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/diary", label: "My diary", icon: BookOpen },
  { to: "/tasks", label: "Things to do", icon: CheckSquare2 },
  { to: "/mood", label: "Mood notes", icon: Smile },
];

const routeTitles: Record<string, string> = {
  "/": "Your daybook",
  "/diary": "Diary",
  "/tasks": "Tasks",
  "/mood": "Mood",
};

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { email, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pageTitle = routeTitles[location.pathname] ?? "Your daybook";

  function logout() {
    signOut();
    navigate("/login", { replace: true });
  }

  function sidebarContents() {
    return (
      <>
        <div className="flex items-center justify-between px-2 pt-1">
          <NavLink to="/" className="font-display text-[26px] tracking-tight text-forest">
            daybook<span className="text-terracotta">.</span>
          </NavLink>
          <button
            onClick={() => setMenuOpen(false)}
            className="grid h-9 w-9 place-items-center rounded-xl text-muted hover:bg-sand lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-12 px-3">
          <p className="mb-3 text-[10px] font-bold tracking-[0.18em] text-muted uppercase">
            Your space
          </p>
          <nav aria-label="Main navigation" className="space-y-1">
            {navigation.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition ${isActive ? "bg-forest text-white shadow-sm" : "text-muted hover:bg-sand hover:text-ink"}`
                }
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="mt-auto rounded-2xl bg-sage/70 p-4">
          <div className="mb-3 grid h-9 w-9 place-items-center rounded-full bg-white font-display text-forest">
            {email?.slice(0, 1).toUpperCase() ?? "D"}
          </div>
          <p className="truncate text-xs font-semibold text-ink">{email ?? "Your account"}</p>
          <button
            onClick={logout}
            className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-muted transition hover:text-terracotta"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-cream lg:flex">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[258px] flex-col border-r border-line bg-white px-5 py-6 lg:flex">
        {sidebarContents()}
      </aside>
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-ink/30"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="relative flex h-full w-[min(84vw,300px)] flex-col bg-white px-5 py-6 shadow-xl">
            {sidebarContents()}
          </aside>
        </div>
      )}
      <div className="min-w-0 flex-1 lg:pl-[258px]">
        <header className="sticky top-0 z-10 flex h-[72px] items-center justify-between border-b border-line bg-cream/90 px-4 backdrop-blur sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation"
              className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white text-ink lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[10px] font-bold tracking-[0.16em] text-muted uppercase">
                {new Intl.DateTimeFormat("en", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                }).format(new Date())}
              </p>
              <p className="text-sm font-semibold text-ink">{pageTitle}</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 text-xs font-semibold text-muted sm:flex">
            <span className="h-2 w-2 rounded-full bg-terracotta" /> Made for reflection
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1320px] px-4 py-7 sm:px-8 sm:py-10 lg:px-10">
          <Outlet />
          <footer className="mt-16 flex items-center justify-between border-t border-line py-5 text-xs text-muted">
            <span>A gentler way to keep track.</span>
            <span className="inline-flex items-center gap-1">
              Daybook <ChevronRight className="h-3 w-3" />
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
