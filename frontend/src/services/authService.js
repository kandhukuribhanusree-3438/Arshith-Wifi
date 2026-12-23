import api, { TOKEN_STORAGE_KEY } from './api';

const USER_STORAGE_KEY = 'arshith_wifi_user';

// Temporary development mock accounts used only when the Flask API is offline.
const MOCK_ADMIN_ACCOUNTS = [
  {
    username: 'admin@arshith.com',
    altUsername: 'admin',
    password: 'Admin@123',
    name: 'Arshith Network Admin',
    role: 'admin',
  },
];

const MOCK_EMPLOYEE_ACCOUNTS = [
  {
    employeeId: 'EMP-1001',
    username: 'rahul.sharma',
    password: 'Wifi@123',
    name: 'Rahul Sharma',
    accountStatus: 'active',
    deviceStatus: 'approved',
    deviceName: 'MacBook Pro 14',
  },
  {
    employeeId: 'EMP-1002',
    username: 'ananya.reddy',
    password: 'Wifi@123',
    name: 'Ananya Reddy',
    accountStatus: 'active',
    deviceStatus: 'pending',
    deviceName: 'ThinkPad X1 Carbon',
  },
  {
    employeeId: 'EMP-1003',
    username: 'karthik.nair',
    password: 'Wifi@123',
    name: 'Karthik Nair',
    accountStatus: 'inactive',
    deviceStatus: 'approved',
    deviceName: 'Dell Latitude 5430',
  },
  {
    employeeId: 'EMP-1004',
    username: 'meera.iyer',
    password: 'Wifi@123',
    name: 'Meera Iyer',
    accountStatus: 'active',
    deviceStatus: 'rejected',
    deviceName: 'Personal Android Phone',
  },
];

function getStorage(rememberMe) {
  return rememberMe ? localStorage : sessionStorage;
}

function clearAuthStorage() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(USER_STORAGE_KEY);
}

// Authenticate an authorized network administrator.
export async function loginAdmin({ identifier, password, rememberMe = false }) {
  try {
    const response = await api.post('/auth/admin/login', {
      identifier,
      password,
    });
    const { token, user } = response.data;
    saveAuthSession(token, user, rememberMe);
    return { user, isMock: false };
  } catch (error) {
    if (!error.isNetworkError) {
      throw error;
    }

    // Fallback for offline UI development when Flask backend is not running.
    const matched = MOCK_ADMIN_ACCOUNTS.find(
      (acc) =>
        (acc.username.toLowerCase() === identifier.trim().toLowerCase() ||
          acc.altUsername.toLowerCase() === identifier.trim().toLowerCase()) &&
        acc.password === password
    );

    if (!matched) {
      throw new Error('Invalid administrator credentials.');
    }

    const user = {
      name: matched.name,
      email: matched.username,
      role: 'admin',
    };
    saveAuthSession('dev-mock-admin-token', user, rememberMe);
    return { user, isMock: true };
  }
}

// Authenticate an employee via captive portal and check account and device status.
export async function loginEmployee({ identifier, password }) {
  try {
    const response = await api.post('/auth/employee/login', {
      identifier,
      password,
    });
    return { ...response.data, isMock: false };
  } catch (error) {
    if (!error.isNetworkError) {
      throw error;
    }

    // Fallback validation for offline UI development only.
    const normalized = identifier.trim().toLowerCase();
    const employee = MOCK_EMPLOYEE_ACCOUNTS.find(
      (emp) =>
        (emp.employeeId.toLowerCase() === normalized ||
          emp.username.toLowerCase() === normalized) &&
        emp.password === password
    );

    if (!employee) {
      throw new Error('Invalid Employee ID/username or password.');
    }

    if (employee.accountStatus !== 'active') {
      return {
        status: 'denied',
        reason: 'account_deactivated',
        message:
          'Access denied: Your employee Wi-Fi account is currently deactivated. Contact IT Administration.',
        isMock: true,
      };
    }

    if (employee.deviceStatus === 'pending') {
      return {
        status: 'pending',
        reason: 'device_pending',
        message: `Pending approval: Your device (${employee.deviceName}) is awaiting administrator verification before network access can be granted.`,
        isMock: true,
      };
    }

    if (employee.deviceStatus === 'rejected') {
      return {
        status: 'denied',
        reason: 'device_rejected',
        message: `Access denied: Your device (${employee.deviceName}) was rejected by the network administrator.`,
        isMock: true,
      };
    }

    return {
      status: 'approved',
      message: `Portal verification succeeded for ${employee.name} (${employee.employeeId}). Awaiting router/RADIUS session authorization.`,
      employee: {
        employeeId: employee.employeeId,
        name: employee.name,
        deviceName: employee.deviceName,
      },
      isMock: true,
    };
  }
}

export function saveAuthSession(token, user, rememberMe) {
  clearAuthStorage();
  const storage = getStorage(rememberMe);
  storage.setItem(TOKEN_STORAGE_KEY, token);
  storage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export async function logoutUser() {
  try {
    await api.post('/auth/logout');
  } catch {
    // Proceed with local session cleanup even if backend is unreachable.
  } finally {
    clearAuthStorage();
  }
}

export function getStoredAuthStatus() {
  const token =
    localStorage.getItem(TOKEN_STORAGE_KEY) ||
    sessionStorage.getItem(TOKEN_STORAGE_KEY);
  const rawUser =
    localStorage.getItem(USER_STORAGE_KEY) ||
    sessionStorage.getItem(USER_STORAGE_KEY);

  if (!token || !rawUser) {
    return { isAuthenticated: false, user: null };
  }

  try {
    const user = JSON.parse(rawUser);
    return { isAuthenticated: true, user };
  } catch {
    clearAuthStorage();
    return { isAuthenticated: false, user: null };
  }
}
