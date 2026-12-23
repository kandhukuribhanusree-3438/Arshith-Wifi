import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  History,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { fetchLoginHistory } from '../services/networkService';
import StatCard from '../components/StatCard';
import Loading from '../components/Loading';

// Audit trail of employee captive portal authentication attempts and sessions.
function LoginHistory() {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  async function loadHistory() {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetchLoginHistory();
      setLogs(response.data);
    } catch (err) {
      setError(err.message || 'Unable to load login history.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  const summary = useMemo(() => {
    const failedCount = logs.filter((l) => l.status === 'Failed').length;
    const successCount = logs.filter((l) => l.status === 'Success').length;
    return { total: logs.length, failedCount, successCount };
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return logs.filter((log) => {
      const matchesSearch =
        !query ||
        log.employeeId.toLowerCase().includes(query) ||
        log.employeeName.toLowerCase().includes(query) ||
        log.device.toLowerCase().includes(query) ||
        log.ipAddress.toLowerCase().includes(query);

      const matchesDate = !dateFilter || log.date === dateFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        log.status.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesDate && matchesStatus;
    });
  }, [logs, searchQuery, dateFilter, statusFilter]);

  if (isLoading) {
    return <Loading message="Loading authentication history..." />;
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Login History</h1>
          <p className="page-subtitle">
            Audit employee Wi-Fi authentication logs, session timestamps, and
            failed attempts
          </p>
        </div>
      </div>

      <section
        className="stats-grid"
        style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
      >
        <StatCard
          label="Total Login Events"
          value={summary.total}
          subtitle="Recorded portal attempts"
          icon={History}
        />
        <StatCard
          label="Successful Logins"
          value={summary.successCount}
          subtitle="Authorized sessions"
          icon={CheckCircle}
          variant="success"
        />
        <StatCard
          label="Failed Login Attempts"
          value={summary.failedCount}
          subtitle="Denied or rejected access"
          icon={AlertTriangle}
          variant={summary.failedCount > 0 ? 'danger' : 'default'}
        />
      </section>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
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
                placeholder="Search ID, employee, device, or IP..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search login history"
              />
            </div>

            <input
              type="date"
              className="form-input"
              style={{ width: 'auto' }}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by login date"
            />

            {dateFilter && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setDateFilter('')}
              >
                Clear Date
              </button>
            )}

            <select
              className="form-select filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by login status"
            >
              <option value="all">All Attempts</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <History size={22} />
            </div>
            <h3>No login records found</h3>
            <p>
              No authentication events match your search, date, or status
              filters.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Login Time</th>
                  <th>Logout Time</th>
                  <th>Device</th>
                  <th>IP Address</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{log.employeeName}</div>
                      <div
                        className="mono"
                        style={{
                          fontSize: '12px',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {log.employeeId}
                      </div>
                    </td>
                    <td className="mono">{log.date}</td>
                    <td className="mono">{log.loginTime}</td>
                    <td className="mono">{log.logoutTime}</td>
                    <td>
                      <div>{log.device}</div>
                      {log.failureReason && (
                        <div
                          style={{
                            fontSize: '12px',
                            color: 'var(--color-danger-text)',
                          }}
                        >
                          {log.failureReason}
                        </div>
                      )}
                    </td>
                    <td className="mono">{log.ipAddress}</td>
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
        )}

        <div className="table-footer">
          <span>
            Showing {filteredLogs.length} of {logs.length} records
          </span>
        </div>
      </div>
    </>
  );
}

export default LoginHistory;
