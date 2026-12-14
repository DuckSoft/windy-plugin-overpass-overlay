# Overpass Overlay for Windy

Choose **Windmills** or **Weather stations**, position the map, then click **Run in current view**. Each result appears as a solid red dot. Pan or zoom and run again to update the search. **Clear** removes the overlay. Switching profiles or closing the plugin also clears it.

## Query profiles

Use **Customize** to copy a preset or **New** to start a profile. Save it in this browser, then use **Export** to download a JSON file. **Import** opens a file for review before saving. Queries run only when you request them and send your query and viewport to [Overpass API](https://overpass-api.de/).

```overpassql
[out:json];
node["generator:source"="wind"]({{bbox}});
out;
```

`{{bbox}}` expands to south, west, north, east. Pasted numeric bounding boxes are converted to the same placeholder when saved. Use `out center;` to add a point for each way or relation. Objects without coordinates are skipped.

Data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

## Local development

1. Run `npm install` and `npm start` in this directory.
2. Open [the local bundle](https://localhost:9999/plugin.js) and accept the development certificate.
3. In [Windy developer mode](https://www.windy.com/developer-mode), load `https://localhost:9999/plugin.js`.

Run `npm test` with Node.js 22.18+ and `npm run build` to produce `dist/`.

Built from the [official Windy plugin template](https://github.com/windycom/windy-plugin-template). See the [Windy Plugins Guide](https://docs.windy-plugins.com/) for the plugin lifecycle and publishing instructions.
