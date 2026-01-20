import type { DroneTelemetry, HangarStatus, WeatherData, PreFlightCheck, VideoRecord } from '../types';
import { HANGAR_POSITION } from './zones';

// Initial drone telemetry (standby at hangar)
export const initialTelemetry: DroneTelemetry = {
  position: { ...HANGAR_POSITION },
  altitude: 0,
  heading: 45,
  speed: 0,
  verticalSpeed: 0,
  batteryVoltage: 16.8,
  batteryPercent: 100,
  gpsFixType: 3,
  satellites: 14,
  signalStrength: 95,
  distanceToHome: 0,
  flightMode: 'STABILIZE',
  status: 'standby',
  armed: false,
  timestamp: Date.now()
};

// Initial hangar status
export const initialHangarStatus: HangarStatus = {
  roofStatus: 'closed',
  internalTemp: 24,
  externalTemp: 18,
  humidity: 45,
  chargingStatus: 'charged',
  chargingVoltage: 16.8,
  chargingCurrent: 0,
  dronePresent: true,
  lastUpdate: Date.now()
};

// Initial weather data
export const initialWeather: WeatherData = {
  temperature: 18,
  humidity: 55,
  windSpeed: 8,
  windDirection: 'NE',
  precipitation: 0,
  visibility: 10,
  conditions: 'clear',
  updatedAt: Date.now()
};

// Initial pre-flight check
export const initialPreFlightCheck: PreFlightCheck = {
  gps: true,
  battery: true,
  imu: true,
  compass: true,
  motors: true,
  rc: true,
  geofence: true
};

// Mock video records
export const mockVideos: VideoRecord[] = [
  {
    id: 'vid-001',
    missionId: 'mission-001',
    filename: 'patrol_zona_cancello_20260118_1432.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=320&h=180&fit=crop',
    videoUrl: '#',
    duration: 185,
    size: 524288000,
    resolution: '3840x2160',
    recordedAt: Date.now() - 3600000,
    downloaded: true
  },
  {
    id: 'vid-002',
    missionId: 'mission-002',
    filename: 'patrol_zona_magazzino_20260118_1245.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1506947411487-a56738267384?w=320&h=180&fit=crop',
    videoUrl: '#',
    duration: 240,
    size: 682450944,
    resolution: '3840x2160',
    recordedAt: Date.now() - 7200000,
    downloaded: true
  },
  {
    id: 'vid-003',
    missionId: 'mission-003',
    filename: 'patrol_zona_perimetro_20260118_1015.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=320&h=180&fit=crop',
    videoUrl: '#',
    duration: 320,
    size: 892350464,
    resolution: '3840x2160',
    recordedAt: Date.now() - 14400000,
    downloaded: true
  },
  {
    id: 'vid-004',
    missionId: 'mission-004',
    filename: 'patrol_zona_parcheggio_20260117_1830.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1508444845599-5c89863b1c44?w=320&h=180&fit=crop',
    videoUrl: '#',
    duration: 156,
    size: 445644800,
    resolution: '3840x2160',
    recordedAt: Date.now() - 86400000,
    downloaded: true
  },
  {
    id: 'vid-005',
    missionId: 'mission-005',
    filename: 'patrol_zona_edificio_20260117_1200.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1579829366248-204fe8413f31?w=320&h=180&fit=crop',
    videoUrl: '#',
    duration: 278,
    size: 756023296,
    resolution: '3840x2160',
    recordedAt: Date.now() - 108000000,
    downloaded: false
  }
];
