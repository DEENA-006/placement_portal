import client from './client';

export interface PlacementChatMessage {
  role: 'user' | 'assistant' | 'model';
  content: string;
  score?: number;
  feedback?: {
    strengths?: string[];
    improvements?: string[];
    [key: string]: any;
  };
  source?: string;
  timestamp?: string;
}

export interface PlacementChatRequest {
  message: string;
  mode?: 'mentor' | 'technical' | 'hr' | 'gd' | 'aptitude';
  department?: string;
  target_company?: string;
  conversation_history?: { role: string; content: string }[];
  custom_api_key?: string;
}

export interface PlacementChatResponse {
  reply: string;
  score?: number | null;
  feedback?: Record<string, any> | null;
  mode: string;
  source: string;
}

export interface MockQuestionResponse {
  question: string;
  category: string;
  mode: string;
  department: string;
  company: string;
}

export interface PlacementAiStatusResponse {
  status: string;
  gemini_live: boolean;
  engine: string;
  supported_modes: { key: string; label: string; description: string }[];
  departments: string[];
  popular_companies: string[];
}

export async function sendPlacementChatMessage(
  payload: PlacementChatRequest
): Promise<PlacementChatResponse> {
  const res = await client.post<PlacementChatResponse>('/placements/ai-chat', payload);
  return res.data;
}

export async function getMockInterviewQuestion(
  mode: string = 'hr',
  department: string = 'CS / IT',
  company: string = 'General'
): Promise<MockQuestionResponse> {
  const res = await client.get<MockQuestionResponse>('/placements/ai-mock-question', {
    params: { mode, department, company },
  });
  return res.data;
}

export async function getPlacementAiStatus(): Promise<PlacementAiStatusResponse> {
  const res = await client.get<PlacementAiStatusResponse>('/placements/ai-status');
  return res.data;
}
