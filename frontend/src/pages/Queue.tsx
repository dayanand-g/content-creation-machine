import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import type { QueueItem } from '../types';
import { YouTubeIcon, InstagramIcon } from '../components/brandIcons';
import { Check, MessageSquare, AlertCircle, RefreshCw } from 'lucide-react';

export default function Queue() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingReplies, setEditingReplies] = useState<{ [key: string]: string }>({});
  const [actioningId, setActioningId] = useState<string | null>(null);

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const fetchQueue = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE}/queue`);
      setQueue(res.data.queue || []);
      
      const initialReplies: { [key: string]: string } = {};
      res.data.queue?.forEach((item: QueueItem) => {
        initialReplies[item.id] = item.ai_draft_reply || `Hey @${item.author}, thanks for asking! `;
      });
      setEditingReplies(initialReplies);
    } catch (err) {
      console.error("Queue fetch error:", err);
      setError("Failed to load the engagement queue.");
    } finally {
      setIsLoading(false); // Asynchronous updates in finally blocks are completely safe
    }
  }, [API_BASE]);

  // Safe side-effect execution path on mount
  useEffect(() => {
    const loadQueue = async () => {
      await fetchQueue();
    };
    loadQueue();
  }, [fetchQueue]); // Dependency array now includes the memoized fetchQueue

  // Handle local text modifications
  const handleTextChange = (id: string, val: string) => {
    setEditingReplies(prev => ({ ...prev, [id]: val }));
  };

  // Mark an item as complete/handled
  const handleMarkDone = async (id: string) => {
    setActioningId(id);
    try {
      await axios.patch(`${API_BASE}/queue/${id}`);
      // Animate item removal out of current view state
      setQueue(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error("Error updating comment state:", err);
    } finally {
      setActioningId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Reply Queue</h2>
          <p className="text-gray-500 mt-2">Actionable high-priority audience questions grouped by priority metric.</p>
        </div>
        <button 
          onClick={fetchQueue}
          className="p-3 bg-white border border-gray-100 rounded-xl shadow-sm text-gray-600 hover:text-brand-accent transition-colors"
        >
          <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
        </button>
      </header>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl flex items-center gap-2">
          <AlertCircle size={18} />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="text-gray-400 text-center py-12">Loading high-value comments...</div>
      ) : queue.length === 0 ? (
        <div className="bg-white rounded-[32px] p-12 text-center border border-gray-100 shadow-sm max-w-2xl mx-auto mt-12">
          <Check size={40} className="mx-auto text-brand-sidebar mb-4 bg-green-50 p-2 rounded-full" />
          <h3 className="text-xl font-bold text-gray-900">Inbox Zero achieved</h3>
          <p className="text-gray-500 text-sm mt-1">All high-priority audience questions have been resolved or converted to video concepts.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {queue.map((item) => (
            <div 
              key={item.id} 
              className={`bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col md:flex-row gap-6 transition-opacity duration-300 ${actioningId === item.id ? 'opacity-40' : ''}`}
            >
              
              {/* Left Segment: The Audience Context */}
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl bg-gray-50 border border-gray-100 ${item.platform === 'youtube' ? 'text-red-500' : 'text-pink-500'}`}>
                    {item.platform === 'youtube' ? <YouTubeIcon size={18} /> : <InstagramIcon size={18} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">@{item.author}</h4>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded-full">
                      {item.category}
                    </span>
                  </div>
                  <div className="ml-auto text-right md:hidden">
                    <span className="text-xs text-gray-400 block">Priority Score</span>
                    <span className="text-sm font-bold text-gray-800">{item.opportunity_score}/5</span>
                  </div>
                </div>

                <p className="text-gray-800 font-medium text-base leading-relaxed pl-1">
                  “{item.text}”
                </p>
              </div>

              {/* Middle Segment: AI Draft & Direct Formulation workspace */}
              <div className="flex-1 flex flex-col justify-between bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                <div className="mb-3 flex justify-between items-center">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                    <MessageSquare size={14} className="text-brand-sidebar" />
                    AI-Suggested Draft Response
                  </span>
                </div>
                <textarea
                  value={editingReplies[item.id] || ''}
                  onChange={(e) => handleTextChange(item.id, e.target.value)}
                  rows={3}
                  className="w-full bg-white border border-gray-100 rounded-xl p-3 text-sm font-medium text-gray-700 shadow-inner focus:outline-none focus:ring-2 focus:ring-brand-accent/20 focus:border-brand-accent transition-all resize-none"
                />
              </div>

              {/* Right Segment: Fast Workflow Action Control */}
              <div className="flex md:flex-col justify-between md:justify-center items-center gap-4 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6 min-w-[120px]">
                <div className="hidden md:block text-center">
                  <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Priority</span>
                  <span className="text-2xl font-extrabold text-gray-950 mt-0.5 block">{item.opportunity_score}<span className="text-sm font-medium text-gray-400">/5</span></span>
                </div>
                
                <div className="flex gap-2 w-full">
                  <button
                    onClick={() => handleMarkDone(item.id)}
                    disabled={actioningId === item.id}
                    className="flex-1 md:w-full bg-brand-sidebar hover:bg-brand-sidebar/90 text-white font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm text-sm"
                  >
                    <Check size={16} />
                    <span>Done</span>
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}