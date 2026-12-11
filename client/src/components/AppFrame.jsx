import { BookOpen, Compass, Leaf, LineChart, Settings2 } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";

const navigation = [
  { to: "/", label: "Overview", icon: Compass, end: true },
  { to: "/observations", label: "Field log", icon: BookOpen },
  { to: "/insights", label: "Insights", icon: LineChart },
];

const today = new Intl.DateTimeFormat("en-IE", {
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(new Date());

export default function AppFrame() {
  return (
    <div className="app-shell">
      <aside className="side-rail">
        <Link to="/" className="brand-lockup">
          <span className="brand-mark">
            <Leaf size={21} strokeWidth={1.8} />
          </span>
          <span className="brand-name">
            wildtrace<small>FIELD JOURNAL</small>
          </span>
        </Link>
        <div className="side-caption">YOUR PATCH, YOUR PACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `nav-link${isActive ? " active" : ""}`
              }
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
              {label === "Field log" && <span className="nav-arrow">↗</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <section className="sidebar-note">
            <span className="sidebar-note-icon">
              <Settings2 size={16} />
            </span>
            <p>
              <strong>Keep it honest.</strong>
              <br />A rough note is better than a perfect memory.
            </p>
          </section>
          <div className="sidebar-footer">
            <span className="sidebar-footer-dot" />A LOCAL FIELD JOURNAL
            <span className="sidebar-version">V1.0</span>
          </div>
        </div>
      </aside>
      <main className="app-main">
        <header className="topbar">
          <div className="topbar-label">
            <span className="topbar-dot" />
            FIELDWORK, AT A GLANCE
          </div>
          <div className="topbar-date">{today}</div>
        </header>
        <div className="main-content">
          <Outlet />
        </div>
        <footer className="page-footer">
          <span>WILDTRACE FIELD JOURNAL</span>
          <span>LOOK CLOSELY. LEAVE NO TRACE.</span>
        </footer>
      </main>
    </div>
  );
}
