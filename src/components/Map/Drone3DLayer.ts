import * as THREE from 'three';
import mapboxgl from 'mapbox-gl';
import type { Coordinates } from '../../types';

interface DroneLayerParams {
  position: Coordinates;
  altitude: number;
  heading: number;
}

// Create "The Sims" style marker cone above drone - celeste/cyan, wavy
function createSimsMarkerCone(): THREE.Group {
  const markerGroup = new THREE.Group();

  // Main cone pointing down (like The Sims plumbob but cone)
  const coneGeometry = new THREE.ConeGeometry(1.5, 4, 4); // Diamond-like with 4 sides
  const coneMaterial = new THREE.MeshBasicMaterial({
    color: 0x22d3ee, // Celeste/Cyan
    transparent: true,
    opacity: 0.7,
    side: THREE.DoubleSide,
  });
  const cone = new THREE.Mesh(coneGeometry, coneMaterial);
  cone.rotation.x = Math.PI; // Point downward
  cone.position.y = 8; // Above the drone
  cone.name = 'sims-cone';
  markerGroup.add(cone);

  // Inner glow cone (brighter, smaller)
  const innerConeGeometry = new THREE.ConeGeometry(0.8, 3, 4);
  const innerConeMaterial = new THREE.MeshBasicMaterial({
    color: 0x67e8f9, // Lighter cyan
    transparent: true,
    opacity: 0.9,
  });
  const innerCone = new THREE.Mesh(innerConeGeometry, innerConeMaterial);
  innerCone.rotation.x = Math.PI;
  innerCone.position.y = 8;
  innerCone.name = 'sims-cone-inner';
  markerGroup.add(innerCone);

  // Rotating rings around the cone
  const ringHeights = [6, 8, 10];
  ringHeights.forEach((height, index) => {
    const ringGeometry = new THREE.TorusGeometry(1.2 - index * 0.25, 0.08, 8, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.6 - index * 0.15,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = height;
    ring.name = `sims-ring-${index}`;
    markerGroup.add(ring);
  });

  // Vertical beam of light going up
  const beamGeometry = new THREE.CylinderGeometry(0.15, 0.15, 15, 8);
  const beamMaterial = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.3,
  });
  const beam = new THREE.Mesh(beamGeometry, beamMaterial);
  beam.position.y = 12;
  beam.name = 'sims-beam';
  markerGroup.add(beam);

  // Top sparkle/diamond
  const sparkleGeometry = new THREE.OctahedronGeometry(0.5, 0);
  const sparkleMaterial = new THREE.MeshBasicMaterial({
    color: 0xa5f3fc, // Very light cyan
    transparent: true,
    opacity: 0.9,
  });
  const sparkle = new THREE.Mesh(sparkleGeometry, sparkleMaterial);
  sparkle.position.y = 20;
  sparkle.name = 'sims-sparkle';
  markerGroup.add(sparkle);

  return markerGroup;
}

// Create white drone model (~10x10 meters) with enhanced details
function createDroneModel(): THREE.Group {
  const drone = new THREE.Group();

  // Materials - White/light gray scheme
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.3,
    roughness: 0.4,
  });

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: 0xe5e7eb,
    metalness: 0.4,
    roughness: 0.5,
  });

  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    metalness: 0.3,
    roughness: 0.5,
  });

  const rotorMaterial = new THREE.MeshStandardMaterial({
    color: 0x374151,
    metalness: 0.5,
    roughness: 0.3,
    side: THREE.DoubleSide,
  });

  const ledRedMaterial = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0.9,
  });

  const ledGreenMaterial = new THREE.MeshBasicMaterial({
    color: 0x22c55e,
    transparent: true,
    opacity: 0.9,
  });

  const ledBlueMaterial = new THREE.MeshBasicMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.9,
  });

  const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    metalness: 0.8,
    roughness: 0.2,
  });

  const solarMaterial = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    metalness: 0.85,
    roughness: 0.15,
  });

  // Central body - scaled for 10m drone
  const bodyGeometry = new THREE.BoxGeometry(1.2, 0.35, 1.2);
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.position.y = 0.18;
  drone.add(body);

  // Top cover
  const topGeometry = new THREE.BoxGeometry(0.9, 0.15, 0.9);
  const top = new THREE.Mesh(topGeometry, accentMaterial);
  top.position.y = 0.45;
  drone.add(top);

  // === NEW: Solar panel on top ===
  const solarGeometry = new THREE.BoxGeometry(0.7, 0.03, 0.5);
  const solarPanel = new THREE.Mesh(solarGeometry, solarMaterial);
  solarPanel.position.set(0, 0.54, 0);
  drone.add(solarPanel);

  // Solar cell lines
  const cellMaterial = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  for (let i = -2; i <= 2; i++) {
    const cell = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.035, 0.012),
      cellMaterial
    );
    cell.position.set(0, 0.545, i * 0.09);
    drone.add(cell);
  }

  // === NEW: GPS Antenna ===
  const gpsAntennaGeometry = new THREE.CylinderGeometry(0.04, 0.04, 0.35, 8);
  const gpsAntenna = new THREE.Mesh(gpsAntennaGeometry, frameMaterial);
  gpsAntenna.position.set(0, 0.72, -0.2);
  drone.add(gpsAntenna);

  const gpsTopGeometry = new THREE.SphereGeometry(0.07, 12, 12);
  const gpsTop = new THREE.Mesh(gpsTopGeometry, accentMaterial);
  gpsTop.position.set(0, 0.92, -0.2);
  drone.add(gpsTop);

  // === NEW: 360 Camera on top ===
  const cam360Geometry = new THREE.SphereGeometry(0.1, 16, 16);
  const cam360 = new THREE.Mesh(cam360Geometry, darkMaterial);
  cam360.position.set(0, 0.58, 0.25);
  drone.add(cam360);

  // 360 camera ring
  const cam360Ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.018, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.7 })
  );
  cam360Ring.rotation.x = Math.PI / 2;
  cam360Ring.position.copy(cam360.position);
  cam360Ring.name = 'cam360-ring';
  drone.add(cam360Ring);

  // === NEW: Front ultrasonic sensors ===
  const sensorGeometry = new THREE.CylinderGeometry(0.055, 0.055, 0.08, 16);
  const sensorMaterial = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.8 });
  
  [-0.28, 0.28].forEach(x => {
    const sensor = new THREE.Mesh(sensorGeometry, sensorMaterial);
    sensor.rotation.x = Math.PI / 2;
    sensor.position.set(x, 0.12, 0.68);
    sensor.name = 'sensor-ultrasonic';
    drone.add(sensor);
  });

  // Arms (4 diagonal arms) - scaled for 10m drone
  const armPositions = [
    { x: 1.8, z: 1.8, angle: Math.PI / 4 },      // Front-right
    { x: -1.8, z: 1.8, angle: -Math.PI / 4 },    // Front-left
    { x: -1.8, z: -1.8, angle: Math.PI / 4 },    // Back-left
    { x: 1.8, z: -1.8, angle: -Math.PI / 4 },    // Back-right
  ];

  armPositions.forEach((pos, index) => {
    // Arm tube
    const armGeometry = new THREE.BoxGeometry(2.4, 0.18, 0.24);
    const arm = new THREE.Mesh(armGeometry, frameMaterial);
    arm.rotation.y = pos.angle;
    arm.position.set(pos.x * 0.35, 0.18, pos.z * 0.35);
    drone.add(arm);

    // Motor housing
    const motorGeometry = new THREE.CylinderGeometry(0.3, 0.36, 0.24, 8);
    const motor = new THREE.Mesh(motorGeometry, accentMaterial);
    motor.position.set(pos.x, 0.3, pos.z);
    drone.add(motor);

    // === NEW: Motor vents ===
    const ventGeometry = new THREE.CircleGeometry(0.18, 6);
    const ventMaterial = new THREE.MeshBasicMaterial({
      color: 0x1f2937,
      side: THREE.DoubleSide,
    });
    const vent = new THREE.Mesh(ventGeometry, ventMaterial);
    vent.rotation.x = Math.PI / 2;
    vent.position.set(pos.x, 0.2, pos.z);
    vent.name = `vent-${index}`;
    drone.add(vent);

    // Rotor blades (2-blade propeller)
    const rotorGroup = new THREE.Group();
    for (let b = 0; b < 2; b++) {
      const bladeGeometry = new THREE.BoxGeometry(1.5, 0.03, 0.12);
      const blade = new THREE.Mesh(bladeGeometry, rotorMaterial);
      blade.rotation.y = (b / 2) * Math.PI;
      rotorGroup.add(blade);
    }
    rotorGroup.position.set(pos.x, 0.45, pos.z);
    rotorGroup.name = `rotor-${index}`;
    drone.add(rotorGroup);

    // Rotor disc blur effect
    const discGeometry = new THREE.CircleGeometry(0.75, 32);
    const discMaterial = new THREE.MeshBasicMaterial({
      color: 0x9ca3af,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    });
    const disc = new THREE.Mesh(discGeometry, discMaterial);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(pos.x, 0.48, pos.z);
    drone.add(disc);
  });

  // Front LEDs (RED)
  const frontLedGeometry = new THREE.SphereGeometry(0.09, 8, 8);
  const frontLed1 = new THREE.Mesh(frontLedGeometry, ledRedMaterial);
  frontLed1.position.set(0.45, 0.24, 0.66);
  frontLed1.name = 'led-front-1';
  drone.add(frontLed1);

  const frontLed2 = new THREE.Mesh(frontLedGeometry, ledRedMaterial);
  frontLed2.position.set(-0.45, 0.24, 0.66);
  frontLed2.name = 'led-front-2';
  drone.add(frontLed2);

  // Rear LEDs (GREEN)
  const rearLed1 = new THREE.Mesh(frontLedGeometry, ledGreenMaterial);
  rearLed1.position.set(0.45, 0.24, -0.66);
  rearLed1.name = 'led-rear-1';
  drone.add(rearLed1);

  const rearLed2 = new THREE.Mesh(frontLedGeometry, ledGreenMaterial);
  rearLed2.position.set(-0.45, 0.24, -0.66);
  rearLed2.name = 'led-rear-2';
  drone.add(rearLed2);

  // === NEW: Blue status LED on top ===
  const statusLed = new THREE.Mesh(frontLedGeometry, ledBlueMaterial);
  statusLed.position.set(0, 0.42, 0);
  statusLed.name = 'led-status';
  drone.add(statusLed);

  // === NEW: Side indicator strips ===
  const stripGeometry = new THREE.BoxGeometry(0.6, 0.03, 0.04);
  const stripMaterial = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.7 });
  
  [-0.62, 0.62].forEach((x, i) => {
    const strip = new THREE.Mesh(stripGeometry, stripMaterial);
    strip.position.set(x, 0.18, 0);
    strip.rotation.y = Math.PI / 2;
    strip.name = `strip-${i}`;
    drone.add(strip);
  });

  // Camera gimbal (bottom front)
  const gimbalGeometry = new THREE.SphereGeometry(0.18, 16, 16);
  const gimbal = new THREE.Mesh(gimbalGeometry, darkMaterial);
  gimbal.position.set(0, -0.06, 0.45);
  drone.add(gimbal);

  // Camera lens
  const lensGeometry = new THREE.CylinderGeometry(0.075, 0.09, 0.06, 16);
  const lensMaterial = new THREE.MeshBasicMaterial({ color: 0x1e40af });
  const lens = new THREE.Mesh(lensGeometry, lensMaterial);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, -0.06, 0.6);
  drone.add(lens);

  // === NEW: Lens ring glow ===
  const lensRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.1, 0.015, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.6 })
  );
  lensRing.position.set(0, -0.06, 0.62);
  lensRing.name = 'lens-ring';
  drone.add(lensRing);

  // Landing gear (4 legs)
  const legPositions = [
    { x: 0.75, z: 0.75 },
    { x: -0.75, z: 0.75 },
    { x: -0.75, z: -0.75 },
    { x: 0.75, z: -0.75 },
  ];

  legPositions.forEach(pos => {
    const legGeometry = new THREE.CylinderGeometry(0.045, 0.045, 0.36, 8);
    const leg = new THREE.Mesh(legGeometry, frameMaterial);
    leg.position.set(pos.x, -0.18, pos.z);
    drone.add(leg);

    const footGeometry = new THREE.SphereGeometry(0.06, 8, 8);
    const foot = new THREE.Mesh(footGeometry, frameMaterial);
    foot.position.set(pos.x, -0.36, pos.z);
    drone.add(foot);
  });

  return drone;
}

// Create FOV cone pointing FORWARD with oscillating search behavior
function createForwardFOVCone(): THREE.Group {
  const fovGroup = new THREE.Group();

  // Main cone - pointing forward, white color
  const coneGeometry = new THREE.ConeGeometry(12, 30, 32, 1, true);
  const coneMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const cone = new THREE.Mesh(coneGeometry, coneMaterial);
  cone.rotation.x = -Math.PI / 2;
  cone.position.z = 15;
  fovGroup.add(cone);

  // Concentric rings along the forward cone
  const ringDistances = [5, 12, 20, 28];
  const ringRadii = [2, 4.8, 8, 11.2];

  ringDistances.forEach((dist, index) => {
    const ringGeometry = new THREE.TorusGeometry(ringRadii[index], 0.12, 8, 48);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.6 - index * 0.12,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.z = dist;
    ring.name = `fov-ring-${index}`;
    fovGroup.add(ring);
  });

  // Cross lines in the cone
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.35,
  });

  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const points: THREE.Vector3[] = [];
    
    points.push(new THREE.Vector3(0, 0, 0));
    ringDistances.forEach((dist, idx) => {
      const x = Math.cos(angle) * ringRadii[idx];
      const y = Math.sin(angle) * ringRadii[idx];
      points.push(new THREE.Vector3(x, y, dist));
    });
    points.push(new THREE.Vector3(Math.cos(angle) * 12, Math.sin(angle) * 12, 30));
    
    const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(lineGeometry, lineMaterial);
    fovGroup.add(line);
  }

  // Center targeting line
  const centerPoints = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0, 35),
  ];
  const centerLineGeometry = new THREE.BufferGeometry().setFromPoints(centerPoints);
  const centerLineMaterial = new THREE.LineDashedMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.5,
    dashSize: 1.5,
    gapSize: 0.75,
  });
  const centerLine = new THREE.Line(centerLineGeometry, centerLineMaterial);
  centerLine.computeLineDistances();
  fovGroup.add(centerLine);

  // Target crosshair at end
  const crosshairSize = 2.5;
  const crosshairMaterial = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.7,
  });
  
  const hLineGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-crosshairSize, 0, 30),
    new THREE.Vector3(crosshairSize, 0, 30),
  ]);
  const hLine = new THREE.Line(hLineGeometry, crosshairMaterial);
  fovGroup.add(hLine);
  
  const vLineGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, -crosshairSize, 30),
    new THREE.Vector3(0, crosshairSize, 30),
  ]);
  const vLine = new THREE.Line(vLineGeometry, crosshairMaterial);
  fovGroup.add(vLine);

  return fovGroup;
}

// Create altitude line
function createAltitudeLine(altitude: number): THREE.Line {
  const material = new THREE.LineDashedMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0.5,
    dashSize: 0.8,
    gapSize: 0.4,
  });
  const points = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -altitude, 0),
  ];
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const line = new THREE.Line(geometry, material);
  line.computeLineDistances();
  line.name = 'altitudeLine';
  return line;
}

// Create shadow circle on ground
function createShadow(): THREE.Mesh {
  const shadowGeometry = new THREE.CircleGeometry(2.5, 32);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.4,
    side: THREE.DoubleSide,
  });
  const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
  shadow.rotation.x = -Math.PI / 2;
  shadow.name = 'shadow';
  return shadow;
}

export function createDrone3DLayer(
  initialParams: DroneLayerParams
): mapboxgl.CustomLayerInterface {
  let camera: THREE.Camera;
  let scene: THREE.Scene;
  let renderer: THREE.WebGLRenderer;
  let droneGroup: THREE.Group;
  let fovGroup: THREE.Group;
  let simsMarker: THREE.Group;
  let altitudeLine: THREE.Line;
  let shadowMesh: THREE.Mesh;
  let map: mapboxgl.Map;

      // Current state
      let currentPosition = initialParams.position;
      let currentAltitude = initialParams.altitude;
      let currentHeading = initialParams.heading;
      let animationTime = 0;
      let frameCount = 0; // Optimization: Frame counter
      
      // Drone visibility and mode state
  let isVisible = false;      // Hidden when in hangar
  let isTargeting = false;    // True when hovering over mission target
  let targetColor = 0xffffff; // White normally, red when targeting

  // Base scale for 10x10m drone
  const baseScale = 3;

  return {
    id: 'drone-3d-layer',
    type: 'custom',
    renderingMode: '3d',

    onAdd(mapInstance: mapboxgl.Map, gl: WebGLRenderingContext) {
      map = mapInstance;
      camera = new THREE.Camera();
      scene = new THREE.Scene();

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
      scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
      directionalLight.position.set(50, 100, 50);
      scene.add(directionalLight);

      const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
      fillLight.position.set(0, -50, 0);
      scene.add(fillLight);

      // Create drone model
      droneGroup = new THREE.Group();
      const droneModel = createDroneModel();
      droneGroup.add(droneModel);

      // Create "The Sims" style marker cone above drone
      simsMarker = createSimsMarkerCone();
      simsMarker.name = 'sims-marker';
      droneGroup.add(simsMarker);

      // Create forward-pointing FOV cone
      fovGroup = createForwardFOVCone();
      fovGroup.name = 'fov-group';
      droneGroup.add(fovGroup);

      // Create altitude line
      altitudeLine = createAltitudeLine(currentAltitude);
      droneGroup.add(altitudeLine);

      // Rotate for Mapbox coordinate system
      droneGroup.rotation.x = Math.PI / 2;

      scene.add(droneGroup);

      // Create shadow
      shadowMesh = createShadow();
      scene.add(shadowMesh);

      // Renderer
      renderer = new THREE.WebGLRenderer({
        canvas: map.getCanvas(),
        context: gl,
        antialias: true,
      });
      renderer.autoClear = false;

      // Make drone render with correct depth testing (masked by terrain)
      // We set renderOrder high to be above flat map layers, but depthTest true ensures terrain occludes it
      droneGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          // obj.renderOrder = 999; // Removed to let depth buffer handle occlusion properly
          if (obj.material) {
            // Ensure depth testing is ON so terrain hides the cone/drone when behind mountains
            (obj.material as THREE.Material).depthTest = true;
            (obj.material as THREE.Material).depthWrite = true;
          }
          
          // Special case: FOV cone should be transparent but depth tested
          if (obj.name.includes('fov') || obj.name.includes('cone')) {
             (obj.material as THREE.Material).transparent = true;
             (obj.material as THREE.Material).depthWrite = false; // Don't write to depth buffer (transparent)
          }
        }
      });
    },

    render(_gl: WebGLRenderingContext, matrix: number[]) {
      animationTime += 0.016; // ~60fps timing

      // HIDE drone when not visible (in hangar)
      if (!isVisible) {
        droneGroup.visible = false;
        shadowMesh.visible = false;
        map.triggerRepaint();
        return;
      }
      
      droneGroup.visible = true;
      shadowMesh.visible = true;

      // Calculate dynamic scale based on altitude
      // At 0m = baseScale, at 150m = baseScale * 2
      const altitudeBoost = 1 + (currentAltitude / 150);
      const dynamicScale = baseScale * altitudeBoost;

      // FOV cone behavior based on mode
      // When targeting (hovering): fixed pointing down, RED color
      // When flying: oscillating 45° down with ±15° sweep, WHITE color
      // NOTE: Positive pitch = looking DOWN toward ground (inverted from before)
      const basePitch = Math.PI / 4; // 45° down (pointing toward ground ahead)
      let fovPitch: number;
      let fovYaw: number;
      
      if (isTargeting) {
        // Fixed position, pointing straight down at target
        fovPitch = Math.PI / 2; // 90° down (straight at ground)
        fovYaw = 0; // No oscillation
      } else {
        // Oscillating search pattern: 45° ±15°
        const searchFrequency = 0.35; // ~1 cycle every 3 seconds
        const pitchAmplitude = 0.26; // ~15 degrees in radians
        const yawAmplitude = 0.35; // ~20 degrees lateral sweep
        
        fovPitch = basePitch + Math.sin(animationTime * searchFrequency * Math.PI * 2 * 0.7) * pitchAmplitude;
        fovYaw = Math.sin(animationTime * searchFrequency * Math.PI * 2) * yawAmplitude;
      }

      // Animate rotors, LEDs, and FOV
      if (droneGroup) {
        droneGroup.traverse((child) => {
          // ALWAYS animate rotors (high speed)
          if (child.name.startsWith('rotor-')) {
            child.rotation.y = animationTime * 25;
          }
          
          // FOV cone orientation - smooth update needed
          if (child.name === 'fov-group') {
            child.rotation.x = fovPitch;
            child.rotation.y = fovYaw;
          }

          // OPTIMIZATION: Update decorative animations only every 2nd frame
          if (frameCount % 2 !== 0) return;
          
          // Change FOV color based on targeting mode
          if (child.name.startsWith('fov-ring-') || child.name === 'fov-cone') {
            const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
            if (material && material.color) {
              material.color.setHex(targetColor);
            }
          }
          
          // Pulse FOV rings
          if (child.name.startsWith('fov-ring-')) {
            const ringIndex = parseInt(child.name.split('-')[2]);
            const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
            if (isTargeting) {
              // Faster pulse when targeting
              const pulse = 0.5 + Math.sin(animationTime * 4 + ringIndex * 0.5) * 0.3;
              material.opacity = pulse;
              material.color.setHex(0xef4444); // Red
            } else {
              const pulse = 0.35 + Math.sin(animationTime * 2 + ringIndex * 0.8) * 0.15;
              material.opacity = pulse;
              material.color.setHex(0xffffff); // White
            }
          }
          
          // Pulse LEDs
          if (child.name.startsWith('led-')) {
            const pulse = 0.6 + Math.sin(animationTime * 6) * 0.4;
            ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = pulse;
          }
          
          // NEW: Blue status LED - faster pulse
          if (child.name === 'led-status') {
            const pulse = 0.5 + Math.sin(animationTime * 4) * 0.5;
            ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = pulse;
          }
          
          // NEW: Rotating vents
          if (child.name.startsWith('vent-')) {
            child.rotation.z = animationTime * 12;
          }
          
          // NEW: Side strips pulse
          if (child.name.startsWith('strip-')) {
            const pulse = 0.4 + Math.sin(animationTime * 3 + parseInt(child.name.split('-')[1]) * Math.PI) * 0.3;
            ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = pulse;
          }
          
          // NEW: 360 camera ring rotation
          if (child.name === 'cam360-ring') {
            child.rotation.z = animationTime * 2;
          }
          
          // NEW: Lens ring pulse
          if (child.name === 'lens-ring') {
            const pulse = 0.4 + Math.sin(animationTime * 5) * 0.3;
            ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = pulse;
          }
          
          // ================================
          // SIMS MARKER ANIMATIONS
          // ================================
          // Bobbing up/down motion for entire marker
          if (child.name === 'sims-marker') {
            const bobHeight = Math.sin(animationTime * 1.5) * 1.5;
            child.position.y = bobHeight;
          }
          // Rotate the main cones slowly
          if (child.name === 'sims-cone' || child.name === 'sims-cone-inner') {
            child.rotation.y = animationTime * 0.8;
          }
          // Rotate rings in opposite direction
          if (child.name.startsWith('sims-ring-')) {
            const ringIndex = parseInt(child.name.split('-')[2]);
            child.rotation.z = animationTime * (1.5 + ringIndex * 0.3) * (ringIndex % 2 === 0 ? 1 : -1);
            const pulse = 0.4 + Math.sin(animationTime * 2.5 + ringIndex) * 0.2;
            ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = pulse;
          }
          // Sparkle rotation and pulse
          if (child.name === 'sims-sparkle') {
            child.rotation.y = animationTime * 2;
            child.rotation.x = Math.sin(animationTime) * 0.3;
            const sparkleScale = 1 + Math.sin(animationTime * 3) * 0.3;
            child.scale.set(sparkleScale, sparkleScale, sparkleScale);
          }
          // Beam pulse
          if (child.name === 'sims-beam') {
            const beamPulse = 0.2 + Math.sin(animationTime * 2) * 0.15;
            ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = beamPulse;
          }
        });
      }

      // Update altitude line
      if (altitudeLine && currentAltitude > 0) {
        const positions = altitudeLine.geometry.attributes.position.array as Float32Array;
        positions[4] = -currentAltitude;
        altitudeLine.geometry.attributes.position.needsUpdate = true;
        altitudeLine.computeLineDistances();
      }

      // === FIX: RESPECT TERRAIN ELEVATION ===
      // Get ground elevation at drone position (or 0 if no terrain)
      const groundElevation = map.queryTerrainElevation 
        ? (map.queryTerrainElevation([currentPosition.lng, currentPosition.lat]) || 0) 
        : 0;
      
      // Calculate absolute altitude (MSL) = Ground Elevation + Flight Altitude (AGL)
      const absoluteAltitude = groundElevation + currentAltitude;

      // Calculate model position in Mercator coordinates using ABSOLUTE altitude
      const modelAsMercatorCoordinate = mapboxgl.MercatorCoordinate.fromLngLat(
        [currentPosition.lng, currentPosition.lat],
        absoluteAltitude
      );

      const scale = modelAsMercatorCoordinate.meterInMercatorCoordinateUnits();

      // Heading rotation
      const rotationZ = ((currentHeading - 90) * Math.PI) / 180;

      // Model transform matrix with dynamic scale
      const modelMatrix = new THREE.Matrix4()
        .makeTranslation(
          modelAsMercatorCoordinate.x,
          modelAsMercatorCoordinate.y,
          modelAsMercatorCoordinate.z || 0
        )
        .scale(new THREE.Vector3(
          scale * dynamicScale, 
          -scale * dynamicScale, 
          scale * dynamicScale
        ))
        .multiply(new THREE.Matrix4().makeRotationZ(rotationZ));

      // Update shadow position and size
      // Shadow should be at GROUND level (+ small offset to avoid z-fighting)
      const shadowMercator = mapboxgl.MercatorCoordinate.fromLngLat(
        [currentPosition.lng, currentPosition.lat],
        groundElevation + 0.5 
      );
      
      shadowMesh.position.set(
        (shadowMercator.x - modelAsMercatorCoordinate.x) / scale,
        (shadowMercator.y - modelAsMercatorCoordinate.y) / scale,
        ((shadowMercator.z || 0) - (modelAsMercatorCoordinate.z || 0)) / scale
      );
      // Shadow grows with altitude relative to ground
      const shadowScale = 1 + currentAltitude / 100;
      shadowMesh.scale.set(shadowScale, shadowScale, 1);

      // Apply camera projection
      camera.projectionMatrix = new THREE.Matrix4()
        .fromArray(matrix)
        .multiply(modelMatrix);

      renderer.resetState();
      renderer.render(scene, camera);
      
      // Optimization: Throttle repaint if static (but we have spinning rotors, so always repaint for now)
      map.triggerRepaint();
      
      frameCount++;
    },

    updatePosition(position: Coordinates, altitude: number, heading: number, visible?: boolean, targeting?: boolean) {
      currentPosition = position;
      currentAltitude = Math.max(altitude, 0.1);
      currentHeading = heading;
      
      // Update visibility state
      if (visible !== undefined) {
        isVisible = visible;
      }
      
      // Update targeting state (hovering over mission)
      if (targeting !== undefined) {
        isTargeting = targeting;
        targetColor = targeting ? 0xef4444 : 0xffffff; // Red when targeting, white otherwise
      }
    },
  } as mapboxgl.CustomLayerInterface & {
    updatePosition: (position: Coordinates, altitude: number, heading: number, visible?: boolean, targeting?: boolean) => void;
  };
}

export type Drone3DLayerType = ReturnType<typeof createDrone3DLayer>;
