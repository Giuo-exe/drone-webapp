import { Zap, ZapOff } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import clsx from 'clsx';

export function PerformanceToggle() {
  const { performanceMode, setPerformanceMode } = useAppStore();

  return (
    <button
      onClick={() => setPerformanceMode(!performanceMode)}
      className={clsx(
        'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all',
        performanceMode ? 'bg-tactical-amber/20' : 'bg-slate-800'
      )}
      title={performanceMode ? 'Modalità Lite attiva (meno effetti)' : 'Modalità Full (tutti gli effetti)'}
    >
      {performanceMode ? (
        <ZapOff className="w-4 h-4 text-tactical-amber" />
      ) : (
        <Zap className="w-4 h-4 text-tactical-green" />
      )}
      <span className={clsx(
        'text-sm font-medium',
        performanceMode ? 'text-tactical-amber' : 'text-slate-400'
      )}>
        {performanceMode ? 'Lite' : 'Full'}
      </span>
    </button>
  );
}
