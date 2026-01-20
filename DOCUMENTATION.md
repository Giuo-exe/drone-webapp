# Sentinel C2 - Drone Command & Control System

## Documentazione Completa per Integrazione Dati Reali

---

## 1. Panoramica del Progetto

**Sentinel C2** è un'applicazione web di comando e controllo per droni, progettata per monitorare e gestire operazioni di sorveglianza automatizzate. L'interfaccia è in stile "tattico militare" con tema scuro e visualizzazione 3D su mappa satellitare.

### Caratteristiche Principali

- **Mappa 3D Satellitare**: Visualizzazione Mapbox GL JS con terreno 3D, edifici e cielo atmosferico
- **Drone 3D Animato**: Modello Three.js con rotori rotanti, LED lampeggianti e cono FOV
- **Gestione Missioni**: 8 zone pre-configurate con dispatch one-click
- **Telemetria Real-time**: Batteria, GPS, altitudine, velocità, heading
- **Stato Hangar**: Tetto apribile, temperatura, stato ricarica
- **Visualizzazione Vento**: Particelle animate che mostrano direzione e intensità
- **Geofence Visibili**: Zone di missione visualizzate come colonne 3D colorate

### Stack Tecnologico

| Tecnologia | Versione | Scopo |
|------------|----------|-------|
| React | 18.x | Framework UI |
| TypeScript | 5.x | Type safety |
| Vite | 7.x | Build tool |
| Tailwind CSS | 4.x | Styling |
| Mapbox GL JS | 3.x | Mappe 3D |
| Three.js | 0.170.x | Grafica 3D |
| Zustand | 5.x | State management |

---

## 2. Architettura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                      SENTINEL C2 WEBAPP                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │   App.tsx    │  │  appStore.ts │  │  types/      │       │
│  │  (Layout)    │  │  (Zustand)   │  │  index.ts    │       │
│  └──────┬───────┘  └──────┬───────┘  └──────────────┘       │
│         │                 │                                  │
│  ┌──────┴─────────────────┴──────────────────────────┐      │
│  │                    COMPONENTS                      │      │
│  ├────────────────────────────────────────────────────┤      │
│  │                                                    │      │
│  │  ┌─────────────┐  ┌─────────────┐  ┌────────────┐ │      │
│  │  │ TacticalMap │  │ MissionPanel│  │ Telemetry  │ │      │
│  │  │ (Mapbox+3D) │  │ (Zones)     │  │ Panel      │ │      │
│  │  └─────────────┘  └─────────────┘  └────────────┘ │      │
│  │                                                    │      │
│  │  ┌─────────────┐  ┌─────────────┐  ┌────────────┐ │      │
│  │  │ HangarStatus│  │ LiveFeed    │  │ Emergency  │ │      │
│  │  │ (Roof,Temp) │  │ (Video)     │  │ Controls   │ │      │
│  │  └─────────────┘  └─────────────┘  └────────────┘ │      │
│  │                                                    │      │
│  └────────────────────────────────────────────────────┘      │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                    DATA LAYER                         │   │
│  ├──────────────────────────────────────────────────────┤   │
│  │  zones.ts (Coordinate missioni)                       │   │
│  │  mockData.ts (Dati simulati per demo)                │   │
│  │  useFlightSimulation.ts (Simulazione volo)           │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              INTEGRAZIONE DATI REALI                  │   │
│  │  (Sostituire mockData con API reali qui)             │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Struttura File del Progetto

```
src/
├── components/
│   ├── Map/
│   │   ├── TacticalMap.tsx      # Mappa principale Mapbox
│   │   ├── Drone3DLayer.ts      # Modello 3D drone (Three.js)
│   │   ├── BuildingStyles.ts    # Stili edifici 3D
│   │   └── WindParticles.ts     # Sistema particelle vento
│   ├── Sidebar/
│   │   ├── MissionPanel.tsx     # Lista zone missione
│   │   ├── HangarStatus.tsx     # Stato hangar (tetto, temp)
│   │   └── TelemetryPanel.tsx   # Dati telemetria drone
│   ├── Telemetry/
│   │   └── PreFlightCheck.tsx   # Checklist pre-volo
│   ├── Video/
│   │   ├── LiveFeed.tsx         # Stream video live
│   │   └── VideoGallery.tsx     # Galleria registrazioni
│   ├── Footer/
│   │   ├── StatusBar.tsx        # Messaggi di sistema
│   │   ├── EmergencyControls.tsx# Pulsanti emergenza
│   │   └── PerformanceToggle.tsx# Switch Full/Lite mode
│   └── Weather/
│       └── WeatherWidget.tsx    # Meteo attuale
├── data/
│   ├── zones.ts                 # Definizione zone missione
│   └── mockData.ts              # Dati mock per demo
├── hooks/
│   └── useFlightSimulation.ts   # Logica simulazione volo
├── store/
│   └── appStore.ts              # Stato globale Zustand
├── types/
│   └── index.ts                 # Interfacce TypeScript
└── App.tsx                      # Componente root
```

---

## 4. Interfacce Dati (TypeScript)

### 4.1 Coordinate Geografiche

```typescript
interface Coordinates {
  lat: number;  // Latitudine (es. 43.8600348186759)
  lng: number;  // Longitudine (es. 11.076284759350436)
}
```

### 4.2 Telemetria Drone

```typescript
interface DroneTelemetry {
  position: Coordinates;      // Posizione GPS attuale
  altitude: number;           // Altitudine in metri (0-150+)
  heading: number;            // Direzione 0-360 gradi (0=Nord)
  speed: number;              // Velocità orizzontale m/s
  verticalSpeed: number;      // Velocità verticale m/s (+su, -giù)
  batteryVoltage: number;     // Tensione batteria (es. 16.8V)
  batteryPercent: number;     // Percentuale batteria 0-100
  gpsFixType: number;         // 0=none, 1=2D, 2=3D, 3=DGPS
  satellites: number;         // Numero satelliti GPS visibili
  signalStrength: number;     // Potenza segnale LoRa/WiFi 0-100
  distanceToHome: number;     // Distanza dall'hangar in metri
  flightMode: FlightMode;     // Modalità di volo attiva
  status: DroneStatus;        // Stato operativo
  armed: boolean;             // Motori armati true/false
  timestamp: number;          // Unix timestamp ms
}

type DroneStatus = 
  | 'standby'    // Nell'hangar, fermo
  | 'arming'     // Armamento motori
  | 'armed'      // Pronto al decollo
  | 'takeoff'    // Decollo in corso
  | 'flying'     // In volo verso destinazione
  | 'hovering'   // Fermo in aria (sorveglianza)
  | 'returning'  // Rientro all'hangar
  | 'landing'    // Atterraggio in corso
  | 'landed'     // Appena atterrato
  | 'emergency'; // Stato di emergenza

type FlightMode = 
  | 'STABILIZE'  // Volo manuale stabilizzato
  | 'ALT_HOLD'   // Mantieni altitudine
  | 'LOITER'     // Mantieni posizione GPS
  | 'AUTO'       // Missione automatica
  | 'GUIDED'     // Waypoint singolo
  | 'RTL'        // Return To Launch
  | 'LAND';      // Atterraggio automatico
```

### 4.3 Stato Hangar

```typescript
interface HangarStatus {
  roofStatus: RoofStatus;     // Stato tetto
  internalTemp: number;       // Temperatura interna °C
  externalTemp: number;       // Temperatura esterna °C
  humidity: number;           // Umidità 0-100%
  chargingStatus: ChargingStatus;
  chargingVoltage: number;    // Tensione caricatore V
  chargingCurrent: number;    // Corrente carica A
  dronePresent: boolean;      // Drone nell'hangar?
  lastUpdate: number;         // Timestamp ultimo update
}

type RoofStatus = 
  | 'open'     // Tetto completamente aperto
  | 'closed'   // Tetto completamente chiuso
  | 'opening'  // Tetto in apertura
  | 'closing'  // Tetto in chiusura
  | 'error';   // Errore meccanismo

type ChargingStatus = 
  | 'charging'      // In carica
  | 'charged'       // Carica completa
  | 'not_charging'  // Non in carica
  | 'error';        // Errore caricatore
```

### 4.4 Zone Missione

```typescript
interface MissionZone {
  id: string;              // ID univoco (es. 'zone-fisthio')
  name: string;            // Nome visualizzato
  description: string;     // Descrizione breve
  icon: string;            // Icona Lucide (es. 'target')
  position: Coordinates;   // Centro della zona
  altitude: number;        // Altitudine target in metri
  loiterTime: number;      // Tempo sorveglianza in secondi
  color: string;           // Colore HEX (es. '#3b82f6')
  geofence?: Coordinates[]; // Poligono area (opzionale)
}
```

### 4.5 Missione Attiva

```typescript
interface Mission {
  id: string;              // UUID missione
  zoneId: string;          // ID zona target
  status: MissionStatus;   // Stato missione
  startTime?: number;      // Timestamp inizio
  endTime?: number;        // Timestamp fine
  waypoints: Coordinates[]; // Punti del percorso
}

type MissionStatus = 
  | 'idle'        // Nessuna missione
  | 'pending'     // In preparazione
  | 'in_progress' // In corso
  | 'completed'   // Completata
  | 'aborted'     // Interrotta
  | 'failed';     // Fallita
```

### 4.6 Meteo

```typescript
interface WeatherData {
  temperature: number;     // Temperatura °C
  humidity: number;        // Umidità 0-100%
  windSpeed: number;       // Velocità vento km/h
  windDirection: string;   // Direzione (N, NE, E, SE, S, SW, W, NW)
  precipitation: number;   // Precipitazioni mm
  visibility: number;      // Visibilità km
  conditions: 'clear' | 'cloudy' | 'rain' | 'storm' | 'fog';
  updatedAt: number;       // Timestamp
}
```

---

## 5. Configurazione Hangar e Zone

### 5.1 Posizione Hangar (Base)

L'hangar è configurato nel file `src/data/zones.ts`:

```typescript
// Coordinate hangar - Toscana, Italia
export const HANGAR_POSITION: Coordinates = {
  lat: 43.8600348186759,
  lng: 11.076284759350436
};
```

**Per modificare la posizione dell'hangar:**
1. Apri `src/data/zones.ts`
2. Modifica `HANGAR_POSITION` con le tue coordinate GPS reali
3. Le zone attorno verranno ricalcolate automaticamente (se usano offset relativi)

### 5.2 Zone Missione Configurate

| ID | Nome | Coordinate | Area | Altitudine | Colore |
|----|------|------------|------|------------|--------|
| zone-cancello | Zona Cancello | +0.0012, +0.0008 (offset) | 25x25m | 25m | Blu |
| zone-magazzino | Zona Magazzino | -0.0008, +0.0015 (offset) | 30x30m | 30m | Viola |
| zone-perimetro | Zona Perimetro | +0.0018, -0.0012 (offset) | 40x40m | 40m | Cyan |
| zone-parcheggio | Zona Parcheggio | -0.0015, -0.0010 (offset) | 35x25m | 25m | Ambra |
| zone-edificio | Zona Edificio | +0.0005, -0.0020 (offset) | 30x30m | 35m | Rosa |
| zone-carico | Zona Carico | -0.0020, +0.0005 (offset) | 25x20m | 20m | Verde |
| **zone-fisthio** | **Rompi il cazzo a Fisthio** | **43.87053, 11.12350** | **30x30m** | **30m** | **Blu** |
| **zone-leo** | **Rompi il cazzo a Leo** | **43.88544, 11.07275** | **20x20m** | **25m** | **Arancio** |

### 5.3 Aggiungere Nuove Zone

Per aggiungere una nuova zona missione, modifica `src/data/zones.ts`:

```typescript
// In MISSION_ZONES array, aggiungi:
{
  id: 'zone-nuova',
  name: 'Nome Zona',
  description: 'Descrizione breve',
  icon: 'target', // Icone disponibili: door-open, warehouse, scan, car, building-2, truck, target
  position: {
    lat: 43.XXXXXX,  // Latitudine esatta
    lng: 11.XXXXXX   // Longitudine esatta
  },
  altitude: 30,      // Altitudine in metri
  loiterTime: 60,    // Secondi di sorveglianza
  color: '#ef4444',  // Colore HEX
  geofence: createGeofence(
    { lat: 43.XXXXXX, lng: 11.XXXXXX },
    30, 30  // Larghezza x Altezza in metri
  )
}
```

---

## 6. Comportamento del Sistema

### 6.1 Ciclo di Missione

```
1. STANDBY
   └─ Drone nell'hangar
   └─ Tetto chiuso
   └─ In carica
   └─ Drone NON visibile sulla mappa

2. DISPATCH (click "INVIA ORA")
   └─ Stato: arming
   └─ Tetto si apre
   └─ Pre-flight check

3. TAKEOFF
   └─ Stato: takeoff
   └─ Drone APPARE sulla mappa
   └─ Sale a 10m
   └─ Cono FOV BIANCO oscillante

4. FLYING
   └─ Stato: flying
   └─ Vola verso zona target
   └─ Cono cerca oscillando (45° ±15°)
   └─ Breadcrumb trail verde

5. HOVERING (Sorveglianza)
   └─ Stato: hovering
   └─ Fermo sopra la zona
   └─ Cono ROSSO fisso verso terra
   └─ Timer loiterTime attivo

6. RETURNING
   └─ Stato: returning
   └─ Cono torna BIANCO
   └─ Vola verso hangar

7. LANDING
   └─ Stato: landing
   └─ Scende all'hangar

8. LANDED → STANDBY
   └─ Drone SCOMPARE dalla mappa
   └─ Tetto si chiude
   └─ Ricarica inizia
```

### 6.2 Visualizzazione Drone 3D

| Stato | Visibilità | Cono FOV | Colore Cono |
|-------|------------|----------|-------------|
| standby | Nascosto | - | - |
| arming | Nascosto | - | - |
| takeoff | Visibile | 45° giù, oscilla | Bianco |
| flying | Visibile | 45° giù, oscilla | Bianco |
| hovering | Visibile | 90° giù, fisso | **Rosso** |
| returning | Visibile | 45° giù, oscilla | Bianco |
| landing | Visibile | 45° giù | Bianco |
| landed | Nascosto | - | - |

### 6.3 Marker "The Sims"

Sopra il drone c'è un cono celeste stile The Sims che:
- Oscilla su/giù (bobbing)
- Ruota lentamente
- Ha anelli concentrici rotanti
- Ha una "scintilla" in cima che pulsa
- Sempre visibile quando il drone è in volo

---

## 7. Integrazione Dati Reali

### 7.1 Punti di Integrazione

Per collegare il sistema a un hangar reale, devi modificare questi file:

#### A. Telemetria Drone (`src/store/appStore.ts`)

Attualmente usa dati mock. Per dati reali:

```typescript
// In appStore.ts, sostituisci updateTelemetry con chiamate API:

// Esempio con WebSocket:
const ws = new WebSocket('wss://tuo-hangar.com/telemetry');
ws.onmessage = (event) => {
  const telemetry = JSON.parse(event.data);
  useAppStore.getState().updateTelemetry(telemetry);
};

// Esempio con polling HTTP:
setInterval(async () => {
  const response = await fetch('https://tuo-hangar.com/api/telemetry');
  const telemetry = await response.json();
  useAppStore.getState().updateTelemetry(telemetry);
}, 100); // 10 Hz
```

#### B. Stato Hangar (`src/store/appStore.ts`)

```typescript
// Polling stato hangar ogni 5 secondi:
setInterval(async () => {
  const response = await fetch('https://tuo-hangar.com/api/hangar/status');
  const hangarStatus = await response.json();
  useAppStore.getState().updateHangarStatus(hangarStatus);
}, 5000);
```

#### C. Dispatch Missione (`src/store/appStore.ts`)

```typescript
// Modifica dispatchMission per inviare comando reale:
dispatchMission: async (zoneId: string) => {
  const zone = get().zones.find(z => z.id === zoneId);
  if (!zone) return;
  
  // Invia comando al backend reale
  await fetch('https://tuo-hangar.com/api/mission/dispatch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      targetLat: zone.position.lat,
      targetLng: zone.position.lng,
      altitude: zone.altitude,
      loiterTime: zone.loiterTime
    })
  });
  
  // Il resto della logica rimane per aggiornare UI
  set({ currentMission: { ... } });
}
```

#### D. Comandi Emergenza (`src/store/appStore.ts`)

```typescript
returnToHome: async () => {
  await fetch('https://tuo-hangar.com/api/command/rth', { method: 'POST' });
  // UI update...
},

emergencyLand: async () => {
  await fetch('https://tuo-hangar.com/api/command/land', { method: 'POST' });
  // UI update...
},

abortMission: async () => {
  await fetch('https://tuo-hangar.com/api/command/abort', { method: 'POST' });
  // UI update...
}
```

### 7.2 Schema API Suggerito

#### GET /api/telemetry
```json
{
  "position": { "lat": 43.8601, "lng": 11.0763 },
  "altitude": 25.5,
  "heading": 127.3,
  "speed": 8.2,
  "verticalSpeed": 0.1,
  "batteryVoltage": 15.8,
  "batteryPercent": 72,
  "gpsFixType": 3,
  "satellites": 14,
  "signalStrength": 85,
  "distanceToHome": 156.7,
  "flightMode": "AUTO",
  "status": "flying",
  "armed": true,
  "timestamp": 1737312000000
}
```

#### GET /api/hangar/status
```json
{
  "roofStatus": "closed",
  "internalTemp": 22.5,
  "externalTemp": 18.3,
  "humidity": 45,
  "chargingStatus": "charging",
  "chargingVoltage": 16.8,
  "chargingCurrent": 2.5,
  "dronePresent": true,
  "lastUpdate": 1737312000000
}
```

#### POST /api/mission/dispatch
```json
// Request:
{
  "targetLat": 43.87053,
  "targetLng": 11.12350,
  "altitude": 30,
  "loiterTime": 60
}

// Response:
{
  "missionId": "uuid-here",
  "status": "accepted",
  "estimatedFlightTime": 120
}
```

### 7.3 Disabilitare la Simulazione

Per passare da demo a dati reali:

1. In `src/App.tsx`, rimuovi o commenta `useFlightSimulation()`
2. In `src/store/appStore.ts`, imposta `demoMode: false` come default
3. Implementa le chiamate API come descritto sopra

---

## 8. Configurazione Mapbox

### Token Attuale
```
pk.eyJ1IjoiZ2l1bzIyIiwiYSI6ImNta2tkbDQ3azFhaG4zaHF5a3ZyaWN0MDYifQ.eGbomK50b8yQQuICG7rM5g
```

### Per Usare il Tuo Token
1. Crea account su [mapbox.com](https://mapbox.com)
2. Genera un access token
3. Modifica `src/components/Map/TacticalMap.tsx`:
```typescript
mapboxgl.accessToken = 'IL_TUO_TOKEN_QUI';
```

---

## 9. Performance Mode

Il sistema ha due modalità:

### Full Mode (default)
- Drone 3D con Three.js
- Cono FOV con anelli animati
- Marker Sims celeste
- Particelle vento (600)
- Edifici con ombre
- Terreno esagerato 1.3x
- Nebbia atmosferica
- Stelle nel cielo

### Lite Mode
- Marker drone 2D semplice
- Nessuna particella vento
- Edifici semplificati
- Terreno 1.0x
- Nessun effetto atmosferico

Toggle in basso a destra dell'interfaccia.

---

## 10. Troubleshooting

### Il drone non appare
- Verifica che `status` non sia `standby`
- Verifica che `altitude` sia > 0.5m
- Controlla la console per errori Three.js

### La mappa non carica
- Verifica token Mapbox valido
- Controlla connessione internet
- Verifica che WebGL sia supportato

### Movimenti a scatti
- Attiva Lite mode per performance migliori
- Riduci `particleCount` in WindParticles
- Disabilita effetti non necessari

---

## 11. Contatti e Sviluppo

**Progetto**: Sentinel C2 Drone Command & Control
**Tecnologie**: React + TypeScript + Mapbox + Three.js
**Location**: Toscana, Italia
**Hangar Position**: 43.8600348186759, 11.076284759350436

---

## 12. Appendice: Conversione Coordinate

### Da Gradi-Minuti-Secondi a Decimali

Formula: `Decimale = Gradi + (Minuti / 60) + (Secondi / 3600)`

Esempio: `43°52'13.9"N 11°07'24.6"E`
```
Lat = 43 + 52/60 + 13.9/3600 = 43.87053
Lng = 11 + 7/60 + 24.6/3600 = 11.12350
```

### Offset Approssimativo

A questa latitudine (~43.86°):
- 1 grado latitudine ≈ 111 km
- 1 grado longitudine ≈ 80 km
- 0.00001° lat ≈ 1.11 m
- 0.00001° lng ≈ 0.80 m

Per creare geofence di X metri:
```typescript
const latOffset = (metriAltezza / 2) * 0.000009;
const lngOffset = (metriLarghezza / 2) * 0.000012;
```

---

*Documentazione generata per Sentinel C2 - Gennaio 2026*

---

## 13. Dettaglio Componenti UI

### 13.1 Layout Principale (App.tsx)

```
┌─────────────────────────────────────────────────────────────────┐
│                         HEADER                                   │
│  [Logo] SENTINEL C2           [Demo Mode Toggle] [Weather]       │
├────────────────┬────────────────────────────────────────────────┤
│                │                                                 │
│   SIDEBAR      │              TACTICAL MAP                       │
│   (320px)      │              (Mapbox 3D)                        │
│                │                                                 │
│  ┌──────────┐  │    ┌─────────────────────────────────┐         │
│  │ Mission  │  │    │                                 │         │
│  │ Panel    │  │    │     [Drone 3D]                  │         │
│  │          │  │    │        ↓                        │         │
│  │ 8 Zone   │  │    │     [Cono FOV]                  │         │
│  │ Cards    │  │    │                                 │         │
│  └──────────┘  │    │  [Geofence Zone]  [No-Fly]      │         │
│                │    │                                 │         │
│  ┌──────────┐  │    │     ~~~~~ Vento ~~~~~           │         │
│  │ Hangar   │  │    │                                 │         │
│  │ Status   │  │    └─────────────────────────────────┘         │
│  └──────────┘  │                                                 │
│                │    ┌─────────────────────────────────┐         │
│  ┌──────────┐  │    │         LIVE FEED               │         │
│  │Telemetry │  │    │      (Video Stream)             │         │
│  │ Panel    │  │    └─────────────────────────────────┘         │
│  └──────────┘  │                                                 │
│                │                                                 │
├────────────────┴────────────────────────────────────────────────┤
│                         FOOTER                                   │
│  [Status Messages] [RTH] [ABORT] [STOP] [Full/Lite Toggle]      │
└─────────────────────────────────────────────────────────────────┘
```

### 13.2 MissionPanel - Zone Disponibili

Ogni zona è una card cliccabile con:
- **Icona** colorata secondo il tema della zona
- **Nome** della zona
- **Descrizione** breve
- **Altitudine** target in metri
- **Tempo loiter** in secondi
- **Pulsante INVIA** (disabilitato se missione in corso)

Quando una missione è attiva, la card mostra un indicatore pulsante verde.

### 13.3 HangarStatus - Pannello Hangar

Mostra in tempo reale:
- **Stato Tetto**: Aperto/Chiuso/In movimento con indicatore visivo
- **Drone Presente**: Indicatore se il drone è fisicamente nell'hangar
- **Temperatura Interna**: Con icona termometro
- **Stato Ricarica**: Charging/Charged/Not Charging con barra progresso
- **Tensione/Corrente**: Valori numerici del caricatore

### 13.4 TelemetryPanel - Dati di Volo

HUD stile aviazione con:
- **Batteria**: Percentuale + barra colorata (verde→giallo→rosso)
- **Segnale**: Potenza radio in percentuale
- **Altitudine**: Metri AGL con indicatore numerico
- **Velocità**: Orizzontale in m/s
- **Heading**: Bussola 0-360° con indicatore grafico
- **Distanza Home**: Metri dall'hangar
- **Satelliti GPS**: Numero con indicatore qualità fix
- **Modalità Volo**: STABILIZE/ALT_HOLD/LOITER/AUTO/RTL/LAND

### 13.5 EmergencyControls - Comandi Emergenza

Tre pulsanti sempre accessibili:
- **RTH** (Return To Home): Giallo, riporta drone all'hangar
- **ABORT**: Arancione, interrompe missione corrente
- **STOP**: Rosso, atterraggio immediato di emergenza

---

## 14. Logica di Volo Simulata

### 14.1 Fasi del Volo (useFlightSimulation.ts)

```
IDLE → ARMING → TAKEOFF → FLYING → HOVERING → RETURNING → LANDING → LANDED → IDLE
```

### 14.2 Parametri di Volo

| Parametro | Valore | Note |
|-----------|--------|------|
| Velocità crociera | 12 m/s | ~43 km/h |
| Velocità rientro | 15 m/s | Più veloce |
| Velocità salita | 2 m/s | Decollo |
| Velocità discesa | 1.5 m/s | Atterraggio |
| Altitudine minima transito | 10 m | Prima di transitare |
| Consumo batteria | 0.005%/tick | ~50ms per tick |

### 14.3 Smooth Motion (Lerp)

Il movimento è interpolato fluidamente con:
```typescript
// Fattore di smoothing (0 = istantaneo, 1 = infinito)
const smoothFactor = 0.08;

// Interpolazione posizione
newLat = currentLat + (targetLat - currentLat) * smoothFactor;
newLng = currentLng + (targetLng - currentLng) * smoothFactor;

// Interpolazione heading (gestisce wraparound 360°)
headingDiff = ((targetHeading - currentHeading + 540) % 360) - 180;
newHeading = currentHeading + headingDiff * smoothFactor;
```

### 14.4 Easing Function

Per rallentare in avvicinamento alla destinazione:
```typescript
function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// Applicazione: velocità ridotta entro 50m dal target
const speedMultiplier = Math.min(distance / 50, 1);
const actualSpeed = baseSpeed * easeInOut(speedMultiplier);
```

---

## 15. Modello 3D del Drone

### 15.1 Struttura Three.js

```
droneGroup (THREE.Group)
├── droneModel (THREE.Group)
│   ├── body (BoxGeometry) - Corpo centrale bianco
│   ├── top (BoxGeometry) - Copertura superiore
│   ├── arms[4] (BoxGeometry) - Bracci diagonali
│   ├── motors[4] (CylinderGeometry) - Alloggiamenti motori
│   ├── rotors[4] (Group) - Eliche rotanti
│   │   └── blades[2] (BoxGeometry)
│   ├── discs[4] (CircleGeometry) - Effetto blur rotori
│   ├── leds[4] (SphereGeometry) - LED rossi/verdi
│   ├── gimbal (SphereGeometry) - Gimbal camera
│   ├── lens (CylinderGeometry) - Obiettivo camera
│   └── legs[4] (CylinderGeometry + SphereGeometry) - Carrello
│
├── simsMarker (THREE.Group) - Marker "The Sims" celeste
│   ├── cone (ConeGeometry) - Cono principale
│   ├── innerCone (ConeGeometry) - Cono interno luminoso
│   ├── rings[3] (TorusGeometry) - Anelli rotanti
│   ├── beam (CylinderGeometry) - Raggio verticale
│   └── sparkle (OctahedronGeometry) - Scintilla in cima
│
├── fovGroup (THREE.Group) - Cono campo visivo
│   ├── cone (ConeGeometry) - Cono principale
│   ├── rings[4] (TorusGeometry) - Anelli concentrici
│   ├── crossLines[4] (Line) - Linee radiali
│   ├── centerLine (Line) - Linea centrale tratteggiata
│   └── crosshair (Lines) - Mirino al centro
│
└── altitudeLine (Line) - Linea verticale al suolo
```

### 15.2 Materiali Utilizzati

| Elemento | Colore | Proprietà |
|----------|--------|-----------|
| Corpo | #ffffff | metalness: 0.3, roughness: 0.4 |
| Frame | #e5e7eb | metalness: 0.4, roughness: 0.5 |
| Rotori | #374151 | DoubleSide |
| LED rossi | #ef4444 | Emissivo, pulsante |
| LED verdi | #22c55e | Emissivo, pulsante |
| Gimbal | #1f2937 | metalness: 0.8 |
| Lens | #1e40af | Emissivo blu |
| Sims marker | #22d3ee | Celeste/Cyan |
| FOV normale | #ffffff | Bianco, trasparente |
| FOV targeting | #ef4444 | Rosso, pulsante |

### 15.3 Animazioni

| Animazione | Frequenza | Dettagli |
|------------|-----------|----------|
| Rotazione rotori | 25 rad/s | Continua |
| Pulsazione LED | 6 Hz | Sin wave 0.6-1.0 |
| Pulsazione anelli FOV | 2 Hz | Sin wave, sfasati |
| Bobbing Sims marker | 1.5 Hz | ±1.5 unità Y |
| Rotazione coni Sims | 0.8 rad/s | Lenta |
| Rotazione anelli Sims | 1.5-2.4 rad/s | Alternati |
| Scintilla Sims | 2 rad/s + 3 Hz pulse | Scala 0.7-1.3 |

### 15.4 Scala Dinamica

```typescript
// Scala base: 3 (drone ~10m)
// Boost con altitudine: fino a 2x a 150m
const altitudeBoost = 1 + (currentAltitude / 150);
const dynamicScale = baseScale * altitudeBoost;

// A 0m → scala 3 (10m drone)
// A 75m → scala 4.5 (15m drone)
// A 150m → scala 6 (20m drone)
```

---

## 16. Sistema Vento (WindParticles)

### 16.1 Configurazione

| Parametro | Valore | Note |
|-----------|--------|------|
| Numero particelle | 600 | Raddoppiato per visibilità |
| Area coperta | ~1 km² | 0.01° offset |
| Dimensione particelle | 2-8 px | Variabile |
| Colore | #67e8f9 | Cyan brillante |
| Velocità movimento | 3x base | Più veloce |
| Griglia frecce | 8x8 | 64 frecce direzionali |
| Dimensione frecce | 48 px | Più grandi |

### 16.2 Direzioni Vento

```typescript
const DIRECTION_TO_RADIANS = {
  'N':  270° (3π/2),   // Da Nord
  'NE': 315° (7π/4),   // Da Nord-Est
  'E':  0°,            // Da Est
  'SE': 45° (π/4),     // Da Sud-Est
  'S':  90° (π/2),     // Da Sud
  'SW': 135° (3π/4),   // Da Sud-Ovest
  'W':  180° (π),      // Da Ovest
  'NW': 225° (5π/4),   // Da Nord-Ovest
};
```

### 16.3 Ciclo di Vita Particella

```
1. SPAWN: Bordo upwind dell'area
2. MOVE: Direzione vento, velocità variabile
3. FADE IN: 15 frame
4. VISIBLE: Opacità fino a 0.85
5. FADE OUT: 15 frame prima di maxAge
6. RESET: Torna al bordo upwind
```

---

## 17. Geofence e No-Fly Zones

### 17.1 Geofence Globale

Definito in `zones.ts`, delimita l'area operativa:
```typescript
export const GEOFENCE_BOUNDARY: Coordinates[] = [
  { lat: HANGAR + 0.003, lng: HANGAR - 0.004 },
  { lat: HANGAR + 0.003, lng: HANGAR + 0.004 },
  { lat: HANGAR - 0.003, lng: HANGAR + 0.004 },
  { lat: HANGAR - 0.003, lng: HANGAR - 0.004 },
];
```
Visualizzato come bordo tratteggiato verde.

### 17.2 Zone Missione (Geofence Colorate)

Ogni zona ha un geofence rettangolare:
- **Fill 2D**: Opacità 35%, colore zona
- **Estrusione 3D**: 100m di altezza, opacità 25%
- **Bordo**: Tratteggiato, 3px

### 17.3 No-Fly Zones

Zone dove il drone non può entrare:
- **Fill**: Rosso (#ef4444), opacità 30%
- **Estrusione 3D**: 150m (full mode)
- **Bordo**: Rosso solido, 2px

---

## 18. Glossario Termini

| Termine | Significato |
|---------|-------------|
| **AGL** | Above Ground Level - Altitudine dal suolo |
| **RTH** | Return To Home - Rientro automatico |
| **Loiter** | Hovering su un punto mantenendo posizione GPS |
| **Geofence** | Recinto virtuale che limita l'area di volo |
| **FOV** | Field Of View - Campo visivo della camera |
| **Telemetria** | Dati in tempo reale dal drone |
| **Heading** | Direzione in cui punta il drone (0-360°) |
| **Waypoint** | Punto GPS da raggiungere |
| **Breadcrumb** | Traccia del percorso effettuato |
| **Gimbal** | Stabilizzatore camera |

---

## 19. Checklist Pre-Integrazione

Prima di collegare dati reali, verifica:

- [ ] API endpoint telemetria configurato
- [ ] API endpoint stato hangar configurato
- [ ] API endpoint dispatch missione configurato
- [ ] API endpoint comandi emergenza configurati
- [ ] Token Mapbox valido e con quota sufficiente
- [ ] Coordinate hangar corrette in `zones.ts`
- [ ] Zone missione definite con coordinate reali
- [ ] WebSocket o polling configurato per telemetria
- [ ] Gestione errori di rete implementata
- [ ] Timeout e retry logic implementata
- [ ] Autenticazione API se necessaria
- [ ] CORS configurato sul backend
- [ ] HTTPS abilitato per produzione

---

## 20. Note per NotebookLM

Questa documentazione descrive il sistema **Sentinel C2**, un'applicazione web React/TypeScript per il controllo di un drone da un hangar automatizzato.

**Punti chiave per collegare dati reali:**

1. **Telemetria**: Sostituire `mockData.ts` con chiamate API al tuo sistema
2. **Posizione**: Modificare `HANGAR_POSITION` in `zones.ts` con le coordinate reali
3. **Zone**: Aggiungere/modificare zone in `MISSION_ZONES` array
4. **Comandi**: Implementare le chiamate POST per dispatch/RTH/abort/stop

**Formato dati atteso**: Vedere sezione 4 per tutte le interfacce TypeScript

**Frequenza aggiornamenti consigliata**:
- Telemetria: 10-20 Hz (50-100ms)
- Stato hangar: 0.2 Hz (5 secondi)
- Meteo: 0.01 Hz (100 secondi)

---

*Fine Documentazione - Sentinel C2 v1.0*
