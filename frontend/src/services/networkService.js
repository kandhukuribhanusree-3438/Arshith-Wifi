import api from './api';

// ============================================================================
// TEMPORARY DEVELOPMENT MOCK DATA
// Used only when the Flask + MariaDB + FreeRADIUS backend is not running.
// Actual network consumption and session states must come from RADIUS/router.
// ============================================================================

const MOCK_EMPLOYEES = [
  {
    id: 1,
    employeeId: 'EMP-1001',
    name: 'Rahul Sharma',
    email: 'rahul.sharma@arshith.com',
    department: 'Engineering',
    status: 'active',
  },
  {
    id: 2,
    employeeId: 'EMP-1002',
    name: 'Ananya Reddy',
    email: 'ananya.reddy@arshith.com',
    department: 'Operations',
    status: 'active',
  },
  {
    id: 3,
    employeeId: 'EMP-1003',
    name: 'Karthik Nair',
    email: 'karthik.nair@arshith.com',
    department: 'Finance',
    status: 'inactive',
  },
  {
    id: 4,
    employeeId: 'EMP-1004',
    name: 'Meera Iyer',
    email: 'meera.iyer@arshith.com',
    department: 'Human Resources',
    status: 'active',
  },
  {
    id: 5,
    employeeId: 'EMP-1005',
    name: 'Vikram Desai',
    email: 'vikram.desai@arshith.com',
    department: 'Engineering',
    status: 'active',
  },
  {
    id: 6,
    employeeId: 'EMP-1006',
    name: 'Priya Menon',
    email: 'priya.menon@arshith.com',
    department: 'IT Security',
    status: 'active',
  },
];

const MOCK_DEVICES = [
  {
    id: 101,
    employeeName: 'Ananya Reddy',
    employeeId: 'EMP-1002',
    deviceName: 'ThinkPad X1 Carbon',
    deviceType: 'Laptop',
    macAddress: '3C:22:FB:8A:14:90',
    ipAddress: '10.24.18.42',
    requestDate: '2026-12-23 09:15',
    status: 'pending',
  },
  {
    id: 102,
    employeeName: 'Vikram Desai',
    employeeId: 'EMP-1005',
    deviceName: 'iPhone 15 Pro',
    deviceType: 'Mobile',
    macAddress: 'A4:83:E7:29:C1:08',
    ipAddress: '10.24.18.77',
    requestDate: '2026-12-23 10:04',
    status: 'pending',
  },
  {
    id: 103,
    employeeName: 'Rahul Sharma',
    employeeId: 'EMP-1001',
    deviceName: 'MacBook Pro 14',
    deviceType: 'Laptop',
    macAddress: 'F0:18:98:4B:6D:21',
    ipAddress: '10.24.16.19',
    requestDate: '2026-12-20 11:30',
    status: 'approved',
  },
  {
    id: 104,
    employeeName: 'Priya Menon',
    employeeId: 'EMP-1006',
    deviceName: 'Dell XPS 13',
    deviceType: 'Laptop',
    macAddress: '54:BF:64:71:9E:33',
    ipAddress: '10.24.16.34',
    requestDate: '2026-12-19 14:22',
    status: 'approved',
  },
  {
    id: 105,
    employeeName: 'Meera Iyer',
    employeeId: 'EMP-1004',
    deviceName: 'Personal Android Phone',
    deviceType: 'Mobile',
    macAddress: '98:CA:33:12:4F:B2',
    ipAddress: '10.24.19.105',
    requestDate: '2026-12-21 16:45',
    status: 'rejected',
  },
];

const MOCK_ACTIVE_SESSIONS = [
  {
    id: 'SES-901',
    employeeId: 'EMP-1001',
    employeeName: 'Rahul Sharma',
    deviceName: 'MacBook Pro 14',
    macAddress: 'F0:18:98:4B:6D:21',
    ipAddress: '10.24.16.19',
    duration: '04h 18m',
    status: 'Connected',
    accessPoint: 'AP-Floor2-East',
  },
  {
    id: 'SES-902',
    employeeId: 'EMP-1006',
    employeeName: 'Priya Menon',
    deviceName: 'Dell XPS 13',
    macAddress: '54:BF:64:71:9E:33',
    ipAddress: '10.24.16.34',
    duration: '03h 42m',
    status: 'Connected',
    accessPoint: 'AP-SecOps-01',
  },
  {
    id: 'SES-903',
    employeeId: 'EMP-1005',
    employeeName: 'Vikram Desai',
    deviceName: 'HP EliteBook 840',
    macAddress: '28:D2:44:61:A0:1C',
    ipAddress: '10.24.17.11',
    duration: '01h 55m',
    status: 'Connected',
    accessPoint: 'AP-Floor1-West',
  },
  {
    id: 'SES-904',
    employeeId: 'EMP-1002',
    employeeName: 'Ananya Reddy',
    deviceName: 'Surface Laptop 5',
    macAddress: 'C8:3A:35:0E:7B:44',
    ipAddress: '10.24.17.28',
    duration: '00h 47m',
    status: 'Idle',
    accessPoint: 'AP-Ops-02',
  },
];

// Usage figures in MB (converted to MB/GB in UI) representing RADIUS accounting records.
const MOCK_DATA_USAGE = [
  {
    employeeId: 'EMP-1001',
    employeeName: 'Rahul Sharma',
    department: 'Engineering',
    downloadMb: 14820,
    uploadMb: 4210,
    currentSessionMb: 845,
    dailyMb: 1420,
    monthlyMb: 19030,
    lastConnected: '2026-12-23 13:10',
  },
  {
    employeeId: 'EMP-1006',
    employeeName: 'Priya Menon',
    department: 'IT Security',
    downloadMb: 11240,
    uploadMb: 3180,
    currentSessionMb: 612,
    dailyMb: 980,
    monthlyMb: 14420,
    lastConnected: '2026-12-23 13:45',
  },
  {
    employeeId: 'EMP-1005',
    employeeName: 'Vikram Desai',
    department: 'Engineering',
    downloadMb: 9650,
    uploadMb: 2740,
    currentSessionMb: 530,
    dailyMb: 1190,
    monthlyMb: 12390,
    lastConnected: '2026-12-23 15:30',
  },
  {
    employeeId: 'EMP-1002',
    employeeName: 'Ananya Reddy',
    department: 'Operations',
    downloadMb: 5420,
    uploadMb: 1310,
    currentSessionMb: 215,
    dailyMb: 640,
    monthlyMb: 6730,
    lastConnected: '2026-12-23 16:40',
  },
  {
    employeeId: 'EMP-1004',
    employeeName: 'Meera Iyer',
    department: 'Human Resources',
    downloadMb: 3120,
    uploadMb: 780,
    currentSessionMb: 0,
    dailyMb: 390,
    monthlyMb: 3900,
    lastConnected: '2026-12-22 17:55',
  },
  {
    employeeId: 'EMP-1003',
    employeeName: 'Karthik Nair',
    department: 'Finance',
    downloadMb: 1840,
    uploadMb: 410,
    currentSessionMb: 0,
    dailyMb: 0,
    monthlyMb: 2250,
    lastConnected: '2026-12-18 18:10',
  },
];

const MOCK_LOGIN_HISTORY = [
  {
    id: 'LOG-501',
    employeeId: 'EMP-1001',
    employeeName: 'Rahul Sharma',
    date: '2026-12-23',
    loginTime: '09:02:14',
    logoutTime: 'Active',
    device: 'MacBook Pro 14 (F0:18:98:4B:6D:21)',
    ipAddress: '10.24.16.19',
    status: 'Success',
  },
  {
    id: 'LOG-502',
    employeeId: 'EMP-1006',
    employeeName: 'Priya Menon',
    date: '2026-12-23',
    loginTime: '09:38:45',
    logoutTime: 'Active',
    device: 'Dell XPS 13 (54:BF:64:71:9E:33)',
    ipAddress: '10.24.16.34',
    status: 'Success',
  },
  {
    id: 'LOG-503',
    employeeId: 'EMP-1004',
    employeeName: 'Meera Iyer',
    date: '2026-12-23',
    loginTime: '10:12:08',
    logoutTime: '-',
    device: 'Personal Android Phone (98:CA:33:12:4F:B2)',
    ipAddress: '10.24.19.105',
    status: 'Failed',
    failureReason: 'Device rejected by admin',
  },
  {
    id: 'LOG-504',
    employeeId: 'EMP-1003',
    employeeName: 'Karthik Nair',
    date: '2026-12-23',
    loginTime: '11:05:31',
    logoutTime: '-',
    device: 'Dell Latitude 5430',
    ipAddress: '10.24.18.90',
    status: 'Failed',
    failureReason: 'Account deactivated',
  },
  {
    id: 'LOG-505',
    employeeId: 'EMP-1005',
    employeeName: 'Vikram Desai',
    date: '2026-12-23',
    loginTime: '15:30:19',
    logoutTime: 'Active',
    device: 'HP EliteBook 840 (28:D2:44:61:A0:1C)',
    ipAddress: '10.24.17.11',
    status: 'Success',
  },
  {
    id: 'LOG-506',
    employeeId: 'EMP-1002',
    employeeName: 'Ananya Reddy',
    date: '2026-12-22',
    loginTime: '09:15:02',
    logoutTime: '18:04:11',
    device: 'Surface Laptop 5 (C8:3A:35:0E:7B:44)',
    ipAddress: '10.24.17.28',
    status: 'Success',
  },
];

const MOCK_USAGE_CHARTS = {
  daily: [
    { label: '08:00', downloadGb: 1.4, uploadGb: 0.4 },
    { label: '10:00', downloadGb: 3.8, uploadGb: 1.1 },
    { label: '12:00', downloadGb: 4.5, uploadGb: 1.3 },
    { label: '14:00', downloadGb: 5.2, uploadGb: 1.6 },
    { label: '16:00', downloadGb: 4.1, uploadGb: 1.2 },
    { label: '18:00', downloadGb: 2.0, uploadGb: 0.6 },
  ],
  weekly: [
    { label: 'Mon', totalGb: 18.4, downloadGb: 14.1, uploadGb: 4.3 },
    { label: 'Tue', totalGb: 22.1, downloadGb: 16.9, uploadGb: 5.2 },
    { label: 'Wed', totalGb: 19.7, downloadGb: 15.0, uploadGb: 4.7 },
    { label: 'Thu', totalGb: 24.6, downloadGb: 18.8, uploadGb: 5.8 },
    { label: 'Fri', totalGb: 21.3, downloadGb: 16.2, uploadGb: 5.1 },
    { label: 'Sat', totalGb: 6.8, downloadGb: 5.1, uploadGb: 1.7 },
    { label: 'Sun', totalGb: 4.2, downloadGb: 3.2, uploadGb: 1.0 },
  ],
  monthly: [
    { label: 'Week 1', totalGb: 112.4 },
    { label: 'Week 2', totalGb: 128.9 },
    { label: 'Week 3', totalGb: 119.5 },
    { label: 'Week 4', totalGb: 105.2 },
  ],
};

// Fetch dashboard overview metrics, charts, and recent activity.
export async function fetchDashboardOverview() {
  try {
    const response = await api.get('/network/overview');
    return { ...response.data, isMock: false };
  } catch (error) {
    if (!error.isNetworkError) {
      throw error;
    }

    return {
      isMock: true,
      summary: {
        totalEmployees: MOCK_EMPLOYEES.length,
        activeEmployees: MOCK_EMPLOYEES.filter((e) => e.status === 'active')
          .length,
        connectedEmployees: MOCK_ACTIVE_SESSIONS.length,
        pendingApprovals: MOCK_DEVICES.filter((d) => d.status === 'pending')
          .length,
        totalUsageGb: 58.7,
        downloadUsageGb: 46.1,
        uploadUsageGb: 12.6,
        networkStatus: 'Operational',
        radiusStatus: 'Online (FreeRADIUS)',
        gatewayLatencyMs: 12,
      },
      charts: MOCK_USAGE_CHARTS,
      recentLogins: MOCK_LOGIN_HISTORY.slice(0, 5),
      pendingDevices: MOCK_DEVICES.filter((d) => d.status === 'pending'),
    };
  }
}

// Employee management endpoints
export async function fetchEmployees() {
  try {
    const response = await api.get('/employees');
    return { data: response.data, isMock: false };
  } catch (error) {
    if (!error.isNetworkError) {
      throw error;
    }
    return { data: MOCK_EMPLOYEES, isMock: true };
  }
}

export async function createEmployee(payload) {
  try {
    const response = await api.post('/employees', payload);
    return { data: response.data, isMock: false };
  } catch (error) {
    if (!error.isNetworkError) {
      throw error;
    }
    return {
      data: { id: Date.now(), ...payload },
      isMock: true,
    };
  }
}

export async function updateEmployee(id, payload) {
  try {
    const response = await api.put(`/employees/${id}`, payload);
    return { data: response.data, isMock: false };
  } catch (error) {
    if (!error.isNetworkError) {
      throw error;
    }
    return { data: { id, ...payload }, isMock: true };
  }
}

export async function deleteEmployee(id) {
  try {
    await api.delete(`/employees/${id}`);
    return { isMock: false };
  } catch (error) {
    if (!error.isNetworkError) {
      throw error;
    }
    return { isMock: true };
  }
}

// Device approvals endpoints
export async function fetchDevices() {
  try {
    const response = await api.get('/devices');
    return { data: response.data, isMock: false };
  } catch (error) {
    if (!error.isNetworkError) {
      throw error;
    }
    return { data: MOCK_DEVICES, isMock: true };
  }
}

export async function updateDeviceStatus(deviceId, status) {
  try {
    const response = await api.patch(`/devices/${deviceId}/status`, { status });
    return { data: response.data, isMock: false };
  } catch (error) {
    if (!error.isNetworkError) {
      throw error;
    }
    return { data: { id: deviceId, status }, isMock: true };
  }
}

// Network monitoring endpoints
export async function fetchConnectedDevices() {
  try {
    const response = await api.get('/network/sessions');
    return {
      data: response.data.sessions || response.data,
      networkAvailability: response.data.networkAvailability || '99.98%',
      isMock: false,
    };
  } catch (error) {
    if (!error.isNetworkError) {
      throw error;
    }
    return {
      data: MOCK_ACTIVE_SESSIONS,
      networkAvailability: '99.98%',
      isMock: true,
    };
  }
}

export async function disconnectSession(sessionId) {
  try {
    await api.post(`/network/sessions/${sessionId}/disconnect`);
    return { isMock: false };
  } catch (error) {
    if (!error.isNetworkError) {
      throw error;
    }
    return { isMock: true };
  }
}

// Data usage endpoints (RADIUS accounting)
export async function fetchDataUsage(dateFilter = '') {
  try {
    const response = await api.get('/usage', {
      params: dateFilter ? { date: dateFilter } : undefined,
    });
    return { ...response.data, isMock: false };
  } catch (error) {
    if (!error.isNetworkError) {
      throw error;
    }
    return {
      records: MOCK_DATA_USAGE,
      charts: MOCK_USAGE_CHARTS,
      isMock: true,
    };
  }
}

// Login history endpoints
export async function fetchLoginHistory() {
  try {
    const response = await api.get('/network/login-history');
    return { data: response.data, isMock: false };
  } catch (error) {
    if (!error.isNetworkError) {
      throw error;
    }
    return { data: MOCK_LOGIN_HISTORY, isMock: true };
  }
}
