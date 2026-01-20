import type { MissionZone, Coordinates } from '../types';

// Hangar base coordinates (Toscana)
export const HANGAR_POSITION: Coordinates = {
  lat: 43.8600348186759,
  lng: 11.076284759350436
};

// Helper function to create a rectangular geofence around a point
// ~0.000009 degrees latitude ≈ 1 meter
// ~0.000012 degrees longitude ≈ 1 meter (at this latitude)
function createGeofence(center: Coordinates, widthMeters: number, heightMeters: number): Coordinates[] {
  const latOffset = (heightMeters / 2) * 0.000009;
  const lngOffset = (widthMeters / 2) * 0.000012;
  
  return [
    { lat: center.lat + latOffset, lng: center.lng - lngOffset },
    { lat: center.lat + latOffset, lng: center.lng + lngOffset },
    { lat: center.lat - latOffset, lng: center.lng + lngOffset },
    { lat: center.lat - latOffset, lng: center.lng - lngOffset },
  ];
}

// Pre-configured mission zones (positioned around hangar within 100-300m radius)
export const MISSION_ZONES: MissionZone[] = [
  {
    id: 'zone-cancello',
    name: 'Zona Cancello',
    description: 'Ingresso principale',
    icon: 'door-open',
    position: {
      lat: HANGAR_POSITION.lat + 0.0012,
      lng: HANGAR_POSITION.lng + 0.0008
    },
    altitude: 25,
    loiterTime: 30,
    color: '#3b82f6',
    geofence: createGeofence(
      { lat: HANGAR_POSITION.lat + 0.0012, lng: HANGAR_POSITION.lng + 0.0008 },
      25, 25
    )
  },
  {
    id: 'zone-magazzino',
    name: 'Zona Magazzino',
    description: 'Area deposito',
    icon: 'warehouse',
    position: {
      lat: HANGAR_POSITION.lat - 0.0008,
      lng: HANGAR_POSITION.lng + 0.0015
    },
    altitude: 30,
    loiterTime: 45,
    color: '#8b5cf6',
    geofence: createGeofence(
      { lat: HANGAR_POSITION.lat - 0.0008, lng: HANGAR_POSITION.lng + 0.0015 },
      30, 30
    )
  },
  {
    id: 'zone-perimetro',
    name: 'Zona Perimetro',
    description: 'Perimetro esterno',
    icon: 'scan',
    position: {
      lat: HANGAR_POSITION.lat + 0.0018,
      lng: HANGAR_POSITION.lng - 0.0012
    },
    altitude: 40,
    loiterTime: 60,
    color: '#06b6d4',
    geofence: createGeofence(
      { lat: HANGAR_POSITION.lat + 0.0018, lng: HANGAR_POSITION.lng - 0.0012 },
      40, 40
    )
  },
  {
    id: 'zone-parcheggio',
    name: 'Zona Parcheggio',
    description: 'Area veicoli',
    icon: 'car',
    position: {
      lat: HANGAR_POSITION.lat - 0.0015,
      lng: HANGAR_POSITION.lng - 0.0010
    },
    altitude: 25,
    loiterTime: 30,
    color: '#f59e0b',
    geofence: createGeofence(
      { lat: HANGAR_POSITION.lat - 0.0015, lng: HANGAR_POSITION.lng - 0.0010 },
      35, 25
    )
  },
  {
    id: 'zone-edificio',
    name: 'Zona Edificio',
    description: 'Edificio principale',
    icon: 'building-2',
    position: {
      lat: HANGAR_POSITION.lat + 0.0005,
      lng: HANGAR_POSITION.lng - 0.0020
    },
    altitude: 35,
    loiterTime: 45,
    color: '#ec4899',
    geofence: createGeofence(
      { lat: HANGAR_POSITION.lat + 0.0005, lng: HANGAR_POSITION.lng - 0.0020 },
      30, 30
    )
  },
  {
    id: 'zone-carico',
    name: 'Zona Carico',
    description: 'Area carico/scarico',
    icon: 'truck',
    position: {
      lat: HANGAR_POSITION.lat - 0.0020,
      lng: HANGAR_POSITION.lng + 0.0005
    },
    altitude: 20,
    loiterTime: 40,
    color: '#10b981',
    geofence: createGeofence(
      { lat: HANGAR_POSITION.lat - 0.0020, lng: HANGAR_POSITION.lng + 0.0005 },
      25, 20
    )
  },
  // ===========================
  // NUOVE MISSIONI SPECIALI
  // ===========================
  {
    id: 'zone-fisthio',
    name: 'Rompi il cazzo a Fisthio',
    description: 'Target Fisthio',
    icon: 'target',
    position: {
      // 43°52'13.9"N 11°07'24.6"E converted to decimal
      lat: 43.87053,
      lng: 11.12350
    },
    altitude: 30,
    loiterTime: 60,
    color: '#3b82f6', // BLU come richiesto
    geofence: createGeofence(
      { lat: 43.87053, lng: 11.12350 },
      30, 30 // 30m x 30m
    )
  },
  {
    id: 'zone-leo',
    name: 'Rompi il cazzo a Leo',
    description: 'Target Leo',
    icon: 'target',
    position: {
      lat: 43.88544374497149,
      lng: 11.072750469341454
    },
    altitude: 25,
    loiterTime: 45,
    color: '#f97316', // Arancione
    geofence: createGeofence(
      { lat: 43.88544374497149, lng: 11.072750469341454 },
      20, 20 // 20m x 20m
    )
  },
  {
    id: 'zone-lago-bobi',
    name: 'Lago Bobi',
    description: 'Pattugliamento Lago',
    icon: 'waves',
    position: {
      lat: 43.8004364987173,
      lng: 11.085374450766665
    },
    altitude: 40,
    loiterTime: 120,
    color: '#8b5cf6', // Viola
    geofence: createGeofence(
      { lat: 43.8004364987173, lng: 11.085374450766665 },
      350, 350
    )
  }
];

// Geofence boundary (safety zone)
export const GEOFENCE_BOUNDARY: Coordinates[] = [
  { lat: HANGAR_POSITION.lat + 0.003, lng: HANGAR_POSITION.lng - 0.004 },
  { lat: HANGAR_POSITION.lat + 0.003, lng: HANGAR_POSITION.lng + 0.004 },
  { lat: HANGAR_POSITION.lat - 0.003, lng: HANGAR_POSITION.lng + 0.004 },
  { lat: HANGAR_POSITION.lat - 0.003, lng: HANGAR_POSITION.lng - 0.004 },
];

// No-fly zones (restricted areas)
export const NO_FLY_ZONES: Array<{ id: string; name: string; coordinates: Coordinates[] }> = [
  {
    id: 'nfz-1',
    name: 'Zona Residenziale',
    coordinates: [
      { lat: HANGAR_POSITION.lat + 0.0025, lng: HANGAR_POSITION.lng + 0.0025 },
      { lat: HANGAR_POSITION.lat + 0.0025, lng: HANGAR_POSITION.lng + 0.0035 },
      { lat: HANGAR_POSITION.lat + 0.0015, lng: HANGAR_POSITION.lng + 0.0035 },
      { lat: HANGAR_POSITION.lat + 0.0015, lng: HANGAR_POSITION.lng + 0.0025 },
    ]
  }
];
