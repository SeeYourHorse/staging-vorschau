/* =============================================================================
 * SeeYourHorse — H6 Kartenstil „gemalte Landschaft“ (MapLibre Style, Version 8)
 * -----------------------------------------------------------------------------
 * Eine Quelle für App (iOS, macOS, Web) und für die Datei-Ausgabe
 * (scripts/karte/stil-export.js schreibt karte-stil.json und
 * karte-stil-dunkel.json nach Webpage/karte/).
 *
 * Daten: Protomaps-Basemap (Schema v4) als PMTiles, Höhenlinien als zweite
 * PMTiles-Datei (Ebene „hoehenlinien“, Attribut „ele“ in Metern), Schrift Inter
 * als Glyphen (PBF). Alles vom eigenen Server (seeyourhorse.ch/karte), kein
 * Fremdanbieter zur Laufzeit.
 *
 * Farben aus den Design-Tokens: Grund aus Beige #D6D0BA, Wald #465631
 * (--green-Familie), Wiesen helleres Oliv, Wasser gedämpftes Graublau.
 * Keine Gebäude, keine POIs, keine Straßennummern; Beschriftung nur Orts- und
 * Gewässernamen.
 * ========================================================================== */
(function (root) {
    'use strict';

    var BASIS_URL = 'https://seeyourhorse.ch/karte';

    // DACH mit etwas Rand. Zoom: Übersicht bis Ortsteil.
    var GRENZEN = [[5.2, 45.4], [17.6, 55.4]];
    var ZOOM_MIN = 5;
    var ZOOM_MAX = 15;

    var PALETTE = {
        hell: {
            grund:       '#ECE8DC',   // helles Beige aus #D6D0BA
            siedlung:    '#E1DACA',   // leicht dunkleres Beige
            acker:       '#E6E3CF',
            wiese:       '#B7BE8A',   // helleres Oliv
            wieseDeck:   0.45,
            wald:        '#465631',
            waldDeck:    0.5,
            wasser:      '#9FB2BA',   // gedämpftes Graublau
            wasserLinie: '#8FA4AD',
            strasse:     '#FFFFFF',
            strasseRand: '#D6D0BA',
            weg:         '#FFFFFF',
            hoehe:       '#B4A98E',   // Sandgrau
            hoeheDeck:   0.55,
            text:        '#59523F',   // Kontrast zu #ECE8DC ca. 6,6:1
            textWasser:  '#4C6670',   // ca. 5,2:1
            halo:        '#ECE8DC'
        },
        dunkel: {
            grund:       '#23271C',   // dunkler Oliv-Grund
            siedlung:    '#2C3023',
            acker:       '#262A1E',
            wiese:       '#3B4629',
            wieseDeck:   0.55,
            wald:        '#465631',
            waldDeck:    0.6,
            wasser:      '#34464D',
            wasserLinie: '#4A5F67',
            strasse:     '#77735F',   // hellere Linien
            strasseRand: '#23271C',
            weg:         '#6A6754',
            hoehe:       '#5D5845',
            hoeheDeck:   0.7,
            text:        '#DCD5C3',   // Kontrast zu #23271C ca. 11:1
            textWasser:  '#A9C1C9',   // ca. 8:1
            halo:        '#23271C'
        }
    };

    var SCHRIFT = ['Inter Regular'];
    var SCHRIFT_MITTEL = ['Inter Medium'];
    var NAME = ['coalesce', ['get', 'name:de'], ['get', 'name']];

    // Feld- und Waldwege: Protomaps führt sie als kind „path“ oder als
    // kind_detail track/path/bridleway/footway/cycleway.
    var IST_WEG = ['any',
        ['==', ['get', 'kind'], 'path'],
        ['in', ['get', 'kind_detail'], ['literal', ['track', 'path', 'bridleway', 'footway', 'cycleway']]]];

    function bauen(modus, basis) {
        var c = PALETTE[modus === 'dunkel' ? 'dunkel' : 'hell'];
        var url = String(basis || BASIS_URL).replace(/\/+$/, '');
        return {
            version: 8,
            name: modus === 'dunkel' ? 'SeeYourHorse Landschaft dunkel' : 'SeeYourHorse Landschaft',
            glyphs: url + '/fonts/{fontstack}/{range}.pbf',
            sources: {
                basis: {
                    type: 'vector',
                    url: 'pmtiles://' + url + '/dach.pmtiles',
                    attribution: '© OpenStreetMap'
                },
                hoehen: {
                    type: 'vector',
                    url: 'pmtiles://' + url + '/hoehenlinien.pmtiles',
                    attribution: 'Höhen © Copernicus'
                }
            },
            layers: [
                { id: 'grund', type: 'background', paint: { 'background-color': c.grund } },
                { id: 'land', type: 'fill', source: 'basis', 'source-layer': 'earth',
                  paint: { 'fill-color': c.grund } },

                // Flächen: Acker sehr zurückhaltend, Wiesen/Weiden Oliv, Wald flächig.
                { id: 'acker', type: 'fill', source: 'basis', 'source-layer': 'landcover',
                  filter: ['==', ['get', 'kind'], 'farmland'],
                  paint: { 'fill-color': c.acker } },
                { id: 'siedlung-flaeche', type: 'fill', source: 'basis', 'source-layer': 'landcover',
                  filter: ['==', ['get', 'kind'], 'urban_area'],
                  paint: { 'fill-color': c.siedlung } },
                { id: 'siedlung', type: 'fill', source: 'basis', 'source-layer': 'landuse',
                  filter: ['in', ['get', 'kind'], ['literal', ['residential', 'industrial', 'commercial', 'retail', 'neighbourhood', 'urban_area']]],
                  paint: { 'fill-color': c.siedlung } },
                { id: 'wiese-bedeckung', type: 'fill', source: 'basis', 'source-layer': 'landcover',
                  filter: ['in', ['get', 'kind'], ['literal', ['grassland', 'scrub']]],
                  paint: { 'fill-color': c.wiese, 'fill-opacity': c.wieseDeck } },
                { id: 'wiese', type: 'fill', source: 'basis', 'source-layer': 'landuse',
                  filter: ['in', ['get', 'kind'], ['literal', ['grass', 'meadow', 'park', 'village_green', 'recreation_ground', 'allotments', 'orchard', 'vineyard', 'nature_reserve', 'golf_course', 'pitch']]],
                  paint: { 'fill-color': c.wiese, 'fill-opacity': c.wieseDeck } },
                { id: 'wald-bedeckung', type: 'fill', source: 'basis', 'source-layer': 'landcover',
                  filter: ['==', ['get', 'kind'], 'forest'],
                  paint: { 'fill-color': c.wald, 'fill-opacity': c.waldDeck } },
                { id: 'wald', type: 'fill', source: 'basis', 'source-layer': 'landuse',
                  filter: ['in', ['get', 'kind'], ['literal', ['wood', 'forest']]],
                  paint: { 'fill-color': c.wald, 'fill-opacity': c.waldDeck } },

                // Wasser
                { id: 'wasser', type: 'fill', source: 'basis', 'source-layer': 'water',
                  filter: ['==', ['geometry-type'], 'Polygon'],
                  paint: { 'fill-color': c.wasser } },
                { id: 'wasser-linie', type: 'line', source: 'basis', 'source-layer': 'water',
                  filter: ['==', ['geometry-type'], 'LineString'], minzoom: 9,
                  paint: { 'line-color': c.wasserLinie,
                           'line-width': ['interpolate', ['linear'], ['zoom'], 9, 0.6, 14, 2.2] } },

                // Höhenlinien fein, erst ab mittlerem Zoom; 100-m-Linien etwas kräftiger.
                { id: 'hoehenlinien', type: 'line', source: 'hoehen', 'source-layer': 'hoehenlinien', minzoom: 11,
                  filter: ['!=', ['%', ['to-number', ['get', 'ele'], 0], 100], 0],
                  paint: { 'line-color': c.hoehe, 'line-opacity': c.hoeheDeck,
                           'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.3, 15, 0.7] } },
                { id: 'hoehenlinien-100', type: 'line', source: 'hoehen', 'source-layer': 'hoehenlinien', minzoom: 10,
                  filter: ['==', ['%', ['to-number', ['get', 'ele'], 0], 100], 0],
                  paint: { 'line-color': c.hoehe, 'line-opacity': c.hoeheDeck,
                           'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.5, 15, 1.1] } },

                // Wege gestrichelt
                { id: 'wege', type: 'line', source: 'basis', 'source-layer': 'roads', minzoom: 12,
                  filter: IST_WEG,
                  layout: { 'line-cap': 'butt' },
                  paint: { 'line-color': c.weg, 'line-dasharray': [2, 1.6],
                           'line-width': ['interpolate', ['linear'], ['zoom'], 12, 0.6, 15, 1.4] } },
                // Straßen weiß: Nebenstraßen schmal, Hauptstraßen breiter (mit Rand für Lesbarkeit).
                { id: 'nebenstrassen', type: 'line', source: 'basis', 'source-layer': 'roads', minzoom: 11,
                  filter: ['all', ['==', ['get', 'kind'], 'minor_road'], ['!', IST_WEG]],
                  layout: { 'line-cap': 'round', 'line-join': 'round' },
                  paint: { 'line-color': c.strasse,
                           'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.5, 15, 3] } },
                { id: 'hauptstrassen-rand', type: 'line', source: 'basis', 'source-layer': 'roads', minzoom: 7,
                  filter: ['in', ['get', 'kind'], ['literal', ['highway', 'major_road']]],
                  layout: { 'line-cap': 'round', 'line-join': 'round' },
                  paint: { 'line-color': c.strasseRand,
                           'line-width': ['interpolate', ['linear'], ['zoom'], 7, 1, 15, 8] } },
                { id: 'hauptstrassen', type: 'line', source: 'basis', 'source-layer': 'roads', minzoom: 7,
                  filter: ['in', ['get', 'kind'], ['literal', ['highway', 'major_road']]],
                  layout: { 'line-cap': 'round', 'line-join': 'round' },
                  paint: { 'line-color': c.strasse,
                           'line-width': ['interpolate', ['linear'], ['zoom'], 7, 0.6, 15, 6] } },

                // Beschriftung: nur Gewässer und Orte, klein und grau.
                { id: 'gewaesser-namen', type: 'symbol', source: 'basis', 'source-layer': 'water', minzoom: 9,
                  filter: ['all', ['has', 'name'], ['==', ['geometry-type'], 'LineString']],
                  layout: { 'symbol-placement': 'line', 'text-field': NAME, 'text-font': SCHRIFT,
                            'text-size': 11, 'text-letter-spacing': 0.05 },
                  paint: { 'text-color': c.textWasser, 'text-halo-color': c.halo, 'text-halo-width': 1.2 } },
                { id: 'see-namen', type: 'symbol', source: 'basis', 'source-layer': 'water', minzoom: 8,
                  filter: ['all', ['has', 'name'], ['==', ['geometry-type'], 'Point']],
                  layout: { 'text-field': NAME, 'text-font': SCHRIFT, 'text-size': 11 },
                  paint: { 'text-color': c.textWasser, 'text-halo-color': c.halo, 'text-halo-width': 1.2 } },
                { id: 'ortsteile', type: 'symbol', source: 'basis', 'source-layer': 'places', minzoom: 12,
                  filter: ['in', ['get', 'kind'], ['literal', ['neighbourhood', 'macrohood']]],
                  layout: { 'text-field': NAME, 'text-font': SCHRIFT, 'text-size': 10,
                            'text-transform': 'uppercase', 'text-letter-spacing': 0.08 },
                  paint: { 'text-color': c.text, 'text-halo-color': c.halo, 'text-halo-width': 1.2 } },
                { id: 'orte', type: 'symbol', source: 'basis', 'source-layer': 'places',
                  filter: ['==', ['get', 'kind'], 'locality'],
                  layout: { 'text-field': NAME, 'text-font': SCHRIFT_MITTEL,
                            'text-size': ['interpolate', ['linear'], ['zoom'], 6, 10, 12, 13, 15, 14],
                            'symbol-sort-key': ['coalesce', ['get', 'min_zoom'], 15],
                            'text-padding': 4 },
                  paint: { 'text-color': c.text, 'text-halo-color': c.halo, 'text-halo-width': 1.4 } }
            ]
        };
    }

    var api = {
        BASIS_URL: BASIS_URL, GRENZEN: GRENZEN, ZOOM_MIN: ZOOM_MIN, ZOOM_MAX: ZOOM_MAX,
        PALETTE: PALETTE, bauen: bauen,
        // Pflicht-Namensnennung (unten rechts in der Karte, antippbar).
        QUELLEN_KURZ: '© OpenStreetMap · Höhen © Copernicus',
        QUELLEN: [
            { titel: 'Kartendaten', text: '© OpenStreetMap-Mitwirkende. Daten unter der Open Database License (ODbL), openstreetmap.org/copyright. Kartenkacheln erzeugt mit Protomaps.' },
            { titel: 'Höhenlinien', text: 'Erzeugt aus Copernicus DEM GLO-30: © DLR e.V. 2010–2014 und © Airbus Defence and Space GmbH 2014–2018, bereitgestellt im Rahmen von COPERNICUS durch die Europäische Union und die ESA; alle Rechte vorbehalten.' },
            { titel: 'Darstellung', text: 'MapLibre GL JS und PMTiles (BSD-Lizenz), Schrift Inter (SIL Open Font License). Alle Kartendaten kommen vom Server von SeeYourHorse, ohne Drittanbieter.' }
        ]
    };
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.PaddockKarteStil = api;
})(typeof window !== 'undefined' ? window : this);
