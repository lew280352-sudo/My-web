(() => {
    const section = document.getElementById('KiteCourier');
    if (!section) return;
    const screen = document.getElementById('kite-screen');
    const canvas = screen.querySelector('canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    const { width, height } = canvas;
    const pause = document.getElementById('kite-pause');
    const action = document.getElementById('kite-action');
    const caption = screen.querySelector('.kite-caption');
    const coverTitle = caption.querySelector('.game-cover__title');
    const result = document.getElementById('kite-result');
    const status = document.getElementById('kite-status');
    const scoreLabel = document.getElementById('kite-score');
    const bestLabel = document.getElementById('kite-best');
    const reward = document.getElementById('kite-reward');
    const rewardTitle = document.getElementById('kite-reward-title');
    const replay = document.getElementById('kite-replay');
    const checkpoints = [
        { at: 0, title: 'Robot Soccer', photo: 'robot-soccer.jpg' },
        {
            at: 200, title: 'Knowledge Hub', photo: 'knowledge-hub-wave.png', file: 'physics-diagram.tsx',
            // Formatted excerpt from Knowledge Hub's wavePath() in components/physics-diagram.tsx.
            code: [
                'return Array.from({length:201}, (_, i) =>',
                '  `${i ? "L" : "M"}${40 + i * 2.8},${',
                '    y - amp * Math.sin(i / 200 *',
                '      Math.PI * 2 * cycles + phase)',
                '  }`',
                ").join(' ');",
            ],
        },
        { at: 400, title: 'POSN Computer Science Camp', photo: 'posn-camp-1.webp' },
        {
            at: 600, title: 'Little Mandarin', photo: 'little-mandarin-tiles.png', file: 'app.js',
            // The word-order shuffle from teaching_easychina, with line breaks for the display.
            code: [
                'function shuffled(items) {',
                '  const copy = [...items];',
                '  for (let index = copy.length - 1;',
                '       index > 0; index -= 1) {',
                '    const other = Math.floor(',
                '      Math.random() * (index + 1));',
                '    [copy[index], copy[other]] =',
                '      [copy[other], copy[index]];',
                '  }',
                '  return copy;',
                '}',
            ],
        },
        { at: 800, title: 'A-Math Match', photo: 'amath-match.jpg', photoY: .58 },
    ];
    let activeCheckpoint, checkpointTravel = 0;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const playerX = 88;
    const gateWidth = 31;
    const goal = 1000;
    const pointsPerGate = 10;
    const storageKey = 'lew.kiteCourier.singleFlight.best';
    let best = 0;
    try { best = Math.max(0, parseInt(localStorage.getItem(storageKey), 10) || 0); } catch {}
    bestLabel.textContent = best.toLocaleString('en-US');
    const flyer = { y: 99, velocity: 0 };
    let mode = 'ready', gates = [], score = 0;
    let travel = 0, cooldown = 0, gateCount = 0, lastCenter = 99;
    let frame = 0, previous = 0, restartAt = 0;

    function rect(x,y,w,h,fill) {
        ctx.fillStyle = fill;
        ctx.fillRect(Math.round(x), Math.round(y), w, h);
    }

    function poly(fill,x,y,...points) {
        ctx.beginPath();
        ctx.moveTo(Math.round(x), Math.round(y));
        for (let i = 0; i < points.length; i += 2) {
            ctx.lineTo(Math.round(points[i]), Math.round(points[i+1]));
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
    }

    function paintSkyline() {
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#313469');
        sky.addColorStop(.5, '#a4649b');
        sky.addColorStop(.81, '#f2a480');
        sky.addColorStop(1, '#765c89');
        rect(0, 0, width, height, sky);

        for (let i = 0; i < 67; i++) {
            rect((i * 163 + 11) % width, (i * 37 + 5) % 91, i % 8 ? 1 : 2, 1, '#ffe3bb91');
        }
        for (let dy = -29; dy <= 29; dy++) {
            const half = Math.sqrt(29 ** 2 - dy ** 2);
            rect(Math.round(322 - half), 82 + dy, Math.ceil(half * 2), 1, dy < 13 ? '#ffe3aa' : '#ffd29d');
        }
        for (let i = 0; i < 13; i++) {
            const x = i * 49 - 35;
            poly(i % 2 ? '#5c558e' : '#716095', x, 149, x+43, 91+i%4*8, x+79, 146);
        }
        for (let layer = 0; layer < 2; layer++) {
            const step = layer ? 23 : 13;
            for (let x = 0; x < width; x += step) {
                const top = 133 + layer * 12 + Math.floor((Math.sin(x * .21 + layer * 3) + 1) * 10);
                const building = layer ? '#302c51' : '#605383';
                rect(x, top, step-2, height - top, building);
                rect(x+2, top-2, step-6, 3, building);
                if ((x / step) % 4 === 1) rect(x + 6, top - 10, 1, 9, building);
                for (let y = top + 5; y < height - 4; y += 7) {
                    for (let windowX = x + 3; windowX < x + step - 3; windowX += 5) {
                        if ((windowX * y) % 7 > 1) rect(windowX,y,2,3,layer ? '#ebbc9c' : '#b99eae');
                    }
                }
            }
        }
        rect(0,182,width,10,'#231f45');
        rect(0,183,width,2,'#63669a');
    }

    function cloud(x, y, shade) {
        rect(x+2, y+7, 59, 4, shade);
        rect(x+14, y+3, 35, 9, shade);
        rect(x+24, y, 18, 11, shade);
        rect(x+21, y+12, 50, 2, shade);
    }

    function drawSky(travel) {
        ctx.drawImage(skyline, 0, 0);
        const drift = motion.matches ? 0 : travel * .16;
        for (let i = 0; i < 7; i++) {
            const x = ((i * 109 + 34 - drift) % (width + 100) + width + 100) % (width + 100) - 65;
            const y = 24 + (i * 27) % 100;
            cloud(x, y, i % 2 ? '#ffd8b585' : '#eeb9d36b');
        }
        for (let x = -(travel * .6 % 48); x < width; x += 48) {
            rect(x, 187, 22, 2, '#73c7de');
            rect(x + 3, 190, 9, 1, '#537296');
        }
    }

    function drawLantern(x, y) {
        poly('#251e3f',x-9,y-4,x-4,y-9,x+4,y-9,x+9,y-4,x+9,y+4,x+4,y+9,x-4,y+9,x-9,y+4);
        poly('#fa886f',x-7,y-4,x-3,y-7,x+3,y-7,x+7,y-4,x+7,y+4,x+3,y+7,x-3,y+7,x-7,y+4);
        rect(x-2,y-6,4,12,'#ffda9c');rect(x-3,y-8,6,2,'#ffe4ad');
        rect(x-2,y+7,4,4,'#ffab68');
    }

    function drawGate(gate) {
        const x = Math.round(gate.x);
        const top = Math.round(gate.center - gate.gap / 2);
        const bottom = Math.round(gate.center + gate.gap / 2);
        const mast = (from, to, end) => {
            if (to <= from) return;
            rect(x - gateWidth / 2, from, gateWidth, to - from, '#372e59');
            rect(x - gateWidth / 2 + 2, from, 2, to-from, '#785785');
            rect(x + gateWidth / 2 - 5, from, 4, to-from, '#292848');
            for (let i = from + 4; i < to - 2; i += 8) {
                rect(x-9,i,18,2,'#a16794');
                rect(x-8,i+2,3,2,'#db9baa');
            }
            rect(x-gateWidth/2-1,end-2,gateWidth+2,4,'#4b345e');
            drawLantern(x, end + (from === 0 ? -8 : 8));
        };
        mast(0, top, top);
        mast(bottom, height, bottom);
    }

    function drawCourier(x, y, tilt, scale=1) {
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y));
        ctx.rotate(tilt);
        ctx.scale(scale, scale);
        // A sail with the rover’s illuminated face.
        poly('#232547',-27,-8,4,-21,30,-4,14,11,0,9,-13,18,-10,7);
        poly('#7df0d8',-24,-7,4,-19,27,-4,7,2,-4,0,-12,14,-9,5);
        poly('#3f9eaa',-24,-7,3,-7,7,2,-4,0,-9,5);
        poly('#d7ffcf',3,-18,26,-4,8,-8,-4,-7);
        poly('#395076',5,2,26,-3,14,9,1,7);
        rect(-4,-3,13,10,'#202749');
        rect(-2,-2,11,7,'#34405f');
        rect(0,0,2,3,'#ffdfa1');rect(4,0,2,3,'#ffdfa1');
        ctx.restore();
    }

    function drawCover() {
        drawSky(0);
        drawGate({ x: width*.89, center: 104, gap: 119 });
        drawCourier(width * .72, 104, -.13, 2.05);
    }

    paintSkyline();
    const skyline = document.createElement('canvas');
    skyline.width = width;
    skyline.height = height;
    skyline.getContext('2d').drawImage(canvas, 0, 0);

    const sound = document.getElementById('kite-sound');
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    let soundOn = true, music, suspendTimer;
    try { soundOn = localStorage.getItem('lew.kiteCourier.music') !== 'off'; } catch {}

    function showSound() {
        sound.hidden = !AudioEngine;
        sound.setAttribute('aria-pressed', String(soundOn));
        sound.querySelector('span').textContent = soundOn ? 'Music on' : 'Music off';
    }

    function makeMusic() {
        const engine = new AudioEngine();
        const gain = engine.createGain();
        gain.gain.value = 0;
        gain.connect(engine.destination);
        const rate = 22050, beat = .51;
        const buffer = engine.createBuffer(1, Math.round(rate * beat * 32), rate);
        const samples = buffer.getChannelData(0);
        // Original dusk theme: a mellow lead and staggered chords.
        const chords = [
            [48, 55, 59, 64], [45, 52, 55, 60], [41, 53, 57, 64], [43, 50, 55, 62],
            [48, 55, 59, 64], [45, 52, 55, 60], [41, 53, 57, 65], [43, 50, 55, 60],
        ];
        const melody = [
            [72, 76, 79], [76, 72, 69], [72, 74, 76], [74, 71, 67],
            [79, 76, 72], [71, 72, 76], [77, 76, 72], [74, 67, 71],
        ];
        function mix(pitch, start, duration, level) {
            const offset = Math.round(start * beat * rate);
            const length = Math.round(duration * beat * rate);
            const phaseStep = 2 * Math.PI * 440 * 2 ** ((pitch - 69) / 12) / rate;
            for (let i = 0; i < length; i++) {
                const t = i / rate, phase = i * phaseStep;
                const envelope = Math.min(1, t / .042, (length - i) / (rate * .15)) * Math.exp(-2 * t);
                const tone = Math.sin(phase) + .17 * Math.sin(phase * 2) + .07 * Math.sin(phase * 3);
                samples[(offset + i) % samples.length] += level * envelope * tone;
            }
        }
        chords.forEach(([bass,...tones], bar) => {
            const start = bar * 4;
            mix(bass, start, 2.85, .22);
            mix(bass + 12, start + 2, 1.4, .075);
            tones.forEach((pitch, i) => mix(pitch, start + .85 + i * .27, 2.5, .077));
            melody[bar].forEach((pitch, i) => {
                mix(pitch, start + [0, 1.5, 2.5][i], i === 2 ? 1.4 : 1.1, .19);
            });
        });
        const source = engine.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(gain);
        source.start();
        return { engine, gain };
    }

    function syncSound() {
        const play = mode === 'playing' && soundOn && AudioEngine;
        try {
            if (play && !music) music = makeMusic();
            if (!music) return;
            clearTimeout(suspendTimer);
            const { engine, gain } = music;
            if (play && engine.state !== 'running') engine.resume().catch(() => {});
            gain.gain.setTargetAtTime(play ? .20 : 0, engine.currentTime, play ? .10 : .035);
            if (!play) suspendTimer = setTimeout(() => engine.suspend().catch(() => {}), 230);
        } catch {
            soundOn = false;
            showSound();
        }
    }

    showSound();
    sound.addEventListener('click', () => {
        soundOn = !soundOn;
        try { localStorage.setItem('lew.kiteCourier.music', soundOn ? 'on' : 'off'); } catch {}
        showSound();
        syncSound();
        if (mode === 'playing') screen.focus({ preventScroll: true });
    });

    const backdropCard = document.createElement('canvas');
    backdropCard.width = 252;
    backdropCard.height = 133;
    const backdropBrush = backdropCard.getContext('2d');

    function paintCheckpoint() {
        const { title, file, code, image, photoY = .50 } = activeCheckpoint;
        const brush = backdropBrush;
        const { width: w, height: h } = backdropCard;
        brush.clearRect(0, 0, w, h);
        brush.fillStyle = '#242745';
        brush.fillRect(0, 0, w, h);
        brush.fillStyle = '#444a70';
        brush.fillRect(2, 2, w - 4, h - 4);

        if (code) {
            brush.fillStyle = '#1e243d';
            brush.fillRect(4, 25, w - 8, h - 29);
            brush.font = '8px Consolas, monospace';
            brush.textAlign = 'left';
            code.forEach((line, i) => {
                brush.fillStyle = /^(function|return|  const|  for)/.test(line) ? '#dfc5ff' : '#c3e9f2';
                brush.fillText(line, 11, 37 + i * 8.8, w - 22);
            });
            if (image?.naturalWidth) {
                const previewWidth = 71;
                const previewHeight = previewWidth * image.naturalHeight / image.naturalWidth;
                brush.drawImage(image, w - previewWidth - 8, h - previewHeight - 8, previewWidth, previewHeight);
            }
            brush.textAlign = 'right';
            brush.fillStyle = '#d3d3ed';
            brush.fillText(file, w - 8, 16, 109);
        } else if (image?.naturalWidth) {
            const targetWidth = w - 8, targetHeight = h - 8;
            const scale = Math.max(targetWidth / image.naturalWidth, targetHeight / image.naturalHeight);
            const sampleWidth = targetWidth / scale, sampleHeight = targetHeight / scale;
            brush.drawImage(image, (image.naturalWidth - sampleWidth) / 2,
                (image.naturalHeight - sampleHeight) * photoY, sampleWidth, sampleHeight,
                4, 4, targetWidth, targetHeight);
            brush.fillStyle = '#32295550';
            brush.fillRect(4, 4, targetWidth, targetHeight);
            brush.fillStyle = '#242745e8';
            brush.fillRect(4, h - 24, targetWidth, 20);
        }
        const labelY = code ? 17 : h - 10;
        brush.textAlign = 'left';
        brush.font = 'bold 11px system-ui, sans-serif';
        brush.fillStyle = '#ffe8b9';
        brush.fillText(title, 10, labelY, code ? 137 : w - 20);
        brush.fillStyle = '#abcfdf';
        brush.fillRect(1, 0, 23, 2);
        brush.fillRect(w - 24, h - 2, 23, 2);
    }

    function drawCheckpoint() {
        if (!activeCheckpoint) return;
        const offset = motion.matches ? 0 : Math.round(6 * Math.sin(travel / 142));
        const fade = motion.matches ? 1 : Math.min(1, .35 + (travel - checkpointTravel) / 52);
        ctx.save();
        ctx.globalAlpha = .78 * fade;
        ctx.drawImage(backdropCard, width - backdropCard.width - 22 - offset, 30);
        ctx.restore();
    }

    function render() {
        if (mode === 'ready') {
            drawCover();
            return;
        }
        drawSky(travel);
        drawCheckpoint();
        for (const gate of gates) drawGate(gate);
        drawCourier(playerX, flyer.y, Math.max(-.25, Math.min(.27, flyer.velocity / 380)), .58);
    }

    function showReward() {
        rewardTitle.focus({ preventScroll: true });
        reward.scrollIntoView({ block: 'nearest', behavior: motion.matches ? 'instant' : 'smooth' });
    }

    function showCheckpoint() {
        const next = checkpoints.findLast(entry => score >= entry.at);
        if (next === activeCheckpoint) return;
        activeCheckpoint = next;
        checkpointTravel = travel;
        if (!next.image) {
            const image = new Image();
            image.decoding = 'async';
            image.addEventListener('load', () => {
                if (activeCheckpoint !== next) return;
                paintCheckpoint();
                if (mode !== 'playing') render();
            }, { once: true });
            next.image = image;
            image.src = 'assets/activities/' + next.photo;
        }
        paintCheckpoint();
    }

    function setMode(next) {
        mode = next;
        screen.classList.toggle('game-cover', next === 'ready');
        coverTitle.hidden = next !== 'ready';
        caption.hidden = next === 'playing';
        const label = { ready: 'Start flight', playing: 'Lift kite', paused: 'Resume', over: 'Fly again', won: 'See activity' }[next];
        screen.setAttribute('aria-label', label);
        action.textContent = label;
        pause.disabled = next !== 'playing' && next !== 'paused';
        pause.textContent = next === 'paused' ? 'Resume' : 'Pause';
        result.hidden = next === 'ready' || next === 'playing';
        reward.hidden = next !== 'won';
        if (next === 'over') {
            restartAt = performance.now() + 300;
            result.textContent = score + ' points';
            status.textContent = 'Flight ended. ' + result.textContent + '.';
        } else if (next === 'paused') {
            result.textContent = 'Paused';
        } else if (next === 'won') {
            result.textContent = '1,000 points';
            status.textContent = 'Young Innovators 2025 unlocked at 1,000 points.';
            showReward();
        }
        syncSound();
    }

    function passGate() {
        score += pointsPerGate;
        scoreLabel.textContent = score.toLocaleString('en-US');
        showCheckpoint();
        if (score > best) {
            best = score;
            bestLabel.textContent = best.toLocaleString('en-US');
            try { localStorage.setItem(storageKey, String(best)); } catch {}
        }
        if (score === goal) setMode('won');
    }

    function spawnGate(x) {
        const progress = Math.min(1, gateCount * pointsPerGate / goal);
        const gap = 100 - Math.round(progress * 34);
        const warmup = [99, 87, 111, 92];
        const change = (Math.random() - .5) * (29 + 37 * progress);
        const center = warmup[gateCount] ?? Math.max(62, Math.min(130, lastCenter + change));
        gates.push({ x, gap, center, passed: false });
        lastCenter = center;
        gateCount++;
    }

    function flightSpeed() {
        return 86 + 82 * (score / goal);
    }

    function advance(dt) {
        cooldown = Math.max(0, cooldown - dt);
        const distance = flightSpeed() * dt;
        travel += distance;
        flyer.velocity = Math.min(148, flyer.velocity + dt * 265);
        flyer.y += flyer.velocity * dt;
        if (flyer.y < 11 || flyer.y > height - 22) {
            setMode('over');
            return;
        }

        for (const gate of gates) {
            gate.x -= distance;
            const dx = gate.x - playerX;
            const overlaps = Math.abs(dx) < gateWidth / 2 + 10;
            if (overlaps && Math.abs(flyer.y - gate.center) > gate.gap / 2 - 8) {
                setMode('over');
                return;
            }
            if (!gate.passed && dx < -gateWidth / 2 - 10) {
                gate.passed = true;
                passGate();
                if (mode === 'won') return;
            }
        }
        gates = gates.filter(gate => gate.x > -gateWidth);
        const last = gates.at(-1);
        const spacing = 171 - 32 * (score / goal);
        if (!last || last.x + spacing < width + gateWidth) spawnGate(last ? last.x + spacing : width + gateWidth);
    }

    function loop(now) {
        if (mode !== 'playing') return;
        let dt = Math.max(0, Math.min(.08, (now - previous) / 1000));
        previous = now;
        while (dt > 0 && mode === 'playing') {
            const step = Math.min(dt, 1 / 100);
            advance(step);
            dt -= step;
        }
        render();
        if (mode === 'playing') frame = requestAnimationFrame(loop);
    }

    function run() {
        setMode('playing');
        screen.focus({ preventScroll: true });
        previous = performance.now();
        frame = requestAnimationFrame(loop);
    }

    function lift() {
        if (mode === 'playing') {
            if (cooldown > 0) return;
            cooldown = .12;
            flyer.velocity = -105;
            return;
        }
        if (mode === 'paused') {
            run();
            return;
        }
        if (mode === 'won') {
            showReward();
            return;
        }
        if (performance.now() >= restartAt) startFlight();
    }

    function startFlight() {
        score = 0; travel = 0; gateCount = 0;
        cooldown = .12; gates = []; lastCenter = 99;
        flyer.y = 99; flyer.velocity = -86;
        scoreLabel.textContent = score;
        showCheckpoint();
        spawnGate(playerX + 171);
        status.textContent = 'Flight started. Lift to pass between the lanterns.';
        run();
        render();
    }

    function pauseFlight() {
        if (mode !== 'playing') return;
        cancelAnimationFrame(frame);
        setMode('paused');
    }

    screen.addEventListener('click', lift);
    replay.addEventListener('click', () => {
        startFlight();
        screen.scrollIntoView({ block: 'nearest' });
    });
    screen.addEventListener('keydown', event => {
        if (event.ctrlKey || event.altKey || event.metaKey) return;
        if (['Space', 'ArrowUp', 'Enter'].includes(event.code)) {
            event.preventDefault();
            if (!event.repeat) lift();
        }
    });
    pause.addEventListener('click', () => {
        if (mode === 'paused') run();
        else {
            pauseFlight();
            screen.focus({ preventScroll: true });
        }
    });
    section.addEventListener('keydown', event => {
        if (event.code !== 'KeyP' || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
        if (mode === 'paused') run();
        else pauseFlight();
    });
    section.addEventListener('focusout', event => {
        if (!section.contains(event.relatedTarget)) pauseFlight();
    });
    window.addEventListener('blur', pauseFlight);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pauseFlight(); });
    new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < .42) pauseFlight();
    }, { threshold: .42 }).observe(screen);
    section.hidden = false;
    if (location.hash === '#KiteCourier') {
        requestAnimationFrame(() => section.scrollIntoView());
    }
    render();
})();
