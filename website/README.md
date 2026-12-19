# Sawas well-monitoring website

An English dashboard for mapping wells and reviewing statuses supplied in CSV files. Uses fictional demonstration data until you import your own file.

## Run

Install Node.js, open this folder in a terminal, then run:

```sh
npm start
```

Open http://127.0.0.1:4173. No package installation or build is needed. Internet is needed for OpenStreetMap tiles and the optional web fonts; records and tables still work if these services fail.

## Check

```sh
npm test
npm run check
```

## CSV

Download the proposed template from the website's Data guide. Required columns: `id`, `latitude`, `longitude`. Optional columns: `name`, `status`, `district`, `depth_m`, `last_sampled`. Coordinates are WGS84 decimal degrees; dates use YYYY-MM-DD. Status accepts red, amber, green, or unknown. Blank statuses stay unclassified. Each well must have one unique ID. Invalid files are rejected without replacing the current dataset. Up to 5 MB and 10,000 wells per CSV. Imports replace previous records; extra fields are not imported.

## Limits

No AI models or automatic contamination rules are connected yet. Colors come only from source labels and do not establish water safety. Laboratory testing is required to confirm conditions. Future models will need adequate labeled data; limited data and uncertain predictions cannot provide definite answers. Uploaded records stay in the current browser tab and clear on reload. This version has no shared database or account system.

Leaflet's license is in `dist/vendor/LEAFLET-LICENSE.txt`. Map data is attributed to OpenStreetMap on the map.
