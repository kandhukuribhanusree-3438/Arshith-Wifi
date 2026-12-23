import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  BarChart3,
  ArrowUpDown,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { fetchDataUsage } from '../services/networkService';
import Loading from '../components/Loading';

// Format megabytes into MB or GB cleanly for enterprise reporting.
function formatDataVolume(mb) {
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)} GB`;
  }
  return `${mb.toFixed(0)} MB`;
}

// Individual employee data consumption tracking backed by RADIUS accounting records.
function DataUsage() {
  const [records, setRecords] = useState([]);
  const [charts, setCharts] = useState({ daily: [], weekly: [], monthly: [] });
  const [isMock, setIsMock] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [sortBy, setSortBy] = useState('totalDesc');
  const [activeChart, setActiveChart] = useState('daily');

  async function loadUsage(selectedDate = dateFilter) {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetchDataUsage(selectedDate);
      setRecords(response.records || []);
      setCharts(response.charts || { daily: [], weekly: [], monthly: [] });
      setIsMock(Boolean(response.isMock));
    } catch (err) {
      setError(err.message || 'Unable to load RADIUS data usage records.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadUsage('');
  }, []);

  const processedRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = records.filter((rec) => {
      const matchesSearch =
        !query ||
        rec.employeeName.toLowerCase().includes(query) ||
        rec.employeeId.toLowerCase().includes(query) ||
        (rec.department || '').toLowerCase().includes(query);

      const matchesDate =
        !dateFilter || (rec.lastConnected || '').startsWith(dateFilter);

      return matchesSearch && matchesDate;
    });

    return [...filtered].sort((a, b) => {
      const totalA = a.downloadMb + a.uploadMb;
      const totalB = b.downloadMb + b.uploadMb;

      if (sortBy === 'totalDesc') {
        return totalB - totalA;
      }
      if (sortBy === 'dailyDesc') {
        return b.dailyMb - a.dailyMb;
      }
      if (sortBy === 'sessionDesc') {
        return b.currentSessionMb - a.currentSessionMb;
      }
      return a.employeeName.localeCompare(b.employeeName);
    });
  }, [records, searchQuery, dateFilter, sortBy]);

  function handleExportCsv() {
    const headers = [
      'Employee ID',
      'Employee Name',
      'Total Consumed',
      'Download',
      'Upload',
      'Current Session',
      'Daily Usage',
      'Monthly Usage',
      'Last Connection',
    ];

    const rows = processedRecords.map((rec) => [
      rec.employeeId,
      `"${rec.employeeName}"`,
      formatDataVolume(rec.downloadMb + rec.uploadMb),
      formatDataVolume(rec.downloadMb),
      formatDataVolume(rec.uploadMb),
      formatDataVolume(rec.currentSessionMb),
      formatDataVolume(rec.dailyMb),
      formatDataVolume(rec.monthlyMb),
      rec.lastConnected,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join(
      '\n'
    );
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `arshith-wifi-usage-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  if (isLoading) {
    return <Loading message="Loading employee data usage..." />;
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Individual Data Usage</h1>
          <p className="page-subtitle">
            Per-employee bandwidth consumption from FreeRADIUS accounting
            records
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExportCsv}
            disabled={processedRecords.length === 0}
          >
            <Download size={15} />
            <span>Export Report (CSV)</span>
          </button>
        </div>
      </div>

      {isMock && (
        <div className="alert alert-info" role="status">
          <Info size={18} className="alert-icon" />
          <div>
            <strong>RADIUS Accounting Note:</strong> Production bandwidth
            metrics are sourced from router/FreeRADIUS accounting tables. Sample
            development records are shown while the backend is offline.
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {/* Daily / Weekly / Monthly Charts */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              {activeChart === 'daily'
                ? 'Daily Usage Breakdown'
                : activeChart === 'weekly'
                  ? 'Weekly Bandwidth Trend'
                  : 'Monthly Usage Overview'}
            </h2>
            <p className="card-subtitle">
              Aggregate corporate network consumption (GB)
            </p>
          </div>
          <div className="action-group">
            <button
              type="button"
              className={`btn btn-sm ${
                activeChart === 'daily' ? 'btn-primary' : 'btn-outline'
              }`}
              onClick={() => setActiveChart('daily')}
            >
              Daily
            </button>
            <button
              type="button"
              className={`btn btn-sm ${
                activeChart === 'weekly' ? 'btn-primary' : 'btn-outline'
              }`}
              onClick={() => setActiveChart('weekly')}
            >
              Weekly
            </button>
            <button
              type="button"
              className={`btn btn-sm ${
                activeChart === 'monthly' ? 'btn-primary' : 'btn-outline'
              }`}
              onClick={() => setActiveChart('monthly')}
            >
              Monthly
            </button>
          </div>
        </div>

        <div className="card-body">
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              {activeChart === 'weekly' ? (
                <LineChart
                  data={charts.weekly}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2ebe5" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} unit=" GB" />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="downloadGb"
                    name="Download (GB)"
                    stroke="#0b3d26"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="uploadGb"
                    name="Upload (GB)"
                    stroke="#1f8a4c"
                    strokeWidth={2}
                  />
                </LineChart>
              ) : activeChart === 'monthly' ? (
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
                    name="Monthly Usage (GB)"
                    fill="#0b3d26"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              ) : (
                <BarChart
                  data={charts.daily}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2ebe5" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} unit=" GB" />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="downloadGb"
                    name="Download (GB)"
                    fill="#0b3d26"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="uploadGb"
                    name="Upload (GB)"
                    fill="#1f8a4c"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Employee-wise Data Usage Table */}
      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <div className="search-input-wrap">
              <Search size={16} />
              <input
                type="text"
                className="form-input"
                placeholder="Search employee name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search employee usage"
              />
            </div>

            <input
              type="date"
              className="form-input"
              style={{ width: 'auto' }}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by last connection date"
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

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <ArrowUpDown size={15} color="var(--color-text-muted)" />
              <select
                className="form-select filter-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort usage records"
              >
                <option value="totalDesc">Highest Total Usage</option>
                <option value="dailyDesc">Highest Daily Usage</option>
                <option value="sessionDesc">Highest Current Session</option>
                <option value="nameAsc">Employee Name (A–Z)</option>
              </select>
            </div>
          </div>
        </div>

        {processedRecords.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <BarChart3 size={22} />
            </div>
            <h3>No usage records found</h3>
            <p>
              Try clearing the date filter or adjusting your employee search.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Total Consumed</th>
                  <th>Download</th>
                  <th>Upload</th>
                  <th>Current Session</th>
                  <th>Daily Usage</th>
                  <th>Monthly Usage</th>
                  <th>Last Connection</th>
                </tr>
              </thead>
              <tbody>
                {processedRecords.map((rec) => {
                  const totalMb = rec.downloadMb + rec.uploadMb;
                  return (
                    <tr key={rec.employeeId}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{rec.employeeName}</div>
                        <div
                          className="mono"
                          style={{
                            fontSize: '12px',
                            color: 'var(--color-text-muted)',
                          }}
                        >
                          {rec.employeeId}
                        </div>
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                        {formatDataVolume(totalMb)}
                      </td>
                      <td>{formatDataVolume(rec.downloadMb)}</td>
                      <td>{formatDataVolume(rec.uploadMb)}</td>
                      <td>{formatDataVolume(rec.currentSessionMb)}</td>
                      <td>{formatDataVolume(rec.dailyMb)}</td>
                      <td>{formatDataVolume(rec.monthlyMb)}</td>
                      <td className="mono">{rec.lastConnected}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="table-footer">
          <span>
            Showing {processedRecords.length} of {records.length} employees
          </span>
        </div>
      </div>
    </>
  );
}

export default DataUsage;
