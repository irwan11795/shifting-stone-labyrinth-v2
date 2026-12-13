// VOIDSHIFT LABYRINTH — walls move every 8 steps, 20 mazes, rotating gates, timed runs.
// Dark indigo top-down maze: full maze visible, EXIT beam marked, map charted %, rival KORVAK races you.
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const W=1280,H=800,COLS=25,ROWS=17,CW=35,CH=35,OX=16,OY=96;
const params=new URLSearchParams(location.search),shot=params.get('shot');
function rng(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const MAZES=Array.from({length:20},(_,i)=>({name:['Sun Court','Broken Arcade','Twin Wells','Amber Steps','Cracked Dome','Gate Market','Stone Choir','Dry Canal','Pillar Yard','Sunken Forum','Ochre Vault','Bell Court','Mosaic Deep','Granite Throat','Cistern Row','Kings Walk','Dust Library','Iron Garden','Last Arcade','Dawn Throne'][i],par:75+i*7,seed:1337+i*7919}));
let level=6,grid=[],gates=[],shifts=[],shards=[],explored=new Set(),player={x:1,y:1},rival={x:1,y:15},exit={x:23,y:15},steps=0,score=12480,combo=6,timeLeft=0,elapsed=0,shiftIn=1,gateOpen=true,msg='WALLS MOVE IN 1 STEP!',msgT=999,over=false,won=false,anim=0,keysGot=2;
function gen(lv){
 const m=MAZES[lv],r=rng(m.seed);grid=Array.from({length:ROWS},()=>Array(COLS).fill(1));
 const stack=[[1,1]];grid[1][1]=0;
 while(stack.length){const[x,y]=stack[stack.length-1];const ns=[[x+2,y],[x-2,y],[x,y+2],[x,y-2]].filter(([a,b])=>a>0&&b>0&&a<COLS-1&&b<ROWS-1&&grid[b][a]===1);
  if(!ns.length){stack.pop();continue}const[a,b]=ns[Math.floor(r()*ns.length)];grid[(y+b)/2][(x+a)/2]=0;grid[b][a]=0;stack.push([a,b])}
 // extra loops so shifting never seals the run
 for(let i=0;i<26;i++){const x=1+Math.floor(r()*(COLS-2)),y=1+Math.floor(r()*(ROWS-2));if((x+y)%2===1)grid[y][x]=0}
 exit={x:23,y:15};player={x:1,y:1};rival={x:1,y:15};grid[15][23]=0;grid[15][1]=0;
 const floors=[];for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++)if(!grid[y][x]&&(Math.abs(x-1)+Math.abs(y-1)>6)&&!(x===23&&y===15)&&!(x===1&&y===15))floors.push([x,y]);
 const pick=n=>{const a=[];while(a.length<n&&floors.length)a.push(floors.splice(Math.floor(r()*floors.length),1)[0]);return a};
 shards=pick(9).map(([x,y])=>({x,y,got:false}));
 gates=[];shifts=[];
 explored=new Set(['1,1']);steps=0;shiftIn=8;gateOpen=true;timeLeft=m.par;elapsed=0;over=false;won=false;keysGot=0;
 // place gates/shift-blocks one by one, keeping a route in BOTH wall phases
 const cand=pick(40);
 for(const[x,y]of cand){if(gates.length>=6&&shifts.length>=8)break;
  const item={x,y,phase:(gates.length+shifts.length)%2};
  const list=gates.length<6?gates:shifts;list.push(item);
  let ok=true;for(const phase of[true,false]){gateOpen=phase;if(!bfs(1,1,exit.x,exit.y).length)ok=false}
  if(!ok)list.pop()}
 gateOpen=true;
}
function blocked(x,y){if(x<0||y<0||x>=COLS||y>=ROWS)return true;if(grid[y][x])return true;
 for(const g of gates)if(g.x===x&&g.y===y&&((g.phase===0)!==gateOpen))return true;
 for(const s of shifts)if(s.x===x&&s.y===y&&((s.phase===0)!==gateOpen))return true;return false}
function bfs(sx,sy,tx,ty){const q=[[sx,sy]],prev=new Map([[sx+','+sy,null]]);
 while(q.length){const[x,y]=q.shift();if(x===tx&&y===ty){const path=[];let k=x+','+y;while(k){const[a,b]=k.split(',').map(Number);path.unshift({x:a,y:b});k=prev.get(k)}return path}
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=a+','+b;if(!prev.has(k)&&!blocked(a,b)){prev.set(k,x+','+y);q.push([a,b])}}}return[]}
function move(dx,dy){if(over)return;const nx=player.x+dx,ny=player.y+dy;if(blocked(nx,ny)){msg='STONE WALL — FIND ANOTHER WAY';msgT=2;return}
 player={x:nx,y:ny};steps++;explored.add(nx+','+ny);score+=10;shiftIn--;
 for(const s of shards)if(!s.got&&s.x===nx&&s.y===ny){s.got=true;score+=250;combo++;msg='+250 SUN SHARD  COMBO x'+combo;msgT=2}
 if(nx===exit.x&&ny===exit.y){won=true;over=true;score+=Math.max(0,timeLeft)*20;msg='EXIT REACHED — MAZE '+(level+1)+' CLEAR!';msgT=99;return}
 if(shiftIn<=0){gateOpen=!gateOpen;shiftIn=8;anim=1;msg='THE WALLS JUST MOVED!';msgT=2.4;score+=40}
 else if(shiftIn===1){msg='WALLS MOVE IN 1 STEP!';msgT=2}
 if(steps%2===0){const p=bfs(rival.x,rival.y,exit.x,exit.y);if(p.length>1)rival=p[1];
  if(rival.x===exit.x&&rival.y===exit.y){over=true;msg='KORVAK TOOK THE EXIT!';msgT=99}}
 draw()}
function rr(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.stroke()}}
function txt(s,x,y,size,color='#3a2410',align='left',weight=900){ctx.fillStyle=color;ctx.font=weight+' '+size+'px Arial, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
function fmt(t){t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function draw(){
 // dark indigo void background + stars
 const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0d1233');bg.addColorStop(1,'#070a1e');
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 const sr=rng(7);for(let i=0;i<160;i++){ctx.fillStyle='rgba(160,200,255,'+(0.25+sr()*0.6)+')';ctx.fillRect(sr()*W,sr()*H,2,2)}
 const m=MAZES[level],mapPct=Math.min(100,Math.round(explored.size/85*100));
 const path=bfs(player.x,player.y,exit.x,exit.y);
 const rivalDist=bfs(rival.x,rival.y,exit.x,exit.y).length-1,myDist=path.length-1;
 const got=shards.filter(s=>s.got).length;
 // TOP HUD strip — small label over BIG number
 rr(12,10,1256,72,14,'#141b45','#3d4fa8');
 txt('VOIDSHIFT LABYRINTH',30,32,27,'#e8ecff');txt('WALLS MOVE EVERY 8 STEPS · ROTATING GATES',30,60,14,'#8fd8ff');
 const stats=[['TIME',fmt(timeLeft),'#ff5a5a'],['PAR',fmt(m.par),'#e8ecff'],['STEPS',steps,'#e8ecff'],['SCORE',score.toLocaleString(),'#ffd23f'],['SHARDS',got+' / 9','#ffd23f'],['COMBO','x'+combo,'#2ee6c8']];
 stats.forEach(([k,v,c],i)=>{const x=520+i*122;txt(k,x+55,28,13,'#8fa3e8','center');txt(v,x+55,58,32,c,'center')});
 // MAZE — 875px wide (68% of frame), full height under HUD
 rr(OX-6,OY-6,COLS*CW+12,ROWS*CH+12,14,'#1a2160','#4656c9');
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const px=OX+x*CW,py=OY+y*CH;
  if(grid[y][x]){ctx.fillStyle=(x+y)%2?'#2b2f6e':'#32377d';ctx.fillRect(px,py,CW,CH);
   ctx.fillStyle='#5a6be0';ctx.fillRect(px+2,py+2,CW-4,5);
   ctx.fillStyle='rgba(46,230,200,.20)';ctx.fillRect(px+2,py+CH-6,CW-4,3);
   ctx.strokeStyle='#141a4d';ctx.lineWidth=2;ctx.strokeRect(px+1,py+1,CW-2,CH-2)}
  else{ctx.fillStyle=explored.has(x+','+y)?'#1d3a5f':'#10163c';ctx.fillRect(px,py,CW,CH);
   ctx.strokeStyle='rgba(90,110,220,.28)';ctx.lineWidth=1;ctx.strokeRect(px,py,CW,CH);
   if(explored.has(x+','+y)){ctx.fillStyle='rgba(46,230,200,.75)';ctx.beginPath();ctx.arc(px+CW/2,py+CH/2,4,0,7);ctx.fill()}}}
 // dotted route hint to EXIT
 ctx.fillStyle='rgba(255,210,63,.9)';
 path.slice(1,14).forEach(p=>{ctx.beginPath();ctx.arc(OX+p.x*CW+CW/2,OY+p.y*CH+CH/2,4,0,7);ctx.fill()});
 // sun shards — gold diamonds with glow
 for(const s of shards)if(!s.got){const px=OX+s.x*CW+CW/2,py=OY+s.y*CH+CH/2;
  ctx.save();ctx.shadowColor='#ffd23f';ctx.shadowBlur=14;ctx.translate(px,py);ctx.rotate(.6);
  ctx.fillStyle='#ffd23f';ctx.strokeStyle='#fff3b0';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(10,0);ctx.lineTo(0,14);ctx.lineTo(-10,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
 // rotating gates
 for(const g of gates){const px=OX+g.x*CW,py=OY+g.y*CH,open=(g.phase===0)===gateOpen;
  ctx.save();ctx.translate(px+CW/2,py+CH/2);ctx.rotate((open?0.2:1.35)+anim*0.8);
  ctx.shadowColor=open?'#2ee66b':'#ff5a5a';ctx.shadowBlur=12;
  ctx.fillStyle=open?'#2ee66b':'#ff5a5a';ctx.strokeStyle='#0a0e2a';ctx.lineWidth=3;
  ctx.fillRect(-19,-7,38,14);ctx.strokeRect(-19,-7,38,14);
  ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.fillStyle='#ffd23f';ctx.fill();ctx.stroke();ctx.restore();
  txt(open?'OPEN':'SHUT',px+CW/2,py+CH-5,10,open?'#2ee66b':'#ff8a8a','center')}
 // shift blocks
 for(const s of shifts){const px=OX+s.x*CW,py=OY+s.y*CH,active=(s.phase===0)===gateOpen;
  if(active){rr(px+3,py+3,CW-6,CH-6,7,'#8b3fd9','#d8b4ff');txt('⇄',px+CW/2,py+CH/2+1,22,'#fff','center')}
  else{ctx.strokeStyle='#8b3fd9';ctx.setLineDash([5,4]);ctx.lineWidth=3;ctx.strokeRect(px+5,py+5,CW-10,CH-10);ctx.setLineDash([])}}
 // EXIT — gold gate + light beam + in-scene label, kept fully inside frame
 const ex=OX+exit.x*CW,ey=OY+exit.y*CH;
 const beam=ctx.createLinearGradient(0,ey-150,0,ey+CH);beam.addColorStop(0,'rgba(255,210,63,0)');beam.addColorStop(1,'rgba(255,210,63,.55)');
 ctx.fillStyle=beam;ctx.fillRect(ex+4,ey-150,CW-8,150+CH);
 ctx.save();ctx.shadowColor='#ffd23f';ctx.shadowBlur=20;rr(ex-3,ey-4,CW+6,CH+8,8,'#ffd23f','#fff3b0');ctx.restore();
 txt('☀',ex+CW/2,ey+CH/2+1,26,'#5a3605','center');
 rr(ex-88,ey-40,84,28,14,'#ffd23f','#fff3b0');txt('EXIT ▶',ex-46,ey-25,19,'#3a2200','center');
 // heroes — small but glowing ring + beam + name pill inside scene
 hero(rival.x,rival.y,'#c22e3a','#ff8a8a');namePill(rival.x,rival.y,'KORVAK','#c22e3a');
 hero(player.x,player.y,'#0e7fb8','#2ee6c8');namePill(player.x,player.y,'YOU','#0e7fb8');
 // crisis headline — yellow, over the maze
 if(msgT>0){const w=Math.max(430,msg.length*24+70);rr(OX+437-w/2,OY+12,w,58,14,'rgba(10,8,0,.88)','#ffd23f');
  txt('⚠ '+msg,OX+437,OY+42,34,'#ffd23f','center')}
 // RIGHT PANEL (27% of frame) — minimap + % CHARTED + rival race
 const rx=908;rr(rx,90,360,606,16,'#141b45','#4656c9');
 txt('MAZE '+(level+1)+' / 20',rx+20,120,26,'#e8ecff');txt(m.name.toUpperCase(),rx+20,148,17,'#8fd8ff');
 // minimap
 const mmx=rx+20,mmy=164,mmw=320,mmh=218,mcw=mmw/COLS,mch=mmh/ROWS;
 rr(mmx-4,mmy-4,mmw+8,mmh+8,10,'#0a0e2a','#3d4fa8');
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){ctx.fillStyle=grid[y][x]?'#3a4090':explored.has(x+','+y)?'#2ee6c8':'#1a2160';
  ctx.fillRect(mmx+x*mcw,mmy+y*mch,mcw-0.5,mch-0.5)}
 ctx.fillStyle='#ffd23f';ctx.fillRect(mmx+exit.x*mcw-3,mmy+exit.y*mch-3,9,9);
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(mmx+player.x*mcw+mcw/2,mmy+player.y*mch+mch/2,5,0,7);ctx.fill();
 ctx.fillStyle='#ff5a5a';ctx.beginPath();ctx.arc(mmx+rival.x*mcw+mcw/2,mmy+rival.y*mch+mch/2,5,0,7);ctx.fill();
 txt(mapPct+'%',rx+180,432,58,'#2ee6c8','center');txt('CHARTED',rx+180,468,17,'#8fa3e8','center');
 rr(rx+16,486,328,86,12,'#2a1030','#c22e3a');
 txt('⚔ KORVAK  '+rivalDist+' tiles',rx+32,512,24,'#ff8a8a');
 txt('YOU  '+myDist+' tiles · '+(myDist<rivalDist?'LEADING ✓':'BEHIND!'),rx+32,546,22,myDist<rivalDist?'#2ee66b':'#ffd23f');
 const gatesOpen=gates.filter(g=>(g.phase===0)===gateOpen).length;
 rr(rx+16,584,328,52,12,shiftIn===1?'#c22e3a':'#1a2160','#4656c9');
 txt('⇄ SHIFT IN '+shiftIn+' · GATES '+gatesOpen+' OPEN',rx+180,611,21,'#fff','center');
 txt('◆ SHARDS '+got+'/9    ★ COMBO x'+combo,rx+180,662,21,'#ffd23f','center');
 // BOTTOM tool strip + feature footer
 rr(12,704,1256,84,14,'#141b45','#3d4fa8');
 const tools=[['⬆⬇⬅➡','MOVE'],['SPACE','WAIT 1 STEP'],['R','RESTART'],['N','NEXT MAZE'],['◆ '+got+'/9','SHARDS'],['⇄ '+gatesOpen+'/'+gates.length,'GATES OPEN']];
 tools.forEach(([a,b],i)=>{const x=28+i*150;rr(x,714,138,44,10,'#1a2160','#4656c9');
  txt(a,x+69,730,19,'#e8ecff','center');txt(b,x+69,750,12,'#8fa3e8','center')});
 txt('20 MAZES · ROTATING GATES · 9 SHARDS PER MAZE · TIMED RUNS',640,776,17,'#8fd8ff','center');
}
function portrait(px,py,body,trim){
 ctx.fillStyle=body;ctx.strokeStyle='#0a0e2a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(px,py-12,22,0,7);ctx.fill();ctx.stroke();
 rr(px-24,py+6,48,28,10,body,'#0a0e2a');ctx.fillStyle=trim;ctx.fillRect(px-24,py+14,48,8);
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px-8,py-15,5,0,7);ctx.arc(px+8,py-15,5,0,7);ctx.fill();
 ctx.fillStyle='#0a0e2a';ctx.beginPath();ctx.arc(px-8,py-15,2.6,0,7);ctx.arc(px+8,py-15,2.6,0,7);ctx.fill()}
function hero(x,y,body,trim,label){const px=OX+x*CW+CW/2,py=OY+y*CH+CH/2;
 // glow ring so the hero pops at thumbnail size
 ctx.strokeStyle=trim;ctx.lineWidth=5;ctx.beginPath();ctx.arc(px,py,27,0,7);ctx.stroke();
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(px,py+22,20,7,0,0,7);ctx.fill();
 ctx.save();ctx.translate(px,py);ctx.scale(.72,.72);ctx.translate(-px,-py);portrait(px,py,body,trim);ctx.restore()}
function namePill(x,y,label,color){const px=OX+x*CW+CW/2,py=OY+y*CH-16,w=label.length*13+22;
 rr(px-w/2,py-15,w,30,15,color,'#e8ecff');txt(label,px,py+1,19,'#fff','center')}
// staging: frame 1 is a live crisis, never a title screen
gen(level);
function stage(kind){
 if(kind===4)level=13;
 gen(level);explored=new Set();
 // walk a real route partway so trail/map%/steps are honest
 const route=bfs(1,1,exit.x,exit.y);
 const upto=kind===3?route.length-3:Math.floor(route.length*0.55);
 route.slice(0,upto).forEach(p=>explored.add(p.x+','+p.y));
 player=route[Math.max(0,upto-1)]||{x:1,y:1};steps=upto+17;shiftIn=kind===2?4:1;
 shards.forEach((s,i)=>s.got=i<5);combo=6;score=12480;timeLeft=kind===3?18:47;elapsed=MAZES[level].par-timeLeft;
 const rr2=bfs(1,15,exit.x,exit.y);let ri=Math.min(rr2.length-4,Math.floor(rr2.length*0.62));
 const okR=q=>q.y>=4&&Math.abs(q.x-player.x)+Math.abs(q.y-player.y)>=7;
 if(!okR(rr2[ri])){let best=ri,bd=1e9;rr2.forEach((q,i)=>{if(okR(q)&&Math.abs(i-ri)<bd){bd=Math.abs(i-ri);best=i}});ri=best}
 rival=rr2[ri]||rival;
 msg=kind===2?'THE WALLS JUST MOVED!':kind===3?'EXIT IN 3 TILES!':'WALLS MOVE IN 1 STEP!';msgT=99;anim=kind===2?0.7:0;
 if(kind===2)gateOpen=false;
 draw();window.__shotReady=true;
}
if(shot){stage(shot==='2'?2:shot==='3'?3:shot==='4'?4:1)}
else{
 stage(1);msgT=3;
 setInterval(()=>{if(!over){timeLeft-=0.25;elapsed+=0.25;if(timeLeft<=0){over=true;msg='TIME UP — KORVAK WINS';msgT=99}}
  if(msgT>0&&msgT<90)msgT-=0.25;if(anim>0)anim=Math.max(0,anim-0.12);draw()},250);
 addEventListener('keydown',e=>{const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='a')move(-1,0);else if(k==='arrowright'||k==='d')move(1,0);
  else if(k==='arrowup'||k==='w')move(0,-1);else if(k==='arrowdown'||k==='s')move(0,1);
  else if(k===' '){steps++;shiftIn--;if(shiftIn<=0){gateOpen=!gateOpen;shiftIn=8;msg='THE WALLS JUST MOVED!';msgT=2.4}draw()}
  else if(k==='r'){gen(level);draw()}else if(k==='n'){level=(level+1)%20;gen(level);msg='MAZE '+(level+1)+' — '+MAZES[level].name.toUpperCase();msgT=3;draw()}
  if(k.startsWith('arrow')||k===' ')e.preventDefault()});
 cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
  const tx=Math.floor((x-OX)/CW),ty=Math.floor((y-OY)/CH),dx=Math.sign(tx-player.x),dy=Math.sign(ty-player.y);
  if(Math.abs(tx-player.x)>=Math.abs(ty-player.y)&&dx)move(dx,0);else if(dy)move(0,dy)});
}
