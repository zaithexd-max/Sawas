# Sawas well monitor

The map opens with 24 fictional wells in Bangkok. Choose **Import CSV** to replace them for this browser tab. Reloading restores the sample.

## Run locally

From `website/` with Node.js installed, run `npm start` and open http://127.0.0.1:4173. No install or build step is needed. Run `npm run check` for syntax and `npm test` for CSV and filter tests.

## Explore

- Choose **3D** and right-drag to rotate and tilt. Zoom in for buildings where map data is available. Use two fingers on a touch screen. **2D** restores a flat view.
- Click a marker to see its details. A number groups nearby wells. Zoom in or select the group to inspect wells at the same location. Groups containing a red well appear red.
- Search with `/` or choose a status. The map, list and inventory share the filter. **Export CSV** exports the matches. **Reports** can export all wells or all red wells.
- The question mark opens the data guide and CSV template.

## CSV

Use UTF-8 and a unique `id` with `latitude` and `longitude` in decimal degrees. Optional columns include `name`, `status`, `district`, `depth_m`, and `last_sampled` (YYYY-MM-DD). Use red, amber, green or unknown. A blank status stays unclassified. Invalid files leave the previous data intact. Extra columns are ignored. The limit is 5 MB and 10,000 wells.

## Limits

No AI is running. Colors come from the source file. Small datasets limit future model reliability and probabilities cannot confirm water quality. Laboratory testing is required.

The browser reads CSV data locally. Online basemaps request tiles for the viewing area, which can reveal the approximate area of interest. MapLibre GL uses OpenFreeMap. If WebGL or vector tiles are unavailable, Leaflet uses OpenStreetMap in 2D. With no network, use the inventory. Web Mercator limits polar positions to the map edge. Well details retain exact coordinates.

Library licenses are in [dist/vendor](dist/vendor/). See [map checks](../docs/MAP_QA.md) and [browser results](../docs/MAP_RESULTS.md).
