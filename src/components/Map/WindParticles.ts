import type { Map as MapboxMap, GeoJSONSource } from 'mapbox-gl';
import type { Coordinates } from '../../types';

interface WindConfig {
  direction: string; // N, NE, E, SE, S, SW, W, NW
  speed: number; // km/h
  particleCount: number; // Not used anymore, kept for compatibility
}

// Convert wind direction to radians (wind blows FROM this direction)
const DIRECTION_TO_RADIANS: Record<string, number> = {
  'N': (3 * Math.PI) / 2,   // Wind from North, flows South
  'NE': (7 * Math.PI) / 4,  
  'E': 0,                    
  'SE': Math.PI / 4,        
  'S': Math.PI / 2,         
  'SW': (3 * Math.PI) / 4,  
  'W': Math.PI,              
  'NW': (5 * Math.PI) / 4,  
};

// Flow line representing wind stream
interface FlowLine {
  points: [number, number][];
  offset: number;
  speed: number;
}

export class WindParticleSystem {
  private map: MapboxMap;
  private config: WindConfig;
  private bounds: { north: number; south: number; east: number; west: number };
  private animationInterval: number | null = null;
  private flowLines: FlowLine[] = [];
  private animationOffset = 0;
  
  // Layer IDs
  private flowLinesSourceId = 'wind-flow-lines';
  private flowLinesLayerId = 'wind-flow-lines-layer';
  private flowLinesGlowLayerId = 'wind-flow-lines-glow';
  private windIndicatorSourceId = 'wind-indicator';
  private windIndicatorLayerId = 'wind-indicator-layer';
  
  private isInitialized = false;
  private readonly LINE_COUNT = 20; // Few lines for performance

  constructor(map: MapboxMap, center: Coordinates, config: WindConfig) {
    this.map = map;
    this.config = config;
    
    // Define bounds around center (~1km radius)
    const offset = 0.012;
    this.bounds = {
      north: center.lat + offset,
      south: center.lat - offset,
      east: center.lng + offset,
      west: center.lng - offset,
    };

    this.generateFlowLines();
  }

  private generateFlowLines() {
    this.flowLines = [];
    const radians = DIRECTION_TO_RADIANS[this.config.direction] || 0;
    
    // Calculate perpendicular direction for line distribution
    const perpRadians = radians + Math.PI / 2;
    const perpDx = Math.cos(perpRadians);
    const perpDy = Math.sin(perpRadians);
    
    // Flow direction
    const flowDx = Math.cos(radians);
    const flowDy = Math.sin(radians);
    
    const boundsWidth = this.bounds.east - this.bounds.west;
    const boundsHeight = this.bounds.north - this.bounds.south;
    const centerLng = (this.bounds.east + this.bounds.west) / 2;
    const centerLat = (this.bounds.north + this.bounds.south) / 2;
    
    // Diagonal of the bounds for line length
    const diagonal = Math.sqrt(boundsWidth * boundsWidth + boundsHeight * boundsHeight);
    
    for (let i = 0; i < this.LINE_COUNT; i++) {
      // Distribute lines perpendicular to wind direction
      const t = (i / (this.LINE_COUNT - 1)) - 0.5; // -0.5 to 0.5
      const spreadFactor = 0.85;
      
      // Starting point offset perpendicular to wind
      const startLng = centerLng + perpDx * t * boundsWidth * spreadFactor;
      const startLat = centerLat + perpDy * t * boundsHeight * spreadFactor;
      
      // Generate line points along wind direction
      const points: [number, number][] = [];
      const segmentCount = 16;
      const lineLength = diagonal * 1.1;
      
      for (let j = 0; j <= segmentCount; j++) {
        const segT = (j / segmentCount) - 0.5; // -0.5 to 0.5
        
        // Add some organic waviness
        const wave = Math.sin(j * 0.6 + i * 0.7) * 0.0004;
        
        const lng = startLng + flowDx * segT * lineLength + perpDx * wave;
        const lat = startLat + flowDy * segT * lineLength + perpDy * wave;
        
        // Only add point if within bounds (with some margin)
        const margin = 0.003;
        if (lng >= this.bounds.west - margin && 
            lng <= this.bounds.east + margin &&
            lat >= this.bounds.south - margin && 
            lat <= this.bounds.north + margin) {
          points.push([lng, lat]);
        }
      }
      
      if (points.length >= 3) {
        this.flowLines.push({
          points,
          offset: Math.random() * 100,
          speed: 0.8 + Math.random() * 0.4
        });
      }
    }
  }

  public initialize() {
    if (this.isInitialized) return;

    // Add flow lines source
    this.map.addSource(this.flowLinesSourceId, {
      type: 'geojson',
      data: this.getFlowLinesGeoJSON(),
    });

    // Add glow layer (behind main lines)
    this.map.addLayer({
      id: this.flowLinesGlowLayerId,
      type: 'line',
      source: this.flowLinesSourceId,
      paint: {
        'line-color': '#22d3ee',
        'line-width': 6,
        'line-opacity': 0.15,
        'line-blur': 4,
      },
      layout: {
        'line-cap': 'round',
        'line-join': 'round',
      },
    });

    // Add main flow lines layer
    this.map.addLayer({
      id: this.flowLinesLayerId,
      type: 'line',
      source: this.flowLinesSourceId,
      paint: {
        'line-color': '#67e8f9',
        'line-width': 2,
        'line-opacity': ['get', 'opacity'],
        // Animated dash pattern
        'line-dasharray': [2, 4],
      },
      layout: {
        'line-cap': 'round',
        'line-join': 'round',
      },
    });

    // Add central wind indicator
    this.addWindIndicator();

    this.isInitialized = true;
    this.startAnimation();
  }

  private addWindIndicator() {
    const centerLng = (this.bounds.east + this.bounds.west) / 2;
    const centerLat = (this.bounds.north + this.bounds.south) / 2;
    const radians = DIRECTION_TO_RADIANS[this.config.direction] || 0;
    const rotation = (radians * 180) / Math.PI;

    // Create wind indicator at bottom of visible area
    this.map.addSource(this.windIndicatorSourceId, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: [{
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: [centerLng, centerLat - 0.008],
          },
          properties: {
            rotation: rotation,
            speed: this.config.speed,
            direction: this.config.direction,
          },
        }],
      },
    });

    // Create custom wind arrow icon
    this.createWindArrowImage();

    this.map.addLayer({
      id: this.windIndicatorLayerId,
      type: 'symbol',
      source: this.windIndicatorSourceId,
      layout: {
        'icon-image': 'wind-arrow-modern',
        'icon-size': 0.5,
        'icon-rotate': ['get', 'rotation'],
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
        'text-field': ['concat', ['to-string', ['get', 'speed']], ' km/h ', ['get', 'direction']],
        'text-font': ['DIN Pro Medium', 'Arial Unicode MS Regular'],
        'text-size': 11,
        'text-offset': [0, 1.8],
        'text-anchor': 'top',
      },
      paint: {
        'icon-opacity': 0.85,
        'text-color': '#67e8f9',
        'text-halo-color': 'rgba(10, 22, 40, 0.95)',
        'text-halo-width': 2,
      },
    });
  }

  private createWindArrowImage() {
    if (this.map.hasImage('wind-arrow-modern')) return;

    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    const cx = size / 2;
    const cy = size / 2;

    // Draw modern sleek wind arrow (pointing right = 0 degrees)
    ctx.save();
    
    // Outer glow
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 10;
    
    // Arrow body - sleek design
    ctx.beginPath();
    ctx.fillStyle = '#67e8f9';
    
    const arrowLength = size * 0.75;
    const arrowWidth = size * 0.22;
    const headLength = size * 0.32;
    
    // Sleek arrow pointing right
    ctx.moveTo(cx + arrowLength / 2, cy); // Tip
    ctx.lineTo(cx + arrowLength / 2 - headLength, cy - arrowWidth / 2);
    ctx.lineTo(cx + arrowLength / 2 - headLength, cy - arrowWidth / 5);
    ctx.lineTo(cx - arrowLength / 2, cy - arrowWidth / 5);
    ctx.lineTo(cx - arrowLength / 2 - 3, cy); // Rounded back
    ctx.lineTo(cx - arrowLength / 2, cy + arrowWidth / 5);
    ctx.lineTo(cx + arrowLength / 2 - headLength, cy + arrowWidth / 5);
    ctx.lineTo(cx + arrowLength / 2 - headLength, cy + arrowWidth / 2);
    ctx.closePath();
    ctx.fill();

    // Inner highlight for 3D effect
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(165, 243, 252, 0.6)';
    ctx.beginPath();
    ctx.moveTo(cx + arrowLength / 2 - 6, cy);
    ctx.lineTo(cx + arrowLength / 2 - headLength + 4, cy - arrowWidth / 4 + 3);
    ctx.lineTo(cx - arrowLength / 2 + 6, cy - arrowWidth / 8);
    ctx.lineTo(cx - arrowLength / 2 + 6, cy);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    this.map.addImage('wind-arrow-modern', {
      width: size,
      height: size,
      data: ctx.getImageData(0, 0, size, size).data,
    });
  }

  private getFlowLinesGeoJSON(): GeoJSON.FeatureCollection {
    return {
      type: 'FeatureCollection',
      features: this.flowLines.map((line, index) => ({
        type: 'Feature' as const,
        geometry: {
          type: 'LineString' as const,
          coordinates: line.points,
        },
        properties: {
          id: index,
          opacity: 0.35 + (index % 4) * 0.08,
          offset: line.offset,
        },
      })),
    };
  }

  private startAnimation() {
    // Use setInterval at 120ms - smooth enough without heavy CPU usage
    const animate = () => {
      this.animationOffset += 0.4;
      
      // Animate dash pattern for flowing effect
      const phase = (this.animationOffset % 10);
      const dashArray: [number, number] = [1.5 + phase * 0.15, 3.5];
      
      try {
        this.map.setPaintProperty(this.flowLinesLayerId, 'line-dasharray', dashArray);
      } catch {
        // Layer might not exist yet
      }
      
      // Update line opacities for wave effect
      const source = this.map.getSource(this.flowLinesSourceId) as GeoJSONSource;
      if (source) {
        const opacityBase = 0.3 + Math.sin(this.animationOffset * 0.08) * 0.1;
        const data = this.getFlowLinesGeoJSON();
        
        data.features.forEach((feature, i) => {
          const waveOffset = Math.sin(this.animationOffset * 0.12 + i * 0.4);
          feature.properties!.opacity = Math.max(0.15, Math.min(0.55, opacityBase + waveOffset * 0.12));
        });
        
        source.setData(data);
      }
    };

    this.animationInterval = window.setInterval(animate, 120);
  }

  public updateConfig(config: Partial<WindConfig>) {
    const directionChanged = config.direction !== undefined && config.direction !== this.config.direction;
    const speedChanged = config.speed !== undefined && config.speed !== this.config.speed;
    
    this.config = { ...this.config, ...config };
    
    if (directionChanged) {
      this.generateFlowLines();
      this.updateFlowLinesSource();
      this.updateWindIndicator();
    } else if (speedChanged) {
      this.updateWindIndicator();
    }
  }

  private updateFlowLinesSource() {
    const source = this.map.getSource(this.flowLinesSourceId) as GeoJSONSource;
    if (source) {
      source.setData(this.getFlowLinesGeoJSON());
    }
  }

  private updateWindIndicator() {
    const radians = DIRECTION_TO_RADIANS[this.config.direction] || 0;
    const rotation = (radians * 180) / Math.PI;
    
    const source = this.map.getSource(this.windIndicatorSourceId) as GeoJSONSource;
    if (source) {
      const centerLng = (this.bounds.east + this.bounds.west) / 2;
      const centerLat = (this.bounds.north + this.bounds.south) / 2;
      
      source.setData({
        type: 'FeatureCollection',
        features: [{
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: [centerLng, centerLat - 0.008],
          },
          properties: {
            rotation: rotation,
            speed: this.config.speed,
            direction: this.config.direction,
          },
        }],
      });
    }
  }

  public destroy() {
    if (this.animationInterval) {
      clearInterval(this.animationInterval);
      this.animationInterval = null;
    }
    
    // Remove layers
    try {
      if (this.map.getLayer(this.flowLinesLayerId)) {
        this.map.removeLayer(this.flowLinesLayerId);
      }
      if (this.map.getLayer(this.flowLinesGlowLayerId)) {
        this.map.removeLayer(this.flowLinesGlowLayerId);
      }
      if (this.map.getLayer(this.windIndicatorLayerId)) {
        this.map.removeLayer(this.windIndicatorLayerId);
      }
      
      // Remove sources
      if (this.map.getSource(this.flowLinesSourceId)) {
        this.map.removeSource(this.flowLinesSourceId);
      }
      if (this.map.getSource(this.windIndicatorSourceId)) {
        this.map.removeSource(this.windIndicatorSourceId);
      }
    } catch {
      // Ignore cleanup errors
    }
    
    this.isInitialized = false;
  }
}
