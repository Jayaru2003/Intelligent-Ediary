import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  BookHeart,
  Bot,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Settings,
  Smile,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { NavLink } from "react-router-dom";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

/** Primary navigation. Paths match the routes declared in main.tsx. */
export const primaryNavigation: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/diary", label: "My Diary", icon: BookHeart },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/tasks", label: "My Tasks", icon: ClipboardCheck },
  { to: "/mood", label: "Mood Tracker", icon: Smile },
  { to: "/assistant", label: "AI Assistant", icon: Bot },
  { to: "/insights", label: "AI Insights", icon: Sparkles },
  { to: "/reports", label: "My Reports", icon: ChartNoAxesCombined },
];

export const secondaryNavigation: NavItem[] = [
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/help", label: "Help & Support", icon: CircleHelp },
];

interface SidebarProps {
  displayName: string;
  greeting?: string;
  onNavigate?: () => void;
  onLogout: () => void;
  /** Shown only inside the mobile drawer. */
  onClose?: () => void;
}

function initialsOf(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "ME"
  );
}

export function QuillLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M26.5 4.5C18.6 5.2 11.6 10.6 8.6 18.4L6 26l1.9.6 3.5-5.4c6-.6 11.7-5.5 14.1-12.3l-3.8 1 4.8-5.4Z"
        fill="currentColor"
      />
      <path
        d="M7 26.6C11 19.8 16.8 13 24.2 7.2"
        stroke="#7542C8"
        strokeOpacity=".55"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M13.4 17.6l4.8-1.5M15.8 14.2l4.9-1.5"
        stroke="#7542C8"
        strokeOpacity=".35"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Sparkle({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
      <path
        d="M12 1.5c.6 5.3 2.9 8.6 8.5 10.5-5.6 1.9-7.9 5.2-8.5 10.5-.6-5.3-2.9-8.6-8.5-10.5C9.1 10.1 11.4 6.8 12 1.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function BloomIllustration() {
  return (
    <svg viewBox="0 0 64 64" className="sb-bloom" aria-hidden="true">
      <path
        d="M32 60c0-12 1-20 4-27"
        stroke="#8B6BC9"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="27" cy="46" rx="7" ry="3.2" transform="rotate(-30 27 46)" fill="#C8B3F2" />
      <ellipse cx="39" cy="43" rx="6" ry="2.8" transform="rotate(28 39 43)" fill="#B79DEE" />
      <g transform="translate(36 22)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-7"
            rx="5"
            ry="7.5"
            transform={`rotate(${deg})`}
            fill="#D9C6FF"
          />
        ))}
        <circle r="4.2" fill="#A879EE" />
        <circle r="1.8" fill="#FFF6FF" />
      </g>
      <path
        d="M13 15c0-3.2-4.4-3.2-4.4 0 0 3.2 4.4 5.6 4.4 5.6s4.4-2.4 4.4-5.6c0-3.2-4.4-3.2-4.4 0Z"
        fill="#F2B8D6"
      />
    </svg>
  );
}

export function Sidebar({
  displayName,
  greeting = "Keep growing!",
  onNavigate,
  onLogout,
  onClose,
}: SidebarProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profileOpen) return;
    function handleOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setProfileOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [profileOpen]);

  function renderLink({ to, label, icon: Icon, end }: NavItem) {
    return (
      <NavLink
        key={to}
        to={to}
        end={end}
        onClick={onNavigate}
        data-tooltip={label}
        className={({ isActive }) => `sb-link${isActive ? " is-active" : ""}`}
      >
        <span className="sb-link-icon">
          <Icon strokeWidth={1.9} />
        </span>
        <span className="sb-label">{label}</span>
        <span className="sb-active-dot" aria-hidden="true" />
      </NavLink>
    );
  }

  return (
    <div className="sb-root">
      {/* Decorative layer */}
      <div className="sb-decor" aria-hidden="true">
        <span className="sb-orb sb-orb-a" />
        <span className="sb-orb sb-orb-b" />
        <Sparkle className="sb-star" style={{ top: 8, right: 12, width: 10 }} />
        <Sparkle className="sb-star sb-star-delay" style={{ top: 82, right: 30, width: 7 }} />
        <Sparkle className="sb-star" style={{ top: "46%", right: 14, width: 9 }} />
        <Sparkle className="sb-star sb-star-delay" style={{ bottom: "34%", left: 12, width: 7 }} />
      </div>

      {/* Brand */}
      <div className="sb-brand-row">
        <NavLink
          to="/"
          end
          onClick={onNavigate}
          className="sb-brand"
          aria-label="Intelligent E-Diary home"
        >
          <span className="sb-logo">
            <QuillLogo className="h-[26px] w-[26px]" />
          </span>
          <span className="sb-brand-text">
            <span className="sb-brand-name">
              Intelligent <em>E-Diary</em>
            </span>
            <span className="sb-tagline">Write • Reflect • Grow</span>
          </span>
        </NavLink>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="sb-close"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="sb-scroll">
        <p className="sb-section-label">Menu</p>
        <nav aria-label="Main navigation" className="sb-nav">
          {primaryNavigation.map(renderLink)}
        </nav>

        <div className="sb-spacer" />

        <aside className="sb-motivation">
          <BloomIllustration />
          <p className="sb-motivation-title">Your thoughts matter.</p>
          <p className="sb-motivation-text">One entry at a time, grow into your best self.</p>
        </aside>

        <nav aria-label="Account navigation" className="sb-nav sb-nav-secondary">
          {secondaryNavigation.map(renderLink)}
          <button
            type="button"
            onClick={onLogout}
            data-tooltip="Logout"
            className="sb-link sb-logout"
          >
            <span className="sb-link-icon">
              <LogOut strokeWidth={1.9} />
            </span>
            <span className="sb-label">Logout</span>
          </button>
        </nav>
      </div>

      {/* Profile */}
      <div ref={profileRef} className="sb-profile-wrap">
        {profileOpen && (
          <div className="sb-profile-menu" role="menu">
            <NavLink
              to="/settings"
              role="menuitem"
              onClick={() => {
                setProfileOpen(false);
                onNavigate?.();
              }}
            >
              <Settings size={15} /> Profile &amp; settings
            </NavLink>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setProfileOpen(false);
                onLogout();
              }}
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        )}
        <button
          type="button"
          className="sb-profile"
          aria-haspopup="menu"
          aria-expanded={profileOpen}
          data-tooltip={displayName}
          onClick={() => setProfileOpen((open) => !open)}
        >
          <span className="sb-avatar" aria-hidden="true">
            {initialsOf(displayName)}
          </span>
          <span className="sb-profile-text">
            <span className="sb-profile-name">{displayName}</span>
            <span className="sb-profile-greeting">{greeting}</span>
          </span>
          <ChevronDown className={`sb-profile-caret${profileOpen ? " is-open" : ""}`} size={16} />
        </button>
      </div>
    </div>
  );
}
