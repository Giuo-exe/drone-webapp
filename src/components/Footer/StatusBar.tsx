import { useAppStore } from '../../store/appStore';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import { 
  Info, 
  AlertTriangle, 
  XCircle, 
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import clsx from 'clsx';

const messageIcons = {
  info: Info,
  warning: AlertTriangle,
  error: XCircle,
  success: CheckCircle2
};

const messageColors = {
  info: 'text-tactical-blue',
  warning: 'text-tactical-amber',
  error: 'text-tactical-red',
  success: 'text-tactical-green'
};

export function StatusBar() {
  const { systemMessages, droneTelemetry } = useAppStore();
  
  // Get last message
  const lastMessage = systemMessages[systemMessages.length - 1];
  const Icon = lastMessage ? messageIcons[lastMessage.type] : Info;

  const getStatusText = () => {
    switch (droneTelemetry.status) {
      case 'standby': return 'Sistema in standby';
      case 'arming': return 'Armamento in corso...';
      case 'armed': return 'Sistema armato';
      case 'takeoff': return 'Decollo in corso';
      case 'flying': return 'In volo';
      case 'hovering': return 'Hovering';
      case 'returning': return 'Ritorno alla base';
      case 'landing': return 'Atterraggio';
      case 'landed': return 'Atterrato';
      case 'emergency': return 'EMERGENZA';
      default: return 'Stato sconosciuto';
    }
  };

  return (
    <div className="flex items-center gap-3 flex-1 min-w-0">
      {/* Status indicator */}
      <div className={clsx(
        'flex items-center gap-2 px-3 py-1.5 rounded-lg',
        droneTelemetry.status === 'standby' && 'bg-slate-800',
        droneTelemetry.status === 'flying' && 'bg-tactical-green/20',
        droneTelemetry.status === 'emergency' && 'bg-tactical-red/20 status-pulse',
        !['standby', 'flying', 'emergency'].includes(droneTelemetry.status) && 'bg-tactical-amber/20'
      )}>
        <div className={clsx(
          'w-2 h-2 rounded-full',
          droneTelemetry.status === 'standby' && 'bg-slate-500',
          droneTelemetry.status === 'flying' && 'bg-tactical-green status-pulse',
          droneTelemetry.status === 'emergency' && 'bg-tactical-red',
          !['standby', 'flying', 'emergency'].includes(droneTelemetry.status) && 'bg-tactical-amber status-pulse'
        )} />
        <span className={clsx(
          'text-sm font-medium',
          droneTelemetry.status === 'standby' && 'text-slate-400',
          droneTelemetry.status === 'flying' && 'text-tactical-green',
          droneTelemetry.status === 'emergency' && 'text-tactical-red',
          !['standby', 'flying', 'emergency'].includes(droneTelemetry.status) && 'text-tactical-amber'
        )}>
          {getStatusText()}
        </span>
      </div>

      {/* Separator */}
      <ChevronRight className="w-4 h-4 text-slate-600" />

      {/* Last message */}
      {lastMessage && (
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Icon className={clsx('w-4 h-4 flex-shrink-0', messageColors[lastMessage.type])} />
          <span className="text-sm text-slate-300 truncate">
            {lastMessage.message}
          </span>
          <span className="text-xs text-slate-600 flex-shrink-0 font-mono">
            {format(lastMessage.timestamp, 'HH:mm:ss', { locale: it })}
          </span>
        </div>
      )}
    </div>
  );
}
