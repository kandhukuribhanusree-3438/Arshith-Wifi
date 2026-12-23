import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  CheckCircle,
  XCircle,
  Smartphone,
  Clock,
} from 'lucide-react';
import {
  fetchDevices,
  updateDeviceStatus,
} from '../services/networkService';
import Loading from '../components/Loading';
import StatCard from '../components/StatCard';
import ConfirmDialog from '../components/ConfirmDialog';

// Manage employee device MAC/IP approval requests.
function DeviceApprovals() {
  const [devices, setDevices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    device: null,
    nextStatus: null,
  });
  const [isProcessing, setIsProcessing] = useState(false);

  async function loadDevices() {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetchDevices();
      setDevices(response.data);
    } catch (err) {
      setError(err.message || 'Unable to load device requests.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadDevices();
  }, []);

  const counts = useMemo(() => {
    return {
      pending: devices.filter((d) => d.status === 'pending').length,
      approved: devices.filter((d) => d.status === 'approved').length,
      rejected: devices.filter((d) => d.status === 'rejected').length,
    };
  }, [devices]);

  const filteredDevices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return devices.filter((dev) => {
      const matchesSearch =
        !query ||
        dev.employeeName.toLowerCase().includes(query) ||
        dev.employeeId.toLowerCase().includes(query) ||
        dev.deviceName.toLowerCase().includes(query) ||
        dev.macAddress.toLowerCase().includes(query) ||
        dev.ipAddress.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'all' || dev.status === statusFilter;
      const matchesType =
        typeFilter === 'all' || dev.deviceType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [devices, searchQuery, statusFilter, typeFilter]);

  async function handleConfirmStatusChange() {
    const { device, nextStatus } = confirmState;
    if (!device || !nextStatus) {
      return;
    }

    setIsProcessing(true);
    try {
      await updateDeviceStatus(device.id, nextStatus);
      setDevices((prev) =>
        prev.map((item) =>
          item.id === device.id ? { ...item, status: nextStatus } : item
        )
      );
      setFeedback({
        type: 'success',
        message: `Device ${device.deviceName} (${device.macAddress}) has been ${nextStatus}.`,
      });
      setConfirmState({ isOpen: false, device: null, nextStatus: null });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Unable to update device status.',
      });
    } finally {
      setIsProcessing(false);
    }
  }

  function renderStatusBadge(status) {
    if (status === 'approved') {
      return <span className="badge badge-success">Approved</span>;
    }
    if (status === 'rejected') {
      return <span className="badge badge-danger">Rejected</span>;
    }
    return <span className="badge badge-warning">Pending</span>;
  }

  if (isLoading) {
    return <Loading message="Loading device approval requests..." />;
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Device Approvals</h1>
          <p className="page-subtitle">
            Review employee hardware MAC addresses before authorizing RADIUS
            network access
          </p>
        </div>
      </div>

      <section
        className="stats-grid"
        style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
      >
        <StatCard
          label="Pending Requests"
          value={counts.pending}
          subtitle="Awaiting administrator action"
          icon={Clock}
          variant={counts.pending > 0 ? 'warning' : 'default'}
        />
        <StatCard
          label="Approved Devices"
          value={counts.approved}
          subtitle="Authorized on corporate Wi-Fi"
          icon={CheckCircle}
          variant="success"
        />
        <StatCard
          label="Rejected Devices"
          value={counts.rejected}
          subtitle="Blocked from captive portal"
          icon={XCircle}
          variant="danger"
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
                placeholder="Search employee, device, MAC, or IP..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search device requests"
              />
            </div>

            <select
              className="form-select filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by approval status"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              className="form-select filter-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by device type"
            >
              <option value="all">All Device Types</option>
              <option value="Laptop">Laptop</option>
              <option value="Mobile">Mobile</option>
              <option value="Tablet">Tablet</option>
            </select>
          </div>
        </div>

        {filteredDevices.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Smartphone size={22} />
            </div>
            <h3>No matching devices</h3>
            <p>
              No device requests match your current search or filter criteria.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Device</th>
                  <th>Type</th>
                  <th>MAC Address</th>
                  <th>IP Address</th>
                  <th>Request Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDevices.map((dev) => (
                  <tr key={dev.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{dev.employeeName}</div>
                      <div
                        className="mono"
                        style={{
                          fontSize: '12px',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {dev.employeeId}
                      </div>
                    </td>
                    <td style={{ fontWeight: 500 }}>{dev.deviceName}</td>
                    <td>{dev.deviceType}</td>
                    <td className="mono">{dev.macAddress}</td>
                    <td className="mono">{dev.ipAddress}</td>
                    <td>{dev.requestDate}</td>
                    <td>{renderStatusBadge(dev.status)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-group">
                        {dev.status !== 'approved' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() =>
                              setConfirmState({
                                isOpen: true,
                                device: dev,
                                nextStatus: 'approved',
                              })
                            }
                          >
                            <CheckCircle size={14} />
                            <span>Approve</span>
                          </button>
                        )}
                        {dev.status !== 'rejected' && (
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() =>
                              setConfirmState({
                                isOpen: true,
                                device: dev,
                                nextStatus: 'rejected',
                              })
                            }
                          >
                            <XCircle size={14} />
                            <span>Reject</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="table-footer">
          <span>
            Showing {filteredDevices.length} of {devices.length} devices
          </span>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmState.isOpen}
        title={
          confirmState.nextStatus === 'approved'
            ? 'Approve Device Access'
            : 'Reject Device Access'
        }
        message={
          confirmState.nextStatus === 'approved'
            ? `Approve ${confirmState.device?.deviceName} (${confirmState.device?.macAddress}) for ${confirmState.device?.employeeName}?`
            : `Reject ${confirmState.device?.deviceName} (${confirmState.device?.macAddress})? The employee will be blocked from authenticating on this device.`
        }
        confirmText={
          confirmState.nextStatus === 'approved'
            ? 'Approve Device'
            : 'Reject Device'
        }
        variant={
          confirmState.nextStatus === 'approved' ? 'primary' : 'danger'
        }
        isProcessing={isProcessing}
        onConfirm={handleConfirmStatusChange}
        onCancel={() =>
          setConfirmState({ isOpen: false, device: null, nextStatus: null })
        }
      />
    </>
  );
}

export default DeviceApprovals;
