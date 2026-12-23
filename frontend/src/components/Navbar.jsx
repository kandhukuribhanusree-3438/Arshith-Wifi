import { useState, useRef, useEffect } from 'react';
import { Bell, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Top navigation bar with page title, notifications, admin profile, and logout.
function Navbar({ pageTitle, notifications = [], onOpenMobileSidebar }) {
  const { user, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const displayName = user?.name || 'Network Admin';
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="navbar-brand-inline">
          <span className="navbar-page-title">{pageTitle}</span>
        </div>
      </div>

      <div className="navbar-right">
        <div className="notification-wrapper" ref={dropdownRef}>
          <button
            type="button"
            className="notification-btn"
            onClick={() => setShowNotifications((prev) => !prev)}
            aria-label="Notifications"
            aria-expanded={showNotifications}
          >
            <Bell size={18} />
            {notifications.length > 0 && (
              <span className="notification-count">{notifications.length}</span>
            )}
          </button>

          {showNotifications && (
            <div className="notification-dropdown" role="menu">
              <div className="notification-dropdown-header">
                <span>System Notifications</span>
                <span className="badge badge-neutral">
                  {notifications.length}
                </span>
              </div>
              <div className="notification-list">
                {notifications.length === 0 ? (
                  <div className="notification-item">
                    <p className="notification-item-meta">
                      No new notifications.
                    </p>
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div key={item.id} className="notification-item">
                      <p className="notification-item-title">{item.title}</p>
                      <p className="notification-item-meta">{item.time}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="admin-profile">
          <div className="admin-avatar" aria-hidden="true">
            {initials}
          </div>
          <div className="admin-info">
            <span className="admin-name">{displayName}</span>
            <span className="admin-role">IT Administrator</span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={logout}
          aria-label="Logout"
        >
          <LogOut size={15} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
