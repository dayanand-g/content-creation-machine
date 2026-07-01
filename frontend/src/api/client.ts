import axios from 'axios';
import type { Topic, VideoIdea } from '../types';

// Points to your Render/DigitalOcean backend in prod, localhost in dev
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' }
});

export const insightsApi = {
  getTopics: async (): Promise<Topic[]> => {
    const res = await apiClient.get('/insights/topics');
    return res.data.topics;
  },
  generateIdeas: async (topicName: string): Promise<VideoIdea[]> => {
    const res = await apiClient.post('/insights/generate-ideas', { topicName });
    return res.data.ideas;
  },
  getQueue: async (limit = 50, offset = 0): Promise<QueueItem[]> => {
  const res = await apiClient.get(`/queue?limit=${limit}&offset=${offset}`);
  return res.data.queue;
  },
  markHandled: async (id: string): Promise<boolean> => {
    const res = await apiClient.patch(`/queue/${id}`);
    return res.data.success;
  }
};

export interface QueueItem {
  id: string;
  platform: 'youtube' | 'instagram';
  author: string;
  text: string;
  category: string;
  opportunity_score: number;
  ai_draft_reply: string | null;
}