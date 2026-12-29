import client from './client';
import type {
  AuthResponse, LoginRequest, RegisterRequest, User, GoogleAuthRequest,
  SendOtpRequest, VerifyOtpRequest, OtpResponse,
} from '../types';

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const res = await client.post('/auth/login', {
    email: data.email,
    password: data.password,
  });
  return res.data;
}

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  const res = await client.post('/auth/register', data);
  return res.data;
}

export async function loginWithGoogleApi(data: GoogleAuthRequest): Promise<AuthResponse> {
  const res = await client.post('/auth/google', data);
  return res.data;
}

export async function getGoogleConfig(): Promise<{ client_id: string; enabled: boolean }> {
  try {
    const res = await client.get('/auth/google/config');
    return res.data;
  } catch {
    return { client_id: '', enabled: false };
  }
}

export async function sendOtpApi(data: SendOtpRequest): Promise<{
  success: boolean;
  message: string;
  email: string;
  email_delivered?: boolean;
  dev_otp?: string | null;
}> {
  const res = await client.post('/auth/send-otp', data);
  return res.data;
}

export async function verifyOtpApi(data: VerifyOtpRequest): Promise<OtpResponse> {
  const res = await client.post('/auth/verify-otp', data);
  return res.data;
}

export async function getMe(): Promise<User> {
  const res = await client.get('/auth/me');
  return res.data;
}
