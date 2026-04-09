/**
 * API Client — Axios Instance with Request/Response Interceptors
 *
 * Features:
 * - Centralized HTTP client with credentials enabled
 * - Automatic token refresh on 401 (silent refresh)
 * - Typed API functions for all endpoints
 * - Global error handling
 *
 * All API calls use `/api` prefix (proxied to Express backend on :5001)
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import type { LoginResponse, ApiResponse } from '@/types/auth.types';

interface CustomAxiosConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// ── Type Definitions ─────────────────────────────────────
interface PatientFormData {
  _id?: string;
  firstName: string;
  lastName: string;
  cnic: string;
  age: number;
  gender: string;
  email: string;
  phone: string;
  address: string;
}

interface StaffFormData {
  _id?: string;
  firstName: string;
  lastName: string;
  role: string;
  email: string;
  phone: string;
  profileImage?: string;
}

interface TestData {
  _id?: string;
  testName: string;
  normalMin: number;
  normalMax: number;
  unit: string;
  costPrice: number;
  sellingPrice: number;
}

interface TokenData {
  _id?: string;
  patientId: string;
  tests: string[];
  totalAmount: number;
  dueDate?: string;
}

interface ReportData {
  [key: string]: string | number | boolean | undefined;
}

interface SalesData {
  user: string;
  date: string;
  amount: number;
  tests?: string[];
}

interface PhlebotomyReportData {
  tokenId: string;
  testResults: Record<string, number | string>;
  notes?: string;
}

interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

// ── Axios Instances ──────────────────────────────────────
const BASE_URL = '/api';

/**
 * Primary API client with interceptors for token refresh
 * Used for all application API calls
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // Include cookies in all requests
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Refresh client without interceptors
 * Prevents infinite loops when refreshing tokens
 */
const refreshClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

// ── Response Interceptor (Token Refresh) ──────────────────
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as CustomAxiosConfig;

    // Check if this is an auth-related request
    const url = originalRequest?.url || '';
    const isAuthRoute =
      url.includes('/auth/login') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/logout') ||
      url.includes('/auth/me');

    // If 401 and not already retrying and not an auth route
    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthRoute) {
      if (originalRequest) {
        originalRequest._retry = true;
      }

      try {
        // Attempt silent token refresh
        await refreshClient.post(`${BASE_URL}/auth/refresh`);

        // Retry the original request with new token
        return originalRequest ? apiClient(originalRequest) : Promise.reject(error);
      } catch (refreshError) {
        // Refresh failed — user must log in
        if (typeof window !== 'undefined' && window.location.pathname !== '/') {
          window.location.href = '/';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// ── Auth API Functions ───────────────────────────────────
export const login = async (username: string, password: string): Promise<LoginResponse> => {
  const response = await apiClient.post<LoginResponse>('/auth/login', {
    username,
    password,
  });
  return response.data;
};

export const verifyAuth = async (): Promise<LoginResponse> => {
  const response = await apiClient.get<LoginResponse>('/auth/me');
  return response.data;
};

export const logoutUser = async (): Promise<void> => {
  await apiClient.post('/auth/logout');
};

export const changePassword = async (newPassword: string): Promise<ApiResponse> => {
  const response = await apiClient.put<ApiResponse>('/staff/change-password', { newPassword });
  return response.data;
};

// ── Patient API Functions ────────────────────────────────
export const registerPatient = async (formData: PatientFormData): Promise<ApiResponse> => {
  const response = await apiClient.post(
    '/receptionist/PatientRegistration/register-patient',
    formData
  );
  return response.data;
};

export const getPatientDetails = async (
  page = 1,
  limit = 10
): Promise<PaginatedResponse<PatientFormData>> => {
  const response = await apiClient.get('/receptionist/PatientRegistration/view-patient-detail', {
    params: { page, limit },
  });
  return response.data;
};

export const deletePatData = async (id: string): Promise<ApiResponse> => {
  const response = await apiClient.delete(`/admin/patDel/${id}`);
  return response.data;
};

export const updatePatData = async (editedData: PatientFormData): Promise<ApiResponse> => {
  const response = await apiClient.put(`/admin/patDel/${editedData._id}`, editedData);
  return response.data;
};

export const getAllPatientNumbers = async (): Promise<number> => {
  const response = await apiClient.get('/receptionist/PatientRegistration/patient-count');
  return response.data.patientCount;
};

// ── Staff API Functions ──────────────────────────────────
export const staffRegistration = async (formData: StaffFormData): Promise<ApiResponse> => {
  const response = await apiClient.post('/admin/staff_registration', formData);
  return response.data;
};

export const getStaffDetails = async (
  page = 1,
  limit = 10
): Promise<PaginatedResponse<StaffFormData>> => {
  const response = await apiClient.get('/admin/view-staff-record', { params: { page, limit } });
  return response.data;
};

export const deleteStaffData = async (id: string): Promise<ApiResponse> => {
  const response = await apiClient.delete(`/admin/staffDel/${id}`);
  return response.data;
};

export const updateStaffData = async (staffData: StaffFormData): Promise<ApiResponse> => {
  const response = await apiClient.put(`/admin/staffDel/${staffData._id}`, staffData);
  return response.data;
};

export const getStaffByRole = async () => {
  const response = await apiClient.get('/admin/staff_report');
  return response.data;
};

export const resetStaffPassword = async (id: string) => {
  const response = await apiClient.put(`/admin/staff/reset-password/${id}`);
  return response.data;
};

// ── Test API Functions ───────────────────────────────────
export const addTest = async (test: TestData): Promise<ApiResponse> => {
  const response = await apiClient.post('/admin/Addtest', test);
  return response.data;
};

export const fetchTests = async (): Promise<TestData[]> => {
  const response = await apiClient.get('/admin/Addtest/view-test-details');
  return response.data;
};

export interface DashboardSummary {
  testCount: number;
  patientCount: number;
  tokenCount: number;
  monthlyRevenue: number;
  dailySales: { timeOfDay: string; sales: number }[];
  monthlySales: { dateOfMonth: number; sales: number }[];
}

export const getReceptionistDashboardSummary = async (): Promise<DashboardSummary> => {
  const response = await apiClient.get('/receptionist/dashboard/summary');
  return response.data;
};

// ── Token API Functions ──────────────────────────────────
export const saveToken = async (tokenData: TokenData): Promise<ApiResponse> => {
  const response = await apiClient.post('/receptionist/generate_token/save-token', tokenData);
  return response.data;
};

export const getGeneratedToken = async (page = 1, limit = 10): Promise<TokenData[]> => {
  const response = await apiClient.get('/receptionist/generate_token/view-token-detail', {
    params: { page, limit },
  });
  return response.data.generatedTokens;
};

export const updateToken = async (tokenId: string, updatedTokenData: TokenData): Promise<ApiResponse> => {
  const response = await apiClient.put(`/receptionist/generate_token/${tokenId}`, updatedTokenData);
  return response.data;
};

export const getTokenDetails = async () => {
  const response = await apiClient.get('/phlebotomy/phlebotomy');
  return response.data;
};

// ── Report API Functions ─────────────────────────────────
export const getTestReportDetails = async (): Promise<ReportData[]> => {
  const response = await apiClient.get('/receptionist/view_test_report');
  return response.data;
};

export const getAllTestReportDetails = async (): Promise<ReportData[]> => {
  const response = await apiClient.get('/receptionist/search_test_report');
  return response.data;
};

export const updateReport = async (
  reportId: string,
  updatedReportData: ReportData
): Promise<ApiResponse> => {
  const response = await apiClient.put(
    `/phlebotomy/update-report/${reportId}`,
    updatedReportData
  );
  return response.data;
};

// ── Sales / Checkout API Functions ───────────────────────
export const getSales = async (user: string, date: string): Promise<SalesData[]> => {
  const response = await apiClient.get('/receptionist/checkout', {
    params: { user, date },
  });
  return response.data;
};

export const addSalesData = async (saveSalesData: SalesData): Promise<ApiResponse> => {
  const response = await apiClient.post('/receptionist/checkout', saveSalesData);
  return response.data;
};

// ── Phlebotomy API Functions ─────────────────────────────
export const addPhlebotomyReport = async (
  reportData: PhlebotomyReportData
): Promise<ApiResponse> => {
  const response = await apiClient.post('/phlebotomy/phlebotomy/Report', reportData);
  return response.data;
};

export const savePendingPhlebotomyData = async (
  data: PhlebotomyReportData
): Promise<ApiResponse> => {
  const response = await apiClient.post('/phlebotomy/savePendingPhlebotomyData', data);
  return response.data;
};

export const getPendingPhlebotomyData = async () => {
  const response = await apiClient.get('/phlebotomy/savePendingPhlebotomyData');
  return response.data;
};

export const collectSample = async (tokenId: string) => {
  const response = await apiClient.post(`/phlebotomy/collect-sample/${tokenId}`);
  return response.data;
};

export default apiClient;
