/**
 * Authentication Types & Interfaces
 *
 * Central type definitions for the auth system.
 * Used across: middleware, components, hooks, API calls
 */

/**
 * Staff roles in the Laboratory Management System
 * Must match the backend StaffRole enum
 */
export type StaffRole = 'SuperAdmin' | 'Admin' | 'Receptionist' | 'Phlebotomy';

/**
 * Authenticated user object
 * Returned from /auth/login and /auth/me endpoints
 */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  empId: string;
  role: StaffRole;
  imageUrl?: string;
  imagePublicId?: string;
  fatherName?: string;
  gender?: string;
  dateOfBirth?: string;
  shift?: string;
  contactNumber?: string;
  cnic?: string;
  address?: string;
  forcePasswordChange: boolean;
  createdAt: string;
}

/**
 * Login API response
 */
export interface LoginResponse {
  message?: string;
  user: AuthUser;
  role: StaffRole;
}

/**
 * Auth context value available to components via useAuth()
 */
export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  loginContext: (user: AuthUser) => void;
  logoutContext: () => Promise<void>;
  checkContext: () => Promise<void>;
}

/**
 * Protected route configuration
 * Maps URL prefixes to allowed staff roles
 * Used by middleware.ts for server-side RBAC
 */
export const ROLE_ROUTE_MAP: Record<string, StaffRole[]> = {
  '/admin': ['SuperAdmin', 'Admin'],
  '/receptionist': ['SuperAdmin', 'Admin', 'Receptionist'],
  '/phlebotomy': ['SuperAdmin', 'Admin', 'Phlebotomy'],
} as const;

/**
 * API error response structure
 * Returned on any API error
 */
export interface ApiError {
  message: string;
  code?: string;
  statusCode?: number;
}

/**
 * Pagination parameters for list endpoints
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
  q?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Pagination metadata in responses
 */
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Generic API response envelope
 */
export interface ApiResponse<T = void> {
  message: string;
  data?: T;
  statusCode?: number;
  pagination?: PaginationMeta;
}

/**
 * JWT payload structure for access token
 * Verified in middleware but not used directly in components
 */
export interface AccessTokenPayload {
  id: string;
  empId: string;
  role: StaffRole;
  iat: number;
  exp: number;
}

/**
 * JWT payload structure for refresh token
 * Contains sessionId for per-device session management
 */
export interface RefreshTokenPayload {
  id: string;
  sessionId: string;
  iat: number;
  exp: number;
}
