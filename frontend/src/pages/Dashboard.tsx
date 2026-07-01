// src/pages/Dashboard.tsx (Update this file)
import React, { useEffect, useState } from 'react';
import { insightsApi } from '../api/client';
import type { Topic, VideoIdea } from '../types';
import { Sparkles, ArrowRight, Video, FileText } from 'lucide-react'; // Utility icons
import { YouTubeIcon, InstagramIcon } from '../components/brandIcons'; // Fixed Brand Icons

export default function Dashboard() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [generatedIdeas, setGeneratedIdeas] = useState<VideoIdea[]>([]);
  const [isLoadingTopics, setIsLoadingTopics] = useState(true);
  const [isGeneratingIdeas, setIsGeneratingIdeas] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initial fetch for topics
  useEffect(() => {
    insightsApi.getTopics()
      .then((data) => {
        setTopics(data);
        if (data.length > 0) {
          setSelectedTopic(data[0].topic_name);
        }
      })
      .catch(() => setError("Failed to load topic insights."))
      .finally(() => setIsLoadingTopics(false));
  }, []);

  // Action: Trigger AI generation for the selected topic
  const handleGenerateAngles = async () => {
    if (!selectedTopic) return;
    setIsGeneratingIdeas(true);
    setGeneratedIdeas([]); // Clear previous results
    setError(null);

    try {
      const ideas = await insightsApi.generateIdeas(selectedTopic);
      setGeneratedIdeas(ideas);
    } catch (err) {
      console.error(err);
      setError("Failed to generate video angles. Please try again.");
    } finally {
      setIsGeneratingIdeas(false);
    }
  };

  // Utility to map platform strings to custom icons
  const renderPlatformIcons = (platformString: string, size = 16) => {
    const iconClass = selectedTopic && generatedIdeas.length > 0 ? 'text-gray-400' : 'text-current'; // Muted when selected
    return (
      <div className="flex gap-1">
        {platformString.includes('youtube') && <YouTubeIcon size={size} className={iconClass} />}
        {platformString.includes('instagram') && <InstagramIcon size={size} className={iconClass} />}
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Audience Insights</h2>
        <p className="text-gray-500 mt-2">Your Audience Demands, AI-Engineered.</p>
      </header>

      {/* Top Section (High Demand Topics) - Kept brief for focus */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">High Demand Topics</h3>
        {isLoadingTopics ? (
          <div className="text-gray-400">Loading topic clusters...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {topics.map((topic) => (
              <button 
                key={topic.topic_name}
                onClick={() => setSelectedTopic(topic.topic_name)}
                className={`p-6 text-left rounded-3xl transition-all duration-300 w-full ${
                  selectedTopic === topic.topic_name 
                    ? 'bg-brand-card text-white shadow-2xl scale-[1.03] ring-4 ring-brand-accent/30' 
                    : 'bg-white text-gray-800 shadow-sm hover:shadow-lg border border-gray-100 hover:-translate-y-1'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-bold capitalize text-lg tracking-tight">{topic.topic_name}</h4>
                  {renderPlatformIcons(topic.platforms)}
                </div>
                <div className="flex justify-between items-end mt-4">
                  <div>
                    <p className={`text-xs ${selectedTopic === topic.topic_name ? 'text-gray-400' : 'text-gray-500'}`}>Mentions</p>
                    <p className="text-3xl font-extrabold tracking-tight">{topic.mention_count}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-xs ${selectedTopic === topic.topic_name ? 'text-brand-accent' : 'text-gray-500'}`}>Demand Score</p>
                    <p className="text-3xl font-extrabold tracking-tight text-brand-accent">{topic.demand_score.toFixed(1)}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Feature: Prominent "Your Next Videos" Panel */}
      <div className="bg-white rounded-[32px] p-10 shadow-sm border border-gray-100">
        <div className="flex justify-between items-start mb-10 gap-6">
          <div>
            <h3 className="text-3xl font-extrabold tracking-tight text-gray-950">Your Next Videos</h3>
            <p className="text-gray-600 mt-2 capitalize max-w-xl">
              Generated from the top {topics.find(t => t.topic_name === selectedTopic)?.mention_count || 0} high-value comments in the '{selectedTopic}' cluster.
            </p>
          </div>
          <button 
            onClick={handleGenerateAngles}
            disabled={isGeneratingIdeas || !selectedTopic}
            className={`bg-brand-accent hover:bg-brand-accent-hover text-white px-8 py-4 rounded-full font-semibold flex items-center gap-3 transition-all duration-150 shadow-lg whitespace-nowrap ${isGeneratingIdeas ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            <Sparkles size={20} className={isGeneratingIdeas ? 'animate-spin' : ''} />
            {isGeneratingIdeas ? 'Processing...' : 'Generate Angles'}
          </button>
        </div>

        {/* Output Area */}
        <div className="space-y-6">
          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl text-center font-medium">{error}</div>
          )}

          {isGeneratingIdeas && (
            <div className="flex flex-col items-center justify-center h-64 text-center border-2 border-dashed border-brand-accent/20 rounded-2xl bg-brand-bg/20 animate-pulse">
                <Sparkles size={32} className="text-brand-accent mb-3 animate-spin" />
                <p className="text-brand-accent font-semibold text-lg">AI Strategist is thinking...</p>
                <p className="text-sm text-brand-accent/80 mt-1">Analyzing comment patterns and engagement cues.</p>
            </div>
          )}

          {!isGeneratingIdeas && generatedIdeas.length === 0 && !error && (
            <div className="flex flex-col items-center justify-center h-64 text-center border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/50">
              <Video size={32} className="text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium text-lg">Click "Generate Angles" to begin.</p>
              <p className="text-sm text-gray-400 mt-1">This uses GPT-4o to transform raw comments into actionable video concepts.</p>
            </div>
          )}

          {/* AI Idea Cards - (We use an inline component for clarity) */}
          {!isGeneratingIdeas && generatedIdeas.map((idea) => {
            const FormatIcon = idea.format_type === 'Tutorial' ? Video : FileText;
            return (
              <IdeaCard key={idea.title} idea={idea} FormatIcon={FormatIcon} />
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Inline component for expandable cards
interface IdeaCardProps {
    idea: VideoIdea;
    FormatIcon: React.ElementType;
}

const IdeaCard: React.FC<IdeaCardProps> = ({ idea, FormatIcon }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="bg-gray-50/50 rounded-2xl border border-gray-100 overflow-hidden transition-all duration-300">
            <div className="p-6 flex gap-6 items-start">
                <div className="p-3 bg-white rounded-xl shadow-inner border border-gray-100 text-brand-accent">
                    <FormatIcon size={24} />
                </div>
                <div className="flex-1">
                    <div className="flex justify-between items-start gap-4">
                        <h4 className="text-xl font-bold text-gray-950 tracking-tight leading-snug">{idea.title}</h4>
                        <span className="text-xs font-semibold bg-white px-3 py-1 rounded-full text-gray-500 border border-gray-100 whitespace-nowrap">{idea.format_type}</span>
                    </div>
                    <p className="text-gray-700 mt-2 max-w-3xl">{idea.description}</p>
                </div>
                <button 
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="mt-1 text-brand-accent hover:text-brand-accent-hover flex items-center gap-1.5 font-medium whitespace-nowrap"
                >
                    {isExpanded ? 'Collapse' : 'Expand Idea'}
                    <ArrowRight size={18} className={`transition-transform duration-300 ${isExpanded ? '-rotate-90' : 'rotate-90'}`} />
                </button>
            </div>

            {/* Expandable Details Section */}
            <div className={`px-6 transition-all duration-500 ease-in-out ${isExpanded ? 'max-h-[1000px] pb-8 pt-2' : 'max-h-0'}`}>
                <div className="grid grid-cols-2 gap-8 border-t border-gray-100 pt-6">
                    <div className="space-y-5">
                        <DetailBlock title="Hook Suggestion" content={idea.hook_suggestion} isQuote />
                        <DetailBlock title="Key Audience Phrases" content={idea.key_audience_phrases.join(', ')} isTagList />
                    </div>
                    <div className="space-y-5">
                        <DetailBlock title="Alternative Titles" content={idea.alternative_titles.join('\n')} isList />
                    </div>
                </div>
            </div>
        </div>
    );
};

interface DetailBlockProps { title: string; content: string; isQuote?: boolean; isList?: boolean; isTagList?: boolean; }
const DetailBlock: React.FC<DetailBlockProps> = ({ title, content, isQuote, isList, isTagList }) => (
    <div>
        <h5 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2.5">{title}</h5>
        {isQuote && <p className="text-gray-900 font-medium text-lg leading-relaxed border-l-4 border-brand-accent/30 pl-4">“{content}”</p>}
        {isList && <pre className="text-gray-800 font-sans text-base leading-relaxed whitespace-pre-line">{content}</pre>}
        {isTagList && (
            <div className="flex flex-wrap gap-2">
                {content.split(', ').map(tag => (
                    <span key={tag} className="bg-brand-accent/10 text-brand-accent px-3 py-1 rounded-full text-sm font-medium capitalize">{tag}</span>
                ))}
            </div>
        )}
    </div>
);

