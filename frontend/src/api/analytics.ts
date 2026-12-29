import client from './client';
import type { DashboardStats } from '../types';

export async function getAdminDashboardStats(): Promise<DashboardStats> {
  const res = await client.get('/analytics/dashboard');
  return res.data;
}
