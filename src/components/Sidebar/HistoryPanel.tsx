import { useState, useEffect } from 'react';
import { History, Calendar, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { MissionService } from '../../services/database';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import type { DbMission } from '../../lib/supabase';
import clsx from 'clsx';

function formatDuration(ms: number): string {
  if (!ms) return '-';
  const seconds = Math.floor(ms / 1000);
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

const statusColors: Record<string, string> = {
  completed: 'text-green-500',
  failed: 'text-red-500',
  aborted: 'text-yellow-500',
  in_progress: 'text-blue-500',
  pending: 'text-slate-500',
};

const statusIcons: Record<string, any> = {
  completed: CheckCircle,
  failed: XCircle,
  aborted: AlertTriangle,
};

export function HistoryPanel() {
  const { missionHistory } = useAppStore();
  const [dbMissions, setDbMissions] = useState<DbMission[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function loadMissions() {
      setIsLoading(true);
      try {
        const data = await MissionService.getAll();
        setDbMissions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadMissions();
  }, [missionHistory.length]); // Refresh when local history changes

  // Merge local history (in-memory, possibly not yet saved) with DB history
  // For simplicity, we'll just display DB missions if connected, or mix them.
  // Actually, since this is a demo, let's just use the DB missions list primarily, 
  // but if it's empty, use the local one.
  
  // NOTE: In a real app, you'd sync local -> DB on completion. 
  // Here we'll display what we found in DB + what's in memory.
  
  // Let's rely on DB missions mainly for this panel to show persistence.
  const displayMissions = dbMissions.length > 0 ? dbMissions : missionHistory.map(m => ({
    id: m.id,
    zone_id: m.zoneId,
    status: m.status,
    start_time: m.startTime || Date.now(),
    end_time: m.endTime || null,
    created_at: new Date(m.startTime || Date.now()).toISOString()
  }));

  return (
    <div className="tactical-panel p-4 h-full flex flex-col">
      <h3 className="font-semibold mb-3 flex items-center gap-2 text-slate-200">
        <History className="w-4 h-4 text-tactical-amber" /> 
        Cronologia Missioni
        <span className="ml-auto text-xs font-normal text-slate-500">
          {displayMissions.length}
        </span>
      </h3>
      
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
        {isLoading && displayMissions.length === 0 ? (
          <div className="text-center py-4 text-slate-500 text-xs">Caricamento...</div>
        ) : displayMissions.length === 0 ? (
          <div className="text-center py-4 text-slate-500 text-xs">Nessuna missione registrata</div>
        ) : (
          displayMissions.map((mission, idx) => {
            const StatusIcon = statusIcons[mission.status] || History;
            const duration = (mission.end_time && mission.start_time) 
              ? mission.end_time - mission.start_time 
              : 0;

            return (
              <div 
                key={mission.id || idx} 
                className="p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-slate-600 transition-colors"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-sm text-slate-300">
                    {mission.zone_id.replace('zone-', '').toUpperCase()}
                  </span>
                  <div className={clsx("flex items-center gap-1 text-xs", statusColors[mission.status] || 'text-slate-500')}>
                    <StatusIcon className="w-3 h-3" />
                    <span className="capitalize">{mission.status.replace('_', ' ')}</span>
                  </div>
                </div>
                
                <div className="flex justify-between items-end text-xs text-slate-500 mt-2">
                  <div className="flex flex-col gap-0.5">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(mission.start_time), 'dd MMM HH:mm', { locale: it })}
                    </span>
                  </div>
                  <span className="font-mono bg-slate-900/50 px-1.5 py-0.5 rounded">
                    {duration > 0 ? formatDuration(duration) : '--:--'}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
