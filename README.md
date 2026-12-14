# Overpass Overlay for Windy

Choose **Windmills** or **Weather stations**, position the map, then click **Run in current view**. Each result appears as a solid red dot. Pan or zoom and run again to update the search. **Clear** removes the overlay. Switching profiles or closing the plugin also clears it.

## Overpass server

Choose **VK Maps** (worldwide, default), **Overpass API** (worldwide), or a [Dresel regional server](https://ovp.dresel.systems/). Regional servers only return objects in their named region. For your own server, choose **Custom URL** and enter its full HTTPS interpreter URL. It must allow cross-origin requests from `https://www.windy.com`.

The server choice applies to all profiles in this browser. Only the selected server receives your query and viewport. Profile exports exclude the server URL.

## Query profiles

Use **Customize** to copy a preset or **New** to start a profile. Save it in this browser, then use **Export** to download a JSON file. **Import** opens a file for review before saving. Queries run only when you request them.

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
