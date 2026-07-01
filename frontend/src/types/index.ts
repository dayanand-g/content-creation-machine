export interface Topic {
  topic_name: string;
  mention_count: number;
  avg_opportunity_score: number;
  demand_score: number;
  platforms: string;
}

export interface VideoIdea {
  title: string;
  description: string;
  format_type: string;
  hook_suggestion: string;
  key_audience_phrases: string[];
  alternative_titles: string[]; // Add this line
}

export interface QueueItem {
  id: string;
  platform: 'youtube' | 'instagram';
  author: string;
  text: string;
  category: string;
  opportunity_score: number;
  ai_draft_reply: string | null;
}