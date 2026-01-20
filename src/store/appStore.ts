import { create } from 'zustand';
import type { 
  AppState, 
  Mission, 
  SystemMessage 
} from '../types';
import { HANGAR_POSITION, MISSION_ZONES } from '../data/zones';
import { 
  initialTelemetry, 
  initialHangarStatus, 
  initialWeather, 
  initialPreFlightCheck,
  mockVideos 
} from '../data/mockData';

export const useAppStore = create<AppState>((set, get) => ({
  // Demo mode
  demoMode: true,
  setDemoMode: (enabled) => set({ demoMode: enabled }),

  // Performance mode (reduces effects for better FPS)
  performanceMode: false,
  setPerformanceMode: (enabled) => set({ performanceMode: enabled }),

  // Drone telemetry
  droneTelemetry: initialTelemetry,
  breadcrumbs: [],
  
  updateTelemetry: (telemetry) => set((state) => ({
    droneTelemetry: { 
      ...state.droneTelemetry, 
      ...telemetry,
      timestamp: Date.now()
    }
  })),
  
  addBreadcrumb: (point) => set((state) => {
    const maxBreadcrumbs = 300; // ~5 minutes at 1 per second
    const newBreadcrumbs = [...state.breadcrumbs, point];
    if (newBreadcrumbs.length > maxBreadcrumbs) {
      newBreadcrumbs.shift();
    }
    return { breadcrumbs: newBreadcrumbs };
  }),
  
  clearBreadcrumbs: () => set({ breadcrumbs: [] }),

  // Hangar
  hangarStatus: initialHangarStatus,
  updateHangarStatus: (status) => set((state) => ({
    hangarStatus: { 
      ...state.hangarStatus, 
      ...status,
      lastUpdate: Date.now()
    }
  })),

  // Missions
  zones: MISSION_ZONES,
  currentMission: null,
  missionHistory: [],
  
  dispatchMission: (zoneId) => {
    const zone = get().zones.find(z => z.id === zoneId);
    if (!zone) return;
    
    const mission: Mission = {
      id: `mission-${Date.now()}`,
      zoneId,
      status: 'pending',
      startTime: Date.now(),
      waypoints: [HANGAR_POSITION, zone.position]
    };
    
    set({ currentMission: mission });
    get().addSystemMessage({ 
      type: 'info', 
      message: `Missione avviata: ${zone.name}` 
    });
    
    // Update drone status
    get().updateTelemetry({ status: 'arming', armed: true });
    get().updateHangarStatus({ roofStatus: 'opening' });
    
    // Simulate roof opening
    setTimeout(() => {
      get().updateHangarStatus({ roofStatus: 'open', dronePresent: false });
      get().updateTelemetry({ status: 'takeoff' });
      get().addSystemMessage({ type: 'success', message: 'Drone in decollo' });
      
      set((state) => ({
        currentMission: state.currentMission 
          ? { ...state.currentMission, status: 'in_progress' }
          : null
      }));
    }, 2000);
  },
  
  returnToHome: () => {
    const { currentMission } = get();
    if (currentMission) {
      set((state) => ({
        currentMission: { ...currentMission, status: 'aborted' },
        missionHistory: [...state.missionHistory, { ...currentMission, status: 'aborted', endTime: Date.now() }]
      }));
    }
    
    get().updateTelemetry({ status: 'returning', flightMode: 'RTL' });
    get().addSystemMessage({ type: 'warning', message: 'Ritorno alla base attivato (RTH)' });
  },
  
  emergencyLand: () => {
    get().updateTelemetry({ status: 'emergency', flightMode: 'LAND' });
    get().addSystemMessage({ type: 'error', message: 'ATTERRAGGIO DI EMERGENZA ATTIVATO' });
    
    const { currentMission } = get();
    if (currentMission) {
      set((state) => ({
        currentMission: null,
        missionHistory: [...state.missionHistory, { ...currentMission, status: 'aborted', endTime: Date.now() }]
      }));
    }
  },
  
  abortMission: () => {
    const { currentMission } = get();
    if (currentMission) {
      set((state) => ({
        currentMission: null,
        missionHistory: [...state.missionHistory, { ...currentMission, status: 'aborted', endTime: Date.now() }]
      }));
      get().updateTelemetry({ status: 'hovering', flightMode: 'LOITER' });
      get().addSystemMessage({ type: 'warning', message: 'Missione annullata - Drone in attesa' });
    }
  },

  // Videos
  videos: mockVideos,
  selectedVideo: null,
  selectVideo: (video) => set({ selectedVideo: video }),

  // Weather
  weather: initialWeather,

  // System
  systemMessages: [
    { id: '1', type: 'info', message: 'Sistema inizializzato', timestamp: Date.now() - 60000 },
    { id: '2', type: 'success', message: 'Connessione stabilita', timestamp: Date.now() - 30000 },
    { id: '3', type: 'info', message: 'Drone in standby - Pronto al decollo', timestamp: Date.now() }
  ],
  preFlightCheck: initialPreFlightCheck,
  
  addSystemMessage: (message) => set((state) => {
    const newMessage: SystemMessage = {
      ...message,
      id: `msg-${Date.now()}`,
      timestamp: Date.now()
    };
    const messages = [...state.systemMessages, newMessage];
    // Keep last 50 messages
    if (messages.length > 50) messages.shift();
    return { systemMessages: messages };
  }),

  // Map
  mapCenter: HANGAR_POSITION,
  mapZoom: 17,
  mapBearing: 0,
  mapPitch: 60, // Higher pitch for better 3D terrain view
  setMapView: (center, zoom, bearing, pitch) => set((state) => ({
    mapCenter: center,
    mapZoom: zoom ?? state.mapZoom,
    mapBearing: bearing ?? state.mapBearing,
    mapPitch: pitch ?? state.mapPitch
  }))
}));
