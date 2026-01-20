import { VideoOff, Maximize2, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { useAppStore } from '../../store/appStore';
import clsx from 'clsx';

export function LiveFeed() {
  const { droneTelemetry, hangarStatus } = useAppStore();
  const [isMuted, setIsMuted] = useState(true);
  
  const isFlying = ['flying', 'takeoff', 'hovering', 'returning'].includes(droneTelemetry.status);
  const hasStream = isFlying && !hangarStatus.dronePresent;

  return (
    <div className="tactical-panel overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-tactical-border">
        <div className="flex items-center gap-2">
          <div className={clsx(
            'w-2 h-2 rounded-full',
            hasStream ? 'bg-tactical-red status-pulse' : 'bg-slate-600'
          )} />
          <span className="text-sm font-medium text-slate-200">
            {hasStream ? 'LIVE' : 'Video Stream'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="w-7 h-7 rounded flex items-center justify-center hover:bg-white/5 transition-colors"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-slate-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-slate-400" />
            )}
          </button>
          <button className="w-7 h-7 rounded flex items-center justify-center hover:bg-white/5 transition-colors">
            <Maximize2 className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Video Area */}
      <div className="aspect-video bg-tactical-bg relative">
        {hasStream ? (
          <>
            {/* Simulated video feed - would be WebRTC in production */}
            <div className="absolute inset-0 flex items-center justify-center">
              <img 
                src="https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=640&h=360&fit=crop"
                alt="Drone view"
                className="w-full h-full object-cover opacity-80"
              />
            </div>
            
            {/* HUD Overlay */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Crosshair */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-20 h-20 border border-tactical-green/30 rounded-full" />
                <div className="absolute w-px h-6 bg-tactical-green/50" />
                <div className="absolute w-6 h-px bg-tactical-green/50" />
              </div>
              
              {/* Recording indicator */}
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-tactical-red status-pulse" />
                <span className="text-xs font-mono text-white/80">REC</span>
              </div>
              
              {/* Altitude/Speed overlay */}
              <div className="absolute bottom-3 left-3 text-xs font-mono text-white/80 bg-black/40 px-2 py-1 rounded">
                ALT: {droneTelemetry.altitude.toFixed(1)}m | SPD: {droneTelemetry.speed.toFixed(1)}m/s
              </div>
              
              {/* Heading */}
              <div className="absolute bottom-3 right-3 text-xs font-mono text-white/80 bg-black/40 px-2 py-1 rounded">
                HDG: {droneTelemetry.heading.toFixed(0)}°
              </div>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600">
            <VideoOff className="w-12 h-12 mb-2" />
            <span className="text-sm">Stream non disponibile</span>
            <span className="text-xs text-slate-700 mt-1">
              {hangarStatus.dronePresent ? 'Drone in hangar' : 'In attesa di connessione...'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
