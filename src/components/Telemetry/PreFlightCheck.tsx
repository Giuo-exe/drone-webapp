import { 
  CheckCircle2, 
  XCircle, 
  Satellite, 
  Battery, 
  Cpu, 
  Compass, 
  Cog, 
  Radio,
  Shield
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import clsx from 'clsx';

interface CheckItemProps {
  label: string;
  passed: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

function CheckItem({ label, passed, icon: Icon }: CheckItemProps) {
  return (
    <div className="flex items-center gap-2">
      <Icon className={clsx('w-3 h-3', passed ? 'text-tactical-green' : 'text-tactical-red')} />
      <span className="text-xs text-slate-400">{label}</span>
      {passed ? (
        <CheckCircle2 className="w-3 h-3 text-tactical-green ml-auto" />
      ) : (
        <XCircle className="w-3 h-3 text-tactical-red ml-auto" />
      )}
    </div>
  );
}

export function PreFlightCheck() {
  const { preFlightCheck } = useAppStore();
  
  const allPassed = Object.values(preFlightCheck).every(v => v);
  const passedCount = Object.values(preFlightCheck).filter(v => v).length;
  const totalCount = Object.values(preFlightCheck).length;

  return (
    <div className="tactical-panel p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={clsx(
            'w-8 h-8 rounded-lg flex items-center justify-center',
            allPassed ? 'bg-tactical-green/20' : 'bg-tactical-red/20'
          )}>
            <Shield className={clsx('w-4 h-4', allPassed ? 'text-tactical-green' : 'text-tactical-red')} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Pre-Flight Check</h3>
            <p className="text-xs text-slate-500">{passedCount}/{totalCount} verifiche</p>
          </div>
        </div>
        <div className={clsx(
          'px-2 py-1 rounded text-xs font-mono font-medium',
          allPassed ? 'bg-tactical-green/20 text-tactical-green' : 'bg-tactical-red/20 text-tactical-red'
        )}>
          {allPassed ? 'PRONTO' : 'CHECK'}
        </div>
      </div>

      {/* Checks Grid */}
      <div className="grid grid-cols-2 gap-2">
        <CheckItem label="GPS" passed={preFlightCheck.gps} icon={Satellite} />
        <CheckItem label="Batteria" passed={preFlightCheck.battery} icon={Battery} />
        <CheckItem label="IMU" passed={preFlightCheck.imu} icon={Cpu} />
        <CheckItem label="Bussola" passed={preFlightCheck.compass} icon={Compass} />
        <CheckItem label="Motori" passed={preFlightCheck.motors} icon={Cog} />
        <CheckItem label="RC Link" passed={preFlightCheck.rc} icon={Radio} />
      </div>

      {/* Geofence status */}
      <div className="mt-3 pt-3 border-t border-tactical-border">
        <CheckItem label="Geofence attivo" passed={preFlightCheck.geofence} icon={Shield} />
      </div>
    </div>
  );
}
