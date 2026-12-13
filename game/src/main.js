// SHIFTING STONE LABYRINTH — walls move every 8 steps, 20 mazes, rotating gates, timed runs.
// Top-down parchment maze: full maze visible, exit marked, map fills %, rival KORVAK races you.
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const W=1536,H=960,COLS=25,ROWS=17,CW=36,CH=42,OX=208,OY=108;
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
 ctx.fillStyle='#f3e2b3';ctx.fillRect(0,0,W,H);
 // parchment speckles
 const r=rng(42);ctx.fillStyle='rgba(160,110,50,.18)';for(let i=0;i<260;i++)ctx.fillRect(r()*W,r()*H,3,3);
 // TOP HUD
 rr(16,12,1504,84,14,'#7a3b12','#3a2410');rr(24,20,1488,68,10,'#f7d774');
 txt('SHIFTING STONE LABYRINTH',40,42,34,'#5a2405');txt('WALLS MOVE EVERY 8 STEPS · ROTATING GATES',40,74,17,'#8a4a12');
 const m=MAZES[level],mapPct=Math.min(100,Math.round(explored.size/85*100));
 const stats=[['MAZE',(level+1)+' / 20'],['TIME',fmt(timeLeft)],['PAR',fmt(m.par)],['STEPS',steps],['SCORE',score.toLocaleString()],['MAP',mapPct+'%']];
 stats.forEach(([k,v],i)=>{const x=650+i*142;rr(x,24,132,60,10,i===1?'#c0392b':'#fff3cf','#7a3b12');txt(k,x+66,40,14,i===1?'#fff':'#8a4a12','center');txt(v,x+66,66,26,i===1?'#fff':'#3a2410','center')});
 // maze floor + walls
 rr(OX-8,OY-8,COLS*CW+16,ROWS*CH+16,16,'#8a5a24','#3a2410');
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const px=OX+x*CW,py=OY+y*CH;
  if(grid[y][x]){ctx.fillStyle=(x+y)%2?'#9c5a24':'#a8682c';ctx.fillRect(px,py,CW,CH);ctx.fillStyle='#c98a45';ctx.fillRect(px+3,py+3,CW-6,10);ctx.strokeStyle='#5f3410';ctx.lineWidth=2;ctx.strokeRect(px+1,py+1,CW-2,CH-2);
   ctx.fillStyle='rgba(60,30,5,.35)';ctx.fillRect(px+6,py+CH-9,CW-12,4)}
  else{ctx.fillStyle=explored.has(x+','+y)?'#ffe9a8':'#f7dc9a';ctx.fillRect(px,py,CW,CH);ctx.strokeStyle='rgba(150,100,40,.35)';ctx.lineWidth=1;ctx.strokeRect(px,py,CW,CH);
   if(explored.has(x+','+y)){ctx.fillStyle='rgba(230,126,34,.5)';ctx.beginPath();ctx.arc(px+CW/2,py+CH/2,5,0,7);ctx.fill()}}}
 // path hint dotted to exit
 const path=bfs(player.x,player.y,exit.x,exit.y);ctx.fillStyle='rgba(192,57,43,.75)';
 path.slice(1,14).forEach((p,i)=>{ctx.beginPath();ctx.arc(OX+p.x*CW+CW/2,OY+p.y*CH+CH/2,4,0,7);ctx.fill()});
 // shards
 for(const s of shards)if(!s.got){const px=OX+s.x*CW+CW/2,py=OY+s.y*CH+CH/2;ctx.save();ctx.translate(px,py);ctx.rotate(.6);ctx.fillStyle='#f39c12';ctx.strokeStyle='#7a3b12';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(11,0);ctx.lineTo(0,15);ctx.lineTo(-11,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
 // rotating gates + shifting blocks
 for(const g of gates){const px=OX+g.x*CW,py=OY+g.y*CH,open=(g.phase===0)===gateOpen;
  ctx.save();ctx.translate(px+CW/2,py+CH/2);ctx.rotate((open?0.2:1.35)+anim*0.8);
  ctx.fillStyle=open?'#27ae60':'#c0392b';ctx.strokeStyle='#3a2410';ctx.lineWidth=3;
  ctx.fillRect(-19,-7,38,14);ctx.strokeRect(-19,-7,38,14);ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.fillStyle='#f7d774';ctx.fill();ctx.stroke();ctx.restore();
  txt(open?'OPEN':'SHUT',px+CW/2,py+CH-6,10,open?'#145a32':'#922b21','center')}
 for(const s of shifts){const px=OX+s.x*CW,py=OY+s.y*CH,active=(s.phase===0)===gateOpen;
  if(active){ctx.fillStyle='#6c3483';ctx.strokeStyle='#2e1040';ctx.lineWidth=3;rr(px+4,py+4,CW-8,CH-8,7,'#6c3483','#2e1040');txt('⇄',px+CW/2,py+CH/2,24,'#fff','center')}
  else{ctx.strokeStyle='#6c3483';ctx.setLineDash([5,4]);ctx.lineWidth=3;ctx.strokeRect(px+6,py+6,CW-12,CH-12);ctx.setLineDash([])}}
 // exit dawn door
 const ex=OX+exit.x*CW,ey=OY+exit.y*CH;rr(ex-4,ey-10,CW+8,CH+14,9,'#f39c12','#7a3b12');
 txt('EXIT',ex+CW/2,ey-2,16,'#5a2405','center');txt('☀',ex+CW/2,ey+20,26,'#fff','center');
 // rival + player BIG heroes with name pills (readable at 768x480 thumbnail)
 hero(rival.x,rival.y,'#922b21','#f5b041','K');namePill(rival.x,rival.y,'KORVAK','#922b21');
 hero(player.x,player.y,'#1a5276','#f7d774','YOU');namePill(player.x,player.y,'YOU','#1a5276');
 // LEFT PANEL — rival watch + gates + legend (HUD 4th side)
 const rivalDist0=bfs(rival.x,rival.y,exit.x,exit.y).length-1,myDist0=path.length-1;
 const gatesOpen=gates.filter(g=>(g.phase===0)===gateOpen).length;
 rr(16,108,176,720,16,'#fff3cf','#7a3b12');
 txt('RIVAL WATCH',104,136,21,'#922b21','center');
 rr(28,152,152,150,12,'#fdebd0','#c0392b');
 portrait(104,196,'#922b21','#f5b041');
 txt('KORVAK',104,244,26,'#922b21','center');txt('racing to EXIT',104,272,16,'#8a4a12','center');
 txt(rivalDist0+' tiles',104,332,34,'#922b21','center');txt('KORVAK to EXIT',104,362,15,'#8a4a12','center');
 txt(myDist0+' tiles',104,404,34,'#1a5276','center');txt('YOU to EXIT',104,434,15,'#8a4a12','center');
 rr(28,452,152,44,10,myDist0<rivalDist0?'#27ae60':'#c0392b','#3a2410');
 txt(myDist0<rivalDist0?'YOU LEAD ✓':'BEHIND!',104,475,22,'#fff','center');
 txt('ROTATING GATES',104,528,18,'#5a2405','center');
 txt(gatesOpen+' OPEN · '+(gates.length-gatesOpen)+' SHUT',104,556,19,gatesOpen?'#145a32':'#922b21','center');
 txt('phase '+(gateOpen?'A':'B')+' · flip in '+shiftIn,104,582,16,'#8a4a12','center');
 txt('SHARDS '+(shards.filter(s=>s.got).length)+' / 9',104,622,21,'#5a2405','center');
 txt('COMBO x'+combo,104,650,21,'#5a2405','center');
 txt('LEGEND',104,692,17,'#8a4a12','center');
 txt('◆ sun shard',104,720,16,'#3a2410','center');txt('⇄ shift block',104,746,16,'#3a2410','center');
 txt('☀ EXIT door',104,772,16,'#3a2410','center');txt('— your trail',104,798,16,'#3a2410','center');
 // centre moment banner
 if(msgT>0){rr(348,392,620,74,16,'rgba(90,36,5,.93)','#f7d774');txt(msg,658,430,38,'#ffe9a8','center')}
 // RIGHT PANEL
 const rx=1128;rr(rx,108,384,720,16,'#fff3cf','#7a3b12');
 txt('MAZE '+(level+1)+' — '+m.name.toUpperCase(),rx+20,140,24,'#5a2405');
 txt('OBJECTIVE',rx+20,178,16,'#8a4a12');txt('Reach the EXIT before KORVAK.',rx+20,206,20);txt('Walls shift every 8 steps.',rx+20,234,20);
 const rivalDist=bfs(rival.x,rival.y,exit.x,exit.y).length-1,myDist=path.length-1;
 rr(rx+16,258,352,104,12,'#fdebd0','#c0392b');txt('⚔ RIVAL: KORVAK',rx+32,284,24,'#922b21');
 txt(rivalDist+' tiles to EXIT · racing now',rx+32,316,20);txt('YOU: '+myDist+' tiles · '+(myDist<rivalDist?'LEADING ✓':'BEHIND — HURRY!'),rx+32,344,20,myDist<rivalDist?'#145a32':'#922b21');
 rr(rx+16,378,352,92,12,shiftIn===1?'#c0392b':'#f7d774','#7a3b12');
 txt('⇄ NEXT WALL SHIFT',rx+32,404,20,shiftIn===1?'#fff':'#5a2405');txt('in '+shiftIn+' step'+(shiftIn===1?'':'s')+' · gates '+(gateOpen?'A OPEN':'B OPEN'),rx+32,438,26,shiftIn===1?'#fff':'#3a2410');
 txt('MAP FILLED  '+mapPct+'%',rx+20,500,22);rr(rx+20,518,344,24,12,'#e8d5a8','#7a3b12');rr(rx+20,518,344*mapPct/100,24,12,'#e67e22');
 const got=shards.filter(s=>s.got).length;
 txt('◆ SUN SHARDS  '+got+' / 9',rx+20,578,22);txt('★ COMBO  x'+combo+'    SCORE '+score.toLocaleString(),rx+20,612,20);
 txt('20 MAZES',rx+20,656,18,'#8a4a12');
 for(let i=0;i<20;i++){const x=rx+20+(i%10)*35,y=682+Math.floor(i/10)*38;rr(x,y,30,30,7,i<level?'#27ae60':i===level?'#f39c12':'#e8d5a8','#7a3b12');txt(i+1,x+15,y+16,14,i<=level?'#fff':'#8a4a12','center')}
 txt('LEGEND  ◆ shard  ⇄ shift block',rx+20,782,17);txt('green gate open · red gate shut',rx+20,806,17);
 // BOTTOM tools
 rr(16,844,1504,100,14,'#7a3b12','#3a2410');rr(24,852,1488,84,10,'#fff3cf');
 txt('← ↑ ↓ → / WASD  MOVE',48,878,24,'#5a2405');txt('SPACE wait a step · R restart maze · N next maze · click a tile to step',48,914,19,'#8a4a12');
 txt('TIME '+fmt(timeLeft)+' / PAR '+fmt(m.par),1180,878,28,timeLeft<15?'#c0392b':'#5a2405');
 txt(won?'MAZE CLEAR — press N':'Beat KORVAK to the dawn door!',1180,914,19,'#8a4a12');
}
function portrait(px,py,body,trim){
 ctx.fillStyle=body;ctx.strokeStyle='#2b1605';ctx.lineWidth=4;ctx.beginPath();ctx.arc(px,py-12,22,0,7);ctx.fill();ctx.stroke();
 rr(px-24,py+6,48,28,10,body,'#2b1605');ctx.fillStyle=trim;ctx.fillRect(px-24,py+14,48,8);
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px-8,py-15,5,0,7);ctx.arc(px+8,py-15,5,0,7);ctx.fill();
 ctx.fillStyle='#2b1605';ctx.beginPath();ctx.arc(px-8,py-15,2.6,0,7);ctx.arc(px+8,py-15,2.6,0,7);ctx.fill()}
function hero(x,y,body,trim,label){const px=OX+x*CW+CW/2,py=OY+y*CH+CH/2;
 // glow ring so the hero pops at thumbnail size
 ctx.strokeStyle=trim;ctx.lineWidth=5;ctx.beginPath();ctx.arc(px,py,27,0,7);ctx.stroke();
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(px,py+26,24,8,0,0,7);ctx.fill();
 portrait(px,py,body,trim)}
function namePill(x,y,label,color){const px=OX+x*CW+CW/2,py=OY+y*CH-16,w=label.length*13+22;
 rr(px-w/2,py-15,w,30,15,color,'#fff3cf');txt(label,px,py+1,19,'#fff','center')}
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
 const rr2=bfs(1,15,exit.x,exit.y);rival=rr2[Math.min(rr2.length-4,Math.floor(rr2.length*0.62))]||rival;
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
