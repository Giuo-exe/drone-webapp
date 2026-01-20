import type { ExpressionSpecification } from 'mapbox-gl';

// Building color palette - Grayscale only
export const BUILDING_COLORS = {
  // Low buildings (0-15m) - dark grays
  grayDark1: '#374151',
  grayDark2: '#4b5563',
  grayDark3: '#3f3f46',
  grayDark4: '#27272a',
  
  // Medium buildings (15-40m) - medium grays
  grayMid1: '#6b7280',
  grayMid2: '#71717a',
  grayMid3: '#52525b',
  grayMid4: '#525252',
  
  // Tall buildings (40m+) - light grays
  grayLight1: '#9ca3af',
  grayLight2: '#a1a1aa',
  grayLight3: '#d4d4d8',
  grayLight4: '#e5e7eb',
};

// Get building color expression - GRAYSCALE ONLY
export function getBuildingColorExpression(performanceMode: boolean): ExpressionSpecification {
  if (performanceMode) {
    // Simple gradient for performance mode
    return [
      'interpolate',
      ['linear'],
      ['get', 'height'],
      0, '#374151',
      30, '#6b7280',
      60, '#9ca3af'
    ] as ExpressionSpecification;
  }

  // Full mode: grayscale based on height + ID for variety
  return [
    'case',
    // Low buildings (0-15m): Dark grays
    ['<', ['get', 'height'], 15],
    [
      'match',
      ['%', ['id'], 4],
      0, BUILDING_COLORS.grayDark1,
      1, BUILDING_COLORS.grayDark2,
      2, BUILDING_COLORS.grayDark3,
      3, BUILDING_COLORS.grayDark4,
      BUILDING_COLORS.grayDark1
    ],
    
    // Medium buildings (15-40m): Medium grays
    ['<', ['get', 'height'], 40],
    [
      'match',
      ['%', ['id'], 4],
      0, BUILDING_COLORS.grayMid1,
      1, BUILDING_COLORS.grayMid2,
      2, BUILDING_COLORS.grayMid3,
      3, BUILDING_COLORS.grayMid4,
      BUILDING_COLORS.grayMid1
    ],
    
    // Tall buildings (40m+): Light grays
    [
      'match',
      ['%', ['id'], 4],
      0, BUILDING_COLORS.grayLight1,
      1, BUILDING_COLORS.grayLight2,
      2, BUILDING_COLORS.grayLight3,
      3, BUILDING_COLORS.grayLight4,
      BUILDING_COLORS.grayLight1
    ]
  ] as ExpressionSpecification;
}

// Building paint properties
export function getBuildingPaint(performanceMode: boolean): mapboxgl.FillExtrusionPaint {
  const baseProps: mapboxgl.FillExtrusionPaint = {
    'fill-extrusion-color': getBuildingColorExpression(performanceMode),
    'fill-extrusion-height': [
      'interpolate',
      ['linear'],
      ['zoom'],
      14, 0,
      14.5, ['get', 'height']
    ],
    'fill-extrusion-base': [
      'interpolate',
      ['linear'],
      ['zoom'],
      14, 0,
      14.5, ['get', 'min_height']
    ],
    'fill-extrusion-opacity': 0.85,
    'fill-extrusion-vertical-gradient': true,
  };

  if (performanceMode) {
    return baseProps;
  }

  return {
    ...baseProps,
    'fill-extrusion-opacity': 0.9,
  };
}

// Building edge paint (subtle outline)
export function getBuildingEdgePaint(performanceMode: boolean): mapboxgl.LinePaint | null {
  if (performanceMode) {
    return null;
  }

  return {
    'line-color': '#1f2937',
    'line-width': [
      'interpolate',
      ['linear'],
      ['zoom'],
      15, 0.2,
      18, 0.5
    ],
    'line-opacity': 0.25,
  };
}

// Terrain configuration
export function getTerrainConfig(performanceMode: boolean) {
  return {
    source: 'mapbox-dem',
    exaggeration: performanceMode ? 1.0 : 1.3,
  };
}

// Fog configuration
export function getFogConfig(performanceMode: boolean): mapboxgl.FogSpecification | null {
  if (performanceMode) {
    return null;
  }

  return {
    'color': '#0a0a0f',
    'high-color': '#0a1628',
    'horizon-blend': 0.02,
    'space-color': '#000000',
    'star-intensity': 0.6,
  };
}

// Sky layer configuration
export function getSkyPaint(performanceMode: boolean): mapboxgl.SkyPaint {
  return {
    'sky-type': 'atmosphere',
    'sky-atmosphere-sun': [0.0, 90.0],
    'sky-atmosphere-sun-intensity': performanceMode ? 5 : 10,
    'sky-atmosphere-color': '#0a1628',
    'sky-atmosphere-halo-color': performanceMode ? '#0a1628' : '#1e3a5f',
    'sky-opacity': [
      'interpolate',
      ['linear'],
      ['zoom'],
      0, 0,
      5, 0.3,
      8, 1
    ],
  };
}
