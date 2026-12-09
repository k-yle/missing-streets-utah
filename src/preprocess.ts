import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import type { Feature, Geometry, LineString, MultiLineString } from 'geojson';
import {
  getNameCode,
  mergeLineSegments,
  writeJsonL,
} from '@osm-conflation-engine/cli';
import type { UtahRoad } from './download.js';
import {
  hasAnyStreetNameSuffixes,
  normaliseStreetName,
  stripDirectionPrefix,
} from './normaliseStreetName.js';
import { rawFile, utFile } from './const.js';

export interface RoadProperties {
  road_id: string;
  name: string;
}

type Road = Feature<LineString | MultiLineString, RoadProperties>;

const SKIP =
  / (Ramp|Apartments|Apts|Complex|[NSEW]b|Freeway|Expressway|Access)$/;

console.info('Reading roads...');

const roads: Road[] = [];
for await (const line of createInterface({
  input: createReadStream(rawFile),
})) {
  if (!line) continue; // empty line

  const road: Feature<Geometry, UtahRoad> = JSON.parse(line);

  if (
    road.geometry?.type !== 'LineString' &&
    road.geometry?.type !== 'MultiLineString'
  ) {
    continue;
  }

  let name = road.properties.FULLNAME || road.properties.NAME;
  if (!name) continue;

  // skip things like "Caravan Park", "Cemetery", etc.
  if (!hasAnyStreetNameSuffixes(name)) continue;

  name = stripDirectionPrefix(normaliseStreetName(name, true));

  if (name === 'Driveway') continue;
  if (SKIP.test(name)) continue;

  const id = `${road.properties.OBJECTID}`;
  roads.push({
    type: 'Feature',
    id,
    geometry: road.geometry,
    properties: { road_id: id, name },
  });
}

// the source data splits each road at every junction
const merged = mergeLineSegments(roads, (road) =>
  getNameCode(road.properties.name),
);

console.info(
  `Saving ${merged.length} roads (from ${roads.length} segments)...`,
);
await writeJsonL(utFile, merged);
