import { useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeManagement from './pages/EmployeeManagement';
import DeviceApprovals from './pages/DeviceApprovals';
import NetworkMonitoring from './pages/NetworkMonitoring';
import DataUsage from './pages/DataUsage';
import LoginHistory from './pages/LoginHistory';
import './styles/AdminDashboard.css';

const PAGE_TITLES = {
  '/admin': 'Dashboard',
  '/admin/employees': 'Employee Management',
  '/admin/devices': 'Device Approvals',
  '/admin/monitoring': 'Network Monitoring',
  '/admin/usage': 'Data Usage',
  '/admin/history': 'Login History',
};

const SYSTEM_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: '2 devices awaiting MAC address approval',
    time: 'Today, 10:04 AM',
  },
  {
    id: 'notif-2',
    title: 'Failed login attempt by EMP-1003 (deactivated)',
    time: 'Today, 11:05 AM',
  },
];

// Shared responsive layout shell for authenticated administrator pages.
function AdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const pageTitle = PAGE_TITLES[location.pathname] || 'ArshithWifi Admin';

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div
        className={`main-wrapper ${
          sidebarCollapsed ? 'sidebar-collapsed' : ''
        }`}
      >
        <Navbar
          pageTitle={pageTitle}
          notifications={SYSTEM_NOTIFICATIONS}
          onOpenMobileSidebar={() => setMobileMenuOpen(true)}
        />

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// Root application router.
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="employees" element={<EmployeeManagement />} />
            <Route path="devices" element={<DeviceApprovals />} />
            <Route path="monitoring" element={<NetworkMonitoring />} />
            <Route path="usage" element={<DataUsage />} />
            <Route path="history" element={<LoginHistory />} />
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
