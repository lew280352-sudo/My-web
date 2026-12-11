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
        // Bend both knees, lean forward and tuck the head under the bag.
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
    function drawWaste(item) {
        const x = Math.round(item.x);
        if (item.kind === 2) {
            const y = floor-57+Math.round(Math.sin(elapsed*6)*1.5);
            ctx.drawImage(bag,x,y,26,23);
            rect(x+27,y+8,8,2,'#fff8c7');
            rect(x+29,y+13,11,1,'#fff8c7');
            for (const [size,color] of [[5,ink],[3,'#fff58a']]) {
                line(x+7,y-9,x+13,y-4,size,color);
                line(x+13,y-4,x+19,y-9,size,color);
            }
        } else {
            ctx.drawImage(pile,x,floor-22,22,22);
            if(item.kind === 1){
                ctx.save();ctx.translate(x+44,0);ctx.scale(-1,1);
                ctx.drawImage(pile,0,floor-22,22,22);
                ctx.restore();
            }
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
    const finish = 10000, distancePerPoint = 6;
    const route = [
        { from: 0, name: 'Underwater', scene: 'reef', tip: 'A wrapper dropped on the street can wash down a drain and reach the reef.' },
        { from: 2001, name: 'Open sea', scene: 'coast', tip: 'Fishing line can trap sea turtles. Take yours home and dispose of it safely.' },
        { from: 5001, name: 'On land', scene: 'land', tip: 'Before throwing something away, see if you can repair it or pass it on.' },
        { from: 7001, name: 'In the sky', scene: 'sky', tip: 'Skip the car for a short trip when you can. Walk, cycle or take the bus.' },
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
        if(zone.scene!=='reef') paintLandscape();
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
    function turbines(x,y,h){
        line(x,y,x,y-h,3,'#f1f8eb');
        for(const a of [.35,2.445,4.54]){
            const u=Math.cos(a)*h*.54,v=Math.sin(a)*h*.54;
            poly('#fffdf6',x,y-h,x+u*.35-v*.17,y-h+v*.35+u*.17,x+u,y-h+v);
        }
        rect(x-2,y-h-2,5,5,'#557596');
    }
    function factory(x,y){
        for(let j=0;j<3;j++){
            const h=28+j%2*15, left=x+j*13;
            rect(left,y-h,7,h,'#38405a');rect(left+4,y-h,3,h,'#202941');
            rect(left-1,y-h,9,3,'#e37156');rect(left,y-h+7,7,3,'#f6c090');
            for(let k=0;k<6;k++){
                const step=3+k;
                cloud(left-k*8-3,y-h-7-k*4,step,'#5146528a');
            }
        }
        rect(x-9,y-15,51,16,'#282b42');
        for(let j=0;j<6;j++)rect(x-5+j*7,y-11,3,5,'#efad6c');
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
        if(!clean){
            for(let x=0;x<W;x+=10){
                const y=68+rand()*22;
                rect(x,y,9,32,'#48485e');
                for(let j=0;j<4;j++)rect(x+2,y+4+j*5,4,1,'#d49265');
            }
            factory(W*.24,85);
            if(!sea) factory(W*.81,87);
        }else{
            turbines(W*.2,85,34);turbines(W*.28,85,22);
            turbines(W*.85,82,32);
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
            const boatX=W*.38;
            if(!clean){
                poly('#1c263d',boatX-38,83,boatX+40,83,boatX+32,94,boatX-28,94);
                rect(boatX-28,76,18,8,'#c9bfa3');rect(boatX-26,69,6,7,'#39405a');
                for(let i=0;i<4;i++)rect(boatX-8+11*i,74,10,9,i%2?'#ab5546':'#622f49');
                for(let i=0;i<8;i++){
                    const x=rand()*W, y=98+rand()*33;
                    rect(x-22,y,46,3,'#181f36');rect(x-16,y-2,23,2,'#293045');
                    rect(x-11,y+3,29,1,'#ac6e97');
                    ctx.drawImage(bottle,x,y-7,10,9);
                }
            } else {
                poly('#fbfaf1',boatX,56,boatX,86,boatX-19,86);
                poly('#fd835f',boatX+2,63,boatX+2,86,boatX+16,86);
                poly('#24416b',boatX-21,88,boatX+18,88,boatX+11,93,boatX-14,93);
                if(world){
                    for(let j=0;j<14;j++){
                        const x=j*15,y=99+j*1.2;
                        rect(x,y,16,43,'#328b60');rect(x,y,16,3,'#b0dc57');
                        if(j%3===0) tree(x+6,y,12+rand()*10);
                    }
                }
            }
        } else if(sky){
            for(let level=0;level<3;level++){
                const col=clean?['#9be2f0','#c4f2ff','#ffffff'][level]:['#74637e','#806675','#514561'][level];
                for(let x=-30;x<W;x+=17)cloud(x,102+level*15+rand()*12,7+Math.floor(rand()*7),col);
            }
            if(!clean){
                for(let i=0;i<8;i++)cloud(rand()*W,65+rand()*45,11,'#67516055');
            }else{
                // A distant hot-air balloon above the clouds.
                const x=W*.33;
                for(let i=0;i<5;i++)rect(x+i*4,34+Math.abs(i-2)*2,4,18-Math.abs(i-2)*2,i%2?'#fff4bd':'#ff755c');
                rect(x+4,52,12,4,'#ed595f');rect(x+7,59,6,4,'#69414a');
            }
        }else{
            hills(93,clean?'#6eb857':'#8c7954',10);
            hills(114,clean?'#348657':'#665742',8);
            for(let x=6;x<W;x+=13+rand()*28)tree(x,111+rand()*14,13+rand()*23);
            for(let i=0;i<W/4;i++) {
                const x=rand()*W,y=116+rand()*20;
                if(clean)rect(x,y,2,2,i%3?'#f2e87e':'#ffabc2');
                else rect(x,y,5,3,['#b68d6a','#38364a','#9d5d43'][i%3]);
            }
            if(!clean){
                ctx.globalAlpha=.48;
                for(const x of [W*.32,W*.74]){
                    for(let i=0;i<24;i++){
                        const a=rand()*65-32;
                        ctx.drawImage(pile,x+a,104+Math.abs(a)*.36-rand()*9,11,10);
                    }
                }
                ctx.globalAlpha=1;
            }
        }
        const tile=sky?'#cec7ff':sea||world?'#54eee2':'#9cbe6c';
        rect(0,floor-1,W,3,tile);rect(0,floor+2,W,26,sky?'#373062':sea||world?'#143549':'#443548');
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
    function paintWorld(){
        const t=motion.matches?0:elapsed;
        if(zone.scene==='reef'){
            ocean(travel,elapsed);
            if(score<=9000){
                rect(0,0,W,floor,'#635e2e40');
                for(let i=0;i<8;i++){
                    const x=(i*89+W-(t*7)%W)%W, y=16+(i*19)%58+Math.sin(t+i)*3;
                    ctx.globalAlpha=.68;
                    ctx.drawImage(i%3?bottle:bag,x,y,13,11);
                    ctx.globalAlpha=1;
                }
                // A discarded fishing net on the far side of the glass.
                const x=W*.19;
                for(let i=0;i<6;i++){
                    line(x+i*7,0,x+16+i*6,51-i*4,1,'#272d42aa');
                    line(x+i*3,9*i+4,x+36+i*2,5*i,1,'#272d42aa');
                }
            }
            return;
        }
        ctx.drawImage(backdrop,0,0);
        if(score>9000){
            for(let i=0;i<7;i++){
                const x=(i*73+t*8)%W,y=15+i*7+Math.sin(t+i)*2;
                const flap=Math.sin(4*t+i)*2;
                line(x-4,y-1-flap,x,y,1,'#18344b');line(x,y,x+4,y-1-flap,1,'#18344b');
            }
        }else if(zone.scene==='sky'){
            for(let i=0;i<8;i++)cloud((W+i*137-t*8%W)%W-30,34+i*11,8,'#4b435e50');
        }
        for(let x=-(travel%36);x<W;x+=36){
            rect(x,floor+1,2,7,'#1b1c37');rect(x+6,floor+9,18,2,'#ffffff65');
            rect(x+1,floor+17,2,8,'#ffffff30');
        }
    }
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
        if(mode!=='running'||score>9000) return;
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
    function draw(){
        paintWorld();
        const preview=mode==='ready';
        const hazards=preview?[{x:W*.78,kind:0}]:obstacles;
        for(const hazard of hazards) drawWaste(hazard);
        const shadow=14-altitude*.12;
        rect(playerX-shadow,floor-1,Math.round(shadow*2),2,'#041731aa');
        if(ducking()) crouch(playerX,floor,travel*.095);
        else runner(playerX,floor-altitude,preview?.75:travel*.095,altitude>0);
    }
    function updateMode(value, message) {
        mode=value;
        const label={ready:'Start run',running:'Jump',paused:'Resume',over:'Run again',won:'Play again'}[mode];
        screen.setAttribute('aria-label',label);
        byId('reef-action').textContent=label;
        byId('reef-status').textContent=message;
        caption.hidden=mode==='running';
        pause.disabled=!['running','paused'].includes(mode);
        duck.disabled=mode!=='running'||score>9000;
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
        // The floating bag spans 32–58 pixels above the path. Lew ducks to 28.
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
    function advance(dt){
        elapsed+=dt;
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
        altitude=Math.max(0,altitude+velocity*dt-405*dt*dt);
        velocity=altitude>0 ? velocity-810*dt : 0;
        for(const hazard of obstacles) hazard.x-=step;
        obstacles=obstacles.filter(o=>o.x>-48);
        if(score<=9000){
            const last=obstacles.at(-1);
            if(!last || last.x+nextGap<W+50) addHazard(last?last.x+nextGap:W+45);
        }
        const total=Math.floor(travel/distancePerPoint);
        if(score!==total) displayScore(total);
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
        if(mode==='running'){releaseDuck();buffer=.1;return;}
        if(mode==='paused'){run();return;}
        if(performance.now()-endedAt<320 && mode!=='ready') return;
        elapsed=travel=altitude=velocity=buffer=spawned=0;
        releaseDuck();
        obstacles=[];
        displayScore(0);
        addHazard(playerX+255);
        run();
    }
    function resize(){
        const width=Math.min(560,Math.max(268,Math.round(screen.clientWidth/1.92)));
        if(W===width && reef) return;
        if(Math.abs(W-width)>55) freeze();
        W=canvas.width=width;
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
