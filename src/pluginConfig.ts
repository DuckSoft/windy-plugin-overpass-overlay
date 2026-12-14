import type { ExternalPluginConfig } from '@windy/interfaces';

const config: ExternalPluginConfig = {
    name: 'windy-plugin-overpass-overlay',
    version: '0.1.0',
    icon: '\uD83D\uDD34',
    title: 'Overpass Overlay',
    description: 'Run saved Overpass queries and show OpenStreetMap objects in the current map view.',
    author: 'DuckSoft',
    repository: 'https://github.com/DuckSoft/windy-plugin-overpass-overlay',
    desktopUI: 'rhpane',
    mobileUI: 'fullscreen',
    routerPath: '/overpass-overlay',
    private: true,
};

export default config;
