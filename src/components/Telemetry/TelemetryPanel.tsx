import { 
  Battery, 
  Gauge, 
  Navigation, 
  Signal, 
  Home,
  ArrowUp,
  ArrowDown,
  Compass
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import clsx from 'clsx';

export function TelemetryPanel() {
  const { droneTelemetry } = useAppStore();

  const getBatteryColor = () => {
    if (droneTelemetry.batteryPercent > 50) return 'text-tactical-green';
    if (droneTelemetry.batteryPercent > 20) return 'text-tactical-amber';
    return 'text-tactical-red';
  };

  const getSignalColor = () => {
    if (droneTelemetry.signalStrength > 70) return 'text-tactical-green';
    if (droneTelemetry.signalStrength > 40) return 'text-tactical-amber';
    return 'text-tactical-red';
  };

  const getSignalBars = () => {
    if (droneTelemetry.signalStrength > 80) return 4;
    if (droneTelemetry.signalStrength > 60) return 3;
    if (droneTelemetry.signalStrength > 30) return 2;
    if (droneTelemetry.signalStrength > 0) return 1;
    return 0;
  };

  const formatSpeed = (speed: number) => {
    return speed.toFixed(1);
  };

  return (
    <div className="tactical-panel p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-200">Telemetria Drone</h3>
        <div className={clsx(
          'flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono',
          droneTelemetry.armed ? 'bg-tactical-green/20 text-tactical-green' : 'bg-slate-700 text-slate-400'
        )}>
          {droneTelemetry.armed ? 'ARMATO' : 'DISARMATO'}
        </div>
      </div>

      {/* Battery */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Battery className={clsx('w-4 h-4', getBatteryColor())} />
            <span className="data-label">Batteria</span>
          </div>
          <span className={clsx('font-mono text-lg font-semibold', getBatteryColor())}>
            {droneTelemetry.batteryPercent}%
          </span>
        </div>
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
        <div className="text-right">
          <span className="text-xs text-slate-500 font-mono">
            {droneTelemetry.batteryVoltage.toFixed(2)}V
          </span>
        </div>
      </div>

      {/* Signal Quality */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Signal className={clsx('w-4 h-4', getSignalColor())} />
          <span className="data-label">Segnale</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-end gap-0.5 h-4">
            {[1, 2, 3, 4].map((bar) => (
              <div
                key={bar}
                className={clsx(
                  'w-1 rounded-sm transition-colors',
                  bar <= getSignalBars() ? getSignalColor().replace('text-', 'bg-') : 'bg-slate-600'
                )}
                style={{ height: `${bar * 25}%` }}
              />
            ))}
          </div>
          <span className={clsx('font-mono text-sm', getSignalColor())}>
            {droneTelemetry.signalStrength}%
          </span>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-tactical-border" />

      {/* Altitude */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ArrowUp className="w-3 h-3 text-slate-500" />
            <span className="data-label">Altitudine</span>
          </div>
          <div className="data-value">
            {droneTelemetry.altitude.toFixed(1)}
            <span className="text-sm text-slate-500 ml-1">m</span>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ArrowDown className="w-3 h-3 text-slate-500" />
            <span className="data-label">V. Verticale</span>
          </div>
          <div className={clsx(
            'data-value',
            droneTelemetry.verticalSpeed > 0 && 'text-tactical-green',
            droneTelemetry.verticalSpeed < 0 && 'text-tactical-amber'
          )}>
            {droneTelemetry.verticalSpeed > 0 ? '+' : ''}{droneTelemetry.verticalSpeed.toFixed(1)}
            <span className="text-sm text-slate-500 ml-1">m/s</span>
          </div>
        </div>
      </div>

      {/* Speed & Distance */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Gauge className="w-3 h-3 text-slate-500" />
            <span className="data-label">Velocità</span>
          </div>
          <div className="data-value">
            {formatSpeed(droneTelemetry.speed)}
            <span className="text-sm text-slate-500 ml-1">m/s</span>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Home className="w-3 h-3 text-slate-500" />
            <span className="data-label">Distanza</span>
          </div>
          <div className="data-value">
            {droneTelemetry.distanceToHome.toFixed(0)}
            <span className="text-sm text-slate-500 ml-1">m</span>
          </div>
        </div>
      </div>

      {/* Heading */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-slate-500" />
          <span className="data-label">Direzione</span>
        </div>
        <div className="flex items-center gap-2">
          <div 
            className="w-6 h-6 rounded-full border border-tactical-border flex items-center justify-center"
            style={{ transform: `rotate(${droneTelemetry.heading}deg)` }}
          >
            <Navigation className="w-3 h-3 text-tactical-green" />
          </div>
          <span className="font-mono text-sm text-slate-200">
            {droneTelemetry.heading.toFixed(0)}°
          </span>
        </div>
      </div>

      {/* GPS Info */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>GPS: {droneTelemetry.gpsFixType === 3 ? '3D Fix' : droneTelemetry.gpsFixType === 2 ? '2D' : 'No Fix'}</span>
        <span>{droneTelemetry.satellites} satelliti</span>
        <span className="font-mono">{droneTelemetry.flightMode}</span>
      </div>
    </div>
  );
}
