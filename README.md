# Overpass Overlay for Windy

[**Read the user guide**](README-USERS.md) · [Install](#install) · [Open in Windy](https://www.windy.com/plugin/overpass-overlay)

![Overpass Overlay for Windy — red dots on a coastal wind map](assets/social-preview.jpg)

See where wind turbines, weather stations, or other OpenStreetMap features sit on Windy’s weather map. Each match appears as a solid red dot. Start with a built-in search or write your own Overpass query.

## Install

1. Open [Windy Plugins](https://www.windy.com/plugins) in a desktop browser. Choose **Load plugin directly from URL**. This plugin is unlisted.
2. Replace the entire prefilled address with the URL below.

   ```text
   https://windy-plugins.com/13458720/windy-plugin-overpass-overlay/0.2.0/plugin.min.js
   ```

3. If you trust the source, select **Install untrusted plugin**. Open **Overpass Overlay** from Windy’s menu.

## Try it on a wind farm

Zoom in on an area with wind turbines. Select **Windmills** and click **Run in current view**. Pan or zoom to another area and run the search again when you’re ready. **Clear** removes the dots.

[Choose a faster server](README-USERS.md#choose-a-server) · [Create a search](README-USERS.md#create-a-profile) · [Troubleshoot](README-USERS.md#troubleshooting)

Data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

<details>
<summary>Develop the plugin locally</summary>

Use Node.js 22.18 or later. Run `npm install`, then `npm start`. Open [the local bundle](https://localhost:9999/plugin.js) and accept the development certificate. In [Windy developer mode](https://www.windy.com/developer-mode), load `https://localhost:9999/plugin.js`.

Run `npm test` to check the query logic. Stop the development server before running `npm run build` to generate `dist/`.

Built from the [official template](https://github.com/windycom/windy-plugin-template). See the [Windy Plugins Guide](https://docs.windy-plugins.com/) for development and publishing.

</details>
