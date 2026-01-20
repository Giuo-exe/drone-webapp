# Sentinel C2 - Configurazione Zone Missione

Questo documento descrive come configurare le zone di missione per il tuo hangar.

---

## Posizione Hangar Attuale

```
Latitudine:  43.8600348186759
Longitudine: 11.076284759350436
Località:    Toscana, Italia
```

Per modificare, edita `src/data/zones.ts`:
```typescript
export const HANGAR_POSITION: Coordinates = {
  lat: 43.8600348186759,  // ← Modifica qui
  lng: 11.076284759350436  // ← Modifica qui
};
```

---

## Zone Missione Configurate

### Zone Relative all'Hangar

Queste zone usano offset relativi dalla posizione dell'hangar:

| # | ID | Nome | Offset Lat | Offset Lng | Area | Alt | Colore |
|---|-----|------|------------|------------|------|-----|--------|
| 1 | zone-cancello | Zona Cancello | +0.0012 | +0.0008 | 25x25m | 25m | #3b82f6 (Blu) |
| 2 | zone-magazzino | Zona Magazzino | -0.0008 | +0.0015 | 30x30m | 30m | #8b5cf6 (Viola) |
| 3 | zone-perimetro | Zona Perimetro | +0.0018 | -0.0012 | 40x40m | 40m | #06b6d4 (Cyan) |
| 4 | zone-parcheggio | Zona Parcheggio | -0.0015 | -0.0010 | 35x25m | 25m | #f59e0b (Ambra) |
| 5 | zone-edificio | Zona Edificio | +0.0005 | -0.0020 | 30x30m | 35m | #ec4899 (Rosa) |
| 6 | zone-carico | Zona Carico | -0.0020 | +0.0005 | 25x20m | 20m | #10b981 (Verde) |

**Nota**: Un offset di 0.001° ≈ 111 metri in latitudine, ~80 metri in longitudine.

### Zone con Coordinate Assolute

Queste zone hanno coordinate GPS specifiche:

| # | ID | Nome | Latitudine | Longitudine | Area | Alt | Colore |
|---|-----|------|------------|-------------|------|-----|--------|
| 7 | zone-fisthio | Rompi il cazzo a Fisthio | 43.87053 | 11.12350 | 30x30m | 30m | #3b82f6 (Blu) |
| 8 | zone-leo | Rompi il cazzo a Leo | 43.88544374497149 | 11.072750469341454 | 20x20m | 25m | #f97316 (Arancio) |

---

## Come Aggiungere una Nuova Zona

### Passo 1: Ottieni le Coordinate

**Opzione A - Google Maps:**
1. Vai su maps.google.com
2. Click destro sul punto desiderato
3. Clicca sulle coordinate che appaiono
4. Le coordinate vengono copiate negli appunti

**Opzione B - Conversione da Gradi-Minuti-Secondi:**
```
Formato: 43°52'13.9"N 11°07'24.6"E

Conversione:
Lat = 43 + (52/60) + (13.9/3600) = 43.87053
Lng = 11 + (7/60) + (24.6/3600) = 11.12350
```

### Passo 2: Scegli Parametri

| Parametro | Descrizione | Range Consigliato |
|-----------|-------------|-------------------|
| altitude | Altezza di volo sulla zona | 15-50 metri |
| loiterTime | Tempo di sorveglianza | 30-120 secondi |
| color | Colore visualizzazione | Hex color (#RRGGBB) |
| geofence size | Dimensione area | 10-50 metri |

### Passo 3: Aggiungi al Codice

Apri `src/data/zones.ts` e aggiungi all'array `MISSION_ZONES`:

```typescript
{
  id: 'zone-mia-nuova-zona',           // ID univoco (no spazi)
  name: 'Nome Visibile',               // Nome mostrato nell'UI
  description: 'Descrizione breve',    // Sotto il nome
  icon: 'target',                      // Icona (vedi lista sotto)
  position: {
    lat: 43.XXXXXX,                    // Latitudine
    lng: 11.XXXXXX                     // Longitudine
  },
  altitude: 30,                        // Metri
  loiterTime: 60,                      // Secondi
  color: '#ef4444',                    // Colore HEX
  geofence: createGeofence(
    { lat: 43.XXXXXX, lng: 11.XXXXXX },
    30, 30                             // Larghezza x Altezza in metri
  )
}
```

### Passo 4: Aggiungi Icona (se nuova)

Se usi una nuova icona, aggiungila in `src/components/Sidebar/MissionPanel.tsx`:

```typescript
import { Target, Home, Flag } from 'lucide-react'; // Aggiungi import

const iconMap = {
  // ... icone esistenti
  'target': Target,
  'home': Home,
  'flag': Flag
};
```

Icone disponibili da Lucide: https://lucide.dev/icons/

---

## Icone Disponibili

| ID | Icona | Uso Consigliato |
|----|-------|-----------------|
| door-open | 🚪 | Ingressi, cancelli |
| warehouse | 🏭 | Magazzini, depositi |
| scan | 📡 | Perimetri, aree scanner |
| car | 🚗 | Parcheggi, aree veicoli |
| building-2 | 🏢 | Edifici, strutture |
| truck | 🚚 | Zone carico/scarico |
| target | 🎯 | Target specifici |

---

## Colori Consigliati

| Colore | HEX | Uso |
|--------|-----|-----|
| Blu | #3b82f6 | Zone standard |
| Verde | #22c55e | Zone sicure |
| Giallo | #eab308 | Zone attenzione |
| Arancio | #f97316 | Zone prioritarie |
| Rosso | #ef4444 | Zone critiche |
| Viola | #8b5cf6 | Zone speciali |
| Cyan | #06b6d4 | Zone perimetro |
| Rosa | #ec4899 | Zone alternate |

---

## Geofence Boundary (Limite Operativo)

Il geofence globale definisce l'area massima operativa:

```typescript
export const GEOFENCE_BOUNDARY: Coordinates[] = [
  { lat: HANGAR_POSITION.lat + 0.003, lng: HANGAR_POSITION.lng - 0.004 },
  { lat: HANGAR_POSITION.lat + 0.003, lng: HANGAR_POSITION.lng + 0.004 },
  { lat: HANGAR_POSITION.lat - 0.003, lng: HANGAR_POSITION.lng + 0.004 },
  { lat: HANGAR_POSITION.lat - 0.003, lng: HANGAR_POSITION.lng - 0.004 },
];
```

Questo crea un rettangolo di circa:
- **Nord-Sud**: ~666 metri (0.006°)
- **Est-Ovest**: ~640 metri (0.008°)

Per modificare, cambia gli offset.

---

## No-Fly Zones

Aree dove il drone non deve entrare:

```typescript
export const NO_FLY_ZONES = [
  {
    id: 'nfz-residenziale',
    name: 'Zona Residenziale',
    coordinates: [
      { lat: 43.8625, lng: 11.0788 },
      { lat: 43.8625, lng: 11.0798 },
      { lat: 43.8615, lng: 11.0798 },
      { lat: 43.8615, lng: 11.0788 },
    ]
  },
  // Aggiungi altre no-fly zones qui
];
```

---

## Calcolo Distanze

### Formula Haversine (usata nel codice)

```typescript
function haversineDistance(coord1, coord2) {
  const R = 6371000; // Raggio Terra in metri
  const dLat = (coord2.lat - coord1.lat) * Math.PI / 180;
  const dLng = (coord2.lng - coord1.lng) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(coord1.lat * Math.PI/180) * Math.cos(coord2.lat * Math.PI/180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distanza in metri
}
```

### Approssimazioni Utili (a lat ~43.86°)

| Offset | Distanza Approssimata |
|--------|----------------------|
| 0.00001° lat | ~1.11 m |
| 0.0001° lat | ~11.1 m |
| 0.001° lat | ~111 m |
| 0.01° lat | ~1.11 km |
| 0.00001° lng | ~0.80 m |
| 0.0001° lng | ~8.0 m |
| 0.001° lng | ~80 m |
| 0.01° lng | ~800 m |

---

## Esempio Completo: Aggiungere Zona "Casa del Vicino"

```typescript
// In src/data/zones.ts, aggiungi all'array MISSION_ZONES:

{
  id: 'zone-vicino',
  name: 'Casa del Vicino',
  description: 'Sorveglianza proprietà confinante',
  icon: 'home',
  position: {
    lat: 43.8612,
    lng: 11.0771
  },
  altitude: 25,
  loiterTime: 45,
  color: '#8b5cf6',
  geofence: createGeofence(
    { lat: 43.8612, lng: 11.0771 },
    20, 25  // 20m x 25m
  )
}
```

Poi in `MissionPanel.tsx`:
```typescript
import { Home } from 'lucide-react';

const iconMap = {
  // ... esistenti
  'home': Home
};
```

---

*Configurazione Zone - Sentinel C2 v1.0*
