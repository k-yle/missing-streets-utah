import { join } from 'node:path';

const dataFolder = join(import.meta.dirname, '../data');
export const rawFile = join(dataFolder, 'ut-roads-raw.geo.jsonl');
export const utFile = join(dataFolder, 'ut-roads.geo.jsonl');
export const outFolder = join(import.meta.dirname, '../out');
