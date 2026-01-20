import { 
  Home, 
  Thermometer, 
  Droplets, 
  BatteryCharging, 
  ChevronUp, 
  ChevronDown,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import clsx from 'clsx';

export function HangarStatus() {
  const { hangarStatus, droneTelemetry } = useAppStore();

  const getRoofStatusText = () => {
    switch (hangarStatus.roofStatus) {
      case 'open': return 'APERTO';
      case 'closed': return 'CHIUSO';
      case 'opening': return 'APERTURA...';
      case 'closing': return 'CHIUSURA...';
      case 'error': return 'ERRORE';
    }
  };

  const getRoofStatusColor = () => {
    switch (hangarStatus.roofStatus) {
      case 'open': return 'text-tactical-green';
      case 'closed': return 'text-tactical-blue';
      case 'opening':
      case 'closing': return 'text-tactical-amber';
      case 'error': return 'text-tactical-red';
    }
  };

  const getChargingStatusText = () => {
    switch (hangarStatus.chargingStatus) {
      case 'charging': return 'IN CARICA';
      case 'charged': return 'CARICO';
      case 'not_charging': return 'NON IN CARICA';
      case 'error': return 'ERRORE';
    }
  };

  const getChargingStatusBadge = () => {
    switch (hangarStatus.chargingStatus) {
      case 'charged': return 'tactical-badge-ok';
      case 'charging': return 'tactical-badge-warning';
      case 'not_charging': return 'tactical-badge-info';
      case 'error': return 'tactical-badge-alert';
    }
  };

  return (
    <div className="tactical-panel p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-tactical-blue/20 flex items-center justify-center">
          <Home className="w-4 h-4 text-tactical-blue" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-200">Stato Hangar</h3>
          <p className="text-xs text-slate-500">Base operativa</p>
        </div>
      </div>

      {/* Roof Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {hangarStatus.roofStatus === 'open' ? (
            <ChevronUp className="w-4 h-4 text-tactical-green" />
          ) : hangarStatus.roofStatus === 'closed' ? (
            <ChevronDown className="w-4 h-4 text-tactical-blue" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-tactical-amber status-pulse" />
          )}
          <span className="data-label">Tetto</span>
        </div>
        <span className={clsx('font-mono text-sm font-medium', getRoofStatusColor())}>
          {getRoofStatusText()}
        </span>
      </div>

      {/* Drone Presence */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {hangarStatus.dronePresent ? (
            <CheckCircle2 className="w-4 h-4 text-tactical-green" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-tactical-amber" />
          )}
          <span className="data-label">Drone</span>
        </div>
        <span className={clsx(
          'font-mono text-sm',
          hangarStatus.dronePresent ? 'text-tactical-green' : 'text-tactical-amber'
        )}>
          {hangarStatus.dronePresent ? 'IN BASE' : 'IN VOLO'}
        </span>
      </div>

      {/* Temperature */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Thermometer className="w-4 h-4 text-slate-400" />
          <span className="data-label">Temp. Interna</span>
        </div>
        <span className="font-mono text-sm text-slate-200">
          {hangarStatus.internalTemp}°C
        </span>
      </div>

      {/* Humidity */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Droplets className="w-4 h-4 text-slate-400" />
          <span className="data-label">Umidità</span>
        </div>
        <span className="font-mono text-sm text-slate-200">
          {hangarStatus.humidity}%
        </span>
      </div>

      {/* Charging Status */}
      <div className="border-t border-tactical-border pt-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <BatteryCharging className={clsx(
              'w-4 h-4',
              hangarStatus.chargingStatus === 'charging' && 'text-tactical-amber status-pulse',
              hangarStatus.chargingStatus === 'charged' && 'text-tactical-green',
              hangarStatus.chargingStatus === 'not_charging' && 'text-slate-400'
            )} />
            <span className="data-label">Ricarica</span>
          </div>
          <span className={getChargingStatusBadge()}>
            {getChargingStatusText()}
          </span>
        </div>
        
        {/* Battery bar */}
        <div className="h-2 bg-tactical-bg rounded-full overflow-hidden">
          <div 
            className={clsx(
              'h-full transition-all duration-500 rounded-full',
              droneTelemetry.batteryPercent > 50 && 'bg-tactical-green',
              droneTelemetry.batteryPercent <= 50 && droneTelemetry.batteryPercent > 20 && 'bg-tactical-amber',
              droneTelemetry.batteryPercent <= 20 && 'bg-tactical-red'
            )}
            style={{ width: `${droneTelemetry.batteryPercent}%` }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-xs text-slate-500 font-mono">
            {hangarStatus.chargingVoltage.toFixed(1)}V
          </span>
          <span className="text-xs text-slate-500 font-mono">
            {droneTelemetry.batteryPercent}%
          </span>
        </div>
      </div>
    </div>
  );
}
