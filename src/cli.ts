import { type Config, getNameCode, run } from '@osm-conflation-engine/cli';
import type { LineString, MultiLineString } from 'geojson';
import { outFolder, utFile } from './const.js';
import { stripDirectionPrefix } from './normaliseStreetName.js';
import type { RoadProperties } from './preprocess.js';

export const NAME_KEYS = [
  'name',
  'alt_name',
  'old_name',
  'official_name',
  'not:name',
  // these are specific to Utah
  'name:full',
  'alt_name:full',
];

const config: Config = {
  $schema:
    'https://unpkg.com/@osm-conflation-engine/cli/dist/config.schema.json',
  metadata: {
    project_id: 'US-UT-streets',
    name: 'Utah Missing Streets',
    description: 'Road Names from the Utah Geospatial Resource Center',
    region: 'US-UT',
    wiki_page:
      'https://arcgis.com/home/item.html?id=478fbef62481427f95a3510a4707b24a',
    // TODO: there is no entry for Utah on the Contributors wiki page
    license_waiver_url:
      'https://arcgis.com/home/item.html?id=478fbef62481427f95a3510a4707b24a',
    image_url:
      'https://upload.wikimedia.org/wikipedia/commons/6/60/Forrest_Gump_Point_Monument_Valley_November_2018_001.jpg',
  },
  source_data: {
    type: 'file',
    file: utFile,
  },
  osm_data: {
    source: {
      type: 'pbf',
      pbf_url:
        'https://osm-internal.download.geofabrik.de/north-america/us/utah/utah-latest-internal.osm.pbf',
      pbf_filter: [
        'highway+name',
        'highway+alt_name',
        'highway+old_name',
        'highway+not:name',
      ],
    },
    tags_to_keep: ['check_date', ...NAME_KEYS],
  },
  merge: {
    osm_key: null, // because we're not matching based on a ref:* tag
    dataset_column: 'road_id',
  },
  output: {
    folder: outFolder,
  },
};

await run<LineString | MultiLineString, RoadProperties>(
  config,
  {
    getLocalKeyForOsm(osmFeature) {
      if (osmFeature.id.startsWith('n')) return []; // skip nodes

      return NAME_KEYS.flatMap((key) => osmFeature.tags[key]?.split(';') || [])
        .map(stripDirectionPrefix)
        .map(getNameCode);
    },
    getLocalKeyForSource(road) {
      return getNameCode(road.properties.name);
    },
    mergeOneToOne: () => undefined,
    create({ source, osmCandidates }) {
      // a grid street like "1000 West" is never a typo of "1600 West"
      const isGridStreet = /^\d/.test(source.properties.name);
      return {
        selection: isGridStreet ? undefined : osmCandidates[0]?.id,
        diff: {
          tags: { name: source.properties.name },
          geometry: source.geometry,
        },
      };
    },
  },
  {
    use_cache: true,
  },
);
