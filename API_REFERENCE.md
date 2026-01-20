# Sentinel C2 - API Reference

Questo documento descrive le API necessarie per collegare Sentinel C2 a un hangar drone reale.

---

## Endpoints Richiesti

### 1. GET /api/telemetry

**Frequenza consigliata**: 10-20 Hz (ogni 50-100ms)

**Response Body**:
```json
{
  "position": {
    "lat": 43.8601234,
    "lng": 11.0762345
  },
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

**Valori status possibili**: `standby`, `arming`, `armed`, `takeoff`, `flying`, `hovering`, `returning`, `landing`, `landed`, `emergency`

**Valori flightMode possibili**: `STABILIZE`, `ALT_HOLD`, `LOITER`, `AUTO`, `GUIDED`, `RTL`, `LAND`

---

### 2. GET /api/hangar/status

**Frequenza consigliata**: 0.2 Hz (ogni 5 secondi)

**Response Body**:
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

**Valori roofStatus possibili**: `open`, `closed`, `opening`, `closing`, `error`

**Valori chargingStatus possibili**: `charging`, `charged`, `not_charging`, `error`

---

### 3. GET /api/weather

**Frequenza consigliata**: 0.01 Hz (ogni 100 secondi)

**Response Body**:
```json
{
  "temperature": 18.5,
  "humidity": 65,
  "windSpeed": 12,
  "windDirection": "NW",
  "precipitation": 0,
  "visibility": 10,
  "conditions": "clear",
  "updatedAt": 1737312000000
}
```

**Valori windDirection possibili**: `N`, `NE`, `E`, `SE`, `S`, `SW`, `W`, `NW`

**Valori conditions possibili**: `clear`, `cloudy`, `rain`, `storm`, `fog`

---

### 4. POST /api/mission/dispatch

**Scopo**: Inviare drone a una destinazione

**Request Body**:
```json
{
  "targetLat": 43.87053,
  "targetLng": 11.12350,
  "altitude": 30,
  "loiterTime": 60,
  "zoneId": "zone-fisthio",
  "zoneName": "Rompi il cazzo a Fisthio"
}
```

**Response Body (successo)**:
```json
{
  "success": true,
  "missionId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "accepted",
  "estimatedFlightTime": 120,
  "estimatedArrival": 1737312120000
}
```

**Response Body (errore)**:
```json
{
  "success": false,
  "error": "DRONE_NOT_READY",
  "message": "Drone is not in standby status"
}
```

**Codici errore possibili**:
- `DRONE_NOT_READY`: Drone non in standby
- `BATTERY_LOW`: Batteria insufficiente
- `WEATHER_UNSAFE`: Condizioni meteo non sicure
- `ROOF_ERROR`: Problema con il tetto hangar
- `GPS_NO_FIX`: Nessun fix GPS
- `TARGET_OUT_OF_RANGE`: Destinazione fuori dal geofence

---

### 5. POST /api/command/rth

**Scopo**: Return To Home - Richiama drone all'hangar

**Request Body**: Vuoto o `{}`

**Response Body**:
```json
{
  "success": true,
  "command": "RTH",
  "acknowledged": true,
  "timestamp": 1737312000000
}
```

---

### 6. POST /api/command/abort

**Scopo**: Interrompe missione corrente (drone rimane in hovering)

**Request Body**: Vuoto o `{}`

**Response Body**:
```json
{
  "success": true,
  "command": "ABORT",
  "acknowledged": true,
  "previousMissionId": "550e8400-e29b-41d4-a716-446655440000"
}
```

---

### 7. POST /api/command/land

**Scopo**: Atterraggio immediato di emergenza nella posizione corrente

**Request Body**: Vuoto o `{}`

**Response Body**:
```json
{
  "success": true,
  "command": "EMERGENCY_LAND",
  "acknowledged": true,
  "landingPosition": {
    "lat": 43.8612345,
    "lng": 11.0756789
  }
}
```

---

### 8. POST /api/hangar/roof

**Scopo**: Controllo manuale tetto hangar

**Request Body**:
```json
{
  "action": "open"
}
```

**Valori action possibili**: `open`, `close`, `stop`

**Response Body**:
```json
{
  "success": true,
  "roofStatus": "opening",
  "estimatedTime": 15
}
```

---

## WebSocket Alternative

Per telemetria real-time, si consiglia WebSocket:

### Connessione
```
wss://your-hangar.com/ws/telemetry
```

### Messaggi dal Server

**Telemetria (10-20 Hz)**:
```json
{
  "type": "telemetry",
  "data": { /* stesso formato GET /api/telemetry */ }
}
```

**Stato Hangar (0.2 Hz)**:
```json
{
  "type": "hangar_status",
  "data": { /* stesso formato GET /api/hangar/status */ }
}
```

**Eventi Missione**:
```json
{
  "type": "mission_event",
  "event": "ARRIVED_AT_ZONE",
  "missionId": "550e8400-e29b-41d4-a716-446655440000",
  "zoneId": "zone-fisthio",
  "timestamp": 1737312000000
}
```

**Eventi possibili**: `MISSION_STARTED`, `TAKEOFF_COMPLETE`, `ARRIVED_AT_ZONE`, `LOITER_COMPLETE`, `RETURNING`, `LANDING`, `MISSION_COMPLETE`, `MISSION_ABORTED`, `EMERGENCY`

---

## Autenticazione (Opzionale)

Se richiesta autenticazione, usare header:

```
Authorization: Bearer <token>
```

O API key:

```
X-API-Key: <your-api-key>
```

---

## Codici HTTP

| Codice | Significato |
|--------|-------------|
| 200 | Successo |
| 201 | Creato (missione avviata) |
| 400 | Bad Request (parametri mancanti) |
| 401 | Non autorizzato |
| 403 | Forbidden (azione non permessa) |
| 404 | Risorsa non trovata |
| 409 | Conflitto (es. missione già in corso) |
| 500 | Errore server |
| 503 | Servizio non disponibile (drone offline) |

---

## Rate Limits Consigliati

| Endpoint | Limite |
|----------|--------|
| GET /api/telemetry | 100 req/s |
| GET /api/hangar/status | 10 req/s |
| GET /api/weather | 1 req/s |
| POST /api/mission/* | 1 req/5s |
| POST /api/command/* | 10 req/s |

---

## Esempio Implementazione Client

```typescript
// src/services/droneApi.ts

const API_BASE = 'https://your-hangar.com/api';

export async function fetchTelemetry(): Promise<DroneTelemetry> {
  const response = await fetch(`${API_BASE}/telemetry`);
  if (!response.ok) throw new Error('Failed to fetch telemetry');
  return response.json();
}

export async function fetchHangarStatus(): Promise<HangarStatus> {
  const response = await fetch(`${API_BASE}/hangar/status`);
  if (!response.ok) throw new Error('Failed to fetch hangar status');
  return response.json();
}

export async function dispatchMission(zone: MissionZone): Promise<{ missionId: string }> {
  const response = await fetch(`${API_BASE}/mission/dispatch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      targetLat: zone.position.lat,
      targetLng: zone.position.lng,
      altitude: zone.altitude,
      loiterTime: zone.loiterTime,
      zoneId: zone.id,
      zoneName: zone.name
    })
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to dispatch mission');
  }
  return response.json();
}

export async function returnToHome(): Promise<void> {
  const response = await fetch(`${API_BASE}/command/rth`, { method: 'POST' });
  if (!response.ok) throw new Error('RTH command failed');
}

export async function abortMission(): Promise<void> {
  const response = await fetch(`${API_BASE}/command/abort`, { method: 'POST' });
  if (!response.ok) throw new Error('Abort command failed');
}

export async function emergencyLand(): Promise<void> {
  const response = await fetch(`${API_BASE}/command/land`, { method: 'POST' });
  if (!response.ok) throw new Error('Emergency land command failed');
}
```

---

## Esempio WebSocket Client

```typescript
// src/services/telemetrySocket.ts

let ws: WebSocket | null = null;

export function connectTelemetry(
  onTelemetry: (data: DroneTelemetry) => void,
  onHangarStatus: (data: HangarStatus) => void,
  onMissionEvent: (event: MissionEvent) => void
) {
  ws = new WebSocket('wss://your-hangar.com/ws/telemetry');
  
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    
    switch (message.type) {
      case 'telemetry':
        onTelemetry(message.data);
        break;
      case 'hangar_status':
        onHangarStatus(message.data);
        break;
      case 'mission_event':
        onMissionEvent(message);
        break;
    }
  };
  
  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };
  
  ws.onclose = () => {
    // Reconnect after 5 seconds
    setTimeout(() => connectTelemetry(onTelemetry, onHangarStatus, onMissionEvent), 5000);
  };
}

export function disconnectTelemetry() {
  if (ws) {
    ws.close();
    ws = null;
  }
}
```

---

*API Reference - Sentinel C2 v1.0*
