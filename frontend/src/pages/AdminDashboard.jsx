import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Wifi,
  Smartphone,
  HardDrive,
  ArrowDownCircle,
  ArrowUpCircle,
  Activity,
  RefreshCw,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { fetchDashboardOverview } from '../services/networkService';
import StatCard from '../components/StatCard';
import Loading from '../components/Loading';

// Enterprise network administration overview with usage analytics and activity summaries.
function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [usageTab, setUsageTab] = useState('daily');

  async function loadOverview() {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchDashboardOverview();
      setOverview(data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard overview.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadOverview();
  }, []);

  if (isLoading) {
    return <Loading message="Loading network dashboard..." />;
  }

  if (error) {
    return (
      <div className="alert alert-error" role="alert">
        <div>
          <strong>Unable to load dashboard</strong>
          <div>{error}</div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ marginTop: '10px' }}
            onClick={loadOverview}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { summary, charts, recentLogins, pendingDevices, isMock } = overview;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Network Administration Overview</h1>
          <p className="page-subtitle">
            Enterprise Wi-Fi authentication, connected sessions, and RADIUS
            accounting summary
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={loadOverview}
          >
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {isMock && (
        <div className="alert alert-info" role="status">
          <Info size={18} className="alert-icon" />
          <div>
            <strong>Development Preview Mode:</strong> Displaying sample mock
            data because the Flask + MariaDB + FreeRADIUS backend is not
            currently reachable.
          </div>
        </div>
      )}

      {/* Primary 8 KPI Stat Cards */}
      <section className="stats-grid" aria-label="Key Network Metrics">
        <StatCard
          label="Total Employees"
          value={summary.totalEmployees}
          subtitle="Registered Wi-Fi accounts"
          icon={Users}
        />
        <StatCard
          label="Active Employees"
          value={summary.activeEmployees}
          subtitle="Authorized for portal access"
          icon={UserCheck}
          variant="success"
        />
        <StatCard
          label="Currently Connected"
          value={summary.connectedEmployees}
          subtitle="Active wireless sessions"
          icon={Wifi}
          variant="success"
        />
        <StatCard
          label="Pending Device Approvals"
          value={summary.pendingApprovals}
          subtitle="Awaiting MAC verification"
          icon={Smartphone}
          variant={summary.pendingApprovals > 0 ? 'warning' : 'default'}
        />
        <StatCard
          label="Total Network Usage"
          value={`${summary.totalUsageGb} GB`}
          subtitle="Combined download & upload"
          icon={HardDrive}
        />
        <StatCard
          label="Total Download Usage"
          value={`${summary.downloadUsageGb} GB`}
          subtitle="Inbound RADIUS accounting"
          icon={ArrowDownCircle}
        />
        <StatCard
          label="Total Upload Usage"
          value={`${summary.uploadUsageGb} GB`}
          subtitle="Outbound RADIUS accounting"
          icon={ArrowUpCircle}
        />
        <StatCard
          label="Network Status"
          value={summary.networkStatus}
          subtitle={`Gateway latency: ${summary.gatewayLatencyMs} ms`}
          icon={Activity}
          variant="success"
        />
      </section>

      {/* Usage Analytics Charts */}
      <section className="charts-grid" aria-label="Usage Analytics">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                {usageTab === 'daily'
                  ? 'Daily Data Consumption'
                  : 'Weekly Usage Trends'}
              </h2>
              <p className="card-subtitle">
                Download vs. upload bandwidth (GB)
              </p>
            </div>
            <div className="action-group">
              <button
                type="button"
                className={`btn btn-sm ${
                  usageTab === 'daily' ? 'btn-primary' : 'btn-outline'
                }`}
                onClick={() => setUsageTab('daily')}
              >
                Daily
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  usageTab === 'weekly' ? 'btn-primary' : 'btn-outline'
                }`}
                onClick={() => setUsageTab('weekly')}
              >
                Weekly
              </button>
            </div>
          </div>
          <div className="card-body">
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={usageTab === 'daily' ? charts.daily : charts.weekly}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2ebe5" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} unit=" GB" />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="downloadGb"
                    name="Download (GB)"
                    stroke="#0b3d26"
                    fill="#1f8a4c"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="uploadGb"
                    name="Upload (GB)"
                    stroke="#1f8a4c"
                    fill="#86efac"
                    fillOpacity={0.25}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Usage Overview</h2>
              <p className="card-subtitle">
                Weekly aggregate consumption across all access points (GB)
              </p>
            </div>
          </div>
          <div className="card-body">
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={charts.monthly}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2ebe5" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} unit=" GB" />
                  <Tooltip />
                  <Bar
                    dataKey="totalGb"
                    name="Total Usage (GB)"
                    fill="#0b3d26"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Logins + Pending Device Approvals & Network Status */}
      <section className="dashboard-split-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Employee Login Activity</h2>
              <p className="card-subtitle">
                Latest portal authentication and RADIUS events
              </p>
            </div>
            <Link to="/admin/history" className="btn btn-outline btn-sm">
              View All
            </Link>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Device</th>
                  <th>IP Address</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentLogins.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{log.employeeName}</div>
                      <div
                        style={{
                          fontSize: '12px',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {log.employeeId}
                      </div>
                    </td>
                    <td>{log.device}</td>
                    <td className="mono">{log.ipAddress}</td>
                    <td>{log.loginTime}</td>
                    <td>
                      <span
                        className={`badge ${
                          log.status === 'Success'
                            ? 'badge-success'
                            : 'badge-danger'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Pending Device Approvals</h2>
                <p className="card-subtitle">
                  Devices waiting for MAC address approval
                </p>
              </div>
              <Link to="/admin/devices" className="btn btn-outline btn-sm">
                Review
              </Link>
            </div>
            <div className="card-body">
              {pendingDevices.length === 0 ? (
                <p style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>
                  No devices are currently awaiting approval.
                </p>
              ) : (
                <div className="status-list">
                  {pendingDevices.map((device) => (
                    <div key={device.id} className="status-row">
                      <div>
                        <div className="status-row-label">
                          {device.employeeName} — {device.deviceName}
                        </div>
                        <div className="status-row-detail mono">
                          {device.macAddress} ({device.deviceType})
                        </div>
                      </div>
                      <span className="badge badge-warning">Pending</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Network Infrastructure Status</h2>
            </div>
            <div className="card-body">
              <div className="status-list">
                <div className="status-row">
                  <div>
                    <div className="status-row-label">RADIUS Authentication</div>
                    <div className="status-row-detail">
                      {summary.radiusStatus}
                    </div>
                  </div>
                  <span className="badge badge-success">Online</span>
                </div>
                <div className="status-row">
                  <div>
                    <div className="status-row-label">Captive Portal Gateway</div>
                    <div className="status-row-detail">
                      Latency: {summary.gatewayLatencyMs} ms
                    </div>
                  </div>
                  <span className="badge badge-success">Healthy</span>
                </div>
                <div className="status-row">
                  <div>
                    <div className="status-row-label">Accounting Records</div>
                    <div className="status-row-detail">
                      Synced via RADIUS Interim-Update
                    </div>
                  </div>
                  <span className="badge badge-success">Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default AdminDashboard;
