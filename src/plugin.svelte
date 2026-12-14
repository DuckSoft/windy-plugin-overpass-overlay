<div class="plugin__mobile-header">{config.title}</div>
<section class="plugin__content">
    <div class="plugin__title plugin__title--chevron-back" on:click={() => bcast.emit('rqstOpen', 'menu')}>
        {config.title}
    </div>
    <div class="overlay-panel">
        {#if draft}
            <form on:submit|preventDefault={save}>
                <label>Profile name<input required bind:value={draft.name} /></label>
                <label>Overpass QL<textarea rows="7" required spellcheck="false" bind:value={draft.query}></textarea></label>
                <p>Use <code>{'({{bbox}})'}</code> for the current map view. Pasted numeric bounds are replaced when you save.</p>
                <p>Use <code>[out:json]</code> and <code>out center;</code> for ways and relations.</p>
                <div class="actions">
                    <button class="primary" type="submit">Save profile</button>
                    <button type="button" on:click={() => edit(null)}>Cancel</button>
                    {#if updating}
                        <button type="button" class="danger" on:click={removeProfile}>Delete</button>
                    {/if}
                </div>
            </form>
        {:else}
            <label>Query profile
                <select value={selected.name} on:change={e => select(profiles[e.currentTarget.selectedIndex])}>
                    {#each profiles as profile}
                        <option value={profile.name}>{profile.name}</option>
                    {/each}
                </select>
            </label>
            <div class="actions">
                <button on:click={() => edit({ name: '', query: '[out:json];\nnode["amenity"="drinking_water"]({{bbox}});\nout;' })}>New</button>
                {#if presets.includes(selected)}
                    <button on:click={() => edit({ ...selected, name: `${selected.name} copy` })}>Customize</button>
                {:else}
                    <button on:click={() => edit({ ...selected }, true)}>Edit</button>
                {/if}
                <button on:click={() => downloadProfile(selected)}>Export</button>
                <button on:click={() => fileInput.click()}>Import</button>
                <input type="file" hidden accept=".json,application/json" bind:this={fileInput} on:change={importProfile} />
            </div>
            <pre>{selected.query}</pre>
            <label>Overpass server
                <select value={server} on:change={e => changeServer(e.currentTarget.value)}>
                    {#each servers as [name, url]}
                        <option value={url}>{name}</option>
                    {/each}
                    <option value="">Custom URL</option>
                </select>
            </label>
            {#if !server}
                <label>Interpreter URL
                    <input type="url" spellcheck="false" placeholder="https://example.org/api/interpreter"
                        bind:value={customUrl} on:input={clear} on:change={rememberServer} />
                </label>
                <small>Use a trusted HTTPS server that allows requests from www.windy.com. This URL is saved locally.</small>
            {/if}
            <div class="actions">
                {#if request}
                    <button class="primary" on:click={clear}>Cancel query</button>
                {:else}
                    <button class="primary" on:click={run}>Run in current view</button>
                    {#if result}<button on:click={clear}>Clear</button>{/if}
                {/if}
            </div>
            <div role="status">
                {#if request}
                    Searching OpenStreetMap…
                {:else if result}
                    <span class="dot"></span> {result.count.toLocaleString()} {result.count === 1 ? 'object' : 'objects'}
                    {#if result.skipped}<p>Skipped {result.skipped} without coordinates. Try <code>out center;</code></p>{/if}
                    {#if moved}<p>Map moved. Run again to search this view.</p>{/if}
                {:else if !error}
                    Pan or zoom to the area you want to search.
                {/if}
            </div>
        {/if}
        {#if error}<p role="alert">{error}</p>{/if}
        {#if storageError}<p role="alert">{storageError}</p>{/if}
        <footer>
            Profiles and server settings are saved in this browser. Running a query sends it and your map bounds to the selected server.
            <br />Data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>
        </footer>
    </div>
</section>

<script lang="ts">
    import { onMount } from 'svelte';
    import bcast from '@windy/broadcast';
    import { map } from '@windy/map';
    import config from './pluginConfig';
    import { drawDots } from './dots';
    import { fetchPoints, interpreterUrl, prepareQuery, servers } from './overpass';
    import { downloadProfile, loadProfiles, presets, profileFrom, saveProfiles } from './profiles';
    import type { Profile } from './profiles';

    const serverKey = `${config.name}.server`;
    let server = servers[0][1];
    let customUrl = '';
    let custom: Profile[] = [];
    let selected = presets[0];
    $: profiles = [...presets, ...custom];
    let draft: Profile | null = null;
    let updating = false;
    let fileInput: HTMLInputElement;
    let error = '';
    let storageError = '';
    let request: AbortController | null = null;
    let result: { count: number; skipped: number } | null = null;
    let removeDots: (() => void) | undefined;
    let moved = false;

    function clear() {
        request?.abort();
        request = null;
        removeDots?.();
        removeDots = undefined;
        result = null;
        error = '';
        moved = false;
    }

    function changeServer(value: string) {
        clear();
        server = value;
        if (server || customUrl) rememberServer();
    }

    function rememberServer() {
        try {
            localStorage.setItem(serverKey, interpreterUrl(server || customUrl));
        } catch (e) {
            if (e instanceof DOMException) storageError = 'Server preference could not be saved in this browser.';
            else error = e.message;
        }
    }

    async function run() {
        clear();
        const controller = new AbortController();
        request = controller;
        try {
            const bounds = map.getBounds();
            const query = prepareQuery(selected.query, {
                south: bounds.getSouth(), west: bounds.getWest(), north: bounds.getNorth(), east: bounds.getEast(),
            });
            const { points, skipped } = await fetchPoints(server || customUrl, query, controller.signal);
            if (controller.signal.aborted) return;
            if (points.length) removeDots = drawDots(points);
            result = { count: points.length, skipped };
        } catch (e) {
            if (!controller.signal.aborted) error = e.message;
        } finally {
            if (request === controller) request = null;
        }
    }

    function select(profile: Profile) {
        clear();
        selected = profile;
        draft = null;
    }

    function edit(profile: Profile | null, existing = false) {
        clear();
        draft = profile;
        updating = existing;
    }

    function updateProfiles(next: Profile[], active: Profile) {
        try {
            saveProfiles(next);
            custom = next;
            select(active);
        } catch {
            error = 'Could not save profiles. Check your browser’s site storage settings.';
        }
    }

    function save() {
        try {
            const profile = profileFrom(draft);
            if (profiles.some(p => p.name === profile.name && !(updating && p === selected))) {
                error = 'That name is already in use. Choose another name.';
                return;
            }
            updateProfiles(updating ? custom.map(p => p === selected ? profile : p) : [...custom, profile], profile);
        } catch (e) {
            error = e.message;
        }
    }

    function removeProfile() {
        if (confirm(`Delete “${selected.name}”?`)) {
            updateProfiles(custom.filter(p => p !== selected), presets[0]);
        }
    }

    async function importProfile() {
        const file = fileInput.files?.[0];
        if (!file) return;
        fileInput.value = '';
        try {
            const profile = profileFrom(JSON.parse(await file.text()));
            if (profiles.some(p => p.name === profile.name)) profile.name += ' copy';
            edit(profile);
        } catch (e) {
            error = e instanceof SyntaxError ? 'Choose a valid JSON file.' : e.message;
        }
    }

    onMount(() => {
        try {
            const saved = localStorage.getItem(serverKey);
            if (saved) {
                server = servers.some(([, url]) => url === saved) ? saved : '';
                if (!server) customUrl = saved;
            }
        } catch {
            storageError = 'Server preference could not be loaded from this browser.';
        }
        try {
            custom = loadProfiles();
        } catch {
            storageError = 'Saved profiles could not be loaded from this browser.';
        }
        const onMove = () => { moved = true; };
        map.on('moveend', onMove);
        return () => {
            map.off('moveend', onMove);
            clear();
        };
    });
</script>

<style lang="less">
    .overlay-panel {
        line-height: 1.45;
        overflow-wrap: anywhere;
        padding-bottom: 1em;
    }
    .overlay-panel, form, label { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); }
    label { font-weight: 600; gap: 5px; }
    input:not([hidden]), textarea, select, pre {
        box-sizing: border-box;
        width: 100%;
        padding: 10px;
        border: 1px solid #8888;
        border-radius: 8px;
        font: inherit;
        font-weight: normal;
        color: #272829;
        background: #fff;
    }
    pre, textarea { font: 13px/1.55 ui-monospace, monospace; white-space: pre-wrap; }
    textarea { resize: vertical; }
    pre { max-height: 12em; overflow: auto; color: inherit; background: #8881; }
    .actions { display: flex; flex-wrap: wrap; gap: 6px; }
    button {
        cursor: pointer;
        padding: 8px 11px;
        border: 0;
        border-radius: 20px;
        font: inherit;
        color: inherit;
        background: #8882;
    }
    button:hover { background: #8884; }
    .primary { background: #ffc340; color: #332400; font-weight: 600; flex: 1; }
    .primary:hover { background: #ffd576; }
    .dot { display: inline-block; width: 8px; height: 8px; background: red; border-radius: 50%; }
    .danger, [role='alert'] { color: #ffbaba; background: #601b20; border-radius: 8px; padding: 8px; }
    footer { border-top: 1px solid #8885; padding-top: 12px; font-size: 13px; }
    a { text-decoration: underline; }
</style>
