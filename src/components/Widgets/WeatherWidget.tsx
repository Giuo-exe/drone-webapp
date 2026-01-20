import { Cloud, Wind, Droplets, CloudRain, CloudFog, CloudLightning, Sun } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import clsx from 'clsx';

const conditionIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  clear: Sun,
  cloudy: Cloud,
  rain: CloudRain,
  storm: CloudLightning,
  fog: CloudFog
};

const conditionLabels: Record<string, string> = {
  clear: 'Sereno',
  cloudy: 'Nuvoloso',
  rain: 'Pioggia',
  storm: 'Temporale',
  fog: 'Nebbia'
};

export function WeatherWidget() {
  const { weather } = useAppStore();
  
  const ConditionIcon = conditionIcons[weather.conditions] || Cloud;
  
  const isGoodWeather = weather.conditions === 'clear' && weather.windSpeed < 20 && weather.precipitation === 0;
  const isBadWeather = weather.conditions === 'storm' || weather.windSpeed > 30 || weather.precipitation > 5;

  return (
    <div className="tactical-panel p-3">
      <div className="flex items-center gap-3">
        {/* Weather icon */}
        <div className={clsx(
          'w-12 h-12 rounded-lg flex items-center justify-center',
          isGoodWeather && 'bg-tactical-green/20',
          isBadWeather && 'bg-tactical-red/20',
          !isGoodWeather && !isBadWeather && 'bg-tactical-amber/20'
        )}>
          <ConditionIcon className={clsx(
            'w-6 h-6',
            isGoodWeather && 'text-tactical-green',
            isBadWeather && 'text-tactical-red',
            !isGoodWeather && !isBadWeather && 'text-tactical-amber'
          )} />
        </div>
        
        {/* Main info */}
        <div className="flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-mono font-semibold text-slate-100">
              {weather.temperature}°
            </span>
            <span className="text-sm text-slate-400">
              {conditionLabels[weather.conditions]}
            </span>
          </div>
          
          <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
            <div className="flex items-center gap-1">
              <Wind className="w-3 h-3" />
              <span>{weather.windSpeed} km/h {weather.windDirection}</span>
            </div>
            <div className="flex items-center gap-1">
              <Droplets className="w-3 h-3" />
              <span>{weather.humidity}%</span>
            </div>
          </div>
        </div>

        {/* Flight status */}
        <div className={clsx(
          'px-2 py-1 rounded text-xs font-medium',
          isGoodWeather && 'bg-tactical-green/20 text-tactical-green',
          isBadWeather && 'bg-tactical-red/20 text-tactical-red',
          !isGoodWeather && !isBadWeather && 'bg-tactical-amber/20 text-tactical-amber'
        )}>
          {isGoodWeather && 'VOLO OK'}
          {isBadWeather && 'NO FLY'}
          {!isGoodWeather && !isBadWeather && 'CAUTELA'}
        </div>
      </div>
    </div>
  );
}
