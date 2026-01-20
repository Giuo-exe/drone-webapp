import { 
  Send, 
  DoorOpen, 
  Warehouse, 
  Scan, 
  Car, 
  Building2, 
  Truck,
  MapPin,
  Clock,
  ArrowUp,
  Target
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import clsx from 'clsx';
import type { MissionZone } from '../../types';

const iconMap: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  'door-open': DoorOpen,
  'warehouse': Warehouse,
  'scan': Scan,
  'car': Car,
  'building-2': Building2,
  'truck': Truck,
  'target': Target
};

function ZoneCard({ zone }: { zone: MissionZone }) {
  const { dispatchMission, currentMission, droneTelemetry } = useAppStore();
  
  const isActive = currentMission?.zoneId === zone.id;
  const canDispatch = !currentMission && droneTelemetry.status === 'standby';
  
  const IconComponent = iconMap[zone.icon] || MapPin;

  const handleDispatch = () => {
    if (canDispatch) {
      dispatchMission(zone.id);
    }
  };

  return (
    <div 
      className={clsx(
        'tactical-panel p-3 transition-all duration-200',
        isActive && 'border-tactical-green glow-green',
        !isActive && 'hover:border-tactical-border/80'
      )}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div 
          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${zone.color}20` }}
        >
          <IconComponent 
            className="w-5 h-5" 
            style={{ color: zone.color }}
          />
        </div>
        
        {/* Info */}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-slate-200 truncate">
            {zone.name}
          </h4>
          <p className="text-xs text-slate-500 truncate">{zone.description}</p>
          
          <div className="flex items-center gap-3 mt-1.5">
            <div className="flex items-center gap-1">
              <ArrowUp className="w-3 h-3 text-slate-500" />
              <span className="text-xs text-slate-400 font-mono">{zone.altitude}m</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-500" />
              <span className="text-xs text-slate-400 font-mono">{zone.loiterTime}s</span>
            </div>
          </div>
        </div>

        {/* Dispatch Button */}
        <button
          onClick={handleDispatch}
          disabled={!canDispatch}
          className={clsx(
            'flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all',
            canDispatch && 'bg-tactical-green hover:bg-tactical-green/90 active:scale-95',
            !canDispatch && isActive && 'bg-tactical-green/20 cursor-not-allowed',
            !canDispatch && !isActive && 'bg-slate-700/50 cursor-not-allowed'
          )}
        >
          <Send className={clsx(
            'w-4 h-4',
            canDispatch && 'text-black',
            !canDispatch && 'text-slate-500'
          )} />
        </button>
      </div>

      {/* Active mission indicator */}
      {isActive && (
        <div className="mt-3 pt-2 border-t border-tactical-green/30">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-tactical-green status-pulse" />
            <span className="text-xs text-tactical-green font-medium">
              {currentMission?.status === 'pending' && 'Preparazione...'}
              {currentMission?.status === 'in_progress' && 'Missione in corso'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function MissionPanel() {
  const { zones, droneTelemetry } = useAppStore();
  
  const getStatusText = () => {
    switch (droneTelemetry.status) {
      case 'standby': return 'Pronto al decollo';
      case 'arming': return 'Armamento...';
      case 'takeoff': return 'Decollo in corso';
      case 'flying': return 'In volo';
      case 'hovering': return 'In attesa';
      case 'returning': return 'Rientro alla base';
      case 'landing': return 'Atterraggio';
      case 'landed': return 'Atterrato';
      case 'emergency': return 'EMERGENZA';
      default: return 'Sconosciuto';
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="tactical-panel p-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Zone Missione</h3>
            <p className="text-xs text-slate-500">Seleziona una destinazione</p>
          </div>
          <div className={clsx(
            'px-2 py-1 rounded text-xs font-mono',
            droneTelemetry.status === 'standby' && 'bg-tactical-green/20 text-tactical-green',
            droneTelemetry.status === 'flying' && 'bg-tactical-blue/20 text-tactical-blue',
            droneTelemetry.status === 'emergency' && 'bg-tactical-red/20 text-tactical-red',
            !['standby', 'flying', 'emergency'].includes(droneTelemetry.status) && 'bg-tactical-amber/20 text-tactical-amber'
          )}>
            {getStatusText()}
          </div>
        </div>
      </div>

      {/* Zone Cards */}
      <div className="space-y-2 max-h-[calc(100vh-450px)] overflow-y-auto pr-1">
        {zones.map(zone => (
          <ZoneCard key={zone.id} zone={zone} />
        ))}
      </div>
    </div>
  );
}
