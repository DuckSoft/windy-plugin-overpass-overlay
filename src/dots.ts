import type { LeafletGlMap } from '@windy/leaflet-gl';
import { isGlobeProjection, map } from '@windy/map';
import type { Point } from './overpass';

declare const L: typeof import('@windy/leaflet-gl');

const radius = 4;

// The map pane resets its transform on zoom. Keep projected screen pixels
// in the stationary map container, including when switching to globe mode.
class DotLayer extends L.Layer {
    private readonly canvas = document.createElement('canvas');
    private readonly ctx = this.canvas.getContext('2d')!;

    constructor(private readonly points: Point[]) {
        super();
        this.canvas.className = 'overpass-dots';
        this.canvas.style.cssText = 'position:absolute;left:0;top:0;z-index:400;pointer-events:none';
    }

    onAdd(view: LeafletGlMap) {
        view.getContainer().appendChild(this.canvas);
        const gl = view.maplibreMap;
        gl.on('move', this.draw);
        gl.on('resize', this.draw);
        gl.on('projectiontransition', this.draw);
        this.draw();
        return this;
    }

    onRemove(view: LeafletGlMap) {
        const gl = view.maplibreMap;
        gl.off('move', this.draw);
        gl.off('resize', this.draw);
        gl.off('projectiontransition', this.draw);
        this.canvas.remove();
        return this;
    }

    private draw = () => {
        const { canvas, ctx } = this;
        const view = this.leafletMap!;
        const gl = view.maplibreMap;
        const { width, height, worldSize } = gl.transform;
        const ratio = window.devicePixelRatio;
        const w = Math.round(width * ratio);
        const h = Math.round(height * ratio);
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
        }
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        const globe = isGlobeProjection();
        const wrap = !globe && gl.getRenderWorldCopies();
        const location = new L.LngLat(0, 0);
        for (const { lat, lon } of this.points) {
            location.lat = lat;
            location.lng = lon;
            if (globe && gl.transform.isLocationOccluded(location)) continue;
            const { x, y } = gl.project(location);
            if (y < -radius || y > height + radius) continue;
            // Start at the leftmost visible world copy, including partial dots.
            const left = wrap ? x - worldSize * Math.floor((x + radius) / worldSize) : x;
            for (let px = left; px <= width + radius; px += worldSize) {
                if (px >= -radius) {
                    ctx.moveTo(px + radius, y);
                    ctx.arc(px, y, radius, 0, 2 * Math.PI);
                }
                if (!wrap) break;
            }
        }
        ctx.fill();
    };
}

export function drawDots(points: Point[]): () => void {
    const layer = new DotLayer(points).addTo(map);
    return () => map.removeLayer(layer);
}
