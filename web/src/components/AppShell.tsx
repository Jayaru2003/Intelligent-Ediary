import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  CalendarDays,
  CheckSquare,
  Crown,
  Home,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Smile,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { searchAll, updateProfile } from "../api/dashboard";
import { useAuth } from "../hooks/useAuth";
import { recordKeys, useDashboardSummary, useProfile } from "../hooks/useRecords";
import { useTheme } from "../hooks/useTheme";
import type { SearchResultItem } from "../types";
import { BrandFeatherIcon, SidebarQuoteBackdrop } from "./Illustrations";

const navigation = [
  { to: "/", label: "Dashboard", icon: Home, end: true },
  { to: "/diary", label: "My Diary", icon: BookOpen },
  { to: "/mood", label: "Mood Tracker", icon: Smile },
  { to: "/tasks", label: "Tasks", icon: CheckSquare },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/assistant", label: "AI Assistant", icon: Bot },
  { to: "/insights", label: "Insights", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
];

function fallbackName(email: string | null): string {
  if (!email) return "Friend";
  const local = email.split("@")[0] ?? "Friend";
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifRead, setNotifRead] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searching, setSearching] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const { email, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();
  const profileQuery = useProfile();
  const summaryQuery = useDashboardSummary();
  const navigate = useNavigate();

  const profile = profileQuery.data;
  const displayName = profile?.display_name ?? fallbackName(email);
  const planLabel = profile?.plan_label ?? "Personal Journal";
  const notifications = summaryQuery.data?.notifications ?? [];
  const unreadCount = notifRead ? 0 : notifications.length;

  useEffect(() => {
    if (profile?.theme && (profile.theme === "light" || profile.theme === "dark")) {
      setTheme(profile.theme);
    }
  }, [profile?.theme, setTheme]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    const trimmed = searchText.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }
    const timer = window.setTimeout(() => {
      setSearching(true);
      searchAll(trimmed)
        .then((res) => {
          setSearchResults(res.results);
          setSearchOpen(true);
        })
        .catch(() => {
          setSearchResults([]);
        })
        .finally(() => setSearching(false));
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  function logout() {
    signOut();
    navigate("/login", { replace: true });
  }

  async function handleThemeSwitch(next: "light" | "dark") {
    setTheme(next);
    try {
      await updateProfile({ theme: next });
      await queryClient.invalidateQueries({ queryKey: recordKeys.profile });
    } catch {
      // Keep local theme even if offline
    }
  }

  function sidebarContents() {
    const initials = displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? "")
      .join("");

    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-2 pt-1">
          <NavLink to="/" className="brand-mark" onClick={() => setMenuOpen(false)}>
            <BrandFeatherIcon className="h-11 w-11 shrink-0" />
            <span>
              Intelligent
              <br />
              E-Diary
              <small>Reflect · Plan · Grow</small>
            </span>
          </NavLink>
          <button
            onClick={() => setMenuOpen(false)}
            className="grid h-9 w-9 place-items-center rounded-xl text-muted hover:bg-white/60 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="mt-7 space-y-1.5">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `app-nav-link ${isActive ? "active" : ""}`}
            >
              <Icon className="h-[19px] w-[19px] shrink-0" strokeWidth={1.9} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-quote-card mt-auto">
          <SidebarQuoteBackdrop className="sidebar-quote-bg" />
          <p className="sidebar-quote-text">
            “A better you
            <br />
            starts with a
            <br />
            single thought...”
          </p>
        </div>

        <div className="sidebar-user-card">
          <div className="sidebar-avatar" aria-hidden="true">
            {initials || "S"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="sidebar-user-name truncate">{displayName}</p>
            <p className="sidebar-user-tier truncate">
              <span>{planLabel}</span>
              <Crown className="inline h-3 w-3 text-amber-400" />
            </p>
          </div>
          <button
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="sidebar-logout-btn"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ediary-shell min-h-screen lg:flex">
      <aside className="app-sidebar fixed inset-y-0 left-0 z-20 hidden w-[258px] flex-col border-r px-4 py-5 lg:flex">
        {sidebarContents()}
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-ink/35 backdrop-blur-[1px]"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="app-sidebar relative flex h-full w-[min(84vw,290px)] flex-col px-4 py-5 shadow-2xl">
            {sidebarContents()}
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1 lg:pl-[258px]">
        <header className="app-topbar sticky top-0 z-10 flex h-[74px] items-center justify-between gap-4 px-4 backdrop-blur-md sm:px-7">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation"
              className="topbar-icon-btn grid h-10 w-10 shrink-0 place-items-center rounded-xl lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div ref={searchRef} className="relative w-full max-w-[660px]">
              <label className="app-search">
                <Search size={18} className="shrink-0" />
                <input
                  aria-label="Search your diary, tasks, or insights"
                  placeholder="Search your diary, tasks, or insights..."
                  value={searchText}
                  onFocus={() => {
                    if (searchText.trim()) setSearchOpen(true);
                  }}
                  onChange={(e) => setSearchText(e.target.value)}
                />
                {searchText && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearchText("");
                      setSearchResults([]);
                      setSearchOpen(false);
                    }}
                    className="text-muted hover:text-ink"
                  >
                    <X size={15} />
                  </button>
                )}
              </label>

              {searchOpen && searchText.trim() && (
                <div className="topbar-popover search-popover" role="listbox">
                  {searching ? (
                    <p className="px-3 py-2 text-xs text-muted">Searching your journal…</p>
                  ) : searchResults.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-muted">
                      No matches found for “{searchText.trim()}”.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[var(--ed-border)]">
                      {searchResults.slice(0, 7).map((item) => (
                        <li key={`${item.kind}-${item.id}`}>
                          <button
                            type="button"
                            className="search-result-item"
                            onClick={() => {
                              setSearchOpen(false);
                              navigate(item.route);
                            }}
                          >
                            <span className={`search-kind-pill ${item.kind}`}>{item.kind}</span>
                            <span className="min-w-0 flex-1 text-left">
                              <strong className="block truncate text-xs font-semibold">
                                {item.title}
                              </strong>
                              <span className="block truncate text-[11px] opacity-75">
                                {item.snippet}
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div ref={notifRef} className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((open) => !open);
                  setNotifRead(true);
                }}
                className="topbar-bell-btn"
              >
                <Bell size={19} />
                {unreadCount > 0 && <span className="topbar-bell-badge">{unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="topbar-popover notif-popover">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold">Notifications</span>
                    <Sparkles size={14} className="text-purple-500" />
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs opacity-70">You’re all caught up!</p>
                  ) : (
                    <ul className="space-y-2">
                      {notifications.map((item) => (
                        <li key={item.id} className="notif-item">
                          <strong className="block text-xs font-semibold">{item.title}</strong>
                          <span className="block text-[11px] opacity-80">{item.message}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div className="theme-pill" role="group" aria-label="Color theme">
              <button
                type="button"
                aria-label="Dark mode"
                aria-pressed={theme === "dark"}
                onClick={() => void handleThemeSwitch("dark")}
                className={`theme-pill-btn ${theme === "dark" ? "active" : ""}`}
              >
                <Moon size={16} />
              </button>
              <button
                type="button"
                aria-label="Light mode"
                aria-pressed={theme === "light"}
                onClick={() => void handleThemeSwitch("light")}
                className={`theme-pill-btn ${theme === "light" ? "active" : ""}`}
              >
                <Sun size={16} />
              </button>
            </div>
          </div>
        </header>

        <main className="app-main mx-auto w-full max-w-[1540px] px-4 pb-8 pt-2 sm:px-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
