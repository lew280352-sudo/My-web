(() => {
    const root = document.documentElement;

    function prepareCanvas(canvas, paint) {
        const context = canvas.getContext('2d');
        if (!context) return null;

        let frame = 0;
        function draw() {
            frame = 0;
            const { width, height } = canvas.getBoundingClientRect();
            if (!width || !height) return;
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            const pixelWidth = Math.round(width * ratio);
            const pixelHeight = Math.round(height * ratio);
            if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
            if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            context.clearRect(0, 0, width, height);
            paint(context, width, height, getComputedStyle(root));
        }
        function update() {
            if (!frame) frame = requestAnimationFrame(draw);
        }
        new ResizeObserver(update).observe(canvas);
        new MutationObserver(update).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
        update();
        return update;
    }

    function addFaces(model, points, faces, material, emissive = false) {
        faces.forEach(face => model.push({
            points: face.map(index => points[index]),
            material,
            emissive,
        }));
    }

    function prism(model, outline, back, front, material, emissive = false) {
        const size = outline.length;
        const frontFace = outline.map((_, index) => size + index);
        const backFace = outline.map((_, index) => size - 1 - index);
        const sides = outline.map((_, index) => {
            const next = (index + 1) % size;
            return [index, next, next + size, index + size];
        });
        const points = [back, front].flatMap(z => outline.map(([x, y]) => [x, y, z]));
        addFaces(model, points, [backFace, frontFace, ...sides], material, emissive);
    }

    function slab(model, x, y, z, width, height, depth, corner, material, emissive = false) {
        const a = x - width / 2;
        const b = x + width / 2;
        const low = y - height / 2;
        const high = y + height / 2;
        const outline = corner
            ? [[a + corner, low], [b - corner, low], [b, low + corner], [b, high - corner],
                [b - corner, high], [a + corner, high], [a, high - corner], [a, low + corner]]
            : [[a, low], [b, low], [b, high], [a, high]];
        prism(model, outline, z - depth / 2, z + depth / 2, material, emissive);
    }

    function wheel(model, x, y, z, radius, depth, material) {
        const steps = 12;
        const ring = Array.from({ length: steps }, (_, index) => {
            const radians = index * Math.PI * 2 / steps;
            return [y + Math.cos(radians) * radius, z + Math.sin(radians) * radius];
        });
        const points = [x - depth / 2, x + depth / 2]
            .flatMap(edge => ring.map(([cy, cz]) => [edge, cy, cz]));
        const near = ring.map((_, i) => i + steps);
        const far = ring.map((_, i) => steps - i - 1);
        const sides = ring.map((_, i) => {
            const next = (i + 1) % steps;
            return [i, next, next + steps, i + steps];
        });
        addFaces(model, points, [near, far, ...sides], material);
    }

    function buildRover() {
        const model = [];
        const screen = [];
        const eyes = [];
        [-1.39, 1.39].forEach(x => {
            [-.66, .66].forEach(z => {
                wheel(model, x, -.69, z, .43, .33, 'rubber');
                wheel(model, x * 1.13, -.69, z, .258, .09, 'side');
                wheel(model, x * 1.166, -.69, z, .125, .05, 'top');
            });
        });
        slab(model, 0, -.5, .01, 2.42, .42, 1.93, .09, 'rubber');
        slab(model, 0, .24, -.03, 2.72, 1.37, 1.88, .24, 'front');
        slab(screen, 0, .355, .939, 2.15, .81, .125, .151, 'rubber');
        slab(screen, 0, -.26, .983, 1.82, .17, .10, .045, 'side');
        [-.35, .35].forEach(x => slab(eyes, x, .36, 1.012, .19, .33, .043, .057, 'eye', true));
        [-.34, 0, .34].forEach(z => slab(model, 0, .94, z, 1.35, .06, .105, .02, 'top'));
        slab(model, .99, 1.18, -.62, .07, .54, .07, 0, 'side');
        slab(model, .99, 1.5, -.62, .22, .2, .20, .05, 'accent', true);
        return [model, screen, eyes];
    }

    function buildStock() {
        const model = [];
        const grid = [];
        const bars = [];
        slab(model, 0, -.63, 0, 3.42, .27, 2.36, .08, 'rubber');
        slab(model, 0, -.445, 0, 3.33, .15, 2.27, .066, 'side');
        slab(model, 0, -.342, 0, 3.23, .065, 2.17, .03, 'top');
        [-.88, -.44, 0, .44, .88].forEach(z => {
            slab(grid, 0, -.298, z, 3.10, .029, .017, 0, 'side');
        });
        [-1.2, -.6, 0, .6, 1.2].forEach(x => {
            slab(grid, x, -.297, 0, .016, .029, 2.08, 0, 'side');
        });
        [
            [-1.04, .39, 'side'], [-.52, .70, 'front'], [0, .57, 'side'],
            [.52, 1.04, 'front'], [1.04, 1.42, 'accent'],
        ].forEach(([x, height, material]) => {
            slab(bars, x, height / 2 - .31, 0, .28, height, .47, .035, material);
            slab(bars, x, height + -.24, 0, .047, .18, .06, 0, 'eye', true);
        });
        return [model, grid, bars];
    }

    function buildBoard() {
        const model = [];
        const grid = [];
        const tiles = [];
        const ink = [];
        slab(model, 0, -.37, 0, 3.24, .32, 2.82, .075, 'rubber');
        slab(model, 0, -.17, 0, 3.26, .15, 2.80, .05, 'side');
        const steps = [-1.2, -.6, 0, .6, 1.2];
        steps.forEach((x, i) => {
            steps.forEach((z, j) => {
                const material = (i + j) % 2 ? 'front' : 'top';
                slab(grid, x, -.063, z * .86, .58, .085, .50, .023, material);
            });
        });
        const glyphs = [
            ['111', '001', '111', '100', '111'],
            ['000', '010', '111', '010', '000'],
            ['111', '001', '111', '001', '111'],
            ['000', '111', '000', '111', '000'],
            ['111', '100', '111', '001', '111'],
        ];
        glyphs.forEach((pattern, index) => {
            const x = steps[index];
            slab(tiles, x, .085, 0, .52, .22, .445, .034, index % 2 ? 'top' : 'accent');
            pattern.forEach((row, j) => [...row].forEach((pixel, i) => {
                if (pixel === '1') slab(ink, x + (i - 1) * .060, .200, (j - 2) * .058, .060, .012, .058, 0, 'rubber');
            }));
        });
        return [model, grid, tiles, ink];
    }

    function initializeModel() {
        const map = document.getElementById('project-map');
        if (!map) return;
        const canvas = map.querySelector('.project-model');
        const surface = map.querySelector('.model-surface');
        const controls = map.querySelector('.model-controls');
        const models = { robot: buildRover(), stock: buildStock(), math: buildBoard() };
        const orientations = {
            robot: { yaw: .51, pitch: .36 },
            stock: { yaw: .54, pitch: .5 },
            math: { yaw: .25, pitch: .72 },
        };
        const palette = {
            front: '--rover-front', top: '--rover-top', side: '--rover-side',
            rubber: '--rover-rubber', eye: '--rover-eye', accent: '--accent',
        };
        let active = map.dataset.stop;
        let { yaw, pitch } = orientations[active];
        let drag;

        function rgb(hex) {
            return [1, 3, 5].map(index => Number.parseInt(hex.slice(index, index + 2), 16));
        }

        function shade(values, amount) {
            return 'rgb(' + values.map(value => Math.round(value * amount)).join(', ') + ')';
        }

        function turn([x, y, z], sy, cy, sx, cx) {
            const depth = x * sy + z * cy;
            return [x * cy - z * sy, y * cx - depth * sx, y * sx + depth * cx];
        }

        const update = prepareCanvas(canvas, (context, width, height, style) => {
            const scale = Math.min(width * .16, height * (active === 'robot' ? .21 : .195));
            const center = [width / 2, height * .51];
            const sy = Math.sin(yaw), cy = Math.cos(yaw);
            const sx = Math.sin(pitch), cx = Math.cos(pitch);
            const colors = Object.fromEntries(Object.entries(palette)
                .map(([key, token]) => [key, rgb(style.getPropertyValue(token).trim())]));
            const camera = 8.5;
            function transformFace(face) {
                const points = face.points.map(point => turn(point, sy, cy, sx, cx));
                const [a, b, c] = points;
                const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
                const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
                const nx = uy * vz - uz * vy;
                const ny = uz * vx - ux * vz;
                const nz = ux * vy - uy * vx;
                if (nx * -a[0] + ny * -a[1] + nz * (camera - a[2]) <= 0) return null;
                const lighting = (nx * -.36 + ny * .62 + nz * .65) / Math.hypot(nx, ny, nz);
                return {
                    points,
                    depth: points.reduce((sum, point) => sum + point[2], 0) / points.length,
                    fill: shade(colors[face.material], face.emissive ? 1 : .62 + .38 * Math.max(0, lighting)),
                };
            }
            context.save();
            context.translate(center[0], height * .77);
            context.scale(1, .30);
            const radius = scale * 1.95;
            const shadow = context.createRadialGradient(0, 0, radius * .18, 0, 0, radius);
            shadow.addColorStop(0, style.getPropertyValue('--rover-shade').trim());
            shadow.addColorStop(1, 'transparent');
            context.fillStyle = shadow;
            context.fillRect(-radius, -radius, radius * 2, radius * 2);
            context.restore();

            function project([x, y, z]) {
                const perspective = camera / (camera - z);
                return [center[0] + x * scale * perspective, center[1] - y * scale * perspective];
            }

            // The projected faces form one touch target. The shadow and sky stay scrollable.
            const silhouette = [];
            context.lineJoin = 'round';
            context.lineWidth = .56;
            // Render decals and tiles over their supporting planes even at a shallow angle.
            models[active].forEach((layer, index) => {
                if (active === 'robot' && index > 0 && cy <= .13) return;
                const faces = layer.map(transformFace).filter(Boolean).sort((first, second) => first.depth - second.depth);
                faces.forEach(face => {
                    const projected = face.points.map(project);
                    silhouette.push('M' + projected.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ') + 'Z');
                    const [first, ...remaining] = projected;
                    context.beginPath();
                    context.moveTo(...first);
                    remaining.forEach(point => context.lineTo(...point));
                    context.closePath();
                    context.fillStyle = face.fill;
                    context.strokeStyle = face.fill;
                    context.fill();
                    context.stroke();
                });
            });
            surface.style.clipPath = 'path("' + silhouette.join('') + '")';
        });
        if (!update) return;
        map.dataset.modelReady = '';
        canvas.hidden = false;
        controls.hidden = false;
        map.querySelector('.map-instructions').textContent = 'Drag the model to rotate it.';

        function resetView() {
            ({ yaw, pitch } = orientations[active]);
            update();
        }

        new MutationObserver(() => {
            if (map.dataset.stop === active) return;
            active = map.dataset.stop;
            resetView();
        }).observe(map, { attributes: true, attributeFilter: ['data-stop'] });

        controls.addEventListener('click', event => {
            const action = event.target.closest('button')?.dataset.view;
            if (!action) return;
            if (action === 'reset') {
                resetView();
            } else {
                yaw += action === 'left' ? -.38 : .38;
                update();
            }
        });

        surface.addEventListener('pointerdown', event => {
            if (!event.isPrimary || event.button !== 0) return;
            drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
            surface.setPointerCapture(event.pointerId);
        });
        surface.addEventListener('pointermove', event => {
            if (drag?.id !== event.pointerId) return;
            yaw += (event.clientX - drag.x) * .012;
            pitch = Math.max(.05, Math.min(1.16, pitch + (event.clientY - drag.y) * .009));
            drag.x = event.clientX;
            drag.y = event.clientY;
            update();
        });
        surface.addEventListener('lostpointercapture', () => { drag = undefined; });
    }

    function initializeWave() {
        const demo = document.querySelector('.wave-demo');
        if (!demo) return;
        const range = demo.querySelector('input');
        const canvas = demo.querySelector('canvas');
        const update = prepareCanvas(canvas, (context, width, height, style) => {
            const mid = height / 2;
            const wavelength = Number(range.value) / 100;
            const waveWidth = width * (.17 + .48 * wavelength);
            context.strokeStyle = style.getPropertyValue('--line').trim();
            context.beginPath();
            context.moveTo(0, mid);
            context.lineTo(width, mid);
            context.stroke();
            context.strokeStyle = style.getPropertyValue('--accent').trim();
            context.lineWidth = 2.5;
            context.beginPath();
            for (let x = 0; x <= width; x++) {
                const y = mid + Math.sin(x / waveWidth * 2 * Math.PI) * height * .32;
                if (x) context.lineTo(x, y);
                else context.moveTo(x, y);
            }
            context.stroke();
        });
        if (!update) return;
        demo.hidden = false;
        range.disabled = false;
        range.addEventListener('input', update);
        demo.addEventListener('toggle', update);
    }

    initializeModel();
    initializeWave();
})();
