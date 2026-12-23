import { useState, useEffect, useMemo } from 'react';
import {
  UserPlus,
  Search,
  Edit2,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import {
  fetchEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from '../services/networkService';
import Loading from '../components/Loading';
import ConfirmDialog from '../components/ConfirmDialog';

const DEPARTMENTS = [
  'Engineering',
  'Operations',
  'IT Security',
  'Finance',
  'Human Resources',
  'Sales',
];

const INITIAL_FORM = {
  employeeId: '',
  name: '',
  email: '',
  department: 'Engineering',
  status: 'active',
  password: '',
};

// Employee account management with search, filters, modal form, and confirmations.
function EmployeeManagement() {
  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    type: null,
    employee: null,
  });

  async function loadEmployees() {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetchEmployees();
      setEmployees(response.data);
    } catch (err) {
      setError(err.message || 'Unable to load employees.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  const filteredEmployees = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchesSearch =
        !query ||
        emp.employeeId.toLowerCase().includes(query) ||
        emp.name.toLowerCase().includes(query) ||
        emp.email.toLowerCase().includes(query);

      const matchesDept =
        departmentFilter === 'all' || emp.department === departmentFilter;
      const matchesStatus =
        statusFilter === 'all' || emp.status === statusFilter;

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, searchQuery, departmentFilter, statusFilter]);

  function openAddModal() {
    setEditingEmployee(null);
    setFormData(INITIAL_FORM);
    setFormErrors({});
    setIsModalOpen(true);
  }

  function openEditModal(employee) {
    setEditingEmployee(employee);
    setFormData({
      employeeId: employee.employeeId,
      name: employee.name,
      email: employee.email,
      department: employee.department,
      status: employee.status,
      password: '',
    });
    setFormErrors({});
    setIsModalOpen(true);
  }

  function validateEmployeeForm() {
    const errors = {};
    if (!formData.employeeId.trim()) {
      errors.employeeId = 'Employee ID is required.';
    }
    if (!formData.name.trim()) {
      errors.name = 'Full name is required.';
    }
    if (!formData.email.trim()) {
      errors.email = 'Corporate email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!editingEmployee && formData.password.length < 6) {
      errors.password = 'Initial Wi-Fi password must be at least 6 characters.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    if (!validateEmployeeForm()) {
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        employeeId: formData.employeeId.trim().toUpperCase(),
        name: formData.name.trim(),
        email: formData.email.trim(),
        department: formData.department,
        status: formData.status,
      };

      if (formData.password) {
        payload.password = formData.password;
      }

      if (editingEmployee) {
        await updateEmployee(editingEmployee.id, payload);
        setEmployees((prev) =>
          prev.map((item) =>
            item.id === editingEmployee.id ? { ...item, ...payload } : item
          )
        );
        setFeedback({
          type: 'success',
          message: `Updated employee record for ${payload.name}.`,
        });
      } else {
        const result = await createEmployee(payload);
        setEmployees((prev) => [
          { id: result.data.id || Date.now(), ...payload },
          ...prev,
        ]);
        setFeedback({
          type: 'success',
          message: `Created Wi-Fi account for ${payload.name} (${payload.employeeId}).`,
        });
      }

      setIsModalOpen(false);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to save employee record.',
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmAction() {
    const { type, employee } = confirmState;
    if (!employee) {
      return;
    }

    setIsSaving(true);
    try {
      if (type === 'delete') {
        await deleteEmployee(employee.id);
        setEmployees((prev) => prev.filter((item) => item.id !== employee.id));
        setFeedback({
          type: 'success',
          message: `Deleted employee ${employee.name} (${employee.employeeId}).`,
        });
      } else if (type === 'toggleStatus') {
        const nextStatus =
          employee.status === 'active' ? 'inactive' : 'active';
        await updateEmployee(employee.id, { ...employee, status: nextStatus });
        setEmployees((prev) =>
          prev.map((item) =>
            item.id === employee.id ? { ...item, status: nextStatus } : item
          )
        );
        setFeedback({
          type: 'success',
          message: `${employee.name}'s account is now ${nextStatus}.`,
        });
      }
      setConfirmState({ isOpen: false, type: null, employee: null });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Action could not be completed.',
      });
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <Loading message="Loading employee directory..." />;
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Employee Management</h1>
          <p className="page-subtitle">
            Provision corporate Wi-Fi credentials and manage employee account
            access
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={openAddModal}
          >
            <UserPlus size={16} />
            <span>Add Employee</span>
          </button>
        </div>
      </div>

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
                placeholder="Search by ID, name, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search employees"
              />
            </div>

            <select
              className="form-select filter-select"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              aria-label="Filter by department"
            >
              <option value="all">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              className="form-select filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Deactivated</option>
            </select>
          </div>
        </div>

        {filteredEmployees.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Users size={22} />
            </div>
            <h3>No employees found</h3>
            <p>
              Try adjusting your search query or department/status filters, or
              add a new employee.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>
                      {emp.employeeId}
                    </td>
                    <td style={{ fontWeight: 500 }}>{emp.name}</td>
                    <td>{emp.email}</td>
                    <td>{emp.department}</td>
                    <td>
                      <span
                        className={`badge ${
                          emp.status === 'active'
                            ? 'badge-success'
                            : 'badge-danger'
                        }`}
                      >
                        {emp.status === 'active' ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-group">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditModal(emp)}
                          title="Edit employee"
                        >
                          <Edit2 size={14} />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() =>
                            setConfirmState({
                              isOpen: true,
                              type: 'toggleStatus',
                              employee: emp,
                            })
                          }
                          title={
                            emp.status === 'active'
                              ? 'Deactivate account'
                              : 'Activate account'
                          }
                        >
                          {emp.status === 'active' ? (
                            <>
                              <UserX size={14} />
                              <span>Deactivate</span>
                            </>
                          ) : (
                            <>
                              <UserCheck size={14} />
                              <span>Activate</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() =>
                            setConfirmState({
                              isOpen: true,
                              type: 'delete',
                              employee: emp,
                            })
                          }
                          title="Delete employee"
                        >
                          <Trash2 size={14} />
                        </button>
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
            Showing {filteredEmployees.length} of {employees.length} employees
          </span>
        </div>
      </div>

      {/* Reusable Add / Edit Employee Modal */}
      {isModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="employee-modal-title"
        >
          <div className="modal-dialog modal-dialog-lg">
            <div className="modal-header">
              <h2 id="employee-modal-title" className="modal-title">
                {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
              </h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} noValidate>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="emp-id" className="form-label">
                      Employee ID
                    </label>
                    <input
                      id="emp-id"
                      type="text"
                      className={`form-input ${
                        formErrors.employeeId ? 'is-invalid' : ''
                      }`}
                      placeholder="EMP-1007"
                      value={formData.employeeId}
                      onChange={(e) =>
                        setFormData({ ...formData, employeeId: e.target.value })
                      }
                    />
                    {formErrors.employeeId && (
                      <span className="form-error">{formErrors.employeeId}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="emp-name" className="form-label">
                      Full Name
                    </label>
                    <input
                      id="emp-name"
                      type="text"
                      className={`form-input ${
                        formErrors.name ? 'is-invalid' : ''
                      }`}
                      placeholder="Full name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                    {formErrors.name && (
                      <span className="form-error">{formErrors.name}</span>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="emp-email" className="form-label">
                    Corporate Email
                  </label>
                  <input
                    id="emp-email"
                    type="email"
                    className={`form-input ${
                      formErrors.email ? 'is-invalid' : ''
                    }`}
                    placeholder="name@arshith.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                  />
                  {formErrors.email && (
                    <span className="form-error">{formErrors.email}</span>
                  )}
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="emp-dept" className="form-label">
                      Department
                    </label>
                    <select
                      id="emp-dept"
                      className="form-select"
                      value={formData.department}
                      onChange={(e) =>
                        setFormData({ ...formData, department: e.target.value })
                      }
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="emp-status" className="form-label">
                      Account Status
                    </label>
                    <select
                      id="emp-status"
                      className="form-select"
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value })
                      }
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Deactivated</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="emp-password" className="form-label">
                    {editingEmployee
                      ? 'Reset Wi-Fi Password (optional)'
                      : 'Initial Wi-Fi Password'}
                  </label>
                  <input
                    id="emp-password"
                    type="password"
                    className={`form-input ${
                      formErrors.password ? 'is-invalid' : ''
                    }`}
                    placeholder={
                      editingEmployee
                        ? 'Leave blank to keep existing password'
                        : 'Minimum 6 characters'
                    }
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                  />
                  {formErrors.password && (
                    <span className="form-error">{formErrors.password}</span>
                  )}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSaving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSaving}
                >
                  {isSaving
                    ? 'Saving...'
                    : editingEmployee
                      ? 'Save Changes'
                      : 'Create Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmState.isOpen}
        title={
          confirmState.type === 'delete'
            ? 'Delete Employee Account'
            : confirmState.employee?.status === 'active'
              ? 'Deactivate Employee Account'
              : 'Activate Employee Account'
        }
        message={
          confirmState.type === 'delete'
            ? `Are you sure you want to permanently delete ${confirmState.employee?.name} (${confirmState.employee?.employeeId})? This will revoke all Wi-Fi credentials.`
            : `Are you sure you want to ${
                confirmState.employee?.status === 'active'
                  ? 'deactivate'
                  : 'activate'
              } ${confirmState.employee?.name}'s Wi-Fi access?`
        }
        confirmText={
          confirmState.type === 'delete'
            ? 'Delete Employee'
            : confirmState.employee?.status === 'active'
              ? 'Deactivate'
              : 'Activate'
        }
        variant={
          confirmState.type === 'delete' ||
          confirmState.employee?.status === 'active'
            ? 'danger'
            : 'primary'
        }
        isProcessing={isSaving}
        onConfirm={handleConfirmAction}
        onCancel={() =>
          setConfirmState({ isOpen: false, type: null, employee: null })
        }
      />
    </>
  );
}

export default EmployeeManagement;
