import { useEffect, useRef, useCallback } from 'react';
import { useAppStore } from '../store/appStore';
import { HANGAR_POSITION, MISSION_ZONES } from '../data/zones';
import type { Coordinates } from '../types';

// Calculate distance between two coordinates (in meters)
function haversineDistance(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371000; // Earth radius in meters
  const dLat = (coord2.lat - coord1.lat) * Math.PI / 180;
  const dLng = (coord2.lng - coord1.lng) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(coord1.lat * Math.PI / 180) * Math.cos(coord2.lat * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Calculate bearing between two coordinates
function calculateBearing(from: Coordinates, to: Coordinates): number {
  const dLng = (to.lng - from.lng) * Math.PI / 180;
  const lat1 = from.lat * Math.PI / 180;
  const lat2 = to.lat * Math.PI / 180;
  
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  
  let bearing = Math.atan2(y, x) * 180 / Math.PI;
  return (bearing + 360) % 360;
}

// Smooth interpolation (lerp) for numbers
function lerp(current: number, target: number, factor: number): number {
  return current + (target - current) * factor;
}

// Smooth interpolation for coordinates
function lerpCoords(current: Coordinates, target: Coordinates, factor: number): Coordinates {
  return {
    lat: lerp(current.lat, target.lat, factor),
    lng: lerp(current.lng, target.lng, factor)
  };
}

// Smooth angle interpolation (handles 360° wraparound)
function lerpAngle(current: number, target: number, factor: number): number {
  let diff = target - current;
  // Handle wraparound
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return (current + diff * factor + 360) % 360;
}

// Ease-in-out function for smoother motion
function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function useFlightSimulation() {
  const { 
    demoMode,
    updateTelemetry,
    addBreadcrumb,
    updateHangarStatus,
    addSystemMessage
  } = useAppStore();

  const animationRef = useRef<number | null>(null);
  const flightPhaseRef = useRef<'takeoff' | 'transit' | 'loiter' | 'return' | 'landing' | 'idle'>('idle');
  const targetPositionRef = useRef<Coordinates | null>(null);
  const loiterTimeRef = useRef<number>(0);
  const flightStartTimeRef = useRef<number>(0);
  
  // Smooth interpolation state
  const smoothPositionRef = useRef<Coordinates | null>(null);
  const smoothHeadingRef = useRef<number>(0);
  const smoothAltitudeRef = useRef<number>(0);
  const breadcrumbTimerRef = useRef<number>(0);

  // Main simulation loop - runs at 50ms intervals for smoother motion
  const simulationTick = useCallback(() => {
    if (!demoMode) return;

    const state = useAppStore.getState();
    const { droneTelemetry: telemetry, currentMission: mission } = state;

    const smoothFactor = 0.08; // Smooth interpolation factor (lower = smoother)
    const deltaTime = 0.1; // 100ms tick

    // Initialize smooth refs if needed
    if (!smoothPositionRef.current) {
      smoothPositionRef.current = telemetry.position;
      smoothHeadingRef.current = telemetry.heading;
      smoothAltitudeRef.current = telemetry.altitude;
    }

    // If no mission, drone is idle at hangar
    if (!mission || mission.status === 'completed' || mission.status === 'aborted') {
      if (flightPhaseRef.current !== 'idle' && telemetry.status !== 'standby') {
        // Reset to standby with smooth landing
        const smoothPos = lerpCoords(smoothPositionRef.current, HANGAR_POSITION, smoothFactor);
        smoothPositionRef.current = smoothPos;
        
        updateTelemetry({
          status: 'standby',
          position: smoothPos,
          altitude: 0,
          speed: 0,
          verticalSpeed: 0,
          armed: false
        });
        updateHangarStatus({
          roofStatus: 'closed',
          dronePresent: true,
          chargingStatus: 'charging'
        });
        flightPhaseRef.current = 'idle';
      }
      return;
    }

    const zone = MISSION_ZONES.find(z => z.id === mission.zoneId);
    if (!zone) return;

    const now = Date.now();

    // Handle different flight phases with smooth motion
    switch (telemetry.status) {
      case 'arming':
        // Wait for roof to open
        break;

      case 'takeoff':
        flightPhaseRef.current = 'takeoff';
        targetPositionRef.current = zone.position;
        flightStartTimeRef.current = now;
        
        // Smooth altitude increase
        const targetTakeoffAlt = 10;
        smoothAltitudeRef.current = lerp(smoothAltitudeRef.current, targetTakeoffAlt, smoothFactor * 1.5);
        
        if (smoothAltitudeRef.current < targetTakeoffAlt - 0.5) {
          updateTelemetry({
            altitude: smoothAltitudeRef.current,
            verticalSpeed: 2,
            speed: 0
          });
        } else {
          updateTelemetry({
            status: 'flying',
            altitude: targetTakeoffAlt,
            verticalSpeed: 0
          });
          addSystemMessage({ type: 'info', message: `In volo verso ${zone.name}` });
        }
        break;

      case 'flying':
        flightPhaseRef.current = 'transit';
        
        if (targetPositionRef.current) {
          const target = targetPositionRef.current;
          const distance = haversineDistance(smoothPositionRef.current!, target);
          const bearing = calculateBearing(smoothPositionRef.current!, target);
          
          // Speed based on distance (slow down when approaching)
          // 18 m/s = 65 km/h (target range: 60-70 km/h)
          const baseSpeed = 18; // m/s (~65 km/h)
          const speedMultiplier = Math.min(distance / 50, 1); // Slow down within 50m
          const speed = baseSpeed * easeInOut(speedMultiplier);
          
          if (distance > 3) {
            // Calculate raw target position
            const moveDistance = speed * deltaTime;
            const t = Math.min(moveDistance / distance, 1); // Allow full move
            const rawTargetPos: Coordinates = {
              lat: smoothPositionRef.current!.lat + (target.lat - smoothPositionRef.current!.lat) * t,
              lng: smoothPositionRef.current!.lng + (target.lng - smoothPositionRef.current!.lng) * t
            };
            
            // DIRECT UPDATE: No smoothing/lerp for position to ensure true speed
            const newPos = rawTargetPos;
            smoothPositionRef.current = newPos;
            
            // Smooth heading transition
            smoothHeadingRef.current = lerpAngle(smoothHeadingRef.current, bearing, smoothFactor * 1.5);
            
            // Smooth altitude transition
            const altDiff = zone.altitude - smoothAltitudeRef.current;
            smoothAltitudeRef.current = lerp(smoothAltitudeRef.current, zone.altitude, smoothFactor);
            
            updateTelemetry({
              position: newPos,
              altitude: smoothAltitudeRef.current,
              heading: smoothHeadingRef.current,
              speed: speed,
              verticalSpeed: altDiff > 0.5 ? 1.5 : altDiff < -0.5 ? -1.5 : 0,
              distanceToHome: haversineDistance(newPos, HANGAR_POSITION)
            });
            
            // Add breadcrumb every 500ms
            breadcrumbTimerRef.current += deltaTime * 1000;
            if (breadcrumbTimerRef.current > 500) {
              addBreadcrumb({ position: newPos, timestamp: now });
              breadcrumbTimerRef.current = 0;
            }
            
            // Drain battery slowly
            const newBattery = Math.max(telemetry.batteryPercent - 0.005, 0);
            updateTelemetry({
              batteryPercent: newBattery,
              batteryVoltage: 14.8 + (newBattery / 100) * 2
            });
          } else {
            // Arrived at zone - start loitering
            smoothPositionRef.current = target;
            updateTelemetry({
              status: 'hovering',
              speed: 0,
              verticalSpeed: 0,
              position: target,
              altitude: zone.altitude
            });
            loiterTimeRef.current = now;
            addSystemMessage({ type: 'success', message: `Arrivato a ${zone.name} - Sorveglianza attiva` });
          }
        }
        break;

      case 'hovering':
        flightPhaseRef.current = 'loiter';
        
        // Check if loiter time is complete
        if (now - loiterTimeRef.current > zone.loiterTime * 1000) {
          targetPositionRef.current = HANGAR_POSITION;
          updateTelemetry({
            status: 'returning',
            flightMode: 'RTL'
          });
          addSystemMessage({ type: 'info', message: 'Sorveglianza completata - Rientro alla base' });
        } else {
          // Gentle hovering motion (very subtle)
          const wobbleAmount = 0.000002;
          const wobbleX = Math.sin(now * 0.001) * wobbleAmount;
          const wobbleY = Math.cos(now * 0.0012) * wobbleAmount;
          
          smoothPositionRef.current = {
            lat: zone.position.lat + wobbleX,
            lng: zone.position.lng + wobbleY
          };
          
          // Slow heading rotation while scanning
          smoothHeadingRef.current = (smoothHeadingRef.current + 3 * deltaTime) % 360;
          
          updateTelemetry({
            position: smoothPositionRef.current,
            heading: smoothHeadingRef.current
          });
        }
        break;

      case 'returning':
        flightPhaseRef.current = 'return';
        
        const distToHome = haversineDistance(smoothPositionRef.current!, HANGAR_POSITION);
        const bearingHome = calculateBearing(smoothPositionRef.current!, HANGAR_POSITION);
        
        if (distToHome > 2) {
          // 19 m/s = 68 km/h for faster return
          const returnSpeed = 19; // m/s (~68 km/h)
          const speedMult = Math.min(distToHome / 30, 1);
          const speed = returnSpeed * easeInOut(speedMult);
          
          const moveDistance = speed * deltaTime;
          const t = Math.min(moveDistance / distToHome, 1);
          const rawTargetPos: Coordinates = {
            lat: smoothPositionRef.current!.lat + (HANGAR_POSITION.lat - smoothPositionRef.current!.lat) * t,
            lng: smoothPositionRef.current!.lng + (HANGAR_POSITION.lng - smoothPositionRef.current!.lng) * t
          };
          
          const newPos = rawTargetPos;
          smoothPositionRef.current = newPos;
          smoothHeadingRef.current = lerpAngle(smoothHeadingRef.current, bearingHome, smoothFactor * 1.5);
          
          updateTelemetry({
            position: newPos,
            heading: smoothHeadingRef.current,
            speed: speed,
            distanceToHome: haversineDistance(newPos, HANGAR_POSITION)
          });
          
          breadcrumbTimerRef.current += deltaTime * 1000;
          if (breadcrumbTimerRef.current > 500) {
            addBreadcrumb({ position: newPos, timestamp: now });
            breadcrumbTimerRef.current = 0;
          }
        } else {
          // Start landing
          smoothPositionRef.current = HANGAR_POSITION;
          updateTelemetry({
            status: 'landing',
            position: HANGAR_POSITION,
            speed: 0,
            flightMode: 'LAND'
          });
          addSystemMessage({ type: 'info', message: 'Atterraggio in corso...' });
        }
        break;

      case 'landing':
        flightPhaseRef.current = 'landing';
        
        // Smooth descent
        const targetLandAlt = 0;
        smoothAltitudeRef.current = lerp(smoothAltitudeRef.current, targetLandAlt, smoothFactor);
        
        if (smoothAltitudeRef.current > 0.3) {
          updateTelemetry({
            altitude: smoothAltitudeRef.current,
            verticalSpeed: -1.5
          });
        } else {
          // Landed
          updateTelemetry({
            status: 'landed',
            altitude: 0,
            verticalSpeed: 0,
            armed: false
          });
          updateHangarStatus({ roofStatus: 'closing' });
          addSystemMessage({ type: 'success', message: 'Drone atterrato - Missione completata' });
          
          // Complete mission
          useAppStore.setState(state => ({
            currentMission: state.currentMission 
              ? { ...state.currentMission, status: 'completed', endTime: now }
              : null,
            missionHistory: state.currentMission 
              ? [...state.missionHistory, { ...state.currentMission, status: 'completed', endTime: now }]
              : state.missionHistory
          }));
          
          // Close roof after delay
          setTimeout(() => {
            updateHangarStatus({ 
              roofStatus: 'closed',
              dronePresent: true,
              chargingStatus: 'charging'
            });
          }, 3000);
        }
        break;

      case 'landed':
        // Transition back to standby after landing
        setTimeout(() => {
          updateTelemetry({ status: 'standby' });
          flightPhaseRef.current = 'idle';
          smoothPositionRef.current = null; // Reset for next flight
        }, 2000);
        break;

      case 'emergency':
        // Emergency landing - fast but still smooth descent
        smoothAltitudeRef.current = lerp(smoothAltitudeRef.current, 0, smoothFactor * 3);
        
        if (smoothAltitudeRef.current > 0.5) {
          updateTelemetry({
            altitude: smoothAltitudeRef.current,
            verticalSpeed: -3,
            speed: 0
          });
        } else {
          updateTelemetry({
            status: 'landed',
            altitude: 0,
            verticalSpeed: 0,
            armed: false
          });
          addSystemMessage({ type: 'warning', message: 'Atterraggio di emergenza completato' });
        }
        break;
    }
  }, [demoMode, updateTelemetry, addBreadcrumb, updateHangarStatus, addSystemMessage]);

  // Start/stop simulation loop - 50ms for smoother updates
  useEffect(() => {
    if (!demoMode) {
      if (animationRef.current) {
        clearInterval(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    // 100ms interval for smoother motion (10 fps simulation, rendered at 60fps)
    animationRef.current = window.setInterval(simulationTick, 100);

    return () => {
      if (animationRef.current) {
        clearInterval(animationRef.current);
      }
    };
  }, [demoMode, simulationTick]);

  return { isSimulating: demoMode };
}
