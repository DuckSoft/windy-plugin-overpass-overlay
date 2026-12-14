# Using Overpass Overlay on Windy

[Install or update the plugin](README.md#install) · [Open an installed copy](https://www.windy.com/plugin/overpass-overlay) · [Troubleshooting](#troubleshooting)

## Find wind turbines

1. In Windy’s menu, open **Overpass Overlay**. Move the map to an area with wind farms. For example, try [this view in northern China](https://www.windy.com/?41.997,117.265,12).
2. Select **Windmills** under **Query profile**. For the example area, choose **Dresel · Asia only** under **Overpass server**.
3. Click **Run in current view**. The result count shows how many objects the plugin could plot. Each red dot marks one location. Nearby dots can overlap.

![Windmills results shown as red dots over the Windy forecast map](src/screenshot.jpg)

The dots show locations recorded by [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The weather layer underneath comes from Windy. Changing the forecast time leaves the locations in place.

Move the map to inspect the results. The plugin keeps the previous dots until you run another search, click **Clear**, change profiles or servers, or close the panel. To stop a slow search, click **Cancel query**.

## Choose a server

Choose **VK Maps · Worldwide** or **Overpass API · Worldwide** when your search spans regions. VK Maps is the default. If a server is busy, switch to another one and click **Run in current view** again.

For a search within one region, try the matching [Dresel server](https://ovp.dresel.systems/). The seven choices cover Asia, Europe, North America, Central America, South America, Africa, and Oceania. Each has data for its own region only. If you move from Asia to Europe, switch servers before searching.

To use your own server, select **Custom URL** and paste the full HTTPS interpreter address. Click outside the field to save it. The server must allow requests from `https://www.windy.com`. Use a trusted server and keep secrets out of the address.

The server setting applies to all profiles in this browser. Running a search sends your query and map bounds to the selected server. Panning and zooming alone send no Overpass requests.

## Create a profile

A profile is a named search. To find something different, choose **New** or use **Customize** to copy a built-in profile. Give it a name, enter the query, and click **Save profile**. Select **Run in current view** to see the results.

For example, save this query as **Drinking water** and run it over a town or park.

```overpassql
[out:json];
node["amenity"="drinking_water"]({{bbox}});
out;
```

- `{{bbox}}` follows the visible map. When you save a query with numeric bounding boxes, the plugin replaces them with this placeholder.
- `[out:json]` asks Overpass for the format the plugin reads.
- For ways and relations, use `out center;` to get a single point per object. The plugin skips objects without coordinates.

To try that last option, search for lighthouses mapped as nodes, ways, or relations near a coast.

```overpassql
[out:json];
nwr["man_made"="lighthouse"]({{bbox}});
out center;
```

Select a saved profile and choose **Edit** to rename it, change the query, or delete it. Built-in profiles stay available when you customize a copy.

## Back up or share a profile

Select a profile and choose **Export** to download its name and query as JSON. The file excludes the server address and search results. On another browser, choose **Import**, select the file, review the query, and click **Save profile**. You can rename the copy before saving.

Custom profiles live in this browser’s site storage. Export them before clearing Windy’s site data or moving to a different device.

## Troubleshooting

| What you see | What to try |
| --- | --- |
| The plugin is missing from the gallery | Use [the direct installation URL](README.md#install). Replace the whole prefilled address so the domain appears only once. |
| No dots | Check the server’s region, zoom in on a known location, and try **Windmills** or **Weather stations**. |
| Some objects were skipped | Change the last line to `out center;` for ways and relations. |
| The map moved but the count stayed the same | Click **Run in current view** to search the new area. |
| A timeout or HTTP 502/504 | Zoom in to reduce the search area or choose a different server. |
| A custom server fails | Check the HTTPS interpreter path and its cross-origin settings. Try a worldwide server with the same profile. |
| A query fails to parse | Check the quotation marks, semicolons, `[out:json]`, and `({{bbox}})`. Compare with the drinking water example above. |
