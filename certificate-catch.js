(() => {
    const section = document.getElementById('CertificateCatch');
    const field = section.querySelector('.catch-field');
    const canvas = field.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas;

    function rect(x, y, w, h, fill) {
        ctx.fillStyle = fill;
        ctx.fillRect(Math.round(x), Math.round(y), w, h);
    }

    function line(x, y, endX, endY, size, color) {
        const steps = Math.max(1, Math.ceil(Math.hypot(endX - x, endY - y)));
        for (let i = 0; i <= steps; i++) {
            rect(x + (endX - x) * i / steps - size / 2,
                y + (endY - y) * i / steps - size / 2, size, size, color);
        }
    }

    function poly(fill, x, y, ...points) {
        ctx.beginPath();
        ctx.moveTo(Math.round(x), Math.round(y));
        for (let i = 0; i < points.length; i += 2) {
            ctx.lineTo(Math.round(points[i]), Math.round(points[i + 1]));
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
    }

    function sprite(rows, palette) {
        const image = document.createElement('canvas');
        image.height = rows.length;
        image.width = Math.max(...rows.map(row => row.length));
        const brush = image.getContext('2d');
        rows.forEach((row, y) => [...row].forEach((key, x) => {
            if (!palette[key]) return;
            brush.fillStyle = palette[key];
            brush.fillRect(x, y, 1, 1);
        }));
        return image;
    }
    // Lew’s pixel portrait from Reef Run.
    const head = sprite([
        '.....###########......',
        '...##hhhhhhhhhhh##....',
        '..#hhllllllhhhhhhh#...',
        '.#hhllhhhhhhhhhhhhh#..',
        '.#hlhhhhhjjhhhhhhhhh#.',
        '#hhhhhhhjhhhhhhhjjhh#.',
        '#hhhhhhjhhhhhhhsjssh#.',
        '#hhhhhjhhhhhhsssss###.',
        '#hhhhhhhhhhsssssssss#.',
        '.#hhhhhhhhhssssss@@s#.',
        '.#hhhhhhsshhsssssw@s#.',
        '..#hhhhsbbs##ssssssss#',
        '...#hhhbsbssb##wwwwww#',
        '...#hhhbsssbtt#wwwwwc#',
        '....#hhhbbtttt#cccccw#',
        '....#hhhttttttcwwwwc#.',
        '.....##tttttttcwccc#..',
        '.......#tttttttccc#...',
        '.......#ttttttt###....',
        '.......#tttttt#.......'
    ], {'#':'#11152a',h:'#24243a',l:'#41415b',j:'#191a2d',s:'#f3b182',t:'#c47959',b:'#da8d65',
        w:'#fffdf0',c:'#c7dfdf','@':'#1b1620'});

    function paintClassroom() {
        const wall = ctx.createLinearGradient(0, 0, 0, height);
        wall.addColorStop(0, '#273851');
        wall.addColorStop(.67, '#394963');
        wall.addColorStop(1, '#252d48');
        rect(0, 0, width, height, wall);

        // Evening windows, a chalkboard, and the school hall floor.
        rect(195, 15, 151, 85, '#1c253d');
        const sunset = ctx.createLinearGradient(0, 18, 0, 94);
        sunset.addColorStop(0, '#6672ad');
        sunset.addColorStop(.63, '#df8b89');
        sunset.addColorStop(1, '#ffb47b');
        rect(199, 19, 143, 77, sunset);
        for (let row = -12; row <= 12; row++) {
            const half = Math.floor(Math.sqrt(144 - row * row));
            rect(300 - half, 61 + row, half * 2, 1, '#ffe5a3');
        }
        for (let x = 199; x < 342; x += 7) {
            const top = 71 + Math.round(Math.sin(x * 1.7) * 6 + Math.cos(x * .44) * 7);
            rect(x, top, 6, 96 - top, '#59577d');
            rect(x + 1, top + 3, 1, 2, '#efad87');
        }
        for (const x of [244, 294]) rect(x, 17, 4, 81, '#263049');
        rect(197, 57, 146, 3, '#263049');
        rect(194, 98, 154, 4, '#8c6d77');

        rect(15, 22, 160, 63, '#24223a');
        rect(19, 24, 152, 57, '#927278');
        rect(22, 27, 146, 51, '#234849');
        rect(24, 29, 142, 2, '#365f5c');
        for (let i = 0; i < 4; i++) {
            rect(33, 42 + 6 * i, 11 + (i * 13) % 22, 1, '#68968a');
            rect(77, 42 + 6 * i, 24 - 3 * i, 1, '#5b8a82');
        }
        rect(19, 81, 152, 3, '#bc9180');
        rect(30, 79, 8, 2, '#e8cfad');
        rect(42, 79, 6, 2, '#ed9a99');
        rect(0, 115, width, height - 115, '#343956');
        rect(0, 115, width, 3, '#72728c');

        for (let x = -170; x < width + 180; x += 32) {
            line(180 + (x - 180) * .45, 118, x, height, 1, '#494967');
        }
        for (const y of [124, 134, 149, 165]) rect(0, y, width, 1, '#494967');
        poly('#d5997b26', 204, 116, 337, 116, 359, height, 115, height);
        for (const x of [213, 245, 270, 318]) {
            line(x, 116, x - 42, height, 1, '#ffd09039');
        }
    }

    function drawStudent(x, y, stride) {
        const dark = '#121a33';
        const warm = '#f1b085';
        const cuff = '#bacce5';
        const step = Math.round(stride * 3);
        rect(x - 11, y + 25, 24, 2, '#182238bd');
        for (const side of [-1, 1]) {
            const leg = x + side * 4 + step * side;
            rect(leg - 2, y + 10, 5, 13, dark);
            rect(leg - 1, y + 12, 3, 8, warm);
            rect(leg - 1, y + 17, 3, 4, '#fff9eb');
            rect(leg - 2, y + 21, 7, 3, dark);
            rect(leg - 1, y + 23, 6, 1, '#747b90');
        }
        poly(dark, x-7,y-1, x+7,y-1, x+9,y+12, x+2,y+15, x-8,y+13);
        rect(x-6,y+1,13,10,'#303e68');
        rect(x-4,y+8,4,5,'#3f517d');
        rect(x-7,y-3,15,3,'#25203a');
        rect(x-4,y-2,4,2,'#dfba66');

        poly(dark, x-6,y-17, x+5,y-17, x+11,y-9, x+8,y, x-7,y, x-10,y-10);
        poly('#fff5e8',x-5,y-16,x+4,y-16,x+8,y-9,x+6,y-3,x-6,y-3,x-8,y-10);
        poly(cuff,x-5,y-17,x,y-14,x+4,y-17,x+2,y-11,x-2,y-12);
        rect(x,y-12,1,8,'#9aa9c5');
        rect(x+3,y-10,3,2,'#7796b6');
        rect(x+3,y-7,3,2,'#bccbe4');
        line(x+6,y-12,x+12,y-7,6,dark);
        line(x+6,y-12,x+12,y-7,4,'#fff4e6');
        line(x+12,y-7,x+18,y-12,6,dark);
        line(x+12,y-7,x+18,y-12,4,warm);
        ctx.drawImage(head, x - 12, y - 37);
    }

    function drawCertificate(x, y, variant) {
        const ribbon = ['#aa5384', '#3f81ae', '#318279'][variant];
        rect(x - 12, y - 9, 24, 18, '#282138');
        rect(x - 11, y - 8, 22, 16, '#ffe9ab');
        rect(x - 10, y - 7, 20, 14, '#fff9dc');
        rect(x - 9, y - 6, 18, 2, ribbon);
        rect(x - 8, y - 1, 9, 1, '#8c776e');
        rect(x - 8, y + 2, 7, 1, '#baa58f');
        rect(x + 4, y + 3, 4, 4, ribbon);
        rect(x + 3, y, 6, 5, '#d28835');
        rect(x + 4, y + 1, 4, 3, '#ffcf66');
    }

    paintClassroom();
    const classroom = document.createElement('canvas');
    classroom.width = width;
    classroom.height = height;
    classroom.getContext('2d').drawImage(canvas, 0, 0);

    const player = { x: 52, y: 99, stride: 0 };
    const directions = {
        ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
    };
    const buttons = [...section.querySelectorAll('[data-move]')];
    const keys = new Set();
    const pointers = new Map();
    const storageKey = 'lew.certificateCatch.best';
    const pause = section.querySelector('#catch-pause');
    const action = section.querySelector('#catch-action');
    const result = section.querySelector('#catch-result');
    const overlay = section.querySelector('.catch-overlay');
    const scoreLabel = section.querySelector('#catch-score');
    const bestLabel = section.querySelector('#catch-best');
    const chancesLabel = section.querySelector('#catch-chances');
    const status = section.querySelector('#catch-status');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let best = 0;
    try { best = Math.max(0, parseInt(localStorage.getItem(storageKey), 10) || 0); } catch {}
    bestLabel.textContent = best;
    let mode = 'ready';
    let score = 0, chances = 3, elapsed = 0, spawned = 0, nextLaunch = 0;
    let certificates = [], effects = [], frame = 0, previous = 0;

    function updateDirectionButtons() {
        const activePointers = [...pointers.values()];
        for (const button of buttons) {
            const direction = button.dataset.move;
            button.classList.toggle('is-held', keys.has(direction) || activePointers.includes(direction));
        }
    }

    function clearInput() {
        keys.clear();
        pointers.clear();
        updateDirectionButtons();
    }

    function draw() {
        ctx.drawImage(classroom, 0, 0);
        if (mode === 'ready') {
            drawCertificate(269, 46, 1);
            drawCertificate(315, 101, 0);
        }
        for (const item of certificates) drawCertificate(item.x, item.y, item.tone);
        drawStudent(Math.round(player.x), Math.round(player.y), Math.sin(player.stride));
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        for (const effect of effects) {
            const y = effect.y - (motion.matches ? 0 : (.55 - effect.life) * 21);
            ctx.globalAlpha = Math.min(1, effect.life * 5);
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#192038';
            ctx.strokeText('+1', effect.x, y);
            ctx.fillStyle = '#ffe299';
            ctx.fillText('+1', effect.x, y);
        }
        ctx.globalAlpha = 1;
    }

    function setMode(value) {
        mode = value;
        overlay.hidden = value === 'playing';
        pause.disabled = value !== 'playing' && value !== 'paused';
        pause.textContent = value === 'paused' ? 'Resume' : 'Pause';
        action.textContent = value === 'paused' ? 'Resume' : value === 'over' ? 'Play again' : 'Start game';
        result.hidden = value !== 'over' && value !== 'paused';
        if (value === 'over') {
            result.textContent = score === 1 ? '1 certificate caught' : score + ' certificates caught';
            status.textContent = 'Round over. ' + result.textContent + '.';
        } else if (value === 'paused') {
            result.textContent = 'Paused';
            status.textContent = 'Game paused.';
        }
    }

    function schedule() {
        previous = performance.now();
        frame = requestAnimationFrame(loop);
    }

    function start() {
        if (mode === 'paused') {
            setMode('playing');
            field.focus({ preventScroll: true });
            schedule();
            return;
        }
        if (mode === 'playing') return;
        score = 0;
        chances = 3;
        elapsed = spawned = nextLaunch = 0;
        certificates = [];
        effects = [];
        Object.assign(player, { x: 52, y: 99, stride: 0 });
        clearInput();
        scoreLabel.textContent = score;
        chancesLabel.textContent = chances;
        setMode('playing');
        status.textContent = 'Game started. Move to catch the flying certificates.';
        field.focus({ preventScroll: true });
        draw();
        schedule();
    }

    function pauseGame() {
        if (mode !== 'playing') return;
        cancelAnimationFrame(frame);
        clearInput();
        setMode('paused');
    }

    function move(dt) {
        const active = new Set([...keys, ...pointers.values()]);
        let dx = 0, dy = 0;
        for (const direction of active) {
            const [x, y] = directions[direction];
            dx += x;
            dy += y;
        }
        const length = Math.hypot(dx, dy);
        if (!length) {
            player.stride = 0;
            return;
        }
        movePlayer(132 * dx * dt / length, 132 * dy * dt / length);
    }

    function movePlayer(dx, dy) {
        const oldX = player.x, oldY = player.y;
        player.x = Math.max(22, Math.min(width - 33, player.x + dx));
        player.y = Math.max(39, Math.min(height - 28, player.y + dy));
        player.stride += Math.hypot(player.x - oldX, player.y - oldY) * .18;
    }

    function launch() {
        const lanes = [39, 69, 102, 129];
        const lane = spawned < 4 ? [2, 0, 3, 1][spawned] : Math.floor(Math.random() * lanes.length);
        certificates.push({
            x: spawned === 0 ? width - 36 : width + 13,
            y: lanes[lane],
            lane: lanes[lane],
            phase: spawned * 1.7,
            tone: spawned % 3,
            speed: 94 + Math.min(56, score * 3),
        });
        spawned++;
        nextLaunch = elapsed + Math.max(.91, 1.58 - score * .028);
    }

    function catchCertificate(item) {
        score++;
        scoreLabel.textContent = score;
        effects.push({ x: item.x, y: item.y - 11, life: .55 });
        if (score <= best) return;
        best = score;
        bestLabel.textContent = best;
        try { localStorage.setItem(storageKey, String(best)); } catch {}
    }

    function advance(dt) {
        elapsed += dt;
        move(dt);
        if (elapsed >= nextLaunch) launch();
        for (const effect of effects) effect.life -= dt;
        effects = effects.filter(effect => effect.life > 0);
        const remaining = [];
        for (const item of certificates) {
            item.x -= item.speed * dt;
            item.y = item.lane + (motion.matches ? 0 : 3 * Math.sin(elapsed * 4 + item.phase));
            if (Math.abs(item.x - player.x - 7) <= 22 && Math.abs(item.y - player.y + 10) <= 19) {
                catchCertificate(item);
            } else if (item.x < -12) {
                chances--;
                chancesLabel.textContent = chances;
                if (!chances) {
                    clearInput();
                    setMode('over');
                    if (section.contains(document.activeElement)) action.focus({ preventScroll: true });
                    break;
                }
                status.textContent = chances === 1 ? 'One chance left.' : 'Two chances left.';
            } else {
                remaining.push(item);
            }
        }
        certificates = remaining;
    }

    function loop(now) {
        if (mode !== 'playing') return;
        let dt = Math.max(0, Math.min(.075, (now - previous) / 1000));
        previous = now;
        while (dt > 0 && mode === 'playing') {
            const step = Math.min(dt, 1 / 100);
            advance(step);
            dt -= step;
        }
        draw();
        if (mode === 'playing') frame = requestAnimationFrame(loop);
    }

    section.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.code === 'KeyP' && !event.repeat) {
            if (mode === 'playing') {
                pauseGame();
                action.focus({ preventScroll: true });
            } else if (mode === 'paused') start();
            return;
        }
        if (mode !== 'playing' || !Object.hasOwn(directions, event.code)) return;
        event.preventDefault();
        if (!keys.has(event.code)) {
            const [x, y] = directions[event.code];
            movePlayer(x * 5, y * 5);
        }
        keys.add(event.code);
        updateDirectionButtons();
    });
    window.addEventListener('keyup', event => {
        if (keys.delete(event.code)) updateDirectionButtons();
    });
    for (const button of buttons) {
        button.addEventListener('pointerdown', event => {
            if (mode !== 'playing' || event.button !== 0) return;
            event.preventDefault();
            button.setPointerCapture(event.pointerId);
            const direction = button.dataset.move;
            pointers.set(event.pointerId, direction);
            const [x, y] = directions[direction];
            movePlayer(x * 7, y * 7);
            updateDirectionButtons();
        });
        button.addEventListener('lostpointercapture', event => {
            pointers.delete(event.pointerId);
            updateDirectionButtons();
        });
        // Enter/Space on a focused direction button moves by one small step.
        button.addEventListener('click', event => {
            if (mode !== 'playing' || event.detail !== 0) return;
            const [x, y] = directions[button.dataset.move];
            movePlayer(x * 14, y * 14);
            draw();
        });
    }
    pause.addEventListener('click', () => {
        if (mode === 'paused') start();
        else {
            pauseGame();
            action.focus({ preventScroll: true });
        }
    });
    action.addEventListener('click', start);
    section.addEventListener('focusout', event => {
        if (!section.contains(event.relatedTarget)) pauseGame();
    });
    window.addEventListener('blur', pauseGame);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) pauseGame();
    });
    new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < .35) pauseGame();
    }, { threshold: .35 }).observe(field);
    section.hidden = false;
    section.closest('main').querySelector('.certificate-game-link').hidden = false;
    if (location.hash === '#CertificateCatch') {
        requestAnimationFrame(() => section.scrollIntoView());
    }
    draw();
})();
