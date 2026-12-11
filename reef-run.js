// Reef Run — an aquarium arcade game for the portfolio.
(() => {
    const byId = id => document.getElementById(id);
    const section = byId('ReefRun');
    const screen = byId('reef-screen');
    const canvas = screen.querySelector('canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    const pause = byId('reef-pause');
    const caption = screen.querySelector('.reef-caption');
    const points = byId('reef-points');
    const high = byId('reef-best');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const H = 168, floor = 139, playerX = 48;
    const ink = '#131934';
    let W = canvas.width;
    const rect = (x, y, w, h, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const poly = (color, ...pairs) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let i = 0; i < pairs.length; i += 2) ctx.lineTo(Math.round(pairs[i]), Math.round(pairs[i+1]));
        ctx.closePath();
        ctx.fill();
    };
    const line = (x, y, u, v, size, color) => {
        const n = Math.max(Math.abs(u-x), Math.abs(v-y), 1);
        for (let i=0; i<=n; i++) rect(x+(u-x)*i/n-size/2, y+(v-y)*i/n-size/2, size, size, color);
    };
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
    // Lew in profile: dark fringe, white mask and the red school polo.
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
    const star = sprite([
        '......##......','.....#yy#.....','.....#wy#.....','....#wyyy#....',
        '####wwyyyy####','#wwyyyyyyyyyo#','.#yyyyyyyyyo#.','..#yyyyyyyo#..',
        '...#yyyyyyo#..','..#yyyoyyoo#..','..#yyo##yoo#..','..#yo#..#oo#..','..###....###..'
    ], {'#':'#884117',w:'#fffccc',y:'#ffe338',o:'#ff981b'});
    const crab = sprite([
        '.##..#..........#..##.','#rr##r#..##..##.#r##rr#','#prrrr#.#ww##ww#.#rrrp#',
        '.#roo#..#w@##w@#..#or#.', '..##r####rrrorr####r##..','....#rroopppppoorrr#....',
        '..##.##orrrrrrrro##.##..','.#rr#orrrr@@@@rrrro#rr#.','.#o#.##orrrrrrrro##.#o#.',
        '.##.#rr##oooooo##rr#.##.','...#ro#.########.#or#...','...###............###...'
    ], {'#':'#531e42',r:'#ff4c45',p:'#ffbd86',o:'#b6243f',w:'#fff8db','@':'#171731'});
    const urchin = sprite([
        '.........#..........','....#....#.....#....','....##..#v#...##....',
        '.#..#v#.#p#..#v#..#.','..##vvp#vp###vv###..','..#pvppvvvvvvppv#...',
        '...#pvvvvvvvvvv#....','###vvvwwwvvvwwvv###.','.##vvvw##vvvw#vvv#..',
        '..#vvvvvvvvvvvvv#...','##vvvddddddddddvv##.','.#vdddddddddddddd#..',
        '..##vd#dddddd#dv##..','..#v##.#dddd#.##v#..','..##....####....##..'
    ], {'#':'#100f38',p:'#efafff',v:'#9250df',w:'#fff7e3',d:'#59299c'});
    function runner(x, ground, phase, airborne) {
        const step = airborne ? .95 : Math.sin(phase);
        const bob = airborne ? 0 : Math.abs(Math.cos(phase))*1.8;
        ctx.save();
        ctx.translate(Math.round(x), Math.floor(ground));
        function leg(side) {
            const t = side*step;
            const kneeX = 2+t*6, kneeY = -9-Math.max(t,0)*4-(airborne?3:0);
            const footX = t*10-2, footY = -3-Math.max(0,-t)*5-(airborne?3:0);
            for (const edge of [true,false]) {
                line(kneeX,kneeY,footX,footY,edge?6:4,edge?ink:side>0?'#e8a073':'#bb6756');
                line(-1,-18-bob,kneeX,kneeY,edge?8:6,edge?ink:side>0?'#34406b':'#22284b');
            }
            rect(footX-3,footY-2,10,5,ink);
            rect(footX-2,footY-2,6,3,'#f43a44');
            rect(footX+3,footY,3,2,'#ff886e');
            rect(footX-2,footY+1,8,1,'#fffdf0');
        }
        function arm(side) {
            const swing = -step*side;
            const elbowX = 8*swing-3, elbowY = -23-bob-Math.abs(swing)*2;
            const handX = elbowX+6, handY = elbowY-swing*5-1;
            for (const edge of [true,false]) {
                line(elbowX,elbowY,handX,handY,edge?6:4,edge?ink:side>0?'#ffb989':'#be7662');
                line(0,-30-bob,elbowX,elbowY,edge?8:6,edge?ink:side>0?'#ed2f40':'#a6203e');
            }
            rect(handX-3,handY-1,2,4,'#56ffe1');
        }
        leg(-1); arm(-1); leg(1);
        rect(-7,-33-bob,15,17,ink);
        rect(-6,-32-bob,13,13,'#fff8ed');
        rect(-6,-23-bob,3,5,'#eb3645');
        rect(5,-30-bob,2,10,'#a7d2e0');
        rect(-5,-19-bob,11,3,'#273153');
        rect(-5,-34-bob,12,4,'#ed3445');
        rect(-2,-32-bob,10,2,'#951e40');
        arm(1);
        ctx.drawImage(head,-10,Math.round(-51-bob));
        ctx.restore();
    }
    // Cache the reef and the tunnel as a small, fixed pixel-art backdrop.
    let reef;
    function paintSea() {
        let seed = 121;
        const rnd = () => (seed = seed*16807%2147483647)/2147483647;
        const water = ctx.createLinearGradient(0,0,0,floor);
        for (const [t,c] of [[0,'#0c5e88'],[.18,'#22bdd0'],[.5,'#0779a2'],[.82,'#0a3d6e'],[1,'#071933']]) water.addColorStop(t,c);
        rect(0,0,W,H,water);
        for(let i=0;i<W;i+=7) {
            const x=i+rnd()*14;
            rect(x,rnd()*18,3+Math.floor(rnd()*17),1,'#aaffe937');
            if(rnd()<.32) poly('#a7ffff14',x,0,x+5+rnd()*24,0,x-42,108,x-58,108);
        }
        for(const [base,col] of [[92,'#0a558594'],[110,'#073c67'],[126,'#052846']]) {
            for (let x=-8; x<W; x+=4) {
                const y=base+Math.sin(x*.055)*6+Math.sin(x*.013)*10+rnd()*6;
                rect(x,y,6,Math.ceil(150-y),col);
                if(rnd()<.28) {
                    const h=5+rnd()*16;
                    line(x,y,x,y-h,2,col);
                    line(x,y-h*.5,x-4,y-h*.85,2,col);
                    line(x,y-h*.3,x+4,y-h*.6,2,col);
                }
            }
        }
        // Curved metal ribs frame the glass, with the play lane kept clear.
        const span = Math.max(130,W*.44);
        for(let x=0; x<W; x++) {
            const d=Math.abs(x-W/2)/span;
            const y=-31+Math.pow(d,2.8)*54;
            if(y>-18) {
                rect(x,y-100,1,110,'#091e3d');
                rect(x,y+5,1,4,'#20466c');
                rect(x,y+10,1,3,'#061c37');
                rect(x,y+13,1,1,'#7cdfec');
            }
        }
        for (let i=0;i<W/9;i++) {
            const x=rnd()*W, y=133+rnd()*8;
            const col=['#0e9b9c','#058286','#25527e','#083050','#093153'][i%5];
            for (let j=0;j<4;j++){
                const h=5+rnd()*20;
                const dx=rnd()*18-9;
                poly(col,x-2,y,x+dx-3,y-h*.62,x+dx,y-h,x+dx+2,y-h*.55,x+2,y);
            }
            if(i%4===0) {
                const red=i%8?'#e95b78':'#ab5799';
                line(x,y,x,y-13,3,red);
                for(const side of [-1,1]){
                    line(x,y-4,x+side*5,y-7,3,red);line(x+side*5,y-7,x+side*5,y-11,2,red);
                    rect(x+side*5-1,y-12,2,2,'#ffa9a3');
                }
            }
        }
        for(let i=0;i<130;i++) rect(rnd()*W,rnd()*floor,1,1,'#ccffff59');
        rect(0,floor-1,W,3,'#c0fff1'); rect(0,floor+2,W,2,'#32adbe');
        rect(0,floor+4,W,H-floor-4,'#091a36');
        rect(0,floor+6,W,6,'#23486b');rect(0,floor+13,W,1,'#43738b');
        reef=document.createElement('canvas');reef.width=W;reef.height=H;
        reef.getContext('2d').drawImage(canvas,0,0);
    }
    function ocean(travel, clock) {
        ctx.drawImage(reef,0,0);
        const drift=motion.matches?0:clock;
        const tide=motion.matches?0:travel*.07;
        for(let i=0;i<16;i++){
            const x=((i*73+drift*7)%(W+36))-16;
            const y=22+(i*37%71)+Math.sin(drift*2+i)*2;
            const col=i%3===0?'#94ede7a6':'#074869a6';
            poly(col,x-3,y,x,y-2,x+4,y-2,x+7,y,x+4,y+2,x,y+2);
            poly(col,x-2,y,x-5,y-2,x-5,y+2);
        }
        // A spotted whale shark drifts behind the glass.
        const sx=Math.round((W*.73+drift*9)%(W+112))-55, sy=Math.round(33+5*Math.sin(drift*.7));
        ctx.save();ctx.translate(sx,sy);
        const blue='#09567b';
        poly(blue,-35,1,-49,-11,-46,0,-51,11,-35,4,-17,7,8,11,30,9,41,4,41,-1,31,-6,15,-8,0,-7,-9,-17,-11,-7,-26,-2);
        poly('#57b6c6',-22,5,8,8,32,6,41,2,40,5,28,10,7,12);
        poly('#084565',3,4,-7,16,13,6);rect(33,-1,2,2,'#061e34');
        for(let i=0;i<15;i++)rect(-17+i*3, (i%3)*2-3,2,1,'#68c9d0');
        ctx.restore();
        for(let i=0;i<20;i++) {
            const x=(i*101+W-tide%W)%W+Math.sin(i+drift)*2;
            const y=130-((i*61+drift*10)%132);
            rect(x,y,1,2,'#b8ffffaa');rect(x+1,y-1,2,1,'#b8ffffaa');
            rect(x+3,y,1,2,'#9cfcff68');rect(x+1,y+2,2,1,'#9cfcff68');
        }
        for(let x=-(travel%36);x<W;x+=36){
            rect(x,floor+3,2,9,'#081d39');rect(x+5,floor+8,8,2,'#78fff2');
            rect(x+3,floor+16,31,8,'#122c4b');
            for(let j=0;j<3;j++)line(x+7+j*8,floor+22,x+11+j*8,floor+17,2,'#2d5470');
        }
    }
    const storageKey = 'lew.reefRun.best';
    let best = 0;
    try { best = Math.max(0, parseInt(localStorage.getItem(storageKey),10) || 0); } catch {}
    const digits = n => String(n).padStart(5,'0');
    high.textContent = digits(best);

    let mode = 'ready', elapsed = 0, travel = 0, bonus = 0, score = 0, altitude = 0;
    let velocity = 0, buffer = 0, nextGap = 0, obstacles = [], stars = [], bursts = [];
    let tick = 0, previousTime = 0, endedAt = 0;
    function speed() { return Math.min(228, 115+elapsed*2.8); }
    function draw() {
        ocean(travel,elapsed);
        const preview=mode==='ready';
        const hazards=preview?[{x:W*.78,kind:0},{x:W*1.035,kind:1}]:obstacles;
        const gems=preview?[0,1,2].map(i=>({x:W*.78+12+(i-1)*22,y:floor-46-(i===1?9:0)})):stars;
        for(const item of gems) {
            const x=Math.round(item.x),y=Math.round(item.y);
            ctx.drawImage(star,x-7,y-6);
            rect(x-10,y-6,2,2,'#fffdbb');rect(x+8,y+3,1,1,'#fffdbb');
        }
        for(const item of hazards){
            const x=Math.round(item.x);
            if(item.kind) ctx.drawImage(urchin,x,floor-19,25,19);
            else {
                const flick = Math.floor(elapsed*7)%2;
                rect(x+2,floor-2,5,2,'#40142e');rect(x+19,floor-2,5,2,'#40142e');
                ctx.drawImage(crab,x,floor-16-flick,27,16);
            }
        }
        const shadow=14-altitude*.12;
        rect(playerX-shadow,floor-1,Math.round(shadow*2),2,'#041731aa');
        runner(playerX,floor-altitude,preview?.75:travel*.095,altitude>0);
        for (const p of bursts) {
            rect(p.x-1,p.y-1,3,3,p.color);
            rect(p.x,p.y-2,1,5,p.color);
        }
    }
    function updateMode(value, message) {
        mode=value;
        const label={ready:'Start run',running:'Jump',paused:'Resume',over:'Run again'}[mode];
        screen.setAttribute('aria-label',label);
        byId('reef-action').textContent=label;
        byId('reef-status').textContent=message;
        caption.hidden=mode==='running';
        pause.disabled=mode==='ready'||mode==='over';
        pause.querySelector('span').textContent=mode==='paused'?'Resume':'Pause';
        pause.querySelector('svg').toggleAttribute('hidden',mode==='paused');
        const result=byId('reef-result');
        result.hidden=mode!=='over'&&mode!=='paused';
        result.textContent=mode==='paused'?'Paused':message;
    }
    function stopRun(){
        endedAt=performance.now();
        const record=score>best;
        if(record){
            best=score;
            high.textContent=digits(best);
            try { localStorage.setItem(storageKey,String(best)); } catch {}
        }
        updateMode('over',(record?'New best! ':'Score: ')+score);
    }
    function sparkle(x,y){
        if(motion.matches) return;
        for(let i=0;i<7;i++){
            const angle=i*Math.PI*2/7;
            bursts.push({x,y,dx:Math.cos(angle)*46,dy:Math.sin(angle)*46,life:.27,color:i%2?'#fffdda':'#ffe649'});
        }
    }
    function addHazard(x,kind){
        obstacles.push({x,kind});
        // Put stars along the arc of a well-timed jump.
        const spread=speed()*.13;
        for(let i=-1;i<=1;i++) stars.push({x:x+12+i*spread,y:floor-67+Math.abs(i)*8});
        nextGap=speed()*(1.32+Math.random()*.72);
    }
    function advance(dt) {
        elapsed+=dt;
        const step=speed()*dt;
        travel+=step;
        if(buffer>0 && altitude===0) {
            velocity=292;
            buffer=0;
        }
        buffer=Math.max(0,buffer-dt);
        altitude=Math.max(0,altitude+velocity*dt-405*dt*dt);
        velocity=altitude>0 ? velocity-810*dt : 0;
        for(const hazard of obstacles) hazard.x-=step;
        for(const gem of stars) gem.x-=step;
        obstacles=obstacles.filter(o=>o.x>-35);
        const last=obstacles.at(-1);
        if(!last || last.x+nextGap<W+50) addHazard(last?last.x+nextGap:W+45,Math.random()<.55?1:0);
        const feet=floor-altitude;
        stars=stars.filter(gem=>{
            if(Math.abs(gem.x-playerX)<15 && gem.y>feet-54 && gem.y<feet+4){
                bonus+=10;
                sparkle(gem.x,gem.y);
                return false;
            }
            return gem.x>-8;
        });
        for(const p of bursts){p.x+=p.dx*dt; p.y+=p.dy*dt; p.life-=dt;}
        bursts=bursts.filter(p=>p.life>0);
        const total=Math.floor(travel/10)+bonus;
        if(score!==total){ score=total;points.textContent=digits(score); }
        for(const obstacle of obstacles){
            // Inset the hit area so the edge of a claw or shoe is forgiving.
            if(obstacle.x+4<playerX+8 && obstacle.x+22>playerX-7 && altitude<(obstacle.kind?16:13)){
                stopRun();
                break;
            }
        }
    }
    function loop(now) {
        if(mode!=='running') return;
        let dt=Math.max(0,Math.min((now-previousTime)/1000,.08));
        previousTime=now;
        while(dt>0 && mode==='running'){
            const slice=Math.min(dt,1/120);
            advance(slice);
            dt-=slice;
        }
        draw();
        if(mode==='running') tick=requestAnimationFrame(loop);
    }
    function run(){
        updateMode('running','Run started. Jump with Space, the up arrow or a tap. Press P to pause.');
        previousTime=performance.now();
        tick=requestAnimationFrame(loop);
    }
    function freeze(){
        if(mode!=='running') return;
        cancelAnimationFrame(tick);
        updateMode('paused','Paused. Select Resume to continue.');
    }
    function act(){
        if(mode==='running'){buffer=.1;return;}
        if(mode==='paused'){run();return;}
        if(mode==='over' && performance.now()-endedAt<320) return;
        elapsed=travel=bonus=altitude=velocity=score=buffer=0;
        points.textContent=digits(0);
        obstacles=[];stars=[];bursts=[];
        addHazard(playerX+255,0);
        run();
    }
    function resize(){
        const width=Math.min(560,Math.max(268,Math.round(screen.clientWidth/1.92)));
        if(W===width && reef) return;
        if(Math.abs(W-width)>55) freeze();
        W=canvas.width=width;
        ctx.imageSmoothingEnabled=false;
        paintSea();draw();
    }
    // Jump on press, without waiting for the finger to leave the screen.
    screen.addEventListener('pointerdown',e=>{
        if(e.isPrimary && e.button===0 && mode==='running') act();
    });
    screen.addEventListener('click',e=>{
        screen.focus({preventScroll:true});
        if(mode!=='running' || e.detail===0) act();
    });
    screen.addEventListener('keydown',e=>{
        if(e.altKey||e.ctrlKey||e.metaKey) return;
        if(['Space','ArrowUp','Enter'].includes(e.code)){
            e.preventDefault();
            if(!e.repeat) act();
        }
    });
    function togglePause(){
        if(mode==='paused') run();
        else freeze();
        screen.focus({preventScroll:true});
    }
    pause.addEventListener('click',togglePause);
    section.addEventListener('keydown',e=>{
        if(e.code==='KeyP' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && !pause.disabled){
            e.preventDefault();
            togglePause();
        }
    });
    section.addEventListener('focusout',e=>{if(!section.contains(e.relatedTarget)) freeze();});
    window.addEventListener('blur',freeze);
    document.addEventListener('visibilitychange',()=>{if(document.hidden) freeze();});
    section.hidden=false;
    const shortcut=document.querySelector('.reef-shortcut');
    shortcut.hidden=false;
    shortcut.addEventListener('click',()=>requestAnimationFrame(()=>screen.focus({preventScroll:true})));
    function enterArcade(){
        if(location.hash==='#ReefRun') requestAnimationFrame(()=>screen.focus({preventScroll:true}));
    }
    window.addEventListener('pageshow',enterArcade);
    window.addEventListener('hashchange',enterArcade);
    resize();
    new ResizeObserver(resize).observe(screen);
    new IntersectionObserver(entries=>{
        if(entries[0].intersectionRatio<.45) freeze();
    },{threshold:[.45]}).observe(screen);
})();
