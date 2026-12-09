[![Test](https://github.com/k-yle/missing-streets-utah/actions/workflows/ci.yml/badge.svg)](https://github.com/k-yle/missing-streets-utah/actions/workflows/ci.yml)
[![Sync](https://github.com/k-yle/missing-streets-utah/actions/workflows/sync.yml/badge.svg)](https://github.com/k-yle/missing-streets-utah/actions/workflows/sync.yml)
[![keepalive](https://github.com/k-yle/missing-streets-utah/actions/workflows/keepalive.yml/badge.svg)](https://github.com/k-yle/missing-streets-utah/actions/workflows/keepalive.yml)

This repo contains the region-specific configuration code for the _Missing Streets (Utah)_ project, which runs on a regular schedule using GitHub Actions, to compare OSM data with roads from the Utah Geospatial Resource Center (UGRC).

All the complex logic has been moved to the [osm-conflation-engine](https://github.com/osm-nz/osm-conflation-engine) repository.

To view the results of this sync, go to [**the website**](https://osm-nz.github.io/osm-conflation-engine/#/project/::noref::US-UT-streets/).
