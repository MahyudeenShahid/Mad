const PALETTES = {
  day: {
    land: '#F1E7D2', block: '#EADDC2', park: '#CDD3A8', wood: '#BFC89C', sand: '#EBD9AE',
    water: '#A9C3BE', waterLine: '#86A7A3', building: '#DFCDAB', buildingLine: '#C3AA80',
    road: '#FFFAEC', casing: '#BC9C6E', major: '#F1D599', majorCasing: '#A98350',
    path: '#A88C64', rail: '#9B876C', label: '#56452F', soft: '#7D6B4F', waterLabel: '#4F7572',
    halo: '#F1E7D2', speck: 'rgba(120,92,54,0.16)', accent: '#D63D20', ink: '#17130F',
    pinInner: '#FFF7EE', you: '#17130F', youRing: '#FFFDF9'
  },
  night: {
    land: '#1C1813', block: '#242019', park: '#242B1D', wood: '#283022', sand: '#2C261A',
    water: '#1A2C2F', waterLine: '#2B4548', building: '#2F281E', buildingLine: '#433928',
    road: '#66573F', casing: '#120F0B', major: '#8E7340', majorCasing: '#120F0B',
    path: '#6E5D45', rail: '#5C5142', label: '#D3C3A4', soft: '#A6957A', waterLabel: '#7FA5A2',
    halo: '#1C1813', speck: 'rgba(230,205,160,0.09)', accent: '#E8573A', ink: '#F4EEE2',
    pinInner: '#FFF7EE', you: '#F4EEE2', youRing: '#1C1813'
  }
};

function vintageStyle(c, key) {
  const name = ['coalesce', ['get', 'name:latin'], ['get', 'name']];
  const width = (z12, z14, z16, z18) =>
    ['interpolate', ['exponential', 1.4], ['zoom'], 12, z12, 14, z14, 16, z16, 18, z18];
  const cls = (...v) => ['match', ['get', 'class'], v, true, false];
  const road = (id, classes, color, w, extra = {}) => ({
    id, type: 'line', source: 'omt', 'source-layer': 'transportation', filter: cls(...classes),
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': color, 'line-width': w }, ...extra
  });
  const fill = (id, layer, color, filter, extra = {}) => ({
    id, type: 'fill', source: 'omt', 'source-layer': layer,
    ...(filter ? { filter } : {}), paint: { 'fill-color': color }, ...extra
  });
  const text = (color, halo = c.halo) => ({
    'text-color': color, 'text-halo-color': halo, 'text-halo-width': 1.4
  });

  const minor = ['minor', 'service', 'track'];
  const middle = ['secondary', 'tertiary'];
  const major = ['motorway', 'trunk', 'primary'];

  return {
    version: 8,
    name: 'Postmark vintage',
    glyphs: `https://api.maptiler.com/fonts/{fontstack}/{range}.pbf?key=${key}`,
    sources: {
      omt: { type: 'vector', url: `https://api.maptiler.com/tiles/v3/tiles.json?key=${key}` }
    },
    layers: [
      { id: 'land', type: 'background', paint: { 'background-color': c.land } },
      fill('residential', 'landuse', c.block, cls('residential', 'commercial', 'industrial', 'retail', 'school', 'university', 'hospital', 'military')),
      fill('sand', 'landcover', c.sand, cls('sand')),
      fill('grass', 'landcover', c.park, cls('grass', 'farmland'), { paint: { 'fill-color': c.park, 'fill-opacity': 0.6 } }),
      fill('wood', 'landcover', c.wood, cls('wood')),
      fill('park', 'park', c.park),
      fill('pitch', 'landuse', c.park, cls('pitch', 'cemetery', 'stadium')),
      fill('water', 'water', c.water),
      { id: 'shore', type: 'line', source: 'omt', 'source-layer': 'water', paint: { 'line-color': c.waterLine, 'line-width': 1.2 } },
      { id: 'stream', type: 'line', source: 'omt', 'source-layer': 'waterway', paint: { 'line-color': c.water, 'line-width': width(1, 2, 4, 9) } },
      fill('building', 'building', c.building, null, { minzoom: 14, paint: { 'fill-color': c.building, 'fill-outline-color': c.buildingLine } }),
      road('rail', ['rail', 'transit'], c.rail, width(0.8, 1.2, 2, 3)),
      road('minor-casing', minor, c.casing, width(0.6, 3, 9, 22)),
      road('middle-casing', middle, c.majorCasing, width(2, 6, 13, 28)),
      road('major-casing', major, c.majorCasing, width(3, 8, 16, 32)),
      road('path', ['path'], c.path, width(0.4, 0.9, 1.6, 2.4), { minzoom: 14, paint: { 'line-color': c.path, 'line-width': width(0.4, 0.9, 1.6, 2.4), 'line-dasharray': [2, 2] } }),
      road('minor', minor, c.road, width(0.2, 1.6, 7, 19)),
      road('middle', middle, c.road, width(1, 4, 10.5, 25)),
      road('major', major, c.major, width(1.6, 5.6, 13, 29)),
      {
        id: 'water-name', type: 'symbol', source: 'omt', 'source-layer': 'water_name',
        layout: { 'text-field': name, 'text-font': ['Libre Baskerville Italic'], 'text-size': 13, 'text-letter-spacing': 0.1 },
        paint: text(c.waterLabel)
      },
      {
        id: 'stream-name', type: 'symbol', source: 'omt', 'source-layer': 'waterway',
        layout: { 'symbol-placement': 'line', 'text-field': name, 'text-font': ['Libre Baskerville Italic'], 'text-size': 11 },
        paint: text(c.waterLabel)
      },
      {
        id: 'road-name', type: 'symbol', source: 'omt', 'source-layer': 'transportation_name', minzoom: 14,
        layout: { 'symbol-placement': 'line', 'text-field': name, 'text-font': ['Noto Serif Italic'], 'text-size': 11.5, 'text-letter-spacing': 0.04 },
        paint: text(c.label)
      },
      {
        id: 'poi', type: 'symbol', source: 'omt', 'source-layer': 'poi', minzoom: 15,
        filter: cls('school', 'college', 'hospital', 'place_of_worship', 'park', 'library', 'bus', 'railway', 'shop', 'bank', 'post', 'restaurant'),
        layout: { 'text-field': name, 'text-font': ['EB Garamond Italic'], 'text-size': 12.5, 'text-max-width': 8 },
        paint: text(c.soft)
      },
      {
        id: 'place', type: 'symbol', source: 'omt', 'source-layer': 'place',
        layout: { 'text-field': name, 'text-font': ['Playfair Display Regular'], 'text-size': ['match', ['get', 'class'], ['city', 'town'], 17, 14], 'text-letter-spacing': 0.14, 'text-transform': 'uppercase', 'text-max-width': 9 },
        paint: text(c.label)
      }
    ]
  };
}
