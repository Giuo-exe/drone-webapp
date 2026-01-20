// =====================
// COORDINATE & GEOGRAPHY
// =====================

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface GeoPolygon {
  id: string;
  name: string;
  coordinates: Coordinates[];
  color: string;
  fillOpacity?: number;
}

// =====================
// DRONE & TELEMETRY
// =====================

export type DroneStatus = 
  | 'standby' 
  | 'arming' 
  | 'armed' 
  | 'takeoff' 
  | 'flying' 
  | 'hovering' 
  | 'returning' 
  | 'landing' 
  | 'landed'
  | 'emergency';

export type FlightMode = 
  | 'STABILIZE' 
  | 'ALT_HOLD' 
  | 'LOITER' 
  | 'AUTO' 
  | 'GUIDED' 
  | 'RTL' 
  | 'LAND';

export interface DroneTelemetry {
  position: Coordinates;
  altitude: number;          // meters
  heading: number;           // degrees 0-360
  speed: number;             // m/s
  verticalSpeed: number;     // m/s
  batteryVoltage: number;    // V
  batteryPercent: number;    // 0-100
  gpsFixType: number;        // 0-3 (none, 2D, 3D, DGPS)
  satellites: number;
  signalStrength: number;    // 0-100 (LoRa/WiFi quality)
  distanceToHome: number;    // meters
  flightMode: FlightMode;
  status: DroneStatus;
  armed: boolean;
  timestamp: number;
}

export interface BreadcrumbPoint {
  position: Coordinates;
  timestamp: number;
}

// =====================
// HANGAR
// =====================

export type RoofStatus = 'open' | 'closed' | 'opening' | 'closing' | 'error';
export type ChargingStatus = 'charging' | 'charged' | 'not_charging' | 'error';

export interface HangarStatus {
  roofStatus: RoofStatus;
  internalTemp: number;       // Celsius
  externalTemp: number;       // Celsius
  humidity: number;           // 0-100%
  chargingStatus: ChargingStatus;
  chargingVoltage: number;    // V
  chargingCurrent: number;    // A
  dronePresent: boolean;
  lastUpdate: number;
}

// =====================
// MISSIONS & ZONES
// =====================

export type MissionStatus = 
  | 'idle' 
  | 'pending' 
  | 'in_progress' 
  | 'completed' 
  | 'aborted' 
  | 'failed';

export interface MissionZone {
  id: string;
  name: string;
  description: string;
  icon: string;
  position: Coordinates;
  altitude: number;           // Target altitude in meters
  loiterTime: number;         // Seconds to hover at location
  color: string;
  geofence?: Coordinates[];   // Optional polygon defining mission area
}

export interface Mission {
  id: string;
  zoneId: string;
  status: MissionStatus;
  startTime?: number;
  endTime?: number;
  waypoints: Coordinates[];
}

// =====================
// VIDEO & MEDIA
// =====================

export interface VideoRecord {
  id: string;
  missionId: string;
  filename: string;
  thumbnailUrl: string;
  videoUrl: string;
  duration: number;           // seconds
  size: number;               // bytes
  resolution: string;         // e.g., "3840x2160"
  recordedAt: number;         // timestamp
  downloaded: boolean;
}

// =====================
// WEATHER
// =====================

export interface WeatherData {
  temperature: number;        // Celsius
  humidity: number;           // 0-100%
  windSpeed: number;          // km/h
  windDirection: string;      // N, NE, E, etc.
  precipitation: number;      // mm
  visibility: number;         // km
  conditions: 'clear' | 'cloudy' | 'rain' | 'storm' | 'fog';
  updatedAt: number;
}

// =====================
// SYSTEM STATUS
// =====================

export interface SystemMessage {
  id: string;
  type: 'info' | 'warning' | 'error' | 'success';
  message: string;
  timestamp: number;
}

export interface PreFlightCheck {
  gps: boolean;
  battery: boolean;
  imu: boolean;
  compass: boolean;
  motors: boolean;
  rc: boolean;
  geofence: boolean;
}

// =====================
// APP STATE
// =====================

export interface AppState {
  // Demo mode
  demoMode: boolean;
  setDemoMode: (enabled: boolean) => void;

  // Performance mode (reduces effects for better FPS)
  performanceMode: boolean;
  setPerformanceMode: (enabled: boolean) => void;

  // Drone
  droneTelemetry: DroneTelemetry;
  breadcrumbs: BreadcrumbPoint[];
  updateTelemetry: (telemetry: Partial<DroneTelemetry>) => void;
  addBreadcrumb: (point: BreadcrumbPoint) => void;
  clearBreadcrumbs: () => void;

  // Hangar
  hangarStatus: HangarStatus;
  updateHangarStatus: (status: Partial<HangarStatus>) => void;

  // Missions
  zones: MissionZone[];
  currentMission: Mission | null;
  missionHistory: Mission[];
  dispatchMission: (zoneId: string) => void;
  returnToHome: () => void;
  emergencyLand: () => void;
  abortMission: () => void;

  // Videos
  videos: VideoRecord[];
  selectedVideo: VideoRecord | null;
  selectVideo: (video: VideoRecord | null) => void;

  // Weather
  weather: WeatherData;

  // System
  systemMessages: SystemMessage[];
  preFlightCheck: PreFlightCheck;
  addSystemMessage: (message: Omit<SystemMessage, 'id' | 'timestamp'>) => void;

  // Map
  mapCenter: Coordinates;
  mapZoom: number;
  mapBearing: number;
  mapPitch: number;
  setMapView: (center: Coordinates, zoom?: number, bearing?: number, pitch?: number) => void;
}
