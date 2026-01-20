import { Home, AlertOctagon, XCircle } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import clsx from 'clsx';

export function EmergencyControls() {
  const { returnToHome, emergencyLand, abortMission, currentMission, droneTelemetry } = useAppStore();
  
  const isFlying = ['flying', 'takeoff', 'hovering', 'returning'].includes(droneTelemetry.status);
  const canAbort = currentMission && currentMission.status === 'in_progress';

  return (
    <div className="flex items-center gap-2">
      {/* Abort Mission */}
      {canAbort && (
        <button
          onClick={abortMission}
          className={clsx(
            'flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all',
            'bg-tactical-amber hover:bg-tactical-amber/90 text-black active:scale-95'
          )}
        >
          <XCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Annulla</span>
        </button>
      )}

      {/* Return to Home */}
      <button
        onClick={returnToHome}
        disabled={!isFlying}
        className={clsx(
          'flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all',
          isFlying && 'bg-tactical-blue hover:bg-tactical-blue/90 text-white active:scale-95',
          !isFlying && 'bg-slate-700 text-slate-500 cursor-not-allowed'
        )}
      >
        <Home className="w-4 h-4" />
        <span className="hidden sm:inline">RTH</span>
      </button>

      {/* Emergency Stop */}
      <button
        onClick={emergencyLand}
        disabled={!isFlying}
        className={clsx(
          'flex items-center gap-2 px-6 py-2 rounded-lg font-bold transition-all',
          isFlying && 'bg-tactical-red hover:bg-tactical-red/90 text-white active:scale-95 emergency-button',
          !isFlying && 'bg-slate-700 text-slate-500 cursor-not-allowed'
        )}
      >
        <AlertOctagon className="w-5 h-5" />
        <span>STOP</span>
      </button>
    </div>
  );
}
