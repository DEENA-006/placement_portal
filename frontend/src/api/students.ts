import client from './client';
import type { StudentProfile, StudentDashboardStats, Skill, StudentSkill, Department } from '../types';

export async function getDepartments(): Promise<Department[]> {
  const res = await client.get('/students/departments');
  return res.data;
}

export async function getMyProfile(): Promise<StudentProfile> {
  const res = await client.get('/students/profile');
  return res.data;
}

export async function updateProfile(data: Partial<StudentProfile>): Promise<StudentProfile> {
  const res = await client.put('/students/profile', data);
  return res.data;
}

export async function getStudentDashboard(): Promise<StudentDashboardStats> {
  const res = await client.get('/students/dashboard');
  return res.data;
}

export async function getSkills(): Promise<Skill[]> {
  const res = await client.get('/skills');
  return res.data;
}

export async function addStudentSkill(skill_id: string, proficiency_level: string): Promise<StudentSkill> {
  const res = await client.post('/students/skills', { skill_id, proficiency_level });
  return res.data;
}

export async function removeStudentSkill(skillId: string): Promise<void> {
  await client.delete(`/students/skills/${skillId}`);
}

export async function getPublicProfile(userId: string): Promise<StudentProfile> {
  const res = await client.get(`/students/portfolio/${userId}`);
  return res.data;
}
