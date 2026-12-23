import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Smartphone,
  Activity,
  BarChart3,
  History,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/employees', label: 'Employees', icon: Users },
  { to: '/admin/devices', label: 'Device Approvals', icon: Smartphone },
  { to: '/admin/monitoring', label: 'Network Monitoring', icon: Activity },
  { to: '/admin/usage', label: 'Data Usage', icon: BarChart3 },
  { to: '/admin/history', label: 'Login History', icon: History },
];

// Responsive navigation sidebar supporting desktop collapse and mobile drawer.
function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'visible' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${
          mobileOpen ? 'mobile-open' : ''
        }`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="sidebar-logo-wrap">
              <img
                src="/arshith-logo.png"
                alt="ARSHITH"
                className="sidebar-logo"
              />
            </div>
            {!collapsed && (
              <span className="sidebar-brand-text">ArshithWifi</span>
            )}
          </div>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>

          {mobileOpen && (
            <button
              type="button"
              className="sidebar-collapse-btn"
              style={{ display: 'inline-flex' }}
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="sidebar-footer">
            <div>Enterprise Network Portal</div>
            <div>RADIUS &amp; Captive Portal</div>
          </div>
        )}
      </aside>
    </>
  );
}

export default Sidebar;
