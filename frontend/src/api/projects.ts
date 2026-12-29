import client from './client';
import type { Project, TeamMember, ProjectTask, ProjectMilestone, PaginatedResponse } from '../types';

export async function getProjects(params?: Record<string, string | number>): Promise<PaginatedResponse<Project>> {
  const res = await client.get('/projects', { params });
  return res.data;
}

export async function getProject(id: string): Promise<Project> {
  const res = await client.get(`/projects/${id}`);
  return res.data;
}

export async function createProject(data: Partial<Project> & { skill_ids?: string[] }): Promise<Project> {
  const res = await client.post('/projects', data);
  return res.data;
}

export async function updateProject(id: string, data: Partial<Project>): Promise<Project> {
  const res = await client.put(`/projects/${id}`, data);
  return res.data;
}

export async function deleteProject(id: string): Promise<void> {
  await client.delete(`/projects/${id}`);
}

export async function joinProject(id: string): Promise<TeamMember> {
  const res = await client.post(`/projects/${id}/join`);
  return res.data;
}

export async function updateTeamMember(projectId: string, memberId: string, status: string): Promise<TeamMember> {
  const res = await client.put(`/projects/${projectId}/members/${memberId}`, { status });
  return res.data;
}

export async function createTask(projectId: string, data: Partial<ProjectTask>): Promise<ProjectTask> {
  const res = await client.post(`/projects/${projectId}/tasks`, data);
  return res.data;
}

export async function updateTask(projectId: string, taskId: string, data: Partial<ProjectTask>): Promise<ProjectTask> {
  const res = await client.put(`/projects/${projectId}/tasks/${taskId}`, data);
  return res.data;
}

export async function createMilestone(projectId: string, data: Partial<ProjectMilestone>): Promise<ProjectMilestone> {
  const res = await client.post(`/projects/${projectId}/milestones`, data);
  return res.data;
}

export async function updateMilestone(projectId: string, milestoneId: string, data: Partial<ProjectMilestone>): Promise<ProjectMilestone> {
  const res = await client.put(`/projects/${projectId}/milestones/${milestoneId}`, data);
  return res.data;
}

export async function getMyProjects(): Promise<Project[]> {
  const res = await client.get('/projects/my');
  return res.data;
}

export async function getRecommendedProjects(): Promise<Project[]> {
  const res = await client.get('/projects/recommended');
  return res.data;
}
