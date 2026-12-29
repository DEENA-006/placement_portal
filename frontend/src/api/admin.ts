import client from './client';
import type { User, Department, AuditLog, PaginatedResponse } from '../types';

export async function getUsers(params?: Record<string, string | number>): Promise<PaginatedResponse<User>> {
  const res = await client.get('/admin/users', { params });
  return res.data;
}

export async function getUserDetails(userId: string): Promise<any> {
  const res = await client.get(`/admin/users/${userId}`);
  return res.data;
}

export async function updateUserStatus(userId: string, status: string): Promise<User> {
  const res = await client.put(`/admin/users/${userId}/status`, { account_status: status });
  return res.data;
}

export async function getDepartments(): Promise<Department[]> {
  const res = await client.get('/admin/departments');
  return res.data;
}

export async function createDepartment(data: Partial<Department>): Promise<Department> {
  const res = await client.post('/admin/departments', data);
  return res.data;
}

export async function deleteDepartment(id: string): Promise<void> {
  await client.delete(`/admin/departments/${id}`);
}

export async function getAuditLogs(params?: Record<string, string | number>): Promise<PaginatedResponse<AuditLog>> {
  const res = await client.get('/admin/audit-logs', { params });
  return res.data;
}
