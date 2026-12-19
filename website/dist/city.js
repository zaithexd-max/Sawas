// รูปแบบแผนที่เมืองและอาคารจากข้อมูล OpenFreeMap
const layer = (id, sourceLayer, type, paint, extra = {}) => ({
  id,
  type,
  source: 'city',
  'source-layer': sourceLayer,
  paint,
  ...extra,
});
const zoom = (lo, hi) => ['interpolate', ['linear'], ['zoom'], 10, lo, 17, hi];
const road = (id, classes, color, size) =>
  layer(
    id,
    'transportation',
    'line',
    { 'line-width': zoom(0.3, size), 'line-color': color },
    { filter: ['in', 'class', ...classes], layout: { 'line-join': 'round', 'line-cap': 'round' } },
  );
const label = (id, src, filter, size, paint, extra) =>
  layer(
    id,
    src,
    'symbol',
    { 'text-color': paint, 'text-halo-color': '#0c1828', 'text-halo-width': 1.7 },
    {
      filter,
      layout: {
        'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name:latin'], ['get', 'name']],
        'text-font': ['Noto Sans Regular'],
        'text-size': size,
        'text-padding': 16,
        ...extra,
      },
    },
  );
export const cityStyle = {
  version: 8,
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: {
    city: {
      type: 'vector',
      url: 'https://tiles.openfreemap.org/planet',
      attribution:
        '<a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    },
  },
  light: { anchor: 'viewport', color: '#f0f9ff', intensity: 0.52, position: [1.6, 210, 42] },
  layers: [
    { id: 'base', type: 'background', paint: { 'background-color': '#172339' } },
    layer('land', 'landuse', 'fill', { 'fill-color': '#1b293e' }),
    layer('park', 'park', 'fill', { 'fill-color': '#13383e' }),
    layer('greens', 'landcover', 'fill', { 'fill-color': '#16363e' }),
    layer('streams', 'waterway', 'line', { 'line-color': '#136195', 'line-width': zoom(0.5, 5) }),
    layer('water', 'water', 'fill', { 'fill-color': '#105488', 'fill-outline-color': '#3384b2' }),
    road('lanes', ['minor', 'service', 'track', 'path', 'tertiary'], '#344864', 3.4),
    road('streets', ['secondary', 'primary'], '#516683', 6),
    road('highways', ['motorway', 'trunk'], '#6b82a1', 8),
    layer('blocks', 'building', 'fill', { 'fill-color': '#2e4059', 'fill-outline-color': '#1a2b40' }),
    layer(
      'towers',
      'building',
      'fill-extrusion',
      {
        'fill-extrusion-color': [
          'interpolate',
          ['linear'],
          ['coalesce', ['get', 'render_height'], 6],
          0,
          '#344b67',
          45,
          '#526c8b',
          150,
          '#8aa6bc',
        ],
        'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6],
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
      },
      { minzoom: 13.95, filter: ['!', ['has', 'hide_3d']] },
    ),
    label(
      'roads',
      'transportation_name',
      ['in', 'class', 'primary', 'secondary', 'motorway', 'trunk'],
      12,
      '#a4b7cc',
      { 'symbol-placement': 'line', 'symbol-spacing': 440 },
    ),
    label(
      'places',
      'place',
      ['in', 'class', 'suburb', 'neighbourhood', 'city', 'town', 'village'],
      14,
      '#d8e4ef',
      { 'text-transform': 'uppercase', 'text-letter-spacing': 0.12 },
    ),
    label('rivers', 'water_name', ['==', 'class', 'river'], 13, '#92d3f9', {
      'symbol-placement': 'line',
      'text-letter-spacing': 0.14,
    }),
  ],
};
