import { viewportTemplate } from './overpass';

export interface Profile {
    name: string;
    query: string;
}

export const presets: Profile[] = [
    { name: 'Windmills', query: '[out:json];\nnode["generator:source"="wind"]({{bbox}});\nout;' },
    { name: 'Weather stations', query: '[out:json];\nnwr["man_made"="monitoring_station"]["monitoring:weather"="yes"]({{bbox}});\nout center;' },
];

const storageKey = 'windy-plugin-overpass-overlay.profiles.v1';

export function profileFrom(value: unknown): Profile {
    if (!value || typeof value !== 'object' || !('name' in value) || typeof value.name !== 'string' ||
        !('query' in value) || typeof value.query !== 'string') {
        throw new Error('Choose a JSON profile with a name and a query.');
    }
    const name = value.name.trim();
    if (!name) throw new Error('Enter a profile name.');
    return { name, query: viewportTemplate(value.query.trim()) };
}

export function loadProfiles(): Profile[] {
    const data = localStorage.getItem(storageKey);
    return data ? JSON.parse(data).map(profileFrom) : [];
}

export function saveProfiles(profiles: Profile[]) {
    localStorage.setItem(storageKey, JSON.stringify(profiles));
}

export function downloadProfile(profile: Profile) {
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.download = `${profile.name}.json`;
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
