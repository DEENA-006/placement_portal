import client from './client';
import type { Certificate, Achievement } from '../types';

export async function getMyCertificates(): Promise<Certificate[]> {
  const res = await client.get('/achievements/certificates');
  return res.data;
}

export async function uploadCertificate(data: Partial<Certificate>): Promise<Certificate> {
  const res = await client.post('/achievements/certificates', data);
  return res.data;
}

export async function deleteCertificate(id: string): Promise<void> {
  await client.delete(`/achievements/certificates/${id}`);
}

export async function getPendingCertificates(): Promise<Certificate[]> {
  const res = await client.get('/achievements/certificates/pending');
  return res.data;
}

export async function verifyCertificate(
  id: string,
  status: string = 'verified',
  rejection_reason?: string
): Promise<Certificate> {
  const res = await client.patch(`/achievements/certificates/${id}/verify`, {
    status,
    rejection_reason,
  });
  return res.data;
}

export async function batchVerifyCertificates(
  certificate_ids: string[],
  status: string = 'verified'
): Promise<{ verified: number }> {
  const res = await client.post('/achievements/certificates/batch-verify', {
    certificate_ids,
    status,
  });
  return res.data;
}

export async function getMyAchievements(): Promise<Achievement[]> {
  const res = await client.get('/achievements/');
  return res.data;
}

export async function createAchievement(data: Partial<Achievement>): Promise<Achievement> {
  const res = await client.post('/achievements/', data);
  return res.data;
}

export async function deleteAchievement(id: string): Promise<void> {
  await client.delete(`/achievements/${id}`);
}
