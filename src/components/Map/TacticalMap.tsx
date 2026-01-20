import { useEffect, useRef, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import { useAppStore } from '../../store/appStore';
import { HANGAR_POSITION, GEOFENCE_BOUNDARY, NO_FLY_ZONES, MISSION_ZONES } from '../../data/zones';
import { createDrone3DLayer, type Drone3DLayerType } from './Drone3DLayer';
import { 
  getBuildingPaint, 
  getBuildingEdgePaint, 
  getTerrainConfig, 
  getFogConfig,
  getSkyPaint 
} from './BuildingStyles';

// Mapbox access token
mapboxgl.accessToken = 'pk.eyJ1IjoiZ2l1bzIyIiwiYSI6ImNta2tkbDQ3azFhaG4zaHF5a3ZyaWN0MDYifQ.eGbomK50b8yQQuICG7rM5g';

export function TacticalMap() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const droneMarker = useRef<mapboxgl.Marker | null>(null);
  const drone3DLayer = useRef<Drone3DLayerType | null>(null);
  const hangarMarker = useRef<mapboxgl.Marker | null>(null);
  
  const { 
    droneTelemetry, 
    breadcrumbs,
    currentMission,
    zones,
    weather,
    mapCenter, 
    mapZoom, 
    mapBearing,
    performanceMode
  } = useAppStore();

  // Create simple drone marker element (for performance mode)
  const createSimpleDroneElement = useCallback(() => {
    const el = document.createElement('div');
    el.className = 'drone-marker-container';
    el.innerHTML = `
      <div class="drone-marker" style="
        width: 40px;
        height: 40px;
        position: relative;
      ">
        <div style="
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 50px;
          height: 50px;
          background: radial-gradient(circle, rgba(34, 197, 94, 0.4) 0%, transparent 70%);
          border-radius: 50%;
          animation: drone-pulse 2s ease-in-out infinite;
        "></div>
        <svg viewBox="0 0 24 24" fill="none" style="
          width: 40px;
          height: 40px;
          position: relative;
          z-index: 10;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));
        ">
          <path d="M12 2L4 8l8 4 8-4-8-6z" fill="#22c55e"/>
          <path d="M4 12l8 4 8-4M4 16l8 4 8-4" stroke="#22c55e" stroke-width="2" fill="none"/>
          <circle cx="12" cy="10" r="2" fill="#0a0a0f"/>
        </svg>
      </div>
    `;
    return el;
  }, []);

  // Create hangar marker element
  const createHangarElement = useCallback(() => {
    const el = document.createElement('div');
    el.innerHTML = `
      <div style="
        width: 36px;
        height: 36px;
        background: #12121a;
        border: 2px solid #3b82f6;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 15px rgba(59, 130, 246, 0.5);
      ">
        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2" style="width: 20px; height: 20px;">
          <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/>
        </svg>
      </div>
    `;
    return el;
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center: [mapCenter.lng, mapCenter.lat],
      zoom: mapZoom,
      bearing: mapBearing,
      pitch: 60,
      antialias: true
    });

    const currentMap = map.current;

    currentMap.on('load', () => {
      // ==========================================
      // TERRAIN
      // ==========================================
      currentMap.addSource('mapbox-dem', {
        type: 'raster-dem',
        url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
        tileSize: 512,
        maxzoom: 14
      });
      
      currentMap.setTerrain(getTerrainConfig(performanceMode));

      // ==========================================
      // SKY LAYER
      // ==========================================
      currentMap.addLayer({
        id: 'sky',
        type: 'sky',
        paint: getSkyPaint(performanceMode)
      });

      // ==========================================
      // FOG
      // ==========================================
      const fogConfig = getFogConfig(performanceMode);
      if (fogConfig) {
        currentMap.setFog(fogConfig);
      }

      // ==========================================
      // NAVIGATION CONTROLS
      // ==========================================
      currentMap.addControl(new mapboxgl.NavigationControl(), 'bottom-right');

      // ==========================================
      // 3D BUILDINGS
      // ==========================================
      const layers = currentMap.getStyle().layers;
      let labelLayerId: string | undefined;
      
      for (const layer of layers || []) {
        if (layer.type === 'symbol' && layer.layout && 'text-field' in layer.layout) {
          labelLayerId = layer.id;
          break;
        }
      }

      // Main 3D buildings layer
      currentMap.addLayer(
        {
          id: '3d-buildings',
          source: 'composite',
          'source-layer': 'building',
          filter: ['==', 'extrude', 'true'],
          type: 'fill-extrusion',
          minzoom: 14,
          paint: getBuildingPaint(performanceMode)
        },
        labelLayerId
      );

      // Building edges (neon effect) - only in full mode
      const edgePaint = getBuildingEdgePaint(performanceMode);
      if (edgePaint) {
        currentMap.addLayer(
          {
            id: '3d-buildings-edges',
            source: 'composite',
            'source-layer': 'building',
            filter: ['==', 'extrude', 'true'],
            type: 'line',
            minzoom: 15,
            paint: edgePaint
          },
          labelLayerId
        );
      }

      // ==========================================
      // GEOFENCE LAYER
      // ==========================================
      currentMap.addSource('geofence', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Polygon',
            coordinates: [GEOFENCE_BOUNDARY.map(c => [c.lng, c.lat])]
          }
        }
      });

      currentMap.addLayer({
        id: 'geofence-fill',
        type: 'fill',
        source: 'geofence',
        paint: {
          'fill-color': '#22c55e',
          'fill-opacity': 0.1
        }
      });

      currentMap.addLayer({
        id: 'geofence-line',
        type: 'line',
        source: 'geofence',
        paint: {
          'line-color': '#22c55e',
          'line-width': 2,
          'line-dasharray': [3, 2]
        }
      });

      // ==========================================
      // NO-FLY ZONES
      // ==========================================
      NO_FLY_ZONES.forEach(zone => {
        currentMap.addSource(`nfz-${zone.id}`, {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: { name: zone.name },
            geometry: {
              type: 'Polygon',
              coordinates: [zone.coordinates.map(c => [c.lng, c.lat])]
            }
          }
        });

        // 3D extruded no-fly zone (red column) - only in full mode
        if (!performanceMode) {
          currentMap.addLayer({
            id: `nfz-extrusion-${zone.id}`,
            type: 'fill-extrusion',
            source: `nfz-${zone.id}`,
            paint: {
              'fill-extrusion-color': '#ef4444',
              'fill-extrusion-height': 150,
              'fill-extrusion-base': 0,
              'fill-extrusion-opacity': 0.15
            }
          });
        }

        currentMap.addLayer({
          id: `nfz-fill-${zone.id}`,
          type: 'fill',
          source: `nfz-${zone.id}`,
          paint: {
            'fill-color': '#ef4444',
            'fill-opacity': 0.3
          }
        });

        currentMap.addLayer({
          id: `nfz-line-${zone.id}`,
          type: 'line',
          source: `nfz-${zone.id}`,
          paint: {
            'line-color': '#ef4444',
            'line-width': 2
          }
        });
      });

      // ==========================================
      // FLIGHT PATH PREVIEW
      // ==========================================
      currentMap.addSource('flight-path', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: []
          }
        }
      });

      currentMap.addLayer({
        id: 'flight-path-line',
        type: 'line',
        source: 'flight-path',
        paint: {
          'line-color': '#f59e0b',
          'line-width': 3,
          'line-dasharray': [4, 4],
          'line-opacity': 0.8
        }
      });

      // ==========================================
      // MISSION ZONE MARKERS
      // ==========================================
      MISSION_ZONES.forEach(zone => {
        const el = document.createElement('div');
        el.innerHTML = `
          <div style="
            width: 24px;
            height: 24px;
            background: ${zone.color}40;
            border: 2px solid ${zone.color};
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 0 10px ${zone.color}80;
          ">
            <div style="
              width: 8px;
              height: 8px;
              background: ${zone.color};
              border-radius: 50%;
            "></div>
          </div>
        `;
        
        new mapboxgl.Marker(el)
          .setLngLat([zone.position.lng, zone.position.lat])
          .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(
            `<div style="color: #0a0a0f; font-family: Inter, sans-serif;">
              <strong>${zone.name}</strong><br/>
              <small>${zone.description}</small><br/>
              <small>Alt: ${zone.altitude}m</small>
            </div>`
          ))
          .addTo(currentMap);

        // ==========================================
        // ZONE GEOFENCES (visible mission areas)
        // ==========================================
        if (zone.geofence && zone.geofence.length > 0) {
          currentMap.addSource(`zone-geofence-${zone.id}`, {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: { name: zone.name },
              geometry: {
                type: 'Polygon',
                coordinates: [zone.geofence.map(c => [c.lng, c.lat])]
              }
            }
          });

          // 3D extrusion (only in full mode) - TALL 100m columns
          // Lower opacity so drone is always visible inside
          if (!performanceMode) {
            currentMap.addLayer({
              id: `zone-geofence-extrusion-${zone.id}`,
              type: 'fill-extrusion',
              source: `zone-geofence-${zone.id}`,
              paint: {
                'fill-extrusion-color': zone.color,
                'fill-extrusion-height': 100, // Always 100m tall
                'fill-extrusion-base': 0,
                'fill-extrusion-opacity': 0.12 // Reduced from 0.25 for drone visibility
              }
            });
          }

          // Fill layer (reduced opacity for visibility)
          currentMap.addLayer({
            id: `zone-geofence-fill-${zone.id}`,
            type: 'fill',
            source: `zone-geofence-${zone.id}`,
            paint: {
              'fill-color': zone.color,
              'fill-opacity': 0.2 // Reduced from 0.35
            }
          });

          // Border line (thicker)
          currentMap.addLayer({
            id: `zone-geofence-line-${zone.id}`,
            type: 'line',
            source: `zone-geofence-${zone.id}`,
            paint: {
              'line-color': zone.color,
              'line-width': 3, // Thicker border
              'line-dasharray': [2, 2]
            }
          });
        }
      });

      // ==========================================
      // BREADCRUMBS TRAIL
      // ==========================================
      currentMap.addSource('breadcrumbs', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: []
          }
        }
      });

      currentMap.addLayer({
        id: 'breadcrumbs-line',
        type: 'line',
        source: 'breadcrumbs',
        paint: {
          'line-color': '#22c55e',
          'line-width': performanceMode ? 2 : 4,
          'line-opacity': 0.8
        }
      });

      // ==========================================
      // HANGAR MARKER
      // ==========================================
      hangarMarker.current = new mapboxgl.Marker(createHangarElement())
        .setLngLat([HANGAR_POSITION.lng, HANGAR_POSITION.lat])
        .addTo(currentMap);

      // ==========================================
      // DRONE (3D or 2D based on performance mode)
      // ==========================================
      if (!performanceMode) {
        // Full mode: 3D drone layer
        drone3DLayer.current = createDrone3DLayer({
          position: HANGAR_POSITION,
          altitude: 0,
          heading: 45
        });
        currentMap.addLayer(drone3DLayer.current);
      } else {
        // Lite mode: Simple 2D marker
        droneMarker.current = new mapboxgl.Marker({
          element: createSimpleDroneElement(),
          rotationAlignment: 'map'
        })
          .setLngLat([HANGAR_POSITION.lng, HANGAR_POSITION.lat])
          .addTo(currentMap);
      }
    });

    return () => {
      currentMap.remove();
      map.current = null;
    };
  }, []);

  // Update drone position and heading
  useEffect(() => {
    // Determine visibility and targeting state
    const isVisible = droneTelemetry.status !== 'standby' && droneTelemetry.altitude > 0.5;
    const isTargeting = droneTelemetry.status === 'hovering';
    
    if (performanceMode) {
      // Update 2D marker
      if (droneMarker.current) {
        // Hide marker when in hangar
        droneMarker.current.getElement().style.display = isVisible ? 'block' : 'none';
        
        droneMarker.current.setLngLat([
          droneTelemetry.position.lng, 
          droneTelemetry.position.lat
        ]);
        droneMarker.current.setRotation(droneTelemetry.heading);
      }
    } else {
      // Update 3D layer with visibility and targeting state
      if (drone3DLayer.current && 'updatePosition' in drone3DLayer.current) {
        (drone3DLayer.current as Drone3DLayerType & { 
          updatePosition: (pos: { lat: number; lng: number }, alt: number, hdg: number, visible?: boolean, targeting?: boolean) => void 
        }).updatePosition(
          droneTelemetry.position,
          droneTelemetry.altitude,
          droneTelemetry.heading,
          isVisible,
          isTargeting
        );
      }
    }
  }, [droneTelemetry.position, droneTelemetry.heading, droneTelemetry.altitude, droneTelemetry.status, performanceMode]);

  // Update breadcrumbs trail
  useEffect(() => {
    if (!map.current) return;
    
    const source = map.current.getSource('breadcrumbs') as mapboxgl.GeoJSONSource;
    if (!source) return;

    source.setData({
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: breadcrumbs.map(b => [b.position.lng, b.position.lat])
      }
    });
  }, [breadcrumbs]);

  // Update flight path preview
  useEffect(() => {
    if (!map.current || !currentMission) return;
    
    const source = map.current.getSource('flight-path') as mapboxgl.GeoJSONSource;
    if (!source) return;

    const targetZone = zones.find(z => z.id === currentMission.zoneId);
    if (!targetZone) return;

    source.setData({
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: [
          [droneTelemetry.position.lng, droneTelemetry.position.lat],
          [targetZone.position.lng, targetZone.position.lat]
        ]
      }
    });
  }, [currentMission, droneTelemetry.position, zones]);

  return (
    <div 
      ref={mapContainer} 
      className="absolute inset-0 w-full h-full"
      style={{ background: '#0a0a0f' }}
    />
  );
}
