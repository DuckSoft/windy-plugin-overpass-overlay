# Working on Overpass Overlay for Windy

This is a TypeScript and Svelte plugin for Windy.com. Windy supplies the map, plugin lifecycle, and `@windy/*` runtime modules. The project uses Windy’s Rollup template. The files under `examples/` are upstream examples. The shipped entry point is `src/plugin.svelte`.

## Where to work

| Area | Files and responsibilities |
| --- | --- |
| Panel and lifecycle | `src/plugin.svelte` coordinates profile editing, server choice, query state, and map listeners. |
| Queries | `src/overpass.ts` handles viewport substitution, endpoint validation, HTTP requests, and coordinate extraction. `test/overpass.test.mjs` exercises these behaviors. |
| Profiles | `src/profiles.ts` defines presets, validates imports, stores custom profiles, and downloads JSON. |
| Rendering | `src/dots.ts` draws projected coordinates on one canvas attached to the map container. |
| Distribution | `src/pluginConfig.ts` defines Windy metadata. `package.json` holds the npm version and scripts. `rollup.config.js` builds the bundles. |
| Documentation | `README.md` contains the current install URL. `README-USERS.md` covers workflows. `assets/social-preview.jpg` is the repository banner. `src/screenshot.jpg` is the plugin screenshot bundled for Windy. |

## Behavior to preserve

- Run queries on explicit user action. Read map bounds at that point in south, west, north, east order. Preserve dateline crossings and full-world views. Ignore quoted strings and comments when replacing numeric bounding boxes.
- Cancel in-flight work on clear, server or profile changes, and unmount. A late response must never redraw old results or clear a newer request. Remove map listeners and layers on teardown.
- Keep the dot canvas in the stationary map container. Leaflet GL can reset the moving pane’s transform on zoom. Keep dots aligned in screen pixels and let pointer events reach the map.
- Preserve existing profile files and browser storage when changing schemas. Export only the profile name and query. Keep server preferences separate. Send the query and bounds only to the chosen endpoint. Avoid logging user queries, custom URLs, or credentials.
- Use `import type` for type-only dependencies. Follow the existing `@windy/*` imports and Svelte lifecycle conventions. Keep generated bundles in `dist/` out of source control.

## Development and checks

Use Node.js 22.18 or newer for the tests, which import TypeScript directly. Install dependencies with `npm install`. The template ignores `package-lock.json`.

- Run `npm test` for query and endpoint changes. Cover user-visible edge cases with small deterministic tests. Keep public Overpass servers out of automated tests.
- Run `npm run build` for changes to shipped code or metadata. Stop `npm start` first because the build recreates `dist/`.
- For panel or rendering changes, run `npm start`, open `https://localhost:9999/plugin.js` to accept the development certificate, and load that URL in [Windy developer mode](https://www.windy.com/developer-mode). The plugin needs Windy’s runtime to display the panel and map.
- Exercise the changed flow. For map changes, compare a known point with its projected pixel before and after pan and zoom. For lifecycle changes, check cancellation and cleanup. For storage changes, reopen the panel and check persistence. Validate returned JSON when testing live servers because an HTTP 200 can contain an HTML error.
- For documentation changes, check relative links, heading fragments, images, and the hosted installation URL. Keep end-user steps ahead of developer material.

## Publishing

Publish when requested. Target `DuckSoft/windy-plugin-overpass-overlay` explicitly in GitHub CLI commands because a clone may also have a template remote.

1. Set the same higher semantic version in `package.json` and `src/pluginConfig.ts`. Keep `private: true` for unlisted releases unless the owner requests a gallery release.
2. Run the relevant checks and push the intended revision to `main`. Dispatch `gh workflow run publish-plugin.yml -R DuckSoft/windy-plugin-overpass-overlay --ref main`. The workflow uses the `WINDY_API_KEY` Actions secret. Keep the value out of source files, logs, and chat.
3. Check the **Publish Plugin** step for `installUrl`. Verify that the exact URL serves JavaScript and opens in Windy with the local server stopped. Update the installation block in `README.md` to the verified URL. Documentation changes alone need no plugin release.

See [Windy’s plugin documentation](https://docs.windy-plugins.com/) and [publishing instructions](https://docs.windy-plugins.com/getting-started/publishing-plugin.html).
