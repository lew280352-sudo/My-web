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

    const studentX = 102;
    const studentY = 101;
    const reachPoints = {
        ArrowUp: { x: 130, y: 38, label: '↑' },
        ArrowRight: { x: 145, y: 75, label: '→' },
        ArrowDown: { x: 130, y: 114, label: '↓' },
        ArrowLeft: { x: 66, y: 75, label: '←' },
    };
    const reachDuration = .28;

    function drawStudent() {
        const x = studentX, y = studentY;
        const dark = '#121a33';
        const warm = '#f1b085';
        const cuff = '#bacce5';
        const age = reach ? reachDuration - reach.remaining : 0;
        const reachingUp = reach?.direction === 'ArrowUp';
        const extension = reach ? Math.max(0, Math.min(1,
            age / (reachingUp ? .07 : .09), reach.remaining / (reachingUp ? .075 : .10))) : 0;
        const stretch = reachingUp ? extension * extension * (3 - 2 * extension) : 0;
        const lift = Math.round(11 * stretch);
        const lean = Math.round(4 * stretch);
        rect(x - 11, y + 25, 24, 2, '#182238bd');
        for (const side of [-1, 1]) {
            const leg = x + side * 4;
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
        // The shoulders rise and lean toward the top slot while the belt and shoes stay planted.
        const topX = x + lean, topY = y - lift;
        poly(dark, topX-6,topY-17, topX+5,topY-17, topX+11,topY-9, x+8,y, x-7,y, topX-10,topY-10);
        poly('#fff5e8',topX-5,topY-16,topX+4,topY-16,topX+8,topY-9,x+6,y-3,x-6,y-3,topX-8,topY-10);
        poly(cuff,topX-5,topY-17,topX,topY-14,topX+4,topY-17,topX+2,topY-11,topX-2,topY-12);
        line(topX,topY-12,x,y-5,1,'#9aa9c5');
        rect(topX+3,topY-10,3,2,'#7796b6');
        rect(topX+3,topY-7,3,2,'#bccbe4');
        ctx.drawImage(head, topX - 12, topY - 37);

        const shoulderX = topX + (reach?.direction === 'ArrowLeft' ? -3 : 6);
        const shoulderY = topY - 12;
        const idleX = x + 19, idleY = y - 13;
        let handX = idleX, handY = idleY;
        if (reach) {
            const { x: targetX, y: targetY } = reachPoints[reach.direction];
            handX += (targetX - idleX) * extension;
            handY += (targetY - idleY) * extension;
        }
        const elbowX = (shoulderX + handX) / 2 + 3 * stretch;
        const elbowY = (shoulderY + handY) / 2 + 4 * (1 - stretch);
        line(shoulderX, shoulderY, elbowX, elbowY, 7, dark);
        line(shoulderX, shoulderY, elbowX, elbowY, 5, '#fff4e6');
        line(elbowX, elbowY, handX, handY, 6, dark);
        line(elbowX, elbowY, handX, handY, 4, warm);
        rect(handX-3, handY-3, 7, 6, dark);
        rect(handX-2, handY-2, 5, 4, warm);
    }

    function drawSpot(point, active, special) {
        const color = active ? '#ffe9a7' : special ? '#a5eff098' : '#b5e3deaf';
        const { x, y } = point;
        rect(x-12,y-10,6,2,color);rect(x-12,y-10,2,6,color);
        rect(x+7,y-10,6,2,color);rect(x+11,y-10,2,6,color);
        rect(x-12,y+8,6,2,color);rect(x-12,y+4,2,6,color);
        rect(x+7,y+8,6,2,color);rect(x+11,y+4,2,6,color);
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = color;
        ctx.fillText(point.label, x, y-13);
    }

    function drawDecoy(x, y, variant) {
        if (variant === 0) {
            rect(x-6,y-9,12,18,'#271f37');
            rect(x-5,y-8,10,16,'#e07053');
            rect(x-4,y-8,8,2,'#dce1e3');
            rect(x-4,y-3,3,9,'#ffb27a');
            rect(x-4,y-2,8,3,'#fff2da');
            return;
        }
        poly('#241d36',x-10,y+4,x+3,y-9,x+9,y-4,x-4,y+9,x-11,y+10);
        poly('#ffd065',x-8,y+4,x+3,y-7,x+7,y-4,x-4,y+7);
        poly('#eadccd',x-8,y+4,x-4,y+7,x-9,y+8);
        poly('#ff869c',x+3,y-7,x+5,y-9,x+9,y-5,x+7,y-4);
    }

    function drawBonus(x, y) {
        rect(x-9,y-7,18,16,'#201f36');
        rect(x-8,y-4,16,12,'#9a6fdc');
        rect(x-9,y-6,18,4,'#c7a6ff');
        rect(x-2,y-6,4,14,'#ffe692');
        rect(x-6,y-11,5,4,'#ffe692');rect(x+1,y-11,5,4,'#ffe692');
        rect(x-4,y-9,8,3,'#dfb661');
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

    const frontLanes = ['ArrowUp', 'ArrowRight', 'ArrowDown'];
    const buttons = [...section.querySelectorAll('[data-reach]')];
    const storageKey = 'lew.certificateCatch.reach.best';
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
    let score = 0, chances = 3, elapsed = 0;
    let spawned = 0, nextLaunch = 0, nextArrival = 2, nextBonus = 8;
    let items = [], effects = [], reach = null, frame = 0, previous = 0;

    const musicButton = section.querySelector('#catch-sound');
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    let musicEnabled = true, music, musicTimer;
    try { musicEnabled = localStorage.getItem('lew.certificateCatch.music') !== 'off'; } catch {}

    function labelMusic() {
        musicButton.hidden = !AudioEngine;
        musicButton.setAttribute('aria-pressed', String(musicEnabled));
        musicButton.querySelector('span').textContent = musicEnabled ? 'Music on' : 'Music off';
    }

    function makeMusic() {
        const engine = new AudioEngine();
        const gain = engine.createGain();
        gain.gain.value = 0;
        gain.connect(engine.destination);
        const rate = 22050, beat = .49;
        const buffer = engine.createBuffer(1, Math.round(rate * beat * 32), rate);
        const samples = buffer.getChannelData(0);
        // An original eight-bar melody with soft, rounded chiptune notes.
        function note(pitch, start, duration, volume) {
            const offset = Math.round(start * beat * rate);
            const length = Math.round(duration * beat * rate);
            const frequency = 440 * 2 ** ((pitch - 69) / 12);
            for (let i = 0; i < length; i++) {
                const time = i / rate;
                const phase = 2 * Math.PI * frequency * time;
                const envelope = Math.min(1, time / .025, (length - i) / (rate * .085)) * Math.exp(-2.4 * time);
                samples[(offset + i) % samples.length] += volume * envelope *
                    (Math.sin(phase) + .15 * Math.sin(phase * 2) + .055 * Math.sin(phase * 3));
            }
        }
        const chords = [
            [50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 59, 62], [45, 52, 57, 61],
            [50, 57, 62, 66], [47, 54, 62, 66], [43, 50, 59, 62], [45, 52, 57, 64],
        ];
        const melody = [
            [69, 66, 74], [71, 74, 66], [67, 71, 74], [73, 69, 64],
            [66, 69, 78], [76, 74, 71], [74, 71, 69], [73, 76, 74],
        ];
        chords.forEach(([bass, ...chord], bar) => {
            const start = bar * 4;
            note(bass, start, 2.3, .17);
            chord.forEach((pitch, i) => note(pitch, start + 1 + i * .5, 1.35, .08));
            melody[bar].forEach((pitch, i) => note(pitch, start + [0.5, 1.5, 2.5][i], i === 2 ? 1.5 : .85, .17));
        });
        const source = engine.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(gain);
        source.start();
        return { engine, gain };
    }

    function syncMusic() {
        const play = mode === 'playing' && musicEnabled && AudioEngine;
        try {
            if (play && !music) music = makeMusic();
            if (!music) return;
            clearTimeout(musicTimer);
            const { engine, gain } = music;
            if (play && engine.state !== 'running') engine.resume().catch(() => {});
            gain.gain.setTargetAtTime(play ? .20 : 0, engine.currentTime, play ? .10 : .035);
            if (!play) musicTimer = setTimeout(() => engine.suspend().catch(() => {}), 230);
        } catch {
            musicEnabled = false;
            labelMusic();
        }
    }

    labelMusic();
    musicButton.addEventListener('click', () => {
        musicEnabled = !musicEnabled;
        try { localStorage.setItem('lew.certificateCatch.music', musicEnabled ? 'on' : 'off'); } catch {}
        labelMusic();
        syncMusic();
        if (mode === 'playing') field.focus({ preventScroll: true });
    });

    function clearReach() {
        reach = null;
        for (const button of buttons) button.classList.remove('is-held');
    }

    function drawItem(item) {
        if (item.type === 'bonus') drawBonus(item.x, item.y);
        else if (item.type === 'decoy') drawDecoy(item.x, item.y, item.tone % 2);
        else drawCertificate(item.x, item.y, item.tone);
    }

    function draw() {
        ctx.drawImage(classroom, 0, 0);
        if (mode === 'ready') {
            drawCertificate(238, 37, 1);
            drawCertificate(313, 50, 0);
            drawCertificate(332, 95, 2);
            drawBonus(219, 113);
            ctx.save();
            ctx.translate(270, 101);
            ctx.scale(1.52, 1.52);
            ctx.translate(-studentX, -studentY);
            drawStudent();
            ctx.restore();
            return;
        }
        for (const direction of frontLanes) drawSpot(reachPoints[direction], reach?.direction === direction, false);
        const bonusInView = items.some(item => item.type === 'bonus' && item.x > 0);
        if (bonusInView || reach?.direction === 'ArrowLeft') {
            drawSpot(reachPoints.ArrowLeft, reach?.direction === 'ArrowLeft', true);
        }
        drawStudent();
        for (const item of items) drawItem(item);
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        for (const effect of effects) {
            const y = effect.y - (motion.matches ? 0 : (.75 - effect.life) * 17);
            ctx.globalAlpha = Math.min(1, effect.life * 5);
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#192038';
            ctx.strokeText(effect.text, effect.x, y);
            ctx.fillStyle = effect.color;
            ctx.fillText(effect.text, effect.x, y);
        }
        ctx.globalAlpha = 1;
    }

    function setMode(value) {
        mode = value;
        field.classList.toggle('is-playing', value === 'playing');
        field.classList.toggle('game-cover', value === 'ready');
        overlay.querySelector('.game-cover__title').hidden = value !== 'ready';
        syncMusic();
        overlay.hidden = value === 'playing';
        pause.disabled = value !== 'playing' && value !== 'paused';
        pause.textContent = value === 'paused' ? 'Resume' : 'Pause';
        action.textContent = value === 'paused' ? 'Resume' : value === 'over' ? 'Play again' : 'Start game';
        result.hidden = value !== 'over' && value !== 'paused';
        if (value === 'over') {
            result.textContent = score === 1 ? '1 point' : score + ' points';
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
        nextArrival = 2;
        nextBonus = 8;
        items = [];
        effects = [];
        clearReach();
        scoreLabel.textContent = score;
        chancesLabel.textContent = chances;
        setMode('playing');
        status.textContent = 'Game started. Reach when a certificate enters a marked spot.';
        field.focus({ preventScroll: true });
        draw();
        schedule();
    }

    function pauseGame() {
        if (mode !== 'playing') return;
        cancelAnimationFrame(frame);
        clearReach();
        setMode('paused');
        draw();
    }

    function grab(direction) {
        if (mode !== 'playing' || reach) return;
        reach = { direction, remaining: reachDuration, grabbed: false };
        for (const button of buttons) {
            button.classList.toggle('is-held', button.dataset.reach === direction);
        }
    }

    function reachFromTouch(event) {
        if (mode !== 'playing' || !event.isPrimary || event.pointerType === 'mouse') return;
        const bounds = canvas.getBoundingClientRect();
        const x = (event.clientX - bounds.left) * width / bounds.width;
        const y = (event.clientY - bounds.top) * height / bounds.height;
        const highEnd = (reachPoints.ArrowUp.y + reachPoints.ArrowRight.y) / 2;
        const lowStart = (reachPoints.ArrowRight.y + reachPoints.ArrowDown.y) / 2;
        let direction;
        if (y < highEnd) direction = 'ArrowUp';
        else if (y > lowStart) direction = 'ArrowDown';
        else direction = x < studentX - 10 ? 'ArrowLeft' : 'ArrowRight';
        event.preventDefault();
        field.focus({ preventScroll: true });
        grab(direction);
    }

    function launch() {
        const special = spawned === nextBonus;
        if (special) nextBonus += 9 + Math.floor(Math.random() * 4);
        const warmup = ['ArrowRight', 'ArrowUp', 'ArrowDown', 'ArrowRight'];
        const direction = special ? 'ArrowLeft'
            : warmup[spawned] ?? frontLanes[Math.floor(Math.random() * frontLanes.length)];
        const type = special ? 'bonus'
            : spawned === 3 || (spawned > 3 && Math.random() < .30) ? 'decoy' : 'certificate';
        const speed = 110 + Math.min(41, score * 2.4);
        items.push({
            type, direction, arrival: nextArrival, speed,
            x: special ? -20 : width + 20,
            y: reachPoints[direction].y,
            tone: spawned % 3,
        });
        spawned++;
        const gap = Math.max(.90, 1.47 - score * .028);
        nextLaunch += gap;
        nextArrival += gap;
    }

    function feedback(item, text, color) {
        effects.push({ x: reachPoints[item.direction].x, y: item.y - 5, text, color, life: .75 });
    }

    function catchItem(item) {
        reach.grabbed = true;
        if (item.type === 'decoy') {
            loseChance(item, 'Wrong item');
            return;
        }
        const points = item.type === 'bonus' ? 3 : 1;
        score += points;
        scoreLabel.textContent = score;
        feedback(item, '+' + points, '#ffe299');
        if (score <= best) return;
        best = score;
        bestLabel.textContent = best;
        try { localStorage.setItem(storageKey, String(best)); } catch {}
    }

    function loseChance(item, reason) {
        chances--;
        chancesLabel.textContent = chances;
        feedback(item, reason, '#ffb39b');
        if (chances > 0) {
            status.textContent = reason + '. ' + chances + (chances === 1 ? ' chance left.' : ' chances left.');
            return;
        }
        clearReach();
        setMode('over');
        if (section.contains(document.activeElement)) action.focus({ preventScroll: true });
    }

    function advance(dt) {
        elapsed += dt;
        if (reach) {
            reach.remaining -= dt;
            if (reach.remaining <= 0) clearReach();
        }
        if (elapsed >= nextLaunch) launch();
        for (const effect of effects) effect.life -= dt;
        effects = effects.filter(effect => effect.life > 0);

        const remaining = [];
        for (const item of items) {
            const point = reachPoints[item.direction];
            const signedDistance = (item.arrival - elapsed) * item.speed;
            item.x = point.x + (item.type === 'bonus' ? -signedDistance : signedDistance);
            item.y = point.y + (motion.matches ? 0 : 2 * Math.sin(elapsed * 4 + item.tone));

            const handAtSpot = reach && reach.remaining <= .21 && reach.remaining >= .075;
            if (handAtSpot && !reach.grabbed && reach.direction === item.direction && Math.abs(signedDistance) <= 15) {
                catchItem(item);
            } else if (signedDistance < -24) {
                if (item.type === 'certificate') loseChance(item, 'Missed');
            } else remaining.push(item);
            if (mode === 'over') break;
        }
        items = remaining;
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
        if (mode !== 'playing' || !Object.hasOwn(reachPoints, event.code)) return;
        event.preventDefault();
        if (!event.repeat) grab(event.code);
    });
    field.addEventListener('pointerdown', reachFromTouch);
    for (const button of buttons) {
        button.addEventListener('pointerdown', event => {
            if (mode !== 'playing' || event.button !== 0) return;
            event.preventDefault();
            grab(button.dataset.reach);
        });
        button.addEventListener('click', event => {
            if (event.detail === 0) grab(button.dataset.reach);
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
