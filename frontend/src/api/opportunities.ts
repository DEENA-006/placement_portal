import client from './client';
import type { Opportunity, Application, Bookmark, PaginatedResponse } from '../types';

export async function getOpportunities(params?: Record<string, string | number>): Promise<PaginatedResponse<Opportunity>> {
  const res = await client.get('/opportunities', { params });
  return res.data;
}

export async function getOpportunity(id: string): Promise<Opportunity> {
  const res = await client.get(`/opportunities/${id}`);
  return res.data;
}

export async function createOpportunity(data: Partial<Opportunity> & { skill_ids?: string[] }): Promise<Opportunity> {
  const res = await client.post('/opportunities', data);
  return res.data;
}

export async function updateOpportunity(id: string, data: Partial<Opportunity>): Promise<Opportunity> {
  const res = await client.put(`/opportunities/${id}`, data);
  return res.data;
}

export async function deleteOpportunity(id: string): Promise<void> {
  await client.delete(`/opportunities/${id}`);
}

export async function applyToOpportunity(id: string, notes?: string): Promise<Application> {
  const res = await client.post(`/opportunities/${id}/apply`, { notes });
  return res.data;
}

export async function getMyApplications(): Promise<Application[]> {
  const res = await client.get('/opportunities/applications/me');
  return res.data;
}

export async function toggleBookmark(id: string): Promise<{ bookmarked: boolean }> {
  const res = await client.post(`/opportunities/${id}/bookmark`);
  return res.data;
}

export async function getMyBookmarks(): Promise<Bookmark[]> {
  const res = await client.get('/opportunities/bookmarks/me');
  return res.data;
}

export async function getMyOpportunities(): Promise<Opportunity[]> {
  const res = await client.get('/opportunities/my');
  return res.data;
}

export async function approveOpportunity(id: string): Promise<Opportunity> {
  const res = await client.post(`/opportunities/${id}/approve`);
  return res.data;
}

export async function getRecommendedByCategory(departmentCode?: string): Promise<Record<string, Opportunity[]>> {
  const res = await client.get('/opportunities/recommended-by-category', {
    params: departmentCode ? { department_code: departmentCode } : undefined,
  });
  return res.data;
}

export async function triggerLiveSync(): Promise<any> {
  const res = await client.post('/opportunities/sync-live');
  return res.data;
}

export async function getSyncStatus(): Promise<any> {
  const res = await client.get('/opportunities/sync-status');
  return res.data;
}

export async function markOpportunityComplete(
  id: string,
  data: { completion_proof_url?: string; completion_notes?: string }
): Promise<Application> {
  const res = await client.patch(`/opportunities/${id}/complete`, data);
  return res.data;
}
