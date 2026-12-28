import React, {useEffect, useRef, useState} from 'react';

// Original, locally drawn animation. All coordinates use a 360 × 640 stage.
const W=360,H=640, TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
function rnd(n){const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);}
function ellipse(c,x,y,rx,ry,fill,stroke){
 c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);
 if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.4;c.stroke();}
}
function poly(c,pts,fill,stroke){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
 if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}
}
function line(c,pts,color,width=2){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
 c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();
}
function round(c,x,y,w,h,r,color){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
}
function label(c,s,x,y,size,color='#fff',align='center'){
 c.font='bold '+size+'px system-ui, sans-serif';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y);
}
function city(c,t,phase){
 const sunset=phase===9, night=phase===5;
 const g=c.createLinearGradient(0,0,0,H);
 const colors=sunset?['#36265e','#f27a70','#ffd49a']:night?['#101d42','#526ba1','#e29b8b']:['#163762','#68a8d0','#ffd5a5'];
 g.addColorStop(0,colors[0]);g.addColorStop(.58,colors[1]);g.addColorStop(1,colors[2]);
 c.fillStyle=g;c.fillRect(0,0,W,H);
 ellipse(c,278,125,38,38,sunset?'#ffcf8a':'#f9dbad');
 for(let i=0;i<6;i++){
  let x=((i*94+t*5)%540)-80,y=45+rnd(i+3)*130;
  ellipse(c,x,y,30,6,'#ffffff28');ellipse(c,x+15,y-4,18,7,'#ffffff28');
 }
 for(let layer=0;layer<3;layer++){
  const bw=[32,48,66][layer],base=[410,460,520][layer];
  const offset=(t*[5,10,18][layer])%bw;
  for(let j=-2;j<15;j++){
   let x=j*bw-offset,seed=j+layer*41+80;
   let h=55+rnd(seed)*[100,155,160][layer],y=base-h;
   let col=['#7186a5','#405b7c','#263e60'][layer];
   c.fillStyle=col;c.fillRect(x,y,bw-3,h);
   poly(c,[[x+bw-3,y],[x+bw+4,y+6],[x+bw+4,base],[x+bw-3,base]],['#556b8b','#304968','#192c49'][layer]);
   if(layer>0){line(c,[[x+5,y],[x+5,y-9],[x+bw-9,y-9]],col,3);}
   for(let wx=x+6;wx<x+bw-8;wx+=10)for(let wy=y+10;wy<base-5;wy+=13){
    c.fillStyle=rnd(wx+wy+seed)>.68?'#ffd991aa':'#a8c9e54d';c.fillRect(wx,wy,4,6);
   }
  }
 }
 const ground=c.createLinearGradient(0,510,0,640);ground.addColorStop(0,'#43556b');ground.addColorStop(1,'#1b283b');
 c.fillStyle=ground;c.fillRect(0,520,W,120);
 for(let i=0;i<8;i++)line(c,[[i*60-40,520],[i*95-140,640]],'#71819666',1);
 line(c,[[0,521],[360,521]],'#a2a8af',3);
}
function roof(c,phase){
 if([1,2].includes(phase)){
  round(c,15,300,140,118,9,'#344b62');round(c,20,306,130,104,6,'#f5aa65');
  round(c,27,315,116,32,5,'#8c3435');label(c,'BURGER',85,337,17,'#ffe7ab');
  for(let i=0;i<8;i++)round(c,17+i*17,350,16,17,3,i%2?'#fbe5ac':'#d75645');
 }
 if(phase===4){round(c,249,410,78,81,12,'#586c81');ellipse(c,288,413,39,12,'#8196a8');line(c,[[260,487],[260,520]],'#23394c',5);line(c,[[316,487],[316,520]],'#23394c',5);}
 if(phase===7){ellipse(c,235,492,94,29,'#e99b3c');ellipse(c,235,485,80,20,'#4bc8df');ellipse(c,235,481,63,10,'#8de3ed');}
}
function burger(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);
 round(c,-22,3,44,9,5,'#da8b3d');round(c,-22,-2,44,7,3,'#75402b');
 poly(c,[[-22,-4],[-10,1],[-2,-3],[7,2],[22,-4]],'#f8d44e');
 round(c,-22,-8,44,5,2,'#58a653');
 c.beginPath();c.ellipse(0,-8,22,13,0,Math.PI,TAU);c.fillStyle='#f3a646';c.fill();
 for(let i=0;i<8;i++)ellipse(c,-15+rnd(i+20)*30,-17+rnd(i+31)*7,1.7,.8,'#ffe4a0');
 c.restore();
}
function pizza(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);
 ellipse(c,0,0,38,13,'#b96b33');ellipse(c,0,-3,35,11,'#f5c651');
 for(let i=0;i<9;i++){let a=i*TAU/9;ellipse(c,Math.cos(a)*25,Math.sin(a)*7-3,4,2.3,'#c74a3b');}
 line(c,[[-32,-3],[31,-3]],'#d79936',1);c.restore();
}
function fries(c,x,y){
 c.save();c.translate(x,y);
 for(let i=0;i<7;i++){c.save();c.translate(-13+i*4,-3);c.rotate((i-3)*.07);round(c,-2,-28-rnd(i)*5,5,31,2,'#ffcf59');c.restore();}
 poly(c,[[-19,-4],[19,-4],[14,25],[-14,25]],'#d64d40');label(c,'F',0,15,14,'#ffd36b');c.restore();
}
function shake(c,x,y){
 poly(c,[[x-12,y-17],[x+12,y-17],[x+8,y+23],[x-8,y+23]],'#f4b8a3');
 ellipse(c,x,y-17,13,4,'#ffe4ca');line(c,[[x+3,y-18],[x+6,y-36],[x+14,y-40]],'#d35364',3);
}
function limb(c,a,b,r,color,accent){
 line(c,[a,b],'#102943',r*2+2);line(c,[a,b],color,r*2);
 if(accent){const dx=b[0]-a[0],dy=b[1]-a[1];line(c,[[a[0]+dx*.18,a[1]+dy*.18],[a[0]+dx*.8,a[1]+dy*.8]],accent,1);}
}
function hand(c,x,y,angle){
 c.save();c.translate(x,y);c.rotate(angle);ellipse(c,0,0,7,8,'#d9403d','#8c2830');
 line(c,[[0,-3],[3,-10]],'#e75046',3);line(c,[[-4,-2],[-7,-7]],'#e75046',3);c.restore();
}
function hero(c,x,y,scale,rot,t,big,pose,spider=true){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);
 const red=spider?'#d9413d':'#e29a43',blue=spider?'#235ca1':'#426894',dark='#142e52',light='#5294d0';
 const wave=Math.sin(t*7),sw=Math.cos(t*5);
 let arms,legs;
 if(pose==='eat'){arms=[[[ -23,-26],[-39,-1],[-9,-20+wave*4]],[[23,-26],[43,0],[17,-17+sw*4]]];legs=[[[ -13,34],[-27,53],[-21,75]],[[13,34],[31,52],[25,75]]];}
 else if(pose==='swing'){arms=[[[ -22,-26],[-28,-54],[-17,-87]],[[22,-26],[44,-13],[57,9]]];legs=[[[ -12,34],[-30,55],[-46,65]],[[12,34],[30,49],[21,72]]];}
 else if(pose==='jump'){arms=[[[ -22,-26],[-42,-43],[-53,-57]],[[22,-26],[39,-43],[48,-62]]];legs=[[[ -12,34],[-29,51],[-46,48]],[[12,34],[24,56],[38,64]]];}
 else {arms=[[[ -22,-26],[-33+wave*5,0],[-36,24+wave*4]],[[22,-26],[34-sw*5,0],[35,23-sw*4]]];legs=[[[ -12,34],[-17-wave*8,54],[-23,76+wave*3]],[[12,34],[18+wave*8,55],[24,76-wave*3]]];}
 legs.forEach(([a,b,d])=>{limb(c,a,b,9,blue,light);limb(c,b,d,7,red,'#ef6b56');ellipse(c,d[0]+3,d[1]+2,11,5,red,dark);});
 arms.forEach(([a,b,d])=>{limb(c,a,b,8,red,'#f36b56');limb(c,b,d,6,red,'#f36b56');hand(c,d[0],d[1],.15);});
 const belly=big*17;
 c.beginPath();c.moveTo(-23,-29);c.quadraticCurveTo(0,-39,23,-29);
 c.bezierCurveTo(24+belly,-8,22+belly,24,17,37);c.quadraticCurveTo(0,44,-17,37);
 c.bezierCurveTo(-23-belly,24,-24-belly,-8,-23,-29);c.closePath();
 const g=c.createLinearGradient(-30,-20,35,35);g.addColorStop(0,'#ef6050');g.addColorStop(.5,red);g.addColorStop(1,'#9b2835');c.fillStyle=g;c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke();
 c.save();c.clip();
 poly(c,[[-29,-9],[-13,2],[-14,40],[-30,41],[-43,10]],blue);
 poly(c,[[29,-9],[13,2],[14,40],[30,41],[43,10]],blue);
 if(spider)for(let y=-28;y<42;y+=10){c.beginPath();c.moveTo(-40,y);c.quadraticCurveTo(0,y+9,40,y);c.strokeStyle='#742a35aa';c.lineWidth=.8;c.stroke();}
 if(spider)for(let x=-32;x<=32;x+=10)line(c,[[x*.65,-37],[x,40]],'#742a3599',.8);
 c.restore();
 if(spider){ellipse(c,0,-8,3,7,'#17243a');
 for(let side of [-1,1])for(let k=0;k<3;k++)line(c,[[side*2,-11+k*3],[side*(8+k),-16+k*7]],'#17243a',1.5);
 }else{line(c,[[0,-27],[0,35]],'#79522f',1.5);for(let y=-16;y<33;y+=10)ellipse(c,3,y,1.5,1.5,'#ffe2a3');}
 c.save();c.translate(0,-49);c.rotate(wave*.035);
 if(!spider){ellipse(c,0,0,19,23,'#d79a6d',dark);ellipse(c,0,-14,19,11,'#392c39');ellipse(c,-7,-1,2.5,3,'#302736');ellipse(c,7,-1,2.5,3,'#302736');line(c,[[-5,10],[0,12],[5,10]],'#7d463b',1.5);c.restore();c.restore();return;}
 ellipse(c,0,0,19,23,'#dc4540',dark);
 c.save();c.beginPath();c.ellipse(0,0,19,23,0,0,TAU);c.clip();
 for(let x=-24;x<=24;x+=8)line(c,[[x*.5,-24],[x,25]],'#842c35',.8);
 for(let y=-19;y<=22;y+=8){c.beginPath();c.moveTo(-22,y);c.quadraticCurveTo(0,y+7,22,y);c.strokeStyle='#842c35';c.lineWidth=.8;c.stroke();}
 c.restore();
 poly(c,[[-16,-7],[-4,-2],[-6,8],[-13,5]],'#f5f1de','#17304a');
 poly(c,[[16,-7],[4,-2],[6,8],[13,5]],'#f5f1de','#17304a');
 c.restore();c.restore();
}
function web(c,x,y,ax,ay){
 line(c,[[ax,ay],[x,y]],'#e2f6ff',2.2);
 for(let k=0;k<5;k++){let a=k*TAU/5;line(c,[[ax,ay],[ax+Math.cos(a)*14,ay+Math.sin(a)*14]],'#d1ebfa',1);}
}
function caption(c,heading,narration,index,progress){
 const g=c.createLinearGradient(0,455,0,640);g.addColorStop(0,'#0a183000');g.addColorStop(.34,'#0a1830cf');g.addColorStop(1,'#0a1830f5');
 c.fillStyle=g;c.fillRect(0,455,W,185);
 label(c,'CINEMATIC STUDIO  /  '+String(index+1).padStart(2,'0'),18,508,10,'#83d7ed','left');
 function wrap(s,y,size,maxLines,color){
  c.font='bold '+size+'px system-ui, sans-serif';c.textAlign='left';c.fillStyle=color;
  let rows=[],row='';for(const word of String(s).split(/\s+/)){let n=row?row+' '+word:word;if(c.measureText(n).width>324&&row){rows.push(row);row=word;}else row=n;}
  if(row)rows.push(row);rows.slice(0,maxLines).forEach((r,i)=>c.fillText(r,18,y+i*(size+3)));return rows.length;
 }
 wrap(heading,532,19,2,'#ffffff');wrap(narration,577,12,3,'#d7e7f4');
 c.fillStyle='#34465d';c.fillRect(18,628,324,3);c.fillStyle='#7ce0ee';c.fillRect(18,628,324*progress,3);
}
function sceneKind(s,i){
 const h=(s.heading+' '+s.narration).toLowerCase();
 if(/pool|splash/.test(h))return 7;
 if(/training|practice|jog/.test(h))return 8;
 if(/pizza/.test(h))return 6;
 if(/feast|milkshake|cheeseburger/.test(h))return 2;
 if(/bigger|rounder|stretches|belly grows/.test(h))return 3;
 if(/temptation|restaurant|fresh fries/.test(h))return 1;
 if(/comeback|sunset|proudly/.test(h))return 9;
 if(/web trouble|swings low|second web/.test(h))return 5;
 if(/difficult swing|falls short|water tank/.test(h))return 4;
 if(/swing|web|jump/.test(h))return 0;
 return -1;
}
export function drawScene(c,scene,index,p,seconds,title=''){
 const spider=/spider[ -]?man/i.test(title+' '+scene.heading+' '+scene.narration); const kind=sceneKind(scene,index),t=p*seconds;
 c.save();c.scale(c.canvas.width/W,c.canvas.height/H);
 c.save();const zoom=1.025+.035*Math.sin(p*Math.PI);c.translate(W/2,H/2);c.scale(zoom,zoom);c.translate(-W/2,-H/2);
 city(c,t+index*2,kind);roof(c,kind);
 let x=180,y=330,rot=0,scale=1.25,big=kind>=3?Math.min(1,.35+(kind-3)*.15):0,pose='stand';
 if(kind===0||kind===4||kind===5||kind===9){
  const speed=kind===4?.62:1;
  x=30+300*p*speed;y=170+Math.sin(p*Math.PI)*(kind===5?258:kind===4?150:195);
  rot=-.45+Math.sin(p*Math.PI)*.9;pose='swing';scale=1.1;
  if(spider)web(c,x-17*scale,y-87*scale,clamp(x+100,20,350),5);
  if(kind===5&&spider)web(c,x+48,y-5,350,150);
  if(kind===4&&p>.8){x=220;y=390;pose='stand';rot=.15;}
  if(kind===9&&p>.8){y=420;pose='stand';rot=0;}
 }else if(kind===1){
  x=225;y=365+Math.sin(t*3)*3;pose='stand';burger(c,80,385,.8);
 }else if(kind===2||kind===6){
  x=180;y=360+Math.sin(t*6)*3;pose='eat';scale=1.35;
  round(c,52,410,255,17,7,'#8d573e');round(c,66,425,13,88,4,'#5a3c36');round(c,278,425,13,88,4,'#5a3c36');
  if(kind===6)pizza(c,178,404,1.45);else{burger(c,114,405,1);fries(c,245,401);shake(c,276,393);}
 }else if(kind===3){
  x=145;y=365;scale=1.35;big=.7+p*.3;
  round(c,250,235,78,225,12,'#718ba1');round(c,256,241,66,213,9,'#abc9d3');
 }else if(kind===7){
  x=35+200*p;y=245+235*p*p;pose='jump';rot=p*.8;scale=1.05;big=1;
 }else if(kind===8){
  x=80+200*p;y=414-Math.abs(Math.sin(t*5))*38;pose='jump';scale=1.15;big=.75;
 }else{y=360+Math.sin(t*3)*8;pose='stand';}
 if(!['swing','jump'].includes(pose))ellipse(c,x,Math.min(518,y+scale*80),33*scale,7,'#13263b77');
 hero(c,x,y,scale,rot,t,big,pose,spider);
 if(kind===2||kind===6){
  const lift=Math.sin(t*7)*3;
  if(kind===2)burger(c,x-10*scale,y+(-23+lift)*scale,.45);
  else poly(c,[[x-17,y-31+lift],[x+2,y-28+lift],[x-9,y-13+lift]],'#f4c04a','#ad5832');
 }
 if(kind===3){
  c.save();c.beginPath();c.rect(258,244,62,206);c.clip();
  c.translate(288,352);c.scale(-1,1);hero(c,0,0,.9,0,t,big,'stand',spider);c.restore();
 }
 if(kind===7&&p>.7){for(let i=0;i<15;i++){let q=(p-.7)/.3;ellipse(c,235+Math.cos(i*2.4)*q*65,481-Math.sin(q*Math.PI)*rnd(i+8)*55,3,6,'#a0efff');}}
 if(kind===3){label(c,'REFLECTION',288,262,8,'#344c65');}
 c.restore();
 const fade=Math.max(0,1-t/.22)*.65+Math.max(0,1-(seconds-t)/.22)*.65;
 if(fade>0){c.fillStyle='rgba(8,17,32,'+fade+')';c.fillRect(0,0,W,H);}
 caption(c,scene.heading,scene.narration,index,p);c.restore();
}
export default function SceneAnimator({scenes,title}){
 const canvas=useRef(null),raf=useRef(0),rec=useRef(null),start=useRef(0),offset=useRef(0),currentTime=useRef(0),active=useRef(false);
 const [playing,setPlaying]=useState(false),[exporting,setExporting]=useState(false),[time,setTime]=useState(0),[url,setUrl]=useState(''),[ext,setExt]=useState('webm'),[err,setErr]=useState('');
 const total=scenes.reduce((a,s)=>a+Number(s.seconds),0);
 const latest=useRef({scenes,total,title});latest.current={scenes,total,title};
 function paint(sec,target=canvas.current,data=latest.current){
  if(!target)return;const {scenes:ss,total:tt}=data;
  if(!ss.length)return;
  let n=0,base=0;while(n<ss.length-1&&sec>=base+Number(ss[n].seconds)){base+=Number(ss[n].seconds);n++;}
  const dur=Number(ss[n].seconds)||5;
  drawScene(target.getContext('2d'),ss[n],n,clamp((sec-base)/dur,0,1),dur,data.title);
 }
 useEffect(()=>{if(!active.current)paint(Math.min(offset.current,Math.max(0,total-.001)));},[scenes,total,title]);
 useEffect(()=>()=>{cancelAnimationFrame(raf.current);if(rec.current?.state==='recording')rec.current.stop();},[]);
 useEffect(()=>()=>{if(url)URL.revokeObjectURL(url);},[url]);
 function pause(){offset.current=currentTime.current;active.current=false;cancelAnimationFrame(raf.current);setPlaying(false);}
 function tick(now){
  if(!active.current)return;
  const limit=rec.current?.state==='recording'?rec.current.snapshot.total:latest.current.total;
  const sec=Math.min((now-start.current)/1000+offset.current,limit);
  currentTime.current=sec;paint(sec);if(rec.current?.state==='recording')paint(sec,rec.current.canvasTarget,rec.current.snapshot);
  setTime(sec);
  if(sec>=limit){offset.current=0;pause();if(rec.current?.state==='recording')rec.current.stop();return;}
  raf.current=requestAnimationFrame(tick);
 }
 function play(){if(active.current){if(exporting)return;pause();return;}
  if(offset.current>=total){offset.current=0;currentTime.current=0;setTime(0);}
  start.current=performance.now();active.current=true;setPlaying(true);raf.current=requestAnimationFrame(tick);
 }
 function seek(v){if(exporting)return;const t=Number(v);offset.current=t;currentTime.current=t;setTime(t);paint(t);if(active.current)start.current=performance.now();}
 function exportVideo(){
  setErr('');setUrl('');
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){setErr('Video export is unavailable in this browser. Try a current desktop Chrome or Edge.');return;}
  pause();offset.current=0;currentTime.current=0;setTime(0);
  const target=document.createElement('canvas');target.width=720;target.height=1280;paint(0,target);
  const types=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  const mime=types.find(x=>MediaRecorder.isTypeSupported(x));
  if(!mime){setErr('This browser does not support video recording.');return;}
  try{
   const stream=target.captureStream(30),r=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4500000});
   const chunks=[];r.canvasTarget=target;r.snapshot={scenes:scenes.map(s=>({...s})),total,title};rec.current=r;
   r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   r.onstop=()=>{stream.getTracks().forEach(t=>t.stop());const blob=new Blob(chunks,{type:r.mimeType});setUrl(URL.createObjectURL(blob));setExt(r.mimeType.includes('mp4')?'mp4':'webm');setExporting(false);rec.current=null;};
   r.onerror=()=>{setErr('Recording failed. Please try again.');pause();setExporting(false);};
   r.start(1000);setExporting(true);start.current=performance.now();active.current=true;setPlaying(true);raf.current=requestAnimationFrame(tick);
  }catch(e){setErr('Could not start recording: '+e.message);setExporting(false);}
 }
 return <div style={{marginTop:22,padding:18,border:'1px solid #31435b',borderRadius:18,background:'#101c30',color:'#e5f0ff'}}>
  <div className="eyebrow">ANIMATED SCENE STUDIO</div><h3 style={{margin:'8px 0'}}>Illustrated animation preview</h3>
  <p style={{fontSize:13,color:'#b5c7dc'}}>Drawn characters, moving city scenery and animated action. Scene headings select the action automatically. This mode uses illustrated city scenes.</p>
  <canvas ref={canvas} width={540} height={960} style={{display:'block',width:'min(100%, 280px)',height:'auto',margin:'12px auto',borderRadius:14}}/>
  <div style={{display:'flex',alignItems:'center',gap:10}}>
   <button className="add-btn" onClick={play} disabled={exporting}>{playing?'Pause':'Play preview'}</button>
   <input type="range" min="0" max={total} step=".1" value={time} onChange={e=>seek(e.target.value)} disabled={exporting} style={{flex:1}}/>
   <span>{Math.floor(time)} / {total}s</span>
  </div>
  <button className="render-btn" style={{marginTop:12}} onClick={exportVideo} disabled={exporting||!scenes.length}>{exporting?'Recording '+Math.floor(time)+'s…':'Export animated video'}</button>
  {exporting&&<p>Keep this tab open and visible until recording finishes.</p>}
  {url&&<p><a className="download" href={url} download={(title||'Cinematic Short')+'.'+ext}>Download animated {ext.toUpperCase()}</a></p>}
  {err&&<p role="alert">{err}</p>}
  <p style={{fontSize:12,color:'#a4b6cc'}}>Vertical 720 × 1280 · 30 fps. Export uses MP4 when supported, otherwise WebM. No voice track is generated.</p>
 </div>;
}