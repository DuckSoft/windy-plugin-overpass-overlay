import assert from 'node:assert/strict';
import test from 'node:test';
import { fetchPoints, prepareQuery, viewportTemplate } from '../src/overpass.ts';

const endpoint = 'https://overpass.example.org/api/interpreter';
const bounds = { south: -5, west: 170, north: 10, east: 190 };

test('pasted windmill coordinates follow the viewport across the antimeridian', () => {
    const pasted = '[out:json];node["generator:source"="wind"](40.92642245342387,116.12466554815745,41.97056307051275,120.15205134562723);out;';
    const template = '[out:json];node["generator:source"="wind"]({{bbox}});out;';
    assert.equal(viewportTemplate(pasted), template);
    const expected = '[out:json];node["generator:source"="wind"](-5,170,10,-170);out;';
    assert.equal(prepareQuery(pasted, bounds), expected);
    assert.equal(prepareQuery(template, { ...bounds, east: -170 }), expected);
});

test('a viewport spanning multiple worlds covers all longitudes in every filter', () => {
    const query = '[out:json][bbox:1, 2, 3, 4];(way({{bbox}});rel({{bbox}}););out center;';
    assert.equal(
        prepareQuery(query, { ...bounds, west: -270, east: 270 }),
        '[out:json][bbox:-5,-180,10,180];(way(-5,-180,10,180);rel(-5,-180,10,180););out center;',
    );
});

test('comments and quoted values cannot stand in for a viewport filter', () => {
    const query = '/* (1,2,3,4) */ node["name"="(1,2,3,4)"];out; // {{bbox}}';
    assert.throws(() => viewportTemplate(query), /\{\{bbox\}\}/);
    assert.equal(prepareQuery(`${query}\nway({{bbox}});`, bounds), `${query}\nway(-5,170,10,-170);`);
});

test('only usable node coordinates and returned centers become dots', async t => {
    t.mock.method(globalThis, 'fetch', async () => Response.json({
        elements: [
            { type: 'node', id: 1, lat: 0, lon: 0 },
            { type: 'way', center: { lat: 4, lon: 10 } },
            { type: 'relation', center: { lat: -20, lon: -170 } },
            { type: 'way' },
            { type: 'node', lat: null, lon: 25 },
            { type: 'node', lat: 91, lon: 25 },
        ],
    }));
    assert.deepEqual(await fetchPoints(endpoint, 'nwr(-5,170,10,-170);out center;', new AbortController().signal), {
        points: [{ lat: 0, lon: 0 }, { lat: 4, lon: 10 }, { lat: -20, lon: -170 }],
        skipped: 3,
    });
});

test('partial results and HTML parse errors surface as Overpass errors', async t => {
    const signal = new AbortController().signal;
    const request = t.mock.method(globalThis, 'fetch', async () =>
        Response.json({ elements: [{ type: 'node', lat: 1, lon: 2 }], remark: 'Query timed out' }),
    );
    await assert.rejects(fetchPoints(endpoint, 'node(1,2,3,4);out;', signal), /Query timed out/);
    request.mock.mockImplementation(async () =>
        new Response('<p><strong>Error</strong>: line 1: parse error</p>', { status: 400 }),
    );
    await assert.rejects(fetchPoints(endpoint, 'bad query', signal), /400.*line 1: parse error/);
});

test('invalid custom endpoints never receive the viewport query', async t => {
    const request = t.mock.method(globalThis, 'fetch', () => Response.json({ elements: [] }));
    for (const url of ['', '/api/interpreter', 'http://example.org', 'https://user:secret@example.org/']) {
        await assert.rejects(fetchPoints(url, 'node(1,2,3,4);out;', new AbortController().signal), /HTTPS/);
    }
    assert.equal(request.mock.callCount(), 0);
});
