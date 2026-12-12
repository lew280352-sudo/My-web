// Reef Run — an environmental arcade game for the portfolio.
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
    const pile = sprite([
        '........##..##........',
        '.......#oo##o#........',
        '.......#xooo#...###...',
        '........#xx#...#ww#...',
        '....##########.#bb#...',
        '...#vllvvvvvvr#bwb#...',
        '..#vllvvvddvvvr#bb#...',
        '..#vlvvvdvvvdvvr#w#...',
        '.#vllvvdvvvvvdvvr#....',
        '.#vlvvvdvvvvvdvvr#....',
        '#vllvvvdvvvvvdvvr#....',
        '#vlvvvvdvvvvvddvvr###.',
        '#vvvvvvddvvvvddvv#ww#.',
        '#vvvvvddvvvvvddv#ooo#.',
        '#dvvvvddvvvvddd#oxxo#.',
        '#ddvvdddvvvdddd#www#..',
        '.#ddddddddddddd#oxo#..',
        '.#ddddddddddddd#ooo#..',
        '..####ddd#######ww#...',
        '.....#####.....####...'
    ],{'#':'#17132b',v:'#584c72',d:'#312841',l:'#aaa0bc',r:'#8179a2',w:'#fff5d7',b:'#3bd4de',o:'#ff7737',x:'#c12e43'});
    const bag = sprite([
        '....####....####....',
        '...#wwww#..#wwww#...',
        '...#w##w#..#w##w#...',
        '...#w##w#..#w##w#...',
        '..#ww##ww##ww##ww#..',
        '..#wwwwwwwwwwwwww#..',
        '.#wwwwwwwwwwwwwww#..',
        '.#wppppppppppppppw#.',
        '..#wpprrrrrrrrpppw#.',
        '.#wwpprrrrrrrrpppw#.',
        '.#wwwppppppppppppw#.',
        '.#wwwwwwwwwwwwwwwc#.',
        '#cwwcwwwwwwwwcwccc#.',
        '#cwwcwwwwwwwccwcc#..',
        '.#cccccwwwccccccc#..',
        '..#####ccc#######...',
        '.......###..........'
    ],{'#':'#34203c',w:'#fff8d9',c:'#b2b3c5',p:'#ff8d67',r:'#db4153'});
    const bottle = sprite([
        '......rr..','.....#wr..','....#ww#..','...#wwww#.','..#wccw#..',
        '.#wccw#...','#wwwc#....','#ccc#.....','.###......'
    ],{'#':'#293552',c:'#559bbb',w:'#d3e4df',r:'#df675f'});

    function crouch(x, y, phase) {
        ctx.save();
        ctx.translate(x,y);
        // Bend both knees, lean forward and tuck the head under floating debris.
        const stride = Math.round(5*Math.sin(phase));
        for(const side of [-1,1]){
            const foot = -7 + side*stride;
            line(-5,-11,side*6,-8,8,ink);
            line(side*6,-8,foot,-4,5,'#c87b60');
            rect(foot-4,-5,10,5,ink);rect(foot-3,-5,7,3,'#e43843');
            rect(foot-3,-2,8,1,'#fff7ec');
        }
        poly(ink,-14,-10,-11,-20,3,-24,10,-12,-2,-7);
        poly('#fff7ec',-12,-11,-10,-19,3,-22,8,-13,0,-10);
        line(-6,-16,-14,-12,6,'#f33249');
        line(-14,-12,-12,-6,4,'#f0a577');
        rect(-15,-9,5,2,'#53ffeb');
        ctx.drawImage(head,-1,-28);
        ctx.restore();
    }
    // Ground hazards occupy one or two tiles. A yellow chevron always means duck.
    function drawDrum(x,y) {
        rect(x+2,y,18,22,ink);rect(x+3,y+1,16,20,'#ff9840');
        rect(x+4,y+1,3,19,'#ffe786');rect(x+15,y+1,4,19,'#c64533');
        for(const dy of [2,17])rect(x+2,y+dy,18,2,'#4d3651');
        poly('#362840',x+11,y+4,x+16,y+10,x+11,y+16,x+6,y+10);
        rect(x+10,y+8,2,4,'#ffc74f');
    }
    function drawLog(x,y,w){
        rect(x+1,y+3,w-2,18,'#251b30');rect(x+3,y+4,w-5,15,'#995036');
        rect(x+3,y+5,w-6,3,'#e5964d');rect(x+2,y+15,w-5,3,'#663340');
        for(let i=0;i<w-12;i+=8)rect(x+i+3,y+9+i%5,5,2,'#592e33');
        rect(x+w-13,y+2,11,20,ink);rect(x+w-15,y+5,15,14,ink);
        rect(x+w-12,y+4,9,16,'#ffcd77');rect(x+w-13,y+6,11,12,'#ffcd77');
        rect(x+w-10,y+7,5,10,'#b96039');rect(x+w-9,y+9,3,6,'#ffdb85');
    }
    function soot(x,y,w){
        const pulse=motion.matches?0:Math.round(Math.sin(elapsed*8));
        for(const [pad,col] of [[1,'#ffad52'],[0,'#191526']]){
            rect(x+2-pad,y+9-pad,w-4+pad*2,12+pad,col);
            rect(x+5-pad,y+4-pad,w-10+pad*2,13,col);
            rect(x+8-pad,y+2+pulse-pad,7+pad*2,7,col);
        }
        rect(x+5,y+10,5,4,'#534059');rect(x+w-9,y+13,4,3,'#bc5046');
        rect(x+7,y+16,2,2,'#ffd664');rect(x+w-8,y+7,2,2,'#ff8540');
    }
    function net(x,y){
        poly('#172f49',x,y+2,x+26,y,x+22,y+18,x+6,y+22);
        for(let i=0;i<4;i++){
            line(x+2+i*7,y+2,x+7+i*5,y+20-i,1,'#fff2a7');
            line(x+2+i,y+3+i*5,x+24-i,y+1+i*5,1,'#fff2a7');
        }
        for(let i=0;i<3;i++)rect(x+i*10,y,6,4,'#ff733c');
    }
    function drawWaste(item) {
        const x=Math.round(item.x), scene=zone.scene;
        if(item.kind===2){
            const y=floor-57+(motion.matches?0:Math.round(Math.sin(elapsed*6)*1.5));
            if(scene==='coast')net(x,y);
            else if(scene==='land'){
                line(x+1,y+19,x+25,y+4,6,ink);line(x+1,y+19,x+25,y+4,3,'#ffb655');
                line(x+10,y+13,x+6,y+2,3,'#ffd688');line(x+14,y+11,x+24,y+15,3,'#ffb655');
                rect(x+3,y+1,7,4,'#d88b34');
            }else if(scene==='sky')soot(x,y,26);
            else ctx.drawImage(bag,x,y,26,23);
            rect(x+27,y+8,8,2,'#fff8c7');rect(x+29,y+13,11,1,'#fff8c7');
            for(const [size,color] of [[5,ink],[3,'#fff58a']]){
                line(x+7,y-9,x+13,y-4,size,color);line(x+13,y-4,x+19,y-9,size,color);
            }
            return;
        }
        const count=item.kind+1;
        if(scene==='land'){drawLog(x,floor-22,22*count);return;}
        for(let i=0;i<count;i++){
            const left=x+i*22,y=floor-22;
            if(scene==='reef')drawDrum(left,y);
            else if(scene==='sky')soot(left,y,22);
            else ctx.drawImage(pile,left,y,22,22);
        }
    }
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
    let reef, reefGlass;
    function paintSea() {
        // Use the last row of the metal rim to define the opening, at canvas resolution.
        const span = Math.max(130, W * .44);
        const rimAt = x => -31 + Math.pow(Math.abs(x - W / 2) / span, 2.8) * 54;
        const glassTop = x => Math.max(0, Math.round(rimAt(x) + 13) + 1);
        reefGlass = new Path2D();
        let top = glassTop(0);
        reefGlass.moveTo(0, top);
        for (let x = 1; x < W; x++) {
            const nextTop = glassTop(x);
            if (nextTop === top) continue;
            reefGlass.lineTo(x, top);
            reefGlass.lineTo(x, nextTop);
            top = nextTop;
        }
        reefGlass.lineTo(W, top);
        reefGlass.lineTo(W, floor - 1);
        reefGlass.lineTo(0, floor - 1);
        reefGlass.closePath();
        rect(0, 0, W, H, '#091e3d');
        ctx.save();
        ctx.clip(reefGlass);
        let seed = 121;
        const rnd = () => (seed = seed*16807%2147483647)/2147483647;
        const dirty=score<=9000;
        const water = ctx.createLinearGradient(0,0,0,floor);
        for (const [t,c] of dirty?[[0,'#62831d'],[.2,'#a2c638'],[.53,'#507f22'],[.83,'#214f25'],[1,'#102c21']]:[[0,'#0c5e88'],[.18,'#22bdd0'],[.5,'#0779a2'],[.82,'#0a3d6e'],[1,'#071933']]) water.addColorStop(t,c);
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
        if(dirty){
            rect(0,70,W,70,'#56801952');
            rect(0,96,W,44,'#153c16a1');
            for(let i=0;i<W/5;i++)rect(rnd()*W,rnd()*12,3+rnd()*14,2,'#deeb3b80');
        }
        for(let i=0;i<130;i++) rect(rnd()*W,rnd()*floor,1,1,'#ccffff59');
        ctx.restore();
        // Draw the trim on top of the tunnel wall, just outside the glass opening.
        for (let x = 0; x < W; x++) {
            const y = rimAt(x);
            if (y <= -14) continue;
            rect(x,y+5,1,4,'#20466c');
            rect(x,y+10,1,3,'#061c37');
            rect(x,y+13,1,1,'#7cdfec');
        }
        rect(0,floor-1,W,3,'#c0fff1'); rect(0,floor+2,W,2,'#32adbe');
        rect(0,floor+4,W,H-floor-4,'#091a36');
        rect(0,floor+6,W,6,'#23486b');rect(0,floor+13,W,1,'#43738b');
        reef=document.createElement('canvas');reef.width=W;reef.height=H;
        reef.getContext('2d').drawImage(canvas,0,0);
    }
    function ocean(travel, clock) {
        ctx.drawImage(reef,0,0);
        ctx.save();
        ctx.clip(reefGlass);
        const drift=motion.matches?0:clock;
        const tide=motion.matches?0:travel*.07;
        for(let i=0;i<16;i++){
            const x=((i*73+drift*7)%(W+36))-16;
            const y=22+(i*37%71)+Math.sin(drift*2+i)*2;
            const col=score<=9000?'#16422199':i%3===0?'#94ede7a6':'#074869a6';
            poly(col,x-3,y,x,y-2,x+4,y-2,x+7,y,x+4,y+2,x,y+2);
            poly(col,x-2,y,x-5,y-2,x-5,y+2);
        }
        if(score<=9000)underwaterWaste(drift);
        whale(drift,score<=9000);
        for(let i=0;i<20;i++) {
            const x=(i*101+W-tide%W)%W+Math.sin(i+drift)*2;
            const y=130-((i*61+drift*10)%132);
            rect(x,y,1,2,'#b8ffffaa');rect(x+1,y-1,2,1,'#b8ffffaa');
            rect(x+3,y,1,2,'#9cfcff68');rect(x+1,y+2,2,1,'#9cfcff68');
        }
        ctx.restore();
        for(let x=-(travel%36);x<W;x+=36){
            rect(x,floor+3,2,9,'#081d39');rect(x+5,floor+8,8,2,'#78fff2');
            rect(x+3,floor+16,31,8,'#122c4b');
            for(let j=0;j<3;j++)line(x+7+j*8,floor+22,x+11+j*8,floor+17,2,'#2d5470');
        }
    }
    const wrap=(n,width)=>((n%width)+width)%width;
    function whale(t,dirty){
        const phase=t*.26+.5;
        const x=Math.round(W*.55+Math.sin(phase)*W*.22),y=Math.round(36+5*Math.sin(t*.85));
        const flick=Math.round(Math.sin(t*1.55)*7);
        ctx.save();ctx.translate(x,y);
        // Face along the horizontal velocity, including the return trip.
        if(Math.cos(phase)<0)ctx.scale(-1,1);
        const skin=dirty?'#113b3a':'#0a5277';
        poly(skin,-40,0,-64,-10+flick,-57,1+flick,-64,12+flick,-40,7,-22,9,-17,-3);
        poly(skin,-44,1,-18,-7,-12,-15,-6,-10,-4,-7,20,-13,43,-11,54,-6,57,4,49,12,30,16,3,15,-23,9,-44,7);
        poly(dirty?'#7eaa79':'#86dddf',-23,6,6,9,39,8,56,3,49,12,30,16,3,15);
        for(let i=0;i<6;i++)line(17+i*5,10,14+i*5,14-i*.28,1,skin);
        poly(skin,6,6,21,7,14,16,-4,25,-9,24);
        line(15,-10,37,-10,2,dirty?'#437563':'#4093ab');
        rect(34,-2,5,4,'#091928');rect(35,-2,2,1,'#fafdeb');
        line(42,5,54,3,1,'#081f29');
        if(dirty){
            // Tangled plastic cinches the tail. Small healed cuts mark the flank.
            for(let i=0;i<3;i++)line(1+i*6,-4,-4+i*6,2,2,'#f28570');
            for(let i=0;i<3;i++)line(-35+i*4,-2,-29+i*3,9,2,'#cce3d4');
            line(-26,7,-32,12,2,'#edefcc');ctx.drawImage(bag,-42,8,20,16);
            line(14,14,8,20,2,'#fff4bc');line(12,13,6,19,1,'#ff9575');
            ctx.drawImage(bottle,0,18,11,10);
        }
        ctx.restore();
    }
    function underwaterWaste(t){
        const x=Math.round(W*.16);
        for(let i=0;i<7;i++){
            const sway=Math.sin(t*.85)*5;
            line(x+i*8,0,x+15+i*7+sway,60-i*5,1,'#113e28c9');
            line(x+i*3,9*i+3,x+44+i+sway,5*i,1,'#0a352ccd');
        }
        for(let i=0;i<W/24;i++){
            const px=wrap(i*89-t*(5+i%5),W+22)-12;
            const py=13+(i*31)%92+Math.sin(t*1.25+i)*4;
            ctx.globalAlpha=.6;
            ctx.drawImage(i%4?bottle:bag,Math.round(px),Math.round(py),13,11);
        }
        ctx.globalAlpha=1;
        for(let i=0;i<W/3;i++){
            const px=wrap(i*91-t*12,W),py=wrap(i*29-t*3,130);
            rect(px,py,i%4?1:3,1,i%3?'#ebff7777':'#102e14a6');
        }
    }
    const deadFish=sprite([
        '...........oo.........',
        '....############...##.',
        '..##wwwwwwwwwwww###o#.',
        '.#ww#w#wwwwwwwwwwooo#.',
        '#wwww#wwwwwwccccooo#..',
        '.#ww#w#ccccccccc#ooo#.',
        '..##cccccccccc##.##o#.',
        '....##########.....##.',
        '..........ooo.........'
    ],{'#':'#382c40',w:'#fff3cc',c:'#c59679',o:'#e8784e'});
    function waves(t,dirty){
        for(let i=0;i<W/5;i++){
            const x=wrap(i*73-t*(4+i%6),W+24)-14;
            const y=77+i*29%59+Math.sin(t*2+i)*1.6;
            rect(x,y,3+i%11,1,i%2?'#ecf6cd88':'#0d3f6277');
        }
        if(!dirty)return;
        // Offset individual pieces so the current never carries a rigid row of litter.
        for(let i=0;i<W/12;i++){
            const row=i%3, phase=i*2.39;
            const x=Math.round(wrap(i*137.5-t*(5+row*4),W+52)-26);
            const y=Math.round(80+row*17+Math.sin(phase)*7+Math.sin(t*1.8+phase)*2);
            if(i%4===0){
                rect(x-14,y,42,3,'#221f37');rect(x-5,y-2,22,2,'#51435a');
                rect(x-9,y+3,29,1,'#bc7090');
            }
            if(i%5===1){
                const rise=Math.round((Math.sin(t*1.23+phase)+1)*2);
                ctx.save();ctx.translate(x,y-rise);
                if(i%2)ctx.scale(-1,1);
                ctx.drawImage(deadFish,-12,-6,22+row*3,9+row);
                rect(-13,4,27,1,'#fff4b5aa');ctx.restore();
            }else if(i%5===3){
                rect(x,y-4,9,5,'#d87d49');rect(x,y-3,9,2,'#eccfa1');
                ctx.drawImage(bottle,x+10,y-7,11,10);
            }else{
                ctx.drawImage([bottle,pile,bag,bottle][i%4],x,y-9,12+i%6,11+i%4);
            }
        }
    }
    const finish = 10000, distancePerPoint = 6;
    const route = [
        { from: 0, name: 'Underwater', scene: 'reef', tip: 'Plastic can trap a whale for years. Cut plastic loops before throwing them away.' },
        { from: 2001, name: 'Open sea', scene: 'coast', tip: 'Lost nets keep catching fish. Take fishing gear and litter back to shore.' },
        { from: 5001, name: 'On land', scene: 'land', tip: 'Give wood a second life. Repair old furniture or pass it on.' },
        { from: 7001, name: 'In the sky', scene: 'sky', tip: 'Burning trash fills the air with smoke. Compost leaves instead of burning them.' },
        { from: 9001, name: 'Clean reef', scene: 'reef', tip: 'A cleaner reef starts on shore. Take every piece of litter home with you.' },
        { from: 9251, name: 'Clean ocean', scene: 'coast', tip: 'Refill your bottle before you leave home. One less bottle can end up at sea.' },
        { from: 9501, name: 'Green hills', scene: 'land', tip: 'Plant native trees. Their shade cools the ground and their branches shelter birds.' },
        { from: 9751, name: 'Clear skies', scene: 'sky', tip: 'Cleaner air begins with everyday choices. Share a ride or take the train.' },
        { from: finish, name: 'A cleaner world', scene: 'world', tip: 'Small habits add up. What will you reuse tomorrow?' }
    ];
    const zoneLabel = byId('reef-zone'), target = byId('reef-target'), track = byId('reef-track');
    let zone, backdrop;
    function setZone(){
        const next = route.findLast(part => score >= part.from);
        if(next===zone) return;
        beginWipe();
        zone=next;
        const index=route.indexOf(zone);
        section.dataset.scene=zone.scene;
        section.dataset.clean=String(score>9000);
        zoneLabel.textContent=zone.name;
        target.textContent=score===finish?'10,000 / 10,000':index>=4?'Goal: 10,000':'Next at '+route[index+1].from.toLocaleString('en-US');
        byId('reef-tip').textContent=zone.tip;
        if(mode==='running') byId('reef-status').textContent=zone.name+'. '+zone.tip;
        if(index===4){
            // The victory lap is safe: even hazards already on screen disappear.
            obstacles=[];
            releaseDuck();
        }
        if(zone.scene==='reef')paintSea();
        else paintLandscape();
    }
    function sceneryGradient(colors, height=floor){
        const g=ctx.createLinearGradient(0,0,0,height);
        colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
        rect(0,0,W,H,g);
    }
    function cloud(x,y,size,color){
        rect(x,y,Math.round(6*size),size,color);
        rect(x+size,y-size,Math.round(3.8*size),size,color);
        rect(x+size*2,y-size*2,size*2,size,color);
    }
    function turbines(x,y,h,t){
        line(x,y,x,y-h,3,'#f1f8eb');
        for(const a of [.35,2.445,4.54]){
            const u=Math.cos(a+t*.8)*h*.54,v=Math.sin(a+t*.8)*h*.54;
            poly('#fffdf6',x,y-h,x+u*.35-v*.17,y-h+v*.35+u*.17,x+u,y-h+v);
        }
        rect(x-2,y-h-2,5,5,'#557596');
    }
    function paintLandscape(){
        const {scene}=zone, clean=score>9000;
        const sky=scene==='sky', sea=scene==='coast', world=scene==='world';
        let seed=53;
        const rand=()=> (seed=seed*16807%2147483647)/2147483647;
        sceneryGradient(clean?['#287bca','#80ebe6','#fff0a4']:
            sky?['#4e417d','#c18489','#fbca8e']:sea?['#675d81','#f6ac76','#ddbe83']:['#56777c','#ddb979','#ffe6a8']);
        const sunX=W*.72,sunY=35;
        for(let y=-17;y<=17;y++){
            const d=Math.floor(Math.sqrt(17*17-y*y));
            rect(sunX-d,sunY+y,2*d,1,clean?'#fffbd6':'#ffde89');
        }
        for(let i=0;i<11;i++)cloud(rand()*W-15,rand()*40+17,3+Math.floor(rand()*4),clean?'#eaffffc4':'#ffe9c553');
        function hills(y,col,amp){
            for(let x=0;x<W;x+=2){
                const top=y+amp*(.7*Math.sin(x*.043)+.6*Math.cos(x*.015));
                rect(x,top,2,Math.ceil(floor-top)+1,col);
            }
        }
        hills(72,clean?'#559bb4':'#8b7580',13);
        hills(85,clean?'#308d84':'#625e6c',10);
        if(!clean && !sea && !sky){
            for(let x=0;x<W;x+=12+rand()*15)tree(x,89+rand()*15,14+rand()*26);
        }
        if(sea||world){
            const water=ctx.createLinearGradient(0,85,0,floor);
            water.addColorStop(0,clean?'#45e1e1':'#817576');
            water.addColorStop(1,clean?'#045d91':'#22435c');
            rect(0,85,W,55,water);
            for(let i=0;i<W*.7;i++){
                const x=rand()*W,y=rand()*53+85;
                rect(x,y,2+Math.floor(rand()*14),1,Math.abs(x-sunX)<y*.26?'#ffeeac99':'#aee8f344');
            }
            if(!clean){
                rect(0,74,W,12,'#766968');
                for(let i=0;i<W;i+=4)rect(i,72+rand()*3,5,3,['#382f43','#ba8a58','#635365'][i%3]);
            }else{
                const boatX=W*(world ? .68 : .38);
                poly('#fbfaf1',boatX,56,boatX,86,boatX-19,86);
                poly('#fd835f',boatX+2,63,boatX+2,86,boatX+16,86);
                poly('#24416b',boatX-21,88,boatX+18,88,boatX+11,93,boatX-14,93);
                if(world){
                    // A grassy bank tapers into sand, then into a continuous foreground.
                    const bank=x=>Math.round(99+34*(1-Math.cos(Math.PI*Math.min(1,x/(W*.56))))/2
                        +2*Math.sin(x*.046));
                    for(let x=0;x<W;x+=2){
                        const y=bank(x);
                        rect(x,y-3,2,floor-y+4,'#f9de93');
                        rect(x,y,2,floor-y+1,'#328b60');
                        rect(x,y,2,3,'#acdc60');
                        if(rand()<.24)rect(x,y+3,2,2,'#5fa952');
                    }
                    for(let x=9;x<W*.43;x+=Math.round(W*.081)){
                        tree(x,bank(x)+1,15+rand()*10);
                    }
                    for(let i=0;i<W/12;i++){
                        const x=rand()*W*.35,y=bank(x)+6+rand()*10;
                        rect(x,y,2,2,i%3?'#ffcf68':'#fff1d6');
                    }
                }
            }
        } else if(sky){
            sceneryGradient(clean?['#2774c2','#71cdf5','#edfaff']:['#211f2e','#8e625d','#efad6e'],H);
            if(!clean){
                for(let y=-13;y<=13;y++){
                    const d=Math.floor(Math.sqrt(169-y*y));
                    rect(W*.76-d,47+y,2*d,1,'#f59e66');
                }
            }else{
                // A distant hot-air balloon above the clouds.
                const x=W*.33;
                for(let i=0;i<5;i++)rect(x+i*4,34+Math.abs(i-2)*2,4,18-Math.abs(i-2)*2,i%2?'#fff4bd':'#ff755c');
                rect(x+4,52,12,4,'#ed595f');rect(x+7,59,6,4,'#69414a');
            }
        }else{
            hills(93,clean?'#6eb857':'#8c7954',10);
            hills(114,clean?'#348657':'#665742',8);
            if(clean){
                for(let x=6;x<W;x+=13+rand()*28)tree(x,111+rand()*14,13+rand()*23);
                for(let i=0;i<W/4;i++)rect(rand()*W,116+rand()*20,2,2,i%3?'#f2e87e':'#ffabc2');
            }else{
                rect(0,112,W,27,'#4a3538');
                for(let i=0;i<W/3;i++)rect(rand()*W,115+rand()*20,5,2,['#bb8c5d','#724a36','#4a3735'][i%3]);
            }
        }
        if(sky)buildSky();
        const tile=world?'#b8e377':sky?'#cec7ff':sea?'#54eee2':'#9cbe6c';
        rect(0,floor-1,W,3,tile);rect(0,floor+2,W,26,sky?'#373062':world?'#205642':sea?'#143549':'#443548');
        rect(0,floor+5,W,2,'#ffffff3a');
        for(let i=0;i<W;i+=12)rect(i,floor+12+rand()*10,6,2,'#ffffff1a');
        backdrop=document.createElement('canvas');backdrop.width=W;backdrop.height=H;
        backdrop.getContext('2d').drawImage(canvas,0,0);
    }
    function tree(x,y,h){
        line(x,y,x,y-h,4,'#513d48');
        for(const side of [-1,1])line(x,y-h*.42,x+side*h*.35,y-h*.8,2,'#513d48');
        if(score>9000){
            rect(x-11,y-h-4,22,12,'#106a5b');rect(x-8,y-h-10,17,10,'#48aa65');
            rect(x-6,y-h-11,11,4,'#b6dd65');
        }
    }
    function forest(t,dirty){
        if(dirty){
            const offset=wrap(t*12,248);
            for(let j=0;j*124-offset-35<W+20;j++){
                ctx.save();
                ctx.translate(Math.round(j*124-offset-35),j%2?10:0);
                if(j%2){ctx.translate(118,0);ctx.scale(-.83,.88);}
                const x=0;
                // Stump, cut rings, a fallen trunk and snapped branches.
                rect(x,85,15,18,'#583c3b');rect(x+2,85,4,16,'#a9583c');
                poly('#583c3b',x,95,x-6,105,x+23,105,x+13,96);
                rect(x-1,82,17,5,'#efb36d');rect(x+3,83,8,2,'#965031');
                line(x+23,93,x+91,69,12,'#553337');line(x+23,90,x+91,66,5,'#a75f3b');
                line(x+63,80,x+48,57,5,'#633539');line(x+76,74,x+108,79,4,'#633539');
                line(x+83,71,x+93,54,4,'#633539');line(x+91,67,x+115,61,3,'#633539');
                rect(x+18,86,10,13,'#ffbf75');rect(x+20,89,6,7,'#aa6140');
                ctx.restore();
            }
            ctx.globalAlpha=.76;
            for(let i=0;i<W/6;i++){
                const x=wrap(i*47-t*14,W+24)-12,y=97+i*17%28;
                if(i%3===0)ctx.drawImage(i%2?bag:pile,Math.round(x),y-6,12,10);
                else if(i%3===1)ctx.drawImage(bottle,Math.round(x),y-3,10,9);
                else {rect(x,y,7,5,i%2?'#df4d36':'#518594');rect(x,y,7,1,'#ffeab7');}
            }
            ctx.globalAlpha=1;
        }
        for(let i=0;i<W/21;i++){
            const x=wrap(i*79-t*(22+i%12),W+12)-6,y=35+i*23%87+Math.sin(t*2+i)*7;
            const c=dirty?['#fbdbac','#d57444','#eed7c3']:['#a7e95c','#fbf686','#62b450'];
            rect(x,y,4+i%3,2,c[i%3]);rect(x+3,y+Math.sin(t*3+i)*2,2,2,c[i%3]);
        }
    }
    // Bake the pixel clusters once. Each moving layer then costs one blit per puff.
    let smokeSprites,cloudStrip,haze;
    function buildSky(){
        if(!smokeSprites){
            const stamp=(width,height,paint)=>{
                const tile=document.createElement('canvas');
                tile.width=width;tile.height=height;
                const brush=tile.getContext('2d');
                const puff=(x,y,r,color)=>{
                    brush.fillStyle=color;
                    for(let i=-4;i<=4;i++){
                        const d=Math.round(Math.sqrt(21-i*i)*r/4.6);
                        brush.fillRect(x-d,Math.round(y+i*r/4),d*2,Math.ceil(r/4)+1);
                    }
                };
                paint(puff,brush);
                return tile;
            };
            smokeSprites=['#383441','#23202b','#10121b'].map((dark,layer)=>
                stamp(80,80,puff=>{
                    puff(40,40,27,['#665761','#433c4c','#262632'][layer]);
                    puff(36,46,24,dark);puff(55,43,15,dark);puff(28,46,13,dark);
                }));
            cloudStrip=stamp(144,H-floor+5,(puff,brush)=>{
                brush.fillStyle='#fff8ef';brush.fillRect(0,8,144,30);
                for(let x=-48;x<=144;x+=48){
                    puff(x,18,16,'#fff8ef');puff(x+22,21,16,'#fff8ef');
                    puff(x+3,32,15,'#c5daef');puff(x+25,35,16,'#c5daef');
                    brush.fillStyle='#96bad9';brush.fillRect(x+8,24,10,2);
                    brush.fillRect(x+21,24,4,2);
                }
            });
        }
        haze=ctx.createLinearGradient(0,72,0,floor);
        haze.addColorStop(0,'#98849b00');haze.addColorStop(1,'#afa3b688');
    }
    function skyway(t,dirty){
        if(dirty){
            for(let layer=0;layer<3;layer++){
                const span=W+140,count=Math.ceil(span/32);
                for(let i=0;i<count;i++){
                    const phase=i*4.65+layer*2.4;
                    const x=wrap(span*i/count-t*(8+layer*7)+layer*93,span)-70;
                    const y=18+layer*37+18*Math.sin(phase+t*.36)+10*Math.cos(phase*1.7);
                    const r=Math.round(34+10*Math.sin(phase*.39+t*.55));
                    ctx.drawImage(smokeSprites[layer],Math.round(x)-r,Math.round(y)-r,r*2,r*2);
                }
            }
            rect(0,72,W,floor-72,haze);
            for(let i=0;i<W/8;i++)rect(wrap(i*71-t*32,W),wrap(i*47-t*6,132),i%4?1:3,1,i%5?'#9b889666':'#ffa560ae');
        }else{
            for(let i=0;i<9;i++)cloud(wrap(i*119-t*9,W+80)-78,26+i*11,6+i%5,'#ffffffe0');
        }
        // Use the same distance as the obstacles and the runner's stride.
        const dx=motion.matches?0:Math.round(travel%cloudStrip.width);
        for(let x=-dx;x<W;x+=cloudStrip.width)ctx.drawImage(cloudStrip,x,floor-5);
    }
    function paintWorld(){
        const t=motion.matches?0:elapsed,dirty=score<=9000;
        const scene=zone.scene;
        if(scene==='reef'){
            ocean(travel,elapsed);
            return;
        }
        ctx.drawImage(backdrop,0,0);
        if(!dirty && scene!=='sky'){
            turbines(W*.2,85,34,t);turbines(W*.28,85,22,t);turbines(W*.85,82,32,t);
        }
        if(scene==='coast')waves(t,dirty);
        if(scene==='land')forest(t,dirty);
        if(scene==='sky')skyway(t,dirty);
        if(!dirty){
            for(let i=0;i<7;i++){
                const x=(i*73+t*8)%W,y=15+i*7+Math.sin(t+i)*2;
                const flap=Math.sin(4*t+i)*2;
                line(x-4,y-1-flap,x,y,1,'#18344b');line(x,y,x+4,y-1-flap,1,'#18344b');
            }
        }
        if(scene!=='sky' && scene!=='world'){
            for(let x=-(travel%36);x<W;x+=36){
                rect(x,floor+1,2,7,'#1b1c37');rect(x+6,floor+9,18,2,'#ffffff65');
                rect(x+1,floor+17,2,8,'#ffffff30');
            }
        }
    }
    // Capture scenery alone. The player and incoming hazards stay in front of the wipe.
    let wipe;
    function beginWipe(){
        wipe=null;
        if(!zone || motion.matches || mode!=='running' || score===finish || score===0)return;
        const old=document.createElement('canvas');
        old.width=W;old.height=H;
        old.getContext('2d').drawImage(lastScenery,0,0);
        wipe={old,start:elapsed};
    }
    const lastScenery=document.createElement('canvas');
    const lastBrush=lastScenery.getContext('2d');
    function transition(){
        if(!wipe)return;
        const p=(elapsed-wipe.start)/1.05;
        if(p>=1||motion.matches){wipe=null;return;}
        const edge=(W+54)*(1-p*p*(3-2*p))-27;
        for(let y=0;y<H;y+=4){
            const x=Math.round(edge+10*Math.sin(y*.088+p*6)+6*Math.sin(y*.16+p*4));
            const w=Math.min(W,x);
            if(w>0)ctx.drawImage(wipe.old,0,y,w,4,0,y,w,4);
            rect(x,y,4,4,'#e3fff5');rect(x+4,y,5,4,'#a4ffe590');
            rect(x-3-y%11,y,2,2,'#ffffffac');
        }
    }
    const soundButton=byId('reef-sound');
    const AudioEngine=window.AudioContext||window.webkitAudioContext;
    let audio, suspendTimer, soundOn=true;
    try { soundOn=localStorage.getItem('lew.reefRun.sound')!=='off'; }catch{}
    function soundLabel(){
        soundButton.hidden=!AudioEngine;
        soundButton.setAttribute('aria-pressed',String(soundOn));
        soundButton.title=soundOn?'Mute music':'Turn on music';
        soundButton.querySelector('span').textContent=soundOn?'Music on':'Music off';
    }
    // Soft piano loop adapted from the opening of Erik Satie's Gymnopédie No. 1.
    // Source: Paris, first edition (1888). No external recording or network request.
    function createMusic(){
        const engine=new AudioEngine(),master=engine.createGain();
        const rate=22050, beat=60/72, bar=beat*3;
        const music=engine.createBuffer(1,Math.round(16*bar*rate),rate);
        const out=music.getChannelData(0),keys=new Map();
        // Render each pitch once, with a soft attack and faster decay in the overtones.
        function key(pitch){
            if(keys.has(pitch))return keys.get(pitch);
            const samples=new Float32Array(rate*6);
            const step=2*Math.PI*440*2**((pitch-69)/12)/rate;
            for(let i=0;i<samples.length;i++){
                const t=i/rate,phase=i*step;
                const tone=Math.sin(phase)+.19*Math.sin(phase*2.001)*Math.exp(-1.8*t)
                    +.062*Math.sin(phase*3.003)*Math.exp(-3.2*t);
                samples[i]=tone*(1-Math.exp(-85*t))*Math.exp(-t*1.08);
            }
            keys.set(pitch,samples);
            return samples;
        }
        function note(at,pitch,beats,weight){
            const start=Math.round(at*beat*rate),samples=key(pitch);
            const end=Math.min(samples.length,Math.round((beats*beat+.62)*rate));
            for(let i=0;i<end;i++){
                const release=Math.min(1,(end-i)/(.62*rate));
                out[(start+i)%out.length]+=samples[i]*weight*release;
            }
        }
        for(let m=0;m<16;m++){
            const [bass,...chord]=m%2?[38,57,61,66]:[43,59,62,66];
            note(m*3,bass,3,.23);
            for(const pitch of chord)note(m*3+1,pitch,2,.105);
        }
        // Two statements of the opening phrase, including the sustained resolution.
        for(const start of [1,25]){
            [78,81,79,78,73,71,73,74].forEach((pitch,i)=>note(start+i,pitch,1,.24));
            note(start+8,69,6,.26);
            note(start+15,66,5,.19);
        }
        const player=engine.createBufferSource();
        player.buffer=music;player.loop=true;
        master.gain.value=0;
        player.connect(master).connect(engine.destination);
        player.start();
        return {engine,master};
    }
    function audioUnavailable(){soundOn=false;soundLabel();}
    function syncSound(){
        const play=mode==='running'&&soundOn&&AudioEngine;
        try{
            if(play&&!audio)audio=createMusic();
            if(!audio)return;
            const {engine,master}=audio;
            clearTimeout(suspendTimer);
            if(!play)suspendTimer=setTimeout(()=>{
                if(mode!=='running'||!soundOn)engine.suspend().catch(()=>{});
            },220);
            if(play&&engine.state!=='running')engine.resume().catch(audioUnavailable);
            master.gain.setTargetAtTime(play ? .18 : 0,engine.currentTime,play ? .12 : .025);
        }catch{audioUnavailable();}
    }
    soundLabel();
    soundButton.addEventListener('click',()=>{
        soundOn=!soundOn;
        try{localStorage.setItem('lew.reefRun.sound',soundOn?'on':'off');}catch{}
        soundLabel();syncSound();
        screen.focus({preventScroll:true});
    });
    const storageKey = 'lew.reefRun.best';
    const duck = byId('reef-duck');
    let best = 0;
    try { best = Math.max(0, parseInt(localStorage.getItem(storageKey),10) || 0); } catch {}
    const digits = n => String(n).padStart(5,'0');
    high.textContent = digits(best);

    let mode = 'ready', elapsed = 0, travel = 0, score = 0, altitude = 0;
    let velocity = 0, buffer = 0, nextGap = 0, obstacles = [];
    let tick = 0, previousTime = 0, endedAt = 0;
    let duckTime=0, held=false, spawned=0;
    function speed() { return Math.min(228, 115+elapsed*2.8); }
    function ducking() { return altitude===0 && (held||duckTime>0); }
    function startDuck(hold){
        if(mode!=='running'||gate||score>9000) return;
        held=hold;
        duckTime=.62;
        buffer=0;
        duck.classList.add('is-down');
    }
    function releaseDuck(){
        held=false;
        duckTime=0;
        duck.classList.remove('is-down');
    }
    // At the end of the sky, wait for a fresh jump. A missed cue never ends the run.
    let gate=null, landingTime=-1;
    const buttonX=playerX+86, buttonHeight=14;
    function reachSwitch(){
        travel=9000*distancePerPoint;
        obstacles=[];buffer=0;releaseDuck();
        gate={phase:'wait',x:playerX,queued:false,pressed:0};
        duck.disabled=true;
        target.textContent='Jump to restore';
        const prompt='Jump onto the green button to bring back a cleaner world.';
        byId('reef-tip').textContent=prompt;
        byId('reef-status').textContent=prompt;
        screen.setAttribute('aria-label','Jump onto the green button');
    }
    function updateSwitch(dt){
        if(gate.phase==='wait' && altitude===0 && gate.queued){
            gate.phase='jump';velocity=298;
        }
        if(gate.phase==='pressed'){
            gate.pressed+=dt;
            altitude=buttonHeight*Math.max(0,1-gate.pressed/.16);
            if(gate.pressed>=.32){
                landingTime=elapsed;
                gate=null;
                travel=9001*distancePerPoint;
                displayScore(9001);
                screen.setAttribute('aria-label','Jump');
            }
            return;
        }
        moveVertically(dt);
        if(gate.phase!=='jump')return;
        gate.x=Math.min(buttonX,gate.x+dt*130);
        if(velocity<0 && altitude<=buttonHeight && Math.abs(gate.x-buttonX)<25){
            gate.phase='pressed';gate.x=buttonX;altitude=buttonHeight;velocity=0;
        }
    }
    function drawSwitch(){
        const x=buttonX,y=floor;
        const down=gate.phase==='pressed';
        const h=down?Math.round(altitude):buttonHeight;
        rect(x-29,y-5,58,7,ink);rect(x-26,y-4,52,4,'#94a8bf');
        rect(x-23,y-h-4,46,h+2,ink);rect(x-21,y-h-2,42,h+1,'#078066');
        rect(x-20,y-h-2,40,4,down?'#fbffa5':'#70ff99');
        rect(x-17,y-h-2,34,1,'#f8ffdb');
        if(gate.phase!=='wait')return;
        const top=y-42+(motion.matches?0:Math.round(3*Math.sin(elapsed*5)));
        // A two-leaf sprout marks the restoration switch.
        line(x,top,x,top-9,4,ink);
        poly('#6ffe94',x,top-7,x-10,top-9,x-13,top-17,x-4,top-15,x,top-10);
        poly('#bef565',x,top-6,x+3,top-13,x+13,top-14,x+10,top-7);
        rect(x-1,top-9,2,10,'#aaff76');
        for(const [size,c] of [[6,ink],[3,'#aaff76']]){
            line(x-8,top+5,x,top+11,size,c);line(x,top+11,x+8,top+5,size,c);
        }
    }
    function draw(){
        paintWorld();
        // Only cache the final frames of a scene for the next transition.
        const upcoming=route.find(part=>part.from>score);
        if(!motion.matches && upcoming && upcoming.from-score<=5)lastBrush.drawImage(canvas,0,0);
        transition();
        if (mode === 'ready') {
            drawWaste({ x: W * .91, kind: 0 });
            const x = Math.round(W * .75);
            rect(x-19,floor-1,40,3,'#07152aa6');
            ctx.save();
            ctx.translate(x, floor-1);
            ctx.scale(1.45, 1.45);
            runner(0, 0, .75, false);
            ctx.restore();
            return;
        }
        for(const hazard of obstacles) drawWaste(hazard);
        if(gate)drawSwitch();
        const returning=landingTime>=0?Math.max(0,1-(elapsed-landingTime)/.85):0;
        const runnerX=gate?gate.x:playerX+Math.round((buttonX-playerX)*returning);
        const shadow=14-altitude*.12;
        rect(runnerX-shadow,floor-1,Math.round(shadow*2),2,'#041731aa');
        if(ducking()) crouch(playerX,floor,travel*.095);
        else runner(runnerX,floor-altitude,gate ? 0 : travel*.095,altitude>0);
    }
    function updateMode(value, message) {
        mode=value;
        screen.classList.toggle('game-cover', value === 'ready');
        caption.querySelector('.game-cover__title').hidden = value !== 'ready';
        syncSound();
        const label={ready:'Start run',running:'Jump',paused:'Resume',over:'Run again',won:'Play again'}[mode];
        screen.setAttribute('aria-label',gate&&mode==='running'?'Jump onto the green button':label);
        byId('reef-action').textContent=label;
        byId('reef-status').textContent=message;
        caption.hidden=mode==='running';
        pause.disabled=!['running','paused'].includes(mode);
        duck.disabled=mode!=='running'||!!gate||score>9000;
        pause.querySelector('span').textContent=mode==='paused'?'Resume':'Pause';
        pause.querySelector('svg').toggleAttribute('hidden',mode==='paused');
        byId('reef-finish').hidden=mode!=='won';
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
        wipe=null;
        if(score===finish){
            obstacles=[];altitude=0;
            updateMode('won','10,000 points! '+byId('reef-finish').textContent.trim().replace(/\s+/g,' '));
        }else updateMode('over',(record?'New best! ':'Score: ')+score);
    }
    function addHazard(x){
        // Introduce single, double and airborne waste once each before mixing them.
        const kind=spawned<3?spawned:Math.floor(Math.random()*3);
        spawned++;
        obstacles.push({x,kind});
        nextGap=speed()*(1.38+Math.random()*.64);
    }
    function collides(item){
        const width=item.kind===1?44:item.kind===2?26:22;
        if(item.x+3>=playerX+8 || item.x+width-3<=playerX-7) return false;
        // A floating obstacle spans 32–58 pixels above the path. Lew ducks to 28.
        if(item.kind===2) return !ducking() && altitude<58;
        return altitude<18;
    }
    function displayScore(total){
        score=Math.min(finish,total);
        points.textContent=digits(score);
        track.firstElementChild.style.transform='scaleX('+score/finish+')';
        track.setAttribute('aria-valuenow',String(score));
        setZone();
        if(score>9000) duck.disabled=true;
    }
    function moveVertically(dt){
        altitude=Math.max(0,altitude+velocity*dt-405*dt*dt);
        velocity=altitude>0 ? velocity-810*dt : 0;
    }
    function advance(dt){
        elapsed+=dt;
        if(gate){updateSwitch(dt);return;}
        const step=speed()*dt;
        travel+=step;
        if(duckTime>0) {
            duckTime=Math.max(0,duckTime-dt);
            if(!held && duckTime===0)releaseDuck();
        }
        if(buffer>0 && altitude===0) {
            velocity=298;
            buffer=0;
        }
        buffer=Math.max(0,buffer-dt);
        moveVertically(dt);
        for(const hazard of obstacles) hazard.x-=step;
        obstacles=obstacles.filter(o=>o.x>-48);
        if(score<9000){
            const last=obstacles.at(-1);
            const spawnX=last?last.x+nextGap:W+45;
            // Leave the last stretch of cloud clear for the switch.
            if((!last||spawnX<W+50) && travel+spawnX-playerX < 8950*distancePerPoint)addHazard(spawnX);
        }
        const total=Math.floor(travel/distancePerPoint);
        if(score!==total) displayScore(total);
        if(score===9000)reachSwitch();
        if(score===finish || obstacles.some(collides))stopRun();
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
        updateMode('running','Jump with Space, the up arrow or a tap. Duck with the down arrow or the Duck button. Press P to pause.');
        previousTime=performance.now();
        tick=requestAnimationFrame(loop);
    }
    function freeze(){
        if(mode!=='running') return;
        cancelAnimationFrame(tick);
        if(held) duckTime=Math.max(duckTime,.4);
        held=false;
        updateMode('paused','Paused. Select Resume to continue.');
    }
    function act(){
        if(mode==='running'){
            if(gate){if(gate.phase==='wait')gate.queued=true;return;}
            releaseDuck();buffer=.1;return;
        }
        if(mode==='paused'){run();return;}
        if(performance.now()-endedAt<320 && mode!=='ready') return;
        gate=null;landingTime=-1;
        elapsed=travel=altitude=velocity=buffer=spawned=0;
        releaseDuck();
        obstacles=[];
        displayScore(0);
        addHazard(playerX+255);
        run();
    }
    function resize(){
        const width=Math.min(560,Math.max(268,Math.round(screen.clientWidth/1.92)));
        if(W===width && lastScenery.width===W && lastScenery.height===H) return;
        if(Math.abs(W-width)>55) freeze();
        wipe=null;
        W=canvas.width=width;
        lastScenery.width=W;lastScenery.height=H;
        ctx.imageSmoothingEnabled=false;
        paintSea();
        if(zone.scene!=='reef')paintLandscape();
        draw();
    }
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
    duck.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0) return;
        e.preventDefault();
        duck.setPointerCapture(e.pointerId);
        screen.focus({preventScroll:true});
        startDuck(true);
    });
    duck.addEventListener('lostpointercapture',()=>{held=false;});
    duck.addEventListener('click',e=>{
        if(e.detail===0)startDuck(false);
        screen.focus({preventScroll:true});
    });
    pause.addEventListener('click',togglePause);
    function togglePause(){
        if(mode==='paused') run();
        else freeze();
        screen.focus({preventScroll:true});
    }
    section.addEventListener('keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey) return;
        if(e.code==='ArrowDown' && mode==='running'){
            e.preventDefault();
            if(!e.repeat)startDuck(true);
        }
        if(e.code==='KeyP' && !e.repeat && !pause.disabled){
            e.preventDefault();
            togglePause();
        }
    });
    window.addEventListener('keyup',e=>{if(e.code==='ArrowDown') held=false;});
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
    setZone();
    resize();
    new ResizeObserver(resize).observe(screen);
    new IntersectionObserver(entries=>{
        if(entries[0].intersectionRatio<.45) freeze();
    },{threshold:[.45]}).observe(screen);
})();
