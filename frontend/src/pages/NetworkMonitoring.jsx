import { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  Wifi,
  Server,
  Search,
  PowerOff,
  RefreshCw,
} from 'lucide-react';
import {
  fetchConnectedDevices,
  disconnectSession,
} from '../services/networkService';
import StatCard from '../components/StatCard';
import Loading from '../components/Loading';
import ConfirmDialog from '../components/ConfirmDialog';

// Live network monitoring for active wireless sessions and RADIUS availability.
function NetworkMonitoring() {
  const [sessions, setSessions] = useState([]);
  const [availability, setAvailability] = useState('99.98%');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [confirmSession, setConfirmSession] = useState(null);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  async function loadSessions() {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetchConnectedDevices();
      setSessions(response.data);
      setAvailability(response.networkAvailability || '99.98%');
    } catch (err) {
      setError(err.message || 'Unable to load active network sessions.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadSessions();
  }, []);

  const filteredSessions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return sessions.filter((ses) => {
      const matchesSearch =
        !query ||
        ses.employeeName.toLowerCase().includes(query) ||
        ses.employeeId.toLowerCase().includes(query) ||
        ses.deviceName.toLowerCase().includes(query) ||
        ses.ipAddress.toLowerCase().includes(query) ||
        ses.macAddress.toLowerCase().includes(query) ||
        ses.accessPoint.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'all' ||
        ses.status.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [sessions, searchQuery, statusFilter]);

  async function handleConfirmDisconnect() {
    if (!confirmSession) {
      return;
    }

    setIsDisconnecting(true);
    try {
      await disconnectSession(confirmSession.id);
      setSessions((prev) =>
        prev.filter((item) => item.id !== confirmSession.id)
      );
      setFeedback({
        type: 'success',
        message: `Disconnected ${confirmSession.employeeName} (${confirmSession.ipAddress}) from ${confirmSession.accessPoint}.`,
      });
      setConfirmSession(null);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to disconnect session.',
      });
    } finally {
      setIsDisconnecting(false);
    }
  }

  if (isLoading) {
    return <Loading message="Loading active network sessions..." />;
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Network Monitoring</h1>
          <p className="page-subtitle">
            Monitor active employee Wi-Fi sessions, access points, and gateway
            availability
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={loadSessions}
          >
            <RefreshCw size={15} />
            <span>Refresh Sessions</span>
          </button>
        </div>
      </div>

      <section
        className="stats-grid"
        style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
      >
        <StatCard
          label="Active Sessions"
          value={sessions.length}
          subtitle="Currently authenticated devices"
          icon={Wifi}
          variant="success"
        />
        <StatCard
          label="Network Availability"
          value={availability}
          subtitle="Core router & RADIUS uptime"
          icon={Activity}
          variant="success"
        />
        <StatCard
          label="Connected Employees"
          value={new Set(sessions.map((s) => s.employeeId)).size}
          subtitle="Unique employees online"
          icon={Server}
        />
      </section>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {feedback && (
        <div className={`alert alert-${feedback.type}`} role="status">
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <div className="search-input-wrap">
              <Search size={16} />
              <input
                type="text"
                className="form-input"
                placeholder="Search employee, IP, MAC, or AP..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search active sessions"
              />
            </div>

            <select
              className="form-select filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by connection status"
            >
              <option value="all">All Connection States</option>
              <option value="connected">Connected</option>
              <option value="idle">Idle</option>
            </select>
          </div>
        </div>

        {filteredSessions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Wifi size={22} />
            </div>
            <h3>No active sessions found</h3>
            <p>
              No connected employees match the current search or connection
              status filter.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Device &amp; MAC</th>
                  <th>IP Address</th>
                  <th>Access Point</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map((ses) => (
                  <tr key={ses.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{ses.employeeName}</div>
                      <div
                        className="mono"
                        style={{
                          fontSize: '12px',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {ses.employeeId}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{ses.deviceName}</div>
                      <div
                        className="mono"
                        style={{
                          fontSize: '12px',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {ses.macAddress}
                      </div>
                    </td>
                    <td className="mono">{ses.ipAddress}</td>
                    <td>{ses.accessPoint}</td>
                    <td className="mono">{ses.duration}</td>
                    <td>
                      <span
                        className={`badge ${
                          ses.status === 'Connected'
                            ? 'badge-success'
                            : 'badge-warning'
                        }`}
                      >
                        {ses.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => setConfirmSession(ses)}
                      >
                        <PowerOff size={14} />
                        <span>Disconnect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="table-footer">
          <span>
            Showing {filteredSessions.length} of {sessions.length} active
            sessions
          </span>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(confirmSession)}
        title="Disconnect Employee Session"
        message={
          confirmSession
            ? `Terminate active Wi-Fi session for ${confirmSession.employeeName} (${confirmSession.ipAddress}) on ${confirmSession.deviceName}?`
            : ''
        }
        confirmText="Disconnect"
        variant="danger"
        isProcessing={isDisconnecting}
        onConfirm={handleConfirmDisconnect}
        onCancel={() => setConfirmSession(null)}
      />
    </>
  );
}

export default NetworkMonitoring;
