import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Upload, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { YouTubeIcon } from '../components/brandIcons'; // Assuming you have a YouTube icon component

export default function Ingest() {
  // YouTube States
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [isYoutubeLoading, setIsYoutubeLoading] = useState(false);
  const [youtubeStatus, setYoutubeStatus] = useState<{ success: boolean; message: string } | null>(null);

  // Instagram States
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [isInstagramLoading, setIsInstagramLoading] = useState(false);
  const [instagramStatus, setInstagramStatus] = useState<{ success: boolean; message: string } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  // Handler: YouTube API Extraction
  const handleYoutubeSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!youtubeUrl) return;

    setIsYoutubeLoading(true);
    setYoutubeStatus(null);

    try {
      const response = await axios.post(`${API_BASE}/ingest/youtube`, { videoUrl: youtubeUrl });
      setYoutubeStatus({ success: true, message: response.data.message });
      setYoutubeUrl('');
    } catch (err: unknown) {
      console.error("YouTube Ingestion Error:", err);
      setYoutubeStatus({ 
        success: false, 
        message: (err as { response?: { data?: { error?: string } } }).response?.data?.error || "Failed to process YouTube comments." 
      });
    } finally {
      setIsYoutubeLoading(false);
    }
  };

  // Handler: Instagram Directory Parsing
  const handleInstagramSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedFiles || selectedFiles.length === 0) return;

    setIsInstagramLoading(true);
    setInstagramStatus(null);

    // Using FormData to stream multiple files in a single payload
    const formData = new FormData();
    for (let i = 0; i < selectedFiles.length; i++) {
      formData.append('ig_files', selectedFiles[i]);
    }

    try {
      const response = await axios.post(`${API_BASE}/ingest/instagram`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setInstagramStatus({ success: true, message: response.data.message });
      setSelectedFiles(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: unknown) {
      console.error("Instagram Ingestion Error:", err);
      setInstagramStatus({ 
        success: false, 
        message: (err as { response?: { data?: { error?: string } } }).response?.data?.error || "Failed to process Instagram data export." 
      });
    } finally {
      setIsInstagramLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Data Ingestion</h2>
        <p className="text-gray-500 mt-2">Feed raw comments into the analytical AI engine.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Stream 1: YouTube Data API Extraction */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-6">
              <YouTubeIcon size={24} />
            </div>
            <h3 className="text-2xl font-bold text-gray-950 tracking-tight">Pull YouTube Comments</h3>
            <p className="text-gray-500 text-sm mt-2 leading-relaxed">
              Paste a video URL to scan and extract every comment line using Google's API. 
              The pipeline automatically ignores short text, pure emoji chains, and promo patterns.
            </p>

            <form onSubmit={handleYoutubeSubmit} className="mt-8 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">Video URL</label>
                <input 
                  type="url" 
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  disabled={isYoutubeLoading}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-accent/30 focus:border-brand-accent transition-all bg-gray-50/50"
                />
              </div>
              <button
                type="submit"
                disabled={isYoutubeLoading || !youtubeUrl}
                className="w-full bg-brand-accent hover:bg-brand-accent-hover text-white font-semibold py-3.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
              >
                {isYoutubeLoading ? <RefreshCw size={18} className="animate-spin" /> : 'Start API Extraction'}
              </button>
            </form>
          </div>

          {/* Status Message Footer */}
          {youtubeStatus && (
            <div className={`mt-6 p-4 rounded-xl flex items-start gap-3 border ${youtubeStatus.success ? 'bg-green-50 border-green-100 text-green-800' : 'bg-red-50 border-red-100 text-red-800'}`}>
              {youtubeStatus.success ? <CheckCircle size={18} className="mt-0.5 shrink-0" /> : <AlertCircle size={18} className="mt-0.5 shrink-0" />}
              <span className="text-sm font-medium">{youtubeStatus.message}</span>
            </div>
          )}
        </div>

        {/* Stream 2: Instagram JSON Directory Upload */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 bg-pink-50 text-pink-500 rounded-2xl flex items-center justify-center mb-6">
              <Upload size={24} />
            </div>
            <h3 className="text-2xl font-bold text-gray-950 tracking-tight">Upload Instagram Export</h3>
            <p className="text-gray-500 text-sm mt-2 leading-relaxed">
              Upload your unpacked Instagram data export directory. Select the main directory or specifically the 
              <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs mx-1 font-mono font-bold text-gray-700">comments</code> folder to batch stream JSON data trees.
            </p>

            <form onSubmit={handleInstagramSubmit} className="mt-8 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">Select Directory Folder</label>
                <div className="relative border-2 border-dashed border-gray-200 rounded-xl p-6 text-center bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer">
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={(e) => setSelectedFiles(e.target.files)}
                    webkitdirectory="true" // Tells browser to accept directory maps instead of isolated files
                    directory="true"
                    multiple
                    disabled={isInstagramLoading}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Upload size={24} className="mx-auto text-gray-300 mb-2" />
                  <span className="text-sm font-medium text-gray-600 block">
                    {selectedFiles && selectedFiles.length > 0 
                      ? `${selectedFiles.length} files targeted` 
                      : 'Click to drop data folder'}
                  </span>
                </div>
              </div>
              <button
                type="submit"
                disabled={isInstagramLoading || !selectedFiles}
                className="w-full bg-brand-accent hover:bg-brand-accent-hover text-white font-semibold py-3.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
              >
                {isInstagramLoading ? <RefreshCw size={18} className="animate-spin" /> : 'Process JSON Stream'}
              </button>
            </form>
          </div>

          {/* Status Message Footer */}
          {instagramStatus && (
            <div className={`mt-6 p-4 rounded-xl flex items-start gap-3 border ${instagramStatus.success ? 'bg-green-50 border-green-100 text-green-800' : 'bg-red-50 border-red-100 text-red-800'}`}>
              {instagramStatus.success ? <CheckCircle size={18} className="mt-0.5 shrink-0" /> : <AlertCircle size={18} className="mt-0.5 shrink-0" />}
              <span className="text-sm font-medium">{instagramStatus.message}</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}