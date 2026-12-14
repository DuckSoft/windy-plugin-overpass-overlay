export interface Point {
    lat: number;
    lon: number;
}

interface Bounds {
    south: number;
    west: number;
    north: number;
    east: number;
}

// Consume quoted tag values and comments before looking for a viewport in the QL.
const ignored = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\/\/[^\n\r]*|\/\*[\s\S]*?\*\//;
const coordinate = String.raw`[+-]?(?:\d+(?:\.\d*)?|\.\d+)`;
const tuple = String.raw`\s*${coordinate}(?:\s*,\s*${coordinate}){3}\s*`;
const viewport = new RegExp(
    String.raw`${ignored.source}|(\{\{\s*bbox\s*\}\}|\(${tuple}\)|\[\s*bbox\s*:${tuple}\])`,
    'g',
);

function substituteViewport(query: string, value: string): string {
    let found = false;
    const result = query.replace(viewport, (token, bbox) => {
        if (!bbox) {
            return token;
        }
        found = true;
        if (token.startsWith('(')) {
            return `(${value})`;
        }
        if (token.startsWith('[')) {
            return `[bbox:${value}]`;
        }
        return value;
    });
    if (!found) {
        throw new Error('Add a viewport filter such as ({{bbox}}) to the Overpass query.');
    }
    return result;
}

export function viewportTemplate(query: string): string {
    return substituteViewport(query, '{{bbox}}');
}

function longitude(value: number): number {
    const wrapped = value % 360;
    if (wrapped > 180) {
        return wrapped - 360;
    }
    return wrapped < -180 ? wrapped + 360 : wrapped;
}

export function prepareQuery(query: string, { south, west, north, east }: Bounds): string {
    // Overpass accepts west > east for a dateline crossing. A full world must not wrap to zero.
    const world = Math.abs(east - west) >= 360;
    const bbox = [
        Math.max(-90, south),
        world ? -180 : longitude(west),
        Math.min(90, north),
        world ? 180 : longitude(east),
    ];
    return substituteViewport(query, bbox.join(','));
}

interface OverpassResult {
    remark?: string;
    elements?: ((Point & { type: 'node' }) | { type: 'way' | 'relation'; center?: Point })[];
}

export const servers = [
    ['VK Maps · Worldwide', 'https://maps.vk.com/osm/tools/overpass/api/interpreter'],
    ['Overpass API · Worldwide', 'https://overpass-api.de/api/interpreter'],
    ['Dresel · Asia only', 'https://ovp.dresel.systems/api-as/interpreter'],
    ['Dresel · Europe only', 'https://ovp.dresel.systems/api/interpreter'],
    ['Dresel · North America only', 'https://ovp.dresel.systems/api-na/interpreter'],
    ['Dresel · Central America only', 'https://ovp.dresel.systems/api-ca/interpreter'],
    ['Dresel · South America only', 'https://ovp.dresel.systems/api-sa/interpreter'],
    ['Dresel · Africa only', 'https://ovp.dresel.systems/api-af/interpreter'],
    ['Dresel · Oceania only', 'https://ovp.dresel.systems/api-oc/interpreter'],
];

export function interpreterUrl(value: string): string {
    const url = URL.canParse(value) ? new URL(value) : null;
    if (!url || url.protocol !== 'https:' || url.username || url.password || url.hash) {
        throw new Error('Enter a full HTTPS interpreter URL without credentials or a fragment.');
    }
    return url.href;
}

export async function fetchPoints(
    endpoint: string,
    query: string,
    signal: AbortSignal,
): Promise<{ points: Point[]; skipped: number }> {
    const response = await fetch(interpreterUrl(endpoint), {
        credentials: 'omit',
        method: 'POST',
        body: new URLSearchParams({ data: query }),
        signal,
    });
    if (!response.ok) {
        // The interpreter usually sends QL parse errors as HTML, even with [out:json].
        const text = (await response.text()).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        const detail = text.slice(Math.max(0, text.indexOf('Error:'))).slice(0, 400);
        throw new Error(`Overpass HTTP ${response.status}: ${detail || response.statusText}`);
    }

    let result: OverpassResult;
    try {
        result = await response.json();
    } catch (error) {
        if (error instanceof SyntaxError) {
            throw new Error('Expected JSON from Overpass. Start the query with [out:json];');
        }
        throw error;
    }
    if (result?.remark) {
        throw new Error(`Overpass: ${result.remark}`);
    }
    if (!Array.isArray(result?.elements)) {
        throw new Error('The Overpass response is missing its elements array.');
    }

    const points: Point[] = [];
    for (const element of result.elements) {
        const point = element?.type === 'node' ? element : element?.center;
        if (
            point &&
            Number.isFinite(point.lat) && Math.abs(point.lat) <= 90 &&
            Number.isFinite(point.lon) && Math.abs(point.lon) <= 180
        ) {
            points.push({ lat: point.lat, lon: point.lon });
        }
    }
    return { points, skipped: result.elements.length - points.length };
}
