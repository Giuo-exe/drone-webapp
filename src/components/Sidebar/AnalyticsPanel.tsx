import { useMemo, useState, useEffect } from 'react';
import { BarChart3, TrendingUp, CheckCircle, Clock, Activity } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { MissionService } from '../../services/database';
import type { DbMission } from '../../lib/supabase';

function formatDuration(ms: number): string {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  return `${hours}h ${minutes}m`;
}

function StatCard({ label, value, icon: Icon, color }: any) {
  return (
    <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs text-slate-400">{label}</span>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div className="text-lg font-bold text-slate-100">{value}</div>
    </div>
  );
}

export function AnalyticsPanel() {
  const { missionHistory } = useAppStore();
  const [dbMissions, setDbMissions] = useState<DbMission[]>([]);

  useEffect(() => {
    MissionService.getAll().then(setDbMissions).catch(console.error);
  }, [missionHistory.length]);

  const missions = dbMissions.length > 0 ? dbMissions : missionHistory.map(m => ({
    status: m.status,
    start_time: m.startTime || 0,
    end_time: m.endTime || 0
  }));

  const stats = useMemo(() => {
    const totalMissions = missions.length;
    const completedMissions = missions.filter(m => m.status === 'completed').length;
    const failedMissions = missions.filter(m => m.status === 'failed' || m.status === 'aborted').length;
    
    const totalFlightTime = missions.reduce((acc, m) => {
      if (m.end_time && m.start_time) {
        return acc + (m.end_time - m.start_time);
      }
      return acc;
    }, 0);
    
    const avgMissionTime = totalMissions > 0 ? totalFlightTime / totalMissions : 0;
    const successRate = totalMissions > 0 ? (completedMissions / totalMissions * 100) : 0;
    
    return {
      totalMissions,
      completedMissions,
      failedMissions,
      successRate,
      totalFlightTime,
      avgMissionTime,
    };
  }, [missions]);

  return (
    <div className="tactical-panel p-4 h-full">
      <h3 className="font-semibold mb-4 flex items-center gap-2 text-slate-200">
        <BarChart3 className="w-4 h-4 text-tactical-amber" /> 
        Analytics Flotta
      </h3>
      
      <div className="grid grid-cols-2 gap-3 mb-4">
        <StatCard 
          label="Missioni Totali" 
          value={stats.totalMissions} 
          icon={Activity}
          color="text-blue-400"
        />
        <StatCard 
          label="Tasso Successo" 
          value={`${stats.successRate.toFixed(1)}%`} 
          icon={TrendingUp}
          color="text-green-400"
        />
        <StatCard 
          label="Completate" 
          value={stats.completedMissions} 
          icon={CheckCircle}
          color="text-emerald-400"
        />
        <StatCard 
          label="Tempo Totale" 
          value={formatDuration(stats.totalFlightTime)} 
          icon={Clock}
          color="text-amber-400"
        />
      </div>

      <div className="bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">
        <h4 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Distribuzione Stato</h4>
        <div className="space-y-3">
          {/* Progress bars */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300">Completate</span>
              <span className="text-slate-500">{stats.completedMissions}</span>
            </div>
            <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-green-500 rounded-full" 
                style={{ width: `${stats.totalMissions ? (stats.completedMissions / stats.totalMissions) * 100 : 0}%` }}
              />
            </div>
          </div>
          
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300">Fallite / Abortite</span>
              <span className="text-slate-500">{stats.failedMissions}</span>
            </div>
            <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-red-500 rounded-full" 
                style={{ width: `${stats.totalMissions ? (stats.failedMissions / stats.totalMissions) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <p className="text-xs text-blue-200 text-center">
          Tempo medio per missione: <span className="font-bold">{Math.round(stats.avgMissionTime / 1000)}s</span>
        </p>
      </div>
    </div>
  );
}
