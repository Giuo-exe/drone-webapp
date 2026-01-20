import { useState, useEffect, useMemo } from 'react';
import { Play, Download, Clock, Calendar, Film, X, Trash2, Filter, RefreshCw } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { VideoService } from '../../services/database';
import { format, formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import clsx from 'clsx';
import type { VideoRecord } from '../../types';

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatFileSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1000) {
    return `${(mb / 1024).toFixed(1)} GB`;
  }
  return `${mb.toFixed(0)} MB`;
}

export function VideoGallery() {
  const { videos: storeVideos, selectedVideo, selectVideo } = useAppStore();
  const [dbVideos, setDbVideos] = useState<VideoRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [minDuration, setMinDuration] = useState<number>(0);
  
  // Use DB videos if available, otherwise fallback to store (mock) videos
  const videos = dbVideos.length > 0 ? dbVideos : storeVideos;

  // Fetch videos from Supabase
  const fetchVideos = async () => {
    setIsLoading(true);
    try {
      const data = await VideoService.getAll();
      if (data && data.length > 0) {
        // Map DbVideo to VideoRecord
        const mappedVideos: VideoRecord[] = data.map(v => ({
          id: v.id,
          missionId: v.mission_id,
          filename: v.filename,
          thumbnailUrl: v.thumbnail_url || '',
          videoUrl: v.video_url,
          duration: v.duration || 0,
          size: v.size || 0,
          resolution: v.resolution || '1080p',
          recordedAt: v.recorded_at,
          downloaded: false
        }));
        setDbVideos(mappedVideos);
      }
    } catch (error) {
      console.error('Failed to fetch videos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const handleDownload = async (video: VideoRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      // If it's a real URL (http/https), use it. If it's a path, get signed URL.
      let url = video.videoUrl;
      if (!url.startsWith('http')) {
        url = VideoService.getDownloadUrl(url);
      }
      
      const a = document.createElement('a');
      a.href = url;
      a.download = video.filename;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleDelete = async (video: VideoRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`Eliminare ${video.filename}?`)) return;
    
    try {
      await VideoService.delete(video.id);
      // Refresh list
      fetchVideos();
      if (selectedVideo?.id === video.id) {
        selectVideo(null);
      }
    } catch (error) {
      console.error('Delete failed:', error);
      // Fallback for mock data deletion (just visually remove)
      setDbVideos(prev => prev.filter(v => v.id !== video.id));
    }
  };

  const filteredVideos = useMemo(() => {
    return videos.filter(v => {
      if (minDuration > 0 && v.duration < minDuration) return false;
      return true;
    });
  }, [videos, minDuration]);

  // Only show first 6 items in sidebar view unless expanded? 
  // For this UI, let's show a grid of 6 items max, with a scrollable area if needed.
  // The original design had a "Show all" button.
  const displayVideos = filteredVideos.slice(0, 6); 

  return (
    <div className="tactical-panel p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-tactical-amber/20 flex items-center justify-center">
            <Film className="w-4 h-4 text-tactical-amber" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Archivio Video</h3>
            <p className="text-xs text-slate-500">
              {isLoading ? 'Caricamento...' : `${filteredVideos.length} registrazioni`}
            </p>
          </div>
        </div>
        <div className="flex gap-1">
          <button 
            onClick={() => fetchVideos()}
            className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
            title="Aggiorna"
          >
            <RefreshCw className={clsx("w-4 h-4", isLoading && "animate-spin")} />
          </button>
          <button 
            onClick={() => setFilterOpen(!filterOpen)}
            className={clsx(
              "p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white",
              filterOpen && "text-tactical-amber bg-slate-800"
            )}
            title="Filtri"
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filters */}
      {filterOpen && (
        <div className="mb-3 p-2 bg-slate-800/50 rounded text-xs border border-slate-700">
          <label className="flex items-center justify-between text-slate-400 mb-1">
            <span>Durata minima: {minDuration}s</span>
          </label>
          <input 
            type="range" 
            min="0" 
            max="300" 
            step="30"
            value={minDuration}
            onChange={(e) => setMinDuration(parseInt(e.target.value))}
            className="w-full accent-tactical-amber h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      )}

      {/* Thumbnails Grid */}
      <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
        {displayVideos.length === 0 && !isLoading ? (
          <div className="col-span-2 text-center py-8 text-slate-500 text-xs">
            Nessun video trovato
          </div>
        ) : (
          displayVideos.map(video => (
            <div
              key={video.id}
              className={clsx(
                'relative aspect-video rounded-lg overflow-hidden group',
                'border border-tactical-border hover:border-tactical-amber/50 transition-all cursor-pointer'
              )}
              onClick={() => selectVideo(video)}
            >
              <img 
                src={video.thumbnailUrl || 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=640&h=360&fit=crop'}
                alt={video.filename}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Play className="w-8 h-8 text-white/90 drop-shadow-lg" />
              </div>
              
              {/* Overlay Info */}
              <div className="absolute bottom-0 inset-x-0 p-1 bg-gradient-to-t from-black/90 to-transparent flex justify-between items-end">
                <span className="text-[10px] font-mono text-white px-1 bg-black/50 rounded">
                  {formatDuration(video.duration)}
                </span>
                <span className="text-[10px] text-slate-300">
                  {format(video.recordedAt, 'dd/MM', { locale: it })}
                </span>
              </div>

              {/* Actions */}
              <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => handleDownload(video, e)}
                  className="p-1 bg-black/60 hover:bg-blue-600 rounded text-white transition-colors"
                  title="Scarica"
                >
                  <Download className="w-3 h-3" />
                </button>
                <button 
                  onClick={(e) => handleDelete(video, e)}
                  className="p-1 bg-black/60 hover:bg-red-600 rounded text-white transition-colors"
                  title="Elimina"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {filteredVideos.length > 6 && (
        <div className="mt-2 text-center text-[10px] text-slate-500">
          Scorri per vedere altri {filteredVideos.length - 6} video
        </div>
      )}

      {/* Video Player Modal */}
      {selectedVideo && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="tactical-panel max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl shadow-black">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-tactical-border bg-slate-900/50">
              <div>
                <h3 className="font-semibold text-slate-200 text-lg">{selectedVideo.filename}</h3>
                <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {format(selectedVideo.recordedAt, 'dd MMMM yyyy HH:mm', { locale: it })}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(selectedVideo.recordedAt, { addSuffix: true, locale: it })}
                  </span>
                  <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700">
                    {selectedVideo.resolution}
                  </span>
                  <span>{formatFileSize(selectedVideo.size)}</span>
                </div>
              </div>
              <button 
                onClick={() => selectVideo(null)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-red-500/20 hover:text-red-400 flex items-center justify-center transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Video Player */}
            <div className="flex-1 bg-black relative flex items-center justify-center group">
              {selectedVideo.videoUrl && selectedVideo.videoUrl !== '#' ? (
                <video 
                  src={selectedVideo.videoUrl} 
                  controls 
                  autoPlay
                  className="max-h-[60vh] w-full"
                />
              ) : (
                <div className="text-center p-12">
                  <Film className="w-20 h-20 text-slate-700 mx-auto mb-6" />
                  <p className="text-slate-300 text-lg font-medium">Anteprima non disponibile</p>
                  <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
                    Il file video non è accessibile o è un placeholder. 
                    {selectedVideo.id.startsWith('video-') && " (Video Mock Demo)"}
                  </p>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-tactical-border bg-slate-900/50 flex justify-end gap-3">
              <button
                onClick={(e) => handleDelete(selectedVideo, e)}
                className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-md text-sm font-medium flex items-center gap-2 transition-colors border border-red-500/20"
              >
                <Trash2 className="w-4 h-4" />
                Elimina Video
              </button>
              <button
                onClick={(e) => handleDownload(selectedVideo, e)}
                className="px-4 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-md text-sm font-medium flex items-center gap-2 transition-colors border border-blue-500/20"
              >
                <Download className="w-4 h-4" />
                Scarica MP4
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
