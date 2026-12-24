"use strict";
const $=id=>document.getElementById(id);
const START={lat:47.203091,lon:26.359060};
const renderer=(()=>{try{return new THREE.WebGLRenderer({antialias:true})}catch(e){document.getElementById('gata').hidden=true;document.getElementById('gata').style.display='none';document.getElementById('err').textContent='Browserul nu poate afișa grafică 3D. Se activează accelerarea grafică din setările browserului sau se încearcă alt browser.';throw e}})();
document.body.prepend(renderer.domElement);
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.debug.checkShaderErrors=/fara-pregatire/.test(location.hash);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const GPUS=(()=>{let g='';try{const c=renderer.getContext(),e=c.getExtension('WEBGL_debug_renderer_info');g=String(c.getParameter(e?e.UNMASKED_RENDERER_WEBGL:c.RENDERER)||'')}catch(_){}return/GeForce (GT|GTS|\d{3}M|9\d{2}M|8\d{2}M|MX1)|GeForce GTX? ?[4-7]\d{2}|Quadro (K|NVS|FX)|Intel.*(HD|UHD) Graphics|Radeon (HD|R[2-7]|Graphics)|Iris|Mali|Adreno \(?TM\)? ?[3-5]/i.test(g)&&!/RTX|GTX (9[6-8]0|1\d{3})/i.test(g)?1:0})();
/* ---------- grafică: trei variante gata făcute, plus reglaje separate ---------- */
const GFX={eco:{gauto:true,gres:matchMedia('(pointer:coarse)').matches?1.75:1,gsh:0,gdist:0,gveg:0,gcar:0,gfac:0},echil:{gauto:true,gres:1.25,gsh:1,gdist:1,gveg:1,gcar:1,gfac:1},calit:{gauto:false,gres:1.75,gsh:2,gdist:2,gveg:2,gcar:2,gfac:1}};
let resNow=1;
function setRes(r){if(r&&typeof JN!=='undefined'&&JN.on&&Math.abs(r-resNow)>.01)jr('Rezoluția se schimbă la '+Math.round(r*100)+'%');resNow=r||Math.min(devicePixelRatio||1,opts.gres);renderer.setPixelRatio(resNow);renderer.setSize(innerWidth,innerHeight)}
function preset(k){opts.gp=k;Object.assign(opts,GFX[k])}
/* aplică setările pe orașul deja construit, fără să îl refacă */
function applyGfx(){
 if(!scene)return;const S=opts.gsh,R=S>1?75:58,q=S>1?3072:1536,sh=sun.shadow;sun.castShadow=S>0;
 if(sh.mapSize.x!==q||sh.camera.right!==R){sh.mapSize.set(q,q);Object.assign(sh.camera,{left:-R,right:R,top:R,bottom:-R,near:10,far:480});sh.camera.updateProjectionMatrix();if(sh.map){sh.map.dispose();sh.map=null}}
 fogRange();
 scene.traverse(o=>{const M=o.userData.mats;if(M)o.material=M[opts.gfac]});
}
/* cadre pe secundă; dacă e nevoie, rezoluția scade singură și revine când este loc */
const stat={t:0,n:0,bad:0,cap:9,wait:0};
const UMB={n:0,k:1};
function treapta(){if(opts.gpAles)return false;const L=[['umbrele se refac mai rar',()=>UMB.k<3&&(UMB.k=3)],['mai puțini copaci în depărtare',()=>opts.gveg>0&&(opts.gveg--,1)],['se vede mai puțin departe',()=>opts.gdist>0&&(opts.gdist--,fogRange(),1)],['trafic mai rar',()=>!opts.rules&&!opts.densAles&&opts.dens>1&&(--opts.dens,$('dens').value=opts.dens,1)],['mai puțini oameni',()=>!opts.rules&&!opts.densAles&&opts.pdens>1&&(--opts.pdens,$('pdens').value=opts.pdens,1)]];for(const[n,f]of L)if(f()){jr('Merge greu: '+n);try{localStorage.setItem('tgneamt',JSON.stringify(opts))}catch(_){}return true}return false}
function frameStat(ms){if(!(ms>0)||ms>400)return;stat.t+=ms;stat.n++;if(stat.t<1000)return;const f=stat.n*1000/stat.t;stat.t=stat.n=0;stat.f=f;
 if(opts.fps)$('fps').textContent=Math.round(f)+' cadre/s · '+Math.round(innerWidth*resNow)+'×'+Math.round(innerHeight*resNow);
 if(!opts.gauto)return;stat.wait--;const top=Math.min(devicePixelRatio||1,opts.gres);
 if(FR.lock&&!opts.fcap&&(FR.t+=1)>FR.w){FR.lock=false;FR.t=0;FR.pr=12;stat.bad=stat.good=0;jr('Se încearcă din nou 60 de cadre')}if(FR.pr>0&&!FR.lock&&--FR.pr===0)FR.w=40;
 const l3=cap30();if(f<(l3?26:50)){stat.bad++;stat.good=0}else{stat.bad=0;stat.good=(stat.good||0)+(f>(l3?28.5:57)?1:0)}if(!l3&&!opts.fcap&&stat.bad>=(FR.pr>0?5:8)&&f<48&&resNow<=.705){if(UMB.k<3&&!opts.gpAles){UMB.k=3;stat.bad=0;jr('Umbrele se refac mai rar');return}FR.w=FR.pr>0?Math.min(600,FR.w*2.2):40;FR.t=0;FR.pr=0;FR.lock=true;stat.bad=0;jr('Sub 48 de cadre: jocul trece pe 30 constant');return}
 if(stat.bad>=3&&resNow>.7&&(l3||stat.bad===3)){if(stat.up){stat.cap=resNow-.01;stat.rar=(stat.rar||0)+1}stat.up=false;setRes(Math.max(.7,resNow*(f<32?.8:.9)));stat.bad=0}
 else if(stat.bad>=4&&l3&&f<26&&resNow<=.705){stat.bad=0;treapta()}
 else if(stat.good>=12*Math.min(12,1+3*(stat.rar||0))&&resNow<top-.02&&resNow*1.1<stat.cap){setRes(Math.min(top,resNow*1.1));stat.good=0;stat.up=true}else if(stat.good>4)stat.up=false}
const camera=new THREE.PerspectiveCamera(62,1,.2,6500);
function resize(){if(window._jn&&opts.gauto)setRes(resNow);else setRes();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',()=>resize());document.addEventListener('visibilitychange',()=>{stat.t=stat.n=stat.bad=0});
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');

const DRIVE={motorway:12,trunk:11,primary:10,secondary:9,tertiary:8,unclassified:6,residential:6,living_street:5,service:4,track:3.5,road:6,
 primary_link:6,secondary_link:6,tertiary_link:5};
const opts={street:true,labels:true,mini:true,dash:false,car:'logan',jante:null,paint:null,photos:true,blocks:false,dens:2,pdens:2,rules:false,color:0,vol:7,plate:'NT 00 TGN',home:null,cam:2,v:0,fps:false,stil:'real',pol:false,noi:false,sal:true,expl:true,rec:{},ora:'zi',vreme:0,gp:null,gauto:true,gres:1.25,gsh:1,gdist:1,gveg:1,gcar:1,gfac:1,fcap:0};try{Object.assign(opts,JSON.parse(localStorage.getItem('tgneamt')||'{}'))}catch(_){}
function applyOpts(){$('street').hidden=true;$('mini').hidden=!opts.mini;$('dash').hidden=!opts.dash;$('hud').hidden=opts.dash;document.body.classList.toggle('bd',!!opts.dash);$('exam').hidden=!opts.rules;if(labels)labels.visible=opts.labels;try{localStorage.setItem('tgneamt',JSON.stringify(opts))}catch(_){}}
function toggleNames(){opts.labels=!opts.labels;document.querySelectorAll('[data-o]').forEach(b=>b.checked=opts[b.dataset.o]);applyOpts()}
if(opts.v<10){opts.v=10;opts.rules=false;opts.dash=false}if(!opts.bord)opts.bord=opts.dash?'ace':matchMedia('(pointer:coarse)').matches?'sim':'dig';opts.dash=opts.bord!=='sim';opts.car={berlina:'logan',compacta:'sandero',suv:'duster',microbuz:'hiace'}[opts.car]||opts.car;if(!GFX[opts.gp]&&opts.gp!=='own')preset(matchMedia('(pointer:coarse)').matches?'eco':'echil');resize();
let scene,roads=[],grid=new Map(),mapImg,mapMin,car,carMesh,running=false,buildings=[],bgrid=new Map(),rgrid=new Map(),waters=[],hard=[],poles=[],pgrid=new Map(),camMode=opts.cam;

/* ---------- citire OSM ---------- */
function parseOSM(text){
 const X=[].concat(text).map(t=>new DOMParser().parseFromString(t,'application/xml'));
 if(X.some(d=>!d.querySelector('osm')))throw new Error('Fișierul nu pare o hartă OpenStreetMap.');
 // mai multe bucăți de hartă se lipesc după numerele punctelor și ale drumurilor
 const x={getElementsByTagName:n=>{if(X.length<2)return X[0].getElementsByTagName(n);const M=new Map();for(const d of X)for(const e of d.getElementsByTagName(n)){const k=e.getAttribute('id'),o=M.get(k);if(!o||e.childElementCount>o.childElementCount)M.set(k,e)}return M.values()}};
 const tagsOf=el=>{const t={};for(const c of el.getElementsByTagName('tag'))t[c.getAttribute('k')]=c.getAttribute('v');return t};
 const nodes=new Map(),pts=[],cross=[],signs=[];
 for(const n of x.getElementsByTagName('node')){
  const p={lat:+n.getAttribute('lat'),lon:+n.getAttribute('lon')};nodes.set(n.getAttribute('id'),p);
  if(n.firstElementChild){const t=tagsOf(n);if(t.highway==='crossing')cross.push(p);if(/^(stop|give_way|crossing|traffic_signals)$/.test(t.highway||''))signs.push({p,k:t.highway,dir:t.direction});if(t.natural==='tree'||/^(station|halt)$/.test(t.railway||'')||(t.name&&(t.amenity||t.shop||t.tourism||t.office||t.leisure||t.healthcare||t.craft||t.historic)))pts.push({p,t})}
 }
 const ways=[],byId=new Map();
 for(const w of x.getElementsByTagName('way')){
  const g=[];for(const nd of w.getElementsByTagName('nd')){const p=nodes.get(nd.getAttribute('ref'));if(p)g.push(p)}
  byId.set(w.getAttribute('id'),g);
  if(g.length>1)ways.push({g,t:tagsOf(w),id:w.getAttribute('id')});
 }
 for(const rl of x.getElementsByTagName('relation')){
  const t=tagsOf(rl);if(!(/^(water|wood)$/.test(t.natural||'')||t.landuse==='forest'||t.leisure==='park'||t.waterway==='riverbank'||t.building))continue;
  const parts=[];for(const m of rl.getElementsByTagName('member'))if(m.getAttribute('type')==='way'&&m.getAttribute('role')!=='inner'){const g=byId.get(m.getAttribute('ref'));if(g&&g.length>1)parts.push(g.slice())}
  while(parts.length){
   let g=parts.pop(),ok=true;
   while(ok&&g[0]!==g[g.length-1]){ok=false;
    for(let i=0;i<parts.length;i++){const q=parts[i],e=g[g.length-1];
     if(q[0]===e||q[q.length-1]===e){if(q[0]!==e)q.reverse();g=g.concat(q.slice(1));parts.splice(i,1);ok=true;break}}}
   if(g.length>3){if(g[0]!==g[g.length-1])g.push(g[0]);ways.push({g,t})}
  }
 }
 if(!ways.some(w=>w.t.highway in DRIVE))throw new Error('În fișier nu există străzi.');
 let lat=START.lat,lon=START.lon;
 const bb=X.map(d=>d.querySelector('bounds')).filter(Boolean).map(b=>['minlat','maxlat','minlon','maxlon'].map(k=>+b.getAttribute(k)));let B4=null;
 if(bb.length){B4=[Math.min(...bb.map(b=>b[0])),Math.max(...bb.map(b=>b[1])),Math.min(...bb.map(b=>b[2])),Math.max(...bb.map(b=>b[3]))];const[a,c,d,e]=B4;
  if(lat<a||lat>c||lon<d||lon>e){lat=(a+c)/2;lon=(d+e)/2}}
 const k=111320*Math.cos(lat*Math.PI/180);
 const pr=p=>({x:(p.lon-lon)*k,z:-(p.lat-lat)*110540});
 let bnd;if(B4){const p=pr({lat:B4[1],lon:B4[2]}),q=pr({lat:B4[0],lon:B4[3]});bnd={x0:p.x,x1:q.x,z0:p.z,z1:q.z}}else{const P=ways.filter(w=>w.t.highway in DRIVE).flatMap(w=>w.g.map(pr));bnd={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9};for(const p of P){bnd.x0=Math.min(bnd.x0,p.x);bnd.x1=Math.max(bnd.x1,p.x);bnd.z0=Math.min(bnd.z0,p.z);bnd.z1=Math.max(bnd.z1,p.z)}}
 return{geo:{lat,lon,k},bnd,signs:signs.filter(o=>o.k!=='traffic_signals').map(o=>({...pr(o.p),k:o.k,dir:o.dir})),sigs:signs.filter(o=>o.k==='traffic_signals').map(o=>pr(o.p)),ways:ways.map(w=>({g:w.g.map(pr),t:w.t,id:w.id})),pts:pts.map(o=>({...pr(o.p),t:o.t})),cross:cross.map(pr)};
}

/* ---------- oraș de probă ---------- */
function demoTown(){
 const ways=[],pts=[],cross=[{x:0,z:22},{x:0,z:92},{x:22,z:70},{x:70,z:22},{x:0,z:-48},{x:-48,z:0},{x:92,z:70},{x:0,z:162}];
 for(let i=-4;i<=4;i++){
  const N=[-300,-280,-210,-140,-70,0,70,140,210,280,300];
  ways.push({g:N.map(z=>({x:i*70,z})),t:{highway:i===0?'primary':'residential',name:i===0?'Bulevardul de probă':'Strada '+(i+5)}});
  ways.push({g:N.map(x=>({x,z:i*70})),t:{highway:'residential',name:'Aleea '+(i+5)}});
 }
 for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
  const cx=i*70+35,cz=j*70+35;
  if((i+j*3)%7===0){ways.push({g:rect(cx,cz,48,48),t:{leisure:'park'}});continue}
  for(const [dx,dz] of [[-15,-15],[15,-15],[-15,15],[15,15]])
   ways.push({g:rect(cx+dx,cz+dz,i*i<2?20:10+rnd(cx+dx,cz+dz)*6,i*i<2?17:8+rnd(cz,dx)*5),t:{building:i===1&&dz<0?'retail':'yes'}});
 }
 ways.push({g:[{x:40,z:8},{x:40,z:62}],t:{highway:'service'}},{g:rect(35,35,56,40),t:{amenity:'parking'}},{g:[{x:-280,z:300},{x:-280,z:340},{x:-240,z:380},{x:-240,z:440}],t:{highway:'track'}},{g:[{x:75,z:60},{x:75,z:10}],t:{barrier:'fence'}});
 ways.push({g:[{x:-420,z:345},{x:-100,z:360},{x:150,z:350},{x:420,z:365}],t:{waterway:'river',width:'34'}},{g:[{x:0,z:300},{x:0,z:460}],t:{highway:'primary',name:'Podul de probă',bridge:'yes'}});
 return{ways,pts,cross,sigs:[{x:70,z:70}],signs:[{x:0,z:22,k:'crossing'},{x:-6,z:0,k:'stop'},{x:64,z:0,k:'give_way'}]};
}
function rect(x,z,w,d){const a=[{x:x-w/2,z:z-d/2},{x:x+w/2,z:z-d/2},{x:x+w/2,z:z+d/2},{x:x-w/2,z:z+d/2}];a.push(a[0]);return a}
function rnd(x,z){const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)}

/* ---------- texturi ---------- */
function tex(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.encoding=THREE.sRGBEncoding;return t;
}
function noise(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=(i%2?'rgba(255,255,255,':'rgba(0,0,0,')+a+')';g.fillRect(rnd(i,1)*w,rnd(2,i)*h,2,2)}}
/* fereastră: ramă, geam care reflectă, uneori perdea; reține și unde e sticlă, ca să lucească doar ea */
let GL=[];
function glass(g,x,y,w,h){
 GL.push([x,y,w,h]);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x-5,y-5,w+10,h+11);g.fillStyle='#f2f0eb';g.fillRect(x-3,y-3,w+6,h+6);
 const gr=g.createLinearGradient(x,y,x+w*.4,y+h);gr.addColorStop(0,'#55697a');gr.addColorStop(.5,'#2b3946');gr.addColorStop(1,'#171f28');g.fillStyle=gr;g.fillRect(x,y,w,h);
 g.fillStyle='rgba(235,230,215,.30)';g.fillRect(x+1,y+1,w*.24,h-2);g.fillRect(x+w*.77,y+1,w*.22,h-2);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,y,w,3);
 g.fillStyle='#f2f0eb';g.fillRect(x+w/2-1.5,y,3,h);
}
function old(g){for(let i=0;i<9;i++){const x=rnd(i,61)*128,y=rnd(61,i)*90;g.fillStyle='rgba(45,38,30,'+(.015+rnd(i,62)*.03)+')';g.fillRect(x,y,1+rnd(i,63)*5,30+rnd(63,i)*60)}g.fillStyle='rgba(40,34,28,.30)';g.fillRect(0,0,128,1.4);g.fillRect(0,0,1.2,128);g.fillStyle='rgba(40,34,28,.12)';g.fillRect(0,1,128,7)}
function facade(draw,metal){
 GL=[];const t=tex(256,256,g=>{g.scale(2,2);g.fillStyle='#fff';g.fillRect(0,0,128,128);for(let i=0;i<8;i++){g.fillStyle='rgba(60,50,40,'+(.008+rnd(i,4)*.014)+')';g.fillRect(rnd(i,7)*128,rnd(7,i)*60,2+rnd(i,2)*9,40+rnd(3,i)*70)}noise(g,128,128,900,.045);draw(g)}),R=GL.slice();
 const h=document.createElement('canvas');h.width=h.height=256;const q=h.getContext('2d');q.scale(2,2);q.fillStyle='#999';q.fillRect(0,0,128,128);noise(q,128,128,1600,.10);for(const[x,y,w,k]of R){q.fillStyle='#ccc';q.fillRect(x-4,y-4,w+8,k+8);q.fillStyle='#444';q.fillRect(x,y,w,k);q.fillStyle='#bbb';q.fillRect(x+w/2-1.5,y,3,k)}
 const d=q.getImageData(0,0,256,256).data,H=(x,y)=>d[(((y+256)%256)*256+(x+256)%256)*4];
 const map=(f)=>{const u=tex(256,256,g=>{const im=g.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++)f(im.data,(y*256+x)*4,x,y);g.putImageData(im,0,0)});u.encoding=THREE.LinearEncoding;return u};
 t.nor=map((o,i,x,y)=>{o[i]=128+clamp((H(x-1,y)-H(x+1,y))*.55,-110,110);o[i+1]=128+clamp((H(x,y+1)-H(x,y-1))*.55,-110,110);o[i+2]=255;o[i+3]=255});
 const ga=new Uint8Array(65536);for(const[x,y,w,k]of R)for(let b=Math.floor(y*2);b<(y+k)*2;b++)for(let a=Math.floor(x*2);a<(x+w)*2;a++)if(Math.abs(a-(x+w/2)*2)>3)ga[(b&255)*256+(a&255)]=1;
 t.rou=map((o,i)=>{const v=ga[i/4];o[i]=255;o[i+1]=v?26:226;o[i+2]=v?90:0;o[i+3]=255});maskGlass(t,ga);return t;
}
/* texturile desenate pentru joc vin odată cu pagina, ca imagini */
const TX={};
async function loadTex(){if(TX.ok)return;const e=$('texturi'),o=e?JSON.parse(e.textContent):{};await Promise.all(Object.entries(o).map(async([k,u])=>{const i=new Image();i.src=u;await i.decode();TX[k]=i}));TX.ok=1}
function timg(k,lin){let i=TX[k];if(TELEFON&&i&&i.width>=1024){const c=document.createElement('canvas');c.width=i.width>>1;c.height=i.height>>1;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);i=c}const t=new THREE.Texture(i);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.encoding=lin?THREE.LinearEncoding:THREE.sRGBEncoding;t.needsUpdate=true;return t}
let T;
function textures(){
 return T||(T={
  block:facade(g=>{old(g);glass(g,30,30,68,62);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(0,122,128,6);g.fillStyle='#c9c9c9';g.fillRect(26,96,76,6)}),
  block2:facade(g=>{old(g);g.fillStyle='rgba(0,0,0,.10)';g.fillRect(0,0,64,128);glass(g,8,34,48,52);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(4,92,56,30);glass(g,78,34,36,56);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,125,128,3);g.fillRect(63,0,2,128)}),
  house:facade(g=>{glass(g,42,36,44,54);g.fillStyle='#7a5236';g.fillRect(28,34,9,60);g.fillRect(91,34,9,60)}),
  public:facade(g=>{glass(g,36,18,56,92);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,0,12,128)}),
  hall:facade(g=>{for(let x=0;x<128;x+=16){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x,0,3,128)}}),
  shop:facade(g=>{g.fillStyle='#3a3f46';g.fillRect(4,28,120,100);glass(g,12,42,62,80);glass(g,86,42,28,86);
   g.fillStyle='#fff';g.fillRect(0,4,128,22);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(14,11,100,8)}),
  block3:facade(g=>{old(g);glass(g,6,30,30,50);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(44,14,80,108);glass(g,47,18,36,56);glass(g,86,18,36,56);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(46,80,76,40);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(44,120,80,4)}),
  glaz:facade(g=>{glass(g,4,5,57,118);glass(g,67,5,57,118)}),
  arch:facade(g=>{g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.arc(64,34,21,Math.PI,0);g.lineTo(85,104);g.lineTo(43,104);g.fill();glass(g,52,34,24,64);g.fillStyle='#2b3946';g.beginPath();g.arc(64,34,12,Math.PI,0);g.fill();g.fillStyle='rgba(0,0,0,.10)';g.fillRect(0,6,128,5);g.fillRect(0,118,128,10)}),
  stoneW:tex(256,256,g=>{g.fillStyle='#8d8676';g.fillRect(0,0,256,256);for(let r=0;r<12;r++){let x=-rnd(r,3)*30;const y=r*21.4;let i=0;while(x<256){const w=20+rnd(r,i+1)*30,k=.72+rnd(i,r)*.4;for(const o of[0,256]){g.fillStyle=`rgb(${Math.round(214*k)},${Math.round(204*k)},${Math.round(184*k)})`;g.beginPath();g.ellipse(x+w/2+o,y+10,w/2-1.5,9,0,0,7);g.fill();g.fillRect(x+3+o,y+2.5,w-6,16)}x+=w;i++}}noise(g,256,256,5000,.09)}),
  door:facade(g=>{g.fillStyle='#6b4228';g.fillRect(16,38,36,90);g.fillStyle='#d8b25a';g.fillRect(43,82,4,8);glass(g,72,46,40,46)}),
  gravel2:tex(128,128,g=>{g.fillStyle='#c9c2b2';g.fillRect(0,0,128,128);noise(g,128,128,3000,.16)}),
  signs:tex(1024,256,g=>{g.scale(2,2);const P=(n,r,a,cx)=>{g.beginPath();for(let i=0;i<n;i++)g.lineTo(cx+Math.cos(a+i*2*Math.PI/n)*r,(n===3?78:64)+Math.sin(a+i*2*Math.PI/n)*r);g.closePath()};
    g.fillStyle='#fff';P(8,62,Math.PI/8,64);g.fill();g.fillStyle='#c01818';P(8,57,Math.PI/8,64);g.fill();g.fillStyle='#fff';g.font='bold 36px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('STOP',64,66);
    g.fillStyle='#c01818';g.beginPath();g.moveTo(132,10);g.lineTo(252,10);g.lineTo(192,116);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(153,22);g.lineTo(231,22);g.lineTo(192,92);g.fill();
    g.fillStyle='#d7ea1c';g.fillRect(256,0,128,128);g.fillStyle='#1450a8';g.fillRect(269,13,102,102);g.fillStyle='#fff';g.beginPath();g.moveTo(320,18);g.lineTo(367,108);g.lineTo(273,108);g.fill();
    g.fillStyle=g.strokeStyle='#0c0c0e';g.lineCap=g.lineJoin='round';g.beginPath();g.arc(322,45,5.6,0,7);g.fill();const Z=(w,...p)=>{g.lineWidth=w;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};Z(9,[321,56],[318,73]);Z(4.2,[322,55],[331,64],[336,71]);Z(4.2,[320,55],[310,63],[308,71]);Z(5.6,[319,74],[328,86],[334,99]);Z(5.6,[317,74],[311,87],[302,98]);for(const x of[283,299,315,331,347])g.fillRect(x,102,9,4);g.fillStyle='#fff';g.beginPath();g.arc(448,64,54,0,7);g.fill()}),
  tile:tex(64,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,64);for(let y=0;y<64;y+=16){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,y,64,3);
   for(let x=(y/16%2)*8;x<64;x+=16){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(x,y,2,16)}}}),
  gravel:tex(64,64,g=>{g.fillStyle='#eee';g.fillRect(0,0,64,64);noise(g,64,64,700,.16)}),
  asphalt:tex(512,512,g=>{g.fillStyle='#fff';g.fillRect(0,0,512,512);noise(g,512,512,30000,.10);for(let i=0;i<2600;i++){const k=rnd(i,41);g.fillStyle=k>.5?'rgba(255,255,255,.16)':'rgba(20,20,24,.16)';g.beginPath();g.arc(rnd(i,43)*512,rnd(43,i)*512,.8+k*1.5,0,7);g.fill()}}),
  paver:tex(256,256,g=>{for(let r=0;r<16;r++)for(let c=0;c<8;c++){const x=c*32+(r%2)*16,k=205+rnd(r,c)*50;g.fillStyle=`rgb(${k},${k},${k})`;g.fillRect(x,r*16,32,16);if(x+32>256)g.fillRect(x-256,r*16,32,16)}g.fillStyle='rgba(40,30,25,.42)';for(let r=0;r<16;r++){g.fillRect(0,r*16,256,1.6);for(let c=0;c<8;c++)g.fillRect(c*32+(r%2)*16,r*16,1.6,16)}noise(g,256,256,3500,.07)}),
  grass:tex(512,512,g=>{g.fillStyle='#7f9458';g.fillRect(0,0,512,512);for(let i=0;i<60;i++){const x=rnd(i,3)*512,y=rnd(3,i)*512,r=30+rnd(i,8)*70;for(const ox of[-512,0,512])for(const oy of[-512,0,512]){const q=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);q.addColorStop(0,i%2?'rgba(150,140,80,.16)':'rgba(50,85,35,.2)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x+ox-r,y+oy-r,2*r,2*r)}}for(let i=0;i<9000;i++){g.strokeStyle=['rgba(60,85,35,.35)','rgba(165,175,105,.3)','rgba(105,130,62,.4)'][i%3];const x=rnd(i,1)*512,y=rnd(2,i)*512;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd(i,6)-.5)*5,y-3-rnd(6,i)*5);g.stroke()}})
 });
}

/* ---------- construcție scenă ---------- */
function Grow(){this.a=new Float32Array(4096);this.length=0}
Grow.prototype.loc=function(k){const n=this.length+k;if(n>this.a.length){const b=new Float32Array(Math.max(n,this.a.length*2));b.set(this.a);this.a=b}const o=this.length;this.length=n;return o};
Grow.prototype.push=function(){const n=arguments.length,o=this.loc(n),a=this.a;for(let i=0;i<n;i++)a[o+i]=arguments[i]};
Grow.prototype.cut=function(){return this.a.slice(0,this.length)};
/* ================= RELIEFUL REAL =================
   Altitudinile vin din Copernicus DEM (GLO-30, ESA). Jocul se calculează pe un oraș plat; placa video ridică apoi totul, punct cu punct, după harta B.
   Așa casele, drumurile, copacii și mașinile urcă împreună și nimic nu plutește. Dealul Cetății și al monumentului are în plus harta D, mai fină, cu drumurile săpate în pantă. */
const REL={on:0,b:null,d:null,B:null,D:null,dr:null,k:new THREE.Vector4(0,0,1,0),n:new THREE.Vector2(1,1)};
REL.t=new THREE.DataTexture(new Float32Array(1),1,1,THREE.RedFormat,THREE.FloatType);REL.t.internalFormat='R32F';REL.t.magFilter=REL.t.minFilter=THREE.NearestFilter;REL.t.generateMipmaps=false;REL.t.needsUpdate=true;
for(const q of[REL.t,REL.k,REL.n])q.clone=function(){return this}; // aceeași hartă pentru toate materialele
if(renderer.capabilities.isWebGL2){const S=THREE.ShaderChunk,L=THREE.ShaderLib;
 S.clipping_planes_pars_vertex=`uniform highp sampler2D relB;uniform highp vec4 relK;uniform highp vec2 relN;
 float relH(vec2 p){if(relK.w<.5)return 0.;vec2 q=clamp((p-relK.xy)/relK.z,vec2(0.),relN-1.001),f=fract(q);ivec2 i=ivec2(q);
  return mix(mix(texelFetch(relB,i,0).r,texelFetch(relB,i+ivec2(1,0),0).r,f.x),mix(texelFetch(relB,i+ivec2(0,1),0).r,texelFetch(relB,i+ivec2(1,1),0).r,f.x),f.y);}
`+S.clipping_planes_pars_vertex;
 S.project_vertex=`vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
 mvPosition=instanceMatrix*mvPosition;
#endif
 {vec4 rw=modelMatrix*mvPosition;mvPosition=modelViewMatrix*mvPosition;mvPosition.xyz+=viewMatrix[1].xyz*relH(rw.xz);}
 gl_Position=projectionMatrix*mvPosition;`;
 S.worldpos_vertex=S.worldpos_vertex.replace(/worldPosition = modelMatrix \* worldPosition;/,'worldPosition = modelMatrix * worldPosition;worldPosition.y+=relH(worldPosition.xz);');
 L.sprite.vertexShader=L.sprite.vertexShader.replace(/vec4 mvPosition = modelViewMatrix \* vec4\( ?0\.0, 0\.0, 0\.0, 1\.0 ?\);/,'vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );mvPosition.xyz+=viewMatrix[1].xyz*relH(modelMatrix[3].xz);');
 for(const k in L)Object.assign(L[k].uniforms,{relB:{value:REL.t},relK:{value:REL.k},relN:{value:REL.n}});
 REL.ok=1}
const RELU=()=>({relB:{value:REL.t},relK:{value:REL.k},relN:{value:REL.n}});
async function relLoad(){if(REL.b||!REL.ok||!window.DecompressionStream)return;const J=JSON.parse($('relief').textContent),un=async(b64,n,m,k)=>{const q=atob(b64),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);const a=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),N=n*m,o=new Float32Array(N);for(let j=0;j<m;j++){let v=0;for(let i=0;i<n;i++){const e=j*n+i,w=a[e]|a[N+e]<<8;v+=w>32767?w-65536:w;o[e]=v/k}}return o};
 REL.B=await un(J.B,J.b[3],J.b[4],J.b[5]);REL.D=await un(J.D,J.d[3],J.d[4],J.d[5]);REL.b=J.b;REL.d=J.d;REL.dr=J.dr;const I=REL.t.image={data:REL.B,width:J.b[3],height:J.b[4]};REL.t.needsUpdate=true;REL.k.set(J.b[0],J.b[1],J.b[2],0);REL.n.set(I.width,I.height)}
const relG=(A,q,x,z,out)=>{const u=(x-q[0])/q[2],v=(z-q[1])/q[2],W=q[3],Hh=q[4];if(out!==undefined&&(u<0||v<0||u>=W-1||v>=Hh-1))return out;const a=Math.min(Math.max(u,0),W-1.001),b=Math.min(Math.max(v,0),Hh-1.001),i=a|0,j=b|0,f=a-i,g=b-j,e=j*W+i;return(A[e]*(1-f)+A[e+1]*f)*(1-g)+(A[e+W]*(1-f)+A[e+W+1]*f)*g};
/* înălțimea adăugată de placa video, respectiv detaliul dealului */
const T0=(x,z)=>REL.on?relG(REL.B,REL.b,x,z):0,relD=(x,z)=>relG(REL.D,REL.d,x,z,0);
/* camera urcă și ea; după desenare revine în orașul plat, unde se fac toate calculele */
const rlP=new THREE.Vector3(),rlQ=new THREE.Quaternion(),rlD=new THREE.Vector3();
function desen(sc,cam){if(!REL.on)return renderer.render(sc,cam);rlP.copy(cam.position);rlQ.copy(cam.quaternion);cam.getWorldDirection(rlD);const h=Math.hypot(rlD.x,rlD.z),d=Math.min(18,Math.max(2,Math.abs(cam.position.y)*1.2)),t0=T0(rlP.x,rlP.z),t1=T0(rlP.x+rlD.x*d,rlP.z+rlD.z*d);cam.position.y+=t0;
 if(h>.05){const p=Math.atan2(rlD.y*d+t1-t0,h*d)-Math.atan2(rlD.y,h);cam.rotateX(p)}
 const sy=skyDome.position.y;skyDome.position.y=cam.position.y;const pu=precip&&precip.material.uniforms.cam;if(pu)pu.value.y+=t0;cam.updateMatrixWorld();renderer.render(sc,cam);skyDome.position.y=sy;if(pu)pu.value.y-=t0;cam.position.copy(rlP);cam.quaternion.copy(rlQ);cam.updateMatrixWorld()}
{const F=THREE.Frustum.prototype,s=new THREE.Sphere();F.intersectsObject=function(o){const g=o.geometry;if(g.boundingSphere===null)g.computeBoundingSphere();s.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);if(REL.on&&REL.k.w>.5&&o!==skyDome){s.center.y+=T0(s.center.x,s.center.z);s.radius*=1.12}return this.intersectsSphere(s)};
 F.intersectsSprite=function(o){s.center.set(0,0,0);s.radius=.7071067811865476;s.applyMatrix4(o.matrixWorld);if(REL.on&&REL.k.w>.5)s.center.y+=T0(s.center.x,s.center.z);return this.intersectsSphere(s)}}
/* suprafețele mari de pe jos se împart în bucăți, ca să urmeze panta */
function maruntit(b){if(!REL.on||!b.p.length)return b;const P=b.p.a,n=b.p.length/9|0,LM=22;let any=false;for(let t=0;t<n&&!any;t++){const i=t*9;for(let e=0;e<3;e++){const a=i+e*3,c=i+(e+1)%3*3;if(Math.hypot(P[a]-P[c],P[a+2]-P[c+2])>LM){any=true;break}}}if(!any)return b;
 const Cc=b.c.a,U=b.u.length?b.u.a:null,o=new Batch(b.map),st=[];const put1=v=>{o.p.push(v[0],v[1],v[2]);o.c.push(v[3],v[4],v[5]);if(U)o.u.push(v[6],v[7])},mid=(a,c)=>a.map((q,i)=>(q+c[i])/2);
 for(let t=0;t<n;t++){const V=[0,1,2].map(e=>{const i=t*9+e*3,k=t*6+e*2;return[P[i],P[i+1],P[i+2],Cc[i],Cc[i+1],Cc[i+2],U?U[k]:0,U?U[k+1]:0]});st.push([V[0],V[1],V[2],0]);while(st.length){const[a,c,d,k]=st.pop(),l=[[a,c],[c,d],[d,a]].map(([p,q])=>Math.hypot(p[0]-q[0],p[2]-q[2])),m=Math.max(...l);if(m<=LM||k>16){put1(a);put1(c);put1(d);continue}const i=l.indexOf(m),[x,y,z]=i===0?[a,c,d]:i===1?[c,d,a]:[d,a,c],h=mid(x,y);st.push([x,h,z,k+1],[h,y,z,k+1])}}
 b.p=o.p;b.c=o.c;b.u=o.u;return b}
/* ================= FORME COMPACTE =================
   Zidurile, drumurile și gardurile ocupă mai puțin de jumătate din memoria de dinainte: pătratele folosesc 4 colțuri în loc de 6,
   direcțiile și culorile stau pe câte 4 octeți. Culoarea e păstrată ca rădăcină pătrată, ca nuanțele închise să nu se piardă. */
THREE.ShaderChunk.color_vertex=THREE.ShaderChunk.color_vertex.replace('vColor *= color;','#if defined( USE_COLOR_ALPHA )\n\tvColor *= vec4(color.rgb*color.rgb,1.);\n#else\n\tvColor *= color;\n#endif');
const TELEFON=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;
function compact(g){const P=g.attributes.position.array,C0=g.attributes.color.array,U=g.attributes.uv&&g.attributes.uv.array,N=g.attributes.normal.array,nt=P.length/9,V=[],I=[];const eq=(a,b)=>{for(let e=0;e<3;e++)if(P[a*3+e]!==P[b*3+e]||C0[a*3+e]!==C0[b*3+e]||Math.abs(N[a*3+e]-N[b*3+e])>.004)return false;return!U||U[a*2]===U[b*2]&&U[a*2+1]===U[b*2+1]};
 for(let t=0;t<nt;t++){const a=t*3,o=V.length;if(t+1<nt&&eq(a,a+3)&&eq(a+2,a+4)){V.push(a,a+1,a+2,a+5);I.push(o,o+1,o+2,o,o+2,o+3);t++}else{V.push(a,a+1,a+2);I.push(o,o+1,o+2)}}
 const n=V.length,p=new Float32Array(n*3),c=new Uint8Array(n*4),m=new Int8Array(n*4),u=U?new Float32Array(n*2):null;let hi=0;for(let i=0;i<n;i++){const s=V[i];for(let e=0;e<3;e++){p[i*3+e]=P[s*3+e];const k=C0[s*3+e];if(k>hi)hi=k;c[i*4+e]=Math.round(255*Math.sqrt(Math.min(1,Math.max(0,k))));m[i*4+e]=Math.round(127*N[s*3+e])}c[i*4+3]=255;if(u){u[i*2]=U[s*2];u[i*2+1]=U[s*2+1]}}
 if(hi>1.001)return g;const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(p,3));q.setAttribute('color',new THREE.BufferAttribute(c,4,true));if(u)q.setAttribute('uv',new THREE.BufferAttribute(u,2));q.setAttribute('normal',new THREE.BufferAttribute(m,4,true));q.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(I):new Uint16Array(I),1));
 q.computeBoundingSphere();if(TELEFON){const lib=function(){this.array=null};for(const k in q.attributes)q.attributes[k].onUpload(lib);q.index.onUpload(lib)}return q}
function Batch(map){this.p=new Grow();this.c=new Grow();this.u=new Grow();this.map=map||null}
/* se împarte pe pătrate, ca placa video să sară peste ce nu se vede */
Batch.prototype.tiles=function(cast,size){const Z=(size||400)*3;const M=new Map(),p=this.p.a,n=this.p.length,uv=this.u.length>0;for(let i=0;i<n;i+=9){const k=(Math.floor((p[i]+p[i+3]+p[i+6])/Z)+900)*2000+Math.floor((p[i+2]+p[i+5]+p[i+8])/Z)+900;let a=M.get(k);if(!a)M.set(k,a=[]);a.push(i)}
 const out=[];let mat=null;for(const l of M.values()){const b=new Batch(this.map);b.p.a=new Float32Array(l.length*9);b.c.a=new Float32Array(l.length*9);if(uv)b.u.a=new Float32Array(l.length*6);{const P=b.p.a,Q1=b.c.a,U=b.u.a,cc=this.c.a,uu=this.u.a;for(let j=0;j<l.length;j++){const i=l[j],o=j*9;for(let e=0;e<9;e++){P[o+e]=p[i+e];Q1[o+e]=cc[i+e]}if(uv){const a=i/9*6,h=j*6;for(let e=0;e<6;e++)U[h+e]=uu[a+e]}}}b.p.length=b.c.length=l.length*9;if(uv)b.u.length=l.length*6;const m=b.mesh(cast,mat);if(mat){m.material=mat.material;m.userData.mats=mat.userData.mats}else mat=m;out.push(m)}return out};
Batch.prototype.tri=function(a,b,c,col,uv){let o=this.p.loc(9),q=this.p.a;q[o]=a[0];q[o+1]=a[1];q[o+2]=a[2];q[o+3]=b[0];q[o+4]=b[1];q[o+5]=b[2];q[o+6]=c[0];q[o+7]=c[1];q[o+8]=c[2];o=this.c.loc(9);q=this.c.a;for(let i=0;i<9;i+=3){q[o+i]=col.r;q[o+i+1]=col.g;q[o+i+2]=col.b}
 if(uv){o=this.u.loc(6);q=this.u.a;for(let i=0;i<6;i++)q[o+i]=uv[i]}else if(this.map){o=this.u.loc(6);q=this.u.a;q[o]=a[0]/4;q[o+1]=a[2]/4;q[o+2]=b[0]/4;q[o+3]=b[2]/4;q[o+4]=c[0]/4;q[o+5]=c[2]/4}};
/* perete: puțin mai întunecat la bază, unde ajunge mai puțină lumină */
Batch.prototype.wall=function(a,b,c,d,col,u0,v0,u1,v1,k){const n=this.c.length;this.quad(a,b,c,d,col,u0,v0,u1,v1);for(const i of[0,1,3])for(let e=0;e<3;e++)this.c.a[n+i*3+e]*=k};
Batch.prototype.quad=function(a,b,c,d,col,u0,v0,u1,v1){this.tri(a,b,c,col,[u0,v0,u1,v0,u1,v1]);this.tri(a,c,d,col,[u0,v0,u1,v1,u0,v1])};
Batch.prototype.mesh=function(cast,like){
 let g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(this.p.cut(),3));
 g.setAttribute('color',new THREE.BufferAttribute(this.c.cut(),3));
 if(this.u.length)g.setAttribute('uv',new THREE.BufferAttribute(this.u.cut(),2));
 g.computeVertexNormals();g=compact(g);
 const M=this.map,m=new THREE.Mesh(g,like?like.material:new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:M})),fk=M&&M.nor?(M===T.vit1||M===T.vit2?'fac4':M===T.shop||M===T.shop2||M===T.glaz?'fac1':'fac0'):'';if(!like&&fk)m.material.userData.k=fk;
 // fațadele au două materiale: simplu și cu geamuri care reflectă; se aleg din setări
 if(!like&&M&&M.nor)m.userData.mats=[m.material,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,map:M,normalMap:M.nor,roughnessMap:M.rou,metalnessMap:M.rou,roughness:1,metalness:1,envMap:environment(),envMapIntensity:.55,normalScale:new THREE.Vector2(.8,.8)})];if(!like&&m.userData.mats)m.userData.mats[1].userData.k=fk;
 m.castShadow=!!cast;m.receiveShadow=!cast;return m;
};
const C=h=>new THREE.Color(h).convertSRGBToLinear();
const UP=(b,p,q,r,col)=>{ // triunghi orizontal cu fața în sus
 if((q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2])<0)b.tri(p,r,q,col);else b.tri(p,q,r,col)};
function ribbon(b,g,w,y,col){
 const h=w/2,p=g.filter((q,i)=>!i||Math.hypot(q.x-g[i-1].x,q.z-g[i-1].z)>1e-3),n=p.length;if(n<2)return;
 const loop=n>3&&Math.hypot(p[0].x-p[n-1].x,p[0].z-p[n-1].z)<1e-3,N=[];
 for(let i=0;i<n-1;i++){const dx=p[i+1].x-p[i].x,dz=p[i+1].z-p[i].z,l=Math.hypot(dx,dz);N.push([-dz/l,dx/l])}
 // la curbe line cele două margini se întâlnesc exact; la colțuri strânse se pune un disc
 const joint=(a,c)=>{const d=a[0]*c[0]+a[1]*c[1];return d>.42?[(a[0]+c[0])/(1+d),(a[1]+c[1])/(1+d)]:null},disc=a=>{if(w>.5)for(let i=0;i<24;i++){const t=i*Math.PI/12,u=(i+1)*Math.PI/12;UP(b,[a.x,y,a.z],[a.x+Math.cos(u)*h,y,a.z+Math.sin(u)*h],[a.x+Math.cos(t)*h,y,a.z+Math.sin(t)*h],col)}};
 const J=p.map((q,i)=>i&&i<n-1?joint(N[i-1],N[i]):loop?joint(N[n-2],N[0]):null);
 for(let i=0;i<n-1;i++){const a=p[i],c=p[i+1],u=J[i]||N[i],v=J[i+1]||N[i];
  const A=[a.x+u[0]*h,y,a.z+u[1]*h],B=[a.x-u[0]*h,y,a.z-u[1]*h],D=[c.x+v[0]*h,y,c.z+v[1]*h],E=[c.x-v[0]*h,y,c.z-v[1]*h];UP(b,A,D,B,col);UP(b,B,D,E,col)}
 p.forEach((q,i)=>{if(!J[i]&&!(loop&&i===n-1))disc(q)});
}
function ring(g){const r=g.slice();const a=r[0],z=r[r.length-1];if(a.x===z.x&&a.z===z.z)r.pop();return r}
function faces(r){return THREE.ShapeUtils.triangulateShape(r.map(p=>new THREE.Vector2(p.x,p.z)),[])}
function flat(b,r,y,col){for(const f of faces(r))UP(b,...f.map(i=>[r[i].x,y,r[i].z]),col)}
/* puncte la distanță egală de-a lungul unei străzi */
function along(g,first,every,fn){
 let s=first;
 for(let i=0;i<g.length-1;i++){const a=g[i],c=g[i+1],l=Math.hypot(c.x-a.x,c.z-a.z);
  while(s<l){const dx=(c.x-a.x)/l,dz=(c.z-a.z)/l;fn({x:a.x+dx*s,z:a.z+dz*s},dx,dz);s+=every}s-=l}
}
let photos=null,atlases=[];
/* fatade.json: pentru fiecare clădire, înălțimea, culoarea și pozele pereților văzuți din stradă */
async function loadPhotos(text){
 const f=JSON.parse(text);if(f.format!=='tgneamt-fatade-1')throw new Error('Fișierul nu este cel făcut de programul de fațade.');
 const cells=[];for(const id in f.buildings)for(const i in f.buildings[id].w||{})cells.push([id,i]);
 const cv=[];f.uv={};
 // mărimea unei fațade după calitate; dacă sunt prea multe, scade ca să încapă în memorie
 let z={eco:0,echil:1,calit:2}[opts.gp];if(z===undefined)z=1;const cap=[6,8,14][z];while(z&&Math.ceil(cells.length/(8*16/4**z))>cap)z--;const cw=256<<z,ch=128<<z,nx=2048/cw,per=nx*2048/ch;if(cells.length>cap*per){jr('Fațade: '+cells.length+' poze, se folosesc '+cap*per);cells.length=cap*per}
 for(let n=0;n<cells.length;n++){const[id,i]=cells[n],k=n%per,p=Math.floor(n/per);if(!cv[p]){const c=document.createElement('canvas');c.width=c.height=2048;cv[p]=c}
  const im=new Image();im.src=f.buildings[id].w[i];try{await im.decode()}catch(_){continue}
  const x=(k%nx)*cw,y=Math.floor(k/nx)*ch,g=cv[p].getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,x,y,cw,ch);f.uv[id+'/'+i]={p,u0:(x+1)/2048,u1:(x+cw-1)/2048,v0:1-(y+ch-1)/2048,v1:1-(y+1)/2048};delete f.buildings[id].w[i]}
 atlases=cv.map(c=>{const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t});photos=f;
}
function photoMeshes(){atlases.forEach((t,p)=>{const b=new Batch(t);for(const w of photoWalls)if(w.uv.p===p)b.quad(...w.q,C('#ffffff'),w.uv.u0,w.uv.v0,w.uv.u1,w.uv.v1)
 if(b.p.length)scene.add(b.mesh(true))});
 $('credit').textContent='Date hartă © contribuitorii OpenStreetMap'+(photoWalls.length&&photos.credits?' · Fațade: '+photos.credits.slice(0,3).join(', ')+(photos.credits.length>3?' ș.a.':'')+' / Mapillary, CC BY-SA 4.0':'')}
/* ================= STRĂZILE: garduri, stâlpi cu fire, petice, după pozele din oraș ================= */
let macTex=null,plateAtlas=null;
/* o textură cu pete mari (roșu) și crăpături (verde), ca asfaltul și iarba să nu se repete vizibil */
function macro(){
 if(macTex)return macTex;const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N),grid=k=>Array.from({length:k*k},(_,i)=>rnd(i,k+.5)),L=[[4,.5],[9,.28],[23,.15],[60,.07]].map(([k,a])=>[k,a,grid(k)]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(const[k,a,G]of L){const u=x/N*k,w=y/N*k,i=Math.floor(u),j=Math.floor(w),f=(u-i)*(u-i)*(3-2*(u-i)),h=(w-j)*(w-j)*(3-2*(w-j)),q=(a,b)=>G[(b%k)*k+a%k];v+=a*((q(i,j)*(1-f)+q(i+1,j)*f)*(1-h)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*h)}const o=(y*N+x)*4;im.data[o]=v*255;im.data[o+1]=0;im.data[o+2]=0;im.data[o+3]=255}
 g.putImageData(im,0,0);g.globalCompositeOperation='lighter';g.strokeStyle='rgb(0,230,0)';
 for(let k=0;k<26;k++){let x=rnd(k,31)*N,y=rnd(31,k)*N,a=rnd(k,7)*6.28;for(let i=0;i<46;i++){const nx=x+Math.cos(a)*7,ny=y+Math.sin(a)*7;g.lineWidth=.7+rnd(i,k)*1.1;for(const ox of[-N,0,N])for(const oy of[-N,0,N]){g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(nx+ox,ny+oy);g.stroke()}x=(nx+N)%N;y=(ny+N)%N;a+=(rnd(i,k+50)-.5)*1.5}}
 macTex=new THREE.CanvasTexture(c);macTex.wrapS=macTex.wrapT=THREE.RepeatWrapping;macTex.anisotropy=4;return macTex;
}
function varied(m,kind){m.onBeforeCompile=s=>{s.uniforms.mac={value:macro()};s.fragmentShader='uniform sampler2D mac;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {vec3 a=texture2D(mac,vUv*${kind?'.13':'.083'}).rgb,b=texture2D(mac,vUv*${kind?'.029':'.021'}+vec2(.31,.17)).rgb;
  ${kind?'diffuseColor.rgb*=mix(vec3(.72,.80,.62),vec3(1.30,1.16,1.0),smoothstep(.3,.7,a.r*.45+b.r*.55));':'diffuseColor.rgb*=.85+.30*(a.r*.5+b.r*.5);float c=texture2D(mac,vUv*.19+.4).g*smoothstep(.47,.6,b.r);diffuseColor.rgb*=1.-.3*c;'}}`)};m.customProgramCacheKey=()=>'var'+kind;return atm(m,kind?'':'road')}
/* numere de înmatriculare: patru din cinci sunt de Neamț */
function plates(){
 if(plateAtlas)return plateAtlas;const W=['WIN','MIL','ANA','DAN','GTI','LUX','MAX','TOP','VIP','LEO','SKY','RAY','ZEN','TGN','NEA','CEL','MRE','BUN','DOR','LIV','ALX','RAD','STE','GEO','MAR','VLD','PET','TDI','CRI','BOS'],A='ABCDEFGHJKLMNPRSTUVXYZ',J=['SV','SV','BC','BC','IS','IS','B','B','B','BT','VS','CJ','BV','HR','GL'],bad=/PZ|SX|FK|MUI|SEX|CUR|KKK|SSS|FUT|PUL|PZD|MUE|HIV|NAZ/;
 plateAtlas=tex(1024,2048,g=>{g.textAlign='center';g.textBaseline='middle';for(let i=0;i<128;i++){const x=(i%4)*256,y=(i>>2)*64,j=Math.random()<.8?'NT':J[Math.floor(Math.random()*J.length)];let l;do l=Math.random()<.35?W[Math.floor(Math.random()*W.length)]:Array.from({length:3},()=>A[Math.floor(Math.random()*A.length)]).join('');while(bad.test(l));
   const n=j==='B'&&Math.random()<.7?100+Math.floor(Math.random()*899):String(1+Math.floor(Math.random()*98)).padStart(2,'0');
   g.fillStyle='#f3f3ef';g.fillRect(x,y,256,64);g.fillStyle='#1d3fa0';g.fillRect(x,y,25,64);g.fillStyle='#fff';g.font='bold 15px system-ui,sans-serif';g.fillText('RO',x+12.5,y+50);g.fillStyle='#111';g.font='bold 45px system-ui,sans-serif';const t=i===127?'MAI 00000':j+' '+n+' '+l,w=g.measureText(t).width;g.save();g.translate(x+140,y+35);if(w>214)g.scale(214/w,1);g.fillText(t,0,0);g.restore();g.strokeStyle='#222';g.lineWidth=3;g.strokeRect(x+1.5,y+1.5,253,61)}});
 plateAtlas.wrapS=plateAtlas.wrapT=THREE.ClampToEdgeWrapping;return plateAtlas;
}
/* texturi pentru garduri și petice */
function streetTex(){const T=textures();if(T.fSheet)return T;
 const N=(w,h,f)=>tex(w,h,f);
 T.fSheet=N(128,128,g=>{for(let x=0;x<128;x+=16){const r=g.createLinearGradient(x,0,x+16,0);r.addColorStop(0,'#8f8f8f');r.addColorStop(.35,'#ffffff');r.addColorStop(.6,'#f0f0f0');r.addColorStop(1,'#a2a2a2');g.fillStyle=r;g.fillRect(x,0,16,128)}g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,128,5);g.fillStyle='rgba(60,35,15,.16)';g.fillRect(0,108,128,20)});
 T.fWood=N(256,128,g=>{for(let i=0;i<16;i++){const k=165+rnd(i,3)*90;g.fillStyle=`rgb(${k},${k*.97},${k*.92})`;g.fillRect(i*16,0,16,128);for(let j=0;j<9;j++){g.fillStyle='rgba(40,25,10,.13)';g.fillRect(i*16+2+rnd(i,j)*12,rnd(j,i)*60,1,40+rnd(j,i+4)*80)}g.fillStyle='rgba(0,0,0,.6)';g.fillRect(i*16+14.6,0,1.6,128)}g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,24,256,3);g.fillRect(0,98,256,3)});
 T.fRail=N(256,128,g=>{g.clearRect(0,0,256,128);g.fillStyle='#fff';for(let x=4;x<256;x+=16){g.fillRect(x,4,5,124);g.beginPath();g.moveTo(x-2,8);g.lineTo(x+2.5,0);g.lineTo(x+7,8);g.fill()}for(const y of[18,92,112])g.fillRect(0,y,256,5);g.strokeStyle='#fff';g.lineWidth=4;for(let x=22;x<256;x+=64){g.beginPath();g.arc(x+8,56,12,0,7);g.stroke()}});
 T.fMesh=N(128,128,g=>{g.clearRect(0,0,128,128);g.strokeStyle='#fff';g.lineWidth=2.4;for(let i=-128;i<256;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.moveTo(i,128);g.lineTo(i+128,0);g.stroke()}g.fillStyle='#fff';g.fillRect(0,0,128,5)});
 T.fWall=N(256,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,256,128);noise(g,256,128,2600,.07);for(let i=0;i<22;i++){g.fillStyle='rgba(50,40,30,'+(.02+rnd(i,4)*.05)+')';g.fillRect(rnd(i,7)*256,rnd(7,i)*30,2+rnd(i,2)*10,60+rnd(3,i)*60)}g.fillStyle='rgba(60,50,35,.22)';g.fillRect(0,106,256,22);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,0,256,7)});
 T.decal=N(512,512,g=>{g.clearRect(0,0,512,512);
  g.translate(128,128);g.fillStyle='#2f3033';g.beginPath();g.arc(0,0,112,0,7);g.fill();g.fillStyle='#55565a';g.beginPath();g.arc(0,0,94,0,7);g.fill();g.strokeStyle='#2c2d30';g.lineWidth=7;for(let i=-80;i<=80;i+=27){const w=Math.sqrt(8800-i*i);g.beginPath();g.moveTo(-w,i);g.lineTo(w,i);g.moveTo(i,-w);g.lineTo(i,w);g.stroke()}g.setTransform(1,0,0,1,0,0);
  g.fillStyle='#3a3b3e';g.fillRect(272,40,224,176);g.fillStyle='#0d0d0f';for(let i=0;i<9;i++)g.fillRect(284,54+i*17.5,200,9);
  for(const ox of[0,256]){g.fillStyle=ox?'rgba(38,39,43,.34)':'rgba(40,41,45,.24)';g.beginPath();const e=(x,y,i)=>g.lineTo(ox+x+(rnd(i,ox)-.5)*6,256+y+(rnd(ox,i)-.5)*6);for(let i=0;i<10;i++)e(18+i*22,18,i);for(let i=0;i<10;i++)e(238,18+i*22,i+20);for(let i=0;i<10;i++)e(238-i*22,238,i+40);for(let i=0;i<10;i++)e(18,238-i*22,i+60);g.closePath();g.fill();g.strokeStyle='rgba(14,14,16,.42)';g.lineWidth=5;g.stroke()}});
 return T}
/* petice, capace de canal și guri de scurgere, așezate pe direcția străzii */
function decals(D,g,W,dw,c,id){
 const cell=(p,dx,dz,o,hw,hl,k,col)=>{const x=p.x-dz*o,z=p.z+dx*o,P=(a,b)=>[x-dz*a+dx*b,0,z+dx*a+dz*b],u=(k%2)/2,v=1-(k>>1)/2;D.quad(P(-hw,-hl),P(hw,-hl),P(hw,hl),P(-hw,hl),col,u,v-.5,u+.5,v)},w1=C('#ffffff');
 along(g,9,17,(p,dx,dz)=>{const r=rnd(p.x,p.z),q=rnd(p.z,p.x);if(paved(p,id))return;
  if(r<.34){const o=(q-.5)*(dw-1.6);cell(p,dx,dz,o,.34,.34,0,w1)}
  else if(r<.5&&c>=2)cell(p,dx,dz,(q>.5?1:-1)*(dw/2-.35),.26,.2,1,w1);
  if(q<.3){const hw=.5+rnd(p.x,4)*1.1,hl=.8+rnd(4,p.z)*3.4,o=(rnd(p.z,9)-.5)*Math.max(0,dw-2*hw-.4);cell({x:p.x+dx*5,z:p.z+dz*5},dx,dz,o,hw,hl,q<.2?2:3,w1)}})}
/* urmele lăsate de roți pe fiecare bandă și praful de lângă bordură */
function wear(L,g,r,park,id){if(r.c<2)return;const dark=C('#1d1c1b'),dust=C('#b9ab92'),W=r.W,n=r.one?r.lanes:Math.max(2,r.lanes),lw=(park?r.dw:W)/n;
 const run=(o,b,ws,col)=>{const P=mkPath(offsetPts(g,o));let a=null;for(let u=0;;u+=3){const e=u>=P.len,ok=!e&&!paved(pos(P,u),id);if(ok&&a===null)a=u;if(!ok&&a!==null){const z=Math.min(u,P.len);if(z-a>2){const q=cutPath(P,a,z).pts;for(const w of ws)ribbon(b,q,w,0,col)}a=null}if(e)break}};
 for(let i=0;i<n;i++){const m=-(park?r.dw:W)/2+lw*(i+.5);for(const s of[-.76,.76])run(m+s,L.wear,[.72,.46,.22],dark)}for(const s of[-1,1])run(s*(W/2-.3),L.dust,[.6,.3],dust)}
/* umbră moale la baza clădirilor */
function footShade(b,r){const n=r.length;let A=0;r.forEach((p,i)=>{const q=r[(i+1)%n];A+=p.x*q.z-q.x*p.z});const sg=A>0?1:-1,D=1.25,w=C('#ffffff');r.forEach((p,i)=>{const q=r[(i+1)%n],l=Math.hypot(q.x-p.x,q.z-p.z);if(l<.8)return;const dx=(q.x-p.x)/l,dz=(q.z-p.z)/l,nx=dz*sg,nz=-dx*sg,e=.5;b.quad([p.x-nx*.1,.05,p.z-nz*.1],[q.x-nx*.1,.05,q.z-nz*.1],[q.x+nx*D+dx*e,.05,q.z+nz*D+dz*e],[p.x+nx*D-dx*e,.05,p.z+nz*D-dz*e],w,0,1,1,0)})}
/* garduri în fața caselor; fiecare gospodărie are felul ei de gard */
const FCOL={fSheet:['#6b2a26','#51606e','#7b8894','#4a3a30','#2f5a45','#8d8f92'],fWood:['#5d4632','#6f5a45','#4b3a2c','#7a6a58','#2f5b50'],fRail:['#1d1f22','#26282b','#3c2c22'],fMesh:['#a7adb0','#8b9294'],fWall:['#d8c7a6','#c99a86','#cfcac0','#b7b0a4','#d9b98a']};
function fences(S,F,plain){
 const styleOf=b=>{const k=rnd(b.x0,b.z1);return k<.27?'fSheet':k<.52?'fWood':k<.76?'fRail':k<.86?'fMesh':'fWall'};let n=0;
 const free=(p,m)=>!onRoad(p,m)&&!at(cgrid,p).some(q=>inside(p,q))&&!inBuilding(p)&&!inLot(p)&&!inWater(p)&&H(p.x,p.z)<30;
 const wall=(a,b,own,gate)=>{const l=Math.hypot(b.x-a.x,b.z-a.z);if(l<.4)return;const st=gate?(rnd(own.z0,own.x0)>.5?'fSheet':'fRail'):own.fs||(own.fs=styleOf(own)),cs=FCOL[st],col=C(cs[Math.floor(rnd(own.x1,own.z0)*cs.length)]),h=(st==='fMesh'?1.35:1.5+rnd(own.x0,own.x1)*.45)+(gate?.15:0),ya=G(a.x,a.z),yb=G(b.x,b.z),base=st==='fRail'&&!gate?.45:0,sc=st==='fWood'||st==='fRail'||st==='fWall'?2.6:1.5;
  if(base)plain.quad([a.x,ya-.4,a.z],[b.x,yb-.4,b.z],[b.x,yb+base,b.z],[a.x,ya+base,a.z],C('#a59d90'),0,0,1,1);
  F[st].quad([a.x,ya+(base||-.15),a.z],[b.x,yb+(base||-.15),b.z],[b.x,yb+h,b.z],[a.x,ya+h,a.z],col,0,0,Math.max(1,Math.round(l/sc)),1);
  const dx=(b.x-a.x)/l,dz=(b.z-a.z)/l,k=.09,q=[{x:a.x-dz*k,z:a.z+dx*k},{x:b.x-dz*k,z:b.z+dx*k},{x:b.x+dz*k,z:b.z-dx*k},{x:a.x+dz*k,z:a.z-dx*k}];addBuilding(q);buildings[buildings.length-1].low=true;n++;
  if(st==='fRail'||st==='fWall'||gate)for(const p of[a,b])box3(plain,p.x,p.z,.17,G(p.x,p.z)-.3,G(p.x,p.z)+h+.12,C(st==='fWall'?'#bdb5a6':'#b3aa9c'))};
 for(const w of S){const r=w.r;if(!r||r.c<1||r.c>4||r.park||w.long||r.round||r.under||w.fort||w.t.bridge||w.t.highway==='service'&&!/./.test(w.t.name||''))continue;
  for(const sd of[1,-1]){const P=mkPath(offsetPts(w.g,sd*(r.W/2+(r.walk?r.ww+.25:1.15))));let own=null,a=null,len=0,gated=null;
   const owner=q=>{const c={x:q.x-q.dz*sd*7,z:q.z+q.dx*sd*7};let b=null,d=15;for(const o of at(ngridB,c)){if(!o.house||c.x<o.x0-d||c.x>o.x1+d||c.z<o.z0-d||c.z>o.z1+d)continue;const e=inside(c,o.r)?0:edgeNear(c,o.r).d;if(e<d){d=e;b=o}}return b};
   const side=(q,o)=>{const e={x:q.x-q.dz*sd*13,z:q.z+q.dx*sd*13};let k=0;for(let u=1;u<=13;u++){const p={x:q.x-q.dz*sd*u,z:q.z+q.dx*sd*u};if(!free(p,.5))break;k=u}if(k>3)wall(q,{x:q.x-q.dz*sd*k,z:q.z+q.dx*sd*k},o)};
   for(let u=0;;u+=3){const end=u>P.len,q=pos(P,Math.min(u,P.len)),ok=!end&&free(q,.12),o=ok?owner(q):null;
    if(a&&(!o||o!==own||len>8.9)){if(len>2.9){if(ok&&(o&&o!==own||len>8.9)){wall(a,q,own);}else wall(a,P0,own)}if(o&&o!==own)side(q,own)}
    if(!o){a=null;own=null;len=0}else if(!a||o!==own||len>8.9){if(o!==own)gated=null;a=q;own=o;len=0;if(o.gate===undefined&&u+6<P.len){const g2=pos(P,u+3);if(free(g2,.12)&&owner(g2)===o){o.gate=1;wall(q,g2,o,true);a=g2;u+=3}}}
    if(a)len+=3;if(end)break;var P0=q}}}
 return n}
/* stâlpi de beton cu fire: firele atârnă între stâlpii vecini de pe aceeași stradă */
function wires(list){const L=list.filter(p=>p.con),T=new Map(),G1=new Map(),add=(a,b)=>{const k=Math.floor(a[0]/400)+','+Math.floor(a[2]/400);let l=T.get(k);if(!l)T.set(k,l=[]);l.push(...a,...b)},W=new Map(),leg=new Set();for(const p of L){p.nw=0;let a=W.get(p.wy);if(!a)W.set(p.wy,a=[]);a.push(p);put(G1,p.x-70,p.z-70,p.x+70,p.z+70,p)}
 // prin clădiri nu trec fire
 const liber=(a,b)=>{const d=Math.hypot(b.x-a.x,b.z-a.z);for(let u=3;u<d-2;u+=3)if(inBuilding({x:a.x+(b.x-a.x)*u/d,z:a.z+(b.z-a.z)*u/d}))return false;return true};
 const fir=(a,b)=>{const d=Math.hypot(b.x-a.x,b.z-a.z),k=[a,b].map(p=>p.x.toFixed(1)+','+p.z.toFixed(1)).sort().join();if(d<2||leg.has(k))return;leg.add(k);a.nw++;b.nw++;const ya=G(a.x,a.z)+T0(a.x,a.z),yb=G(b.x,b.z)+T0(b.x,b.z),nx=-(b.z-a.z)/d,nz=(b.x-a.x)/d,sg=Math.min(1,1.35/(d/40));
  for(const[o,h,q0]of[[-.35,7.9,.9],[0,8.15,.8],[.35,7.9,.95],[.12,7.0,1.25],[.2,6.75,1.5]]){let q=null;for(let k=0;k<=7;k++){const u=k/7,p=[a.x+(b.x-a.x)*u+nx*o,ya+(yb-ya)*u+h-q0*sg*4*u*(1-u)*(d/40),a.z+(b.z-a.z)*u+nz*o];if(q)add(q,p);q=p}}};
 // pe aceeași stradă: vecinii, chiar dacă un stâlp dintre ei lipsește la o intersecție
 for(const l of W.values()){l.sort((a,b)=>a.si-b.si);for(let i=0;i+1<l.length;i++){const a=l[i],b=l[i+1],d=Math.hypot(b.x-a.x,b.z-a.z);if(d<=(b.si-a.si===1?78:96)&&liber(a,b))fir(a,b)}}
 // capetele: strada continuă în hartă sub alt număr, deci firul se leagă de cel mai apropiat stâlp de pe altă stradă
 for(const l of W.values())for(const[p,v]of[[l[0],l[1]],[l[l.length-1],l[l.length-2]]]){if(p.nw>1)continue;const dx=v?p.x-v.x:0,dz=v?p.z-v.z:0,n=Math.hypot(dx,dz)||1;let b=null,bd=1e9;for(const q of at(G1,p)){if(q.wy===p.wy)continue;const ex=q.x-p.x,ez=q.z-p.z,d=Math.hypot(ex,ez);if(d>66||d<2)continue;const c=v?(ex*dx+ez*dz)/(d*n):.5;if(c<-.25)continue;const k=d*(1.6-c*.6)+(q.nw>1?6:0);if(k<bd&&liber(p,q)){bd=k;b=q}}if(b)fir(p,b)}
 const m=new THREE.LineBasicMaterial({color:C('#15171a'),transparent:true,opacity:.8});for(const l of T.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(l,3));const o=new THREE.LineSegments(g,m);scene.add(o);reg(o,430)}}
/* ---------- unde e lume multă ---------- */
let hot=[];
function findHot(data){hot=[];const R=/kaufland|lidl|penny|^pia[tț]|obor|autogar|profi|liceu|colegiu|gr[aă]dina public|cetatea neam/i;for(const w of data.ways)if(w.t.name&&R.test(w.t.name)&&!w.t.highway)hot.push({x:w.g[0].x,z:w.g[0].z,k:/kaufland|^pia/i.test(w.t.name)?2:1});for(const p of data.pts)if(p.t.name&&R.test(p.t.name))hot.push({x:p.x,z:p.z,k:1})}
function busy(p,w,walk){if((w.fort||w.mon)&&!walk)return .004;const c=w.r.c;let v=c>=4?1.7:c===3?1.1:c===2?.34:.12;if(/eminescu|[sș]tefan cel mare/i.test(w.t.name||''))v*=1.7;if(w.long)v*=.4;if(walk&&!at(ngridB,p).length)v*=.18;let h=0;for(const q of hot){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<170)h=Math.max(h,(1-d/170)*q.k)}return v*(1+h*1.6)}
/* benzile și trotuarele din jurul mașinii, cu greutatea lor; se reface o dată pe secundă */
function nearNet(){if(net.nt&&clock-net.nt<1.2&&Math.hypot(net.nx-car.x,net.nz-car.z)<60)return;net.nt=clock||.001;net.nx=car.x;net.nz=car.z;const f=(L,R)=>{const l=[],c=[];let t=0;for(const q of L){if(!nearBox(q,car,R))continue;if(q.bz===undefined)q.bz=busy(q.pts[q.pts.length>>1],q.e.w,!q.lane);t+=q.len*q.bz;l.push(q);c.push(t)}return{l,c,t}};net.near=f(net.lanes,480);net.nearW=f(net.walks,190)}
/* ================= BLOCURI ȘI LOCURI CUNOSCUTE, desenate după pozele din oraș ================= */
/* corecții pentru clădiri anume, după numărul lor din hartă; aici vor intra și cele din editor */
const OVR={'50074141':{k:'mall',name:'SHOPPING CENTER TÂRGU NEAMȚ'}};
/* ---------- blocurile din pozele trimise prin editor ----------
   w = zid, b = balcoane, r = acoperiș (fără r: terasă), e = capăt de bloc (brick sau wall), s = magazine la parter, a = copertina */
const BLK={
 'F6':{w:'#c6bfad',b:'#dcd8cd',r:'#6d645d',rh:1.5,e:'wall',s:0},'F5':{w:'#c0b8a6',b:'#d6d1c4',r:'#7a5546',rh:1.8,e:'brick',s:0},
 'M11':{w:'#b8a892',b:'#aaa192',r:'#a4573d',rh:2.7,e:'brick',s:0},'G4':{w:'#c4b8a5',b:'#ebe8e1',r:'#8b6a58',rh:2.1,e:'brick',s:0},
 'G3':{w:'#c3b6a5',b:'#ebe9e3',r:'#6f4b3d',rh:1.9,e:'brick',s:0},'G2':{w:'#d2d1ce',b:'#b08c66',r:'#5b4740',rh:2.0,e:'wall',s:1,a:'#7a4a3c'},'G1':{w:'#b8af9f',b:'#a59e91',r:'#5f4a42',rh:1.7,e:'brick',s:1,a:'#54443c'},'G7':{w:'#a9a294',b:'#c9c4b8',r:'#70564a',rh:1.4,e:'brick',s:0},'G6':{w:'#bdb29f',b:'#d3cec2',r:'#7d5443',rh:1.8,e:'brick',s:0},
 'M10':{w:'#b7a7a0',b:'#5f4132',r:'#6b5a50',rh:1.7,e:'brick',s:1,a:'#4b352b'},'M8':{w:'#cbb694',b:'#d5c3a5',r:'#ad6249',rh:2.6,e:'brick',s:1,a:'#8f3b30'},
 'M7':{w:'#c9bea9',b:'#b5ada0',r:'#5c4a43',rh:1.6,e:'wall',s:1,a:'#8c4a38'},'M6':{w:'#cdc6b7',b:'#8f4036',r:'#5e4a42',rh:1.6,e:'wall',s:1,a:'#8a3a30'},'M5':{w:'#e4e0d8',b:'#bb8d7c',r:'#7b4034',rh:2.3,e:'wall',s:1,a:'#7b4034'},
 'M9':{w:'#aaa294',b:'#b6afa2',r:'#55483f',rh:1.7,e:'brick',s:1,a:'#4e3f38'},
 'B1':{w:'#b8a98f',b:'#a9927a',r:'#544238',rh:1.6,e:'brick',s:1,a:'#8d5a48'},'M4':{w:'#cfbc99',b:'#b27c46',r:'#46373a',rh:1.8,e:'wall',s:1,a:'#5b3a3a'},'B2':{w:'#bfae90',b:'#a87a4c',r:'#5a4640',rh:1.8,e:'wall',s:1,a:'#6a3f38'},
 'M-1':{w:'#d9cdb2',b:'#7f7c65',r:'#5d564f',rh:2.6,e:'wall',s:1,a:'#5d564f'},'M1':{w:'#d9cdb2',b:'#7f7c65',r:'#5a534d',rh:2.2,e:'wall',s:1,a:'#4f4644'},'M2':{w:'#ddd0b6',b:'#8d846c',r:'#40373a',rh:2.4,e:'wall',s:1,a:'#40343a'},'M3':{w:'#c5a68c',b:'#8f5c48',r:'#4d3e3a',rh:1.8,e:'wall',s:1,a:'#5b3a34'},
 'C5':{w:'#c6baa2',b:'#d9d3c4',r:'#6e5146',rh:1.7,e:'wall',s:0},'B17':{w:'#dcdad2',b:'#c08a50',r:'#6a5a52',rh:1.6,e:'wall',s:0}};
const spec=(id,name)=>{const o=OVR[id]||{},m=/^bl(?:oc)?\.?\s*([a-z]+-?\d+)/i.exec(name||''),p=m&&BLK[m[1].toUpperCase()];return p||o.w?{...p,...o}:null};
Object.assign(OVR,{
 'j-prav':{k:'shop',wall:'#ead9b6',t:{'building:levels':'1'},r:'#5b3b30',rh:2.1},'1337964310':{w:'#c3b9a4',b:'#b8ae9a',r:'#6e6a62',rh:2.4,e:'wall',s:1,a:'#a83a3a'},'1337964315':{w:'#c9c2b0',b:'#dad6ca',r:'#6b6560',rh:2.2,e:'wall',s:1,a:'#8a6d2c'},'1338034381':{w:'#d2d1ce',b:'#b08c66',r:'#5b4740',rh:2,e:'wall',s:1,a:'#7a4a3c',t:{'building:levels':'4'}},
 '606436968':{w:'#cfc8b4',b:'#a4452f',e:'wall',dec:1},'1337967255':{w:'#bab4a6',b:'#8d8f90',r:'#8e9499',s:0},'1161003854':{w:'#c9c2b2',b:'#8a7a68',r:'#4b3a33',s:1,a:'#3f302d'},'1356667380':{w:'#d9cdb8',b:'#efece4',r:'#6a4a3a',s:1},'50074146':{w:'#bdb6a9',b:'#a29b90',r:'#4c423d',rh:1.6,e:'wall',s:1,a:'#5a463c'},'269262206':{w:'#ded5c2',b:'#f0ede6',r:'#6a4a3a',s:1,t:{'building:levels':'4'}},
 '1338034376':{w:'#dcc3b6',b:'#74503c',r:'#8a4a38',rh:1.9,e:'wall',s:1,a:'#4b352b',str:'#80583f',t:{'building:levels':'5'}},'1338034380':{w:'#cfcdca',b:'#aaa1a0',t:{'building:levels':'4'}},'1338034377':{w:'#dcc3b6',b:'#74503c',r:'#7d4a3c',rh:1.9,e:'wall',str:'#80583f',t:{'building:levels':'5'}},'1356667382':{w:'#cdc2ac',b:'#8a5f45',s:1,r:'#7d5a4c'},'1221917897':{w:'#cfbf9f',b:'#b25c44',r:'#8e312b',a:'#a3543c'},
 '1161003856':{a:'#9e302b'},'1337964306':{w:'#b39f8c',b:'#7a5a48'},
 '1335921527':{w:'#c2beb3',b:'#d3cfc4',e:'wall',s:0},'1335921526':{w:'#c2beb3',b:'#d3cfc4',e:'wall',s:0},'671131314':{w:'#b78342',b:'#a06f38',e:'wall',s:0},
 // clădiri publice și comerciale
 '1338024938':{k:'shop',wall:'#d8d9da',t:{'building:levels':'2'},base:'#3c3f45',flat:1},
 '267216016':{k:'shop',wall:'#e6e2da',t:{'building:levels':'2'},r:'#a4563c',rh:3.4,aw:'#8f4a38',mon:1},
 '50074958':{k:'public',wall:'#c3c8cc',t:{'building:levels':'3'},r:'#555b63',rh:2.2},
 '606146288':{k:'shop',wall:'#cdbfa6',t:{'building:levels':'2'},r:'#8e4a38',rh:2.6,aw:'#7a3f34'},
 '606436978':{k:'primarie',name:'Primăria Târgu Neamț'},'671131276':{k:'modern'},'671131303':{k:'house',wall:'#e6d6b2',t:{'building:levels':'1'},r:'#8c9298',rh:1.2},
 '606436970':{k:'public',wall:'#cb9179',t:{'building:levels':'2'},r:'#a5302b',rh:2.2},
 '606436988':{k:'public',wall:'#dfd5ba',t:{'building:levels':'3'},r:'#8b3b33',rh:2.2,pil:'#b18d52'},'1161003915':{k:'public',wall:'#dfd5ba',t:{'building:levels':'3'},r:'#8b3b33',rh:2.2,pil:'#b18d52'},
 '606146292':{k:'public',wall:'#b4b2ac',t:{'building:levels':'3'},flat:1},
 '1221924778':{k:'public',wall:'#d6cc9f',t:{'building:levels':'3'},flat:1},
 '267216009':{k:'mol',name:'MOL'},
 '802413269':{k:'house',wall:'#dfe2e0',t:{'building:levels':'2'},r:'#3f8a3c',rh:4},
 '269253066':{k:'shop',wall:'#8b8b8a',t:{'building:levels':'2'},base:'#a3272c',flat:1},'802413271':{k:'shop',wall:'#cfcfc9',t:{'building:levels':'2'},r:'#6f7a70',rh:1.8},
 '1006726768':{k:'house',wall:'#a69d8c',t:{'building:levels':'2'},r:'#8b8a84',rh:2.2},'1160997446':{k:'house',wall:'#bdb29c',t:{'building:levels':'2'},r:'#8d5a45',rh:1.8},'1221917893':{k:'house',wall:'#e2ded4',t:{'building:levels':'2'},r:'#4a4442',rh:1.8}});
/* roșu șters doar între dungile albe, cum e pe Ștefan cel Mare și pe străzile care intră în bulevarde */
let mainW=[];
function wornRed(b,s,q){const l=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)||1,dx=(s.b.x-s.a.x)/l,dz=(s.b.z-s.a.z)/l,P=(u,v)=>[q.x+dx*u-dz*v,0,q.z+dz*u+dx*v],box=(u0,u1,v0,v1,k)=>{UP(b,P(u0,v0),P(u1,v0),P(u1,v1),k);UP(b,P(u0,v0),P(u1,v1),P(u0,v1),k)},K=['#554849','#584a4a','#52484a'].map(C);
 let i=0;for(let o=-s.w/2+.88;o<s.w/2-.9;o+=1.1)for(let u=-1.6;u<1.55;u+=.35,i++){const r=rnd(q.x+o*3,q.z+u*7);if(r>.88)continue;const e=rnd(u+q.z,o)*.12;box(u,u+.35,o+e,o+.55-rnd(o,u+q.x)*.14,K[i%3])}}
const mainSide=c=>mainW.some(w=>w.g.some((p,i)=>{if(!i)return false;const q=closest(c,w.g[i-1],p);return Math.hypot(q.x-c.x,q.z-c.z)<w.r.W/2+11}));
/* triunghi hașurat pe asfalt la intrarea în sensurile giratorii */
function splitters(marks){const w=C('#dcdcd6'),A=[];for(const n of net.nodes)if(n.ring)for(const e of n.arms)if(!e.w.r.round&&e.w.r.c>=3)A.push({n,e,f:e.a===n?e.b:e.a});
 for(const a of A)for(const b of A){if(a===b||a.f!==b.f||a.n.p.x>b.n.p.x||a.n.p.x===b.n.p.x&&a.n.p.z>=b.n.p.z)continue;const p=a.n.p,q=b.n.p,f=a.f.p,D=Math.hypot(q.x-p.x,q.z-p.z);if(D<7||D>22)continue;const k=Math.min(.42,2.7/D),m={x:(p.x+q.x)/2,z:(p.z+q.z)/2},L=Math.hypot(f.x-m.x,f.z-m.z)||1,s0=Math.min(.45,5.2/L),mix=(u,v,t)=>({x:u.x+(v.x-u.x)*t,z:u.z+(v.z-u.z)*t}),P0=mix(p,q,k),Q0=mix(q,p,k),X=t=>mix(P0,f,s0+(1-s0)*t),Y=t=>mix(Q0,f,s0+(1-s0)*t);
  ribbon(marks,[X(0),X(1)],.15,0,w);ribbon(marks,[Y(0),Y(1)],.15,0,w);ribbon(marks,[X(0),Y(0)],.15,0,w);const T=1.8/(L*(1-s0));for(let t=T*.5;t<.72;t+=T)ribbon(marks,[X(t),Y(Math.min(1,t+T*1.1))],.42,0,w)}}
/* podul: parapete metalice pe margini și balustrada galbenă */
function bridgeRails(S,F,plain){for(const w of S){const r=w.r;if(!r||!w.t.bridge||r.c<4||w.long)continue;for(const sd of[1,-1]){const G1=offsetPts(w.g,sd*(r.W/2+.22)),P=mkPath(G1);
   for(let u=0;u<P.len;u+=2){const p=pos(P,u);box3(plain,p.x,p.z,.05,0,.8,C('#8d9094'))}for(let i=1;i<G1.length;i++){const a=G1[i-1],b=G1[i],l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/l*.07,nz=(b.x-a.x)/l*.07;for(const k of[1,-1])plain.quad([a.x+nx*k,.48,a.z+nz*k],[b.x+nx*k,.48,b.z+nz*k],[b.x+nx*k,.82,b.z+nz*k],[a.x+nx*k,.82,a.z+nz*k],C('#a7abaf'),0,0,1,1);const q=[{x:a.x+nx,z:a.z+nz},{x:b.x+nx,z:b.z+nz},{x:b.x-nx,z:b.z-nz},{x:a.x-nx,z:a.z-nz}];addBuilding(q);buildings[buildings.length-1].low=true}
   if(r.one&&sd<0)continue;const g2=offsetPts(w.g,sd*(r.W/2+Math.max(1.4,r.ww)-.1));for(let i=1;i<g2.length;i++){const a=g2[i-1],b=g2[i],l=Math.hypot(b.x-a.x,b.z-a.z);F.fRail.quad([a.x,.12,a.z],[b.x,.12,b.z],[b.x,1.2,b.z],[a.x,1.2,a.z],C('#d9b43a'),0,0,Math.max(1,Math.round(l/2.6)),1);const q=[{x:a.x,z:a.z},{x:b.x,z:b.z},{x:b.x+.1,z:b.z+.1},{x:a.x+.1,z:a.z+.1}];addBuilding(q);buildings[buildings.length-1].low=true}}}}
/* zidurile joase de piatră cu flori de pe Ștefan cel Mare */
function flowerBeds(S,B,cross){const list=[];for(const w of S){const r=w.r;if(!r||!r.park||!/tefan cel mare/i.test(w.t.name||''))continue;for(const sd of[1,-1]){const P=mkPath(offsetPts(w.g,sd*(r.W/2+.75)));for(let u=2;u+1.6<P.len;u+=1.6){const a=pos(P,u),b=pos(P,u+1.6),m=pos(P,u+.8);if(onRoad(m,.35)||inBuilding(m)||at(cgrid,m).some(c=>inside(m,c))||cross.some(k=>Math.hypot(k.x-m.x,k.z-m.z)<r.W/2+3.2&&Math.abs((k.x-m.x)*m.dx+(k.z-m.z)*m.dz)<3.4))continue;
    rbox(B.stone,m.x,m.z,.34,.8,Math.atan2(m.dx,m.dz),0,.42,C('#b9b0a0'),2);for(let i=0;i<5;i++)list.push({x:m.x+m.dx*(i*.33-.7)-m.dz*(rnd(i,m.x)-.5)*.5,z:m.z+m.dz*(i*.33-.7)+m.dx*(rnd(i,m.x)-.5)*.5,y0:.48})}}}
 if(!list.length)return;tiled(list.filter((p,i)=>i%2===0),l=>{const G2=new THREE.Group();scene.add(G2);G2.add(flowerMesh(l,1.05));return G2})}
/* sediu nou: parter gri, panouri albe înclinate, ultimul nivel din sticlă */
function modernB(B,edge,r,o){const{by,cx,cz}=o,W=C('#eceeef'),K=C('#262c33'),G1=C('#8e9397');edge.forEach((e,i)=>{const{l,P}=e;if(l<.2)return;const nb=Math.max(1,Math.round(l/3.2));B.public.wall(P(0,0),P(l,0),P(l,3.6),P(0,3.6),G1,0,0,nb,1,.8);B.plain.quad(P(0,3.6),P(l,3.6),P(l,10),P(0,10),K,0,0,1,1);
   for(let j=0,u=.15;u<l-.4;j++){const w=Math.min(l-u-.1,2.1+rnd(j,l)*1.5),a=(rnd(l,j)-.5)*.9,b=(rnd(j+3,l)-.5)*.5;B.panel.quad(P(clamp(u+Math.max(0,a),0,l),3.5,.45),P(clamp(u+w+Math.min(0,b),0,l),3.5,.45),P(clamp(u+w-Math.max(0,b),0,l),10,.45),P(clamp(u+Math.max(0,-a),0,l),10,.45),W,0,0,1,2);u+=w+.28}
   B.glaz.quad(P(.2,10,-.2),P(l-.2,10,-.2),P(l-.2,13,-.2),P(.2,13,-.2),C('#7f9bb5'),0,0,nb,1);B.plain.quad(P(0,13,.1),P(l,13,.1),P(l,13.35,.1),P(0,13.35,.1),C('#5d6469'),0,0,1,1)});for(const f of faces(r))for(const y of[10,13.2])B.gravel.tri(...f.map(i=>[r[i].x,by+y,r[i].z]),C('#84878a'));return{h:by+13.3,sh:by+13}}
/* ================= PRIMĂRIA, după fotografie =================
   Trei niveluri, stâlpi albi pe toată înălțimea, panouri gri-închis, geamuri albăstrui, acoperiș din țiglă metalică închisă cu trei lucarne, intrare cu trepte și copertină. */
const PRIM={a:{x:742.8,z:-264.5},b:{x:778.6,z:-261.6},d:12.6};
function primarieB(B,edge,r,o){const{by}=o,a=PRIM.a,b=PRIM.b,l=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,nx=-uz,nz=ux,D=PRIM.d,p=B.plain,P=(u,y,v)=>[a.x+ux*u+nx*(v||0),by+y,a.z+uz*u+nz*(v||0)];
 const Q=(c,u0,u1,y0,y1,v)=>p.quad(P(u0,y0,v),P(u1,y0,v),P(u1,y1,v),P(u0,y1,v),c,0,0,1,1),box=(c,u0,u1,y0,y1,v0,v1)=>{Q(c,u0,u1,y0,y1,v0);Q(c,u0,u1,y0,y1,v1);for(const u of[u0,u1])p.quad(P(u,y0,v0),P(u,y0,v1),P(u,y1,v1),P(u,y1,v0),c,0,0,1,1);p.quad(P(u0,y1,v0),P(u1,y1,v0),P(u1,y1,v1),P(u0,y1,v1),c,0,0,1,1);p.quad(P(u0,y0,v0),P(u1,y0,v0),P(u1,y0,v1),P(u0,y0,v1),c,0,0,1,1)};
 const gri=C('#3b4046'),alb=C('#e9eae6'),oliv=C('#8b8450'),sticla=C('#6f8fae'),st2=C('#55728f'),rama=C('#23272b'),soclu=C('#6d6f70'),tigla=C('#4a5561'),fh=3.25,y0=.95,H1=y0+3*fh,n=15,w=l/n;
 for(const[v,sg]of[[0,-1],[D,1]]){Q(soclu,0,l,-3,y0,v);Q(gri,0,l,y0,H1+.75,v);for(let i=0;i<n;i++)for(let e=0;e<3;e++){if(sg<0&&e===0&&i>9&&i<12)continue;const m=(i+.5)*w,y=y0+e*fh+1.02,h=1.72,g=v+sg*.04;Q(rama,m-.82,m+.82,y-.07,y+h+.07,g);for(const k of[-1,1]){const x=m+k*.39;Q(k<0?sticla:st2,x-.34,x+.34,y,y+h,g+sg*.03)}}
  for(let i=0;i<=n;i++){const m=clamp(i*w,.24,l-.24);box(alb,m-.23,m+.23,-.1,H1+.1,v,v+sg*.42)}}
 // capetele: tencuială olive, cu dungă albă
 for(const u of[0,l]){const e=u?.03:-.03;p.quad(P(u,-3,0),P(u,-3,D),P(u,H1+.75,D),P(u,H1+.75,0),oliv,0,0,1,1);p.quad(P(u+e,y0,D*.36),P(u+e,y0,D*.64),P(u+e,H1,D*.64),P(u+e,H1,D*.36),alb,0,0,1,1);for(let i=0;i<3;i++)p.quad(P(u+e*2,y0+i*fh+1.1,D*.43),P(u+e*2,y0+i*fh+1.1,D*.57),P(u+e*2,y0+i*fh+2.7,D*.57),P(u+e*2,y0+i*fh+2.7,D*.43),st2,0,0,1,1)}
 // acoperiș în patru ape, cu streașină, și cele trei lucarne
 const s=.95,ye=H1+.72,yr=ye+3.7,k=7,T1=B.tile,E=[P(-s,ye,-s),P(l+s,ye,-s),P(l+s,ye,D+s),P(-s,ye,D+s)],R1=P(k,yr,D/2),R2=P(l-k,yr,D/2),L=l/2.4;T1.quad(E[0],E[1],R2,R1,tigla,0,0,L,3);T1.quad(E[2],E[3],R1,R2,tigla,0,0,L,3);T1.tri(E[1],E[2],R2,tigla,[0,0,6,0,3,3]);T1.tri(E[3],E[0],R1,tigla,[0,0,6,0,3,3]);p.quad(E[0],E[1],E[2],E[3],rama,0,0,1,1);
 const yv=v=>ye+(v+s)/(D/2+s)*(yr-ye);for(const m of[8.4,l/2,l-8.4]){const h=3.2,v0=1.6,v1=D/2-.1,yb=yv(v0),yt=yb+1.05;Q(gri,m-h,m+h,yb-.05,yt,v0);for(let i=0;i<5;i++)Q(st2,m-h+.45+i*1.18,m-h+1.4+i*1.18,yb+.32,yt-.18,v0-.04);T1.quad(P(m-h-.35,yt,v0-.55),P(m+h+.35,yt,v0-.55),P(m+h+.35,yr+.12,v1),P(m-h-.35,yr+.12,v1),tigla,0,0,3,2);for(const e of[-h,h])p.tri(P(m+e,yb,v0),P(m+e,yt,v0),P(m+e,yr,v1),gri)}
 // intrarea: trepte, uși de sticlă, copertină cu numele
 const c=11*w,hw=3.3;for(let i=0;i<6;i++)box(C('#b9b6ae'),c-hw+.5,c+hw-.5,-.1,y0-i*.16,-1.6-(i+1)*.34,-1.6-i*.34);box(C('#c4c1b8'),c-hw,c+hw,-.1,y0,-1.6,0);for(const e of[-1,1])box(alb,c+e*hw-.13,c+e*hw+.13,-.1,y0+.75,-3.3,-.2);for(const e of[-2.1,-.7,.7,2.1]){Q(rama,c+e-.66,c+e+.66,y0,y0+2.55,-.06);Q(st2,c+e-.56,c+e+.56,y0+.1,y0+2.45,-.09)}
 box(alb,c-hw-.2,c+hw+.2,y0+2.95,y0+3.75,-3.1,-.1);for(const e of[-1,1])box(alb,c+e*(hw-.2)-.14,c+e*(hw-.2)+.14,y0,y0+2.95,-2.9,-2.62);const F=P(c-hw,0,-3.16),F2=P(c+hw,0,-3.16),yy=by+y0;addSign('PRIMĂRIA ORAȘULUI TÂRGU NEAMȚ','#e9eae6','#1f3f93',[[F[0],yy+3.02,F[2]],[F2[0],yy+3.02,F2[2]],[F2[0],yy+3.68,F2[2]],[F[0],yy+3.68,F[2]]],1);signs[signs.length-1].ar=6.6/.66;
 for(const[e,q]of[[-1,1],[1,0]]){const m=P(c+e*(hw+.1),y0+4.0,-3.0);flagAt(m[0],m[1]-by+by,m[2],1.1,.75)}
 // corpul din spate, mai simplu
 edge.forEach((e,i)=>{const m=e.P(e.l/2,0,0),v=(m[0]-a.x)*nx+(m[2]-a.z)*nz;if(v<D-1.5)return;const nb=Math.max(1,Math.round(e.l/3));B.public.wall(e.P(0,-3),e.P(e.l,-3),e.P(e.l,9),e.P(0,9),C('#b8b49a'),0,-1,nb,3,.8)});for(const f of faces(r))B.gravel.tri(...f.map(i=>[r[i].x,by+9,r[i].z]),C('#84878a'));
 return{h:by+yr,sh:by+H1}}
/* ================= BENZINĂRIA MOL DE LÂNGĂ CEAS, după fotografii =================
   Clădire gri cu etaj și mansardă, acoperiș albastru într-o apă cu fronton de sticlă, balcoane verzi; în față copertina verde, pe patru stâlpi. */
const MOLA={x:-68.4,z:-92.7},MOLT={x:.2992,z:-.9542};
const molP=(u,v)=>({x:MOLA.x+MOLT.x*u-MOLT.z*v,z:MOLA.z+MOLT.z*u+MOLT.x*v});
function molB(B,PX){const y0=G(MOLA.x,MOLA.z),p=B.plain,T=B.tile,P=(u,y,v)=>{const q=molP(u,v);return[q.x,y0+y,q.z]},A=Math.atan2(MOLT.x,MOLT.z);
 const q4=(b,c,a,d,e,f,s,t)=>b.quad(a,d,e,f,c,0,0,s||1,t||1),
  F=(c,u0,u1,a,b,v)=>q4(p,c,P(u0,a,v),P(u1,a,v),P(u1,b,v),P(u0,b,v)),N=(c,v0,v1,a,b,u)=>q4(p,c,P(u,a,v0),P(u,a,v1),P(u,b,v1),P(u,b,v0)),O=(c,u0,u1,v0,v1,y)=>q4(p,c,P(u0,y,v0),P(u1,y,v0),P(u1,y,v1),P(u0,y,v1)),
  bx=(c,u0,u1,a,b,v0,v1)=>{F(c,u0,u1,a,b,v0);F(c,u0,u1,a,b,v1);N(c,v0,v1,a,b,u0);N(c,v0,v1,a,b,u1);O(c,u0,u1,v0,v1,a);O(c,u0,u1,v0,v1,b)};
 const gri=C('#a19f9a'),gr2=C('#8b8a87'),alb=C('#e3e4e1'),alba=C('#1f5fc4'),verde=C('#12894a'),lime=C('#8fc31f'),ros=C('#d8462a'),st=C('#5f7c92'),st2=C('#8fb0c4'),negru=C('#15191d'),rama=C('#e6e7e5'),bal=C('#1f7a58'),beton=C('#a5a39c');
 // geam cu ramă albă, în fațadă sau pe latura de nord
 const gF=(u0,u1,a,b,v,k=2,s)=>{F(rama,u0-.07,u1+.07,a-.07,b+.07,v+.03);const w=(u1-u0)/k;for(let i=0;i<k;i++)F(i%2?st:s||st2,u0+i*w+.04,u0+(i+1)*w-.04,a,b,v+.06)},gN=(v0,v1,a,b,u,k=2)=>{N(rama,v0-.07,v1+.07,a-.07,b+.07,u+.03);const w=(v1-v0)/k;for(let i=0;i<k;i++)N(i%2?st:st2,v0+i*w+.04,v0+(i+1)*w-.04,a,b,u+.06)};
 // corpul
 const D=-13.6;F(gri,0,16,3.3,9.2,0);F(gri,0,16,-1,9.2,D);N(gri,D,0,-1,9.2,0);N(gri,D,0,-1,9.2,16);
 // parterul: vitrină întunecată, retrasă sub copertină
 F(gr2,0,5.2,-1,3.3,0);F(negru,5.2,16,.0,3.3,-.35);O(gr2,5.2,16,-.35,0,3.3);for(let i=0;i<7;i++){const u=5.35+i*1.52,d=i===2;F(rama,u,u+1.44,d?.02:.55,2.35,-.31);F(d?C('#2f3f4a'):C('#3d5261'),u+.06,u+1.38,d?.05:.62,2.28,-.28);F(C('#2c3a45'),u+.03,u+1.41,2.45,3.22,-.3);if(!d)F(C('#74736f'),u,u+1.44,0,.55,-.3)}
 F(verde,7.6,10.6,2.5,3.12,.02);{const a=P(7.6,2.5,.06),b=P(10.6,2.5,.06),c=P(10.6,3.12,.06),d=P(7.6,3.12,.06);addSign('SHOP','#12894a','#ffffff',[a,b,c,d],MOLS);signs[signs.length-1].ar=4.8}
 // rafturi și jardiniere în fața vitrinei
 bx(C('#c23a2c'),5.6,6.2,0,1.5,.15,.6);bx(C('#7a3327'),10.9,12.5,0,.55,.1,.55);bx(C('#7a3327'),13.2,14.8,0,.55,.1,.55);for(const[u,k]of[[11.3,1],[11.9,2],[13.6,3],[14.3,4]]){const q=molP(u,.32);BALF.push({x:q.x,z:q.z,yy:y0+.72})}
 // nivelul 1 și 2
 gF(8.6,10.6,6.35,7.95,0,3);gF(11.5,13.7,6.35,7.95,0,3);gF(1.6,3.6,6.35,7.95,0,2);gF(8.4,10.9,8.75,10.5,0,3);gF(12,13.1,8.75,10.55,0,1);
 // latura de nord: ferestre pe trei niveluri
 for(const[a,b]of[[.75,2.6],[4.1,5.7],[7.0,8.5]]){gN(-3.2,-1.6,a,b,16);if(a>1)gN(-6.2,-5.2,a,b,16,1)}for(const v of[-5.6,-8.4,-10.2])gN(v,v+1.2,.15,2.45,16,1);for(const y of[4.05,7.0]){gN(-11.6,-10.3,y-.3,y+1.6,16,2);gN(-9.4,-8.5,y+.1,y+1.6,16,1)}
 // partea din spate, mai înaltă
 N(gri,D,-6.4,9.2,11.35,16);F(gri,6,16,9.2,12.6,-6.4);F(gri,6,16,9.2,12.6,D);gN(-11.8,-10.2,9.6,11.1,16,2);gN(-9.2,-8.2,9.6,11.1,16,1);
 // balcoanele cu balustradă verde
 const balF=(u0,u1,y,d)=>{bx(C('#b7b5af'),u0,u1,y-.18,y,0,d);for(let i=0;i<4;i++){const a=y+.18+i*.24;bx(bal,u0,u1,a,a+.11,d-.05,d);for(const u of[u0,u1])bx(bal,u-.025,u+.025,a,a+.11,0,d)}for(let u=u0;u<=u1+.01;u+=(u1-u0)/5)bx(bal,u-.03,u+.03,y,y+1.02,d-.07,d-.02)},
  balN=(v0,v1,y,d)=>{bx(C('#b7b5af'),16,16+d,y-.18,y,v0,v1);for(let i=0;i<4;i++){const a=y+.18+i*.24;bx(bal,16+d-.05,16+d,a,a+.11,v0,v1);for(const v of[v0,v1])bx(bal,16,16+d,a,a+.11,v-.025,v+.025)}for(let v=v0;v<=v1+.01;v+=(v1-v0)/4)bx(bal,16+d-.07,16+d-.02,y,y+1.02,v-.03,v+.03)};
 balF(7.4,14.9,8.6,1.15);balN(-12,-7.9,3.6,1.15);balN(-12,-7.9,6.6,1.15);balN(-12,-7.9,9.3,1.15);
 // frontonul: perete triunghiular, sticlă sus, bare albe
 const yr=u=>15-(u-6)*.575;for(const v of[0,-6.4])p.tri(P(6,9.2,v),P(16,9.2,v),P(6,15,v),gri);N(gri,-6.4,0,9.2,15,6);
 {const v=.05,a=6.25,e=11.55,yb=11.55;p.tri(P(a,yb,v),P(e,yb,v),P(a,yr(a)-.25,v),st2);for(const u of[6.25,7.55,8.85,10.15])F(rama,u-.05,u+.05,yb,yr(u)-.2,v+.04);for(const y of[11.55,12.55,13.55]){const w=6+(15-y-.25)/.575;F(rama,a,Math.max(a+.2,w),y-.05,y+.05,v+.04)}q4(p,rama,P(a,yr(a)-.3,v+.05),P(e,yr(e)-.3,v+.05),P(e,yr(e)-.12,v+.05),P(a,yr(a)-.12,v+.05))}
 // acoperișurile albastre
 const slab=(u0,a,u1,b,v0,v1)=>{q4(T,alba,P(u0,a,v1),P(u1,b,v1),P(u1,b,v0),P(u0,a,v0),6,4);q4(p,C('#c9ccce'),P(u0,a-.24,v1),P(u1,b-.24,v1),P(u1,b-.24,v0),P(u0,a-.24,v0));for(const v of[v0,v1])q4(p,alba,P(u0,a-.24,v),P(u1,b-.24,v),P(u1,b,v),P(u0,a,v));for(const[u,y]of[[u0,a],[u1,b]])N(alba,v0,v1,y-.24,y,u)};
 slab(5.6,15.45,17.1,8.84,-6.6,.95);slab(5.6,13.9,17.7,11.45,-14.4,-6.2);N(gri,D,-6.4,9.2,13.7,6);
 q4(T,alba,P(-.6,8.95,.7),P(5.9,8.95,.7),P(5.9,12.3,-6.8),P(-.6,12.3,-6.8),4,4);q4(T,alba,P(-.6,8.95,-14.3),P(5.9,8.95,-14.3),P(5.9,12.3,-6.8),P(-.6,12.3,-6.8),4,4);p.tri(P(0,9.1,0),P(0,9.1,D),P(0,12.15,-6.8),gri);F(alb,-.6,5.9,8.75,8.97,.7);
 for(const u of[1.6,3.8]){const f=v=>8.95+(.7-v)*.4467+.06;q4(p,negru,P(u,f(-2.2),-2.2),P(u+.8,f(-2.2),-2.2),P(u+.8,f(-3.4),-3.4),P(u,f(-3.4),-3.4))}
 {const a=P(6.4,15.2,-3);prism(p,a[0],a[2],6,0,a[1],a[1]+2.6,.03,.02,C('#8d9296'))}
 // copertina
 const u0=-5.4,u1=16.1,v1=9.6,yb=4.65,yt=5.85;O(C('#d5d5d0'),u0,u1,-.1,v1,yb);O(C('#8f9292'),u0,u1,-.1,v1,yt-.2);for(let i=0;i<4;i++)for(const v of[2.4,7.2])O(C('#f6f6ee'),-3+i*5.4,-2+i*5.4,v-.25,v+.25,yb-.02);
 for(let i=1;i<9;i++)O(C('#b9b9b4'),u0+i*2.4-.02,u0+i*2.4+.02,0,v1,yb-.01);
 F(verde,u0,u1,yb,yt,v1);N(verde,-.1,v1,yb,yt,u1);N(verde,-.1,v1,yb,yt,u0);F(verde,u0,0,yb,yt,-.1);
 const fr=(k,a,b,y,z,h,c)=>k?N(c,v1-b,v1-a,y,z,u1+h):F(c,a,b,y,z,v1+h);F(ros,u0,8,yb+.14,yb+.2,v1+.03);N(ros,.2,v1,yb+.14,yb+.2,u0-.03);
 // valul verde deschis cu umbră albă: pe fațadă și pe latura de nord
 const val=(k,a,b,sg)=>{const n=16,X=(t,y,h)=>{const m=a+(b-a)*t;return k?P(u1+h,y,v1-m):P(m,y,v1+h)};for(let i=0;i<n;i++){const t=i/n,s=(i+1)/n,j=q=>yt-.1-.98*Math.pow(q,.62),w=q=>yt-.1-1.0*Math.pow(q,.36)*(1-.25*q);q4(p,C('#eef2ea'),X(t,Math.min(j(t),w(t)),.04),X(s,Math.min(j(s),w(s)),.04),X(s,yt-.08,.04),X(t,yt-.08,.04));q4(p,lime,X(t,yt-.1-.80*Math.pow(t,.9),.07),X(s,yt-.1-.80*Math.pow(s,.9),.07),X(s,yt-.06,.07),X(t,yt-.06,.07))}};
 val(0,4.6,12.1);val(1,9.0,4.4);F(lime,15.0,u1+.08,yb+.06,yt-.03,v1+.08);N(lime,v1-1.1,v1+.08,yb+.06,yt-.03,u1+.08);
 {const s=[P(12.5,yb+.12,v1+.1),P(14.8,yb+.12,v1+.1),P(14.8,yt-.1,v1+.1),P(12.5,yt-.1,v1+.1)];addSign('MOL','#12894a','#ffffff',s,MOLS);signs[signs.length-1].ar=2.3/.98;const r=[P(u1+.1,yb+.12,v1-1.4),P(u1+.1,yb+.12,v1-3.7),P(u1+.1,yt-.1,v1-3.7),P(u1+.1,yt-.1,v1-1.4)];addSign('MOL','#12894a','#ffffff',r,MOLS);signs[signs.length-1].ar=2.3/.98}
 // stâlpii și pompele, pe insule de beton
 [-2.6,3,8.8,14.4].forEach((u,i)=>{const v=4.7;bx(beton,u-2.1,u+2.1,-.1,.16,v-.62,v+.62);bx(gr2,u-.34,u+.34,0,yb,v-.3,v+.3);F(C('#e3c21e'),u-.12,u+.12,1.5,2.1,v+.31);const c=molP(u,v);addPole({x:c.x,z:c.z,r:.5});
  const e=i%2?1.25:-1.25,w=u+e;bx(C('#2a2e33'),w-.5,w+.5,.16,1.95,v-.28,v+.28);for(const s of[-1,1]){F(C('#e8901c'),w-.44,w+.44,.24,.92,v+s*.30);F(C('#dfe5e6'),w-.40,w+.10,1.42,1.82,v+s*.30);F(C('#c4d23a'),w+.16,w+.42,1.42,1.82,v+s*.30);for(let k=0;k<4;k++)bx([C('#1d8a45'),C('#c23a2c'),C('#1b1d20'),C('#d9b21e')][k],w-.38+k*.22,w-.28+k*.22,1.0,1.32,v+s*.30,v+s*.40)}
  bx(C('#17191c'),w-.95,w+.75,2.55,3.05,v-.05,v+.05);bx(C('#cf2f35'),w-.86,w-.56,2.66,2.94,v-.08,v+.08);const g=molP(w,v);addPole({x:g.x,z:g.z,r:.55});const n=[P(w+.35,2.6,v+.09),P(w+.7,2.6,v+.09),P(w+.7,3.0,v+.09),P(w+.35,3.0,v+.09)];addSign(String(4-i),'#cf2f35','#ffffff',n,MOLS);signs[signs.length-1].ar=.9;for(const s of[-1,1]){const h=molP(u-e*1.45,v+s*.0);prism(p,h.x,h.z,8,0,y0+.16,y0+.95,.16,.16,C('#c23a2c'),true)}});
 // semnele de pe stâlpul din colț
 {const c=(y,k)=>{F(C('#f2f2ee'),14.12,14.68,y-.28,y+.28,5.02);F(k,14.17,14.63,y-.23,y+.23,5.03)};c(3.9,C('#c4262b'));c(3.3,C('#c4262b'));c(2.7,C('#1c55a8'))}
 // totemul verde cu afișaj
 {const u=-10.4,v=8.6;for(let i=0;i<10;i++){const t=i/10,w=k=>.95+.28*Math.sin(k*2.6);bx(verde,u-.16,u+.16,t*4.9,(t+.1)*4.9,v-w(t),v+w(t+.05)*.75)}for(const s of[-1,1]){N(ros,v-.55,v+.4,4.1,4.55,u+s*.18);for(let k=0;k<4;k++){N(negru,v-.75,v+.65,3.35-k*.55,3.75-k*.55,u+s*.18);N([C('#ff5a3c'),C('#ff5a3c'),C('#57e06a'),C('#57e06a')][k],v-.1,v+.5,3.44-k*.55,3.66-k*.55,u+s*.20)}N(lime,v-.8,v+.7,.5,1.3,u+s*.18)}for(const k of[-.6,.2]){const c=molP(u,v+k);addPole({x:c.x,z:c.z,r:.45})}}
 // rezervorul de GPL, cu bare alb-roșii
 {const u=-9.6,v=-4.6;for(let i=0;i<16;i++){const a=i/16*6.2832,b=(i+1)/16*6.2832,R=.72,X=(t,k)=>P(u-2.6+k*5.2,1.35+Math.sin(t)*R,v+Math.cos(t)*R);q4(p,Math.sin((a+b)/2)>.15||Math.sin((a+b)/2)<-.35?C('#e7e8e5'):C('#c4262b'),X(a,0),X(a,1),X(b,1),X(b,0));for(const k of[0,1])p.tri(X(a,k),X(b,k),P(u-2.6+k*5.2+(k?.25:-.25),1.35,v),C('#e7e8e5'))}for(const k of[-1.7,1.7])bx(beton,u+k-.2,u+k+.2,0,.75,v-.5,v+.5);const s=[P(u-.7,1.0,v+.78),P(u+.7,1.0,v+.78),P(u+.7,1.65,v+.78),P(u-.7,1.65,v+.78)];addSign('GPL','#ffffff','#1d8a45',s,MOLS);signs[signs.length-1].ar=2.1;
  for(let i=0;i<4;i++){const w=u-2.7+i*1.75;for(let k=0;k<4;k++){const c=k%2?C('#f0f0ec'):C('#c4262b');for(const e of[0,1.2])bx(c,w+e-.05,w+e+.05,k*.22,(k+1)*.22,v+1.75,v+1.85);bx(c,w+k*.3,w+(k+1)*.3,.86,.96,v+1.75,v+1.85)}}for(const k of[-2,-.7,.7,2]){const c=molP(u+k,v);addPole({x:c.x,z:c.z,r:.85})}bx(C('#dcdcd8'),u-2.6,u-.4,0,2.2,v-3.6,v-1.5)}
 // umbra copertinei
 PX.quad(P(u0,yt,0),P(u1,yt,0),P(u1,yt,v1),P(u0,yt,v1),C('#fff'),0,0,1,1);PX.quad(P(5.6,15.3,-6.4),P(17,8.8,-6.4),P(17,8.8,.9),P(5.6,15.3,.9),C('#fff'),0,0,1,1);p.quad(P(-.6,0,0),P(-.6,0,.01),P(-.5,0,.01),P(-.5,0,0),gri,0,0,1,1);
 return{cx:molP(8,-6.8).x,cz:molP(8,-6.8).z,h:y0+9.2,sh:y0+9.2,type:'mol'}}
const MOLS=-1;
/* platforma de beton, bordura dinspre stradă și două mașini la pompe */
function molCurte(B){const r=[[-14.5,10.6],[24,10.6],[24,-13],[16.2,-13],[16.2,0],[-4.5,0],[-4.5,-8.4],[-14.5,-8.4]].map(q=>molP(...q));const xs=r.map(p=>p.x),zs=r.map(p=>p.z);Object.assign(r,{x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),keep:1});hard.push(r);
 for(const[u,v,k,c]of[[-1.4,2.35,'golf4','#1f3358'],[13.2,2.35,'octcombi','#a9adb1']]){const q=molP(u,v);if(REAL[k]!==undefined)parked.push(Object.assign(newVeh(q.x,q.z,Math.atan2(MOLT.x,MOLT.z),REAL[k]),{col:C(c),on:0,taxi:0,mol:1}))}
 for(const[k,u,v,f,h]of[['telefon',-1.2,3.75,1.2,.3],['telefon',6.8,1.4,0,.7]]){const q=molP(u,v);molCurte.v=(molCurte.v||[]);molCurte.v.push({k,x:q.x,z:q.z,a:f,f,h})}}
/* curtea din față: pavaj roșcat, gard viu, catarge, panou de afișaj, brazi argintii și ghivece */
function primCurte(B,walk,trees,plain){const a=PRIM.a,b=PRIM.b,l=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,nx=-uz,nz=ux,Q=(u,v)=>({x:a.x+ux*u+nx*v,z:a.z+uz*u+nz*v}),A=Math.atan2(-nx,-nz);ribbon(walk,[Q(-1,-4.4),Q(l+1,-4.4)],8.4,.02,C('#a8685c'));
 for(const[u0,u1]of[[1,l*.55]])hedgeRun(Q(u0,-6.6),Q(u1,-6.6),1.05,HEDGE);for(const u of[l-1.2,l-3.4])trees.push({...Q(u,-2.6),kd:3,sz:.62,blue:1,isl:1});
 [l+.6,l-1.6,l-3.8].forEach((u,i)=>{const p=Q(u,-7.2);prism(B.plain,p.x,p.z,8,0,0,9.5,.07,.05,C('#dfe1e2'),true);addPole({x:p.x,z:p.z,r:.12});if(i<2)flagAt(p.x,8.2,p.z,1.7,1.1)});
 {const p=Q(l*.42,-8.2),q=Q(l*.42+2.4,-8.2);for(const e of[p,q]){box3(B.plain,e.x,e.z,.05,0,2.3,C('#e6e7e5'));addPole({x:e.x,z:e.z,r:.1})}const y=G(p.x,p.z);for(const s of[0,.06])B.plain.quad([p.x+nx*s,y+1,p.z+nz*s],[q.x+nx*s,y+1,q.z+nz*s],[q.x+nx*s,y+2.25,q.z+nz*s],[p.x+nx*s,y+2.25,p.z+nz*s],C(s?'#e6e7e5':'#4c8a55'),0,0,1,1)}
 for(const u of[l*.62,l*.66,l*.83,l*.87]){const p=Q(u,-4.6);prism(B.plain,p.x,p.z,10,0,0,.55,.24,.32,C('#d8d0b8'),true);addPole({x:p.x,z:p.z,r:.3});BALF.push({x:p.x,z:p.z,yy:G(p.x,p.z)+.62},{x:p.x+.12,z:p.z+.1,yy:G(p.x,p.z)+.6},{x:p.x-.12,z:p.z-.08,yy:G(p.x,p.z)+.6})}}
/* clădirea Trust Eftim: turn pătrat, lipit de bloc, cu geamuri între brâie de piatră și acoperiș în două ape */
/* Farmacia „Sf. Elena”, la parterul blocului M7, după poza din decembrie 2026: rame galbene, copertină, cruce verde, totem pe iarbă */
function farmaciaM7(B,trees){const S={x:-5.7,z:-271.8},T={x:-10.7,z:-245.1},l=Math.hypot(T.x-S.x,T.z-S.z),dx=(T.x-S.x)/l,dz=(T.z-S.z)/l,nx=-dz>0?-dz:dz,nz=-dz>0?dx:-dx,P=(u,v,y)=>[S.x+dx*u+nx*v,y,S.z+dz*u+nz*v],a=Math.atan2(nx,nz),G0=C('#e2a21a'),G1=C('#c98c12'),ST=C('#bdb7ab');
 if(!inBuilding({x:-12,z:-259}))return;
 const cut=(u0,u1,v0,v1,y0,y1,c)=>{const m=P((u0+u1)/2,(v0+v1)/2,0);rbox(B.plain,m[0],m[2],(u1-u0)/2,(v1-v0)/2,a,y0,y1,c)},gl=(u0,u1,v,y0,y1)=>B.glaz.quad(P(u0,v,y0),P(u1,v,y0),P(u1,v,y1),P(u0,v,y1),C('#ffffff'),0,0,(u1-u0)/1.6,1);
 const U0=8.2,U1=17.4,V=.55;cut(U0,U1,0,V,-.1,.42,C('#57504a'));cut(U0,U1,0,V-.04,.42,2.98,C('#20262a'));
 const n=9,w=(U1-U0)/n;for(let i=0;i<n;i++){const u=U0+i*w,us=i===2||i===3;gl(u+.05,u+w-.05,V+.005,us?.5:.95,2.35);gl(u+.05,u+w-.05,V+.005,2.45,2.92);if(!us)cut(u,u+w,V-.02,V+.03,.42,.88,i%4===0?C('#1f7a4a'):C('#d9dcda'))}
 for(let i=0;i<=n;i++){const u=U0+i*w;cut(u-.045,u+.045,V-.02,V+.07,.42,2.98,G0)}cut(U0,U1,V-.02,V+.06,2.36,2.44,G0);cut(U0,U1,V-.02,V+.08,2.92,3.0,G1);cut(U0-.5,U0,0,V+.02,.1,2.98,G0);cut(U1,U1+.35,0,V+.02,.1,2.98,G0);
 // treapta și rampa
 const d=U0+3*w;cut(d-1.1,d+1.1,V,V+1.15,-.1,.2,ST);cut(d-1.0,d+1.0,V,V+.6,.2,.38,ST);
 // firma și crucea luminoasă
 const sg=(t,bg,fg,q)=>{addSign(t,bg,fg,q,1);signs[signs.length-1].ar=5.2/.62},f=1.86,A=P(15.9,f,3.12),Z=P(10.7,f,3.12),up=p=>[p[0],p[1]+.62,p[2]],k=(Z[0]-A[0])*nz-(Z[2]-A[2])*nx;sg('Farmacia Sf. Elena','#f3f6f3','#13824a',k<0?[A,Z,up(Z),up(A)]:[Z,A,up(A),up(Z)]);
 {const u=U1+.1,L=atm(new THREE.MeshBasicMaterial({vertexColors:true}),'none'),g=[],b=(v,y,h,H,t,c)=>{const m=P(u,v,y),e=new THREE.BoxGeometry(h,H,t);e.rotateY(a+Math.PI/2);e.translate(m[0],m[1],m[2]);g.push([e,c])};b(1.95,3.75,.95,.34,.12,'#0c1511');b(1.95,3.75,.34,.95,.12,'#0c1511');for(const[h,H]of[[.89,.28],[.28,.89]])for(const t of[.13])b(1.95,3.75,h,H,t,'#1fdc62');for(const[h,H]of[[.77,.16],[.16,.77]])b(1.95,3.75,h,H,.135,'#0a3a1d');b(1.95,3.75,.10,.44,.14,'#34f07a');b(1.95,3.75,.44,.10,.14,'#34f07a');const m=new THREE.Mesh(mergeGeo(g),L);scene.add(m);cut(u-.03,u+.03,.1,1.5,3.72,3.78,C('#23282b'))}
 // totemul de pe iarbă: alb, cu verde, bandă portocalie jos
 {const x=6.1,z=-262.0,q=P(0,0,0),h=.4,al=C('#f1f2ee'),vr=C('#157a43'),A=(u,v)=>({x:x+dx*u+nx*v,z:z+dz*u+nz*v}),H=Math.atan2(dx,dz),bx=(u,v,hu,hv,y0,y1,c)=>{const p=A(u,v);rbox(B.plain,p.x,p.z,hv,hu,H,y0,y1,c)};bx(0,0,.13,.55,-.1,2.55,al);bx(0,0,.14,.56,-.1,.22,vr);bx(0,0,.137,.553,.22,.82,C('#e08a1e'));bx(0,0,.14,.56,2.42,2.56,C('#d99a2b'));for(const s of[1,-1]){bx(s*.135,0,.012,.10,1.05,1.8,vr);bx(s*.135,0,.012,.34,1.32,1.54,vr);for(const y of[2.12,2.2])bx(s*.135,0,.01,.40,y,y+.05,vr)}
  addBuilding([[-.14,-.56],[.14,-.56],[.14,.56],[-.14,.56]].map(p=>A(...p)))}
 // copacii din poză: pinul de lângă trecere, copacul mare, mestecenii
 for(const[z,k,o]of[[-265.4,1.9,{kd:3,sz:.62}],[-255.4,1.7,{kd:0,sz:1.35,small:1}],[-250.4,2.2,{kd:1,sz:1.2,small:1}],[-245.6,2.0,{kd:7,sz:1.1,small:1}]]){const q=VBV.reduce((b,p)=>Math.abs(p[3]-z)<Math.abs(b[3]-z)?p:b,VBV[0]);if(!q)break;const t=k/Math.hypot(q[0]-q[2],q[1]-q[3]),p={x:q[2]+(q[0]-q[2])*t,z:q[3]+(q[1]-q[3])*t};if(!onRoad(p,.3)&&!inBuilding(p))trees.push({...p,...o,isl:1})}}
function glassTower(B){if(!GEO)return;const b=inBuilding({x:-2.4,z:-292});if(!b)return;const r=b.r,n=r.length;let e=null;r.forEach((p,i)=>{const q=r[(i+1)%n],l=Math.hypot(q.x-p.x,q.z-p.z),m={x:(p.x+q.x)/2,z:(p.z+q.z)/2};let nx=(q.z-p.z)/l,nz=-(q.x-p.x)/l;if(inside({x:m.x+nx*.4,z:m.z+nz*.4},r)){nx=-nx;nz=-nz}if(nx>.6&&(!e||l>e.l)){const S=p.z>q.z?p:q,T=S===p?q:p;e={l,nx,nz,S,dx:(T.x-S.x)/l,dz:(T.z-S.z)/l}}});if(!e)return;
 const W=2.45,D=1.5,c={x:e.S.x+e.dx*(W+.15)+e.nx*(D-.25),z:e.S.z+e.dz*(W+.15)+e.nz*(D-.25)},a=Math.atan2(e.nx,e.nz),pt=C('#b3a48d'),pt2=C('#9d8f7a'),H=17,P=(u,v,y)=>[c.x+e.dx*u+e.nx*v,y,c.z+e.dz*u+e.nz*v];
 rbox(B.plain,c.x,c.z,W-.12,D-.12,a,-.5,H,C('#22282d'));rbox(B.plain,c.x,c.z,W,D,a,-.5,2.5,pt);
 for(let k=0;k<5;k++){const y=2.5+k*2.95,g0=y,g1=y+1.95;for(const[u0,v0,u1,v1]of[[-W,D,W,D],[-W,-D,-W,D],[W,D,W,-D]]){B.glaz.quad(P(u0,v0,g0),P(u1,v1,g0),P(u1,v1,g1),P(u0,v0,g1),C('#ffffff'),0,0,Math.hypot(u1-u0,v1-v0)/2.4,1);const N=u0===-W&&u1===W?3:2;for(let j=0;j<=N;j++){const t=j/N,p=P(u0+(u1-u0)*t,v0+(v1-v0)*t,0);rbox(B.plain,p[0],p[2],.05,.05,a,g0,g1,C('#d9dbd9'))}}
  rbox(B.plain,c.x,c.z,W+.06,D+.06,a,g1,Math.min(H,g1+1),k%2?pt2:pt)}
 // frontonul cu geam și cele două ape
 {const R=C('#5a4336'),y0=H-.1,y1=H+2.2,o=.65,q=(A,E)=>B.tile.quad(A[0],A[1],A[2],A[3],R,0,0,3,2);for(const s of[1,-1]){const f=D+o,w=W+o;q([P(s*w,f,y0-.35),P(s*w,-D-1.4,y0-.35),P(0,-D-1.4,y1),P(0,f,y1)])}B.plain.tri(P(-W,D-.05,y0),P(W,D-.05,y0),P(0,D-.05,y1-.25),C('#2b343b'));B.plain.quad(P(-W-o,D+o,y0-.55),P(0,D+o,y1-.2),P(0,D+o,y1),P(-W-o,D+o,y0-.35),C('#3f3028'),0,0,1,1);B.plain.quad(P(W+o,D+o,y0-.55),P(0,D+o,y1-.2),P(0,D+o,y1),P(W+o,D+o,y0-.35),C('#3f3028'),0,0,1,1)}
 addBuilding([[-W,-D],[W,-D],[W,D],[-W,D]].map(([u,v])=>({x:c.x+e.dx*u+e.nx*v,z:c.z+e.dz*u+e.nz*v})));buildings[buildings.length-1].r.valH=H+2;
 const f=D+.14;[['EFTIM','#3f7fae','#ffffff',10.25,1.15],['CAFE BAR XXL','#1c1b20','#e05a4a',7.3,.9],['SALĂ JOCURI','#242227','#e6c45a',5.95,.95],['MILENIUM','#1f56b0','#ffffff',4.45,.95]].forEach(([t,bg,fg,y,k])=>{const s=[P(2.3,f,y),P(-2.3,f,y),P(-2.3,f,y+k),P(2.3,f,y+k)],sg=(s[1][0]-s[0][0])*e.nz-(s[1][2]-s[0][2])*e.nx;const Q=sg<0?s:[s[1],s[0],s[3],s[2]];addSign(t,bg,fg,Q,1);signs[signs.length-1].ar=4.6/k})}
let boulW=[];const nearBoul=(x,z,d)=>boulW.some(w=>w.g.some((p,i)=>{if(!i)return false;const q=closest({x,z},w.g[i-1],p);return Math.hypot(q.x-x,q.z-z)<d}));
function cityTex(){const T=streetTex();if(T.balcW)return T;
 const pane=(g,fr,cur)=>{g.fillStyle=fr;g.fillRect(0,0,128,128);for(let i=0;i<4;i++){const x=3+i*31.5;GL.push([x,6,28,116]);const gr=g.createLinearGradient(x,0,x+20,128);gr.addColorStop(0,'#8497a6');gr.addColorStop(.5,'#4d5d6b');gr.addColorStop(1,'#2a343e');g.fillStyle=gr;g.fillRect(x,6,28,116);const c=rnd(i,cur);if(c>.35){g.fillStyle=`rgba(236,232,220,${.35+c*.4})`;g.fillRect(x,6,28,116);g.fillStyle='rgba(120,120,115,.22)';for(let j=0;j<6;j++)g.fillRect(x+j*5,6,1.6,116)}if(c<.2){g.fillStyle='rgba(20,24,28,.6)';g.fillRect(x+4,20,20,100)}}g.fillStyle=fr;g.fillRect(0,34,128,3)};
 T.balcW=facade(g=>pane(g,'#f4f3ef',3));T.balcW2=facade(g=>pane(g,'#f0efe9',11));T.balcB=facade(g=>pane(g,'#6b4024',5));T.balcM=facade(g=>{pane(g,'#7f8a86',8);g.fillStyle='#7f8a86';g.fillRect(0,64,128,3);for(let i=0;i<8;i++)g.fillRect(i*16,0,2,128)});
 T.blockS=facade(g=>{old(g);glass(g,48,34,32,42)});
 const br=g=>{for(let r=0;r<21;r++)for(let c=0;c<9;c++){const k=.72+rnd(r,c)*.4;g.fillStyle=`rgb(${Math.min(255,235*k)},${Math.min(255,226*k)},${Math.min(255,220*k)})`;g.fillRect(c*16-(r%2)*8+.6,r*6.1+.6,14.8,5)}g.fillStyle='rgba(30,25,20,.10)';for(let i=0;i<9;i++)g.fillRect(rnd(i,3)*120,0,6,128)};
 T.brick=facade(br);T.brickW=facade(g=>{br(g);glass(g,46,34,36,46)});
 T.panel=facade(g=>{g.fillStyle='rgba(60,65,72,.30)';for(let y=0;y<128;y+=21.3)g.fillRect(0,y,128,1.5);g.fillRect(0,0,1.5,128)});
 T.shop2=facade(g=>{g.fillStyle='#2c3036';g.fillRect(2,24,124,104);glass(g,8,40,40,82);glass(g,54,34,26,94);glass(g,86,40,34,82);g.fillStyle='rgba(225,220,208,.42)';g.fillRect(12,86,32,34);g.fillStyle='rgba(170,70,55,.5)';g.fillRect(12,104,32,16);g.fillStyle='rgba(215,212,200,.4)';g.fillRect(92,54,22,28)});
 T.leafy=tex(128,128,g=>{g.fillStyle='#2f4a26';g.fillRect(0,0,128,128);for(let i=0;i<900;i++){const k=.5+rnd(i,9)*.8;g.fillStyle=`rgb(${66*k},${104*k},${44*k})`;g.beginPath();g.ellipse(rnd(i,1)*128,rnd(2,i)*128,3.4,2,rnd(i,4)*6,0,7);g.fill()}});
 T.arr=tex(128,128,g=>{g.clearRect(0,0,128,128);g.fillStyle='#fff';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle='#1450a8';g.beginPath();g.arc(64,64,57,0,7);g.fill();g.strokeStyle=g.fillStyle='#fff';g.lineWidth=11;for(let i=0;i<3;i++){const a=i*2.094;g.beginPath();g.arc(64,64,33,a,a+1.35);g.stroke();const b=a-.12,x=64+Math.cos(b)*33,y=64+Math.sin(b)*33;g.save();g.translate(x,y);g.rotate(b);g.beginPath();g.moveTo(-15,8);g.lineTo(15,8);g.lineTo(0,-13);g.fill();g.restore()}});
 Object.assign(T,{asphalt:timg('asfalt'),paver:timg('pavaj'),stoneW:timg('piatra'),grass:timg('iarba')});for(const k of[1,2]){const t=T['vit'+k]=timg('vitrine'+k),w=1024,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(TX['vitrine'+k],0,0);const d=g.getImageData(0,0,w,h),r=g.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){const v=d.data[i+3]<230;r.data[i]=255;r.data[i+1]=v?20:200;r.data[i+2]=v?70:0;r.data[i+3]=255}g.putImageData(r,0,0);const q=new THREE.CanvasTexture(c);q.wrapS=q.wrapT=THREE.RepeatWrapping;t.rou=q;t.nor=FLATN||(FLATN=(()=>{const n=tex(4,4,g=>{g.fillStyle='rgb(128,128,255)';g.fillRect(0,0,4,4)});n.encoding=THREE.LinearEncoding;return n})())}
 ATM.aP.value=timg('tencuiala',1);T.foot=tex(8,64,g=>{const q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,'rgba(0,0,0,.62)');q.addColorStop(.35,'rgba(0,0,0,.24)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,8,64)});T.foot.wrapT=THREE.ClampToEdgeWrapping;return T}
let FLATN=null,BALF=[];
const PALB=[['#9d9585','#bdb7aa'],['#989080','#938d81'],['#8f8b81','#c6c2b8'],['#a39780','#a0988a'],['#938b7b','#b3a68a'],['#9c988f','#88837a']],RENO=[['#b9a79c','#4a3732'],['#cbc4b0','#57604e'],['#c9bfab','#6f553f'],['#d4cfc6','#77767c'],['#cabfa8','#6b4a40']];
/* un bloc vechi: ferestre pe rânduri, balcoane închise fiecare altfel, capete de cărămidă, copertine peste magazine */
function blockB(B,edge,r,o){
 const{by,h,floors,k,k2,area,cx,cz,shops,name,sp}=o,n=edge.length,boul=nearBoul(cx,cz,48),long=Math.max(...edge.map(e=>e.l)),reno=!sp&&k2>.84,white=C('#ffffff'),pal=reno?RENO[Math.floor(k*5)%5]:PALB[Math.floor(k*6)%6],wall=o.col||C(pal[0]),par=C(sp?sp.b:pal[1]).multiplyScalar(sp?.8:1),fh=(h-3.3)/Math.max(1,floors-1),aw=[],per=k>.5?5:4,off=Math.floor(k2*7);
 const old1=['#ddd9cd','#cfc8b7','#b3ab9c','#e6e3da','#b9a98c','#a79d8d'].map(C);
 edge.forEach((e,i)=>{const{l,P}=e;if(l<.05)return;const nb=Math.max(1,Math.round(l/3.05)),w=l/nb,mid=P(l/2,0,9),far=P(l/2,0,17),rd=roadAt({x:mid[0],z:mid[2]})||roadAt({x:far[0],z:far[2]}),face=!!(rd&&rd.d<9&&(boul?rd.s.w>9||rd.s.off<2.6&&rd.s.w>16:true));
  if(sp&&sp.dec&&l>6&&l<13&&h>6){const a=C('#ddd6c4'),m=C('#c0b8a3');for(let f=0;f<floors;f++){const y=f?3.3+(f-1)*fh:.5,H1=f?fh:2.8;B.plain.quad(P(0,y+H1-.05,.04),P(l,y+H1-.05,.04),P(l,y+H1+.03,.04),P(0,y+H1+.03,.04),C('#8f8878'),0,0,1,1);const k=5,q=l/k;for(let j=0;j<k;j++){const u=j*q+.25;for(const[u0,u1,v0,v1,c]of[[0,.28,.1,.92,a],[.28,.78,.72,.92,a],[.28,.62,.42,.56,a],[.62,.8,.1,.56,m],[.42,.54,.1,.36,m]])B.plain.quad(P(u+u0*q*.9,y+v0*H1,.06),P(u+u1*q*.9,y+v0*H1,.06),P(u+u1*q*.9,y+v1*H1,.06),P(u+u0*q*.9,y+v1*H1,.06),c,0,0,1,1)}}for(const u of[.12,l-.12])B.plain.quad(P(u-.12,0,.07),P(u+.12,0,.07),P(u+.12,h,.07),P(u-.12,h,.07),C('#a4452f'),0,0,1,1)}
  const groundH=Math.min(3.3,h),shopE=shops&&l>5&&!!rd&&rd.d<13&&(CLASS[rd.s.cls]||0)>=3;
  // capăt de bloc: cărămidă cu centuri de beton la fiecare etaj
  if((sp?sp.e==='brick':!reno&&k>.3)&&l>6&&l<15.5&&long>l*1.25&&h>6){const q=Math.max(2,Math.round(l/3)),bc=C('#8c6453');for(let j=0;j<q;j++){const s=j*l/q,t=(j+1)*l/q,win=q>2?j===1:j===0;(win?B.brickW:B.brick).wall(P(s,0),P(t,0),P(t,h),P(s,h),bc,j,0,j+1,floors,.8)}
   for(let f=1;f<=floors;f++){const y=Math.min(h-.32,3.3+(f-1)*fh-.16);B.plain.quad(P(0,y,.05),P(l,y,.05),P(l,y+.32,.05),P(0,y+.32,.05),C('#b0a99b'),0,0,1,1)}
  }else{
   const balc=j=>l>8&&((j+off)%per<2)&&j+0<nb;
   if(shopE){ // parter comercial, împărțit pe magazine
    for(let j=0;j<nb;j+=2){const m=Math.min(2,nb-j),c=C(['#e9e6df','#c9c4ba','#8f4a3a','#d9d3c5','#5e6166','#e3d6b8','#b7bdc2'][Math.floor(rnd(e.p.x+j,e.p.z)*7)]);const bq=Math.floor(rnd(e.p.z+j,e.p.x)*4);(rnd(j,e.p.x)>.45?B.vit2:B.vit1).wall(P(j*w,0,.02),P((j+m)*w,0,.02),P((j+m)*w,groundH,.02),P(j*w,groundH,.02),C('#ffffff').lerp(c,.25),bq/4,0,(bq+m)/4,1,.8)}
    if(rnd(e.p.x,i)>.3&&!reno||boul&&rnd(i,e.p.z)>.45){aw[i]=1;const ac=C(sp&&sp.a?sp.a:rnd(e.p.z,2)>.4?'#3f302d':'#532f28').multiplyScalar(sp&&sp.a?.55:1),D=1.7;B.tile.quad(P(-.1,3.02,D),P(l+.1,3.02,D),P(l+.1,3.95,.04),P(-.1,3.95,.04),ac,0,0,l/2,1.4);B.plain.quad(P(-.1,3.0,D),P(l+.1,3.0,D),P(l+.1,3.0,.04),P(-.1,3.0,.04),C('#6d6258'),0,0,1,1);for(const s of[-.1,l+.1])B.plain.tri(P(s,3.0,D),P(s,3.0,.04),P(s,3.95,.04),C('#5a4a42'),[0,0,1,0,1,1])}
   }else{main(0,groundH,0,1);if(l>12)for(let s=6;s<l-3;s+=18){B.plain.quad(P(s,0,.07),P(s+1.5,0,.07),P(s+1.5,2.3,.07),P(s,2.3,.07),C('#4b3a30'),0,0,1,1);B.plain.quad(P(s-.5,2.6,1.3),P(s+2,2.6,1.3),P(s+2,2.75,.05),P(s-.5,2.75,.05),C('#8f8a80'),0,0,1,1)}}
   if(h>groundH+1)main(groundH,h,1,floors);
   function main(y0,y1,v0,v1){let j=0;while(j<nb){const t=balc(j)?0:(rnd(j*7+off,k)>.68?1:0);let m=1;while(j+m<nb&&(balc(j+m)?0:(rnd((j+m)*7+off,k)>.68?1:0))===t)m++;const b=t?B.blockS:B.block;v0?b.quad(P(j*w,y0),P((j+m)*w,y0),P((j+m)*w,y1),P(j*w,y1),wall,0,0,m,v1-v0):b.wall(P(j*w,y0),P((j+m)*w,y0),P((j+m)*w,y1),P(j*w,y1),wall,0,0,m,1,.7);j+=m}}
   // etaj cu etaj: balcoane ieșite, cu colțurile tăiate
   for(let j=0;j<nb;j++){if(!balc(j)||balc(j-1)&&j%per&&j>0&&balc(j-1)&&!(((j-1+off)%per)===1))continue;const m=balc(j+1)&&((j+off)%per)===0?2:1;if((j+off)%per===1&&j>0)continue;const a=j*w+.12,b=(j+m)*w-.12,D=1.15,s=m>1?.5:.18;
    for(let f=0;f<floors-1;f++){const y=groundH+f*fh+.02,rr=rnd(e.p.x+j*3.3,e.p.z+f*5.1),pc=reno?par:rr>(sp?.86:.55)?old1[Math.floor(rnd(f+j,e.p.x)*6)]:par,g=reno?(rr>.08?1:0):rr<.10?0:rr<.62?1:rr<.78?2:rr<.92?3:4,G1=[null,B.balcW,B.balcB,B.balcM,B.balcW2][g],top=y+fh-.14,ph=1.02;
     const F=[[P(a,0,0),P(a+s,0,D)],[P(a+s,0,D),P(b-s,0,D)],[P(b-s,0,D),P(b,0,0)]].map(q=>q.map(p=>[p[0],p[2]]));
     F.forEach(([p,q],z)=>{B.plain.quad([p[0],by+y,p[1]],[q[0],by+y,q[1]],[q[0],by+y+ph,q[1]],[p[0],by+y+ph,p[1]],pc,0,0,1,1);if(G1)G1.quad([p[0],by+y+ph,p[1]],[q[0],by+y+ph,q[1]],[q[0],by+top,q[1]],[p[0],by+top,p[1]],white,0,0,z===1?m:.35,1)});
     const slab=(yy,c)=>B.plain.quad([F[0][0][0],by+yy,F[0][0][1]],[F[1][0][0],by+yy,F[1][0][1]],[F[1][1][0],by+yy,F[1][1][1]],[F[2][1][0],by+yy,F[2][1][1]],c,0,0,1,1);slab(y,C('#77716a'));if(boul&&rnd(e.p.x+f*7,e.p.z+j*3)<.13){const q0=F[1][0],q1=F[1][1],L0=Math.hypot(q1[0]-q0[0],q1[1]-q0[1]),nx=e.nx*.2,nz=e.nz*.2,V=(p,o,yy)=>[p[0]+nx*o,by+y+yy,p[1]+nz*o];B.plain.quad(V(q0,1,ph-.24),V(q1,1,ph-.24),V(q1,1,ph-.02),V(q0,1,ph-.02),C('#6a3d28'),0,0,1,1);B.plain.quad(V(q0,1,ph-.02),V(q1,1,ph-.02),V(q1,0,ph-.02),V(q0,0,ph-.02),C('#3d2a1c'),0,0,1,1);for(let u=.12;u<L0;u+=.17){const t=u/L0;BALF.push({x:q0[0]+(q1[0]-q0[0])*t+nx*.6,z:q0[1]+(q1[1]-q0[1])*t+nz*.6,yy:by+y+ph+.04})}}if(G1)slab(top,f===floors-2?C('#6b5148'):pc);else slab(y+.05,C('#8d877c'));
     // antenă de satelit pe câte un balcon
     if(!reno&&rr>.93){const q=P(b-.1,y+ph+.5,D+.05),nx=e.nx,nz=e.nz,R=.42;for(let u=0;u<8;u++){const A=u*.785,Z=A+.785,V=t=>[q[0]+e.dx*Math.cos(t)*R+nx*.1,q[1]+by*0+Math.sin(t)*R,q[2]+e.dz*Math.cos(t)*R+nz*.1];B.plain.tri(q,V(A),V(Z),C('#e8e8e4'),[0,0,1,0,1,1])}}}}
   // dungi verticale: panouri colorate între ferestre, de la un etaj la altul
   if(sp&&sp.str&&l>5)for(let j=0;j<nb;j++)if(!balc(j))for(let f=0;f<floors;f++){const y=f?groundH+(f-1)*fh:0,a=j*w+w*.2,b=j*w+w*.8,t=y+(f?fh:groundH);if(t+.7>h+.1){continue}B.plain.quad(P(a,t-.42,.05),P(b,t-.42,.05),P(b,t+.62,.05),P(a,t+.62,.05),C(sp.str),0,0,1,1)}
   // burlane și aparate de aer
   for(let s=.25;s<l;s+=12.2){B.plain.quad(P(s,.3,.1),P(s+.11,.3,.1),P(s+.11,h,.1),P(s,h,.1),C('#4d443d'),0,0,1,1)}
   for(let j=1;j<nb;j+=2)if(!balc(j)&&rnd(e.p.x+j,e.p.z)>.62){const a=j*w+.15,y=groundH+fh*Math.floor(rnd(j,e.p.z)*(floors-1))+.5;if(y+.6<h){B.plain.quad(P(a,y,.36),P(a+.8,y,.36),P(a+.8,y+.56,.36),P(a,y+.56,.36),C('#e2e2dc'),0,0,1,1);B.plain.quad(P(a+.2,y+.08,.37),P(a+.6,y+.08,.37),P(a+.6,y+.48,.37),P(a+.2,y+.48,.37),C('#6f7376'),0,0,1,1);B.plain.quad(P(a,y+.56,0),P(a+.8,y+.56,0),P(a+.8,y+.56,.36),P(a,y+.56,.36),C('#c9c9c3'),0,0,1,1)}}
  }
  B.plain.quad(P(0,-.6,.06),P(l,-.6,.06),P(l,.42,.06),P(0,.42,.06),C('#6f6a62'),0,0,1,1);
  // cornișa lată de sus
  const cc=sp?C(sp.r||'#a39b8b').lerp(C('#8d857a'),.35):reno?par:C('#a39b8b');B.plain.quad(P(-.3,h-.1,.42),P(l+.3,h-.1,.42),P(l+.3,h+.62,.42),P(-.3,h+.62,.42),cc,0,0,1,1);B.plain.quad(P(-.3,h-.1,0),P(l+.3,h-.1,0),P(l+.3,h-.1,.42),P(-.3,h-.1,.42),C('#5d574e'),0,0,1,1);B.plain.quad(P(-.3,h+.62,.42),P(l+.3,h+.62,.42),P(l,h+.62,-.3),P(0,h+.62,-.3),cc,0,0,1,1);
 });
 for(const f of faces(r))B.gravel.tri(...f.map(i=>[r[i].x,by+h+.25,r[i].z]),C('#77756f'));
 const old2=sp?!!sp.r&&n<=22&&area<1700:boul&&n<=14&&area<1300&&k>.18;
 if(old2){ // acoperiș vechi de țiglă, tras spre interior, cu timpane de scândură
  let bl=0,ax=1,az=0;edge.forEach(e=>{if(e.l>bl){bl=e.l;ax=e.dx;az=e.dz}});const su=r.map(p=>(p.x-cx)*ax+(p.z-cz)*az),sv=r.map(p=>-(p.x-cx)*az+(p.z-cz)*ax),half=(Math.max(...su)-Math.min(...su))/2,wide=(Math.max(...sv)-Math.min(...sv))/2,rl=Math.max(0,half-wide*.75),rh=sp?sp.rh||1.8:1.9+k*.8,mm=sp?1.045:.955,rc=C(sp?sp.r:['#5a3a30','#6a4336','#4a3a35','#73503f'][Math.floor(k2*4)%4]).multiplyScalar(sp?.62:1),top=u=>{const s=clamp(u,-rl,rl);return[cx+ax*s,by+h+.4+rh,cz+az*s]};
  for(let i=0;i<n;i++){const j=(i+1)%n,m=mm,a=[cx+(r[i].x-cx)*m,by+h+.45,cz+(r[i].z-cz)*m],b=[cx+(r[j].x-cx)*m,by+h+.45,cz+(r[j].z-cz)*m];B.tile.quad(a,b,top(su[j]),top(su[i]),rc,0,0,Math.hypot(b[0]-a[0],b[2]-a[2])/2,2.4)}
  const A=Math.atan2(ax,az);for(let s=-rl+3;s<=rl;s+=11)if(rnd(s,cx)>.35){const sd=rnd(cx,s)>.5?1:-1,v=wide*.45*sd;gable(B.tile,cx+ax*s-az*v,cz+az*s+ax*v,1.9,wide*.42,A+Math.PI/2,by+h+.7,1.7,rc,C('#5b3b2a'),B.plain)}
  for(let s=-rl;s<=rl;s+=7)if(rnd(cx,s+9)>.4){const q=top(s);box3(B.plain,q[0]-az*.8,q[2]+ax*.8,.34,q[1]-1,q[1]+.75,C('#7d4a3a'))}
 }else{ // terasă: casa scării, coșuri, antene
  const e=edge.reduce((a,b)=>b.l>a.l?b:a),A=Math.atan2(e.dx,e.dz);for(let s=-e.l/2+5;s<e.l/2-3;s+=13){const x=cx+e.dx*s,z=cz+e.dz*s;if(!inside({x,z},r))continue;rbox(B.plain,x,z,1.5,2.1,A,by+h,by+h+2.2,C('#a39d90'));for(const q of[4.2,6.6]){const X=x+e.dx*q,Z=z+e.dz*q;if(inside({x:X,z:Z},r)){box3(B.plain,X,Z,.42,by+h,by+h+1.25,C('#8d8a82'));if(rnd(X,Z)>.5)box3(B.plain,X+.9,Z,.035,by+h,by+h+3.4,C('#55585c'))}}}
 }
 return{aw}}
/* mall-ul: volum alb din panouri, etaj retras, ecran, casa scării din sticlă */
function mallB(B,edge,r,o){const{by,cx,cz,sign,fe,name}=o,h=11.2,W=C('#eef0f1'),G1=C('#5e646b'),white=C('#ffffff'),n=r.length;
 edge.forEach((e,i)=>{const{l,P}=e;if(l<.1)return;const nb=Math.max(1,Math.round(l/5));B.panel.quad(P(0,3.6),P(l,3.6),P(l,h),P(0,h),W,0,0,nb,2);if(i===fe||l>14)B.shop2.wall(P(0,.5,.02),P(l,.5,.02),P(l,3.6,.02),P(0,3.6,.02),C('#a5aab0'),0,0,Math.round(l/4),1,.85);else B.plain.quad(P(0,0),P(l,0),P(l,3.6),P(0,3.6),G1,0,0,1,1);B.plain.quad(P(0,-.4,.05),P(l,-.4,.05),P(l,.5,.05),P(0,.5,.05),G1,0,0,1,1);B.plain.quad(P(0,h-.1,.12),P(l,h-.1,.12),P(l,h+.25,.12),P(0,h+.25,.12),C('#c8ccd0'),0,0,1,1);
  B.glaz.quad(P(.4,h+.25,-.3),P(l-.4,h+.25,-.3),P(l-.4,h+1.2,-.3),P(.4,h+1.2,-.3),C('#9fb4bd'),0,0,nb*2,1);if(i===fe)for(let s=.4;s<l-.8;s+=2.1)B.plain.quad(P(s,3.75,2.2),P(s+1.9,3.75,2.2),P(s+1.9,3.95,.1),P(s,3.95,.1),C('#aebcc4'),0,0,1,1)});
 for(const f of faces(r))B.gravel.tri(...f.map(i=>[r[i].x,by+h,r[i].z]),C('#8c8c88'));
 const q=r.map(p=>({x:cx+(p.x-cx)*.84,z:cz+(p.z-cz)*.84}));q.forEach((p,i)=>{const t=q[(i+1)%n],l=Math.hypot(t.x-p.x,t.z-p.z),m=Math.max(1,Math.round(l/4));B.public.quad([p.x,by+h,p.z],[t.x,by+h,t.z],[t.x,by+h+3.1,t.z],[p.x,by+h+3.1,p.z],C('#6d737a'),0,0,m,1);const u=1.06,A=[cx+(p.x-cx)*u,cz+(p.z-cz)*u],D=[cx+(t.x-cx)*u,cz+(t.z-cz)*u];B.plain.quad([A[0],by+h+3.1,A[1]],[D[0],by+h+3.1,D[1]],[D[0],by+h+4,D[1]],[A[0],by+h+4,A[1]],C('#c3c8cc'),0,0,1,1);B.plain.tri([cx,by+h+3.95,cz],[A[0],by+h+3.95,A[1]],[D[0],by+h+3.95,D[1]],C('#9a9d9f'),[0,0,1,0,1,1])});
 const e=edge[fe],P=e.P,l=e.l,sg=(a,b,y0,y1,t,bg,fg)=>{addSign(t,bg,fg,[P(a,y0,.14),P(b,y0,.14),P(b,y1,.14),P(a,y1,.14)],sign);signs[signs.length-1].ar=(b-a)/(y1-y0)},fl=sign>0;
 const S=(a,b)=>fl?[l-b,l-a]:[a,b],B1=S(l*.06,l*.28);B.plain.quad(P(B1[0],4.6,.1),P(B1[1],4.6,.1),P(B1[1],10.2,.1),P(B1[0],10.2,.1),C('#aab0b5'),0,0,1,1);B.plain.quad(P(B1[0]+.35,5,.16),P(B1[1]-.35,5,.16),P(B1[1]-.35,9.8,.16),P(B1[0]+.35,9.8,.16),C('#3b3c38'),0,0,1,1);
 let q1=S(l*.34,l*.95);sg(...q1,9.3,10.5,name,'#eef0f1','#4b525a');[['BARBER SHOP','#23262b'],['EXPRESS','#5f8f2e'],['OUTLET','#a8443e'],['DROGHERIE','#c98a4a'],['BURGER','#c62a24']].forEach(([t,c],i)=>{const a=l*(.36+(i%4)*.15),z=S(a,a+l*.13);sg(...z,i>3?5.5:7.3,i>3?7:8.9,t,c)});
 const ex=P(fl?-2.4:l+2.4,0,-3);if(!onRoad({x:ex[0],z:ex[2]},2)){const c=rbox(B.glaz,ex[0],ex[2],2.4,3.2,Math.atan2(e.dx,e.dz)+Math.PI/2,by,by+15,C('#b9c6cc'),3);addBuilding(c)}
 return{h:by+h+4,sh:by+h+3}}
/* biserică ortodoxă: ziduri albe cu contraforți, streșini late, turle pe trepte și, la Adormirea, turnul înalt */
function orthodox(B,r,name,by,cx,cz,a,ax,az,hl,hw){
 const hb=/haralambie/i.test(name||''),W=C(hb?'#cdc0a5':'#f3f1ea'),R=C(hb?'#8f8c80':'#4a4643'),D=C('#2f2b2a'),GO=C('#c9a13b'),big=/adormirea/i.test(name||''),h=big?8.6:clamp(hw*1.25,4.6,7.6),P=(u,w)=>({x:cx+ax*u-az*w,z:cz+az*u+ax*w}),bw=Math.min(hw,hl*.42);
 const cross=(x,y,z,s)=>{prism(B.plain,x,z,8,0,y-.1,y+.35*s,.05,.24*s,R);prism(B.plain,x,z,8,0,y+.35*s,y+.75*s,.24*s,.03,R);y+=.6*s;rbox(B.plain,x,z,.05*s,.05*s,a,y,y+1.8*s,C('#d9dadb'));rbox(B.plain,x,z,.5*s,.05*s,a,y+1.1*s,y+1.22*s,C('#d9dadb'));rbox(B.plain,x,z,.3*s,.05*s,a,y+1.42*s,y+1.52*s,C('#d9dadb'))};
 const disc=(p,y,nx,nz,R1,c,o)=>{for(let i=0;i<14;i++){const t=i*.4488,u=t+.4488,V=q=>[p.x+nz*Math.cos(q)*R1+nx*o,y+Math.sin(q)*R1,p.z-nx*Math.cos(q)*R1+nz*o];B.plain.tri([p.x+nx*o,y,p.z+nz*o],V(t),V(u),c,[0,0,1,0,1,1])}};
 const slab=(p,x,z,y,t)=>rbox(B.plain,p.x,p.z,x,z,a,y,y+(t||.16),D);
 // corpul, absida rotunjită și sânurile
 rbox(B.arch,cx,cz,bw,hl,a,by,by+h,W,4.4);const ap=P(hl,0);prism(B.arch,ap.x,ap.z,10,a,by,by+h*.93,bw*.82,bw*.82,W,false,4.4);prism(B.plain,ap.x,ap.z,10,a,by+h*.93,by+h*.93+.18,bw*.98,bw*.98,D,true);prism(B.tile,ap.x,ap.z,10,a,by+h*.93+.18,by+h*.93+1.9,bw*.96,.1,R);
 if(hw>bw*1.12){const s=P(hl*.35,0);rbox(B.arch,s.x,s.z,hw,bw*.62,a,by,by+h*.96,W,4.4);slab(s,hw+.7,bw*.62+.7,by+h*.96)}
 rbox(B.plain,cx,cz,bw+.14,hl+.14,a,by-1,by+.7,C('#8c8377'));slab({x:cx,z:cz},bw+.85,hl+.8,by+h);
 gable(B.tile,cx,cz,bw+.5,hl+.4,a,by+h+.16,bw*.42,R,W,B.plain);
 for(const s of[1,-1])for(let u=-hl+1.4;u<hl-1;u+=3.6){const q=P(u,s*(bw+.32));rbox(B.plain,q.x,q.z,.34,.36,a,by,by+h*.72,W);const d=P(u+1.8,s*bw);if(u+1.8<hl-1){disc(d,by+h*.8,-az*s,ax*s,.52,GO,.09);disc(d,by+h*.8,-az*s,ax*s,.38,C('#2a333c'),.12)}}
 const turla=(u,k)=>{const p=P(u,0),y=by+h+bw*.22,q=bw*(big?.44:.56)*k;rbox(B.plain,p.x,p.z,q*1.25,q*1.25,a,y-1,y+.9,W);slab(p,q*1.45,q*1.45,y+.9);rbox(B.plain,p.x,p.z,q*1.05,q*1.05,a,y+1.06,y+1.75,W);slab(p,q*1.25,q*1.25,y+1.75);const y1=y+1.9,R0=q*.86;prism(B.arch,p.x,p.z,8,a+.3927,y1,y1+3.3*k,R0,R0,W,false,3.3);prism(B.plain,p.x,p.z,8,a+.3927,y1+3.3*k,y1+3.3*k+.18,R0*1.34,R0*1.34,D,true);let yy=y1+3.3*k+.18;for(const[e0,e1,dh]of[[1.2,1.08,.35],[1.08,.78,.65],[.78,.32,.55],[.32,.09,.5]]){prism(B.tile,p.x,p.z,8,a+.3927,yy,yy+dh*q*.9,R0*e0,R0*e1,R);yy+=dh*q*.9}cross(p.x,yy,p.z,1.1*k)};
 if(!hb){turla(hl*.42,1);if(hl>8)turla(-hl*.12,.92)}
 // turnul-clopotniță de la intrare
 const s=big?3.1:clamp(bw*.5,1.4,2.4),w=P(-hl+(big?-s*.4:s),0),H=big?19:h+4.2;rbox(B.arch,w.x,w.z,s,s,a,by,by+H,W,big?5.8:3.6);let y=by+H;
 if(big){for(let i=0;i<4;i++){const t=a+i*Math.PI/2,nx=Math.sin(t),nz=Math.cos(t),L=(u,v,o)=>[w.x+nx*(s+o)+nz*u,v,w.z+nz*(s+o)-nx*u];B.plain.tri(L(-s,y,.06),L(s,y,.06),L(0,y+2.7,.06),W,[0,0,1,0,.5,1]);for(const e of[1,-1])B.plain.quad(L(e*(s+.25),y-.15,.5),L(0,y+2.95,.5),L(0,y+2.95,-1),L(e*(s+.25),y-.15,-1),D,0,0,1,1);disc({x:w.x+nx*s,z:w.z+nz*s},y-4.6,nx,nz,.95,C('#d8c48a'),.08);disc({x:w.x+nx*s,z:w.z+nz*s},y-4.6,nx,nz,.8,C('#3a78a8'),.11)}
  for(const[r0,r1,dh]of[[1.36,.86,2.9],[.92,.82,.25],[.72,.56,1.4],[.64,.58,.2],[.48,.42,1.1],[.52,.2,.7]]){prism(B.tile,w.x,w.z,4,a+Math.PI/4,y+.4,y+.4+dh,s*r0*1.2,s*r1*1.2,R,true);y+=dh}cross(w.x,y+.4,w.z,1.5)}
 else if(hb){slab(w,s+.4,s+.4,y);y+=.16;const K=C('#86744f');for(const[a0,a1,d]of[[1.05,1.22,.5],[1.22,1.18,.6],[1.18,.86,.8],[.86,.34,.6]]){prism(B.tile,w.x,w.z,10,a,y,y+d,s*a0,s*a1,K);y+=d}prism(B.plain,w.x,w.z,8,a,y,y+1.1,s*.34,s*.34,W);y+=1.1;prism(B.tile,w.x,w.z,8,a,y,y+.9,s*.46,.08,K);cross(w.x,y+.9,w.z,1.1)}
 else{slab(w,s+.45,s+.45,y);prism(B.tile,w.x,w.z,8,a+.3927,y+.16,y+1.2,s*1.25,s*.8,R);prism(B.tile,w.x,w.z,8,a+.3927,y+1.2,y+2.4,s*.8,.12,R);cross(w.x,y+2.4,w.z,1.2)}
 const po=P(-hl*.2,bw+1.9);if(!onRoad(po,1)){rbox(B.plain,po.x,po.z,1.9,1.5,a,by,by+3,W);gable(B.tile,po.x,po.z,1.5,1.9,a+Math.PI/2,by+3,1.3,R,W,B.plain);disc(P(-hl*.2,bw+3.8),by+1.4,-az,ax,.75,C('#3a2417'),.06)}
 return{h:by+(big?29:h+9),sh:by+h+1.5,cx,cz}}
/* rondou înălțat: zid de cărămidă înclinat, flori pe margine, iarbă și tuia; la Radu Teoharie, ceasul primăriei */
let clockT=null,clockM=-1;
function drawClock(){const d=new Date(),m=d.getMinutes();if(!clockT||m===clockM)return;clockM=m;const g=clockT.image.getContext('2d');g.fillStyle='#7d6a3c';g.fillRect(0,0,256,384);g.fillStyle='#f4f2ea';g.fillRect(0,0,256,46);g.fillStyle='#333';g.font='bold 21px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('PRIMĂRIA',128,14);g.fillText('TÂRGU NEAMȚ',128,34);g.fillStyle='#f6f4ee';g.beginPath();g.arc(128,172,112,0,7);g.fill();g.lineWidth=5;g.strokeStyle='#2a2620';g.stroke();g.fillStyle='#1c1a17';g.font='bold 25px serif';['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{const a=i*Math.PI/6;g.save();g.translate(128+Math.sin(a)*90,172-Math.cos(a)*90);g.rotate(a);g.fillText(t,0,0);g.restore()});
 const hand=(a,l,w)=>{g.lineWidth=w;g.lineCap='round';g.strokeStyle='#1c1a17';g.beginPath();g.moveTo(128,172);g.lineTo(128+Math.sin(a)*l,172-Math.cos(a)*l);g.stroke()};hand((d.getHours()%12+m/60)*Math.PI/6,52,10);hand(m*Math.PI/30,78,6);g.fillStyle='#14100e';g.fillRect(30,300,196,70);g.fillStyle='#ff3a24';g.font='bold 54px ui-monospace,monospace';g.fillText(String(d.getHours()).padStart(2,'0')+':'+String(m).padStart(2,'0'),128,338);clockT.needsUpdate=true}
const CLK=1.2; // ceasul privește spre străzile care intră în giratoriu
let ISG=[];
function islands(B,list,trees,shrubs){ISL=[];ISG=[];const pink=[],clockP=GEO?ll(47.20474,26.35885):null;
 for(const o of list){const{x,z,r}=o,clk=clockP&&Math.hypot(clockP.x-x,clockP.z-z)<25,raised=r>3.2,h=clk?.58:raised?.36:.24,r1=raised?r-.75:r-.2;prism(B.plain,x,z,28,0,-.05,.13,r,r,C('#b9b2a4'),true);prism(B.brick,x,z,28,0,.1,h,r1,r1-(raised?.6:.1),C('#a3795c'),false,3);const R=r1-(raised?.6:.1);prism(B.plain,x,z,28,0,h-.02,h,R,R,C('#5d8a45'),true);
  const nf=clk?R*11:Math.min(900,R*R*9);for(let i=0;i<nf;i++){const a=clk?i/(R*11)*6.283:rnd(i,x)*6.283,q=clk?R-.3-rnd(i,x)*.45:R-.25-Math.pow(rnd(x,i),1.6)*Math.min(R*.6,3.2);pink.push({x:x+Math.sin(a)*q,z:z+Math.cos(a)*q,y0:h+.1})}
  const poly=[];for(let i=0;i<16;i++)poly.push({x:x+Math.sin(i*.3927)*r1,z:z+Math.cos(i*.3927)*r1});addBuilding(poly);buildings[buildings.length-1].low=true;buildings[buildings.length-1].urc=true;ISL.push({x,z,r,r1,h});if(clk)addPole({x,z,r:1.05});
  if(r>4)for(let i=0;i<4;i++){const a=i*1.571+.7,p={x:x+Math.sin(a)*(r-.4),z:z+Math.cos(a)*(r-.4)};ISG.push({x:p.x,z:p.z,a:a,t:B.arr.map})}
  if(clk){prism(B.stone,x,z,8,.39,h,h+2.3,1.0,.85,C('#d6cbb2'),true,3);rbox(B.plain,x,z,.95,.95,CLK,h+2.3,h+2.55,C('#b7ab92'));for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const s=Math.sin(CLK),c=Math.cos(CLK);box3(B.plain,x+(u*c+v*s)*.72,z+(-u*s+v*c)*.72,.05,h+2.5,h+6.9,C('#4d4128'))}
   clockT=tex(256,384,()=>{});clockM=-1;drawClock();const b=new Batch(clockT),s=.8,A=CLK;for(let i=0;i<4;i++){const t=A+i*Math.PI/2,nx=Math.sin(t),nz=Math.cos(t),L=(u,v)=>[x+nx*s+nz*u,h+3.6+v,z+nz*s-nx*u];b.quad(L(-s,0),L(s,0),L(s,2.6),L(-s,2.6),C('#ffffff'),0,0,1,1)}const m=b.mesh(true);m.material=atm(new THREE.MeshBasicMaterial({map:clockT,side:THREE.DoubleSide,color:0xdddddd}),'none');scene.add(m);rbox(B.plain,x,z,.95,.95,A,h+6.2,h+6.4,C('#d9d5c8'));
   for(let i=0;i<5;i++){const a=i*1.257+.3;trees.push({x:x+Math.sin(a)*R*.62,z:z+Math.cos(a)*R*.62,y0:h,kd:2,sz:.62,isl:1})}}
  else if(r>2.4&&!raised)trees.push({x,z,y0:h,kd:2,sz:.8,isl:1})}
 if(pink.length)tiled(pink.filter((p,i)=>i%3===0),l=>{const G2=new THREE.Group();scene.add(G2);G2.add(flowerMesh(l,1.35));return G2})}
/* inelele giratorii pot fi făcute din mai multe bucăți de stradă; se găsește centrul și raza liberă */
function findRings(S){const W=S.filter(w=>w.r&&w.r.round),G0=[];for(const w of W){const ks=new Set(w.g.map(key)),hit=G0.filter(g=>[...ks].some(k=>g.k.has(k))),n={k:ks,p:[...w.g],W:w.r.W};for(const g of hit){for(const k of g.k)n.k.add(k);n.p.push(...g.p);n.W=Math.max(n.W,g.W);G0.splice(G0.indexOf(g),1)}G0.push(n)}
 return G0.map(g=>{const xs=g.p.map(p=>p.x),zs=g.p.map(p=>p.z),x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2,r=Math.min(...g.p.map(p=>Math.hypot(p.x-x,p.z-z)))-g.W/2-.1,sp=new Set(g.p.map(p=>Math.floor((Math.atan2(p.x-x,p.z-z)+3.15)/1.26))).size;return{x,z,r,ok:sp>=4}}).filter(o=>o.ok&&o.r>1.2)}
/* autogară fără clădire în hartă: platformă, copertină, cabină cu barieră și microbuze */
function busLot(B,r,name){const c={x:r.reduce((s,p)=>s+p.x,0)/r.length,z:r.reduce((s,p)=>s+p.z,0)/r.length};let e=null;r.forEach((p,i)=>{const q=r[(i+1)%r.length],l=Math.hypot(q.x-p.x,q.z-p.z);if(!e||l>e.l)e={p,l,dx:(q.x-p.x)/l,dz:(q.z-p.z)/l}});let nx=-e.dz,nz=e.dx;if((c.x-e.p.x)*nx+(c.z-e.p.z)*nz<0){nx=-nx;nz=-nz}const A=Math.atan2(e.dx,e.dz),at=(u,v)=>({x:e.p.x+e.dx*u+nx*v,z:e.p.z+e.dz*u+nz*v});
 const m=at(e.l/2,2.2);rbox(B.plain,m.x,m.z,2.3,e.l/2-1,A,3.1,3.35,C('#4a3a34'));for(let u=2;u<e.l-1;u+=4.5){const q=at(u,.4);if(onRoad(q,.1))continue;box3(B.plain,q.x,q.z,.08,0,3.1,C('#6d655c'));addPole({x:q.x,z:q.z,r:.15})}{const s=[at(1,.1),at(e.l-1,.1)];B.plain.quad([s[0].x,0,s[0].z],[s[1].x,0,s[1].z],[s[1].x,3.1,s[1].z],[s[0].x,3.1,s[0].z],C('#b7a78d'),0,0,1,1)}
 for(let u=5;u<e.l-4;u+=5.2){const q=at(u,8.6);if(inside(q,r)&&!inBuilding(q)&&rnd(q.x,q.z)>.25)parked.push(Object.assign(newVeh(q.x,q.z,Math.atan2(nx,nz)+Math.PI,3),{on:0,col:C(rnd(q.z,q.x)>.3?'#e6e7e7':'#b9bfc4')}))}
 // panoul cu numele, pe latura cea mai apropiată de stradă
 let b=null;r.forEach((p,i)=>{const q=r[(i+1)%r.length],w={x:(p.x+q.x)/2,z:(p.z+q.z)/2},l=Math.hypot(q.x-p.x,q.z-p.z),k=nearestRoad(w);if(l>5&&k&&(!b||k.d<b.d))b={d:k.d,w,l,dx:(q.x-p.x)/l,dz:(q.z-p.z)/l,q:k.q}});if(b&&name){const nX=b.q.x-b.w.x,nZ=b.q.z-b.w.z,L=Math.hypot(nX,nZ)||1,w=Math.min(b.l*.7,7);for(const s of[1,-1]){const Q=(u,y)=>[b.w.x+b.dx*u+nX/L*.1*s,y,b.w.z+b.dz*u+nZ/L*.1*s];addSign(name,'#5b1f1c','#ffd9a0',[Q(-w/2,3.2),Q(w/2,3.2),Q(w/2,4.1),Q(-w/2,4.1)],((b.dz*nX-b.dx*nZ)*s>0?1:-1));signs[signs.length-1].ar=w/.9}for(const s of[-w/2,w/2]){box3(B.plain,b.w.x+b.dx*s,b.w.z+b.dz*s,.08,0,4.2,C('#4a4d50'));addPole({x:b.w.x+b.dx*s,z:b.w.z+b.dz*s,r:.15})}
  const k={x:b.w.x+b.dx*(w/2+2),z:b.w.z+b.dz*(w/2+2)};if(!onRoad(k,1.2)&&!inBuilding(k)){addBuilding(rbox(B.plain,k.x,k.z,.9,.9,A,0,2.5,C('#e4e4df')));rbox(B.plain,k.x,k.z,1.1,1.1,A,2.5,2.65,C('#6f7479'))}
  const g={x:b.w.x-b.dx*(w/2+1.2),z:b.w.z-b.dz*(w/2+1.2)};box3(B.plain,g.x,g.z,.22,0,1.1,C('#dd5a22'));for(let i=0;i<7;i++){const t=i*.62;box3(B.plain,g.x-b.dx*t*.22,g.z-b.dz*t*.22,.05,1.05+t,1.05+t+.62,C(i%2?'#c4231e':'#f1f1ee'))}}}
/* aleile din spatele blocurilor: locuri de parcare pe unde încape */
function backLots(S){const out=[],free=q=>!inBuilding(q)&&!onRoad(q,.12)&&!inLot(q)&&!inWater(q)&&H(q.x,q.z)<.3;
 for(const w of S){const r=w.r;if(!r||w.long||w.fort||r.c>1||r.round||r.under||w.t.alee)continue;for(const sd of[1,-1]){const P=mkPath(w.g);let run=null;const end=()=>{if(run&&run.length>2){const a=run[0],b=run[run.length-1],n=run.map(q=>q),o0=r.W/2+.02,o1=r.W/2+5.1,E=(q,u,v)=>({x:q.x-q.dz*sd*v+q.dx*u,z:q.z+q.dx*sd*v+q.dz*u}),poly=[...n.map(q=>E(q,q===a?-1.45:q===b?1.45:0,o0)),...n.slice().reverse().map(q=>E(q,q===a?-1.45:q===b?1.45:0,o1))],xs=poly.map(p=>p.x),zs=poly.map(p=>p.z);Object.assign(poly,{x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),back:run.map(q=>({x:E(q,0,(o0+o1)/2).x,z:E(q,0,(o0+o1)/2).z,a:Math.atan2(-q.dz*sd,q.dx*sd)}))});hard.push(poly);out.push(poly)}run=null};
   for(let u=4;u<P.len-4;u+=2.9){const q=pos(P,u),E=(a,v)=>({x:q.x-q.dz*sd*v+q.dx*a,z:q.z+q.dx*sd*v+q.dz*a});let ok=[[-1.3,1.2],[1.3,1.2],[-1.3,3.2],[1.3,3.2],[-1.3,5.2],[1.3,5.2]].every(([a,v])=>free(E(a,r.W/2+v)))&&!faraLoc(E(0,r.W/2+2.6));if(ok){const c=E(0,8);ok=at(ngridB,c).some(b=>b.blk&&(inside(c,b.r)||edgeNear(c,b.r).d<13))}
    if(ok&&run&&Math.abs(run[run.length-1].dx*q.dx+run[run.length-1].dz*q.dz)<.985)end();if(ok)(run=run||[]).push(q);else end()}end()}}
 return out}
/* garduri vii, bănci și coșuri pe bulevarde */
let HEDGE=[];
/* aleea pietruită dintre blocuri: copaci pe margini și acces interzis dinspre bulevard */
function alee(B,trees){const P=mkPath([ALEE.a,ALEE.b]);for(let u=13;u<P.len-5;u+=4.6)for(const s of[1,-1]){const O=(t,k)=>{const p=pos(P,t);return{x:p.x-p.dz*s*k,z:p.z+p.dx*s*k}},q=O(u,3.6),a=O(u+.9,3.0),b=O(u+3.8,3.0);const nr=Math.round((u-13)/4.6);if(!inBuilding(q))trees.push(nr===5&&s>0?{x:q.x,z:q.z,kd:3,sz:.95,isl:1}:{x:q.x,z:q.z,kd:nr%3===2?undefined:1,small:1,sz:nr%3===2?undefined:1+rnd(q.x,q.z)*.3,isl:1})}
 const p=pos(P,11.4),x=p.x-p.dz*2.6,z=p.z+p.dx*2.6,D=(r,k,c,h,w)=>{for(let i=0;i<20;i++){const E=j=>{const t=j/20*6.2832,a=h?0:Math.sin(t)*r,b=h?0:Math.cos(t)*r;return[x-p.dx*k-p.dz*a,2.35+b,z-p.dz*k+p.dx*a]};if(h)break;B.plain.tri([x-p.dx*k,2.35,z-p.dz*k],E(i),E(i+1),c);B.plain.tri([x-p.dx*k,2.35,z-p.dz*k],E(i+1),E(i),c)}if(h){const Q=(a,b)=>[x-p.dx*k-p.dz*a,2.35+b,z-p.dz*k+p.dx*a];B.plain.quad(Q(-w,-h),Q(w,-h),Q(w,h),Q(-w,h),c,0,0,1,1);B.plain.quad(Q(w,-h),Q(-w,-h),Q(-w,h),Q(w,h),c,0,0,1,1)}};
 prism(B.plain,x,z,8,0,0,2.7,.035,.035,C('#9a9da1'),true);D(.33,.05,C('#f4f4f2'));D(.30,.065,C('#c4161c'));D(0,.08,C('#f6f6f4'),.055,.21);addPole({x,z,r:.12})}
/* Monumentul Vânătorilor de Munte, de pe Culmea Pleșului: locul și mărimea la sol din hartă, forma după fotografii, înălțimile aproximative */
let MON=null;
function monument(S,R){if(!MON)return;const{x,z}=MON,y=MON.y+.1,X=x-.1,st=C('#d8c9a6'),st2=C('#c9b993'),wh=C('#eceae4'),blk=C('#26282b'),bx=(b,u,v,hx,hz,a,c,k,uv)=>rbox(b,X+u,z+v,hx,hz,0,y+a,y+c,k,uv||3);
 // platoul: alee pietruită rotundă, bordură albă, iarbă
 const ring=(b,r0,r1,h,c,uv)=>{for(let i=0;i<56;i++){const a=i/56*6.2832,e=(i+1)/56*6.2832,E=(t,r)=>[x+Math.sin(t)*r,MON.y+h,z+Math.cos(t)*r];b.quad(E(a,r0),E(e,r0),E(e,r1),E(a,r1),c,a*r1/3,r0/3,e*r1/3,r1/3)}};
 prism(R.plain,x,z,56,0,MON.y-1,MON.y+.05,13.2,13.2,C('#8d8272'),false);ring(R.plain,8.2,13.2,.05,C('#8d8272'));ring(R.plain,7.9,8.2,.1,wh);ring(R.plain,0,7.9,.07,C('#50683a'));
 bx(R.plain,0,0,4.1,3.2,-.1,.2,wh);bx(R.plain,0,0,3.75,2.85,.2,.4,wh);bx(R.plain,0,0,3.4,2.5,.4,.6,wh);
 bx(S,-1.45,0,1.75,1.95,.6,2.2,st);bx(R.plain,-1.45,0,1.85,2.05,2.2,2.36,C('#ddd3bb'));
 bx(S,-1.3,0,1.35,1.55,2.36,4.2,st2);bx(R.plain,-1.3,0,1.46,1.66,4.2,4.38,C('#ddd3bb'));
 bx(R.plain,-2.66,0,.03,1.05,2.6,4.0,blk);for(const s of[1,-1])bx(R.plain,-1.45,s*1.56,.95,.03,2.6,4.0,blk);
 // siluete în relief pe plăci
 for(const s of[1,-1])for(let i=0;i<3;i++){bx(R.plain,-1.95+i*.5,s*1.6,.11,.03,2.7,3.5+.08*(i%2),C('#3c3f43'));bx(R.plain,-1.95+i*.5,s*1.6,.08,.035,3.53+.08*(i%2),3.75+.08*(i%2),C('#3c3f43'))}
 bx(S,1.55,0,1.5,2.05,.6,3.9,st);bx(R.plain,1.55,0,1.6,2.15,3.9,4.08,C('#ddd3bb'));bx(R.plain,1.55,2.07,.75,.03,1.5,3.5,C('#e6e2d6'));
 const T=(b,a,c,r0,r1,k,cap)=>prism(b,X+.35,z,4,Math.PI/4,y+a,y+c,r0*1.4142,r1*1.4142,k,cap,3);
 T(S,4,10.8,1.32,1.1,st,false);T(R.plain,7.9,8.95,1.3,1.27,wh,true);T(R.plain,8.2,8.65,1.37,1.35,C('#dfdcd3'),true);T(R.plain,10.8,11.1,1.3,1.3,wh,true);
 for(const s of[1,-1]){bx(R.plain,.35,s*1.3,.52,.05,4.5,7.4,wh);bx(R.plain,.35,s*1.33,.40,.05,4.65,7.25,blk);bx(R.plain,.35+s*1.3,0,.05,.52,4.5,7.4,wh);bx(R.plain,.35+s*1.33,0,.05,.40,4.65,7.25,blk)}
 // coroana albă: stâlpi și zăbrele
 for(const u of[1,-1])for(const v of[1,-1])bx(R.plain,.35+u*.9,v*.9,.1,.1,11.1,12.8,wh);
 const bar=(a,c)=>{const w=.075;for(const o of[0,1]){const d=o?[0,w,0]:null;if(o)for(const q of[1,-1]){const A=[a[0],a[1]-w*q,a[2]],B0=[c[0],c[1]-w*q,c[2]],C0=[c[0],c[1]+w*q,c[2]],D=[a[0],a[1]+w*q,a[2]];R.plain.quad(A,B0,C0,D,wh,0,0,1,1)}}};
 for(const s of[1,-1])for(const ax of[0,1])for(let i=0;i<2;i++){const P=(t,h)=>ax?[X+.35+s*.9,y+h,z+t]:[X+.35+t,y+h,z+s*.9],a=-.8+i*.8;bar(P(a,11.15),P(a+.8,12.75));bar(P(a+.8,11.15),P(a,12.75))}
 T(R.plain,12.8,13.05,1.12,1.12,wh,true);T(R.plain,13.05,13.25,.85,.6,wh,true);
 // vulturul de pe soclul din dreapta, cu aripile strânse
 {const e=[X+1.9,y+4.08,z+1.2],Q=(u,h,v)=>[e[0]+u,e[1]+h,e[2]+v],t=(a,b,c)=>{R.plain.tri(a,b,c,blk);R.plain.tri(a,c,b,blk)},n=Q(0,1.35,.62),b1=Q(0,1.3,.92),tl=Q(0,.2,-1.0),bl=Q(0,.25,.25),bk=Q(0,1.0,-.1);for(const s of[1,-1]){const w=Q(s*.42,.85,.1),w2=Q(s*.34,.25,-.95),sh=Q(s*.26,1.05,.35);t(n,sh,bk);t(sh,w,bk);t(w,w2,bk);t(bk,w2,tl);t(n,bl,sh);t(sh,bl,w);t(w,bl,w2);t(bl,tl,w2);t(n,b1,sh);t(b1,bl,n)}rbox(R.plain,e[0],e[2]+.05,.2,.2,0,e[1],e[1]+.35,blk)}
 addBuilding([[-3.3,-2.2],[3.2,-2.2],[3.2,2.2],[-3.3,2.2]].map(p=>({x:X+p[0],z:z+p[1]})));
 {const p={x:x-5.6,z:z+3.2};prism(R.plain,p.x,p.z,8,0,MON.y,MON.y+9,.06,.04,C('#d8dadb'),true);flagAt(p.x,MON.y+7.9,p.z,1.9,1.25);addPole({x:p.x,z:p.z,r:.15})}
 label('Monumentul Vânătorilor de Munte',x,MON.y+15,z)}
function furniture(S,B,L0){const banca=q=>{for(const[u,r]of[[-.5,.33],[.1,.33],[.6,.33],[1.4,.2]])addPole({x:q.x+Math.cos(q.a)*u,z:q.z-Math.sin(q.a)*u,r})},seat=(L0||[]).filter(q=>!inBuilding(q));for(const q of seat)banca(q);for(const w of S){const r=w.r;if(!r||!r.ww||r.vb||w.long||!(r.park||/eminescu|[sș]tefan cel mare/i.test(w.t.name||'')&&r.c>=4))continue;for(const sd of[1,-1]){const P=mkPath(offsetPts(w.g,sd*(r.W/2+r.ww+.75))),ok=q=>!onRoad(q,.6)&&!inBuilding(q)&&!inLot(q)&&!inWater(q)&&!at(cgrid,q).some(c=>inside(q,c));
   for(let u=3;u+7<P.len;u+=10.5){const a=pos(P,u),b=pos(P,u+7),m=pos(P,u+3.5);if(r.park&&/tefan/i.test(w.t.name||'')&&rnd(a.x,a.z)>.3||![a,b,m].every(ok)||a.dx*b.dx+a.dz*b.dz<.985)continue;const A=Math.atan2(b.x-a.x,b.z-a.z);if(rnd(a.x,a.z)>.3){hedgeRun(a,b,.86+rnd(a.z,a.x)*.2,HEDGE)}else if(r.park){seat.push({x:m.x,z:m.z,a:A+(sd>0?-Math.PI/2:Math.PI/2)});banca(seat[seat.length-1])}}}}
 VS.seats=seat.map(q=>({x:q.x,z:q.z,a:q.a}));if(seat.length){const bx=(x,y,z,a,b,c)=>{const g=new THREE.BoxGeometry(a,b,c);g.translate(x,y,z);return g},g=mergeGeo([[bx(0,.45,0,1.7,.05,.42),'#7a4a2c'],[bx(0,.75,-.22,1.7,.32,.05),'#7a4a2c'],[bx(-.7,.22,0,.07,.45,.4),'#2a2c2f'],[bx(.7,.22,0,.07,.45,.4),'#2a2c2f'],[bx(1.4,.42,0,.34,.8,.34),'#3c4247']]);tiled(seat,l=>{const G2=new THREE.Group(),m=instances(g,'#ffffff',l,()=>{});m.material.vertexColors=true;scene.add(G2);G2.add(m);return G2})}}
/* ================= CLĂDIRI DUPĂ NUME ================= */
let signs=[];
const norm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
/* ce fel de clădire e, după numele și etichetele din hartă */
function theme(t,name){
 const n=norm(name),a=t.amenity||'',b=t.building||'',s=t.shop||'';
 if(a==='place_of_worship'||/church|cathedral|chapel|monastery/.test(b)||/\bbiseric|catedral|manastir|schit|capel|parohi/.test(n))return{k:'church',v:/catolic/.test(n+' '+(t.denomination||''))?'catolic':/adventist|iehova|baptist|penticost|evanghel/.test(n+' '+norm(t.denomination))?'hall':/sinagog/.test(n)||t.religion==='jewish'?'hall':'ortodox'};
 if(/kaufland/.test(n))return{k:'market',band:'#c8171e',wall:'#dfe0df',sign:'#c8171e'};
 if(/\blidl\b/.test(n))return{k:'market',band:'#12478f',wall:'#e8e8e4',sign:'#12478f',tx:'#ffe14a'};
 if(/penny/.test(n))return{k:'market',band:'#b5141c',wall:'#e6e2da',sign:'#b5141c',tx:'#ffd84a'};
 if(s==='supermarket'||s==='mall'||s==='department_store'||/\bprofi\b|mega image|carrefour|supermarket|market\b/.test(n))return{k:'market',band:'#b3342c',wall:'#e4e2dc',sign:'#9c2620'};
 if(/aer sport|sport club|fitness/.test(n))return{k:'glass',band:'#c4202a',wall:'#8d939a',sign:'#c4202a'};
 if(/autogar/.test(n)||a==='bus_station')return{k:'station',wall:'#dcd8cc',band:'#1f4d86',sign:'#1f4d86',pre:'AUTOGARĂ'};
 if(t.railway==='station'||b==='train_station'||/^gara\b|gara targu/.test(n))return{k:'rail',wall:'#e2c99a',band:'#7a3b2c',sign:'#1f4d86',pre:'GARA'};
 if(a==='fuel'||/rompetrol|\bmol\b|petrom|\bomv\b|lukoil|socar|benzinar/.test(n))return{k:'fuel',band:/rompetrol/.test(n)?'#c8232a':/petrom/.test(n)?'#1c4f9c':/omv/.test(n)?'#1d6b3c':/mol/.test(n)?'#1f7a4a':'#b3342c',wall:'#e8e8e6',sign:'#2b2f35'};
 if(/school|kindergarten|college|university/.test(a+' '+b)||/\bscoala|liceu|colegiu|gradinit/.test(n))return{k:'public',wall:'#e6cf9f',sign:'#3a4a63'};
 if(/hospital|clinic|doctors/.test(a+' '+b)||/spital|policlinic|ambulator/.test(n))return{k:'public',wall:'#e9ebe8',sign:'#1b6d8f'};
 if(/townhall|courthouse|police|library|arts_centre|theatre|community_centre|post_office|fire_station/.test(a)||/primari|judecator|politi|casa cultur|muzeu|bibliotec|posta/.test(n)||t.tourism==='museum')return{k:'public',wall:'#e9dcc0',sign:'#4a3a2a'};
 if(/hotel|guest_house|hostel/.test(t.tourism||'')||/\bhotel|pensiun/.test(n))return{k:'block',wall:'#ead9b8',sign:'#6b2737'};
 const c=a==='pharmacy'||/farmaci/.test(n)?'#14804a':/cafe|bar|pub/.test(a)||/cafe/.test(n)?'#4a3326':/restaurant|fast_food/.test(a)||/pizz|burger|kebab|cuptor|taverna/.test(n)?'#8a2f1f':a==='bank'||/banc|bank|bcr|brd/.test(n)?'#17407c':s==='car_parts'||s==='car_repair'||/auto/.test(n)?'#33383f':s||a||t.office?['#5a3a8c','#1f4fa3','#2f6b57','#7a2f55','#3f4a5a','#96591c'][Math.floor(rnd(n.length,n.charCodeAt(0)||1)*6)]:null;
 return c?{k:'sign',sign:c}:null;
}
/* firmă cu text; textul se adună într-o singură imagine */
function addSign(text,bg,fg,q,sg){signs.push({text:text.length>30?text.slice(0,29)+'…':text,bg,fg:fg||'#ffffff',q,f:sg>0})}
function signMeshes(){
 for(let p=0;p*64<signs.length;p++){const list=signs.slice(p*64,p*64+64),mj=TELEFON||GPUS?.5:1,t=tex(2048*mj,2048*mj,g=>{g.scale(mj,mj);g.textAlign='center';g.textBaseline='middle';list.forEach((s,i)=>{const x=(i%2)*1024,y=(i>>1)*64,w=s.w||8;g.fillStyle=s.bg;g.fillRect(x,y,1024,64);g.fillStyle=s.fg;g.save();g.translate(x+512,y+34);
   // literele păstrează proporția, oricât de lungă e firma
   const ar=(1024/64)/(s.ar||8);g.scale(ar,1);g.font='700 44px system-ui,sans-serif';const tw=g.measureText(s.text).width,mx=980/ar;if(tw>mx)g.scale(mx/tw,1);g.fillText(s.text,0,0);g.restore()})}),b=new Batch(t);
  list.forEach((s,i)=>{const u0=(i%2)/2+.001,u1=u0+.498,v1=1-(i>>1)/32-.0006,v0=v1-1/32+.0012;b.quad(...s.q,C('#ffffff'),s.f?u1:u0,v0,s.f?u0:u1,v1)});for(const m of b.tiles(true)){m.castShadow=false;m.material.userData.k='sign';scene.add(m);reg(m,420)}}
}
/* latura care dă spre stradă sau parcare */
function frontEdge(r,sign,min){let b=0,bs=-1e9;r.forEach((p,i)=>{const q=r[(i+1)%r.length],l=Math.hypot(q.x-p.x,q.z-p.z);if(l<(min||4))return;const nx=(q.z-p.z)/l*sign,nz=-(q.x-p.x)/l*sign,m={x:(p.x+q.x)/2,z:(p.z+q.z)/2};let s=Math.min(l,40)*.35;for(const d of[4,9,15,22]){const c={x:m.x+nx*d,z:m.z+nz*d};if(inLot(c)){s+=22-d*.4;break}const k=roadAt(c);if(k&&k.d<1){s+=24-d*.8;break}}if(s>bs){bs=s;b=i}});return b}
function church(B,r,v,name,by){
 let bl=0,ax=0,az=1;r.forEach((p,i)=>{const q=r[(i+1)%r.length],l=Math.hypot(q.x-p.x,q.z-p.z);if(l>bl){bl=l;ax=(q.x-p.x)/l;az=(q.z-p.z)/l}});
 const n=r.length,cx=r.reduce((s,p)=>s+p.x,0)/n,cz=r.reduce((s,p)=>s+p.z,0)/n,su=r.map(p=>(p.x-cx)*ax+(p.z-cz)*az),sv=r.map(p=>-(p.x-cx)*az+(p.z-cz)*ax);
 let hl=(Math.max(...su)-Math.min(...su))/2,hw=(Math.max(...sv)-Math.min(...sv))/2;if(hw>hl){[hl,hw]=[hw,hl];[ax,az]=[-az,ax]}hw=Math.min(hw,hl*.62);
 if(v==='ortodox'){let sg=1;const q=u=>roadAt({x:cx+ax*u,z:cz+az*u});if(/adormirea/i.test(name||'')?az*0+ax<0:ax<0){ax=-ax;az=-az}return orthodox(B,r,name,by,cx,cz,Math.atan2(ax,az),ax,az,hl,hw)}
 const a=Math.atan2(ax,az),W=C(v==='catolic'?'#ead9b9':'#f1ede2'),R=C(v==='ortodox'?'#5c6468':v==='catolic'?'#7c3527':'#6b5a4c'),G=C('#c9a13b'),h=v==='hall'?5:clamp(hw*1.35,4.2,8.5),P=(u,w)=>({x:cx+ax*u-az*w,z:cz+az*u+ax*w});
 rbox(B.arch,cx,cz,hw,hl,a,by,by+h,W,4.2);rbox(B.plain,cx,cz,hw+.12,hl+.12,a,by-1,by+.7,C('#8c877d'));gable(B.tile,cx,cz,hw,hl,a,by+h,hw*(v==='catolic'?1.25:.85),R,W,B.plain);
 const cross=(x,y,z,s)=>{rbox(B.plain,x,z,.05*s,.05*s,a,y,y+1.7*s,G);rbox(B.plain,x,z,.5*s,.05*s,a,y+1.0*s,y+1.12*s,G)};
 const west=P(roadAt(P(hl+8,0))?hl-.4:-hl+.4,0),tw=clamp(hw*.62,1.4,3);
 if(v==='catolic'){rbox(B.arch,west.x,west.z,tw,tw,a,by,by+h+8,W,4.2);prism(B.tile,west.x,west.z,4,a+Math.PI/4,by+h+8,by+h+17,tw*1.5,.05,R);cross(west.x,by+h+16.8,west.z,1.2)}
 else if(v==='hall'){cross(west.x,by+h+hw*.85,west.z,.8)}
 else{ // tamburi cu coif rotunjit
  const drum=(p,r0,y0,hh,s)=>{prism(B.arch,p.x,p.z,12,a,y0,y0+hh,r0,r0,W,false,4.2);let y=y0+hh;prism(B.plain,p.x,p.z,12,a,y,y+.25,r0+.3,r0+.3,R,true);y+=.25;for(const[k,q]of[[r0*1.02,.55],[r0*1.0,.6],[r0*.78,.55],[r0*.42,.5]].map((q,i,A)=>[q[0],q[1],A[i+1]?A[i+1][0]:.12]).map(q=>[q[0],[q[1]*r0*.75,q[2]]])){prism(B.plain,p.x,p.z,12,a,y,y+q[0],k,q[1],R);y+=q[0]}cross(p.x,y-.1,p.z,s)};
  rbox(B.arch,west.x,west.z,tw,tw,a,by,by+h+2.6,W,4.2);drum(west,tw*.92,by+h+2.6,3.6,1);if(hl>8)drum(P(0,0),clamp(hw*.62,1.6,3.4),by+h+hw*.45,3.4,1.2);
 }
 if(name){const f=P(west.x===P(hl-.4,0).x?hl+.55:-hl-.55,0),s=west.x===P(hl-.4,0).x?1:-1,L=1.9,q=(u,y)=>[f.x-az*u*s*L,by+y,f.z+ax*u*s*L];addSign(name,'#4a3a2a','#f3e6c4',[q(-1,2.5),q(1,2.5),q(1,3.05),q(-1,3.05)],1);signs[signs.length-1].ar=7}
 return{h:by+h+10,sh:by+h+hw*.5,cx,cz};
}
/* ================= CLĂDIRI DUPĂ FOTOGRAFII =================
   Fațade alcătuite din piese (ferestre, lizene, benzi, logii, vitrine, copertine, firme), după descrierea fiecărei clădiri. */
const FAT={
 '1326077894':{n:'Bloc nou',f:5,fh:2.95,h0:3.5,w:'#e8e8e6',alt:['#9da1a5',4,[2]],sp:3.1,win:['#3a3f45',.55,.9,2.35],log:[4,[1]],band:[[1,'#e0692b',.2]],vl:[8,'#e0692b'],pan:['#e8b81f'],soc:'#6e7276',vit:.45,cor:['#d8d8d6',.25,.1],ty:'block'},
 '50074958':{n:'Ambulatoriul de specialitate',dir:[0,1],f:3,fh:3.35,h0:3.7,w:'#e6e6e2',sp:2.9,win:['#f6f6f4',.56,.95,2.55],pil:['#4b4f54',.42,.3,1],cor:['#33373c',.9,.75],soc:'#8d8a84',cop:['#d8d8d4',6],sg:['#2456a6','#ffffff'],sy:4.3},
 '50074952':{n:'COMPARTIMENT PRIMIRI URGENȚE',dir:[0,1],f:3,fh:3.4,h0:3.9,w:'#9d9a92',sp:3.1,win:['#f6f6f4',.72,.8,2.55],pil:['#c3beb2',.85,.16,1],cor:['#5f3a2a',.35,.75],soc:'#8d877b',sg:['#1c4a94','#ffffff'],sy:3.72,sw:5.6,su:.6,ac:1,ui:3},
 '50073999':{n:'Spitalul Orășenesc',dir:[.55,.83],f:2,fh:4.1,h0:4.5,w:'#eeede8',sp:3.0,win:['#d4d4ce',.42,1.1,3.3],cls:'#ffffff',pil:['#f8f7f3',.34,.12,2],cor:['#f6f5f0',.45,.4],soc:'#b3ada2',fron:1,sg:['#2456a6','#ffffff'],sy:4.15},
 '977443666':{n:'Liceul „Vasile Conta”',f:4,fh:3.25,h0:3.6,w:'#ecebe6',sp:2.55,win:['#fafaf8',.86,.85,2.55],pil:['#7e342c',.4,.32,3],cor:['#6b2a26',.75,.6],soc:'#8a857c',cop:['#a5302a',9],sg:['#2456a6','#ffffff'],sy:7.05},
 '1591855586':{n:'Aer SportClub',f:2,fh:3.6,h0:3.9,w:'#c9ccd0',sp:2.4,gl:1,band:[[0,'#c2272d',.5],[1,'#c2272d',.5],[2,'#c2272d',.5]],vl:[4,'#c2272d'],cor:['#a9adb2',.9,.1],soc:'#4a4e53',sg:['#c2272d','#ffffff'],sy:7.05},
 '1035025553':{n:'',f:1,h0:6.6,w:'#474b50',sp:4,vit:1,vh:3.5,top:['#c8282d',4.0,4.75],port:[['#8a5a3a','#c9772f','#6b4a38'],22,5],cor:['#33363a',.3,.12],soc:'#33363a',fr:1},
 '1543148162':{n:'',f:1,h0:3.9,w:'#d9d4c8',sp:2.8,vit:1,vh:2.9,topE:['#d8702a','#34383d','#6b4a38','#d8702a'],cor:['#8c8f92',.3,.35],soc:'#5b5d60'},
 '977443667':{n:'SPĂLĂTORIE AUTO',f:1,h0:5.4,w:'#b9bec2',sp:3.7,gar:['#b0a48e','#23527f'],dir:[-.316,.949],cor:['#23527f',.12,.08],soc:'#8d8f90',sg:['#f3f4f4','#23407a'],sy:4.05},
 '977443665':{n:'',f:3,fh:3.25,h0:3.6,w:'#ecebe6',sp:2.6,win:['#fafaf8',.8,.85,2.5],pil:['#a97a62',.4,.2,3],cor:['#6b2a26',.55,.5],soc:'#8a857c'},
 '1097707570':{n:'',f:1,h0:4.3,w:'#d8b468',sp:4.6,win:['#6b4a38',.3,1.3,2.6],cor:['#6f7478',.3,.35],soc:'#8d8a84'},
 'j-medicon':{n:'MEDICON',f:2,fh:3.3,h0:3.5,w:'#f4f5f6',sp:3.4,win:['#2b3036',.34,.5,2.7],rar:1,cor:['#f4f5f6',.7,.02],soc:'#c9cbcd',us:1,sg:['#f4f5f6','#30353b'],sy:6.4}
};
const cM={},cC=c=>cM[c]||(cM[c]=C(c));
function fatB(B,edge,r,o,F){
 const{by,cx,cz,sign}=o;let fe=o.fe;if(F.dir){let b=-1;edge.forEach((e,i)=>{const a=e.P(0,0,0),c=e.P(0,0,1),v=((c[0]-a[0])*F.dir[0]+(c[2]-a[2])*F.dir[1]);if(v>.7&&e.l*v>b){b=e.l*v;fe=i}})}
 const h0=F.h0||3.5,fh=F.fh||3,n=F.f,h=h0+(n-1)*fh,p=B.plain,alb=cC('#ffffff');
 const q=(e,c,u0,u1,y0,y1,d)=>p.quad(e.P(u0,y0,d),e.P(u1,y0,d),e.P(u1,y1,d),e.P(u0,y1,d),cC(c),0,0,1,1),
  gl=(e,u0,u1,y0,y1,d)=>B.glaz.quad(e.P(u0,y0,d),e.P(u1,y0,d),e.P(u1,y1,d),e.P(u0,y1,d),alb,0,0,Math.max(.5,(u1-u0)/3),1),
  bx=(e,c,u0,u1,y0,y1,d)=>{q(e,c,u0,u1,y0,y1,d);const k=cC(c);for(const u of[u0,u1])p.quad(e.P(u,y0,0),e.P(u,y0,d),e.P(u,y1,d),e.P(u,y1,0),k,0,0,1,1);for(const y of[y0,y1])p.quad(e.P(u0,y,0),e.P(u1,y,0),e.P(u1,y,d),e.P(u0,y,d),k,0,0,1,1)};
 const top=h+(F.cor?F.cor[1]:.3);
 edge.forEach((e,i)=>{const l=e.l;if(l<.05)return;const fata=i===fe;q(e,F.w,0,l,-1.5,h,0);q(e,F.soc,0,l,-1,.5,.05);
  if(F.cor){const[c,ch,d]=F.cor;bx(e,c,-d,l+d,h-.05,h+ch,d)}
  if(l<2.2)return;const nb=Math.max(1,Math.round(l/F.sp)),w=l/nb,alt=j=>F.alt&&F.alt[2].includes((j+i)%F.alt[1]);
  // corpuri de altă culoare
  if(F.alt)for(let j=0;j<nb;j++)if(alt(j))bx(e,F.alt[0],j*w,(j+1)*w,0,h,.22);
  const usa=fata?F.ui===undefined?nb>>1:F.ui:-1;
  if(F.vit){const vh=F.vh||2.9,V=F.vit===1;if(!F.fr||fata||l>40){for(let j=0;j<nb;j++){if(!V&&!(fata&&j<nb*F.vit))continue;const a=j*w+.12,b=(j+1)*w-.12,d=alt(j)?.3:.08;q(e,'#23272b',a,b,.35,vh+.1,d);gl(e,a+.07,b-.07,.45,vh,d+.03)}
    if(F.top)bx(e,F.top[0],0,l,F.top[1],F.top[2],.9);
    if(F.topE)bx(e,F.topE[i%F.topE.length],0,l,vh+.15,h-.1,.25);
    if(F.port){const[pc,pas,pw]=F.port;let k=0;for(let u=pas*.35;u+pw<l;u+=pas){const c=pc[k++%pc.length];bx(e,c,u,u+.9,0,h+1.1,1.3);bx(e,c,u+pw-.9,u+pw,0,h+1.1,1.3);bx(e,c,u,u+pw,4.1,h+1.1,1.3)}}}}
  if(F.gar){q(e,'#cfd4d8',0,l,3.35,h,.05);for(let u=.2;u<l;u+=.32)q(e,'#9da4aa',u,u+.09,3.4,h-.05,.07);bx(e,F.gar[1],0,l,3.25,3.37,.1);for(const u of[.06,l-.06])bx(e,F.gar[1],u-.06,u+.06,0,h,.1);if(fata)for(let j=0;j<nb;j++){const a=j*w+.38,b=(j+1)*w-.38;q(e,'#e7e9ea',a-.1,b+.1,0,3.1,.06);q(e,F.gar[0],a,b,0,3.0,.09);for(const y of[.75,1.5,2.25])q(e,'#8f8471',a,b,y,y+.04,.1)}}
  else for(let f=0;f<n;f++){const y=f?h0+(f-1)*fh:0,H1=f?fh:h0;for(let j=0;j<nb;j++){const d=alt(j)?.22:0,a0=j*w,b0=a0+w;
    if(F.vit&&!f&&(F.vit===1||fata&&j<nb*F.vit))continue;
    if(F.gl){q(e,'#2b3036',a0+.04,b0-.04,y+.35,y+H1-.05,.05);gl(e,a0+.09,b0-.09,y+.42,y+H1-.12,.08);continue}
    if(j===usa&&!f){q(e,'#f2f2f0',a0+w*.14,b0-w*.14,0,2.75,d+.05);gl(e,a0+w*.2,(a0+b0)/2-.05,.12,2.6,d+.08);gl(e,(a0+b0)/2+.05,b0-w*.2,.12,2.6,d+.08);continue}
    if(F.log&&f&&F.log[1].includes((j+i)%F.log[0])){q(e,'#50555b',a0+.15,b0-.15,y+.1,y+fh-.3,.03);gl(e,a0+w*.3,b0-w*.25,y+.15,y+2.2,.06);bx(e,'#f1f1ef',a0+.1,b0-.1,y,y+1.02,.35);continue}
    if(!F.win)continue;const[wc,wf,s,t]=F.win,rar=F.rar&&!f&&(j+i)%2;if(rar)continue;
    const pn=F.pan&&f===1&&(j*7+i*3)%6===0,ww=w*wf/2,m=(a0+b0)/2,s1=y+(F.rar&&f&&j%3===1?s+.5:s),t1=Math.min(y+t,y+H1-.3);
    if(pn)q(e,F.pan[0],m-ww,m+ww,y+.05,s1-.08,d+.05);
    if(F.cls){q(e,F.cls,m-ww-.2,m+ww+.2,s1-.22,t1+.2,d+.05);bx(e,F.cls,m-ww-.32,m+ww+.32,t1+.2,t1+.42,d+.22)}
    q(e,wc,m-ww,m+ww,s1,t1,d+.07);const k=ww*2>1.9?3:ww*2>.9?2:1,kw=ww*2/k;for(let z=0;z<k;z++)gl(e,m-ww+z*kw+.06,m-ww+(z+1)*kw-.06,s1+.07,t1-.07,d+.1);
    bx(e,F.cls||'#cfd0ce',m-ww-.06,m+ww+.06,s1-.09,s1,d+.16)}}
  // aparate de aer condiționat, din loc în loc
  if(F.ac&&fata)for(let j=0;j<nb;j++)for(let f=0;f<n;f++)if((j*7+f*5)%4===0){const u=j*w+w*.93,y=f?h0+(f-1)*fh+.35:.8;bx(e,'#e2e3e0',u-.42,u+.42,y,y+.58,.5);q(e,'#5d6164',u-.3,u+.12,y+.08,y+.5,.51)}
  if(F.pil){const[c,pw,d,k]=F.pil;for(let j=0;j<=nb;j+=k)bx(e,c,clamp(j*w-pw/2,0,l-pw),clamp(j*w+pw/2,pw,l),k>1?.5:h0-.2,h,d)}
  for(const[f,c,hh]of F.band||[]){const y=f?h0+(f-1)*fh+(F.gl?.1:fh*.02):.2;if(y<h+.3)bx(e,c,0,l,y-hh/2,y+hh/2,F.gl?.2:.26)}
  if(F.vl)for(let j=F.vl[0]>>1;j<nb;j+=F.vl[0])bx(e,F.vl[1],j*w-.1,j*w+.1,h0-.1,h0+fh*(F.gl?1:2),.27);
  if(fata&&F.cop){const m=(usa+.5)*w,c=F.cop[1]/2;const D=2.6;const y0=3.0;bx(e,F.cop[0],Math.max(0,m-c),Math.min(l,m+c),y0,y0+.4,D);for(const u of[Math.max(.3,m-c+.3),Math.min(l-.3,m+c-.3)]){const a=e.P(u,0,D-.3);rbox(p,a[0],a[2],.13,.13,0,by-.3,by+y0,cC('#d9d9d5'));addPole({x:a[0],z:a[2],r:.16})}for(let s=0;s<3;s++)bx(e,'#b9b6ae',m-2.2-s*.15,m+2.2+s*.15,s?0:0,.34-s*.12,.6+s*.4)}
  if(fata&&F.fron){const m=l/2,k=Math.min(5,l*.25);bx(e,F.w,m-k,m+k,top,top+1.1,.4);bx(e,F.w,m-k*.55,m+k*.55,top+1.1,top+2,.4);bx(e,'#ffffff',m-k-.15,m+k+.15,top+1.0,top+1.14,.5);bx(e,'#ffffff',m-k*.55-.15,m+k*.55+.15,top+1.95,top+2.1,.5)}
  if(fata&&F.n&&F.sg){const W=F.sw||Math.min(l*.7,F.n.length*.42+.6),m=F.cop?(usa+.5)*w:l*(F.su||(F.us?.62:.5)),a=clamp(m-W/2,.2,l-W-.2),y=F.sy||4,d=F.cop?.45:.4,hh=.72;addSign(F.n,F.sg[0],F.sg[1],[e.P(a,y,d),e.P(a+W,y,d),e.P(a+W,y+hh,d),e.P(a,y+hh,d)],sign);signs[signs.length-1].ar=W/hh}
 });
 // acoperișul
 for(const f of faces(r))p.tri(...f.map(i=>[r[i].x,by+h+.02,r[i].z]),cC('#6d6c69'));
 return{h:by+top,cx,cz,type:F.ty||'public'}}
/* Biserica „Sfântul Haralambie”, după pozele din decembrie 2026: ziduri albe, turn pătrat deasupra intrării, acoperiș roșu cu streșini late, pridvor mic în față */
const HAR={x:4.35,z:-36.2,c:.985,s:-.175,Q:(u,v)=>({x:4.35+.985*u+.175*v,z:-36.2-.175*u+.985*v})}; // u = spre altar, v = spre dreapta
function haralB(B,r,name,by){const Q=HAR.Q,a=Math.atan2(HAR.c,HAR.s),pl=B.plain,W=C('#eef0f1'),W2=C('#dfe2e3'),R=C('#7a2f26'),D=C('#5a3a28'),D2=C('#7d5434'),SO=C('#a19b90'),GO=C('#d3ad3e'),h=6.9;
 // fața e întoarsă spre „out”, oricum ar fi date colțurile
 const fc=(b,p,c,out,u,v)=>{const A=p[0],e=[1,2].map(i=>p[i].map((k,j)=>k-A[j])),n=[e[0][1]*e[1][2]-e[0][2]*e[1][1],e[0][2]*e[1][0]-e[0][0]*e[1][2],e[0][0]*e[1][1]-e[0][1]*e[1][0]];if(n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0)p=p.length>3?[p[1],p[0],p[3],p[2]]:[p[1],p[0],p[2]];if(p.length>3)b.quad(...p,c,0,0,u||1,v||1);else b.tri(...p,c,[0,0,u||1,0,(u||1)/2,v||1])};
 const V=(u,v,y)=>{const q=Q(u,v);return[q.x,by+y,q.z]},up=[0,1,0],dn=[0,-1,0],dir=(u,v)=>[HAR.c*u+.175*v,0,HAR.s*u+.985*v];
 const box=(u,v,hv,hu,y0,y1,c,b)=>{const q=Q(u,v);rbox(b||pl,q.x,q.z,hv,hu,a,by+y0,by+y1,c)};
 // corpul: dreptunghi și altar în colțuri tăiate
 const O=[[1.2,-5],[17.5,-5],[22.4,-4.1],[25.4,-1.6],[25.4,1.6],[22.4,4.1],[17.5,5],[1.2,5]],n=O.length;
 const off=(d)=>O.map((p,i)=>{const A=O[(i+n-1)%n],Z=O[(i+1)%n],N=(s,t)=>{const l=Math.hypot(t[0]-s[0],t[1]-s[1]);return[(t[1]-s[1])/l,-(t[0]-s[0])/l]},x=N(A,p),y=N(p,Z),k=1+x[0]*y[0]+x[1]*y[1];return[p[0]+(x[0]+y[0])/k*d,p[1]+(x[1]+y[1])/k*d]});
 const E=off(1.15),I=off(-1.5),SC=off(.14),CO=off(.07);
 // fereastră în arc: ramă, geam sau obloane; w = jumătate din lățime
 const arc=(P,w,y0,y1,c,o,b)=>{const N=8,T=[[-w,y0],[w,y0]];for(let i=0;i<=N;i++){const t=i/N*Math.PI;T.push([Math.cos(t)*w,y1-w+Math.sin(t)*w])}for(let i=1;i<T.length-1;i++)fc(pl,[P(T[0][0],T[0][1],o),P(T[i][0],T[i][1],o),P(T[i+1][0],T[i+1][1],o)],c,b)};
 const fer=(P,b,w,y0,y1,fel)=>{arc(P,w+.13,y0-.13,y1+.13,C('#cdbd9c'),.05,b);arc(P,w,y0,y1,C(fel?'#6b4a24':'#2c343b'),.075,b);if(fel)for(let y=y0+.1;y<y1-.35;y+=.2)fc(pl,[P(-w,y,.1),P(w,y,.1),P(w,y+.09,.1),P(-w,y+.09,.1)],C('#c39a55'),b);else{for(const x of[0])fc(pl,[P(x-.03,y0,.09),P(x+.03,y0,.09),P(x+.03,y1,.09),P(x-.03,y1,.09)],C('#b9a884'),b);for(let y=y0+.45;y<y1-.2;y+=.5)fc(pl,[P(-w,y,.09),P(w,y,.09),P(w,y+.04,.09),P(-w,y+.04,.09)],C('#b9a884'),b)}
  fc(pl,[P(-w-.2,y0-.22,.16),P(w+.2,y0-.22,.16),P(w+.2,y0-.12,.16),P(-w-.2,y0-.12,.16)],W2,b)};
 for(let i=0;i<n;i++){const j=(i+1)%n,p=O[i],q=O[j],l=Math.hypot(q[0]-p[0],q[1]-p[1]),du=(q[0]-p[0])/l,dv=(q[1]-p[1])/l,N=[dv,-du],b=dir(...N),m=t=>[p[0]+du*t,p[1]+dv*t],F=(t,y,o)=>{const g=m(t);return V(g[0]+N[0]*o,g[1]+N[1]*o,y)};
  fc(pl,[F(0,-.6,0),F(l,-.6,0),F(l,h,0),F(0,h,0)],W,b);fc(pl,[V(...SC[i],-.6),V(...SC[j],-.6),V(...SC[j],.75),V(...SC[i],.75)],SO,b);fc(pl,[V(...SC[i],.75),V(...SC[j],.75),V(...q,.8),V(...p,.8)],SO,up);
  // rame de tencuială: stâlpi la colțuri și brâu sub streașină
  const bara=(t0,t1,y0,y1)=>{fc(pl,[F(t0,y0,.12),F(t1,y0,.12),F(t1,y1,.12),F(t0,y1,.12)],C('#f6f7f7'),b);for(const[t,k]of[[t0,-1],[t1,1]])fc(pl,[F(t,y0,0),F(t,y0,.12),F(t,y1,.12),F(t,y1,0)],W2,dir(du*k,dv*k));fc(pl,[F(t0,y0,0),F(t1,y0,0),F(t1,y0,.12),F(t0,y0,.12)],W2,dn)};
  bara(0,l,6.15,h);const k=l>12?4:l>8?2:1;for(let z=0;z<=k;z++){const t=clamp(z*l/k,.28,l-.28);bara(t-.28,t+.28,.8,6.15)}
  if(l>12)for(const t of[l*.375,l*.625])fer((x,y,o)=>F(t+x,y,o),b,.42,2.5,4.7);else if(l>4.5&&i<6&&i>0)fer((x,y,o)=>F(l/2+x,y,o),b,.4,2.5,4.7);
  // streașina: scândură dedesubt, muchie închisă, țiglă
  fc(pl,[V(...p,h),V(...q,h),V(...E[j],h-.35),V(...E[i],h-.35)],D2,dn);fc(pl,[V(...E[i],h-.35),V(...E[j],h-.35),V(...E[j],h-.13),V(...E[i],h-.13)],D,b);
  fc(B.tile,[V(...E[i],h-.13),V(...E[j],h-.13),V(...I[j],h+1.35),V(...I[i],h+1.35)],R,[b[0],1,b[2]],l/2,1.6);
  fc(pl,[V(...I[i],h+1.35),V(...I[j],h+1.35),V(12,0,h+1.35)],R,up)}
 // acoperișul înalt al navei
 {const y0=h+1.3,y1=h+5.4,A=[7.2,-3.6],Z=[7.2,3.6],K=[[17.2,-3.6],[21.2,-2.9],[23.6,-1],[23.6,1],[21.2,2.9],[17.2,3.6]],r1=[9.6,0],r2=[18.2,0];
  fc(B.tile,[V(...A,y0),V(...K[0],y0),V(...r2,y1),V(...r1,y1)],R,dir(0,-1).map((k,i)=>i===1?.6:k),5,2.4);fc(B.tile,[V(...Z,y0),V(...K[5],y0),V(...r2,y1),V(...r1,y1)],R,dir(0,1).map((k,i)=>i===1?.6:k),5,2.4);fc(B.tile,[V(...A,y0),V(...Z,y0),V(...r1,y1)],R,dir(-1,0).map((k,i)=>i===1?.4:k),3,2);
  for(let i=0;i<5;i++)fc(B.tile,[V(...K[i],y0),V(...K[i+1],y0),V(...r2,y1)],R,dir(1,(i-2)*.5).map((k,i)=>i===1?.6:k),1.6,2.4);
  for(let u=10;u<18.2;u+=1.4)box(u,0,.12,.7,h+5.33,h+5.5,C('#5e241d'))}
 const cruce=(u,v,y,k)=>{box(u,v,.055*k,.055*k,y,y+1.9*k,GO);box(u,v,.5*k,.055*k,y+1.2*k,y+1.32*k,GO);const q=Q(u,v);prism(pl,q.x,q.z,8,0,by+y-.15,by+y+.15,.05,.2*k,R);prism(pl,q.x,q.z,8,0,by+y+.15,by+y+.4,.2*k,.05,R)};cruce(18.2,0,h+5.4,.85);
 // turnul: zid neted, obloane arcuite pe fiecare latură, coif cu poale largi
 const tu=3.9,s=2.45,T1=13.7;box(tu,0,s,s,h,T1,W);for(let k=0;k<4;k++){const du=[1,0,-1,0][k],dv=[0,1,0,-1][k],b=dir(du,dv),F=(x,y,o)=>V(tu+du*(s+o)-dv*x,dv*(s+o)+du*x,y);
  const ba=(x0,x1,y0,y1)=>fc(pl,[F(x0,y0,.1),F(x1,y0,.1),F(x1,y1,.1),F(x0,y1,.1)],C('#f8f9f9'),b);ba(-s-.1,-s+.4,h+1,T1);ba(s-.4,s+.1,h+1,T1);ba(-s,s,T1-.5,T1);
  if(k||1)fer(F,b,.5,10.5,12.5,1);if(k===2){ba(-.06,.06,8.9,9.95);ba(-.36,.36,9.5,9.62)}
  // căpriorii de sub poale
  for(let x=-3.3;x<=3.31;x+=.66)fc(pl,[F(x-.06,T1-.3,.02),F(x+.06,T1-.3,.02),F(x+.06,T1-.42,1.25),F(x-.06,T1-.42,1.25)],D,dn)}
 {const q=Q(tu,0),k=Math.SQRT2,g=a+Math.PI/4;prism(pl,q.x,q.z,4,g,by+T1-.34,by+T1-.28,(s+1.35)*k,(s+1.35)*k,D2,true);for(let i=0;i<4;i++){const P=[[1,1],[-1,1],[-1,-1],[1,-1]],A=P[i],Z=P[(i+1)%4],m=s+1.35;if(i===0)fc(pl,[V(tu+m,-m,T1-.35),V(tu+m,m,T1-.35),V(tu-m,m,T1-.35),V(tu-m,-m,T1-.35)],D2,dn)}
  let y=T1-.28;for(const[r0,r1,d]of[[s+1.35,s+1.35,.16],[s+1.35,s*.92,1.05],[s*.92,s*.62,1.15],[s*.62,.12,3.0]]){prism(d<.2?pl:B.tile,q.x,q.z,4,g,by+y,by+y+d,r0*k,r1*k,d<.2?D:R);y+=d}cruce(tu,0,y,1.15)}
 // icoana de deasupra pridvorului și ferestrele înguste de lângă ea
 {const b=dir(-1,0),F=(x,y,o)=>V(1.2-o,x,y);for(const[w,c,o]of[[.52,'#c9b27a',.05],[.42,'#5b7f93',.07]])fc(pl,[F(-w,5.1,o),F(w,5.1,o),F(w,5.1+w*2.3,o),F(-w,5.1+w*2.3,o)],C(c),b);fc(pl,[F(-.17,5.2,.085),F(.17,5.2,.085),F(.17,5.85,.085),F(-.17,5.85,.085)],C('#a8493a'),b);for(const x of[-1.1,1.1])fer((t,y,o)=>F(x+t,y,o),b,.28,3.7,4.75)}
 // pridvorul
 {const c=Q(-.4,0),L=1.7,w=1.75;rbox(pl,c.x,c.z,w,L,a,by-.4,by+3.15,W);rbox(pl,c.x,c.z,w+.08,L+.08,a,by-.4,by+.45,SO);gable(B.tile,c.x,c.z,w+.15,L,a,by+3.15,1.15,R,W,pl);
  const f=-.4-L,b=dir(-1,0),F=(x,y,o)=>V(f-o,x,y);arc(F,.86,.2,2.62,C('#b8a88a'),.05,b);arc(F,.74,.2,2.5,C('#4a1f1a'),.07,b);fc(pl,[F(-.02,.2,.09),F(.02,.2,.09),F(.02,2.4,.09),F(-.02,2.4,.09)],C('#2a120f'),b);fc(pl,[F(-.45,3.05,.05),F(.45,3.05,.05),F(.45,3.7,.05),F(-.45,3.7,.05)],C('#d8cfbd'),b);
  // copertina de fier și treapta
  fc(pl,[F(-1.25,2.75,.05),F(1.25,2.75,.05),F(1.25,2.62,1.1),F(-1.25,2.62,1.1)],C('#3a4046'),up);fc(pl,[F(-1.25,2.74,.05),F(1.25,2.74,.05),F(1.25,2.61,1.1),F(-1.25,2.61,1.1)],C('#2a2f34'),dn);for(const x of[-1.2,1.2])fc(pl,[F(x-.03,1.7,.06),F(x+.03,1.7,.06),F(x+.03,2.62,1.05),F(x-.03,2.62,1.05)],C('#23272b'),b);
  const t=Q(f-.6,0);rbox(pl,t.x,t.z,1.3,.6,a,by-.2,by+.16,C('#b3ada2'));for(const v of[-1,1])fer((x,y,o)=>V(-.4+x,v*(w+o),y),dir(0,v),.3,1.2,2.4);
  addBuilding([[f,-w],[1.3,-w],[1.3,w],[f,w]].map(p=>Q(...p)))}
 return{h:by+19,sh:by+h+2.5,cx:Q(13,0).x,cz:Q(13,0).z}}
/* curtea bisericii: gard vișiniu cu stâlpi de piatră, stâlpișori spre parcare, felinar vechi, avizier, brazi, tuia și teiul tuns */
function haralC(B,trees){if(!GEO)return;const Q=HAR.Q,pl=B.plain,a=Math.atan2(HAR.c,HAR.s),pi=C('#cfc4a6'),pi2=C('#e0d8c0'),v1=C('#5c1f1d'),v2=C('#7a2c28'),F=[[-6.4,12.6],[-6.4,-10.6],[27.5,-10.6],[27.5,12.6]];
 for(let i=0;i<4;i++){const A=Q(...F[i]),Z=Q(...F[(i+1)%4]),L=Math.hypot(Z.x-A.x,Z.z-A.z),n=Math.round(L/2.75),dx=(Z.x-A.x)/L,dz=(Z.z-A.z)/L,h=Math.atan2(dx,dz),P=t=>({x:A.x+dx*t,z:A.z+dz*t}),ok=p=>!onRoad(p,.3)&&!inBuilding(p);
  for(let k=0;k<n;k++){const w=L/n,p=P(k*w),m=P((k+.5)*w);if(!ok(p)||!ok(m)||!ok(P((k+1)*w)))continue;rbox(pl,p.x,p.z,.2,.2,h,-.3,1.75,pi);rbox(pl,p.x,p.z,.27,.27,h,1.75,1.86,pi2);prism(pl,p.x,p.z,4,h+Math.PI/4,1.86,1.98,.37,.03,pi2);
   rbox(pl,m.x,m.z,.13,w/2-.2,h,-.3,.38,pi);rbox(pl,m.x,m.z,.02,w/2-.2,h,.44,1.6,v1);for(let y=.46;y<1.55;y+=.145)rbox(pl,m.x,m.z,.038,w/2-.22,h,y,y+.1,v2)}
  // de lovit: gardul e zid adevărat
  const nx=-dz*.14,nz=dx*.14;let s=-1;for(let k=0;k<=n;k++){const g=k<n&&ok(P(k*L/n))&&ok(P((k+.5)*L/n))&&ok(P((k+1)*L/n));if(g&&s<0)s=k;if(!g&&s>=0){const p=P(s*L/n),q=P(k*L/n);addBuilding([{x:p.x+nx,z:p.z+nz},{x:q.x+nx,z:q.z+nz},{x:q.x-nx,z:q.z-nz},{x:p.x-nx,z:p.z-nz}]);buildings[buildings.length-1].low=true;s=-1}}}
 for(let t=.32;t<.80;t+=.052){const p={x:-7-12*t+3.35,z:-61+47*t+.8};if(onRoad(p,.15)||inBuilding(p))continue;prism(pl,p.x,p.z,8,0,0,.85,.055,.05,C('#8e2a2c'));prism(pl,p.x,p.z,8,0,.85,.92,.05,.01,C('#8e2a2c'));addPole({x:p.x,z:p.z,r:.08})}
 // felinarul cu patru brațe
 {const p=Q(-8.0,-1.6),g=C('#22372f'),al=C('#e9e6d6');prism(pl,p.x,p.z,8,0,0,1.0,.15,.11,g);prism(pl,p.x,p.z,8,0,1,4.4,.075,.055,g);const fel=(x,z,y)=>{prism(pl,x,z,6,0,y,y+.06,.08,.13,g);prism(pl,x,z,6,0,y+.06,y+.42,.11,.19,al);prism(pl,x,z,6,0,y+.42,y+.62,.24,.03,g)};fel(p.x,p.z,4.4);for(let i=0;i<4;i++){const t=a+i*Math.PI/2,x=p.x+Math.sin(t)*.72,z=p.z+Math.cos(t)*.72;rbox(pl,(p.x+x)/2,(p.z+z)/2,.022,.36,t,3.62,3.67,g);rbox(pl,(p.x+x)/2,(p.z+z)/2,.018,.3,t,3.42,3.45,g);fel(x,z,3.7)}addPole({x:p.x,z:p.z,r:.16})}
 // avizierul din fața porții
 {const p=Q(-7.3,-7.2),w=C('#4a2a1a'),R=[Math.cos(a),-Math.sin(a)];for(const k of[-.75,.75])rbox(pl,p.x+R[0]*k,p.z+R[1]*k,.05,.05,a,0,2.1,w);rbox(pl,p.x,p.z,.85,.06,a,.95,2.1,w);const q=Q(-7.38,-7.2);rbox(pl,q.x,q.z,.72,.02,a,1.05,1.98,C('#b9ae95'));const f=Q(-7.41,-7.2);[[-.45,1.3,.16,.5],[0,1.22,.2,.6],[.42,1.35,.17,.45],[0,1.12,.3,.08]].forEach(([k,y,x,d])=>rbox(pl,f.x+R[0]*k,f.z+R[1]*k,x,.01,a,y,Math.min(1.93,y+d),C('#eef2f3')));addPole({x:p.x,z:p.z,r:.3})}
 for(const[u,v,kd,sz]of[[3,-8.6,3,.95],[9.5,-9,3,1.05],[-3.2,10.8,3,.95],[2.5,10.6,3,1.1],[9,11,3,1.0],[16,10.8,3,1.1],[-4.6,-4.4,2,1.15],[-3.3,4.6,0,1.25]]){const p=Q(u,v);if(!onRoad(p,.8)&&!inBuilding(p))trees.push({x:p.x,z:p.z,kd,sz,isl:1})}}
/* Medicon nu e trecut în harta deschisă: cubul alb de lângă biserica de pe Obor, cu parcarea pavată din față */
/* ================= LOCURI REFĂCUTE DUPĂ FOTOGRAFIILE DIN TEREN ================= */
const FARA=[{x:51.5,z:-123,r:8.5}],faraLoc=q=>!!GEO&&FARA.some(f=>Math.hypot(q.x-f.x,q.z-f.z)<f.r);
function orasW(data){if(!GEO||data.ways.some(w=>w.id==='j-prav')||!data.ways.some(w=>w.id==='1161003854'))return;data.pts=data.pts.filter(p=>p.t.name!=='Farmacia Elena');for(const p of data.pts)if(p.t.name==='Orange'&&Math.hypot(p.x+2.9,p.z+262.6)<2){p.x=-4.6;p.z=-268.2}const R=(c,d,hu,hv)=>[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>({x:c.x+d.x*hu*a-d.z*hv*b,z:c.z+d.z*hu*a+d.x*hv*b}));
 // prăvăliile joase din colțul Cuza Vodă cu Eminescu; betonul din fața spălătoriei
 data.ways.push({id:'j-prav',g:R({x:44.6,z:-274.2},{x:.975,z:.223},7.4,3.5),t:{building:'retail','building:levels':'1'}},{id:'j-spal-p',g:R({x:170.2,z:-142.6},{x:.949,z:.316},5.8,6.1),t:{amenity:'parking',fara:'1'}})}
/* parcarea, gardurile colorate și copacii din fața Liceului „Vasile Conta” */
function contaFata(S,B,trees){if(!GEO)return;const w=S.find(q=>q.id==='164293865'&&q.r);if(!w)return;const K=['#7d4a50','#cfc6a0','#2a4fae'].map(C),P=mkPath(offsetPts(w.g,w.r.W/2+LUNG+.55)),T=mkPath(offsetPts(w.g,w.r.W/2+LUNG+2.6));let n=0;
 for(let u=0;u+2.3<P.len;u+=2.5){const a=pos(P,u),b=pos(P,u+2.3);if(a.x<196||a.x>262||Math.abs(a.x-228)<2.6||onRoad(a,.3)||onRoad(b,.3)||inBuilding(a))continue;const k=K[n++%3],Q=(t,y)=>[a.x+(b.x-a.x)*t,y,a.z+(b.z-a.z)*t],bar=(t0,y0,t1,y1,e)=>{const dx=(t1-t0)*2.3,dy=y1-y0,l=Math.hypot(dx,dy)||1,ux=-dy/l*e/2.3,uy=dx/l*e;B.plain.quad(Q(t0+ux,y0+uy),Q(t0-ux,y0-uy),Q(t1-ux,y1-uy),Q(t1+ux,y1+uy),k,0,0,1,1)};
  rbox(B.plain,a.x,a.z,.04,.04,Math.atan2(a.dx,a.dz),0,1.12,k);for(const y of[.28,.98])bar(0,y,1,y,.028);for(const t of[.34,.66])bar(t,.28,t,.98,.022);bar(.34,.63,.5,.95,.022);bar(.5,.95,.66,.63,.022);bar(.66,.63,.5,.31,.022);bar(.5,.31,.34,.63,.022);for(const t of[.17,.83]){bar(t-.1,.45,t+.1,.45,.018);bar(t-.1,.81,t+.1,.81,.018);bar(t-.1,.45,t-.1,.81,.018);bar(t+.1,.45,t+.1,.81,.018)}
  addPole({x:(a.x+b.x)/2,z:(a.z+b.z)/2,r:.12});addPole({x:a.x,z:a.z,r:.1})}
 let i=0;for(let u=2;u<T.len;u+=6.2,i++){const p=pos(T,u);if(p.x<197||p.x>261||Math.abs(p.x-228)<3.4||inBuilding(p)||onRoad(p,.6))continue;trees.push({x:p.x,z:p.z,kd:i%4===2?7:i%3===1?8:0,sz:1.25+rnd(p.x,p.z)*.45,isl:1})}}
/* cele două turnuri de beton cu antene de pe strada Oituz */
function turnuri(B){if(!GEO)return;for(const[x,z,h]of[[49.4,-119.4,21.5],[40.2,-122.7,21.5]]){if(onRoad({x,z},1.2))continue;const a=.32,k=C('#8f8d87'),k2=C('#7d7b75');rbox(B.plain,x,z,1.15,1.15,a,-.5,h,k);rbox(B.plain,x,z,1.25,1.25,a,-.5,4.6,k2);for(let y=6.5;y<h;y+=2.4)rbox(B.plain,x,z,1.165,1.165,a,y,y+.05,k2);
  const ax=Math.cos(a),az=-Math.sin(a),P=(u,v)=>({x:x+ax*u+Math.sin(a)*v,z:z+az*u+Math.cos(a)*v}),alb=C('#e4e6e6'),ng=C('#3a3d40');for(const[u,v]of[[1.15,.5],[1.2,-.4],[.2,1.2],[-.9,-.6],[-.3,1.15]]){const p=P(u,v);rbox(B.plain,p.x,p.z,.035,.035,a,h-1,h+3.1,ng);rbox(B.plain,p.x,p.z,.14,.08,a,h+1,h+2.9,alb)}
  for(const u of[-.22,.22]){const p=P(u,1.45);rbox(B.plain,p.x,p.z,.02,.02,a,3,h,ng)}for(let y=3.2;y<h;y+=.6){const p=P(0,1.45);rbox(B.plain,p.x,p.z,.22,.015,a,y,y+.03,ng)}addBuilding([[-1.2,-1.2],[1.2,-1.2],[1.2,1.2],[-1.2,1.2]].map(([u,v])=>P(u,v)));buildings[buildings.length-1].r.valH=h}}
/* ================= URGENȚELE: aleea cu barieră, intrarea acoperită, locurile de parcare din față ================= */
const UPU0={x:-6.9,z:-446},UPD={x:.982,z:.189},UPP=(u,v)=>({x:UPU0.x+UPD.x*u-UPD.z*v,z:UPU0.z+UPD.z*u+UPD.x*v});
function upuW(data){if(!GEO||data.ways.some(w=>w.id==='j-upu')||!data.ways.some(w=>w.id==='50074952'))return;const a=UPP(14,3.4),b=UPP(21,4.6);
 data.ways.push({id:'j-upu',g:[a,b,{x:18.6,z:-431.2},{x:22.6,z:-425},{x:24.2,z:-416.7}],t:{highway:'service',service:'driveway',surface:'asphalt',width:'4.2'}});
 const s={x:.975,z:.223},c={x:4.2,z:-427.6},hu=11.6,hv=2.6;data.ways.push({id:'j-upu-p',g:[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([i,j])=>({x:c.x+s.x*hu*i-s.z*hv*j,z:c.z+s.z*hu*i+s.x*hv*j})),t:{amenity:'parking'}})}
function upuFata(B,trees,S){if(!GEO||!S.some(w=>w.id==='j-upu'))return;const p=B.plain,A=Math.atan2(-UPD.z,UPD.x),Q=(u,y,v)=>{const q=UPP(u,v);return[q.x,y,q.z]},q=(a,b,c,d,k)=>p.quad(a,b,c,d,C(k),0,0,1,1),b0=Math.max(...[[0,0],[12,3.4]].map(([u,v])=>{const e=UPP(u,v);return H(e.x,e.z)}));
 const by=b0,L=12.4,D=3.3,bx=(u0,u1,v0,v1,y0,y1,k)=>{const c=UPP((u0+u1)/2,(v0+v1)/2);rbox(p,c.x,c.z,(u1-u0)/2,(v1-v0)/2,A,y0,y1,C(k))};
 // pereții mați ai intrării, pe rame închise la culoare; capătul dinspre alee e deschis
 const gl='#bdb8a8',rm='#77736a';bx(0,L,D-.05,D+.05,by-.3,by+.35,'#8f8a80');q(Q(0,by+.35,D),Q(L-2.6,by+.35,D),Q(L-2.6,by+2.75,D),Q(0,by+2.75,D),gl);q(Q(0,by+.35,D-.04),Q(L-2.6,by+.35,D-.04),Q(L-2.6,by+2.75,D-.04),Q(0,by+2.75,D-.04),gl);q(Q(0,by,0),Q(0,by,D),Q(0,by+2.75,D),Q(0,by+2.75,0),gl);
 for(let u=0;u<=L-2.5;u+=1.62)bx(u-.03,u+.03,D-.02,D+.06,by,by+2.8,rm);for(const y of[1.15,1.95])bx(0,L-2.6,D,D+.05,by+y,by+y+.05,rm);bx(L-.09,L+.03,D-.09,D+.03,by,by+2.8,rm);
 // acoperișul din tablă, puțin înclinat
 q(Q(-.5,by+3.5,-.1),Q(-.5,by+2.8,D+.6),Q(L+.7,by+2.8,D+.6),Q(L+.7,by+3.5,-.1),'#7a4438');q(Q(-.5,by+2.72,D+.6),Q(L+.7,by+2.72,D+.6),Q(L+.7,by+2.92,D+.6),Q(-.5,by+2.92,D+.6),'#5d332a');q(Q(L+.7,by+2.72,D+.6),Q(L+.7,by+2.72,0),Q(L+.7,by+3.5,-.1),Q(L+.7,by+2.8,D+.6),'#5d332a');for(let u=0;u<L+.6;u+=.55)q(Q(u,by+3.51,-.1),Q(u,by+2.82,D+.6),Q(u+.08,by+2.82,D+.6),Q(u+.08,by+3.51,-.1),'#66382e');
 addBuilding([UPP(0,0),UPP(L-2.6,0),UPP(L-2.6,D),UPP(0,D)]);buildings[buildings.length-1].r.valH=by+3;
 // lucarna de pe acoperiș
 {const h=by+3.9+2*3.4+.6,u0=11,u1=20.5;bx(u0+1.1,u1-1.1,-7.2,-2.8,h-.2,h+1.7,'#8b8d88');for(let i=0;i<6;i++)bx(u0+1.5+i*1.12,u0+2.4+i*1.12,-2.85,-2.74,h+.35,h+1.45,'#2d3236');const e=(u,y,v)=>Q(u,y,v);q(e(u0,h+.2,-2.5),e(u1,h+.2,-2.5),e(u1-1.2,h+2,-2.6),e(u0+1.2,h+2,-2.6),'#5f7566');bx(u0+.7,u1-.7,-7.4,-2.6,h+1.65,h+1.85,'#55705f');bx(.1,31,-14.8,0,h-.35,h-.12,'#5a7363')}
 // trotuarul dintre locurile de parcare și iarbă
 for(let i=0;i<12;i++){const f=(k,v)=>{const x=4.2+.975*(-11.6+k*1.95)-.223*v,z=-427.6+.223*(-11.6+k*1.95)+.975*v;return[x,G(x,z)+.12,z]};const a=f(i,-2.7),b=f(i+1,-2.7),c=f(i+1,-4.5),d=f(i,-4.5);if([a,b,c,d].some(e=>onRoad({x:e[0],z:e[2]},.1)))continue;q(a,b,c,d,i%2?'#a4988a':'#a89c8e');q([a[0],a[1]-.2,a[2]],[b[0],b[1]-.2,b[2]],b,a,'#b5b0a4')}
 // bariera ridicată și stâlpul din partea cealaltă
 {const a={x:20.4,z:-421.3},c={x:27.4,z:-420.6};for(const[z,h,k]of[[a,1.05,'#dd6a33'],[c,.95,'#dd6a33']]){if(onRoad(z,-.3))continue;const y=G(z.x,z.z);rbox(p,z.x,z.z,z===a?.17:.06,z===a?.17:.06,.2,y,y+h,C(k));addPole({x:z.x,z:z.z,r:z===a?.25:.1})}const y=G(a.x,a.z);for(let i=0;i<8;i++)rbox(p,a.x+.05*i,a.z,.035,.035,.2,y+1+i*.52,y+1.53+i*.52,C(i%2?'#c4262b':'#f2f2ee'))}
 // felinarul cu două globuri
 {const c={x:3.5,z:-433.6},y=G(c.x,c.z);prism(p,c.x,c.z,8,0,y,y+3.3,.06,.045,C('#26282b'),true);for(const s of[1,-1]){rbox(p,c.x+s*.25,c.z,.25,.025,0,y+3.25,y+3.32,C('#26282b'));for(const[a,b,r]of[[3.0,3.14,.13],[3.14,3.3,.17],[3.3,3.42,.11]])prism(p,c.x+s*.5,c.z,10,0,y+a-.1,y+b-.1,r,r*.95,C('#f3f1e8'),true)}addPole({x:c.x,z:c.z,r:.14})}
 for(const[x,z,k,s]of[[-10.2,-436.6,3,1.35],[-8.2,-432.8,3,.8],[11.4,-433.2,5,.6],[27.2,-427.6,5,.55]])if(!onRoad({x,z},.8)&&!inBuilding({x,z}))trees.push({x,z,kd:k,sz:s,isl:1,blue:k===3?1:0})}
function mediconW(data){if(!GEO||!data.ways.some(w=>w.id==='1221924786')||data.ways.some(w=>w.id==='j-medicon'))return;const c={x:206,z:58.5},d={x:.9,z:.436},P=(u,v)=>({x:c.x+d.x*u-d.z*v,z:c.z+d.z*u+d.x*v}),R=(a,b,e,f)=>[P(a,e),P(b,e),P(b,f),P(a,f),P(a,e)];data.ways.push({id:'j-medicon',g:R(-5.5,5.5,-4.6,4.6),t:{building:'clinic',name:'Medicon','building:levels':'2'}},{id:'j-medicon-p',g:R(6.6,21,-8,8),t:{amenity:'parking',surface:'paving_stones'}})}
function building(B,r,t,name,id,pois){
 const ph=opts.photos&&photos&&photos.buildings[id],n=r.length,cx=r.reduce((s,p)=>s+p.x,0)/n,cz=r.reduce((s,p)=>s+p.z,0)/n;
 let area=0;r.forEach((p,i)=>{const q=r[(i+1)%n];area+=p.x*q.z-q.x*p.z});const sign=Math.sign(area)||1;area=Math.abs(area/2);
 const k=rnd(cx,cz),k2=rnd(cz,cx),bt=t.building||'',lv=parseFloat(((OVR[id]||{}).t||t)['building:levels']||t['building:levels']),by=Math.min(...r.map(p=>H(p.x,p.z)));
 if(GEO&&id==='975373537')return haralB(B,r,name,by);
 if(GEO&&FAT[id]&&!HM.bl[id])return fatB(B,r.map((p,i)=>{const q=r[(i+1)%n],l=Math.hypot(q.x-p.x,q.z-p.z)||1e-6,dx=(q.x-p.x)/l,dz=(q.z-p.z)/l,nx=dz*sign,nz=-dx*sign;return{l,P:(s,y,o)=>[p.x+dx*s+nx*(o||0),y+by,p.z+dz*s+nz*(o||0)],dx,dz}}),r,{by,cx,cz,sign,fe:frontEdge(r,sign,5)},FAT[id]);
 const ov=OVR[id];if(ov){name=ov.name||name;t={...t,...ov.t}}let th=ov&&ov.k?{k:ov.k,wall:ov.wall}:theme(t,name);const sp=ov&&ov.k?null:spec(id,name);if(!th||th.k==='sign')for(const p of pois||[]){const q=theme(p.t,p.t.name);if(q&&(q.k==='church'&&area<1500||/market|fuel|station|rail|glass/.test(q.k)&&(area>220||q.k==='fuel'))){th=q;name=name||p.t.name;break}}
 if(th&&th.k==='church'&&area>25)return church(B,r,th.v,name,by);
 let type='house';
 if(ov&&/^(modern|primarie)$/.test(ov.k))type=ov.k;else if(sp)type='block';else if(th&&/public|block|^shop|^house/.test(th.k))type=th.k;else if(th&&/mall|market|glass|station|rail|fuel/.test(th.k))type=th.k;
 else if(/school|public|civic|college|hospital/.test(bt))type='public';
 else if(/industrial|warehouse|garage|shed|roof|hangar/.test(bt)||(area>1300&&!lv))type='hall';
 else if(/retail|commercial|supermarket|kiosk/.test(bt)||t.shop)type='shop';
 else if(/apartments|residential/.test(bt)&&area>150||lv>=3||(area>260&&Math.hypot(cx,cz)<650)||/^(bl|bloc|sc)\b/i.test(name||''))type='block';
 let floors=lv||({house:area>110&&k>.55?2:1,block:k>.3?5:4,public:3,mall:4,shop:k>.6?2:1,hall:2,market:2,glass:2,station:1,rail:2,fuel:1})[type];
 if(ph&&ph.h&&!lv&&!t.height)floors=Math.round(ph.h/3);floors=Math.max(1,Math.min(12,Math.round(floors)));
 const fh=3,h=parseFloat(t.height)||(type==='market'?6.8:type==='glass'?8.4:type==='fuel'?3.6:type==='station'?4.6:type==='block'?3.4+(floors-1)*2.85:floors*fh+(type==='hall'?1:.3));
 const pick=a=>C(a[Math.floor(k*a.length)%a.length]),white0=C('#ffffff');
 const col=ph&&ph.c?C(ph.c):th&&th.wall?C(th.wall).multiplyScalar(ov?.8:1):pick({house:['#f3ead9','#e8cfa8','#f6f4ee','#d9e2d0','#f1d3bd','#e6dcc4','#efe0a6'],block:k2>.94?['#efe9dc','#e9d9b9','#d9dde0']:['#c3b594','#b9ae97','#bcb8ac','#b7a584','#a9a59a','#c6b48e','#aeb0a9','#beab91'],public:['#efe3c6','#e8d3b0','#f2eee4'],shop:['#f0f0ee','#d9dde2','#e7d9c3'],hall:['#b9c0c6','#c9bfae','#aeb9c2']}[type]||['#dddddd']);
 const roof0=C((type==='block'?['#4b3a33','#5a4238','#6b4436','#54504c']:['#83463a','#6f362c','#7c8388','#8b959b','#57463d','#555d5b','#643a30'])[Math.floor(k2*(type==='block'?4:7))]),accent=C(['#8c7a5e','#6f6658','#7b8a78','#a08a62','#8a6a55','#6c7480'][Math.floor(rnd(k,k2)*6)]);
 const P0=pois||[],ground=type==='shop'||(type==='block'&&(P0.length>0||k2>.62)),bay={block:3.2,house:3,public:3,shop:4,hall:4,market:5,glass:3.4,station:3.4,rail:3,fuel:4}[type];
 const fe=/mall|market|glass|station|rail|fuel/.test(type)||(th&&th.sign&&name)?frontEdge(r,sign,5):-1,look=rnd(k2,k),main=type==='block'?B.block:B[{shop:'block',market:'hall',glass:'hall',station:'shop',rail:'public',fuel:'hall'}[type]||type],taken={};
 const edge=[];r.forEach((p,i)=>{const q=r[(i+1)%n],l=Math.hypot(q.x-p.x,q.z-p.z)||1e-6,dx=(q.x-p.x)/l,dz=(q.z-p.z)/l,nx=dz*sign,nz=-dx*sign;edge[i]={l,P:(s,y,o)=>[p.x+dx*s+nx*(o||0),y+by,p.z+dz*s+nz*(o||0)],dx,dz,nx,nz,p}});
 const put1=(i,s0,s1,y0,y1,text,bg,fg,o)=>{const P=edge[i].P;addSign(text,bg,fg,[P(s0,y0,o||.16),P(s1,y0,o||.16),P(s1,y1,o||.16),P(s0,y1,o||.16)],sign);signs[signs.length-1].ar=(s1-s0)/(y1-y0)};
 if(type==='primarie')return{...primarieB(B,edge,r,{by}),cx,cz,type};
 if(type==='modern'){const m=modernB(B,edge,r,{by,cx,cz}),fi=frontEdge(r,sign,5);if(name&&fi>=0){const l=edge[fi].l,w=Math.min(7,l*.6);put1(fi,(l-w)/2,(l+w)/2,2.7,3.4,name,'#3d4248','#ffffff',.5)}return{...m,cx,cz,type}}
 if(type==='mall'){const m=mallB(B,edge,r,{by,cx,cz,sign,fe:fe<0?0:fe,name});return{...m,cx,cz,type}}
 const bl=type==='block'&&!ph?blockB(B,edge,r,{by,h,floors,k,k2,area,cx,cz,sp,shops:sp?!!sp.s||P0.length>0&&sp.s!==0:P0.length>0||nearBoul(cx,cz,48)&&k2>.12||t.shop,col:sp?C(sp.w).multiplyScalar(.74):th&&th.wall?C(th.wall):null}):null;
 if(!bl)r.forEach((p,i)=>{
  const{l,P}=edge[i];if(l<.05)return;const nb=Math.max(1,Math.round(l/bay)),gh=Math.min(fh+.2,h),uv=ph&&photos.uv[id+'/'+i];
  if(uv){photoWalls.push({uv,q:[P(0,0),P(l,0),P(l,h),P(0,h)]});return}
  const base=H(p.x,p.z)-by>1.2||by>.5?-3:0;if(base)B.plain.quad(P(0,base),P(l,base),P(l,0),P(0,0),C('#8a857b'),0,0,1,1);
  if(type==='market'||type==='fuel'){
   if(i===fe&&l>7){const gw=type==='fuel'?l-.6:l*.82,a=(l-gw)/2,gt=Math.min(4.2,h-1.2);main.wall(P(0,0),P(l,0),P(l,h),P(0,h),col,0,0,nb,2,.8);B.shop.wall(P(a,.1,.1),P(a+gw,.1,.1),P(a+gw,gt,.1),P(a,gt,.1),C('#e8ecef'),0,.02,Math.max(1,Math.round(gw/4)),.78,.8)}
   else main.wall(P(0,0),P(l,0),P(l,h),P(0,h),col,0,0,nb,2,.72);
   const b0=type==='fuel'?h-.9:h-2.6,b1=type==='fuel'?h:h-.8;B.plain.quad(P(0,b0,.14),P(l,b0,.14),P(l,b1,.14),P(0,b1,.14),C(th.band),0,0,1,1);
  }else if(type==='glass'){
   const g=C('#2e3338'),R=C(th.band);main.wall(P(0,0),P(l,0),P(l,h),P(0,h),C('#a7adb3'),0,0,nb,3,.75);B.plain.quad(P(0,h-1.6,.05),P(l,h-1.6,.05),P(l,h-1.1,.05),P(0,h-1.1,.05),g,0,0,1,1);
   if(i===fe){for(const[y0,y1]of[[.45,3.25],[4.15,6.3]])B.glaz.quad(P(.8,y0,.12),P(l-.8,y0,.12),P(l-.8,y1,.12),P(.8,y1,.12),white0,0,0,Math.round(l/3.2),1);
    for(const[y0,y1]of[[0,.42],[3.25,4.15],[6.3,6.85]])B.plain.quad(P(0,y0,.2),P(l,y0,.2),P(l,y1,.2),P(0,y1,.2),y0?R:g,0,0,1,1);for(const s of[0,l*.62,l-.8])B.plain.quad(P(s,0,.22),P(s+.8,0,.22),P(s+.8,6.85,.22),P(s,6.85,.22),R,0,0,1,1)}
  }else if(ground&&l>3)B.shop.wall(P(0,0),P(l,0),P(l,gh),P(0,gh),type==='shop'?col:accent.clone().lerp(white0,.6),0,0,nb,1,.72);
  else if(type==='house'&&l>5){B.door.wall(P(0,0),P(3,0),P(3,gh),P(0,gh),col,0,0,1,1,.66);main.wall(P(3,0),P(l,0),P(l,gh),P(3,gh),col,0,0,Math.max(1,Math.round((l-3)/bay)),1,.66)}
  else main.wall(P(0,0),P(l,0),P(l,gh),P(0,gh),col,0,0,nb,1,.66);
  if(!/market|glass|fuel/.test(type)&&h>gh)main.quad(P(0,gh),P(l,gh),P(l,h),P(0,h),col,0,0,nb,Math.max(1,Math.round((h-gh)/fh)));
  if(type==='block'&&h>6)for(let j=1;j<nb;j+=3)if(rnd(p.x+j,r[0].z)>.5){const a=j*l/nb-.35,y=gh+1.9+fh*Math.floor(rnd(j,p.z)*(floors-1));
   if(y+.6<h){B.plain.quad(P(a,y,.35),P(a+.75,y,.35),P(a+.75,y+.55,.35),P(a,y+.55,.35),C('#e6e6e2'),0,0,1,1);B.plain.quad(P(a,y+.55,0),P(a+.75,y+.55,0),P(a+.75,y+.55,.35),P(a,y+.55,.35),C('#cfcfca'),0,0,1,1)}}
  B.plain.quad(P(0,0,.06),P(l,0,.06),P(l,.45,.06),P(0,.45,.06),C('#77726a'),0,0,1,1);
  if(type==='block'&&l>7){const bc=k2>.5?accent.clone().lerp(white0,.3):C('#d0c8b6');
   for(let j=0;j<nb;j+=2){const a=(j+.1)*l/nb,b=(j+.9)*l/nb;for(let y=gh;y+2.5<h;y+=(h-gh)/Math.max(1,floors-1)){
     B.plain.quad(P(a,y,.95),P(b,y,.95),P(b,y+1,.95),P(a,y+1,.95),bc,0,0,1,1);B.plain.quad(P(a,y,0),P(b,y,0),P(b,y,.95),P(a,y,.95),C('#8f8b82'),0,0,1,1);
     // balcon închis cu termopan, cum sunt cele mai multe
     const cl=rnd(p.x+j,y+p.z)>.35;if(cl)B.glaz.quad(P(a,y+1,.95),P(b,y+1,.95),P(b,y+2.5,.95),P(a,y+2.5,.95),white0,0,0,1,1);
     for(const s of[a,b]){B.plain.quad(P(s,y,0),P(s,y,.95),P(s,y+1,.95),P(s,y+1,0),bc,0,0,1,1);if(cl)B.glaz.quad(P(s,y+1,0),P(s,y+1,.95),P(s,y+2.5,.95),P(s,y+2.5,0),white0,0,0,.4,1)}
     if(cl)B.plain.quad(P(a,y+2.5,0),P(b,y+2.5,0),P(b,y+2.5,.95),P(a,y+2.5,.95),bc,0,0,1,1)}}}
  if(type!=='house'&&!(type==='block'&&n<=12&&area<1100)&&type!=='rail')B.plain.quad(P(0,h,.12),P(l,h,.12),P(l,h+.5,.12),P(0,h+.5,.12),C(type==='market'?'#c9cac8':'#8d8a84'),0,0,1,1);
 });
 if(ov&&(ov.base||ov.aw||ov.pil))edge.forEach(({l,P})=>{if(l<2)return;if(ov.base)B.plain.quad(P(0,2.75,.12),P(l,2.75,.12),P(l,3.75,.12),P(0,3.75,.12),C(ov.base),0,0,1,1);if(ov.aw)B.tile.quad(P(-.1,3.0,1.8),P(l+.1,3.0,1.8),P(l+.1,3.9,.04),P(-.1,3.9,.04),C(ov.aw).multiplyScalar(.55),0,0,l/2,1.4);if(ov.pil)for(let u=0;u<=l+.01;u+=l/Math.max(1,Math.round(l/3)))B.plain.quad(P(u-.22,.4,.13),P(u+.22,.4,.13),P(u+.22,h,.13),P(u-.22,h,.13),C(ov.pil),0,0,1,1)});
 if(ov&&ov.mon){const e=edge.reduce((a,b)=>b.l>a.l?b:a),A=Math.atan2(e.dx,e.dz);for(const u of[-.22,.24]){const x=cx+e.dx*e.l*u,z=cz+e.dz*e.l*u;rbox(B.plain,x,z,3,6,A,by+h+1,by+h+4.4,C('#6b4a3a'));gable(B.tile,x,z,3.6,6.6,A,by+h+4.4,1,C(ov.r),C('#6b4a3a'),B.plain)}}
 // firme cu numele adevărate din hartă
 if(fe>=0){const e=edge[fe],w=Math.min(e.l*.8,type==='market'?11:8);
  if(name){const tx=th.pre&&!norm(name).includes(norm(th.pre).slice(0,5))?th.pre+' '+name:name,cp=type==='station'?4.05:type==='rail'?3.25:0,y=cp?3.2:type==='market'?h-2.5:type==='glass'?3.32:type==='fuel'?h-.85:Math.min(h-.75,2.62),hh=type==='market'?1.6:type==='glass'||type==='fuel'?.75:cp?.8:.62;put1(fe,(e.l-w)/2,(e.l+w)/2,y,y+hh,tx,th.sign,th.tx,cp||(type==='glass'?.26:.22));taken[fe]=[[(e.l-w)/2,(e.l+w)/2]];
   if(type==='market'){const o=[e.p.x+e.dx*e.l*.12+e.nx*15,e.p.z+e.dz*e.l*.12+e.nz*15];if(!onRoad({x:o[0],z:o[1]},.6)&&!inBuilding({x:o[0],z:o[1]})){const a=Math.atan2(e.dx,e.dz);rbox(B.plain,o[0],o[1],.16,.16,a,by,by+7,C('#6d7278'));rbox(B.plain,o[0],o[1],.14,1.5,a,by+7,by+9.4,C(th.band));for(const s of[1,-1]){const q=(u,y)=>[o[0]+e.dx*u+e.nx*.16*s,by+y,o[1]+e.dz*u+e.nz*.16*s];addSign(name,th.sign,th.tx,[q(-1.45,7.7),q(1.45,7.7),q(1.45,8.6),q(-1.45,8.6)],s*sign);signs[signs.length-1].ar=3.2}addPole({x:o[0],z:o[1],r:.2})}}}
  if(type==='fuel'){const c={x:e.p.x+e.dx*e.l/2+e.nx*11,z:e.p.z+e.dz*e.l/2+e.nz*11},a=Math.atan2(e.dx,e.dz);if(!onRoad(c,2)){rbox(B.plain,c.x,c.z,4.2,7.5,a,by+4.8,by+5.6,C('#eeeeec'));rbox(B.plain,c.x,c.z,4.28,7.58,a,by+5.05,by+5.4,C(th.band));for(const u of[-4.5,4.5]){const p={x:c.x+e.dx*u,z:c.z+e.dz*u};rbox(B.plain,p.x,p.z,.2,.2,a,by,by+4.8,C('#d5d5d2'));rbox(B.plain,p.x+e.dx*1.5,p.z+e.dz*1.5,.35,.55,a,by,by+1.7,C(th.band));addPole({x:p.x,z:p.z,r:.3});addPole({x:p.x+e.dx*1.5,z:p.z+e.dz*1.5,r:.6})}}}
  if(type==='station'||type==='rail'){const q=e.P,w0=type==='rail'?3.2:4;B.plain.quad(q(-.3,3.25,0),q(e.l+.3,3.25,0),q(e.l+.3,3.1,w0),q(-.3,3.1,w0),C(th.band),0,0,1,1);B.plain.quad(q(-.3,2.95,w0),q(e.l+.3,2.95,w0),q(e.l+.3,3.2,w0),q(-.3,3.2,w0),C(th.band),0,0,1,1);for(let u=.4;u<e.l;u+=Math.max(3,e.l/5)){const p=q(u,0,w0-.2);if(onRoad({x:p[0],z:p[2]},.1))continue;rbox(B.plain,p[0],p[2],.08,.08,0,by,by+3.05,C('#c8c4b8'));addPole({x:p[0],z:p[2],r:.12})}}
 }
 for(const po of P0){if(!po.t.name||po.t.name===name)continue;const s=theme(po.t,po.t.name);if(!s||!s.sign)continue;let b=-1,bd=1e9,bu=0;edge.forEach((e,i)=>{if(e.l<3.2)return;const c=closest(po,r[i],r[(i+1)%n]),m={x:c.x+e.nx*7,z:c.z+e.nz*7},d=Math.hypot(c.x-po.x,c.z-po.z)+(onRoad(m,6)||inLot(m)?0:7);if(d<bd){bd=d;b=i;bu=Math.hypot(c.x-r[i].x,c.z-r[i].z)}});if(b<0)continue;
  const e=edge[b],w=Math.min(e.l-.4,clamp(po.t.name.length*.3,2.6,6));let u=clamp(bu,w/2+.2,e.l-w/2-.2),T=taken[b]||(taken[b]=[]),lvl=0;while(T.some(q=>u-w/2<q[1]&&u+w/2>q[0])&&lvl<9){u+=w*.6*(lvl%2?-1:1)*(lvl+1);lvl++}if(u-w/2<0||u+w/2>e.l||T.some(q=>u-w/2<q[1]&&u+w/2>q[0]))continue;T.push([u-w/2,u+w/2]);const A=bl&&bl.aw[b],y=A?2.98:type==='house'?2.45:2.5;put1(b,u-w/2,u+w/2,y,y+.66,po.t.name,s.sign,s.tx,A?1.76:.2)}
 // acoperișuri
 if(bl);else if(ov&&ov.r&&n<=40||(type==='house'&&area<420&&n<=10&&!(ov&&ov.flat))||(type==='block'&&n<=12&&area<1100)||type==='rail'){
  let bl=0,ax=1,az=0;r.forEach((p,i)=>{const q=r[(i+1)%n],l=Math.hypot(q.x-p.x,q.z-p.z);if(l>bl){bl=l;ax=(q.x-p.x)/l;az=(q.z-p.z)/l}});
  const su=r.map(p=>(p.x-cx)*ax+(p.z-cz)*az),sv=r.map(p=>-(p.x-cx)*az+(p.z-cz)*ax),half=(Math.max(...su)-Math.min(...su))/2,wide=(Math.max(...sv)-Math.min(...sv))/2,rl=Math.max(0,half-wide*.8),rh=ov&&ov.rh||Math.min(type==='block'?3:3.2,wide*(type==='block'?.42:.65)+.4),roof=ov&&ov.r?C(ov.r).multiplyScalar(.55):roof0;
  const top=u=>{const s=Math.max(-rl,Math.min(rl,u));return[cx+ax*s,by+h+rh,cz+az*s]},eave=i=>{const p=r[i],d=Math.hypot(p.x-cx,p.z-cz)||1;return[p.x+(p.x-cx)/d*.6,by+h-.12,p.z+(p.z-cz)/d*.6]};
  for(let i=0;i<n;i++){const j=(i+1)%n,a=eave(i),b=eave(j),c=top(su[j]),d=top(su[i]),l=Math.hypot(b[0]-a[0],b[2]-a[2])/2;B.tile.quad(a,b,c,d,roof,0,0,l,type==='block'?3:2)}
  if(k2>.4&&type!=='rail'){const c=top(rl*.5);box3(B.plain,c[0],c[2],.3,by+h+rh-1,by+h+rh+.7,C('#8b4a3a'))}
 }else{
  for(const f of faces(r))B.gravel.tri(...f.map(i=>[r[i].x,by+h,r[i].z]).sort(()=>0),type==='house'?roof0:C(type==='hall'?'#a9afb5':'#8a8a86'));
  if(type==='block'&&area>200){box3(B.plain,cx,cz,1.6,by+h,by+h+2.2,C('#b5b0a6'));box3(B.plain,cx+3,cz,.5,by+h,by+h+1.1,C('#8f9499'))}
 }
 return{h:by+h,cx,cz,type,signed:fe>=0&&!!name};
}
/* garnitură de tren oprită în gară */
function train(B,rails,st){
 let b=null,d=60;for(const g of rails)for(let i=0;i<g.length-1;i++){const q=closest(st,g[i],g[i+1]),e=Math.hypot(q.x-st.x,q.z-st.z);if(e<d&&e>3){d=e;b={g,i,q}}}if(!b)return;
 const P=mkPath(b.g);let s=0,bd=1e9;for(let u=0;u<P.len;u+=2){const q=pos(P,u),e=Math.hypot(q.x-b.q.x,q.z-b.q.z);if(e<bd){bd=e;s=u}}
 for(let i=0;i<4;i++){const u=s-32+i*19.5;if(u<10||u>P.len-10)continue;const q=pos(P,u),a=Math.atan2(q.dx,q.dz),loco=i===0,c=C(loco?'#a3251f':'#22457a');
  const r=rbox(B.plain,q.x,q.z,1.42,9.1,a,.95,2.0,c);rbox(loco?B.plain:B.glaz,q.x,q.z,1.43,9.1,a,2.0,2.9,loco?C('#d8d8d4'):C('#ffffff'),2.2);rbox(B.plain,q.x,q.z,1.42,9.1,a,2.9,3.75,c);rbox(B.plain,q.x,q.z,1.1,9.0,a,3.75,4.0,C('#6d7278'));rbox(B.plain,q.x,q.z,1.0,8.2,a,.25,.95,C('#1c1d1f'));addBuilding(r)}
}
function box3(b,x,z,h,y0,y1,col){
 const p=[[x-h,z-h],[x+h,z-h],[x+h,z+h],[x-h,z+h]];
 p.forEach((a,i)=>{const c=p[(i+1)%4];b.quad([a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],y1,c[1]],[a[0],y1,a[1]],col,0,0,1,1)});
 b.quad(...p.map(a=>[a[0],y1,a[1]]),col,0,0,1,1);
}
function label(text,x,y,z){
 const c=document.createElement('canvas'),g=c.getContext('2d'),f='bold 34px system-ui,sans-serif';
 g.font=f;c.width=Math.ceil(g.measureText(text).width)+32;c.height=54;
 g.font=f;g.fillStyle='rgba(15,20,28,.8)';g.fillRect(0,0,c.width,54);g.fillStyle='#fff';g.textBaseline='middle';g.fillText(text,16,28);
 const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;t.encoding=THREE.sRGBEncoding;
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t}));s.scale.set(c.width/22,54/22,1);s.position.set(x,y,z);s.k=c.width/54;labels.add(s);return s;
}
/* ---------- căutare rapidă pe celule de 20 m ---------- */
function put(map,x0,z0,x1,z1,o){for(let i=Math.floor(x0/20);i<=Math.floor(x1/20);i++)for(let j=Math.floor(z0/20);j<=Math.floor(z1/20);j++){const k=(i+9000)*20000+j+9000;let a=map.get(k);if(!a)map.set(k,a=[]);a.push(o)}}
const NIM=[],at=(map,p)=>map.get((Math.floor(p.x/20)+9000)*20000+Math.floor(p.z/20)+9000)||NIM;
function addBuilding(r){
 const xs=r.map(p=>p.x),zs=r.map(p=>p.z),b={r,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
 buildings.push(b);r.vb=b;put(bgrid,b.x0-4,b.z0-4,b.x1+4,b.z1+4,b);
}
function inBuilding(p){for(const b of at(bgrid,p))if(p.x>b.x0&&p.x<b.x1&&p.z>b.z0&&p.z<b.z1&&inside(p,b.r))return b;return null}
function roadAt(p){let best=null,d=1e9;for(const s of at(rgrid,p)){const q=closest(p,s.a,s.b),e=Math.hypot(p.x-q.x,p.z-q.z)-s.w/2;if(e<d){d=e;best={s,q,d:e}}}return best}
function crossing(p,id){for(const s of at(rgrid,p))if(s.id!==id&&s.w>=3.3){const q=closest(p,s.a,s.b);if(Math.hypot(p.x-q.x,p.z-q.z)<s.w/2+.12)return true}return false}
let wgrid=new Map(),wn=-1;
/* ================= OZANA =================
   În hartă este trecută albia întreagă. În realitate apa e un pârâu care șerpuiește prin prundiș, deci albia se umple cu pietriș, iar apa urmează firul râului. */
let PIR=[];
function pru(p){for(const w of at(wgrid,p))if(w.pru&&p.x>w.x0&&p.x<w.x1&&p.z>w.z0&&p.z<w.z1&&apaIn(p,w))return true;return false}
function firApa(p,m){for(const w of at(wgrid,p))if(w.pir){const q=closest(p,w.a,w.b);if(Math.hypot(p.x-q.x,p.z-q.z)<w.w/2+(m||0))return true}return false}
/* apă adâncă, în care mașina chiar se scufundă: lacurile, nu pârâul */
function adanc(p){inWater(p);if(pru(p))return false;for(const w of at(wgrid,p)){if(w.pru||w.pir)continue;if(w.r?p.x>w.x0&&p.x<w.x1&&p.z>w.z0&&p.z<w.z1&&inside(p,w.r):(q=>Math.hypot(p.x-q.x,p.z-q.z)<w.w/2-.6)(closest(p,w.a,w.b))){const r=roadAt(p);return!(r&&r.d<.8)}}return false}
/* ================= APA OZANEI =================
   Mică și limpede: la margine se văd pietrele, spre mijloc ajunge la 30–35 cm. Roțile intră în apă, nu stau pe ea. */
let rauU=null;
function rauMat(){const t=waterMat?waterMat.normalMap:waterMaterial().normalMap;rauU={nT:{value:t},wT:{value:0}};
 const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.12,metalness:0,envMap:environment(),envMapIntensity:.55,transparent:true,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,rauU);s.vertexShader='attribute vec3 color;varying vec3 wC;varying vec2 wU;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwC=color*color;wU=uv;');
  s.fragmentShader='varying vec3 wC;varying vec2 wU;uniform sampler2D nT;uniform float wT;vec3 wN;float wF;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {float lat=wU.x,al=wU.y,wd=max(1.,wC.r*20.),e=clamp(abs(lat)/(wd*.5),0.,1.),dp=1.-smoothstep(.25,1.,e);
   vec3 a=texture2D(nT,vec2(lat*.25,al*.125-wT*.10)).rgb,b=texture2D(nT,vec2(lat*.5+.37,al*.25-wT*.19)).rgb,c=texture2D(nT,vec2(lat*1.5,al*.5-wT*.42)).rgb;
   vec2 n=(a.xy-.5)*.9+(b.xy-.5)*.8+(c.xy-.5)*.35;wN=vec3(n.x,1.,n.y);
   float rp=.5+.5*sin(al*.196+sin(al*.0982)*2.),q=b.x*.55+c.y*.45;
   float z1=texture2D(nT,vec2(lat*.05+.2,al*.0125)).x,z2=texture2D(nT,vec2(lat*.11,al*.0375-wT*.03)).y,br=smoothstep(.45,.95,z1*.6+z2*.5);
   wF=clamp(smoothstep(.70,1.02,q*.9+.22*rp*br)*br+smoothstep(.86,1.,e)*smoothstep(.62,.9,q)*.35,0.,1.)*.55;
   diffuseColor.rgb=mix(mix(vec3(.105,.115,.085),vec3(.030,.075,.070),dp),vec3(.62,.68,.68),wF);
   diffuseColor.a=max(mix(.30,.74,dp)*(1.-smoothstep(.94,1.,e)*.8),wF);}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec2 d=normalize(wC.gb*2.-1.+1e-4);vec3 w=normalize(vec3(-d.y*wN.x+d.x*wN.z*.6,4.6,d.x*wN.x+d.y*wN.z*.6));normal=normalize((viewMatrix*vec4(w,0.)).xyz);}`)};
 m.customProgramCacheKey=()=>'rau';return atm(m,'veh')}
/* cât de adâncă e apa într-un punct: 0 la mal, 1 pe firul ei */
function firAd(p){let k=0;for(const w of at(wgrid,p))if(w.pir){const q=closest(p,w.a,w.b),d=1-Math.hypot(p.x-q.x,p.z-q.z)/(w.w/2);if(d>k)k=d}return k}
const apaH=p=>{const k=firAd(p),u=sat(k/.72);return -.03-.31*u*u*(3-2*u)};
function ozana(bank,water,bed,g,L,trees){const w0={r:bed},P=mkPath(g),S=[],X0=BND.x0-500,X1=BND.x1+500,Z0=BND.z0-500,Z1=BND.z1+500;Object.assign(w0,{x0:bed.x0,x1:bed.x1,z0:bed.z0,z1:bed.z1});const inn=p=>apaIn(p,w0),run=[];let cur=[];
 for(let u=0;u<P.len;u+=5){const p=pos(P,u);if(p.x<X0||p.x>X1||p.z<Z0||p.z>Z1){if(cur.length>1)run.push(cur);cur=[];continue}
  // cât loc este în stânga și în dreapta firului
  let a=0,b=0;const at1=k=>({x:p.x-p.dz*k,z:p.z+p.dx*k});while(a<34&&inn(at1(a+3)))a+=3;while(b<34&&inn(at1(-b-3)))b+=3;const mid=(a-b)/2,h=Math.max(0,(a+b)/2-6),s=Math.sin(u/61+Math.sin(u/143)*1.7)*.72+Math.sin(u/27+2)*.2,wd=5.2+2.1*Math.sin(u/37)+1.6*Math.sin(u/13+1);cur.push({x:p.x,z:p.z,dx:p.dx,dz:p.dz,mid,h,s,w:Math.max(3.2,wd),u})}
 if(cur.length>1)run.push(cur);
 // lățimea albiei se netezește, ca apa să nu facă colțuri
 const net1=(R,k)=>{const V=R.map(o=>o[k]),n=9;R.forEach((o,i)=>{let t=0,c=0;for(let j=-n;j<=n;j++){const q=V[i+j];if(q!==undefined){t+=q;c++}}o[k]=t/c})};for(const R of run){net1(R,'mid');net1(R,'h');for(const o of R){o.x0=o.x;o.z0=o.z;const k=o.mid+o.s*o.h;o.x=o.x0-o.dz*k;o.z=o.z0+o.dx*k}}
 for(const R of run)for(let i=2;i<R.length;i+=2){const o=R[i],e=rnd(o.x0,o.z0),k=o.mid+(rnd(o.z0,o.x0)*2-1)*(o.h+5),cx=o.x0-o.dz*k,cz=o.z0+o.dx*k,rr=2.5+e*8,col=C(['#8f9366','#86816f','#b9b3a4','#7f8a58','#9b9484','#a39d8e'][Math.floor(e*97)%6]),n=9,a0=Math.atan2(o.dx,o.dz),pt=j=>{const t=j/n*6.2832,q=.72+.5*rnd(cx+j%n,cz),X=Math.cos(t)*rr*q,Z=Math.sin(t)*rr*2.3*q;return[cx+X*Math.cos(a0)+Z*Math.sin(a0),-.043,cz-X*Math.sin(a0)+Z*Math.cos(a0)]};if(![0,2,4,6,8].every(j=>{const w=pt(j);return inn({x:w[0],z:w[2]})}))continue;for(let j=0;j<n;j++)bank.tri([cx,-.043,cz],pt(j+1),pt(j),col)}
 const cl=C('#ffffff'),ed=C('#a49c8b');
 const fir=(R,k,y,b,col)=>{for(let i=0;i<R.length;i++){const p=R[Math.max(0,i-1)],q=R[Math.min(R.length-1,i+1)],l=Math.hypot(q.x-p.x,q.z-p.z)||1;R[i].nx=-(q.z-p.z)/l;R[i].nz=(q.x-p.x)/l}for(let i=1;i<R.length;i++){const p=R[i-1],q=R[i],e=(o,s)=>[o.x+o.nx*(o.w*k/2+(k>1?1:0))*s,y,o.z+o.nz*(o.w*k/2+(k>1?1:0))*s];b.tri(e(p,1),e(q,1),e(q,-1),col);b.tri(e(p,1),e(q,-1),e(p,-1),col)}};
 const rauF=R=>{const B=L.rau=L.rau||new Batch();for(let i=0;i<R.length;i++){const p=R[Math.max(0,i-1)],q=R[Math.min(R.length-1,i+1)],l=Math.hypot(q.x-p.x,q.z-p.z)||1;R[i].nx=-(q.z-p.z)/l;R[i].nz=(q.x-p.x)/l}let v=0;for(let i=1;i<R.length;i++){const p=R[i-1],q=R[i],l=Math.hypot(q.x-p.x,q.z-p.z),dx=(q.x-p.x)/(l||1),dz=(q.z-p.z)/(l||1),e=(o,s)=>[o.x+o.nx*o.w/2*s,-.03,o.z+o.nz*o.w/2*s],k=new THREE.Color((p.w+q.w)/40,dx*.5+.5,dz*.5+.5),v1=v+l,a=p.w/2,b=q.w/2;B.tri(e(p,1),e(q,1),e(q,-1),k,[a,v,b,v1,-b,v1]);B.tri(e(p,1),e(q,-1),e(p,-1),k,[a,v,-b,v1,-a,v]);v=v1>640?v1-640:v1}};
 const wt=C('#6d675a');for(const R of run){fir(R,1.45,-.04,bank,ed);fir(R,1,-.036,bank,wt);rauF(R);for(let i=1;i<R.length;i++)waters.push({a:R[i-1],b:R[i],w:(R[i].w+R[i-1].w)/2,pir:1});
  // un al doilea fir, mai subțire, pe porțiuni
  let F=[];for(const p of R){const on=Math.sin(p.u/97)>.35&&p.h>9;if(on){const t=Math.sin((Math.sin(p.u/97)-.35)/.65*Math.PI/2),k=p.mid+(p.s*(1-t)-p.s*t*.9-(p.s>=0?.25:-.25)*t)*p.h;F.push({x:p.x0-p.dz*k,z:p.z0+p.dx*k,w:2.3+.7*Math.sin(p.u/11)})}else{if(F.length>3)(fir(F,1,-.036,bank,wt),rauF(F));F=[]}}if(F.length>3)(fir(F,1,-.036,bank,wt),rauF(F));
  // sălcii și tufe pe maluri, bolovani lângă apă
  for(const p of R){for(const s of[1,-1]){const h=rnd(p.x*s,p.z);if(h<.30){let k=p.w/2+3;while(k<60&&inn({x:p.x+p.nx*s*k,z:p.z+p.nz*s*k}))k+=2;const q={x:p.x+p.nx*s*(k+1+h*8),z:p.z+p.nz*s*(k+1+h*8)};if(k<60&&!onRoad(q,3)&&!inBuilding(q)){if(h<.13)trees.push({...q,kd:h<.05?1:7,sz:.55+h*3,isl:1});else L.shrubs.push(q)}}
    for(let j=0;j<2;j++){const e=rnd(p.z+j*7,p.x*s),k=p.w/2+.3+e*e*9,q={x:p.x+p.nx*s*k,z:p.z+p.nz*s*k};if(e<.55&&inn(q)&&!onRoad(q,2.5))S.push({...q,r:.13+rnd(q.x,q.z)*rnd(q.z,3)*.55})}}}}
 if(S.length){const g0=new THREE.IcosahedronGeometry(1,1),A=g0.attributes.position;for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i),k=.82+.3*Math.abs(Math.sin(x*5+z*3)*Math.cos(y*4));A.setXYZ(i,x*k*1.2,y*k*.62,z*k)}g0.computeVertexNormals();tiled(S,l=>instances(g0,'#a9a498',l,(o,p)=>{o.scale.setScalar(p.r);o.rotation.y=p.r*40;o.position.y=-.02}))}}
function apaIn(p,w){if(!w.cel){w.cel=new Map();const r=w.r;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[j],b=r[i];for(let u=Math.floor(Math.min(a.x,b.x)/10);u<=Math.floor(Math.max(a.x,b.x)/10);u++)for(let v=Math.floor(Math.min(a.z,b.z)/10);v<=Math.floor(Math.max(a.z,b.z)/10);v++)w.cel.set((u+9000)*20000+v+9000,2)}}
 const u=Math.floor(p.x/10),v=Math.floor(p.z/10),k=(u+9000)*20000+v+9000;let c=w.cel.get(k);if(c===undefined)w.cel.set(k,c=inside({x:u*10+5,z:v*10+5},w.r)?1:0);return c===2?inside(p,w.r):c===1}
function inWater(p){
 if(waters.length!==wn){wgrid=new Map();wn=waters.length;for(const w of waters)w.r?put(wgrid,w.x0,w.z0,w.x1,w.z1,w):put(wgrid,Math.min(w.a.x,w.b.x)-w.w/2,Math.min(w.a.z,w.b.z)-w.w/2,Math.max(w.a.x,w.b.x)+w.w/2,Math.max(w.a.z,w.b.z)+w.w/2,w)}
 for(const w of at(wgrid,p))if(w.r?p.x>w.x0&&p.x<w.x1&&p.z>w.z0&&p.z<w.z1&&(w.r.length<24?inside(p,w.r):apaIn(p,w)):(q=>Math.hypot(p.x-q.x,p.z-q.z)<w.w/2-.6)(closest(p,w.a,w.b))){const r=roadAt(p);return!(r&&r.d<.8)}
 return false;
}

/* ---------- atmosferă: oră și vreme ----------
   Toate materialele primesc aceeași completare: lumina felinarelor (o hartă de lumină a orașului, văzută de sus),
   farurile mașinii, geamuri aprinse, asfalt ud și zăpadă. Ziua, pe senin, completarea nu calculează nimic. */
const SUN=new THREE.Vector3(.42,.72,.36).normalize();
const U0=v=>({value:v});
const ATM={aA:U0(new THREE.Vector4()),aL:U0(null),aB:U0(new THREE.Vector4()),aH:U0(new THREE.Vector4()),aD:U0(new THREE.Vector3(0,0,1)),aS:U0(new THREE.Vector3()),aC:U0(new THREE.Vector3()),aP:U0(null),aT:U0(0),aG:U0(new THREE.Vector3(0,1,0)),aK:U0(new THREE.Vector3()),aW:U0(0),aF:U0(new THREE.Vector4()),aV:U0(new THREE.Vector4()),aR:U0(new THREE.Vector2(1,1))};
const SKY={sun:{value:SUN},cl:U0(1),hz:U0(new THREE.Vector3()),zn:U0(new THREE.Vector3()),sc:U0(new THREE.Vector3()),st:U0(0),glow:U0(0),gnd:U0(new THREE.Vector3()),sk:U0(0),aR:ATM.aR};
const PLN='mix(vec3(.078,.200,.322),vec3(.027,.071,.122),clamp(distance(gl_FragCoord.xy,aR*vec2(.64,.52))/(.75*max(aR.x,aR.y)),0.,1.))';
const ATM_HEAD=`varying vec3 vA;uniform vec4 aA;uniform sampler2D aL;uniform vec4 aB;uniform vec4 aH;uniform vec3 aD;uniform vec3 aS;uniform vec3 aC;uniform float aW;uniform vec4 aF;uniform sampler2D aP;uniform vec3 aG;uniform vec3 aK;uniform vec4 aV;uniform vec2 aR;
float ah(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float an(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ah(i),ah(i+vec2(1,0)),f.x),mix(ah(i+vec2(0,1)),ah(i+vec2(1,1)),f.x),f.y);}
`;
/* k: road = carosabil, veh = fără zăpadă, leafA/leafB = frunze și ace, fac0/fac1 = locuințe/magazine, sign = firmă, none = neatins */
function atmInject(s,k){
 if(k==='none'||s.fragmentShader.indexOf('gl_FragColor = vec4( outgoingLight')<0)return;Object.assign(s.uniforms,ATM);
 s.vertexShader='varying vec3 vA;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 aw=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 aw=instanceMatrix*aw;
 #endif
 vA=(modelMatrix*aw).xyz;}`);
 const road=k==='road',leaf=k==='leafA'?'.62':k==='leafB'?'.42':'',fac=/^fac/.test(k);
 let pre='',post='';if(!k)k='';
 if(leaf){s.vertexShader='uniform float aT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 {float w=aT*1.5+instanceMatrix[3].x*.31+instanceMatrix[3].z*.17;transformed.x+=(sin(w+position.y)*.022+sin(w*2.7+position.z*3.)*.010)*position.y*${k==='leafA'?'1.':'.5'};transformed.z+=cos(w*.9+position.x*2.)*.016*position.y;}
 #endif`);post+=`{float b=pow(max(dot(normalize(vA-aC),aG),0.),3.);outgoingLight+=diffuseColor.rgb*vec3(1.05,1.1,.55)*aK*b*.42;}`}
 if(road)post+=`if(aA.y<.5&&aA.z<.5){float b=max(dot(reflect(normalize(vA-aC),vec3(0.,1.,0.)),aG),0.);outgoingLight+=aK*(pow(b,40.)*.16+pow(b,7.)*.035)*(.4+dot(outgoingLight,vec3(1.6)));}`;
 if(fac&&k!=='fac4')pre+=`{vec3 n0=normalize(cross(dFdx(vA),dFdy(vA)));if(abs(n0.y)<.6){vec2 pu=vec2(vA.x*n0.z-vA.z*n0.x,vA.y);float a=texture2D(aP,pu*.33).r,b=texture2D(aP,pu*.047+.3).r;diffuseColor.rgb*=mix(1.+(a-.84)*1.5+(b-.84)*1.7,1.,gm);}}`;
 if(k!=='veh'&&k!=='sign')pre+=`if(aA.z>0.){float q=an(vA.xz*.45)*.6+an(vA.xz*1.7)*.4;${k==='leafA'?'if(an(vUv*22.)<.60)discard;':''}${leaf?`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.89),${leaf}+.3*(q-.5));`:
  road?'float w=smoothstep(.36,.72,q);diffuseColor.rgb=mix(diffuseColor.rgb*.8,vec3(.60,.63,.68),(.16+.6*w)*step(.6,aU));':'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.90)*(.93+.12*q),smoothstep(.42,.72,aU)*(.9+.1*q));'}}
  ${leaf?'':`if(aA.y>0.)diffuseColor.rgb*=1.-${road?'.45':'.3'}*aA.y*step(.6,aU);`}`;
 if(!leaf&&k!=='veh')post+=`if(aA.y>0.&&aU>.97&&vA.y<aC.y){vec3 v=normalize(vA-aC);float g=max(-v.y,.03),fr=.03+.8*pow(1.-g,5.),pd=smoothstep(.42,.66,an(vA.xz*.21)*.65+an(vA.xz*.9)*.35),mr=min(1.,fr*mix(${road?'.45,1.35':'.2,.55'},pd))*aA.y;
   outgoingLight=mix(outgoingLight,aS,mr);
   if(aA.x>.01){float b=0.;vec2 r=v.xz/g;for(int i=0;i<5;i++){float h=4.2+float(i)*1.5;b+=texture2D(aL,(vA.xz+r*h*step(length(r*h),160.)-aB.xy)*aB.zw).b;}outgoingLight+=vec3(1.,.74,.45)*b*(.10+mr*1.5)*aA.x;}}`;
 post+=`if(aA.x>.01){vec4 l=texture2D(aL,(vA.xz-aB.xy)*aB.zw);float hh=vA.y-l.g*100.;
   vec3 li=vec3(1.,.77,.50)*l.r*2.3*smoothstep(9.,4.5,hh)*(.45+.55*aU);
   vec3 d=vA-aH.xyz;float r=length(d);d/=max(r,.01);float c=dot(d,aD),cu=d.y-aD.y;
   li+=vec3(1.,.96,.88)*aH.w*(smoothstep(.80,.985,c)*.75+smoothstep(.95,.995,c)*.9)*mix(.10,1.,smoothstep(.055,-.01,cu))*smoothstep(1.2,6.,r)*exp(-r*.036)*(.5+.5*abs(dot(aN,d)));
   float fd=distance(vA.xz,aF.xy);if(aF.w>0.&&fd<85.)li+=vec3(1.,.66,.34)*smoothstep(85.,55.,fd)*(1.-.75*aU)*smoothstep(24.,-4.,vA.y-aF.z)*1.0;
   outgoingLight+=diffuseColor.rgb*li*aA.x;}`;
 if(fac)post+=`if(aW>0.){vec2 w=${k==='fac2'?'floor(vec2((vA.x+vA.z)/3.4,vA.y/2.8))':k==='fac4'?'floor(vUv*vec2(4.,1.))':'floor(vUv)'};vec2 z=floor(vA.xz/41.);float h1=ah(w*1.7+z*3.1+floor(aN.xz*2.+.5)*5.3),h2=ah(w+z+9.4);
   float on=step(h1,${k==='fac1'||k==='fac4'?'min(1.,aW*1.9)':k==='fac3'?'aW*.3':'aW'});vec3 wc=h2<.62?vec3(1.,.66,.32):h2<.85?vec3(1.,.83,.58):vec3(.62,.78,1.);
   outgoingLight+=on*gm*wc*(.22+dot(diffuseColor.rgb,vec3(.9)))*(.55+.7*ah(w+z*2.+3.));}`;
 if(k==='sign')post+='outgoingLight+=diffuseColor.rgb*.85*aA.x;';
 let f=ATM_HEAD+s.fragmentShader;
 f=f.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\n vec3 aN=vec3(0.,1.,0.);float aU=1.;if(aA.x+aA.y+aA.z>0.){aN=normalize(cross(dFdx(vA),dFdy(vA)));aU=abs(aN.y);}\n'+(fac?'float gm=clamp((1.-diffuseColor.a)*3.9,0.,1.);diffuseColor.a=1.;\n':'')+pre);
 s.fragmentShader=f.replace('gl_FragColor = vec4( outgoingLight',post+'\ngl_FragColor = vec4( outgoingLight');
 s.fragmentShader=s.fragmentShader.replace(/}\s*$/,` if(aV.w>0.){float vq=distance(vA.xz,aV.xy)+(an(vA.xz*.09)-.5)*16.,vk=smoothstep(aV.z-5.,aV.z+9.,vq);vec3 vb=${PLN},vN=normalize(cross(dFdx(vA),dFdy(vA)));
  vec3 vc=${road?'mix(vb,vec3(.157,.408,.588),.30)':leaf?'mix(vb,vec3(.20,.59,.47),.42)':'abs(vN.y)<.5?mix(vb,vec3(.094,.275,.431),.62)*(.86+.3*abs(vN.x)):vA.y>1.2?mix(vb,vec3(.149,.384,.573),.72):vb*1.03'};
  gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vc,vb,smoothstep(215.,250.,distance(vA.xz,aV.xy))),vk)+vec3(.30,.62,1.)*exp(-pow((vq-aV.z)/(5.+max(0.,aV.z)*.035),2.))*.6;}
}`);
 s.extensions=Object.assign(s.extensions||{},{derivatives:true});
}
THREE.Material.prototype.onBeforeCompile=function(s){if(!this.isShaderMaterial&&!this.isSpriteMaterial&&!this.isPointsMaterial&&!this.isLineBasicMaterial&&!this.isMeshDepthMaterial)atmInject(s,this.userData.k||'')};
THREE.Material.prototype.customProgramCacheKey=function(){return'atm'+(this.userData.k||'')};
/* pentru materialele care au deja o completare proprie */
function atm(m,k){const own=Object.prototype.hasOwnProperty,f=own.call(m,'onBeforeCompile')?m.onBeforeCompile:null,c=own.call(m,'customProgramCacheKey')?m.customProgramCacheKey():f?f.toString():'';m.userData.k=k;if(f){m.onBeforeCompile=s=>{f(s);atmInject(s,k)};m.customProgramCacheKey=()=>'atm'+k+c}return m}
/* geamurile se țin minte în transparența texturii (nefolosită altfel) */
function maskGlass(t,ga){const c=t.image,g=c.getContext('2d'),im=g.getImageData(0,0,256,256);for(let i=0;i<65536;i++)if(ga[i])im.data[i*4+3]=190;g.putImageData(im,0,0)}

/* ---------- cer ---------- */
function dome(){
 return new THREE.Mesh(new THREE.SphereGeometry(4000,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:SKY,
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 sun;uniform vec3 hz;uniform vec3 zn;uniform vec3 sc;uniform vec3 gnd;uniform float cl;uniform float st;uniform float glow;uniform float sk;uniform vec2 aR;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);
   vec3 c=mix(hz,zn,pow(y,.55));float s=max(dot(v,sun),0.);
   c+=glow*vec3(1.1,.40,.10)*pow(max(dot(normalize(v.xz+1e-4),normalize(sun.xz)),0.)*.5+.5,3.)*exp(-y*6.);
   if(st>0.){vec2 g=vec2(atan(v.z,v.x)*70.,v.y*95.),i=floor(g);float q=h(i);c+=st*step(.965,q)*(q-.96)*22.*(1.-smoothstep(.04,.22,length(fract(g)-.5)))*smoothstep(.03,.3,v.y)*vec3(.85,.9,1.);c+=st*vec3(.95,.96,1.)*smoothstep(.99955,.99968,dot(v,sun))*(.75+.25*n(v.xy*160.))+st*vec3(.10,.12,.17)*pow(s,120.);}
   else c+=sc*(pow(s,700.)*3.+pow(s,8.)*.12);
   if(v.y>.02&&cl>0.){vec2 p=v.xz/(v.y+.12)*1.6;float f=n(p)*.5+n(p*2.1)*.25+n(p*4.3)*.125+n(p*8.7)*.07;
    c=mix(c,mix(vec3(.93,.95,.98)*min(1.,hz.b*1.15),vec3(1.,.55,.36),glow*.7),smoothstep(.48,.75,f)*smoothstep(.02,.25,v.y)*cl);}
   if(v.y<0.)c=mix(hz,gnd,smoothstep(0.,-.08,v.y));
   gl_FragColor=vec4(c,1.);
   #include <encodings_fragment>
   if(sk>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,${PLN},sk);
  }`}));
}
let envTex=null,pmrem=null,envRT=null;
function environment(){
 if(envTex)return envTex;
 const e=new THREE.Scene(),d=dome();e.add(d);pmrem=pmrem||new THREE.PMREMGenerator(renderer);const old=envRT;envRT=pmrem.fromScene(e,.01,1,5000);d.geometry.dispose();d.material.dispose();if(old)old.dispose();return envTex=envRT.texture;
}
/* ora și vremea alese, cu lumina lor */
const V=(a,b,c)=>[a,b,c];
const HOURS={
 zi:{sun:V(.42,.72,.36),hz:V(.62,.75,.86),zn:V(.10,.27,.62),sc:V(1,.85,.6),sunC:'#ffeccb',sunI:1.5,hemi:['#dfe6ee','#a09880',.74],fog:'#c6d2da',exp:1.12,night:0,win:0,glow:0,st:0,gnd:V(.16,.18,.13)},
 seara:{sun:V(-.80,.17,.42),hz:V(.52,.40,.40),zn:V(.075,.11,.27),sc:V(1,.5,.2),sunC:'#ff9a55',sunI:.95,hemi:['#8f9bc8','#5e5248',.46],fog:'#a08a88',exp:1.12,night:.55,win:.42,glow:.85,st:0,gnd:V(.10,.09,.09)},
 noapte:{sun:V(.42,.72,.36),hz:V(.030,.038,.062),zn:V(.006,.010,.026),sc:V(0,0,0),sunC:'#9db4e6',sunI:.13,hemi:['#6479ae','#3a3838',.27],fog:'#2b3142',exp:1.2,night:1,win:.36,glow:0,st:1,gnd:V(.008,.009,.012)}};
/* câți oameni și câte mașini sunt pe străzi la fiecare oră */
const PEORA={seara:[.6,.85],noapte:[.1,.3]},oraK=i=>(PEORA[hourNow()]||[1,1])[i];
const hourNow=()=>{if(opts.ora!=='ceas')return opts.ora in HOURS?opts.ora:'zi';const h=new Date().getHours()+new Date().getMinutes()/60;return h>=7.25&&h<16.5?'zi':h>=16.5&&h<18||h>=6.5&&h<7.25?'seara':'noapte'};
let hemi=null,atmKey='',GRIP=1,ICE=false,precip=null;
function setAtm(force){
 const hk=hourNow(),w=opts.vreme|0,k=hk+w;if(!scene||(!force&&k===atmKey))return;atmKey=k;const P=HOURS[hk],q=C('#000'),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),L=hk==='zi'?1:hk==='seara'?.42:.10;
 const grey=w===2?[.70*L,.74*L,.80*L]:[.44*L,.48*L,.53*L],t=w?.88:0,hz=mix(P.hz,grey,t),zn=mix(P.zn,grey.map(v=>v*(w===2?.86:.72)),t);
 SUN.set(...P.sun).normalize();SKY.hz.value.set(...hz);SKY.zn.value.set(...zn);SKY.sc.value.set(...(w?[0,0,0]:P.sc));SKY.cl.value=w?0:hk==='noapte'?.12:1;SKY.st.value=w?0:P.st;SKY.glow.value=w?P.glow*.12:P.glow;SKY.gnd.value.set(...(w===2?hz.map(v=>v*.8):P.gnd));
 sun.color.copy(C(P.sunC));sun.intensity=P.sunI*(w===1?.22:w===2?.45:1);hemi.color.copy(C(P.hemi[0]));hemi.groundColor.copy(C(w===2?'#b9bec8':P.hemi[1]));hemi.intensity=P.hemi[2]*(w===1?(hk==='noapte'?1.15:.98):w===2?1.02:1);
 scene.fog.color.copy(w?q.setRGB(...hz):C(P.fog));renderer.toneMappingExposure=P.exp;
 ATM.aA.value.set(Math.max(P.night,w===1&&hk==='zi'?.0:0),w===1?1:0,w===2?1:0,0);ATM.aW.value=P.win||(w===1?.12:0);ATM.aG.value.copy(SUN);ATM.aK.value.set(sun.color.r,sun.color.g,sun.color.b).multiplyScalar(sun.intensity*(hk==='noapte'?0:1));ATM.aS.value.set(...hz).multiplyScalar(.9);
 GRIP=w===1?.74:1;ICE=w===2;
 envTex=null;const env=environment(),set=m=>{if(m&&m.envMap)m.envMap=env};scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(set);if(o.userData.mats)o.userData.mats.forEach(set)});
 if(carMesh&&carMesh.mats&&carMesh.mats.head)carMesh.mats.head.emissiveIntensity=1.6+P.night*4;
 if(precip){scene.remove(precip);precip.geometry.dispose();precip.material.dispose();precip=null}if(w)makePrecip(w);
 for(const g of[lampGlow,carGlow,carPool])if(g)g.visible=P.night>0;
 fogRange();
}
function fogRange(){const w=opts.vreme|0,n=opts.gdist;scene.fog.near=(n?320:120)*(w?.12:1);scene.fog.far=(n?3600:1150)*(w===2?.24:w?.36:1)*(hourNow()==='noapte'?.7:1)}
/* harta de lumină: roșu = pete de lumină sub felinare, verde = înălțimea locului, albastru = becurile, pentru reflexii pe ud */
let lampGlow=null,carGlow=null,carPool=null;
function lampLight(list){
 const m=60,x0=BND.x0-m,z0=BND.z0-m,W=BND.x1-BND.x0+2*m,D=BND.z1-BND.z0+2*m,S=2048,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),kx=S/W,kz=S/D;g.fillStyle='#000';g.fillRect(0,0,S,S);
 const heads=list.map(p=>{const a=p.a||0,o=p.con?1.5:1.5;return{x:p.x+Math.cos(a)*o,z:p.z-Math.sin(a)*o,y:G(p.x,p.z)+(p.con?7.7:6.9)}}),dot=(R,col,op)=>{const s=document.createElement('canvas');s.width=s.height=64;const q=s.getContext('2d'),r=q.createRadialGradient(32,32,0,32,32,32);for(const[t,v]of col)r.addColorStop(t,v);q.fillStyle=r;q.fillRect(0,0,64,64);g.globalCompositeOperation=op;return h=>g.drawImage(s,(h.x-x0-R)*kx,(h.z-z0-R)*kz,2*R*kx,2*R*kz)};
 const pool=dot(24,[[0,'rgba(200,0,0,1)'],[.22,'rgba(140,0,0,1)'],[.5,'rgba(52,0,0,1)'],[.78,'rgba(12,0,0,1)'],[1,'rgba(0,0,0,1)']],'lighter');heads.forEach(pool);
 const bulb=dot(2.6,[[0,'rgba(0,0,255,1)'],[.45,'rgba(0,0,120,1)'],[1,'rgba(0,0,0,1)']],'lighter');heads.forEach(bulb);
 g.globalCompositeOperation='lighten';for(const h of heads){const y=h.y-7;if(y>.4){g.fillStyle='rgb(0,'+Math.round(clamp(y/100*255,0,255))+',0)';g.fillRect((h.x-x0-20)*kx,(h.z-z0-20)*kz,40*kx,40*kz)}}
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.encoding=THREE.LinearEncoding;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;if(ATM.aL.value)ATM.aL.value.dispose();ATM.aL.value=t;ATM.aB.value.set(x0,z0,1/W,1/D);
 lampGlow=glowPoints(heads.length);const A=lampGlow.geometry.attributes;heads.forEach((h,i)=>{A.position.setXYZ(i,h.x,h.y-.05,h.z);A.col.setXYZ(i,1,.72,.42);A.size.setX(i,1.9)});scene.add(lampGlow);
 carGlow=glowPoints(700);carGlow.geometry.setDrawRange(0,0);scene.add(carGlow);
 const pg=new THREE.PlaneGeometry(8,17);pg.rotateX(-Math.PI/2);pg.translate(0,.03,10.4);const pt=tex(64,128,q=>{q.fillStyle='#000';q.fillRect(0,0,64,128);q.globalCompositeOperation='lighter';for(const x of[22,42]){q.save();q.translate(x,118);q.scale(1,4.1);const r=q.createRadialGradient(0,-10,0,0,-10,22);r.addColorStop(0,'rgba(190,180,160,1)');r.addColorStop(.5,'rgba(60,56,48,1)');r.addColorStop(1,'rgba(0,0,0,1)');q.fillStyle=r;q.beginPath();q.arc(0,-10,22,0,7);q.fill();q.restore()}});
 const pm2=new THREE.MeshBasicMaterial({map:pt,transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,side:THREE.DoubleSide});pm2.userData.k='none';
 carPool=new THREE.InstancedMesh(pg,pm2,160);carPool.count=0;carPool.frustumCulled=false;carPool.renderOrder=-3;scene.add(carPool);
 ATM.aF.value.set(FORT?FORT.x:0,FORT?FORT.z:0,FORT?FORT.y||0:0,FORT?1:0);
}
function glowPoints(n){const g=new THREE.BufferGeometry();for(const[k,s]of[['position',3],['col',3],['size',1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*s),s));
 const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{h:{value:600},aA:ATM.aA,...RELU()},
  vertexShader:(REL.ok?THREE.ShaderChunk.clipping_planes_pars_vertex:'float relH(vec2 p){return 0.;}')+'\nattribute vec3 col;attribute float size;varying vec3 c;uniform float h;void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=viewMatrix[1].xyz*relH(position.xz);float d=max(.1,-p.z);c=col*exp(-d*.0024);p.xyz*=max(.5,1.-.5/d);gl_PointSize=clamp(size*h/d,2.2,h*.5);gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec3 c;uniform vec4 aA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.6)*.75+smoothstep(.26,.08,d)*.9;gl_FragColor=vec4(c*a*aA.x,1.);}'}));m.frustumCulled=false;m.renderOrder=6;m.visible=false;return m}
/* unde sunt farurile și stopurile pe fiecare model: mijlocul sticlei lor */
const LUMP={};function lumPoz(t){const n=t.n;if(LUMP[n])return LUMP[n];const f=[t.hw-.28,t.ly[0],t.hl-.1],r=[t.hw-.2,t.ly[1],-t.hl+.1];if(t.real){const g=realGeo(t,'near'),P=g.attributes.position.array,K=g.attributes.kd.array,I=g.index.array;for(const[k,o]of[[4,f],[5,r]]){let X=0,Y=0,Z=0,A=0,zm=k===4?-9:9;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;if(K[I[i]]!==k)continue;const x=(P[a]+P[b]+P[c])/3,z=(P[a+2]+P[b+2]+P[c+2])/3;if(x<.25||(k===4?z<t.wz[0]||(P[a+1]+P[b+1]+P[c+1])/3<.56:z>t.wz[1]))continue;const u=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],v=[P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2]],w=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]);X+=x*w;Y+=(P[a+1]+P[b+1]+P[c+1])/3*w;Z+=z*w;A+=w;zm=k===4?Math.max(zm,P[a+2]):Math.min(zm,P[a+2])}if(A>.002){o[0]=X/A;o[1]=Y/A;o[2]=Z/A+(zm-Z/A)*.35}else if(k===4){o[0]=t.hw-.27;o[2]=t.hl-.2}}g.dispose()}return LUMP[n]={f,r}}
/* luminile mașinilor din trafic: strălucire la faruri și stopuri, pată de lumină pe drum */
function carLights(){
 if(!carGlow||!carGlow.visible)return;const A=carGlow.geometry.attributes;let n=0,k=0;const cx=camera.position.x,cz=camera.position.z,add=(o,lx,y,lz,r,g,b,s)=>{if(n>=700)return;const S=Math.sin(o.a),K0=Math.cos(o.a);A.position.setXYZ(n,o.x+lx*K0+lz*S,(o.gy===undefined?G(o.x,o.z):o.gy)+y,o.z-lx*S+lz*K0);A.col.setXYZ(n,r,g,b);A.size.setX(n++,s)};
 const one=(o,t,br)=>{const Lp=lumPoz(t),F=Lp.f,Rr=Lp.r;const f=(cx-o.x)*Math.sin(o.a)+(cz-o.z)*Math.cos(o.a),d=Math.hypot(cx-o.x,cz-o.z),q=f/(d||1);if(q>.08)for(const s of[-1,1])add(o,s*F[0],F[1],F[2]+.03,.9*q,.88*q,.8*q,1.5);else if(q<-.08)for(const s of[-1,1])add(o,s*Rr[0],Rr[1],Rr[2]-.03,(br?1:.42)*-q,.03,.02,br?1.1:.75)};
 for(const o of npc){const d=Math.hypot(o.x-car.x,o.z-car.z);if(d>330||!o.on)continue;one(o,o.t,o.brake);if(d<140&&k<160){E3.set(0,o.a,0);Q.setFromEuler(E3);M4.compose(V3.set(o.x,G(o.x,o.z),o.z),Q,S3);carPool.setMatrixAt(k++,M4)}}
 if(COP.st!=='calm'){const f=(performance.now()/110|0)%4<2?-1:1;for(const o of npc)if(o.chase)add(o,f*.36,1.78,-.1,.25,.5,2.4,3.4)}
 if(!car.sink&&!car.dead&&(lumOn()||LUM.f))one(car,CAR.t||{n:'sport',hw:.86,hl:2.1,ly:[.62,.72],wz:[1.4,-1.4]},car.braking);
 carGlow.geometry.setDrawRange(0,n);for(const q in A)A[q].needsUpdate=true;carPool.count=k;carPool.instanceMatrix.needsUpdate=true;
}
/* ploaie și ninsoare: particule într-o cutie care merge odată cu camera */
function makePrecip(w){const N=w===1?1500:2600,S=[26,15,26],P=[],E=[];for(let i=0;i<N;i++){const p=[rnd(i,1)*S[0],rnd(2,i)*S[1],rnd(i,3)*S[2]];P.push(...p);E.push(0);if(w===1){P.push(...p);E.push(1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('e',new THREE.Float32BufferAttribute(E,1));
 const u={t:U0(0),cam:U0(new THREE.Vector3()),vel:U0(new THREE.Vector3()),b:U0(new THREE.Vector3(...S)),h:U0(600),col:U0(new THREE.Vector3())},vs=`attribute float e;uniform float t;uniform float h;uniform vec3 cam;uniform vec3 vel;uniform vec3 b;varying float a;
  void main(){vec3 o=position;${w===1?'o.y-=t*13.;o.x+=t*1.2;':'float f=fract(position.x*7.13);o.y-=t*(1.1+f*.8);o.x+=sin(t*(.6+f)+position.z)*.6+t*.5;o.z+=cos(t*(.5+f)+position.x)*.6;'}
  vec3 p=mod(o-cam,b)-b*.5+cam;float d=distance(p.xz,cam.xz);a=1.-smoothstep(b.x*.33,b.x*.5,d);${w===1?'p-=(vec3(-1.2,13.,0.)*.034+vel*.022)*-e;':''}
  vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(h*.05*(.6+fract(position.y*3.7))/max(.4,-q.z),1.4,16.);}`;
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:vs,fragmentShader:w===1?'varying float a;uniform vec3 col;void main(){gl_FragColor=vec4(col,a*.30);}':'varying float a;uniform vec3 col;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(col,a*smoothstep(1.,.35,d)*.9);}'});
 precip=w===1?new THREE.LineSegments(g,m):new THREE.Points(g,m);precip.frustumCulled=false;precip.renderOrder=8;const n=hourNow();u.col.value.set(...(n==='zi'?[.82,.87,.92]:n==='seara'?[.62,.6,.62]:[.34,.37,.43]));if(w===2&&n==='zi')u.col.value.set(1,1,1);scene.add(precip)}
/* la fiecare cadru */
function atmStep(dt){const c=car,A=ATM;A.aT.value=(A.aT.value+dt)%6283;A.aC.value.copy(camera.position);
 if(A.aA.value.x>0){const s=Math.sin(c.a),k=Math.cos(c.a),lf=LUM.f,on=c.sink||c.dead||!lf&&!lumOn()?0:(lf?6.2:3.1)*sat(1.3-c.shake*.0)*(carU.shock.value>.8?.5:1);A.aH.value.set(c.x+s*1.9,c.gy+.68+c.y,c.z+k*1.9,on);A.aD.value.set(s,(lf?.012:-.045)-Math.sin(c.tp+c.pitch),k).normalize();const h=innerHeight*renderer.getPixelRatio()*.9;lampGlow.material.uniforms.h.value=carGlow.material.uniforms.h.value=h;carLights()}
 if(precip){const u=precip.material.uniforms;u.t.value=(u.t.value+dt)%3600;u.cam.value.copy(camera.position);u.vel.value.set(c.vx,0,c.vz);u.h.value=innerHeight*renderer.getPixelRatio()}}
/* ================= RELIEF: orașul e plat, dealul Cetății și dealurile din jur urcă ================= */
let GEO=null,BND={x0:-400,x1:400,z0:-400,z1:400},HILL=null,FORT=null,decks=[];
const ll=(la,lo)=>({x:(lo-GEO.lon)*GEO.k,z:-(la-GEO.lat)*110540});
const smooth=v=>{v=sat(v);return v*v*(3-2*v)};
/* conturul pădurii de pe Culmea Pleșului, citit de pe hartă (pași de 1,22 m față de punctul 47.21265, 26.34270) */
const RIDGE=[[560,40],[660,105],[760,180],[850,240],[940,296],[1010,330],[1070,368],[1170,372],[1235,440],[1290,500],[1380,530],[1500,560],[1650,602],[1800,632],[1950,656],[2000,634],[2080,660],[2170,676],[2290,720],[2322,688],[2312,560],[2342,400],[2300,250],[2200,150],[2140,60],[2330,-620],[320,-620]];
function setupHill(){
 HILL=FORT=MON=null;decks=[];REL.on=0;REL.k.w=0;PODG=[];DEAL=[];if(!GEO)return;const m=ll(47.21265,26.3427);if(Math.hypot(m.x,m.z)>5000)return;REL.on=REL.b&&Math.abs(GEO.lat-47.203091)<1e-4&&Math.abs(GEO.lon-26.35906)<1e-4?1:0;REL.k.w=REL.on;
 const p=RIDGE.map(q=>({x:m.x+(q[0]-968)*1.2195,z:m.z+(q[1]-322)*1.2195})),xs=p.map(q=>q.x),zs=p.map(q=>q.z);HILL={p,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};if(REL.on){const d=REL.d;Object.assign(HILL,{x0:d[0],z0:d[1],x1:d[0]+d[2]*(d[3]-1),z1:d[1]+d[2]*(d[4]-1)})}
 const f=ll(47.21417,26.34332);f.y=REL.on?110.6-T0(f.x,f.z):hillAt(f.x,f.z)+2;
 // podul adevărat, după hartă, împărțit în 24 de bucăți egale; la capăt se continuă spre drum
 FORT=f;f.a=0;f.b=.62;const Q=mkPath(CET.pod.map(p=>cP(...p))),g=[];for(let i=0;i<=24;i++)g.push(pos(Q,Q.len*i/24));
 for(let k=0;k<2;k++)for(let i=1;i<24;i++){g[i].x=g[i].x*.5+(g[i-1].x+g[i+1].x)*.25;g[i].z=g[i].z*.5+(g[i-1].z+g[i+1].z)*.25}
 g.forEach((p,i)=>{const a=g[Math.max(0,i-1)],b=g[Math.min(24,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z);p.nx=-(b.z-a.z)/l;p.nz=(b.x-a.x)/l});
 const e=g[24],y1=H(e.x,e.z)+.05;g.forEach((p,i)=>p.y=f.y+.05+(y1-f.y-.05)*smooth((i-3)/21));f.gate=e;f.g=g;decks.push({g,w:4.5});
 const mo=ll(47.211157,26.362784);mo.y=H(mo.x,mo.z);MON=mo;
}
function hillAt(x,z){if(REL.on)return relD(x,z);
 const h=HILL;if(!h||x<h.x0||x>h.x1||z<h.z0||z>h.z1)return 0;const q={x,z};if(!inside(q,h.p))return 0;
 let d=1e9;for(let i=0;i<h.p.length;i++){const c=closest(q,h.p[i],h.p[(i+1)%h.p.length]);d=Math.min(d,Math.hypot(c.x-x,c.z-z))}
 const s=d*d/(d+38),n=1+.10*Math.sin(x/71+1)*Math.sin(z/93)+.05*Math.sin(x/29)*Math.sin(z/37+2);return 195*(1-Math.exp(-s/330))*n;
}
function H(x,z){
 let h=hillAt(x,z);
 if(FORT)h=cetH(x,z,h);if(MON){const r=Math.hypot(x-MON.x,z-MON.z);if(r<38)h+=(MON.y-h)*smooth((38-r)/17)}
 if(REL.on)return h;const ox=Math.max(BND.x0-x,x-BND.x1,0),oz=Math.max(BND.z0-z,z-BND.z1,0),o=Math.hypot(ox,oz);
 if(o>420){const a=Math.atan2(x-(BND.x0+BND.x1)/2,-(z-(BND.z0+BND.z1)/2)),no=.5+.5*Math.cos(a+.3),w=.62+.22*Math.sin(a*3+1)+.13*Math.sin(a*7+o/600)+.09*Math.sin(a*17+o/300);h=Math.max(h,Math.pow(smooth((o-420)/2300),1.15)*(80+290*no)*w)}
 return h;
}
/* unde stă o roată: pe pod, dacă mașina e la nivelul lui, altfel pe teren */
function deckY(x,z,y){for(const d of decks){const m=d.g[12];if(Math.abs(m.x-x)>70||Math.abs(m.z-z)>70)continue;let b=1e9,h=0;for(let i=0;i<d.g.length-1;i++){const p=d.g[i],q=d.g[i+1],ex=q.x-p.x,ez=q.z-p.z,u=((x-p.x)*ex+(z-p.z)*ez)/(ex*ex+ez*ez);if(!i&&u<0||i===d.g.length-2&&u>1)continue;const c=closest({x,z},p,q),e=Math.hypot(c.x-x,c.z-z);if(e<b){b=e;h=p.y+(q.y-p.y)*Math.hypot(c.x-p.x,c.z-p.z)/(Math.hypot(q.x-p.x,q.z-p.z)||1)}}if(b<d.w/2&&(y===undefined||y>h-2.5))return h}return null}
function groundY(x,z,y){if(decks.length){const d=deckY(x,z,y);if(d!==null)return d}return G(x,z)}
/* înălțimea solului: pe deal, drumul e tăiat drept în pantă, iar marginile se racordează la teren */
function G(x,z){const h=H(x,z);if(h<.02&&!REL.on||!HILL||x<HILL.x0||x>HILL.x1||z<HILL.z0||z>HILL.z1)return h;const r=roadAt({x,z});if(!r||r.d>6)return h;return h+(H(r.q.x,r.q.z)-h)*smooth(1-Math.max(0,r.d)/6)}
const lift=b=>{maruntit(b);const a=b.p.a,n=b.p.length;for(let i=0;i<n;i+=3)a[i+1]+=G(a[i],a[i+2]);return b};
/* terenul după altitudinile reale: o plasă rară pentru oraș și munți, una deasă pentru dealul Cetății și al monumentului */
function terenReal(X,woods){const m=new THREE.Mesh(new THREE.BufferGeometry(),varied(new THREE.MeshLambertMaterial({map:X.grass,vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:6}),1)),g0=C('#f2efe2'),g1=C('#5f7048'),g2=C('#62775a'),HB=HILL,B=REL.b;
 const axis=(a,b,o,st,lo,hi)=>{const r=[];let v=lo;while(v<hi){r.push(v);const d=Math.max(a-v,v-b,0);v+=d>2600?160:d>1100?80:40}r.push(hi);return r},xs=axis(BND.x0,BND.x1,0,0,B[0],B[0]+B[2]*(B[3]-2)),zs=axis(BND.z0,BND.z1,0,0,B[1],B[1]+B[2]*(B[4]-2));
 const nou=(P,c,U,I,ord,box)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(box,3));g.setIndex(I);const q=new THREE.Mesh(g,m.material);q.receiveShadow=true;q.renderOrder=ord;scene.add(q);return q};
 const nrm=(x,z,e,f)=>{const a=(f(x-e,z)-f(x+e,z))/(2*e),b=(f(x,z-e)-f(x,z+e))/(2*e),l=Math.hypot(a,1,b);return[a/l,1/l,b/l]};
 const cul=(x,z,h,pad)=>{const p={x,z},out=x<BND.x0-300||x>BND.x1+300||z<BND.z0-300||z>BND.z1+300,t=T0(x,z)+h,k=pad||woods.some(w=>x>w.x0&&x<w.x1&&z>w.z0&&z<w.z1&&inside(p,w.r))?g1:out&&t>45+rnd(x,z)*25?g2:g0,n=.93+rnd(x,z)*.12;return[k.r*n,k.g*n,k.b*n]};
 // plasa mare, fără dreptunghiul dealului
 const S=40,inH=(a,b,c,d)=>a>=HB.x0+1&&b<=HB.x1-1&&c>=HB.z0+1&&d<=HB.z1-1;for(let J=0;J<zs.length-1;J+=S)for(let K=0;K<xs.length-1;K+=S){const P=[],c=[],U=[],I=[],N=[],j1=Math.min(J+S,zs.length-1),i1=Math.min(K+S,xs.length-1),W=i1-K+1;for(let j=J;j<=j1;j++)for(let i=K;i<=i1;i++){const x=xs[i],z=zs[j],ap=x>HB.x0-60&&x<HB.x1+60&&z>HB.z0-60&&z<HB.z1+60;P.push(x,ap?-.35:-.08,z);U.push(x/6,z/6);c.push(...cul(x,z,0));N.push(...nrm(x,z,40,T0))}
  for(let j=0;j<j1-J;j++)for(let i=0;i<W-1;i++){if(inH(xs[K+i],xs[K+i+1],zs[J+j],zs[J+j+1]))continue;const a=j*W+i;I.push(a,a+W,a+1,a+1,a+W,a+W+1)}if(I.length)nou(P,c,U,I,-20,N)}
 // dealul: pătrate de 192 m la 6 m, iar de departe la 24 m
 DEAL=[];const L=6,Q=64,f=(x,z)=>H(x,z)+T0(x,z),nx=Math.floor((HB.x1-HB.x0)/L),nz=Math.floor((HB.z1-HB.z0)/L);for(let J=0;J<nz;J+=Q)for(let K=0;K<nx;K+=Q){const P=[],c=[],U=[],N=[],w=Math.min(Q,nx-K),h=Math.min(Q,nz-J);for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){const x=HB.x0+(K+i)*L,z=HB.z0+(J+j)*L,y=H(x,z),p={x,z},r=roadAt(p);let d=.08;if(r&&r.d<10){const y2=H(r.q.x,r.q.z)+Math.max(0,r.d-3.5)*.55;d=Math.max(.2,y-y2+.2)}if(FORT){const q=Math.hypot(x-FORT.x-10,z-FORT.z+25);if(q<126)d=16;else if(q<133)d=.6}P.push(x,y-d,z);U.push(x/6,z/6);c.push(...cul(x,z,y,inside(p,HB.p)));N.push(...nrm(x,z,6,f))}
  const ix=e=>{const I=[];for(let j=0;j<h;j+=e)for(let i=0;i<w;i+=e){const i2=Math.min(w,i+e),j2=Math.min(h,j+e),a=j*(w+1)+i,b=j*(w+1)+i2,d=j2*(w+1)+i,g=j2*(w+1)+i2;I.push(a,d,b,b,d,g)}return I},A=nou(P,c,U,ix(1),-20,N),g=new THREE.BufferGeometry();for(const k in A.geometry.attributes)g.setAttribute(k,A.geometry.attributes[k]);g.setIndex(ix(4));const D=new THREE.Mesh(g,m.material);D.renderOrder=-20;D.visible=false;scene.add(D);DEAL.push({a:A,d:D,x:HB.x0+(K+w/2)*L,z:HB.z0+(J+h/2)*L})}
 cetTeren(m)}
let DEAL=[];
function dealPas(){const x=camera.position.x,z=camera.position.z,R=[330,460,800][opts.gdist];for(const t of DEAL){const n=Math.hypot(t.x-x,t.z-z)<R;t.a.visible=n;t.d.visible=!n}}
/* pădure înaltă și deasă de-a lungul drumurilor care urcă la Cetate și la monument, apoi pe tot dealul */
function padureDrum(data,TR){let trees=[];const add=(x,z,k,rn,sil)=>{const p={x,z,rn};if(!inside(p,HILL.p)&&!sil)return;p.big=1;p.kd=k>.72?3:k>.40?1:0;p.sz=(p.kd===3?1.75:1.95)*(.85+rnd(x,z)*.45);trees.push(p)};
 for(const w of data.ways){if(!DRIVE[w.t.highway]||!w.r)continue;const P=mkPath(w.g),m=pos(P,P.len/2);if(!(w.fort||w.mon))continue;for(let u=0;u<P.len;u+=w.mon?3.4:4.4)for(const s of[1,-1]){const p=pos(P,u);for(let r=0;r<(w.mon?7:4);r++){if(w.mon&&at(ngridB,p).some(b=>edgeNear(p,b.r).d<(MON&&Math.hypot(p.x-MON.x,p.z-MON.z)<70?1:12)))continue;const o=w.r.W/2+3.4+r*6.2+rnd(u+r*7,s*3)*4,k=u+(rnd(s*u,r)-.5)*4;if(r&&rnd(u*1.3,r+s)<.22)continue;add(p.x+p.dz*o*s+p.dx*(k-u),p.z-p.dx*o*s+p.dz*(k-u),rnd(u+3,r*s+9),r,w.mon&&!(MON&&Math.hypot(p.x-MON.x,p.z-MON.z)<24))}}}
 for(const t of trees)t.rk=rnd(t.x*1.7,t.z*2.3)+(t.rn||0)*.35;trees.sort((a,b)=>a.rk-b.rk);TR.unshift(...trees);trees=TR; // cei de lângă drum rămân și pe grafica ușoară
 const N=opts.gveg>0?3800:1700;for(let i=0;i<N;i++)add(HILL.x0+rnd(i,31)*(HILL.x1-HILL.x0),HILL.z1-Math.pow(rnd(17,i),1.15)*Math.min(1300,HILL.z1-HILL.z0),rnd(i,5))}
function terrain(X,woods){if(REL.on)return terenReal(X,woods);
 const axis=(a,b,h0,h1)=>{const r=[],lo=a-4200,hi=b+4200;let v=lo;while(v<hi){r.push(v);const o=Math.max(a-v,v-b,0);v+=v>h0-10&&v<h1?9:o>1500?170:o>1150?90:40}r.push(hi);return r};
 const e=HILL||{x0:0,x1:0,z0:0,z1:0},xs=axis(BND.x0,BND.x1,e.x0,e.x1),zs=axis(BND.z0,BND.z1,e.z0,e.z1);
 const P=[],c=[],U=[],ix=[],W=xs.length,g0=C('#f2efe2'),g1=C('#6d7c54'),g2=C('#93a488');
 for(const z of zs)for(const x of xs){const h=H(x,z);let y=h-.06;const p={x,z};
  if(h>.05){const r=roadAt(p);if(r&&r.d<11)y=Math.min(G(x,z),H(r.q.x,r.q.z)+Math.max(0,r.d-7)*.5)-.4;else if(HILL&&x>HILL.x0&&x<HILL.x1&&z>HILL.z0&&z<HILL.z1);else y-=.12}
  if(FORT){const q=Math.hypot(x-FORT.x-10,z-FORT.z+25);y-=q<117?16:q<133?1.4:0}
  P.push(x,y,z);U.push(x/6,z/6);const out=x<BND.x0-300||x>BND.x1+300||z<BND.z0-300||z>BND.z1+300,k=out&&h>12?g2:(HILL&&h>1.5)||woods.some(w=>x>w.x0&&x<w.x1&&z>w.z0&&z<w.z1&&inside(p,w.r))?g1:g0,n=.93+rnd(x,z)*.12;c.push(k.r*n,k.g*n,k.b*n)}
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<W-1;i++){const a=j*W+i;ix.push(a,a+W,a+1,a+1,a+W,a+W+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(ix);g.computeVertexNormals();
 const m=new THREE.Mesh(g,varied(new THREE.MeshLambertMaterial({map:X.grass,vertexColors:true,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:6}),1));m.receiveShadow=true;m.renderOrder=-20;
 const A=g.attributes,S=48;for(let j=0;j<zs.length-1;j+=S)for(let i=0;i<W-1;i+=S){const q=new THREE.BufferGeometry(),I=[],box=new THREE.Box3(),v=new THREE.Vector3();for(const k in A)q.setAttribute(k,A[k]);
  for(let b=j;b<Math.min(j+S,zs.length-1);b++)for(let a=i;a<Math.min(i+S,W-1);a++){const e=(b*W+a)*6-b*6;for(let n=0;n<6;n++){const id=ix[e+n];I.push(id);box.expandByPoint(v.fromBufferAttribute(A.position,id))}}
  q.setIndex(I);q.boundingSphere=box.getBoundingSphere(new THREE.Sphere());const c=new THREE.Mesh(q,m.material);c.receiveShadow=true;c.renderOrder=-20;scene.add(c)}
 cetTeren(m)}
function cetTeren(m){
 if(FORT){const cx=FORT.x+10,cz=FORT.z-25,Rn=[],P=[],c=[],U=[],I=[],N=120;for(let r=0;r<=132;r+=r<24?6:r<92?1.7:3)Rn.push(r);if(!REL.on)Rn.push(138);const M=Rn.length,k1=C('#8d9a68'),k2=C('#a3946f');
  for(let i=0;i<M;i++)for(let j=0;j<=N;j++){const a=j/N*6.28319,x=cx+Math.sin(a)*Rn[i],z=cz+Math.cos(a)*Rn[i],p={x,z},h=H(x,z);let y=h-.06;const r=roadAt(p);if(REL.on){if(r&&r.d<10)y=Math.min(y,H(r.q.x,r.q.z)+Math.max(0,r.d-3.5)*.55-.2)}else{if(r&&r.d<11)y=Math.min(G(x,z),H(r.q.x,r.q.z)+Math.max(0,r.d-7)*.5)-.4;if(i===M-1)y-=3}if(Rn[i]<62){const q=cetD(x,z);if(q>-2.4&&q<3.4)y-=3.6*(1-sat(q/3.4))}const q=Math.hypot(H(x+1.5,z)-h,H(x,z+1.5)-h),k=k1.clone().lerp(k2,sat(q*.9)).multiplyScalar(.9+rnd(x,z)*.2);P.push(x,y,z);U.push(x/6,z/6);c.push(k.r,k.g,k.b);if(i&&j){const e=i*(N+1)+j;I.push(e-N-2,e-1,e-N-1,e-N-1,e-1,e)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();m.material.side=THREE.DoubleSide;const q=new THREE.Mesh(g,m.material);q.receiveShadow=true;q.renderOrder=-19.5;scene.add(q);reg(q,2600)}
}
/* ---------- forme ajutătoare ---------- */
/* trunchi cu n fețe: r0 jos, r1 sus */
function prism(b,cx,cz,n,rot,y0,y1,r0,r1,col,cap,uv){
 for(let i=0;i<n;i++){const a=rot+i*2*Math.PI/n,c=rot+(i+1)*2*Math.PI/n,P=(t,r,y)=>[cx+Math.sin(t)*r,y,cz+Math.cos(t)*r],L=2*r0*Math.sin(Math.PI/n)/(uv||4);
  b.quad(P(a,r0,y0),P(c,r0,y0),P(c,r1,y1),P(a,r1,y1),col,i*L,y0/(uv||4),(i+1)*L,y1/(uv||4));if(cap)b.tri([cx,y1,cz],P(a,r1,y1),P(c,r1,y1),col,[0,0,1,0,1,1])}
}
/* cutie rotită: centru, jumătăți de laturi, unghi */
function rbox(b,cx,cz,hx,hz,a,y0,y1,col,uv){
 const s=Math.sin(a),c=Math.cos(a),P=(u,v,y)=>[cx+u*c+v*s,y,cz-u*s+v*c],k=uv||4,q=[[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]];
 q.forEach((p,i)=>{const n=q[(i+1)%4],L=Math.hypot(n[0]-p[0],n[1]-p[1])/k;b.quad(P(p[0],p[1],y0),P(n[0],n[1],y0),P(n[0],n[1],y1),P(p[0],p[1],y1),col,0,y0/k,L,y1/k)});
 b.quad(P(-hx,-hz,y1),P(hx,-hz,y1),P(hx,hz,y1),P(-hx,hz,y1),col,0,0,2*hx/k,2*hz/k);
 return q.map(p=>({x:cx+p[0]*c+p[1]*s,z:cz-p[0]*s+p[1]*c}));
}
/* acoperiș în două ape pe o cutie rotită, coama pe axa z locală */
function gable(b,cx,cz,hx,hz,a,y,rh,col,wall,wb){
 const s=Math.sin(a),c=Math.cos(a),P=(u,v,h)=>[cx+u*c+v*s,h,cz-u*s+v*c],o=.45;
 for(const k of[1,-1])b.quad(P(k*(hx+o),-hz-o,y-.15),P(k*(hx+o),hz+o,y-.15),P(0,hz+o,y+rh),P(0,-hz-o,y+rh),col,0,0,hz,2);
 for(const k of[1,-1])(wb||b).tri(P(-hx,k*hz,y),P(hx,k*hz,y),P(0,k*hz,y+rh-.1),wall||col,[0,0,1,0,.5,1]);
}
/* ================= CETATEA NEAMȚULUI =================
   Planul (ziduri, turnuri, bastioane, curte, fântână, pod) este cel din OpenStreetMap, în metri față de punctul FORT: x spre est, y spre nord.
   Înălțimile sunt aproximative. */
const CET={
 contur:[[11.5,-14.8],[17,-4.1],[23.5,13.5],[26,25.9],[37.2,24.1],[39.5,26.2],[41.2,28.9],[41.2,31.1],[39.3,33.5],[37.8,34.4],[38.7,40],[39,43.7],[38.9,48],[41.7,49.6],[42.7,52.1],[42.4,55.2],[40.5,57.3],[38.3,58.8],[36.1,59.1],[33.3,58.3],[32.1,56.6],[20.3,57.8],[18.8,60.4],[15.5,62.5],[13,62.5],[10.1,61.1],[9.1,59.5],[-3.2,61.7],[-4.2,63.1],[-4.9,64.3],[-8.1,65.2],[-11.6,64.3],[-14.8,61.8],[-15.7,57.9],[-14.4,53.8],[-11.9,51],[-10.1,50],[-12.1,40.9],[-14,32.5],[-17,15.9],[-20,8.5],[-23.1,.8],[-18.1,-1.2],[-15.9,.6],[7.6,-15.5]],
 pod:[[29.9,40.6],[33.5,40.8],[38.7,40],[46.6,40.5],[52.2,43.1],[54.8,45.2],[56.6,47.8],[57.6,49.6],[58.2,52.8],[58.3,55.6],[57.5,59.6],[56.5,63.4],[50.1,76.1],[42.3,87.8],[25.6,104.1]],
 iarba:[[[-6.8,11.5],[-2,10.2],[-.2,16.5]],[[.5,7.4],[4.6,5.5],[6.9,14.7],[2.6,16.4]],[[-3.5,21.3],[.4,22],[.4,19.5],[-4.5,17.1]],[[5.4,30.6],[2.9,19],[8.5,16.8],[11.6,29.4]],[[-2.7,29.8],[2.2,28.5],[2.5,30.8],[-2.3,31.6]],
  [[-9.4,46.5],[-10.6,41.8],[3.9,40.6],[4,45.8],[-6.6,47.1]],[[-6.3,50.5],[12.8,48.4],[18.5,48],[19.4,54.6],[18.7,57.5],[15.6,60.2],[13.6,60.4],[11.9,59.2],[9.1,57.6],[-4.6,60.5],[-7.3,63.2],[-10.9,62.7],[-13.3,60.2],[-13.9,58.6],[-13.1,55.4],[-10.9,53.3],[-8.6,52.7]],[[23.2,54.4],[22.8,47.2],[36.5,45],[36.1,50.4],[38.8,55.4],[35.7,55.5],[33.5,53.8]],[[8.5,45.1],[7.7,40.2],[24.1,38.0],[24.6,39.5],[26.8,40.6],[26.7,42.4],[23.4,43.6]]],
 poteci:[[[13.7,31.2],[9.6,15.5],[5.7,2.9],[-1.7,5.7],[-9.2,8.8],[-8.1,13.8],[-5.8,23.4],[-4.6,28.5],[-3.3,33.3],[4.5,32.2],[13.7,31.2]],[[-1.7,5.7],[1.2,18.3],[2.6,24.1],[4.5,32.2]],[[1.2,18.3],[-8.1,13.8]],[[1.2,18.3],[9.6,15.5]],[[4.5,32.2],[5.3,35.5],[5.9,39],[6.4,47.2]],[[-4.8,48.6],[6.4,47.2],[20.8,45.4],[29.9,44.3],[29.9,41],[29.7,30.8]],[[20.8,45.4],[21.6,54.7]]]};
const cP=(x,y)=>({x:FORT.x+x,z:FORT.z-y});
/* distanța până la conturul cetății; negativă înăuntru */
function cetD(x,z){const F=FORT;if(!F.c){F.c=CET.contur.map(p=>cP(...p))}if(x<F.x-24||x>F.x+44||z<F.z-67||z>F.z+17){}const q={x,z};let d=1e9;for(let i=0;i<F.c.length;i++){const c=closest(q,F.c[i],F.c[(i+1)%F.c.length]);d=Math.min(d,Math.hypot(c.x-x,c.z-z))}return inside(q,F.c)?-d:d}
/* pământul din jur: platou sub ziduri, șanț adânc spre pod (nord-est), pantă în rest; F.sh = șanțul */
/* cât de aproape e drumul săpat: acolo rămâne înălțimea lui */
function drumC(x,z){let d=1e9;for(const p of REL.dr){const e=(p[0]-x)**2+(p[1]-z)**2;if(e<d)d=e}return smooth((24-Math.sqrt(d))/13)}
function cetH(x,z,h){const F=FORT,r=Math.hypot(x-F.x-10,z-F.z+25);if(r>156)return h;const v=cetH0(x,z,h);if(!REL.on)return v;const k=drumC(x,z);return v+(h-v)*k}
function cetH0(x,z,h){const F=FORT,cx=x-F.x-10,cz=z-F.z+25,r=Math.hypot(cx,cz);const d=cetD(x,z),b=Math.atan2(cx,-cz),sec=smooth((1.75-Math.abs(b-.62))/.55); // sectorul dinspre pod
 const t=smooth(((REL.on?118:156)-r)/(REL.on?52:82));h=h*(1-t)+F.y*t;if(d<=-1)return F.y;
 const e=Math.max(0,d+1),fall=smooth(e/3.2)*10.5*sec*(1-smooth((e-17)/34)),rest=smooth(e/6)*4.2*(1-sec)*(1-smooth((e-26)/30));return h-fall-rest}
function fortress(S,R,wood){
 if(!FORT)return;const F=FORT,y=F.y,st=C('#cdcac0'),st2=C('#bab7ad'),st3=C('#dbd7cb'),wd=C('#8a6f52'),dk=C('#4a392c'),blk=C('#15130f'),P=(p,h)=>{const q=cP(p[0],p[1]);return[q.x,h,q.z]},lp=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],nz=(a,b)=>rnd(a*3.1+7,b*5.3)-.5;
 // zid ca o fâșie între fața din afară (oa→ob) și cea dinăuntru (ia→ib), cu creasta roasă de vreme
 const zid=(oa,ob,ia,ib,y0,h0,h1,ros,o={})=>{const L=Math.hypot(ob[0]-oa[0],ob[1]-oa[1]),n=Math.max(1,Math.round(L/1.5)),H1=[];for(let i=0;i<=n;i++){const k=lp(oa,ob,i/n);H1.push(h0+(h1-h0)*i/n+(ros?ros*(nz(Math.round(k[0]/3),Math.round(k[1]/3))*1.5+nz(k[0],k[1])*.6):0))}
  for(let i=0;i<n;i++){const a=lp(oa,ob,i/n),b=lp(oa,ob,(i+1)/n),c=lp(ia,ib,i/n),d=lp(ia,ib,(i+1)/n),yt=y+H1[i],yu=y+H1[i+1],col=(rnd(i,L)>.6?st:rnd(L,i)>.5?st2:st3).clone().multiplyScalar(.93+rnd(i*3,L)*.12),u0=L*i/n/4,u1=L*(i+1)/n/4;
   const f=(p,q,ya,yb)=>{const m=Math.max(1,Math.ceil((Math.max(ya,yb)-y0)/5));for(let j=0;j<m;j++){const A=y0+(ya-y0)*j/m,B=y0+(yb-y0)*j/m,E=y0+(ya-y0)*(j+1)/m,G2=y0+(yb-y0)*(j+1)/m,k=col.clone().multiplyScalar(A<y-2?.80:A<y+1.5?.90:1);S.quad(P(p,A),P(q,B),P(q,G2),P(p,E),k,u0,A/4,u1,E/4)}};
   f(a,b,yt,yu);f(c,d,yt,yu);S.quad(P(a,yt),P(b,yu),P(d,yu),P(c,yt),st3,u0,0,u1,.6);if(o.jos)S.quad(P(a,y0),P(b,y0),P(d,y0),P(c,y0),st2,u0,0,u1,.6)}
  S.quad(P(oa,y0),P(ia,y0),P(ia,y+H1[0]),P(oa,y+H1[0]),st2,0,y0/4,.6,(y+H1[0])/4);S.quad(P(ob,y0),P(ib,y0),P(ib,y+H1[n]),P(ob,y+H1[n]),st2,0,y0/4,.6,(y+H1[n])/4);
  if(!o.jos&&!o.liber)addBuilding([oa,ob,ib,ia].map(p=>cP(...p)))},D=y-13;
 // tavan plin între ziduri: camerele acoperite cu piatră
 const insetP=(q,d)=>q.map((p,i)=>{const a=q[(i+q.length-1)%q.length],b=q[(i+1)%q.length],l1=Math.hypot(p[0]-a[0],p[1]-a[1]),l2=Math.hypot(b[0]-p[0],b[1]-p[1]),n1=[-(p[1]-a[1])/l1,(p[0]-a[0])/l1],n2=[-(b[1]-p[1])/l2,(b[0]-p[0])/l2],k=d/Math.max(.4,1+n1[0]*n2[0]+n1[1]*n2[1]);return[p[0]+(n1[0]+n2[0])*k,p[1]+(n1[1]+n2[1])*k]});
 const teras=(q0,h,y0)=>{const ar=q0.reduce((s,p,i)=>{const e=q0[(i+1)%q0.length];return s+p[0]*e[1]-e[0]*p[1]},0)>0?1:-1,q=insetP(q0,.07*ar),r=q.map(p=>cP(...p));flat(S,r,y+h,st2);r.forEach((p,i)=>{const e=r[(i+1)%r.length],l=Math.hypot(e.x-p.x,e.z-p.z)/4;S.quad([p.x,y0===undefined?D:y0,p.z],[e.x,y0===undefined?D:y0,e.z],[e.x,y+h,e.z],[p.x,y+h,p.z],st2,0,0,l,h/4)});addBuilding(r)};
 // punct pe latură + deplasare spre interior
 const paral=(a,b,t)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*t,ny=(b[0]-a[0])/l*t;return[[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny]]},drept=(a,b,t,y0,h0,h1,r,o)=>zid(a,b,...paral(a,b,t),y0,h0,h1,r,o);
 const A0=[-4.3,36.6],A1=[15.3,34.2],A2=[7,.4],A3=[-11.1,8.1]; // colțurile curții
 // latura de nord: cel mai înalt zid, cu trecerea spre curte
 const n0=[-3.1,39.8],n1=[15.7,38.1],ux=.445,uy=.605,No=u=>lp(n0,n1,u),Ni=u=>lp(A0,A1,u);
 zid(No(0),No(ux),Ni(0),Ni(ux),D,14.6,14.2,.9);zid(No(uy),No(1),Ni(uy),Ni(1),D,14.4,15.2,.9);zid(No(ux),No(uy),Ni(ux),Ni(uy),y+3.7,14.2,14.4,.8,{jos:1});
 // latura de vest: zid gros și încăperi cu terase, despărțite de pereți
 const wO=[[-14,32.5],[-17,15.9],[-19,11.2]],wI=[[-5.3,30.8],[-9.0,16.2],[-11.1,8.1]];
 drept(wO[1],wO[0],-2.6,D,12.6,13.6,1);drept(wO[2],wO[1],-2.6,D,12.2,12.6,1);drept(wI[2],wI[0],1.3,y-1,9.2,9.6,.5);teras([wO[0],wO[1],wO[2],wI[2],wI[0]],7.6);
 for(const u of[.22,.48,.74]){const a=lp(wO[2],wO[0],u),b=lp(wI[2],wI[0],u);drept(lp(a,b,.05),lp(a,b,.95),.9,y+7,10.4,9.4,.6,{liber:1})}
 // latura de est: încăperile mari, cu arcade spre curte
 const eO=[[17,-4.1],[23.5,13.5],[26,25.9]],eI=[A2,[11.6,16],[14.7,26.9]];
 drept(eO[0],eO[1],2.8,D,13.2,13.6,1);drept(eO[1],eO[2],2.8,D,13.6,14.6,1);drept(eI[2],eI[0],1.3,y-1,9.8,9.0,.5);teras([eO[0],eO[1],eO[2],eI[2],eI[0]],7.8);
 for(const u of[.18,.40,.62,.84]){const a=lp(eO[0],eO[2],u),b=lp(eI[0],eI[2],u);drept(lp(a,b,.05),lp(a,b,.95),.9,y+7,11,9.8,.6,{liber:1})}
 // latura de sud: terasă joasă între două turnuri rămase pe jumătate
 teras([[-11.1,8.1],[-16.4,1.2],[7.2,-14],[14.2,-3],[7,.4]],4.6);drept([-15.9,.6],[7.6,-15.5],2.2,D,6.4,6.2,.5);
 zid([-23.1,.8],[-18.1,-1.2],[-21.7,4.1],[-16.8,2.0],D,17.2,14.5,1.6);zid([-19,11.2],[-23.1,.8],[-16.6,10.2],[-20.7,-.1],D,12.5,17.6,1.4);zid([-18.1,-1.2],[-15.9,.6],[-19.6,.6],[-17.0,3],D,14.5,9,1);
 zid([7.6,-15.5],[11.5,-14.8],[7.2,-12.6],[10.2,-12.2],D,10.5,17,1.4);zid([11.5,-14.8],[17,-4.1],[9.1,-13.6],[14.4,-2.9],D,17.4,13.4,1.6);teras([[7.6,-15],[11.2,-14.4],[16.4,-4.2],[9.6,-1]],8.6);
 // turnul din nord-vest
 teras([[-4.3,36.6],[-3.1,39.8],[-12.1,40.9],[-14,32.5],[-5.3,30.8]],10.6);drept([-14,32.5],[-12.1,40.9],-2,D,15.2,16.6,1.2);drept([-12.1,40.9],[-3.1,39.8],-2,D,16.8,15,1.2);drept([-5.3,30.8],[-14,32.5],-1.4,y+8,12.6,15,.9,{liber:1});
 // turnul porții, cu gangul spre curte
 const g0=29.7,g1=33.1;teras([[14.7,26.9],[26,25.9],[26.15,g0],[15,g0]],11.4);teras([[15.2,g1],[26.22,g1],[26.3,36.8],[15.7,38.1]],11.4);zid([26.15,g0],[26.22,g1],[14.9,g0],[15.15,g1],y+4,11.4,11.4,0,{jos:1});
 drept([26,25.9],[26.3,36.8],1.9,y+11,15.4,16.8,1.2,{liber:1});drept([26.3,36.8],[15.7,38.1],1.9,y+11,16.8,15.4,1.2,{liber:1});drept([14.7,26.9],[26,25.9],1.5,y+11,13.6,15.2,1,{liber:1});
 // contraforți
 const spr=(p,a,h,w)=>{const k=a*Math.PI/180,dx=Math.sin(k),dy=Math.cos(k),W=w||1.5,E=(s,o,hh)=>P([p[0]+dx*o+dy*s*W,p[1]+dy*o-dx*s*W],hh),T=y+h,o1=3.6;for(const s of[1,-1]){S.quad(E(s,-.4,D),E(s,o1,D),E(s,1.1,T-1.6),E(s,-.4,T),st2,0,0,1,h/4)}S.quad(E(1,o1,D),E(-1,o1,D),E(-1,1.1,T-1.6),E(1,1.1,T-1.6),st3,0,0,W/2,h/3);S.quad(E(1,1.1,T-1.6),E(-1,1.1,T-1.6),E(-1,-.4,T),E(1,-.4,T),st3,0,0,W/2,.5);addBuilding([[1,-.2],[1,2.6],[-1,2.6],[-1,-.2]].map(q=>cP(p[0]+dx*q[1]+dy*q[0]*W,p[1]+dy*q[1]-dx*q[0]*W)))};
 spr([-1,39.6],5,7.5);spr([11.8,38.4],5,8);spr([24.4,37.0],20,9,1.9);spr([-16,21],-80,6.5);spr([-14.8,28.5],-80,7);spr([-18.6,12],-68,6);spr([20.2,4.6],110,6);spr([24.6,18.6],101,7);spr([-4,-7.6],215,3.4);spr([4.4,-13.4],215,4);
 // fața dinspre curte: arcade jos, ferestre cu ramă de piatră sus
 const gol=(a,b,u,w,h0,h1,arc,o1)=>{const off=o1*2.2,l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l,c=lp(a,b,u),n=[-dy*off,dx*off],Q=(s,h,k)=>P([c[0]+dx*s+n[0]*k,c[1]+dy*s+n[1]*k],y+h),pts=[];pts.push([-w/2,h0],[w/2,h0]);if(arc)for(let i=0;i<=8;i++){const t=i/8*Math.PI;pts.push([Math.cos(t)*w/2,h1-w/2+Math.sin(t)*w/2])}else pts.push([w/2,h1],[-w/2,h1]);
  const fan=(k,e,col)=>{const m=pts.map(p=>[p[0]*(1+e/w*2),p[1]+(p[1]<=h0?-e:e)*(arc&&p[1]<=h0?0:1)]);for(let i=1;i<m.length-1;i++)R.plain.tri(Q(...m[0],k),Q(...m[i],k),Q(...m[i+1],k),col)};fan(1,.16,C('#d9cfb9'));fan(1.45,0,blk)};
 for(let i=0;i<7;i++)gol(eI[2],eI[0],.10+i*.135,2.3,.05,2.9,1,-.05);for(let i=0;i<8;i++)gol(eI[2],eI[0],.08+i*.12,.95,4.9,6.5,i%3===1,-.05);
 for(let i=0;i<4;i++)gol(wI[2],wI[0],.16+i*.22,1.3,.05,2.3,1,-.05);for(let i=0;i<5;i++)gol(wI[2],wI[0],.12+i*.19,.95,4.4,6.0,0,-.05);
 for(const u of[.2,.5,.8])gol(eO[1],eO[2],u,.7,9.4,10.8,1,-.05);for(const u of[.25,.7])gol(wO[1],wO[0],u,.7,9,10.4,1,.05);
 // zidul incintei din afară, cu bastioane rotunde: parapet spre curte, zid înalt spre șanț
 {const k=CET.contur,i0=k.findIndex(p=>p[0]===26),cur=k.slice(i0,k.findIndex(p=>p[0]===-12.1)+1);let q=[];cur.forEach((p,i)=>{const a=cur[i-1],b=cur[i+1];if(!a||!b){q.push(p);return}const t=Math.abs(angle(p[0]-a[0],p[1]-a[1],b[0]-p[0],b[1]-p[1]));if(t<.95&&Math.hypot(p[0]-a[0],p[1]-a[1])<6&&Math.hypot(b[0]-p[0],b[1]-p[1])<6)q.push(lp(p,a,.28),lp(p,b,.28));else q.push(p)});
  const poa=[38.05,37.2],pob=[39.0,42.9],seg=(a,b)=>{const[c,d]=paral(a,b,1.15);zid(a,b,c,d,D,1.25,1.25,.12)};
  for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1];if(b[1]<=37.2||a[1]>=42.9||a[0]<36&&a[1]>30||a[0]<37)seg(a,b);else{if(a[1]<37.2)seg(a,poa);if(b[1]>42.9)seg(pob,b)}}
  zid(poa,pob,...paral(poa,pob,1.15),D,-.15,-.15,0,{liber:1})}
 // pământul din incintă: piatră cubică, iarbă, fântâna
 {const pv=new Batch(T.paver),gr=new Batch(T.grass),gc=C('#e9ead8'),pc=C('#d8d2c4'),uv=b=>{const a=b.p.a,n=b.p.length;for(let i=0;i<n;i+=3)b.u.push(a[i]/3,a[i+2]/3)};
  // „curtea” se umple mai mică decât conturul, ca să nu iasă pe sub parapet
  flat(pv,CET.contur.map(p=>cP(...p)),.02,C('#b9b3a6'));for(const w of CET.poteci)ribbon(pv,w.map(p=>cP(...p)),1.7,.03,pc);for(const g of CET.iarba)flat(gr,g.map(p=>cP(...p)),.04,gc);
  for(const[b,o]of[[pv,-9.4],[gr,-9.3]]){if(b.p.a&&!b.u.length)uv(b);{const a=b.p.a;for(let i=1;i<b.p.length;i+=3)a[i]+=y}const m=b.mesh(false);m.material.depthWrite=false;m.material.polygonOffset=true;m.material.polygonOffsetFactor=-1;m.renderOrder=o;atm(m.material,'n');scene.add(m);reg(m,900)}
  const c=cP(-2.1,25.2);prism(S,c.x,c.z,20,0,y-.3,y+.85,2.15,2.05,st3,false,3);for(let i=0;i<20;i++){const a=i*Math.PI/10,b=(i+1)*Math.PI/10,E=(t,r,h)=>[c.x+Math.sin(t)*r,h,c.z+Math.cos(t)*r];S.quad(E(a,2.05,y+.85),E(b,2.05,y+.85),E(b,1.55,y+.85),E(a,1.55,y+.85),st3,0,0,.3,.2);R.plain.tri([c.x,y+.2,c.z],E(a,1.55,y+.2),E(b,1.55,y+.2),blk)}addPole({x:c.x,z:c.z,r:2.1});
  hard.push(CET.contur.map(p=>cP(...p)))}
 // podul lung de lemn, pe piloni înalți de piatră
 const g=F.g,HW=2.2;
 for(let i=0;i<g.length-1;i++){const a=g[i],b=g[i+1],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),t=p=>p.t,E=(p,s,h)=>[p.x+p.nx*HW*s,p.y+h,p.z+p.nz*HW*s];
  for(let k=0,n=Math.max(1,Math.round(l/.45));k<n;k++){const M=u=>({x:a.x+dx*u,y:a.y+(b.y-a.y)*u,z:a.z+dz*u,nx:a.nx+(b.nx-a.nx)*u,nz:a.nz+(b.nz-a.nz)*u}),p=M(k/n),r=M((k+.9)/n),r1=M((k+1)/n),c=wd.clone().multiplyScalar(.70+rnd(i,k)*.35);wood.quad(E(p,1,0),E(r,1,0),E(r,-1,0),E(p,-1,0),c,0,0,1,1);wood.quad(E(r,1,-.03),E(r1,1,-.03),E(r1,-1,-.03),E(r,-1,-.03),dk,0,0,1,1)}wood.quad(E(a,1,-.55),E(b,1,-.55),E(b,-1,-.55),E(a,-1,-.55),dk,0,0,l/2,2);
  for(const s of[1,-1]){wood.quad(E(a,s,-.55),E(b,s,-.55),E(b,s,.02),E(a,s,.02),dk,0,0,l/2,1);if(i<1)continue;const gd=new Batch();for(const h of[.5,1.05])for(const w of[1,1.04])gd.quad(E(a,s*w,h-.12),E(b,s*w,h-.12),E(b,s*w,h),E(a,s*w,h),wd,0,0,l/2,1);for(let k=0;k<2;k++){const u=k/2,x=a.x+dx*u+(a.nx+(b.nx-a.nx)*u)*HW*s,z=a.z+dz*u+(a.nz+(b.nz-a.nz)*u)*HW*s,h=a.y+(b.y-a.y)*u;rbox(gd,x,z,.07,.07,Math.atan2(dx,dz),h-.5,h+1.15,dk,1)}
   const m=[(a.x+b.x)/2+a.nx*HW*s*1.03,(a.z+b.z)/2+a.nz*HW*s*1.03];addBuilding([[-l/2,-.06],[l/2,-.06],[l/2,.06],[-l/2,.06]].map(p=>({x:m[0]+dx/l*p[0]-dz/l*p[1],z:m[1]+dz/l*p[0]+dx/l*p[1]})));{const B=buildings[buildings.length-1];B.low=true;B.pod={i,s,y:Math.min(a.y,b.y),m:gd.mesh(true),n:[a.nx*s,a.nz*s],c:m.slice()};scene.add(B.pod.m);PODG.push(B)}}
  // pilon: mai lat jos decât sus
  if(i>=3&&i%2===1&&i<23){const hb=H(b.x,b.z);if(b.y-hb>1.1){const an=Math.atan2(dx,dz),s=Math.sin(an),c=Math.cos(an),V=(u,v,h)=>[b.x+u*c+v*s,h,b.z-u*s+v*c],q=[[-1,-1],[1,-1],[1,1],[-1,1]],y0=hb-2,y1=b.y-.5,k0=[3.0,1.75],k1=[2.1,1.0];q.forEach((p,j)=>{const r=q[(j+1)%4];const N=Math.max(1,Math.ceil((y1-y0)/4));for(let e=0;e<N;e++){const f=e/N,f2=(e+1)/N,m=(w,d)=>k0[d]+(k1[d]-k0[d])*w,ya=y0+(y1-y0)*f,yb=y0+(y1-y0)*f2;S.quad(V(p[0]*m(f,0),p[1]*m(f,1),ya),V(r[0]*m(f,0),r[1]*m(f,1),ya),V(r[0]*m(f2,0),r[1]*m(f2,1),yb),V(p[0]*m(f2,0),p[1]*m(f2,1),yb),(j%2?st:st2),0,ya/4,1.1,yb/4)}});if(b.y-hb>4)addPole({x:b.x,z:b.z,r:1.9,jos:b.y-3})}}}
 // casa de la capătul podului
 {const p=cP(8,103),a=.55,yy=H(p.x,p.z);addBuilding(rbox(S,p.x,p.z,3.6,4.4,a,yy-3,yy+3,C('#e6dfd0'),4));gable(wood,p.x,p.z,3.6,4.4,a,yy+3,2.7,dk,C('#e6dfd0'),S)}
 // steagul, pe turnul din sud-vest
 {const p=cP(-19.4,1.6);wood.quad([p.x,y+14,p.z],[p.x+.12,y+14,p.z],[p.x+.12,y+24,p.z],[p.x,y+24,p.z],dk,0,0,1,1);flagAt(p.x,y+21.8,p.z,3.3,2.2)}
}
const FLAGS=[];function flagAt(x,y,z,w,h,a,town){FLAGS.push([x,y,z,w,h,a||.8,town])}
function drawFlags(b){for(const[x,y,z,w,h,a,tw]of FLAGS){const s=Math.sin(a),c=Math.cos(a);(tw?['#e9eef2','#7fb0d8','#e9eef2']:['#0b2f8a','#f5c400','#c8102e']).forEach((q,i)=>{const u=i*w/3,v=u+w/3;b.quad([x+s*u,y,z+c*u],[x+s*v,y,z+c*v],[x+s*v,y+h,z+c*v],[x+s*u,y+h,z+c*u],C(q),0,0,1,1)})}FLAGS.length=0}
let waterMat;
function waterMaterial(){
 const t=tex(256,256,g=>{const im=g.createImageData(256,256);
  const H=(x,y)=>{const u=x/256*Math.PI*2,v=y/256*Math.PI*2;return Math.sin(u*5+Math.sin(v*3)*1.5)+Math.sin(v*7+Math.sin(u*4)*1.7)+.6*Math.sin(u*11+v*9)+.4*Math.sin(u*17-v*13)};
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4;im.data[i]=128+(H(x+1,y)-H(x-1,y))*110;im.data[i+1]=128+(H(x,y+1)-H(x,y-1))*110;im.data[i+2]=235;im.data[i+3]=255}
  g.putImageData(im,0,0)});
 t.encoding=THREE.LinearEncoding;t.repeat.set(.17,.23);
 return waterMat=atm(new THREE.MeshStandardMaterial({color:C('#2f5150'),roughness:.2,metalness:0,envMap:environment(),envMapIntensity:.75,normalMap:t,normalScale:new THREE.Vector2(.16,.16)}),'veh');
}
/* suprafețele de la sol sunt desenate în ordine, unele peste altele, ca să nu pâlpâie */
function layer(b,order,mat){
 if(!b.p.length)return;lift(b);for(const m of b.tiles(false,order<-13?900:order===-10.5||order===-12.5?300:order===-10.8||order===-10.7?220:600)){if(mat)m.material=mat;m.material.depthWrite=false;m.renderOrder=order;m.receiveShadow=true;scene.add(m);reg(m,order===-10.5?170:order===-12.5?240:order===-10.8||order===-10.7?150:order===-10?520:order===-12?700:2600)}
}
/* ---------- analiza drumurilor ---------- */
const CLASS={motorway:6,trunk:5,primary:5,secondary:4,tertiary:3,unclassified:2,residential:2,living_street:1,service:1,road:2,track:0,primary_link:4,secondary_link:3,tertiary_link:3};
const key=p=>p.x.toFixed(2)+','+p.z.toFixed(2);
let cgrid=new Map(),mapInfo='';
/* distanța până la cea mai apropiată clădire (pregătită pe celule) */
let ngridB=new Map();
function clearance(p){let d=12;for(const b of at(ngridB,p)){if(p.x<b.x0-d||p.x>b.x1+d||p.z<b.z0-d||p.z>b.z1+d)continue;if(inside(p,b.r))return 0;const e=edgeNear(p,b.r);if(e.d<d)d=e.d}return d}
/* bulevardele cu o bandă pe sens și parcare la 45° pe ambele părți */
function boulevard(w){
 const n=(w.t.name||'').toLowerCase();if(!GEO||!/eminescu|[sș]tefan cel mare/.test(n))return false;const m=w.g[w.g.length>>1],la=GEO.lat-m.z/110540,lo=GEO.lon+m.x/GEO.k;
 return/eminescu/.test(n)?la>47.2019&&la<47.2066&&lo>26.357&&lo<26.362:lo>26.3598&&lo<26.3668&&la>47.2035&&la<47.2072;
}
/* potriviri după fotografii: giratoriul cu ceas mai larg, aleea dintre blocurile G1 și G2 */
function realFix(data){if(!GEO)return;const c0=ll(47.20474,26.35885),c={x:c0.x-1.5,z:c0.z+6.1},seen=new Set(),mv=p=>{if(seen.has(p))return;seen.add(p);const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz);if(d>27||d<.5)return;const e=3.1*(d<9.6?1:1-smooth((d-9.6)/17));p.x+=dx/d*e;p.z+=dz/d*e};
 if(!data.ways.some(w=>w.t.junction==='roundabout'&&Math.hypot(w.g[0].x-c.x,w.g[0].z-c.z)<12))return;
 for(const w of data.ways)if(w.t.highway)w.g.forEach(mv);data.cross.forEach(mv);data.signs.forEach(q=>mv(q.p||q));
 const nr=(x,z,f)=>{let b=null,d=7;for(const w of data.ways)if(DRIVE[w.t.highway]&&f(w))for(const p of w.g){const e=Math.hypot(p.x-x,p.z-z);if(e<d){d=e;b=p}}return b},a=nr(-49,-66,w=>/eminescu/i.test(w.t.name||'')),b=nr(-7,-61,w=>!/eminescu/i.test(w.t.name||''));
 if(a&&b){ALEE={a,b};data.ways.push({g:[{x:b.x,z:b.z},{x:(a.x+b.x)/2,z:(a.z+b.z)/2},{x:a.x,z:a.z}],t:{highway:'service',oneway:'yes',surface:'paving_stones',alee:'1'}})}}
let ALEE=null;
function analyse(data){ALEE=null;realFix(data);
 for(const w of data.ways)if(/cetat(ea|ii) neam/i.test(w.t.name||'')&&w.t.highway&&!w.t.building){w.t.highway='service';w.t.name='Strada Arcașului';w.fort=true}
 if(FORT){let b=null,d=520;for(const w of data.ways)if(DRIVE[w.t.highway]&&w.t.area!=='yes')w.g.forEach(p=>{const e=Math.hypot(p.x-FORT.gate.x,p.z-FORT.gate.z)+Math.abs(H(p.x,p.z)-FORT.gate.y)*2;if(e<d&&Math.hypot(p.x-FORT.x,p.z-FORT.z)>70){d=e;b=p}});
  const e=FORT.gate,q=FORT.g[23],l=Math.hypot(e.x-q.x,e.z-q.z);if(b){{const v=cP(18.1,123.1);let m=6;for(const w of data.ways)if(DRIVE[w.t.highway])for(const p of w.g){const d=Math.hypot(p.x-v.x,p.z-v.z);if(d<m){m=d;b=p}}}data.ways.push({g:[{x:e.x,z:e.z},cP(18.6,111.5),{x:b.x,z:b.z}],t:{highway:'service',name:'Strada Arcașului',surface:'asphalt'},fort:true})}}
 if(MON)for(const w of data.ways)if(w.id==='50058704'){w.mon=true;w.t.name='Drumul Monumentului'}
 const S=data.ways.filter(w=>DRIVE[w.t.highway]&&w.t.area!=='yes'),deg=new Map();
 // drumurile tăiate de marginea hărții continuă până în zare
 const ends=new Map();for(const w of S)w.g.forEach((p,i)=>ends.set(key(p),(ends.get(key(p))||0)+(i&&i<w.g.length-1?2:1)));
 const ext=[];for(const w of S)for(const e of[0,1]){const g=w.g,n=g.length,p=e?g[n-1]:g[0],q=e?g[n-2]:g[1];if(ends.get(key(p))!==1)continue;const l=Math.hypot(p.x-q.x,p.z-q.z)||1,dx=(p.x-q.x)/l,dz=(p.z-q.z)/l,M=22;
  const out=p.x<BND.x0+M?-dx:p.x>BND.x1-M?dx:0,out2=p.z<BND.z0+M?-dz:p.z>BND.z1-M?dz:0;if(Math.max(out,out2)<.3||(CLASS[w.t.highway]||0)<1)continue;
  const X=[p];for(let k=1;k<=26;k++){const a=Math.sin(k*.35+p.x)*.10,r={x:p.x+(dx-dz*a)*k*42,z:p.z+(dz+dx*a)*k*42};X.push(r)}ext.push({g:e?X:X.reverse(),t:{...w.t},long:true})}
 for(const w of ext){S.push(w);data.ways.push(w)}
 for(const w of S)w.g.forEach((p,i)=>deg.set(key(p),(deg.get(key(p))||0)+(i&&i<w.g.length-1?2:1)));
 const st={km:0,noSurf:0,surf:{},round:0,bridge:0,oneway:0,narrow:0,moved:0};
 for(const w of S){
  const t=w.t,c=CLASS[t.highway]||1,one=t.oneway==='yes'||t.oneway==='1'||t.junction==='roundabout',lanes=parseInt(t.lanes)||0,tw=parseFloat(t.width),round=t.junction==='roundabout'||t.junction==='circular';
  let L=0;for(let i=1;i<w.g.length;i++)L+=Math.hypot(w.g[i].x-w.g[i-1].x,w.g[i].z-w.g[i-1].z);
  let W=lanes?lanes*(c>=3?3.6:3.35)+(c>=4?.8:.3):({5:one?7.6:9.4,4:one?7:8.8,3:one?5.6:8.2,2:one?5:7,1:one?4.2:4.8,0:3}[c]||6.6),min=round?6:one?3.6:c>=2?5.8:c?3.6:2.6,park=0,emi=false,nl=lanes||(one?(c>=5?2:1):2);
  if(t.highway==='living_street')W=5.8;if(round)W=Math.max(W,7.6);if(tw>=(one?3:5)&&tw<24)W=Math.max(tw,min);if(w.fort)W=6.5;if(t.alee)W=4;
  if(boulevard(w)&&!one&&L>34){park=5.3;emi=/eminescu/i.test(t.name||'');W=(emi?9.4:7.8)+2*park;nl=2;if(w.id==='362191740'&&!(HM.st[w.id]||{}).pk){park=0;W=9.4}}
  const under=t.tunnel==='building_passage'||t.covered==='yes',cl=[];
  if(!under&&!round){for(let i=1;i<w.g.length;i++){const a=w.g[i-1],b=w.g[i],l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.round(l/5));for(let k=0;k<n;k++)cl.push(clearance({x:a.x+(b.x-a.x)*(k+.5)/n,z:a.z+(b.z-a.z)*(k+.5)/n}))}cl.sort((a,b)=>a-b)}
  const q=cl.length?cl[Math.floor(cl.length*.12)]:12;if(park&&!emi&&q*2-1<W){park=q*2-1>14?(q*2-1-7.4)/2:0;W=park?7.4+2*park:9}
  if(q*2-1.4<W&&!park){W=Math.max(min,Math.min(W,q*2-1.4));st.narrow++}
  let ww=emi?park?4.4:6.4:c>=2&&t.sidewalk!=='no'&&t.sidewalk!=='none'?clamp((cl.length?cl[Math.floor(cl.length*.25)]:12)-W/2-.2,0,park?3.6:c>=4?2.8:2.2):0;
  {const e=w.id&&HM.st[w.id];if(e){if(e.pk==='fara'){park=0;W=e.w||(one?5.6:7.8)}else if(e.pk==='ambele'){park=5.3;W=e.w?Math.max(e.w,16):7.8+2*park}else if(e.w){W=e.w;if(park&&W<14)park=0}if(e.pk)emi=emi&&!!park;if(e.ww!==undefined)ww=e.ww;if(e.su)t.surface=e.su}}
  w.r={emi,bay:emi&&!park||w.id==='164293865'?1:0,bx:w.id==='164293865'?[198,260]:null,W,c,one,park,lanes:nl,ww:ww>.7?ww:0,surf:t.surface||(t.highway==='track'?'ground':''),walk:ww>.7&&!w.long,round,under,L};
  if(t.bridge&&c>=3){w.r.walk=true;w.r.ww=1.8}w.r.limit=parseInt(t.maxspeed)||(t.highway==='living_street'?20:w.fort?20:50);w.r.dw=W-2*park;w.r.off=one?0:Math.max(1.05,park?w.r.dw/4:W/4);
  st.km+=L/1000;if(!t.surface)st.noSurf+=L/1000;else st.surf[t.surface]=(st.surf[t.surface]||0)+L/1000;if(round)st.round++;if(t.bridge)st.bridge++;if(one&&!round)st.oneway+=L/1000;
  const g=[w.g[0]];
  for(let i=1;i<w.g.length-1;i++){const a=w.g[i-1],b=w.g[i],e=w.g[i+1],la=Math.hypot(b.x-a.x,b.z-a.z),lb=Math.hypot(e.x-b.x,e.z-b.z);
   const ang=la&&lb?Math.acos(clamp(((b.x-a.x)*(e.x-b.x)+(b.z-a.z)*(e.z-b.z))/la/lb,-1,1)):0;
   if(deg.get(key(b))>2||ang<.08||ang>1.9){g.push(b);continue}
   const q=Math.min(la,lb)*.48,cut=Math.min(q,ang<.5?14:9),A={x:b.x+(a.x-b.x)/la*cut,z:b.z+(a.z-b.z)/la*cut},E={x:b.x+(e.x-b.x)/lb*cut,z:b.z+(e.z-b.z)/lb*cut},n=ang<.3?3:6;
   for(let j=0;j<=n;j++){const u=j/n,v=1-u;g.push({x:v*v*A.x+2*v*u*b.x+u*u*E.x,z:v*v*A.z+2*v*u*b.z+u*u*E.z})}}
  g.push(w.g[w.g.length-1]);
  // pe deal drumul se împarte în bucăți scurte, ca să urmeze panta
  w.g=[];g.forEach((p,i)=>{if(i){const a=g[i-1],l=Math.hypot(p.x-a.x,p.z-a.z),n=H(p.x,p.z)+H(a.x,a.z)+H((a.x+p.x)/2,(a.z+p.z)/2)>.02?Math.ceil(l/5):1;for(let k=1;k<n;k++)w.g.push({x:a.x+(p.x-a.x)*k/n,z:a.z+(p.z-a.z)*k/n})}w.g.push(p)});
 }
 // clădirile desenate în hartă prea aproape de stradă se trag înapoi, până ies de pe carosabil
 for(let pass=0;pass<2;pass++)for(const w of S){if(w.r.under||w.r.c<1||w.t.tunnel)continue;const need=w.r.W/2+(w.r.emi?4.7:w.r.walk?.9:.35);
  for(let i=1;i<w.g.length;i++){const a=w.g[i-1],b=w.g[i],l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.round(l/2.5));for(let k=0;k<=n;k++){const p={x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n};
   for(const q of at(ngridB,p)){if(q.keep||p.x<q.x0-need||p.x>q.x1+need||p.z<q.z0-need||p.z>q.z1+need)continue;const inn=inside(p,q.r),e=edgeNear(p,q.r);if(!inn&&e.d>=need)continue;
    const ml=l||1,nx=-(b.z-a.z)/ml,nz=(b.x-a.x)/ml,cx=(q.x0+q.x1)/2-p.x,cz=(q.z0+q.z1)/2-p.z,sg=Math.sign(cx*nx+cz*nz)||1;let mv=need-(inn?-e.d:e.d);if(mv<=0)continue;if((q.mv||0)+mv>9){q.keep=true;if(inn)q.on=true;continue}
    mv=Math.min(mv,4);q.mv=(q.mv||0)+mv;st.moved++;for(const v of q.r){v.x+=nx*sg*mv;v.z+=nz*sg*mv}q.x0+=nx*sg*mv;q.x1+=nx*sg*mv;q.z0+=nz*sg*mv;q.z1+=nz*sg*mv}}}}
 const J=new Map();
 S.forEach((w,id)=>w.g.forEach((p,i)=>{if((deg.get(key(p))||0)<3)return;const k=key(p);let n=J.get(k);if(!n)J.set(k,n={p,arms:[]});
  for(const q of[w.g[i-1],w.g[i+1]])if(q){const l=Math.hypot(q.x-p.x,q.z-p.z);if(l>.2)n.arms.push({x:(q.x-p.x)/l,z:(q.z-p.z)/l,l,w,id,out:q===w.g[i+1]})}}));
 let houses=0,floors=0,named=0;for(const w of data.ways)if(w.t.building){houses++;if(w.t['building:levels']||w.t.height)floors++;if(w.t.name)named++}
 const f=v=>v.toFixed(1).replace('.',','),pc=(a,b)=>b?Math.round(a/b*100)+'%':'–';
 mapInfo=`Analiza hărții\n${S.length} bucăți de stradă, ${f(st.km)} km, ${J.size} intersecții, ${st.round} sensuri giratorii, ${st.bridge} poduri\nSens unic: ${f(st.oneway)} km\nTip de îmbrăcăminte trecut în hartă: ${pc(st.km-st.noSurf,st.km)}${Object.keys(st.surf).length?' ('+Object.entries(st.surf).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>k+' '+f(v)+' km').join(', ')+')':''}\nClădiri: ${houses}, cu număr de etaje trecut: ${pc(floors,houses)}, cu nume: ${named}`;
 return{S,J};
}
/* colțurile intersecțiilor, rotunjite ca în realitate */
function corners(J,asph,kerb,face){
 for(const n of J.values()){
  const A=n.arms.map(a=>({...a,t:Math.atan2(a.x,a.z)})).sort((a,b)=>a.t-b.t);
  for(let i=0;i<A.length;i++){const a=A[i],b=A[(i+1)%A.length];let d=b.t-a.t;if(d<=0)d+=Math.PI*2;if(A.length<2||d<.5||d>2.5)continue;
   const wa=a.w.r.W/2,wb=b.w.r.W/2,s=Math.sin(d),P={x:n.p.x+a.x*wb/s+b.x*wa/s,z:n.p.z+a.z*wb/s+b.z*wa/s};
   let r=Math.min(a.w.r.c,b.w.r.c)>=2?5.5:2.8;r=Math.min(r,Math.max(0,a.l*.9+6-wb/s),Math.max(0,b.l*.9+6-wa/s));if(r<.6||s<.2)continue;
   const c=[];for(let j=0;j<=7;j++){const u=j/7,v=1-u;c.push({x:P.x+a.x*r*v*v+b.x*r*u*u,z:P.z+a.z*r*v*v+b.z*r*u*u})}
   const poly=[P,...c],col=C(['#9d9078','#8a8a89','#848484','#7c7c7e','#77777a','#727275','#68686b'][Math.max(1,a.w.r.c,b.w.r.c)]||'#848484');for(let j=0;j<7;j++)UP(asph,[P.x,0,P.z],[c[j].x,0,c[j].z],[c[j+1].x,0,c[j+1].z],col);
   const xs=poly.map(p=>p.x),zs=poly.map(p=>p.z);put(cgrid,Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),poly);
   if(a.w.r.walk||b.w.r.walk){for(let j=0;j<7;j++)if(!onRoad({x:(c[j].x+c[j+1].x)/2,z:(c[j].z+c[j+1].z)/2},.02)){ribbon(kerb,[c[j],c[j+1]],.22,0,C('#cfccc4'));face.push([c[j],c[j+1],P])}}
  }}
}
const paved=(p,id)=>crossing(p,id)||at(cgrid,p).some(q=>inside(p,q));
const inLot=p=>hard.some(h=>p.x>h.x0&&p.x<h.x1&&p.z>h.z0&&p.z<h.z1&&inside(p,h));
/* ---------- Eminescu, între ceas și Ozana: spre MOL și Lidl nu se parchează, în partea cealaltă locurile sunt în lungul străzii ---------- */
const LUNG=2.3,pasT=(r,s)=>r.vb?r.vb[s].m:Math.min(1.15,r.ww/2)+(r.bay===s&&!r.bx?LUNG:0),inLung=p=>hard.some(h=>h.lung&&p.x>h.x0&&p.x<h.x1&&p.z>h.z0&&p.z<h.z1&&inside(p,h));
function lungB(w,id,L,data,face){const{W,bay:s}=w.r,g=s>0?w.g:w.g.slice().reverse(),M=mkPath(offsetPts(g,W/2+LUNG/2)),I=mkPath(offsetPts(g,W/2-.1)),O=mkPath(offsetPts(g,W/2+LUNG)),white=C('#dcdcd6'),St=5.9,K=C('#5f6167');
 const ok=u=>{if(u<13||u>M.len-13)return false;for(const d of[-5,-2.5,0,2.5,5]){const p=pos(M,clamp(u+d,0,M.len));if(paved(p,id)||at(rgrid,p).some(q=>q.id!==id&&(c=>Math.hypot(p.x-c.x,p.z-c.z)<q.w/2+.6)(closest(p,q.a,q.b))))return false}const p=pos(M,u);if(w.r.bx&&(p.x<w.r.bx[0]||p.x>w.r.bx[1]))return false;return!data.cross.some(k=>Math.hypot(k.x-p.x,k.z-p.z)<12)&&!inBuilding(p)};
 const cut=(P,a,b)=>cutPath(P,a*P.len/M.len,b*P.len/M.len).pts;let st=-1;
 for(let u=0;;u+=1){const e=u>=M.len,k=!e&&ok(u);if(k&&st<0)st=u;if(k||st<0){if(e)break;continue}const n=Math.floor((u-1-st)/St);if(n>0){const a=st,b=st+n*St,A=cut(I,a,b),B=cut(O,a,b),poly=[...A,...B.slice().reverse()].map(p=>({x:p.x,z:p.z})),xs=poly.map(p=>p.x),zs=poly.map(p=>p.z);
   Object.assign(poly,{x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),keep:1,lung:1,wy:w.id});hard.push(poly);ribbon(L.kerb,B,.36,0,C('#8d8a83'));ribbon(L.asph,cut(M,a,b),LUNG,0,K);
   const E=[A[0],...B,A[A.length-1]];for(let i=0;i<E.length-1;i++){const p=E[i],q=E[i+1],m=pos(M,(a+b)/2),l=Math.hypot(q.x-p.x,q.z-p.z)||1,c=Math.max(1,Math.round(l/1.5));for(let j=0;j<c;j++){const x=t=>({x:p.x+(q.x-p.x)*t/c,z:p.z+(q.z-p.z)*t/c}),v=closest(p,A[0],A[A.length-1]),y=x(j),z=x(j+1),r=pos(M,clamp(a+(i?(b-a)*(i-.5+(j+.5)/c)/Math.max(1,E.length-2):0),a+1,b-1));face.push([y,z,{x:r.x,z:r.z}])}}
   for(let i=0;i<=n;i++){const v=pos(M,a+i*St),h=LUNG/2-.05;ribbon(L.marks,[{x:v.x-v.dz*h,z:v.z+v.dx*h},{x:v.x+v.dz*h,z:v.z-v.dx*h}],.11,0,white)}
   ribbon(L.marks,cut(mkPath(offsetPts(g,W/2+.02)),a,b),.11,0,white);
   for(let i=0;i<n;i++){const v=pos(M,a+(i+.5)*St);bayPune(v.x,v.z,Math.atan2(v.dx,v.dz),5.8,2.2);BAYS[BAYS.length-1].lung=1;if(rnd(v.x,v.z)>.24&&parked.length<1500)parked.push(Object.assign(newVeh(v.x,v.z,Math.atan2(v.dx,v.dz)+(rnd(v.x,.5)-.5)*.03,undefined),{on:0}))}}
  st=-1;if(e)break}}
/* fâșia de iarbă dintre parcare și trotuar: cât e de lată pe fiecare parte (g) și până unde ajunge trotuarul (t), adică până la magazine */
const vbAt=(s,p,q)=>{if(!s.vb)return null;const l=(p.x-q.x)*-(s.b.z-s.a.z)+(p.z-q.z)*(s.b.x-s.a.x);return s.vb[l>0?1:-1]};
function vbCalc(data,S){VBV.length=0;for(const w of S){w.r.vb=null;if(!w.r.emi||!w.r.park||w.r.ww<3.6||!GEO)continue;const bl=data.ways.filter(b=>b.t.building&&b.g.length>3&&b.g.some(p=>w.g.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<60))),vb={};
 for(const sd of[1,-1]){const L=[],P=mkPath(offsetPts(w.g,sd*w.r.W/2));for(let u=6;u<P.len-6;u+=1.5){const p=pos(P,u);for(let k=1.5;k<13;k+=.25){const q={x:p.x-p.dz*sd*k,z:p.z+p.dx*sd*k};if(bl.some(b=>inside(q,b.g))){L.push(k);break}}}
  L.sort((a,b)=>a-b);const d=L.length?L[L.length>>1]:4.6,dm=L.length?L[0]:4.6,g=clamp(Math.min(Math.max(d*.48,d-5),dm-2),2,5.6);vb[sd]={g,t:Math.max(g+2.2,Math.min(d+.5,12)),m:g+Math.min(1.25,Math.max(.7,(dm-g)/2))}}
 w.r.vb=vb;vb.bl=bl}}
/* iarba, trotuarul și ce e plantat pe fâșie */
const VBV=[],zM7=p=>p.z<-242&&p.z>-268;
function vbDraw(w,id,L,data){const g=w.g,W=w.r.W;
 for(const sd of[1,-1]){const v=w.r.vb[sd],P=mkPath(offsetPts(sd>0?g:g.slice().reverse(),W/2)),Z=(p,k,y)=>[p.x-p.dz*k,y,p.z+p.dx*k],taie=p=>data.cross.some(k=>{const dx=k.x-p.x,dz=k.z-p.z;return Math.abs(dx*p.dx+dz*p.dz)<2.6&&Math.hypot(dx,dz)<W/2+3}),liber=(p,k)=>{const q={x:p.x-p.dz*k,z:p.z+p.dx*k};return!onRoad(q,.25)&&!paved(q,id)};
  const uv=(p,k)=>[(p.x-p.dz*k)/2.6,(p.z+p.dx*k)/2.6],fas=(b,u0,u1,k0,k1,y,c)=>{const p=pos(P,u0),q=pos(P,u1);UP(b,Z(p,k0,y),Z(q,k0,y),Z(q,k1,y),c);UP(b,Z(p,k0,y),Z(q,k1,y),Z(p,k1,y),c)};
  const N=Math.floor(P.len/1.5),st=P.len/N,goluri=[];for(let u=16;u<P.len-12;u+=27)goluri.push(u); // la fiecare 27 m, un mic loc pavat, cu bancă
  const verde=[];for(let i=0;i<N;i++){const u=(i+.5)*st,p=pos(P,u),ok=[.3,v.g*.5,v.g].every(k=>liber(p,k)),gr=ok&&u>5&&u<P.len-5&&!taie(p)&&!(sd<0&&p.z<-266.9&&p.z>-274.1)&&!goluri.some(q=>Math.abs(q-u)<1.6);verde.push(gr);if(!ok)continue;if(gr&&sd<0)VBV.push([p.x-p.dz*v.g,p.z+p.dx*v.g,p.x,p.z]);
   let t=v.t;for(let k=v.t;k<v.t+5;k+=.25){const q=Z(p,k,0);if(w.r.vb.bl.some(b=>inside({x:q[0],z:q[2]},b.g))){t=k+.3;break}}if(t>w.r.ww&&liber(p,t))fas(L.walk,i*st,(i+1)*st,w.r.ww-.05,t,.13,C('#b39184'));if(gr)fas(L.lawn,i*st,(i+1)*st,.16,v.g,.13,C('#dfe2cf'));if(gr)fas(L.kerb,i*st,(i+1)*st,v.g,v.g+.12,.13,C('#a9a69e'))}
  const e=u=>{const i=Math.floor(u/st);return verde[i-1]&&verde[i]&&verde[i+1]},pune=(u,k)=>{const p=pos(P,u);return{x:p.x-p.dz*k,z:p.z+p.dx*k,dx:p.dx,dz:p.dz}},lampa=p=>L.lamps.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<1.7);
  goluri.forEach(u=>{const p=pune(u,v.g-.75);if(sd<0&&zM7(p)){}else if(!onRoad(p,.6)&&!paved(p,id))L.seats.push({x:p.x,z:p.z,a:Math.atan2(p.dx,p.dz)-Math.PI/2})});
  // între locurile pavate: mesteceni, pomi tunși, tufe rotunde
  let n=0;for(let u=7;u<P.len-6;u+=4.5,n++){if(!e(u))continue;const p=pune(u,v.g*.52),f=(n*5+(sd>0?0:2))%6;if(lampa(p)||sd<0&&zM7(p))continue;const o={x:p.x,z:p.z};if(f===0)L.trees.push({...o,kd:1,small:1,sz:.95+rnd(p.x,p.z)*.3});else if(f===2||f===4)L.trees.push({...o,small:1});else if(f===5)L.trees.push({...o,kd:2,sz:.42});else L.shrubs.push(o)}}}
function drawRoads(data,L){
 const{S,J}=analyse(data),white=C('#e4e4de');cgrid=new Map();
 S.sort((a,b)=>a.r.c-b.r.c||a.r.W-b.r.W);vbCalc(data,S);
 S.forEach((w,id)=>{for(let i=0;i<w.g.length-1;i++){const a=w.g[i],b=w.g[i+1],s={a,b,wy:w.id,w:w.r.W,ww:w.r.ww,off:w.r.off,name:w.t.name||'',id,surf:w.r.surf,walk:w.r.walk,oneway:w.r.one,cls:w.t.highway,limit:w.r.limit,round:w.r.round,park:w.r.park,vb:w.r.vb};roads.push(s);
  const m=w.r.W/2+7;put(rgrid,Math.min(a.x,b.x)-m,Math.min(a.z,b.z)-m,Math.max(a.x,b.x)+m,Math.max(a.z,b.z)+m,s)}});
 for(const n of J.values())for(const a of n.arms)a.id=S.indexOf(a.w);
 const face=[];S.forEach((w,id)=>{if(w.r.bay)lungB(w,id,L,data,face)});
 S.forEach(w=>{if(w.r.walk)ribbon(L.walk,w.g,w.r.W+2*w.r.ww,.13,C(w.r.vb?'#b39184':w.r.park?'#bba690':w.r.c>=4?'#aaa196':'#a5a19a'))});
 corners(J,L.asph,L.kerb,face);
 S.forEach((w,id)=>{
  const{W,c,one,lanes,surf,walk,round,park,dw}=w.r,g=w.g,t=w.t,loose=/gravel|unpaved|dirt|ground|earth|compacted|grass/.test(surf),stone=/paving|sett|cobble/.test(surf);
  if(!loose&&c>=1){if(hard.length&&c===1){const P=mkPath(g);let run=null;for(let u=0;;u+=2){const e=u>=P.len,q=e?null:pos(P,u),ok=!e&&!inLot(q);if(ok&&run===null)run=u;if(!ok&&run!==null){const z=Math.min(u,P.len);if(z-run>1)ribbon(L.kerb,cutPath(P,run,z).pts,W+.3,0,C('#8d8a83'));run=null}if(e)break}}else ribbon(L.kerb,g,W+.3,0,C('#8d8a83'))}
  ribbon(loose?L.dirt:stone?L.stone:L.asph,t.alee?cutPath(mkPath(g),0,mkPath(g).len-5.0).pts:g,W,0,loose?C('#b7a684'):stone?C('#8f8b84'):C(surf==='concrete'?'#8d8d8a':['#9d9078','#8a8a89','#848484','#7c7c7e','#77777a','#727275','#68686b'][c]));
  if(walk&&c)for(const side of round?[1]:[-1,1]){const P=mkPath(offsetPts(g,side*(W/2+.16)));for(let u=0;u<P.len-.2;u+=1.5){const e=Math.min(P.len,u+1.5),m=pos(P,(u+e)/2);if(paved(m,id)||w.r.bay===side&&inLung({x:m.x-m.dz*side*.6,z:m.z+m.dx*side*.6}))continue;const q=cutPath(P,u,e).pts;for(let i=0;i<q.length-1;i++)face.push([q[i],q[i+1],{x:m.x+m.dz*side*2,z:m.z-m.dx*side*2}])}}
  if(loose||stone||c<1||w.fort)return;
  if(!w.long){decals(L.decal,g,W,dw,c,id);wear(L,g,w.r,park,id)}
  const line=(o,from,every,len,wd)=>{const P=mkPath(offsetPts(g,o));for(let u=from;u+len<=P.len+.01;u+=every){const a=pos(P,u),m=pos(P,u+len/2),b=pos(P,u+len-.01);if(paved(a,id)||paved(m,id)||paved(b,id)||data.cross.some(k=>Math.abs(k.x-m.x)<9&&Math.abs(k.z-m.z)<9&&Math.hypot(k.x-m.x,k.z-m.z)<2.4+len/2+Math.abs(o)*.6))continue;ribbon(L.marks,cutPath(P,u,u+len).pts,wd,0,white)}};
  if(round)return;
  if(!one&&(c>=3||parseInt(t.lanes)>=2)&&W>=5.6){if(lanes>=4||park)for(const o of[-.13,.13])line(o,0,3,3,.12);else line(0,2,9,4,.13)}
  if(park){ // locuri la 45 de grade, cu mașinile intrate cu fața
   for(const sd of[1,-1]){const P=mkPath(offsetPts(sd>0?g:g.slice().reverse(),dw/2)),step=4.15;let last=-9;const faraN=w.r.emi&&!!GEO; // spre spital, partea dreaptă are două benzi, fără parcare
    for(let u=9;u<P.len-9;u+=step){const a=pos(P,u);if(faraN&&(a.z<TSEM.z||sd>0&&a.z<-291)&&Math.abs(a.x-TSEM.x)<70){if(Math.round((u-9)/step)%2===0)ribbon(L.marks,[a,pos(P,Math.min(P.len,u+3.4))],.13,0,white);continue}const rx=-a.dz,rz=a.dx,k=park/Math.SQRT2*Math.SQRT2,b={x:a.x+(rx+a.dx)*park*.97,z:a.z+(rz+a.dz)*park*.97},m={x:a.x+(rx+a.dx)*park*.5+a.dx*step/2,z:a.z+(rz+a.dz)*park*.5+a.dz*step/2};
     const near=data.cross.some(k=>Math.hypot(k.x-m.x,k.z-m.z)<dw/2+park*.6+2.2&&Math.abs((k.x-m.x)*a.dx+(k.z-m.z)*a.dz)<5.5)||paved(a,id)||paved(b,id)||paved(m,id)||paved({x:m.x+a.dx*4,z:m.z+a.dz*4},id)||paved({x:m.x-a.dx*4,z:m.z-a.dz*4},id);if(near)continue;
     ribbon(L.marks,[a,b],.11,0,white);bayPune(m.x,m.z,Math.atan2(a.dx+rx,a.dz+rz),5,2.5);if(rnd(m.x,m.z)>.2&&parked.length<900)parked.push(Object.assign(newVeh(m.x,m.z,Math.atan2(a.dx+rx,a.dz+rz),undefined),{on:0}))}
    // copaci și garduri vii pe marginea trotuarului
    if(w.r.ww>1.6&&!w.r.vb){const T=mkPath(offsetPts(sd>0?g:g.slice().reverse(),W/2+w.r.ww-.5));for(let u=6;u<T.len-5;u+=9){const p=pos(T,u);if(!onRoad(p,.4)&&!paved(p,id))L.trees.push({x:p.x,z:p.z,small:1});const h={x:p.x+p.dx*4.5,z:p.z+p.dz*4.5};if(w.r.emi&&Math.round((u-6)/9)%2===0){if(!onRoad(h,.4)&&!paved(h,id)&&!inBuilding(h))L.seats.push({x:h.x,z:h.z,a:Math.atan2(p.dx,p.dz)-Math.PI/2});continue}if(!onRoad(h,.4)&&!paved(h,id))L.shrubs.push(h)}}}
  }else{
   if(w.r.emi)for(const sd of[1,-1]){const T=mkPath(offsetPts(sd>0?g:g.slice().reverse(),W/2+w.r.ww-.5));for(let u=6;u<T.len-5;u+=9){const p=pos(T,u);if(!onRoad(p,.4)&&!paved(p,id))L.trees.push({x:p.x,z:p.z,small:1});const h={x:p.x+p.dx*4.5,z:p.z+p.dz*4.5};if(Math.round((u-6)/9)%3===0&&!onRoad(h,.4)&&!paved(h,id)&&!inBuilding(h))L.seats.push({x:h.x,z:h.z,a:Math.atan2(p.dx,p.dz)-Math.PI/2})}}
   const per=one?lanes:Math.floor(lanes/2),lw=one?W/lanes:W/2/per;
   if(per>1)for(let i=1;i<per;i++){if(one)line(-W/2+i*lw,2,9,3,.12);else for(const s of[-1,1])line(s*i*lw,2,9,3,.12)}
   if(c>=4&&!walk)for(const s of[-1,1])line(s*(W/2-.3),0,3,3,.12)}
  if(c>=2&&!w.long){let si=0;along(g,12,park?26:c>=3?30:38,(p,dx,dz)=>{if(w.r.bay&&inLung({x:p.x-dz*(W/2+.6),z:p.z+dx*(W/2+.6)}))p={x:p.x-dz*LUNG,z:p.z+dx*LUNG};const q={con:!!GEO&&!park&&!(/eminescu|tefan cel mare/i.test(t.name||'')&&p.x<(ll(47.2057,26.3657).x)),wy:id,si:si++,band:c>=3,x:p.x-dz*(W/2+.6),z:p.z+dx*(W/2+.6),a:Math.atan2(dz,-dx),r:.13};L.lamps.push(q);if(c>=4&&GEO&&!w.r.under)q.flag=Math.atan2(dz,-dx)})}
  if(w.r.vb)vbDraw(w,id,L,data);
 });
 L.rings=findRings(S);
 for(const n of J.values()){const top=Math.max(...n.arms.map(a=>a.w.r.c)),tw=Math.max(...n.arms.filter(a=>a.w.r.c===top).map(a=>a.w.r.W));
  if(top<3&&!n.arms.some(a=>a.w.r.round))continue;
  for(const a of n.arms){const r=a.w.r;if(r.c>=top||r.c<2||r.round||a.l<4||(r.one&&a.out))continue;const D=tw/2+2.6,nx=-a.z,nz=a.x,h=r.one?-r.W/2+.4:.3;
   for(let o=h;o<r.W/2-.3;o+=.9){const x=n.p.x+a.x*D+nx*o,z=n.p.z+a.z*D+nz*o;ribbon(L.marks,[{x,z},{x:x+nx*.5,z:z+nz*.5}],.32,0,white)}}}
 for(const[a,b,toward]of face){let p=a,q=b;const dx=b.x-a.x,dz=b.z-a.z;if((toward.x-a.x)*-dz+(toward.z-a.z)*dx<0){p=b;q=a}const hp=G(p.x,p.z),hq=G(q.x,q.z);
  L.face.quad([p.x,hp,p.z],[q.x,hq,q.z],[q.x,hq+.13,q.z],[p.x,hp+.13,p.z],C('#a9a69e'),0,0,1,1)}
}
/* indicatoare și locuri de parcare */
/* indicatoarele sunt obiecte separate, ca să poată fi doborâte */
function signI(PG,map){const all=PG.flat();if(!all.length)return;const pm=instances(new THREE.CylinderGeometry(.03,.03,2.7,6).translate(0,1.35,0),'#9a9da1',all,()=>{});let n=0;
 PG.forEach((l,k)=>{if(!l.length)return;const o=new THREE.Object3D(),mk=(i,c,back)=>{const g=new THREE.PlaneGeometry(.72,.72),u=g.attributes.uv;for(let q=0;q<4;q++)u.setX(q,(i+u.getX(q))/4);if(back)g.rotateY(Math.PI);g.translate(0,2.35,back?.052:.06);const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({map,color:C(c),alphaTest:.5}),l.length);m.material.userData.k='sign';m.frustumCulled=false;scene.add(m);return m},A=mk(k,'#ffffff',0),b=mk(3,'#9a9da1',1);
  l.forEach((p,i)=>{o.position.set(p.x,G(p.x,p.z),p.z);o.rotation.set(0,p.a,0);o.updateMatrix();A.setMatrixAt(i,o.matrix);b.setMatrixAt(i,o.matrix);const q={x:p.x,z:p.z,r:.07,sgn:1,a:p.a};q.lamp=i;q.lms=[A,b,{setMatrixAt:(j,M)=>pm.setMatrixAt(p.pi,M),instanceMatrix:pm.instanceMatrix}];p.pi=n++;addPole(q)})})}
/* cele de pe insula sensului giratoriu, pe suport galben */
function isleSigns(){if(!ISG.length)return;const Y=(r,q,y,h)=>{const g=new THREE.CylinderGeometry(q,r,h,10);g.translate(0,y,0);return g},pg=mergeGeo([[Y(.15,.13,.45,.9),'#e0c21c'],[Y(.05,.05,1.2,.6),'#8b8f93'],[new THREE.BoxGeometry(.5,.5,.012).translate(0,1.85,.045),'#6f7377']]),fg=new THREE.PlaneGeometry(.84,.84);fg.translate(0,1.85,.062);const m=new THREE.InstancedMesh(pg,atm(new THREE.MeshLambertMaterial({vertexColors:true}),'veh'),ISG.length),f=new THREE.InstancedMesh(fg,atm(new THREE.MeshLambertMaterial({map:ISG[0].t,alphaTest:.5}),'veh'),ISG.length),o=new THREE.Object3D();m.castShadow=true;
 ISG.forEach((p,i)=>{o.position.set(p.x,G(p.x,p.z),p.z);o.rotation.set(0,p.a,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);f.setMatrixAt(i,o.matrix);addPole({x:p.x,z:p.z,r:.14,sgn:1,a:p.a,lamp:i,lms:[m,f]})});for(const q of[m,f]){q.frustumCulled=false;scene.add(q)}}
function roadSigns(list,L){
 const poles=[],PG=[[],[],[]];
 for(const o of list||[]){const n=roadAt(o);if(!n||n.d>1)continue;const s=n.s,l=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)||1;let dx=(s.b.x-s.a.x)/l,dz=(s.b.z-s.a.z)/l;
  const dirs=o.k==='crossing'?(s.oneway?[1]:[1,-1]):[o.dir==='backward'?-1:o.dir==='forward'?1:Math.hypot(s.a.x-o.x,s.a.z-o.z)<Math.hypot(s.b.x-o.x,s.b.z-o.z)?-1:1];
  if(o.u&&dx*o.u.x+dz*o.u.z<0){dx=-dx;dz=-dz}if(o.u){dirs.length=0;dirs.push(1)}
  for(const f of dirs){const ux=dx*f,uz=dz*f,off=s.w/2+.5,lg=GEO&&o.k==='crossing'&&Math.hypot(n.q.x-TSEM.x,n.q.z-TSEM.z)<14?6.2:2.4,x=n.q.x-uz*off-ux*lg,z=n.q.z+ux*off-uz*lg;if(onRoad({x,z},.1)||inBuilding({x,z}))continue; // dreapta sensului de mers
   const w=peTrotuar({x,z});if(w)PG[{stop:0,give_way:1,crossing:2}[o.k]].push({...w,a:Math.atan2(-ux,-uz)})}}
 signI(PG,L.map);
}
/* un stâlp care ar cădea pe carosabilul rotunjit al intersecției se mută pe trotuarul de lângă */
const peColt=p=>at(cgrid,p).some(q=>inside(p,q));
function peTrotuar(p){if(!peColt(p))return p;for(let r=.35;r<4.2;r+=.35)for(let i=0;i<14;i++){const t=i*.4488,q={x:p.x+Math.sin(t)*r,z:p.z+Math.cos(t)*r};if(!peColt(q)&&!onRoad(q,.35)&&!inBuilding(q)&&[0,1,2,3].every(k=>{const w={x:q.x+[.3,-.3,0,0][k],z:q.z+[0,0,.3,-.3][k]};return!peColt(w)}))return Object.assign(p,q)}return null}
/* ---------- parcări: locuri fără suprapuneri, bordură doar pe margine ---------- */
function obbHit(a,b,e){const n=[[Math.sin(a.a),Math.cos(a.a)],[Math.cos(a.a),-Math.sin(a.a)],[Math.sin(b.a),Math.cos(b.a)],[Math.cos(b.a),-Math.sin(b.a)]],x=(q,k)=>Math.abs(Math.sin(q.a)*k[0]+Math.cos(q.a)*k[1])*q.hl+Math.abs(Math.cos(q.a)*k[0]-Math.sin(q.a)*k[1])*q.hw;
 return n.every(k=>x(a,k)+x(b,k)-Math.abs((b.x-a.x)*k[0]+(b.z-a.z)*k[1])>(e||.05))}
function lots(S,marks){
 const occ=new Map(),white=C('#dcdcd6'),crn=q=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>({x:q.x+Math.cos(q.a)*q.hw*u+Math.sin(q.a)*q.hl*v,z:q.z-Math.sin(q.a)*q.hw*u+Math.cos(q.a)*q.hl*v}));
 const bay=(h,x,z,a,len,wid)=>{const q={x,z,a,hl:len/2,hw:wid/2},c=crn({...q,hl:q.hl-.15,hw:q.hw-.1});if(!c.every(p=>inside(p,h)&&!onRoad(p,-.05)&&!inBuilding(p))||onRoad(q,.2)||at(occ,q).some(o=>obbHit(o,q,.12)))return false;
  put(occ,x-6,z-6,x+6,z+6,q);const k=crn(q);ribbon(marks,[k[0],k[3]],.1,0,white);ribbon(marks,[k[1],k[2]],.1,0,white);bayPune(x,z,a,5,2.5);
  if(parked.length<900&&rnd(x,z)>.45)parked.push(Object.assign(newVeh(x,z,a+(rnd(z,x)>.6?Math.PI:0),REAL.ok?undefined:Math.floor(rnd(x,3)*3)),{on:0}));return true};
 for(const h of hard){
  if(h.keep)continue;if(h.back){for(const q of h.back){const c=Math.cos(q.a),e=Math.sin(q.a),K=(u,v)=>({x:q.x+c*u+e*v,z:q.z-e*u+c*v});for(const u of[-1.45,1.45])ribbon(marks,[K(u,-2.5),K(u,2.5)],.1,0,white);bayPune(q.x,q.z,q.a,5,2.6);if(parked.length<1500&&rnd(q.x,q.z)>.38)parked.push(Object.assign(newVeh(q.x,q.z,q.a+(rnd(q.z,q.x)>.7?Math.PI:0),REAL.ok?undefined:Math.floor(rnd(q.x,5)*3)),{on:0}))}continue}
  let n=0;for(const w of S){if(w.t.highway!=='service'||!w.g.some(p=>p.x>h.x0-5&&p.x<h.x1+5&&p.z>h.z0-5&&p.z<h.z1+5))continue;for(const sd of[-1,1])along(w.g,1.6,2.9,(p,dx,dz)=>{if(bay(h,p.x-dz*sd*(w.r.W/2+2.55),p.z+dx*sd*(w.r.W/2+2.55),Math.atan2(-dz*sd,dx*sd),5.1,2.86))n++})}
  // fără alee în hartă: rânduri de-a lungul laturilor; lățimea hotărăște dacă se parchează perpendicular sau în lungul străzii
  if(!n){const E=h.map((p,i)=>{const q=h[(i+1)%h.length];return{p,q,l:Math.hypot(q.x-p.x,q.z-p.z)}}).sort((a,b)=>b.l-a.l).slice(0,2);let ar=0;h.forEach((p,i)=>{const q=h[(i+1)%h.length];ar+=p.x*q.z-q.x*p.z});const sg=ar>0?1:-1;
   for(const e of E){if(e.l<6)continue;const dx=(e.q.x-e.p.x)/e.l,dz=(e.q.z-e.p.z)/e.l,nx=-dz*sg,nz=dx*sg,m={x:(e.p.x+e.q.x)/2,z:(e.p.z+e.q.z)/2};let w=0;while(w<30&&inside({x:m.x+nx*(w+.3),z:m.z+nz*(w+.3)},h))w+=.3;
    const lon=w<4.2,len=lon?5.4:Math.min(5,w-.1),st=lon?6.4:2.86;for(let u=st/2+.2;u<e.l-st/2;u+=st)bay(h,e.p.x+dx*u+nx*(lon?1.15:len/2+.1),e.p.z+dz*u+nz*(lon?1.15:len/2+.1),lon?Math.atan2(dx,dz):Math.atan2(nx,nz),len,lon?2.3:2.82)}}
  h.forEach((p,i)=>{const q=h[(i+1)%h.length],l=Math.hypot(q.x-p.x,q.z-p.z),k=Math.max(1,Math.round(l/1.5));for(let j=0;j<k;j++){const a={x:p.x+(q.x-p.x)*j/k,z:p.z+(q.z-p.z)*j/k},b={x:p.x+(q.x-p.x)*(j+1)/k,z:p.z+(q.z-p.z)*(j+1)/k},m={x:(a.x+b.x)/2,z:(a.z+b.z)/2};if(!onRoad(m,.6))ribbon(marks,[a,b],.2,0,C('#8d8a83'))}});
 }
}

function build(d){for(const _ of buildG(d));}
function* buildG(data){
 freeScene(); const X=cityTex();GEO=data.geo||null;BND=data.bnd||{x0:-340,x1:340,z0:-340,z1:440};setupHill();
 scene=new THREE.Scene();scene.fog=new THREE.Fog(C('#c3d2de'),320,3600);
 const d=dome();d.renderOrder=-30;d.frustumCulled=false;scene.add(d);skyDome=d;
 hemi=new THREE.HemisphereLight(0xcfe0ff,C('#8c8468'),.78);scene.add(hemi);
 sun=new THREE.DirectionalLight(0xffedcf,1.35);sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;
 scene.add(sun,sun.target);
 roads=[];buildings=[];waters=[];wn=-1;hard=[];poles=[];HEDGE=[];BALF=[];bushes=[];sgrid=new Map();bgrid=new Map();rgrid=new Map();pgrid=new Map();ngridB=new Map();signs=[];parked=[];BAYS=[];FLAGS.length=0;
 const base=new Batch(X.asphalt),bank=new Batch(X.gravel2),water=new Batch(X.gravel2),walk=new Batch(X.paver),kerb=new Batch(),asph=new Batch(X.asphalt),marks=new Batch(),isle=new Batch(),low=new Batch();
 const B={};for(const k of['block','blockS','house','public','hall','shop','shop2','door','tile','gravel','glaz','arch','balcW','balcW2','balcB','balcM','brick','brickW','panel','leafy','arr','vit1','vit2'])B[k]=new Batch(X[k]);B.stone=new Batch(X.stoneW);B.plain=new Batch();
 const L={walk,kerb,asph,marks,isle,lamps:[],trees:[],shrubs:[],seats:[],face:new Batch(),dirt:new Batch(X.gravel2),stone:new Batch(X.paver),signs:new Batch(X.signs),wear:new Batch(),dust:new Batch(),foot:new Batch(X.foot),lawn:new Batch(X.grass),decal:new Batch(X.decal)},trees=L.trees,labelled=new Set(),woods=[],rails=[];
 const isRing=g=>g.length>3&&g[0].x===g[g.length-1].x&&g[0].z===g[g.length-1].z,box=(r,o)=>{const xs=r.map(p=>p.x),zs=r.map(p=>p.z);return Object.assign(o,{x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)})};
 labels=new THREE.Group();labels.visible=opts.labels;scene.add(labels);photoWalls=[];
 // 1. clădirile se citesc primele: lățimea drumurilor ține cont de ele
 mediconW(data);orasW(data);upuW(data);const blds=[];for(const w of data.ways)if(w.t.building&&isRing(w.g)&&w.t.building!=='no'){const r=ring(w.g),b=box(r,{r,w,pois:[]});if(FORT&&Math.hypot((b.x0+b.x1)/2-FORT.x,(b.z0+b.z1)/2-FORT.z)<95)continue;if(b.x0>BND.x1+300||b.x1<BND.x0-300||b.z0>BND.z1+300||b.z1<BND.z0-300)continue;blds.push(b);put(ngridB,b.x0-13,b.z0-13,b.x1+13,b.z1+13,b)}
 for(const w of data.ways)if(w.t.amenity==='parking'&&isRing(w.g)&&w.t.parking!=='underground'){const r=ring(w.g);box(r,r);r.tg=w.t;r.wid=w.id;if(w.t.fara)r.keep=1;hard.push(r)}
 mainW=GEO?data.ways.filter(w=>w.t.highway&&/eminescu|tefan cel mare/i.test(w.t.name||'')):[];const boul=boulW=data.ways.filter(w=>w.t.highway&&boulevard(w));hard=hard.filter(h=>{const c={x:(h.x0+h.x1)/2,z:(h.z0+h.z1)/2};return!boul.some(w=>w.g.some((p,i)=>i&&(q=>Math.hypot(q.x-c.x,q.z-c.z)<19)(closest(c,w.g[i-1],p))))});
 yield[0.24,'străzile'];drawRoads(data,L);
 yield[.32,'clădirile'];
 // 2. magazinele și instituțiile trecute ca puncte se leagă de clădirea în care sunt
 let station=null;const loose=[];
 for(const o of data.pts){if(o.t.natural==='tree'){trees.push({x:o.x,z:o.z});continue}if(o.t.railway==='station')station=o;let b=null,bd=7;for(const q of at(ngridB,o)){if(inside(o,q.r)){b=q;break}const e=edgeNear(o,q.r);if(e.d<bd){bd=e.d;b=q}}if(b)b.pois.push(o);else loose.push(o)}
 if(station){let b=null,bd=90;for(const q of blds){const e=Math.hypot((q.x0+q.x1)/2-station.x,(q.z0+q.z1)/2-station.z);if(e<bd){bd=e;b=q}}if(b)b.w.t={...b.w.t,railway:'station',name:b.w.t.name||'Târgu Neamț'}}
 // clădirile mici care tot stau pe drum după mutare nu se mai desenează
 for(let i=blds.length-1;i>=0;i--)if(blds[i].on&&(blds[i].x1-blds[i].x0)*(blds[i].z1-blds[i].z0)<420)blds.splice(i,1);
 {const i=blds.findIndex(b=>b.w.id==='267216010');if(GEO&&i>=0&&blds.some(b=>b.w.id==='267216009'))blds.splice(i,1)}
 for(const b of blds)addBuilding(b.r);for(const b of blds)footShade(L.foot,b.r);
 const PX=new Batch(),pc=C('#fff');for(const b of blds){const t=b.w.t,o=b.w.id==='267216009'?molB(B,PX):building(B,b.r,t,t.name,b.w.id,b.pois),r=b.r,hs=b.house=o.type==='house',kb=b.blk=o.type==='block',y0=G(r[0].x,r[0].z)-3,y1=(o.sh||o.h)+(r.length<=12&&!o.sh?1.2:0);b.r.valH=o.sh||o.h;
  r.forEach((p,i)=>{const q=r[(i+1)%r.length];PX.quad([p.x,y0,p.z],[q.x,y0,q.z],[q.x,y1,q.z],[p.x,y1,p.z],pc,0,0,1,1)});for(const f of faces(r))PX.tri(...f.map(i=>[r[i].x,y1,r[i].z]),pc);
  if(t.name&&!labelled.has(t.name)){labelled.add(t.name);label(OVR[b.w.id]&&OVR[b.w.id].name?'Shopping Center Târgu Neamț':t.name,o.cx,o.h+4,o.cz).block=/^(bl|bloc|sc|scara|corp)\b/i.test(t.name)}}
 for(const m of PX.tiles(true,300)){m.material.colorWrite=m.material.depthWrite=false;m.material.vertexColors=false;m.material.userData.k='none';scene.add(m);reg(m,260)}
 yield[.42,'curțile și gardurile'];islands(B,L.rings,trees);if(GEO&&blds.some(b=>b.w.id==='267216009'))molCurte(B);if(GEO&&blds.some(b=>b.w.id==='606436978'))primCurte(B,walk,trees);for(const w of data.ways)if(w.t.amenity==='bus_station'&&!w.t.building&&isRing(w.g)){const r=ring(w.g);if(r.length>3){box(r,r);r.keep=1;busLot(B,r,w.t.name||'Autogară');hard.push(r)}}
 const backs=backLots(data.ways);furniture(data.ways,B,L.seats=L.seats.filter(p=>!verScos(p,'se')&&[-.9,0,.9].every(u=>!inBuilding({x:p.x+Math.cos(p.a)*u,z:p.z-Math.sin(p.a)*u})&&!inBuilding({x:p.x+Math.sin(p.a)*u,z:p.z+Math.cos(p.a)*u}))));if(ALEE)alee(B,trees);if(data.ways.some(w=>w.id==='975373537'))haralC(B,trees);contaFata(data.ways,B,trees);turnuri(B);upuFata(B,trees,data.ways);
 findHot(data);const F={};for(const k in FCOL)F[k]=new Batch(X[k]);if(GEO){fences(data.ways,F,B.plain);bridgeRails(data.ways,F,B.plain);flowerBeds(data.ways,B,data.cross);glassTower(B);farmaciaM7(B,trees)}
 for(const k in F)for(const m of F[k].tiles(true,400)){if(k==='fRail'||k==='fMesh'){m.material.alphaTest=.4;m.castShadow=false}scene.add(m);reg(m,520)}
 yield[.47,'parcurile și apele'];
 // 3. restul suprafețelor
 for(const w of data.ways){
  const t=w.t,g=w.g,closed=isRing(g);if(t.building)continue;
  if(t.highway){if(!DRIVE[t.highway]&&t.area!=='yes'){let run=[];const go=()=>{if(run.length>1)ribbon(walk,run,2,0,C('#c0bab0'));run=[]};if(FORT&&g.every(p=>Math.hypot(p.x-FORT.x-10,p.z-FORT.z+25)<90))continue;g.forEach((p,i)=>{if(!i){run=[p];return}const a=g[i-1],r=roadAt({x:(a.x+p.x)/2,z:(a.z+p.z)/2});if(r&&r.d<(r.s.walk?r.s.ww+.4:0)){go();run=[p]}else run.push(p)});go()}continue}
  if(/^(fence|wall|hedge|retaining_wall|guard_rail|city_wall)$/.test(t.barrier||'')&&!t.amenity){
   if(FORT&&Math.hypot(g[0].x-FORT.x,g[0].z-FORT.z)<130)continue;
   const Hh=parseFloat(t.height)||{hedge:1.3,guard_rail:.75,city_wall:4}[t.barrier]||1.5,col=C({hedge:'#4a7339',fence:'#8a7a64',guard_rail:'#a9adb1'}[t.barrier]||'#bdb4a4');
   for(let i=0;i<g.length-1;i++){const a=g[i],c=g[i+1],l=Math.hypot(c.x-a.x,c.z-a.z);if(l<.3)continue;const n=Math.max(1,Math.round(l/3));
    for(let j=0;j<n;j++){const A={x:a.x+(c.x-a.x)*j/n,z:a.z+(c.z-a.z)*j/n},E={x:a.x+(c.x-a.x)*(j+1)/n,z:a.z+(c.z-a.z)*(j+1)/n};if(onRoad(A,.4)||onRoad(E,.4)||onRoad({x:(A.x+E.x)/2,z:(A.z+E.z)/2},.4))continue;
     if(t.barrier==='hedge'){hedgeRun(A,E,Hh*.85,HEDGE);continue}const k=.08,nx=-(c.z-a.z)/l*k,nz=(c.x-a.x)/l*k,q=[{x:A.x+nx,z:A.z+nz},{x:E.x+nx,z:E.z+nz},{x:E.x-nx,z:E.z-nz},{x:A.x-nx,z:A.z-nz}],y=H(A.x,A.z);
     q.forEach((u,m)=>{const v=q[(m+1)%4];low.quad([u.x,y-.4,u.z],[v.x,y-.4,v.z],[v.x,y+Hh,v.z],[u.x,y+Hh,u.z],col,0,0,1,1)});low.quad(...q.map(u=>[u.x,y+Hh,u.z]),col,0,0,1,1);
     addBuilding(q);buildings[buildings.length-1].low=true}}
   continue}
  if(t.waterway&&!(closed&&t.waterway==='riverbank')){if(t.tunnel||GEO&&t.waterway==='river'&&data.ways.some(q=>q.t.natural==='water'&&q.g.length>150))continue;
   const big=t.waterway==='river'||t.waterway==='canal',wd=big?(parseFloat(t.width)||18):2.4;
   if(big)ribbon(bank,g,wd+16,-.045,C('#ffffff'));{let run=[];const go=()=>{if(run.length>1)ribbon(water,run,wd,-.03,C('#ffffff'));run=[]};for(const p of g){if(H(p.x,p.z)<(big?60:.05))run.push(p);else go()}go()}if(big)for(let i=0;i<g.length-1;i++)waters.push({a:g[i],b:g[i+1],w:wd});continue}
  if(/^(rail|light_rail|disused|siding)$/.test(t.railway||'')){rails.push(g);ribbon(base,g,3.2,0,C('#8a8078'));along(g,0,.75,(p,dx,dz)=>{if(Math.abs(p.x)<3000)ribbon(base,[{x:p.x+dz*1.25,z:p.z-dx*1.25},{x:p.x-dz*1.25,z:p.z+dx*1.25}],.24,0,C('#5b4d42'))});
   for(const o of[-.75,.75])ribbon(base,offsetPts(g,o),.1,0,C('#c3c6ca'));continue}
  if(!closed)continue;const r=ring(g);
  if(t.natural==='water'||t.waterway==='riverbank'){const rau=GEO&&r.length>150&&data.ways.find(q=>q.t.waterway==='river'&&q.g.length>60);if(rau){flat(bank,r,-.045,C('#b3ada0'));const w1=box(r,{r,pru:1});waters.push(w1);box(r,r);ozana(bank,water,r,rau.g,L,trees)}else{flat(water,r,-.03,C('#ffffff'));waters.push(box(r,{r}))}continue}
  let col=null,wood=0;
  if(t.landuse==='forest'||t.natural==='wood'){wood=62;woods.push(box(r,{r}))}
  else if(t.leisure==='park'||t.leisure==='garden'){col='#6f9a55';wood=150}
  else if(t.landuse==='cemetery'){col='#6c8f58';wood=260}
  else if(t.leisure==='pitch')col='#5da46a';else if(t.leisure==='track')col='#b0563f';
  else if(/farmland|meadow|orchard/.test(t.landuse||'')){col='#a8a468';wood=t.landuse==='orchard'?90:0}
  else if(t.amenity==='parking')col=hard.includes(r)?null:null;
  if(col&&!r.some(p=>H(p.x,p.z)>.3))flat(base,r,0,C(col));
  if(wood){const b=box(r,{}),dx=b.x1-b.x0,dz=b.z1-b.z0,n=Math.min(wood===62?3600:700,Math.floor(dx*dz/wood));for(let i=0;i<n;i++){const p={x:b.x0+rnd(i,b.x0)*dx,z:b.z0+rnd(b.z0,i)*dz};if(inside(p,r)&&p.x>BND.x0-250&&p.x<BND.x1+250&&p.z>BND.z0-500)trees.push(p)}}
 }
 for(const h of hard)flat(base,h,0,C('#858480'));
 // pădurea de pe deal, dacă harta nu o are întreagă
 if(HILL){const have=woods.length>0;for(let i=0;i<(have?4200:6500);i++){const p={x:HILL.x0+rnd(i,11)*(HILL.x1-HILL.x0),z:HILL.z1-Math.pow(rnd(13,i),1.25)*Math.min(1100,HILL.z1-HILL.z0)};if(inside(p,HILL.p)&&(REL.on||hillAt(p.x,p.z)>1.5)){p.big=1;trees.push(p)}}if(REL.on)padureDrum(data,trees)}
 for(const c of data.cross){const n=roadAt(c);if(!n||n.d>0)continue;const s=n.s,l=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)||1,dx=(s.b.x-s.a.x)/l,dz=(s.b.z-s.a.z)/l;
  if(GEO&&(/tefan cel mare/i.test(s.name)||!/eminescu/i.test(s.name)&&mainSide(c)))wornRed(marks,s,n.q);
  for(let o=-s.w/2+.6;o<s.w/2-.4;o+=1.1){const x=n.q.x-dz*o,z=n.q.z+dx*o;ribbon(marks,[{x:x-dx*1.6,z:z-dz*1.6},{x:x+dx*1.6,z:z+dz*1.6}],.5,0,white1())}}
 for(const o of loose)if(o.t.name&&!labelled.has(o.t.name)&&labelled.size<220){labelled.add(o.t.name);label(o.t.name,o.x,H(o.x,o.z)+9,o.z)}
 yield[.52,'Cetatea'];const sB=new Batch(X.stoneW),wB=new Batch();fortress(sB,B,wB);monument(sB,B);if(station)train(B,rails,station);
 const dry=p=>p.isl||!(MON&&Math.hypot(p.x-MON.x,p.z-MON.z)<15)&&!inBuilding(p)&&!inWater(p)&&!inLot(p)&&!(FORT&&(Math.hypot(p.x-FORT.x-10,p.z-FORT.z+25)<62||Math.hypot(p.x-FORT.x-10,p.z-FORT.z+25)<(REL.on?92:112)&&cetD(p.x,p.z)<(REL.on?26:40)&&p.x>FORT.x))&&!decks.some(d=>d.g.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<9));
 for(let i=0;i<blds.length;i+=2){const a=blds[i].r[0],p={x:a.x+(rnd(i,3)-.5)*14,z:a.z+(rnd(3,i)-.5)*14};if(!onRoad(p,3.5))trees.push(p)}
 yield[.55,'parcările și copacii'];lots(data.ways.filter(w=>w.r),marks);verParcate();
 if(GEO)radTufe(L.shrubs);const okTrees=trees.filter(p=>!(HM.sc.length&&verScos(p,'tr'))&&(p.isl||!onRoad(p,p.small?.3:1.5)&&dry(p))),okLamps=L.lamps.filter(p=>!(HM.sc.length&&verScos(p,'st'))&&!onRoad(p,.25)&&peTrotuar(p)&&dry(p)),okS=L.shrubs.filter(p=>dry(p));
 VER.g={tr:okTrees,st:okLamps,se:L.seats};VER.L=null;
 lampPosts(okLamps);lampLight(okLamps);plantShrubs(okS);plantHedge(HEDGE);for(const p of okS)bushAdd(p,1);for(const p of HEDGE)bushAdd(p,1);
 for(const p of okTrees)if(kindTree(p)===2&&!p.isl)bushAdd(p,2.4);else addPole({x:p.x,z:p.z,r:.25});for(const p of okLamps){addPole(p);if(p.flag!==undefined&&rnd(p.x,p.z)>.35){const a=p.flag+Math.PI/2;flagAt(p.x,4.1,p.z,.72,1.55,a);flagAt(p.x-Math.sin(a)*.82,4.1,p.z-Math.cos(a)*.82,.72,1.55,a,1)}}
 yield[.60,'traficul'];buildNet(data);if(GEO)splitters(marks);yield[.66,'pădurea'];
 for(const b of blds)if(/adormirea/i.test(b.w.t.name||'')&&(b.x1-b.x0)*(b.z1-b.z0)>250){const c={x:(b.x0+b.x1)/2,z:(b.z0+b.z1)/2};for(const[u,v]of[[-20,9],[-13,13],[-4,15],[9,14],[-20,-10],[16,12]]){const p={x:c.x+u,z:c.z+v,kd:3,sz:1.5,blue:1};if(!onRoad(p,2)&&!inBuilding(p)&&!inLot(p))okTrees.push(p)}}
 const outT=[];for(let i=0;i<2600;i++){const p={x:BND.x0-900+rnd(i,21)*(BND.x1-BND.x0+1800),z:BND.z0-900+rnd(21,i)*(BND.z1-BND.z0+1800)},o=Math.max(BND.x0-p.x,p.x-BND.x1,BND.z0-p.z,p.z-BND.z1);if(o>25&&(o>380||rnd(Math.floor(p.x/90),Math.floor(p.z/90))>.62)&&!onRoad(p,5)&&!inWater(p)&&!inBuilding(p))outT.push(p)}plant(outT);plant(okTrees);
 const auto=[];for(const l of net.lanes)if(l.yields){const e=l.end;if(!data.signs.some(q=>q.k!=='crossing'&&Math.hypot(q.x-e.x,q.z-e.z)<14))auto.push({x:e.x,z:e.z,k:'give_way',u:{x:e.dx,z:e.dz}})}
 roadSigns(data.signs.concat(auto),L.signs);isleSigns();
 yield[.70,'suprafețele'];layer(bank,-16);if(water.p.length)layer(water,-15,waterMaterial());if(L.rau)layer(L.rau,-15,rauMat());layer(base,-14);layer(walk,-13);layer(L.lawn,-12.8);layer(kerb,-12);layer(asph,-11,varied(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:X.asphalt}),0));layer(L.foot,-12.5,atm(new THREE.MeshBasicMaterial({map:X.foot,transparent:true,color:0,side:THREE.DoubleSide}),'none'));layer(L.wear,-10.8,atm(new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.055,side:THREE.DoubleSide}),'road'));layer(L.dust,-10.7,atm(new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.10,side:THREE.DoubleSide}),'road'));layer(L.decal,-10.5,atm(new THREE.MeshLambertMaterial({map:X.decal,color:0x8a8a8a,transparent:true,side:THREE.DoubleSide}),'road'));layer(L.dirt,-11);layer(L.stone,-11);layer(marks,-10,atm(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),'road'));layer(isle,-9);
 for(const m of L.face.tiles(false,600)){m.material.side=THREE.FrontSide;m.renderOrder=-8;scene.add(m);reg(m,420)}
 for(const m of low.tiles(true)){scene.add(m);reg(m,700)}if(L.signs.p.length){const m=lift(L.signs).mesh();m.material.transparent=true;m.material.alphaTest=.5;m.material.side=THREE.FrontSide;scene.add(m)}
 if(BALF.length){tiled(BALF,l=>{const G2=new THREE.Group();scene.add(G2);G2.add(flowerMesh(l.filter((p,i)=>i%2===0),.8));return G2})}
 yield[.75,'fațadele'];photoMeshes();drawFlags(B.plain);signMeshes();for(const k in B)for(const m of B[k].tiles(true,/^balc|plain|leafy|arr/.test(k)?400:750)){m.castShadow=false;if(k==='arr')m.material.alphaTest=.5;scene.add(m);reg(m,/^balc/.test(k)?620:k==='plain'?900:k==='leafy'?450:2000)}
 for(const b of[sB,wB])if(b.p.length)scene.add(b.mesh(true));terrain(X,woods);
 yield[.80,'mașinile și oamenii'];fixe();makeSkids();makeFx();makeCar();makeBits();npc=[];peds=[];clock=0;makeVehicles();makePeds();addDriver();makeSignals();makeMinimap(blds.map(b=>b.r));precip=null;setAtm(true);applyGfx();
}
const white1=()=>C('#e6e6e0');
let farTiles=[];
function reg(m,max){m.geometry.computeBoundingSphere();const b=m.geometry.boundingSphere;farTiles.push({m,max,x:b.center.x,z:b.center.z,r:b.radius})}
/* la schimbarea hărții se eliberează tot ce ținea de orașul vechi */
function freeScene(){toate();treeTiles=[];farTiles=[];vehAll=[];if(!scene)return;const seen=new Set(),kill=o=>{if(o&&!seen.has(o)){seen.add(o);if(o.dispose)o.dispose()}};
 scene.traverse(o=>{if(o.geometry)kill(o.geometry);if(o.isInstancedMesh)o.dispatchEvent({type:'dispose'});const L=[].concat(o.material||[],o.userData.mats||[],o.customDepthMaterial||[]);for(const m of L){for(const k of['map','normalMap','roughnessMap','metalnessMap'])kill(m[k]);kill(m)}});
 if(sun&&sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}renderer.renderLists.dispose();scene=null}
/* obiectele multe se împart pe pătrate de 300 m; ce e departe sau în spate nu se desenează */
let treeTiles=[];
function tiled(list,make,Z){Z=Z||200;const G=new Map();for(const p of list){const k=Math.floor(p.x/Z)+','+Math.floor(p.z/Z);if(!G.has(k))G.set(k,[]);G.get(k).push(p)}
 for(const l of G.values()){const m=make(l);let x=0,z=0;for(const p of l){x+=p.x/l.length;z+=p.z/l.length}treeTiles.push({m,x,z,y:H(x,z),Z:Z===130?95:0})}}
/* ================= FLUIDITATE =================
   Copacii, băncile, stâlpii și florile din toate pătratele vizibile se adună în câteva liste mari, deci placa video primește zeci de comenzi în loc de sute.
   Listele se refac doar când camera s-a mutat sau s-a rotit destul. */
const PL={m:new Map(),vis:[],x:1e9,y:0,z:0,a:9,S:'',v:-1,sc:null,dirty:1};
function poolKey(im){const m=im.material;if(im._pm!==m){im._pm=m;im._pk='|'+[m.type,m.color&&m.color.getHex(),m.map&&m.map.uuid,m.vertexColors?1:0,m.alphaTest,m.side,m.transparent?1:0,m.opacity,m.emissive&&m.emissive.getHex(),m.userData.k,im.renderOrder,im.receiveShadow?1:0,im.instanceColor?1:0].join()}return im._pk}
function cullTiles(){const c=camera.position;camera.getWorldDirection(V3);const fx=V3.x,fz=V3.z,l=Math.hypot(fx,fz)||1,a=Math.atan2(fx,fz),hi=c.y-H(c.x,c.z)>70,S=[opts.gdist,opts.gveg,opts.gsh,hi,treeTiles.length,farTiles.length].join();
 let first=false;if(PL.sc!==scene){PL.sc=scene;PL.m=new Map();PL.vis=[];first=true}let v=0;for(const t of PL.vis)for(const m of t.im)v+=m.instanceMatrix.version;
 if(!first&&!PL.dirty&&v===PL.v&&S===PL.S&&Math.hypot(c.x-PL.x,c.z-PL.z)<4&&Math.abs(c.y-PL.y)<12&&Math.abs(wrap(a-PL.a))<.09)return;
 PL.dirty=0;PL.S=S;PL.x=c.x;PL.y=c.y;PL.z=c.z;PL.a=a;const K=[.45,.8,2][opts.gdist],W=[380,820,1700][opts.gveg];
 {const L=[];for(const t of farTiles)t.m.userData.ft=1;for(const q of scene.children)if(!q.userData.ft)L.push(q);for(const t of farTiles){t.m.parent=scene;if(t.m.visible=hi||Math.hypot(t.x-c.x,t.z-c.z)-t.r<t.max*K)L.push(t.m)}scene.children=L} // ce e departe iese de tot din listă
 const nk=opts.gveg?1:.45,B=new Map();PL.vis=[];
 for(const t of treeTiles){if(!t.im){t.im=[];t.m.traverse(o=>{if(o.isInstancedMesh)t.im.push(o)});for(const m of t.im)m.parent.remove(m)}
  const dx=t.x-c.x,dz=t.z-c.z,d=Math.hypot(dx,dz),ok=d<170||(d<(t.y>15?Math.max(1000,W*1.9):W)&&(hi||(dx*fx+dz*fz)/l>d*.25-60));t.m.visible=ok&&t.m.children.length>0;if(!ok)continue;PL.vis.push(t);
  const P=t.m.userData.parts,q=d<(opts.gveg>1?420:t.Z||125)?0:1,sh=opts.gsh>0&&d<185?1:0;for(let i=0;i<t.im.length;i++){const m=t.im[i];if(P&&P.tr&&d>460&&P.tr.includes(m))continue;let g=m.geometry;if(P&&P.L)for(const e of P.L)if(e[0]===m){g=e[1][q];break}
   const rar=P&&P.L&&opts.gveg<2&&t.y>15&&d>560;if(rar){const e=P.L.find(e=>e[0]===m);if(e)g=e[1].r||(e[1].r=e[1][1].clone().scale(1.32,1.12,1.32))}const n=rar?Math.ceil(m.count*.75):P&&nk<1?(m.userData.ne!==undefined?m.userData.ne:Math.ceil(m.count*nk)):m.count,key=g.id+(sh?'u':'')+poolKey(m);let b=B.get(key);if(!b)B.set(key,b={g,m,sh,n:0,L:[]});b.n+=n;b.L.push(m,n)}}
 for(const[k,p]of PL.m)if(!B.has(k)){p.count=0;p.visible=false}
 for(const[k,b]of B){let p=PL.m.get(k);if(!p||p.cap<b.n){if(p){scene.remove(p);p.dispose()}const cap=Math.ceil(b.n*1.4)+16;p=new THREE.InstancedMesh(b.g,b.m.material,cap);p.cap=cap;if(b.m.instanceColor){p.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);p.instanceColor.setUsage(THREE.DynamicDrawUsage)}p.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(b.m.customDepthMaterial)p.customDepthMaterial=b.m.customDepthMaterial;p.castShadow=!!b.sh;p.receiveShadow=b.m.receiveShadow;p.renderOrder=b.m.renderOrder;p.frustumCulled=false;p.matrixAutoUpdate=false;p.userData.st=1;scene.add(p);PL.m.set(k,p)}
  const M=p.instanceMatrix.array,C1=p.instanceColor&&p.instanceColor.array;let o=0;for(let i=0;i<b.L.length;i+=2){const m=b.L[i],n=b.L[i+1];M.set(n===m.instanceMatrix.count?m.instanceMatrix.array:m.instanceMatrix.array.subarray(0,n*16),o*16);if(C1)C1.set(m.instanceColor.array.subarray(0,n*3),o*3);o+=n}
  p.count=o;p.visible=o>0;p.instanceMatrix.updateRange.count=o*16;p.instanceMatrix.needsUpdate=true;if(C1){p.instanceColor.updateRange.count=o*3;p.instanceColor.needsUpdate=true}}
 v=0;for(const t of PL.vis)for(const m of t.im)v+=m.instanceMatrix.version;PL.v=v}
/* ce nu se mișcă niciodată nu se mai recalculează la fiecare cadru */
/* la eliberarea orașului se pun la loc toate bucățile, ca să se golească și memoria lor */
function toate(){if(scene)scene.children=scene.children.filter(q=>!q.userData.ft).concat(farTiles.filter(t=>t.m.userData.ft).map(t=>t.m))}
function fixe(){for(const c of scene.children){if(c===skyDome||c===sun||c===sun.target||c===labels)continue;c.updateMatrixWorld(true);c.userData.st=1}scene.autoUpdate=false;scene.onBeforeRender=()=>{for(const c of scene.children)if(c.visible&&!c.userData.st)c.updateMatrixWorld()}}
/* cadre pe secundă: automat, 30 constant sau 60 */
const FR={lock:false,t:0,w:40};const cap30=()=>opts.fcap===30||!opts.fcap&&FR.lock;
/* ---------- pregătirea culorilor și luminilor (programele plăcii video) se face în paralel, nu una câte una ---------- */
async function warm(cb){const gl=renderer.getContext(),x=gl.getExtension('KHR_parallel_shader_compile');if(!x||warm.ok||!/Chrome\//.test(navigator.userAgent))return;warm.ok=1;const P=[],held=[],gp=gl.getProgramParameter,dl=gl.deleteProgram,lk=gl.linkProgram,all=scene.children,mats=new Set(),S=new Set(),L=[];
 scene.traverse(o=>{if(!o.material)return;for(const m of[].concat(o.material)){const k=m.uuid+(o.isInstancedMesh?1:0)+(o.instanceColor?1:0)+(o.receiveShadow?1:0);if(S.has(k))continue;S.add(k);mats.add(m);L.push(o)}});
 const T=new THREE.Scene();T.fog=scene.fog;T.background=scene.background;T.environment=scene.environment;T.children=[...all.filter(o=>o.isLight),...L.map(o=>{const q=Object.create(o);q.children=[];return q})];
 gl.linkProgram=p=>{lk.call(gl,p);P.push(p)};gl.getProgramParameter=(p,k)=>k===gl.ACTIVE_UNIFORMS||k===gl.ACTIVE_ATTRIBUTES?0:k===gl.LINK_STATUS?true:gp.call(gl,p,k);gl.deleteProgram=p=>held.push(p);
 try{renderer.compile(T,camera)}catch(e){console.warn('programe: '+e.message)}finally{delete gl.linkProgram;delete gl.getProgramParameter}
 const t0=performance.now();for(;;){const n=P.filter(p=>gl.getProgramParameter(p,x.COMPLETION_STATUS_KHR)).length;cb&&cb(P.length?n/P.length:1);if(n>=P.length||performance.now()-t0>90000)break;await new Promise(r=>setTimeout(r,40))}
 for(const m of mats)m.dispose();delete gl.deleteProgram;setTimeout(()=>{for(const p of held)gl.deleteProgram(p)},20000)}
/* ---------- mersul încărcării ---------- */
const PR={t0:0,L:[],p:0};
function prog(p,t){if(t&&t!==PR.t){const n=performance.now();if(PR.t){PR.L.push(PR.t+' '+((n-PR.ts)/1000).toFixed(1)+' s');jr('Etapa „'+PR.t+'”: '+((n-PR.ts)/1000).toFixed(2)+' s')}PR.t=t;PR.ts=n;if(!PR.t0)PR.t0=n}PR.p=Math.max(PR.p,p);DES.pas(PR.p);const e=$('gata');e.hidden=false;e.querySelector('i').style.transform='scaleX('+PR.p.toFixed(3)+')';e.querySelector('span').textContent=Math.round(PR.p*100)+'% · '+PR.t}
function progEnd(){const n=performance.now();if(PR.t)PR.L.push(PR.t+' '+((n-PR.ts)/1000).toFixed(1)+' s');PR.s='Pornire în '+((n-PR.t0)/1000).toFixed(0)+' s: '+PR.L.join(', ')+'.\nPlaca video folosită de browser: '+(gpuN()||'necunoscută');PR.L=[];PR.t='';PR.t0=0;PR.p=1;setTimeout(()=>{PR.p=0},3000);$('gata').hidden=true;jr('Gata. '+PR.s.split('\n')[0]);diag()}
function diag(){$('diag').textContent=(PR.s||'')+'\n'+(stat.f?'Acum: '+Math.round(stat.f)+' cadre pe secundă'+(cap30()?' (limitat la 30)':'')+', imagine '+Math.round(innerWidth*resNow)+'×'+Math.round(innerHeight*resNow)+', grafică '+({eco:'Economic',echil:'Echilibrat',calit:'Calitate'}[opts.gp]||'reglată manual'):'')}
function gpuN(){try{const g=renderer.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'')}catch(_){return''}}
/* ---------- programele plăcii video de data trecută ----------
   Textul lor se păstrează în browser. La pornirea următoare placa începe să le pregătească din prima secundă, cât se construiește orașul,
   nu abia la sfârșit. Dacă s-a schimbat ceva în joc, programul respectiv se face pe drumul obișnuit. */
const PRE={M:new Map(),t:0,n:0,ok:0};
{const gl=renderer.getContext(),X=gl.getExtension('KHR_parallel_shader_compile');if(X&&/Chrome\//.test(navigator.userAgent)&&!/fara-paralel/.test(location.hash))PRE.p=store('readonly',o=>o.get('programe')).then(async L=>{if(!L||!L.length)return;PRE.t=performance.now();const S=new Map(),sh=(t,k)=>{let s=S.get(k+t);if(!s){s=gl.createShader(k);gl.shaderSource(s,t);gl.compileShader(s);S.set(k+t,s)}return s};let i=0;
 for(const q of L){const p=gl.createProgram();gl.attachShader(p,sh(q[0],gl.VERTEX_SHADER));gl.attachShader(p,sh(q[1],gl.FRAGMENT_SHADER));gl.linkProgram(p);PRE.M.set(q[0]+'\u0001'+q[1],p);if(++i%6===0)await new Promise(r=>setTimeout(r))}PRE.n=L.length}).catch(()=>{})}
function preTine(){const L=[...PAR.gata.keys()].map(k=>k.split('\u0001')).filter(q=>q.length===2);if(L.length<20)return;store('readwrite',o=>o.put(L,'programe')).catch(()=>{})}
/* ================= PORNIREA, CA ÎNTR-UN PROGRAM DE PROIECTARE =================
   Mașina se compune din straturi (roți, șasiu, interior, caroserie, geamuri), apoi imaginea se depărtează și se ridică orașul din harta reală:
   străzi, clădiri, copaci. Desenul merge pe un fir separat al procesorului, deci nu se oprește când se construiește orașul. */
function cadW(port,cv,raf){
 let g=cv.getContext('2d',{willReadFrequently:true}),W=2,H=2,dp=1,D=null,tgt=0,v=0,fin=0,sent=0,nou=0,t0=0,tl=0,tr0=0,calm=0;
 port.onmessage=async e=>{const m=e.data;if(m.w){nou=1;W=m.w;H=m.h;dp=Math.min(m.dp,1240/Math.max(W,H*1.2));cv.width=Math.round(W*dp);cv.height=Math.round(H*dp)}if(m.calm)calm=1;if(m.p!==undefined)tgt=Math.max(tgt,m.p);if(m.fin)fin=1;if(m.stop)raf=()=>0;
  if(m.b){try{const q=atob(m.b),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);const d=JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text());gata(d);D=d;raf(pas)}catch(e2){console.warn('animatie: '+e2.message);port.postMessage('gata')}}};
 const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,S=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
 // camera
 let cx,cy,F,px,py,pz,rx,rz,fx,fy,fz,ux,uy,uz,OX=0,OY=0,OZ=0;
 const cam=(tx,ty,tz,d,az,el)=>{const wide=W/H>1;cx=wide?W*.66:W*.5;cy=wide?H*.5:H*.36;F=Math.min(wide?W*.60:W*.86,wide?H*1.05:H*.62)*1.25;const ce=Math.cos(el);px=tx+Math.sin(az)*ce*d;py=ty+Math.sin(el)*d;pz=tz+Math.cos(az)*ce*d;fx=(tx-px)/d;fy=(ty-py)/d;fz=(tz-pz)/d;const l=Math.hypot(fx,fz);rx=-fz/l;rz=fx/l;ux=-rz*fy;uy=rz*fx-rx*fz;uz=rx*fy};
 const R=[0,0,0],pr=(x,y,z)=>{x+=OX-px;y+=OY-py;z+=OZ-pz;const d=x*fx+y*fy+z*fz;R[2]=d;if(d<.2)return false;const k=F/d;R[0]=cx+(x*rx+z*rz)*k;R[1]=cy-(x*ux+y*uy+z*uz)*k;return true};
 const AN={};let ca=1,sa=0;const loc=(x,y,z)=>pr(x*ca+z*sa,y,z*ca-x*sa); // din mașină în oraș
 const C1='#9ad6ff',C2='#f0b52c',rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
 function gata(d){const c=d.car;sa=Math.sin(d.town.a);ca=Math.cos(d.town.a);
  const L=(A,ds)=>A.map(a=>{let l=0,z=0;for(let i=0;i<a.length;i+=3){z+=a[i+2];if(i)l+=Math.hypot(a[i]-a[i-3],a[i+1]-a[i-2],a[i+2]-a[i-1])}return{a:a.map(q=>q/100),l:l/100,s:cl((z/(a.length/3)/100+2.2)/4.4)*.55+Math.random()*.12}});
  for(const k of['car','pls','gm','int'])c[k].L=L(c[k].l);c.WL=L(c.wl);
  for(const k of['car','pls','gm']){const V=c[k].v,T=c[k].f;c[k].n=T.map(t=>{const p=i=>[V[t[i]*3],V[t[i]*3+1],V[t[i]*3+2]],a=p(0),b=p(1),q=p(2),x=(b[1]-a[1])*(q[2]-a[2])-(b[2]-a[2])*(q[1]-a[1]),y=(b[2]-a[2])*(q[0]-a[0])-(b[0]-a[0])*(q[2]-a[2]),z=(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]),l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]})}
  for(const b of d.town.b){const p=b[2].map(q=>q/5);let x=0,z=0,A=0;const n=p.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;x+=p[i*2]/n;z+=p[i*2+1]/n;A+=p[i*2]*p[j*2+1]-p[j*2]*p[i*2+1]}if(A<0){const q=[];for(let i=n-1;i>=0;i--)q.push(p[i*2],p[i*2+1]);b.p=q}else b.p=p;b.x=x;b.z=z;b.d=Math.hypot(x,z)/235;b.h=b[0]/10;b.r=(Math.abs(x*7.3+z*3.1)%1)}
  for(const s of d.town.s){const a=s[1],n=a.length/2,w=s[0]/10,L=[],Q=[];let dm=9;for(let i=0;i<n;i++){const x=a[i*2]/5,z=a[i*2+1]/5,i0=Math.max(0,i-1),i1=Math.min(n-1,i+1);let ex=a[i1*2]-a[i0*2],ez=a[i1*2+1]-a[i0*2+1];const l=Math.hypot(ex,ez)||1;ex/=l;ez/=l;L.push(x-ez*w,z+ex*w);Q.push(x+ez*w,z-ex*w);dm=Math.min(dm,Math.hypot(x,z)/235)}s.L=L;s.Q=Q;s.n=n;s.d=dm}
  for(const t of d.town.p)t.d=Math.hypot(t[0],t[1])/1175}
 // o linie desenată până la fracția q
 const linie=(o,q,f,dx,dy,dz)=>{if(q<=0)return;const a=o.a;let r=o.l*q,on=0;for(let i=0;i<a.length;i+=3){let x=a[i],y=a[i+1],z=a[i+2];if(i){const X=a[i-3],Y=a[i-2],Z=a[i-1],l=Math.hypot(x-X,y-Y,z-Z);if(r<l){const k=r/l;x=X+(x-X)*k;y=Y+(y-Y)*k;z=Z+(z-Z)*k}r-=l}if(!f(x+dx,y+dy,z+dz)){on=0;continue}on?g.lineTo(R[0],R[1]):g.moveTo(R[0],R[1]);on=1;if(r<=0&&i)break}};
 const text=(s,x,y,c,al,sz)=>{g.globalAlpha=al;g.font=(sz||13)+'px ui-monospace,Consolas,Menlo,monospace';g.fillStyle=c;g.textAlign=al<0?'right':'left';g.fillText(s,x,y);g.globalAlpha=1};
 // etichetă cu linie de trimitere
 const etic=(s,x,y,al,dx,dy)=>{if(al<=.01||W<520||H<420)return;g.globalAlpha=al;g.strokeStyle=C2;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.lineTo(x+dx+Math.sign(dx)*16,y+dy);g.stroke();g.fillStyle=C2;g.beginPath();g.arc(x,y,2.4,0,7);g.fill();g.font='13px ui-monospace,Consolas,Menlo,monospace';{const w=g.measureText(s).width+10,X=x+dx+Math.sign(dx)*16;g.fillStyle='rgba(9,24,40,.82)';g.fillRect(dx<0?X-w:X,y+dy-10,w,20)}g.fillStyle='#f6e3b4';g.textAlign=dx<0?'right':'left';g.fillText(s,x+dx+Math.sign(dx)*21,y+dy+4);g.globalAlpha=1};
 const cota=(A,B,s,al)=>{if(al<=.01)return;if(!loc(...A))return;const a=[R[0],R[1]];if(!loc(...B))return;const b=[R[0],R[1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*6,ny=(b[0]-a[0])/l*6;g.globalAlpha=al;g.strokeStyle=C2;g.lineWidth=1;g.beginPath();g.moveTo(...a);g.lineTo(...b);for(const q of[a,b]){g.moveTo(q[0]-nx,q[1]-ny);g.lineTo(q[0]+nx,q[1]+ny)}g.stroke();g.font='13px ui-monospace,Consolas,Menlo,monospace';g.fillStyle='#f6e3b4';g.textAlign='center';g.fillText(s,(a[0]+b[0])/2,(a[1]+b[1])/2+18);g.globalAlpha=1};
 const grila=(step,n,al,y)=>{if(al<=.005)return;g.lineWidth=1;for(const maj of[0,1]){g.strokeStyle=`rgba(120,185,235,${(maj?.30:.12)*al})`;g.beginPath();for(let i=-n;i<=n;i++){if((i%5===0)!==!!maj)continue;for(const k of[0,1]){let on=0;for(let j=-n;j<=n;j+=2){if(!pr(k?i*step:j*step,y,k?j*step:i*step)){on=0;continue}on?g.lineTo(R[0],R[1]):g.moveTo(R[0],R[1]);on=1}}}g.stroke()}};
 const FAN=[];
 function masina(a,al,tm){const c=D.car,I=c.inf,ex=1-S(.70,.86,a),fl=S(.80,1,a),off={car:.62*ex,gm:1.25*ex,int:.10*ex,pls:0},wo=.62*ex;
  // fețele: întâi abia vizibile, apoi vopsite
  const fa=al*Math.max(fl,.16*S(.62,.74,a));if(fa>.01){FAN.length=0;for(const k of['pls','car','gm']){const o=c[k],V=o.v,n=o.v.length/3,X=new Float32Array(n*3);for(let i=0;i<n;i++){const ok=loc(V[i*3]/100,V[i*3+1]/100+off[k],V[i*3+2]/100);X[i*3]=R[0];X[i*3+1]=R[1];X[i*3+2]=ok?R[2]:-1}
    for(let i=0;i<o.f.length;i++){const[p,q,r]=o.f[i],A=(X[q*3]-X[p*3])*(X[r*3+1]-X[p*3+1])-(X[r*3]-X[p*3])*(X[q*3+1]-X[p*3+1]);if(A>=0)continue;FAN.push([X[p*3+2]+X[q*3+2]+X[r*3+2],X[p*3],X[p*3+1],X[q*3],X[q*3+1],X[r*3],X[r*3+1],o.n[i],o.k[i]])}}
   for(const x of[1,-1])for(const z of[I.wz,-I.wz])roata(x,z,wo,fa);
   FAN.sort((p,q)=>q[0]-p[0]);const lx=.45,ly=.8,lz=.38;for(const f of FAN){if(f.w){f.w();continue}const n=f[7],nx=n[0]*ca+n[2]*sa,nz=n[2]*ca-n[0]*sa,li=.34+.60*Math.max(0,nx*lx+n[1]*ly+nz*lz)+.12*Math.max(0,-nx),sp=Math.pow(Math.max(0,nx*.2+n[1]*.9+nz*.4),18)*70,b=f[8]===0?[52,116,190]:f[8]===3?[34,48,62]:f[8]===5?[190,30,28]:f[8]===2||f[8]===4||f[8]===10?[205,212,218]:f[8]===6?[220,130,30]:[46,50,55];
    const lk=li*1.25,c0=cl(20+(b[0]*lk+sp-20)*fl,0,255),c1=cl(60+(b[1]*lk+sp-60)*fl,0,255),c2=cl(96+(b[2]*lk+sp-96)*fl,0,255);g.fillStyle=g.strokeStyle='rgba('+(c0|0)+','+(c1|0)+','+(c2|0)+','+fa+')';g.lineWidth=.7;g.beginPath();g.moveTo(f[1],f[2]);g.lineTo(f[3],f[4]);g.lineTo(f[5],f[6]);g.closePath();g.fill();if(fl>.5)g.stroke()}}
  // liniile fiecărui strat
  const str=(o,t0,t1,col,w,k)=>{const q=(a-t0)/(t1-t0);if(q<=0)return;g.strokeStyle=col;g.lineWidth=w;g.globalAlpha=al*k;g.beginPath();for(const l of o)linie(l,cl((q-l.s)/.33),loc,0,off[o.k]||0,0);g.stroke();g.globalAlpha=1};c.car.L.k='car';c.pls.L.k='pls';c.gm.L.k='gm';c.int.L.k='int';
  if(fl<1){const w0=S(.03,.17,a);if(w0>0)for(const x of[1,-1])for(const z of[I.wz,-I.wz]){g.strokeStyle=C1;g.lineWidth=1.1;g.globalAlpha=al*(1-fl);g.beginPath();for(const s of[-.1,.1])cerc(x*(I.wx+wo)+s,I.wr,z,I.wr,w0);cerc(x*(I.wx+wo)+x*.1,I.wr,z,I.wr*.66,w0);for(let i=0;i<5;i++){const t=i*1.2566+tm*.3;if(loc(x*(I.wx+wo+.1),I.wr+Math.sin(t)*I.wr*.15,z+Math.cos(t)*I.wr*.15)){g.moveTo(R[0],R[1]);const m=mix(.15,.66,w0);if(loc(x*(I.wx+wo+.1),I.wr+Math.sin(t)*I.wr*m,z+Math.cos(t)*I.wr*m))g.lineTo(R[0],R[1])}}g.stroke();if(ex>.05){g.setLineDash([4,4]);g.globalAlpha=al*.4*ex;g.beginPath();if(loc(x*I.wx*.5,I.wr,z)){g.moveTo(R[0],R[1]);if(loc(x*(I.wx+wo),I.wr,z))g.lineTo(R[0],R[1])}g.stroke();g.setLineDash([])}g.globalAlpha=1}
   str(c.pls.L,.10,.36,'#6fb4e6',.9,.85*(1-fl));str(c.int.L,.22,.48,'#7be0c0',.8,.75*(1-fl*1.3>0?1-fl*1.3:0));str(c.car.L,.36,.68,'#d6eeff',1.25,1-fl);str(c.gm.L,.54,.74,'#8fb8ff',1.1,1-fl);
   // planul de scanare
   const q=(a-.36)/.34;if(q>0&&q<1){const z=mix(I.z0,I.z1,q),P=[[-1.15,0],[1.15,0],[1.15,2.5],[-1.15,2.5]];g.beginPath();P.forEach((p,i)=>{if(loc(p[0],p[1],z))i?g.lineTo(R[0],R[1]):g.moveTo(R[0],R[1])});g.closePath();g.fillStyle=`rgba(120,200,255,${.07*al})`;g.strokeStyle=`rgba(150,215,255,${.55*al})`;g.lineWidth=1;g.fill();g.stroke()}}
  // cote și etichete
  const e=al*S(.16,.24,a)*(1-S(.88,.97,a)),L=(I.z1-I.z0).toFixed(2).replace('.',',')+' m';cota([1.35,0,I.z0],[1.35,0,I.z1],L,al*S(.08,.16,a)*(1-S(.9,1,a)));cota([-I.hw,0,I.z1+.45],[I.hw,0,I.z1+.45],(I.hw*2).toFixed(2).replace('.',',')+' m',al*S(.14,.22,a)*(1-S(.9,1,a)));
  const tag=(s,x,y,z,t,dx,dy)=>{if(loc(x,y,z))etic(s,R[0],R[1],e*S(t,t+.06,a)*(ex*.7+.3),dx,dy)},q=Math.min(W,H)/900;tag('Roți',I.wx+wo,I.wr*1.9,I.wz,.16,70*q,-54*q);tag('Șasiu și elemente',.5,.35,I.z0+.15,.26,-90*q,60*q);tag('Interior',0,.95+off.int,-.3,.36,-150*q,-6*q);tag('Caroserie',.3,1.05+off.car,1.5,.52,120*q,-70*q);tag('Geamuri',0,1.45+off.gm,.5,.64,90*q,-60*q)}
 const cerc=(x,y,z,r,q)=>{const n=26,m=Math.ceil(n*q);for(let i=0;i<=m;i++){const t=Math.min(i/n,q)*6.2832;if(!loc(x,y+Math.sin(t)*r,z+Math.cos(t)*r))return;i?g.lineTo(R[0],R[1]):g.moveTo(R[0],R[1])}};
 const roata=(x,z,wo,fa)=>{const I=D.car.inf,X=x*(I.wx+wo);if(!loc(X,I.wr,z))return;const d=R[2]*3-.35;const f=[d];f.w=()=>{const cer=(xx,r,c)=>{g.fillStyle=rgba(c,fa);g.beginPath();cerc(xx,I.wr,z,r,1);g.closePath();g.fill()};for(let s=-1;s<=1;s+=.25)cer(X-x*s*-.1,I.wr,[18,20,22]);cer(X+x*.105,I.wr*.68,[150,156,162]);g.strokeStyle=rgba([40,44,48],fa);g.lineWidth=2.4;g.beginPath();for(let i=0;i<5;i++){const t=i*1.2566+.63;if(loc(X+x*.108,I.wr+Math.sin(t)*I.wr*.16,z+Math.cos(t)*I.wr*.16)){g.moveTo(R[0],R[1]);if(loc(X+x*.108,I.wr+Math.sin(t)*I.wr*.64,z+Math.cos(t)*I.wr*.64))g.lineTo(R[0],R[1])}}g.stroke()};FAN.push(f)};
 function oras(b,al){const T=D.town,X=S(.16,.34,b)*(1-S(.87,.95,b)),fl=0,ys=30*X,yb=92*X,yt=158*X;
  // terenul
  if(fl>0){g.beginPath();for(let i=0;i<48;i++){const t=i/48*6.2832;if(pr(Math.sin(t)*248,-.2,Math.cos(t)*248))i?g.lineTo(R[0],R[1]):g.moveTo(R[0],R[1])}g.closePath();g.fillStyle=rgba([96,128,78],fl*al);g.fill()}
  // ramele straturilor, legate la colțuri
  if(X>.01){const K=[[-190,-190],[190,-190],[190,190],[-190,190]];g.lineWidth=1;for(const y of[0,ys,yb,yt]){g.strokeStyle=`rgba(150,210,255,${.28*X*al})`;g.beginPath();K.forEach((k,i)=>{if(pr(k[0],y,k[1]))i?g.lineTo(R[0],R[1]):g.moveTo(R[0],R[1])});g.closePath();g.stroke()}g.setLineDash([3,5]);g.beginPath();for(const k of K)if(pr(k[0],0,k[1])){g.moveTo(R[0],R[1]);if(pr(k[0],yt,k[1]))g.lineTo(R[0],R[1])}g.stroke();g.setLineDash([])}
  // străzile
  OY=ys;for(const s of T.s){const q=cl((b-s.d*.14)/.14);if(q<=0)continue;const m=Math.max(1,Math.round((s.n-1)*q));g.beginPath();let ok=0;for(let i=0;i<=m&&i<s.n;i++)if(pr(s.L[i*2],0,s.L[i*2+1])){ok?g.lineTo(R[0],R[1]):g.moveTo(R[0],R[1]);ok=1}for(let i=Math.min(m,s.n-1);i>=0;i--)if(pr(s.Q[i*2],0,s.Q[i*2+1]))g.lineTo(R[0],R[1]);g.closePath();g.fillStyle=rgba([mix(40,92,fl),mix(104,92,fl),mix(150,94,fl)],al*mix(.30,1,fl));g.fill();if(fl<1){g.strokeStyle=`rgba(154,214,255,${.75*al*(1-fl)})`;g.lineWidth=.9;g.stroke()}}
  // clădirile, de la cea mai îndepărtată
  OY=yb;const L=T.b;for(const o of L)o.q=(o.x-px)*fx+(o.z-pz)*fz;L.sort((p,q)=>q.q-p.q);for(const o of L){const q0=S(.14+o.d*.16,.24+o.d*.16,b);if(q0<=0)continue;const u=S(.28+o.d*.22,.46+o.d*.22,b),h=o.h*u,p=o.p,n=p.length/2,rc=o[1]?[[112,82,70],[96,74,66],[140,92,76]][o.r*3|0]:[[158,74,52],[134,62,48],[120,126,130],[92,98,96]][o.r*4|0],wc=o[1]?[232,218,192]:[246,238,220];
   const A=[],B=[];let bad=0;for(let i=0;i<n;i++){if(!pr(p[i*2],0,p[i*2+1])){bad=1;break}A.push(R[0],R[1]);pr(p[i*2],h,p[i*2+1]);B.push(R[0],R[1])}if(bad)continue;const ln=`rgba(176,224,255,${al*q0*mix(.85,0,fl)})`;
   if(u<=0){g.beginPath();for(let i=0;i<n;i++)i?g.lineTo(A[i*2],A[i*2+1]):g.moveTo(A[0],A[1]);g.closePath();g.strokeStyle=ln;g.lineWidth=.9;g.stroke();continue}
   for(let i=0;i<n;i++){const j=(i+1)%n;if((A[j*2]-A[i*2])*(B[i*2+1]-A[i*2+1])-(B[i*2]-A[i*2])*(A[j*2+1]-A[i*2+1])>=0){g.beginPath();g.moveTo(A[i*2],A[i*2+1]);g.lineTo(A[j*2],A[j*2+1]);g.lineTo(B[j*2],B[j*2+1]);g.lineTo(B[i*2],B[i*2+1]);g.closePath();const ex=p[j*2]-p[i*2],ez=p[j*2+1]-p[i*2+1],l=Math.hypot(ex,ez)||1,li=.62+.38*cl((ez*.6-ex*.75)/l+.2);g.fillStyle=rgba([mix(24,wc[0]*li,fl),mix(70,wc[1]*li,fl),mix(110,wc[2]*li,fl)],al*mix(.62,1,fl));g.fill();g.strokeStyle=ln;g.lineWidth=.8;if(fl<1)g.stroke();
     if(o[1]&&u>.6&&l>7){g.beginPath();const f=Math.round(o.h/2.85);for(let k=1;k<f;k++){const t=k/f;g.moveTo(mix(A[i*2],B[i*2],t),mix(A[i*2+1],B[i*2+1],t));g.lineTo(mix(A[j*2],B[j*2],t),mix(A[j*2+1],B[j*2+1],t))}g.strokeStyle=fl>.5?`rgba(70,80,92,${.55*al})`:`rgba(150,205,245,${.35*al*(u-.6)/.4})`;g.lineWidth=fl>.5?1.6:.6;g.stroke()}}}
   g.beginPath();for(let i=0;i<n;i++)i?g.lineTo(B[i*2],B[i*2+1]):g.moveTo(B[0],B[1]);g.closePath();g.fillStyle=rgba([mix(38,rc[0],fl),mix(98,rc[1],fl),mix(146,rc[2],fl)],al*mix(.72,1,fl));g.fill();if(fl<1){g.strokeStyle=ln;g.lineWidth=1;g.stroke()}}
  // copacii și stâlpii
  OY=yt;const ta=S(.40,.56,b);if(ta>0){g.lineWidth=.8;for(const t of T.p){const k=S(.40+t.d*.12,.50+t.d*.12,b);if(k<=0)continue;const x=t[0]/5,z=t[1]/5,h=(t[3]?8:4.6)*k;if(!pr(x,0,z))continue;const X0=R[0],Y0=R[1];if(!pr(x,h,z))continue;const r=F/R[2]*(t[3]?.3:1.9)*k;g.strokeStyle=t[3]?`rgba(240,200,110,${.8*al})`:`rgba(120,220,170,${.7*al})`;g.beginPath();g.moveTo(X0,Y0);g.lineTo(R[0],R[1]);g.stroke();g.beginPath();g.arc(R[0],R[1],r,0,7);if(t[3]){g.fillStyle=`rgba(250,215,130,${al})`;g.fill()}else{g.fillStyle=rgba([mix(50,62,fl),mix(150,112,fl),mix(120,48,fl)],al*mix(.35,1,fl));g.fill();if(fl<.6)g.stroke()}}}
  OY=0;
  // numele straturilor
  /* fiecare etichetă e prinsă de un loc anume din oraș și se mișcă odată cu el; locul se alege din nou doar dacă iese din imagine */
  const e=al*X,bun=(p,y)=>{OY=y;const o=pr(p[0],p[1],p[2])&&R[0]>W*.42&&R[0]<W-225&&R[1]>34&&R[1]<H-24;OY=0;return o},q=(s,k,y,t,P,ty)=>{const f=S(t,t+.05,b);if(f<=0||e<=.01)return;let a=AN[k];if(!a||!bun(a,y)){a=null;let m=1e9;for(const p of P()){if(!bun(p,y))continue;const d=Math.abs(R[0]-W*.80)*.6+Math.abs(R[1]-H*ty);if(d<m){m=d;a=[p[0],p[1],p[2]]}}AN[k]=a}if(a&&bun(a,y))etic(s,R[0],R[1],e*f,24,-22)};
  q('Teren','t',0,.10,()=>{const L=[];for(let x=-180;x<=180;x+=20)for(let z=-180;z<=180;z+=20)L.push([x,0,z]);return L},.80);q('Străzi: '+T.s.length,'s',ys,.18,()=>T.s.map(s=>{const i=s.n>>1;return[(s.L[i*2]+s.Q[i*2])/2,0,(s.L[i*2+1]+s.Q[i*2+1])/2]}),.62);q('Clădiri: '+T.b.length,'b',yb,.42,()=>T.b.map(o=>[o.x,o.h,o.z]),.42);q('Copaci și stâlpi: '+T.p.length,'p',yt,.46,()=>T.p.map(t=>[t[0]/5,t[3]?8:4.6,t[1]/5]),.22);
  const m=al*S(.05,.12,b)*(1-S(.92,1,b));if(m>0&&pr(0,1+ys,0)){const r=6+3*Math.sin(tl*4);g.globalAlpha=m;g.strokeStyle=C2;g.lineWidth=1.5;g.beginPath();g.arc(R[0],R[1],r,0,7);g.stroke();g.globalAlpha=1}}
 function pas(ms){raf(pas);if(!D||sent&&!nou)return;nou=0;ms=ms||Date.now();if(!t0){t0=ms;tl=0}const n=(ms-t0)/1000,dt=Math.min(.045,Math.max(0,n-tr0));tr0=n;tl+=dt;const T=fin?1:Math.min(.93,tgt),sp=fin?(v<.90?.8:.062):.13;v+=(fin?sp:cl((T-v)*1.6,0,sp))*dt;if(v>T)v=T;if(T-v<.004)v=T;
  g.setTransform(dp,0,0,dp,0,0);const bg=g.createRadialGradient(W*.64,H*.48,20,W*.64,H*.48,Math.max(W,H)*.75);bg.addColorStop(0,'#143352');bg.addColorStop(1,'#07121f');g.fillStyle=bg;g.fillRect(0,0,W,H);
  const a=cl(v/.42),z=S(.43,.55,v),b=cl((v-.46)/.54),d=Math.exp(mix(Math.log(mix(8.6,7.4,a)),Math.log(mix(520,b>.87?mix(560,500,S(.87,1,b)):560,b)),z)),az=D.town.a+(calm?.8:.75+tl*mix(.16,.07,z)),el=mix(.30,.58,z);cam(0,mix(1.0,46*S(.16,.34,b)*(1-S(.87,.95,b)),z),0,d,az,el);
  grila(.5,16,S(0,.05,v)*(1-S(.1,.6,z)),0);grila(20,12,z*(1-S(.9,1,b)),0);
  if(b>0)oras(b,1);if(z<.75)masina(a,1-S(.35,.75,z),tl);
  // chenarul planșei
  if(W/H>1){g.strokeStyle='rgba(150,205,245,.22)';g.lineWidth=1;const x=W-16,y=16;g.beginPath();for(const[X,Y,s,t]of[[x,y,-1,1],[x,H-16,-1,-1],[W*.36,y,1,1]]){g.moveTo(X+s*26,Y);g.lineTo(X,Y);g.lineTo(X,Y+t*26)}g.stroke()}
  if(fin&&v>=1&&!sent){sent=1;port.postMessage('gata'+az)}}}
/* legătura cu jocul */
const DES={ok:0,gata:0,p:0,cb:null};
{const po=$('poster'),c=document.createElement('canvas'),b=$('cad').textContent.trim();c.id='desen';po.append(c);const dim=()=>({w:innerWidth,h:innerHeight,dp:Math.min(devicePixelRatio||1,1.5)}),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;let w=null;
 const gata=e=>{if(/^gata/.test(e.data)){DES.az=parseFloat(e.data.slice(4));DES.fin=1;DES.cb&&DES.cb()}},aici=()=>{const v=$('desen')||c,c2=document.createElement('canvas'),p={postMessage:m=>gata({data:m})};c2.id='desen';v.replaceWith(c2);DES.w={postMessage:m=>p.onmessage({data:m}),terminate(){p.onmessage({data:{stop:1}})}};cadW(p,c2,f=>requestAnimationFrame(f));DES.w.postMessage({...dim(),calm,b,p:DES.p,fin:DES.f1})};
 // firul separat poate fi oprit de regulile paginii; atunci desenul merge aici
 try{const o=c.transferControlToOffscreen();w=new Worker(URL.createObjectURL(new Blob(['onmessage=e=>{const p={postMessage:m=>postMessage(m)};('+cadW+')(p,e.data.c,self.requestAnimationFrame?f=>requestAnimationFrame(f):f=>setTimeout(()=>f(performance.now()),30));onmessage=q=>p.onmessage(q);p.onmessage({data:e.data.d})}'],{type:'text/javascript'})));DES.w=w;w.onmessage=gata;w.onerror=e=>{e.preventDefault&&e.preventDefault();if(DES.w!==w)return;w.terminate();DES.loc=1;aici()};w.postMessage({c:o,d:{...dim(),calm,b}},[o])}
 catch(e){DES.loc=1;aici()}
 addEventListener('resize',()=>DES.w&&DES.w.postMessage(dim()));
 DES.pas=p=>{DES.p=p;if(DES.w)DES.w.postMessage({p})};
 // la final: desenul se termină, apoi se topește în imaginea jocului
 DES.sfarsit=()=>new Promise(ok=>{if(!DES.w||DES.fin)return ok();DES.cb=ok;DES.f1=1;DES.w.postMessage({fin:1});setTimeout(ok,4500)});
 DES.inchide=()=>{document.body.classList.remove('gol');setTimeout(()=>{if(DES.w){DES.w.terminate();DES.w=null}$('desen')&&$('desen').remove()},1500)}}
/* ================= JURNALUL =================
   Ține minte cât durează fiecare etapă, unde se blochează jocul, erorile și cadrele pe secundă. Se vede în Meniu, la Ajutor. */
const JN={L:[],t0:performance.now(),h:'',id:'',v:'24.12.2026 13:42',on:0,js:[],ms:[],nx:0,pr:0};
function jr(s){const t=(performance.now()-JN.t0)/1000;JN.L.push(t.toFixed(1).padStart(6)+' s  '+s);if(JN.L.length>420)JN.L.splice(60,40);JN.dirty=1}
const jrUnde=()=>car?' · la '+(car.x|0)+','+(car.z|0)+', '+Math.round(Math.hypot(car.vx,car.vz)*3.6)+' km/h':'';
function jrMem(){const i=renderer.info;return i.programs.length+' programe, '+i.memory.textures+' texturi, '+i.memory.geometries+' forme'}
{const n=navigator,b=(n.userAgentData&&n.userAgentData.brands||[]).map(q=>q.brand+' '+q.version).filter(q=>!/not.?a/i.test(q)).join(', ');JN.h='OZANA DRIVE, jurnal · versiunea '+JN.v+'\nPornit: '+new Date().toLocaleString('ro-RO')+'\nBrowser: '+(b||n.userAgent)+'\nProcesor: '+(n.hardwareConcurrency||'?')+' fire'+(n.deviceMemory?', memorie cel puțin '+n.deviceMemory+' GB':'')+'\nEcran: '+screen.width+'×'+screen.height+', scalare '+(devicePixelRatio||1)+', fereastră '+innerWidth+'×'+innerHeight+'\nPlaca video: '+(gpuN()||'necunoscută')+'\nWebGL: '+(renderer.capabilities.isWebGL2?2:1)+', pregătire în paralel: '+(renderer.getContext().getExtension('KHR_parallel_shader_compile')?'da':'nu');
 try{JN.vechi=localStorage.getItem('ozana-jurnal')||'';JN.id=localStorage.getItem('ozana-calc')||'';if(!JN.id)localStorage.setItem('ozana-calc',JN.id='calc-'+Math.random().toString(36).slice(2,8))}catch(_){}
 addEventListener('error',e=>jr('EROARE: '+(e.message||'fișier neîncărcat')+(e.filename?' ('+e.filename.split('/').pop().slice(0,30)+':'+e.lineno+')':'')));addEventListener('unhandledrejection',e=>jr('EROARE: '+(e.reason&&e.reason.message||e.reason)));
 const w=console.warn;console.warn=(...a)=>{jr('Avertisment: '+a.map(String).join(' ').slice(0,200));w.apply(console,a)};
 renderer.domElement.addEventListener('webglcontextlost',()=>{jr('EROARE: placa video a întrerupt jocul (context pierdut)');running=false}),renderer.domElement.addEventListener('webglcontextrestored',()=>{jr('Placa video a revenit, jocul se reîncarcă');location.reload()});document.addEventListener('visibilitychange',()=>{jr(document.hidden?'Fila a fost ascunsă':'Fila e din nou în față');JN.sar=1});
 try{new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.duration>180&&(PR.t||JN.on&&running&&e.duration>350))jr('Procesor ocupat '+Math.round(e.duration)+' ms'+(PR.t?' la „'+PR.t+'”':jrUnde()))}).observe({entryTypes:['longtask']})}catch(_){}}
/* la fiecare cadru: raw = de la cadrul trecut, js = cât a muncit procesorul */
function jrCadru(raw,js){if(JN.sar){JN.sar=0;JN.ms=[];JN.js=[];return}const i=renderer.info;if(!JN.on){JN.on=1;window._jn=1;JN.nx=performance.now()+10000;JN.pr=i.programs.length;JN.ge=i.memory.geometries;JN.tx=i.memory.textures;jr('Se conduce. '+jrMem())}
 if(raw>220&&raw<60000)jr('BLOCAJ '+Math.round(raw)+' ms (din care jocul '+Math.round(js)+' ms)'+jrUnde()+(i.programs.length!==JN.pr?', programe noi: '+(i.programs.length-JN.pr):'')+(i.memory.textures!==JN.tx?', texturi noi: '+(i.memory.textures-JN.tx):'')+(Math.abs(i.memory.geometries-JN.ge)>20?', forme noi: '+(i.memory.geometries-JN.ge):''));
 JN.pr=i.programs.length;JN.ge=i.memory.geometries;JN.tx=i.memory.textures;JN.ms.push(raw);JN.js.push(js);const n=performance.now();if(n<JN.nx||JN.ms.length<20)return;JN.nx=n+(JN.k=(JN.k||0)+1<8?10000:30000);const s=JN.ms.slice().sort((a,b)=>a-b),m=s.reduce((a,b)=>a+b,0)/s.length,j=JN.js.reduce((a,b)=>a+b,0)/JN.js.length;
 jr(Math.round(1000/m)+' cadre/s, cele mai slabe '+Math.round(1000/s[Math.floor(s.length*.98)])+', procesor '+j.toFixed(1)+' ms, '+i.render.calls+' desene, '+Math.round(i.render.triangles/1000)+' mii triunghiuri, '+Math.round(innerWidth*resNow)+'×'+Math.round(innerHeight*resNow)+(cap30()?', limitat la 30':'')+jrUnde());JN.ms=[];JN.js=[]}
const jrText=v=>JN.h+'\nSetări: grafică '+(opts.gp||'manuală')+', trafic '+opts.dens+', pietoni '+opts.pdens+', ora '+opts.ora+', '+['senin','ploaie','iarnă'][opts.vreme|0]+'\n'+(PR.s||'')+(DES.loc?'\nAnimația de pornire a mers pe firul principal':'')+'\n\n'+JN.L.join('\n')+(v&&JN.vechi?'\n\n======== SESIUNEA DINAINTE ========\n'+JN.vechi:'');
async function jrTrimite(){if(!JN.dirty||!window.claude||!claude.use)return;JN.dirty=0;try{const db=ED.db||JN.db||(JN.db=await claude.use('db'));if(db)await db.doc('jurnal/'+JN.id).set({la:new Date().toISOString(),text:jrText(true).slice(0,90000)});JN.tr=1}catch(e){JN.er=e.message}}
setInterval(()=>{if(!JN.dirty)return;try{localStorage.setItem('ozana-jurnal',jrText().slice(-60000))}catch(_){}},5000);setTimeout(()=>{jrTrimite();setInterval(jrTrimite,60000)},45000);
function jrArata(){const p=$('jrT');if(!p.hidden)p.textContent=jrText(true)}
$('jrV').onclick=()=>{const p=$('jrT');p.hidden=!p.hidden;$('jrV').textContent=p.hidden?'Arată jurnalul':'Ascunde jurnalul';jrArata()};
$('jrC').onclick=async()=>{const t=jrText(true);let ok=0;try{await navigator.clipboard.writeText(t);ok=1}catch(_){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch(_){}a.remove()}$('jrC').textContent=ok?'Copiat':'Nu s-a putut copia';if(!ok&&$('jrT').hidden)$('jrV').click();setTimeout(()=>$('jrC').textContent='Copiază jurnalul',2500)};
$('jrD').onclick=async()=>{const data=jrText(true),name='jurnal-ozana-drive.txt',dl=window.claude&&claude.use?await Promise.race([claude.use('downloads').catch(()=>null),new Promise(r=>setTimeout(()=>r(null),4000))]):null;if(dl){try{await dl.save({filename:name,data})}catch(_){}}else{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}};
if(window.claude&&claude.use)$('jrN').textContent+=' Aici, în artifact, o copie se salvează și online, în datele artifactului, ca să o poată citi Claude.';
/* ================= PLĂCI VIDEO MAI VECHI =================
   Se recunosc după nume; pentru ele jocul pornește cu mai puține modele și cu o grafică pe măsură. */
if(TELEFON&&!opts.gpAles&&opts.gpAuto!==1){preset('eco');opts.gauto=true;opts.gpAuto=1;setRes(Math.min(1.5,resNow));jr('Telefon sau tabletă: grafica pornește pe varianta ușoară')}
else if(GPUS&&!opts.gpAles&&opts.gpAuto!==1){preset('echil');Object.assign(opts,{gauto:true,gres:1,gfac:0,gsh:1,gcar:1,gveg:0,gpAuto:1});setRes(Math.min(.85,resNow));jr('Placă video mai veche: grafica a fost pusă pe o variantă ușoară')}
/* ---------- fișierele mașinilor rămân în browser, ca pornirea următoare să nu le mai descarce ---------- */
const AMP={"nc-alhambra":"872671a0","nc-exeo":"a2457367","nc-golf8":"56a56fd3","nc-hiace":"9add718c","nc-jetta":"f35f6ef5","nc-oct14":"81f28c40","nc-oct25":"dd9215dd","nc-octcombi":"b99ec7a6","nc-sq8":"51fcd5ac","nc-taigo":"ef5d9013","nc-tesla":"e281e4e1","nc-toledo":"7b9d850f","plin-a8":"fe58c233","plin-alhambra":"1c1d2292","plin-audi":"510f7657","plin-duster":"2825cc03","plin-exeo":"d8a8dd6a","plin-golf4":"50960798","plin-golf8":"6b123efc","plin-hiace":"81b27a62","plin-jetta":"33d03a15","plin-logan":"9926ec8c","plin-oct14":"57db654a","plin-oct25":"82651fd1","plin-octcombi":"99b68c4e","plin-sandero":"faab24fd","plin-sq8":"2d74bfdc","plin-taigo":"a164f824","plin-tesla":"048cca09","plin-toledo":"1dbbd6e5","trafic-a8":"a8978634","trafic-audi":"bb76fe8b","trafic-duster":"94f5d85a","trafic-golf4":"1c7407b3","trafic-logan":"90fa3466","trafic-sandero":"35233fba"};
function mag(mode,fn){return new Promise((ok,no)=>{const q=indexedDB.open('ozana-masini',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onerror=()=>no(q.error);q.onsuccess=()=>{const d=q.result,r=fn(d.transaction('f',mode).objectStore('f'));r.onsuccess=()=>{ok(r.result);d.close()};r.onerror=()=>{no(r.error);d.close()}}})}
const JSN={mem:0,net:0};
async function dinMag(f){const k=AMP[f];if(!k||!/^https?:$/.test(location.protocol))return false;const pune=t=>{const i=t.indexOf('('),j=t.lastIndexOf(')');masini.adauga(JSON.parse(t.slice(i+1,j)))};
 try{const v=await mag('readonly',o=>o.get(f));if(v&&v.k===k){pune(v.t);JSN.mem++;return true}}catch(_){}
 try{const r=await fetch('masini/'+f+'.js');if(!r.ok)return false;const t=await r.text();if(!/^masini\.adauga\(/.test(t))return false;pune(t);JSN.net++;mag('readwrite',o=>o.put({k,t},f)).catch(()=>{});return true}catch(_){return false}}
/* ================= ÎNCĂLZIREA PLĂCII VIDEO =================
   Tot ce există în oraș se desenează o dată, pe rând, într-o imagine de câțiva pixeli, cât încă se vede animația de pornire.
   Altfel, placa video ar face totul la primul cadru, iar jocul ar sta înghețat. */
/* mostre din materialele care apar abia în misiuni, ca placa video să le aibă gata */
function probeMat(){const g=new THREE.Group(),B=new THREE.BoxGeometry(.1,.1,.1),V=B.clone();V.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(72).fill(1),3));const T=taxiFace();for(const[ge,k,o]of[[V,'n',{vertexColors:true}],[V,'n',{vertexColors:true,side:THREE.DoubleSide}],[B,'n',{}],[B,'veh',{}],[B,'veh',{map:T,emissiveMap:T}],[V,'veh',{vertexColors:true}],[B,'ground',{map:T,transparent:true}],[B,'sign',{map:T}],[B,'',{}]])g.add(new THREE.Mesh(ge,atm(new THREE.MeshLambertMaterial(o),k)));for(const[ge,k,o]of[[V,'n',{vertexColors:true}],[B,'ground',{map:T,transparent:true}],[B,'n',{map:T}]])g.add(new THREE.InstancedMesh(ge,atm(new THREE.MeshLambertMaterial(o),k),1));for(const o of[{},{fog:false}])g.add(new THREE.Mesh(B,atm(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,side:THREE.DoubleSide,...o}),'none')));g.add(new THREE.Mesh(V,atm(new THREE.MeshLambertMaterial({vertexColors:true,map:T,side:THREE.DoubleSide}),'n')));scene.add(g);return g}
/* ================= UȘI CARE SE DESCHID LA MAȘINILE DIN TRAFIC =================
   Cât ușa e deschisă, mașina se desenează separat: caroseria fără ușă, ușa pe balamale și un interior simplu. */
const USA={k:{},S:[]};
function usaKit(ty){let K=USA.k[ty];if(K&&K.s===scene&&K.src===vehMesh[ty])return K;const t=VT[ty],src=vehMesh[ty],g=new THREE.BufferGeometry();for(const k in src.geometry.attributes){const a=src.geometry.attributes[k];if(!a.isInstancedBufferAttribute)g.setAttribute(k,a)}g.setIndex(src.geometry.index);
 for(const k of['dent','st'])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(4),4));g.setAttribute('pn',new THREE.InstancedBufferAttribute(new Float32Array(1),1));
 const zf=t.wz[0]-.44,zb=zf-1.02,u={uU:{value:1},uA:{value:new THREE.Vector4(zb,zf,t.flo(0)+.10,t.top(-.1)-.06)},uB:{value:new THREE.Vector2(t.hw*.5,(t.belt?t.belt(.4):.9)-.03)}},mk=d=>{const m=vehMaterial(t),f=m.onBeforeCompile,c=m.customProgramCacheKey();m.onBeforeCompile=s=>{f(s);Object.assign(s.uniforms,u);s.fragmentShader=s.fragmentShader.replace('bool gl=K==3.;','bool gl=K==3.;{float us=max(0.,(y-uB.y)/(uA.w-uB.y));bool ud=vO.x*uU>uB.x&&z>uA.x&&z<uA.y-(y>uB.y?.16:0.)-us*.72&&y>uA.z&&y<uA.w;if('+(d?'!':'')+'ud)discard;}').replace('void main()','uniform float uU;uniform vec4 uA;uniform vec2 uB;\nvoid main()');if(d)s.fragmentShader=s.fragmentShader.replace(/\}\s*$/,'if(!gl_FrontFacing)gl_FragColor.rgb=vec3(.030,.032,.035)+gl_FragColor.rgb*.10;}')};m.customProgramCacheKey=()=>c+'usa'+(d?1:0);const q=new THREE.InstancedMesh(g,m,1);q.setColorAt(0,new THREE.Color(1,1,1));q.frustumCulled=false;q.visible=false;q.castShadow=!d;scene.add(q);return q};
 const B=(x,y,z,a,b,c)=>new THREE.BoxGeometry(a,b,c).translate(x,y,z),yb=t.flo(0)+.12,w=t.hw,L=[[B(0,yb,0,w*1.5,.04,2.2),'#1b1c1e'],[B(0,yb+.26,zf+.04,w*1.7,.52,.07),'#17181a'],[B(0,yb+.44,zf-.12,w*1.5,.14,.3),'#202226']];for(const s of[1,-1])L.push([B(s*.36,yb+.22,-.02,.46,.2,.5),'#2a2c30'],[B(s*.36,yb+.55,-.28,.44,.62,.12),'#2a2c30'],[B(s*w*.9,yb+.25,0,.02,.5,1.2),'#202225']);
 const c=new THREE.Mesh(mergeGeo(L),atm(new THREE.MeshLambertMaterial({vertexColors:true}),'veh'));c.matrixAutoUpdate=false;c.frustumCulled=false;c.visible=false;scene.add(c);
 return USA.k[ty]=K={s:scene,src,u,b:mk(0),d:mk(1),c,h:{x:w-.03,z:zf}}}
const ZEROM=new THREE.Matrix4().makeScale(0,0,0),UM=new THREE.Matrix4(),UN=new THREE.Matrix4();
function usaDraw(o,M,blink){if(!o.ud||!o.t.real)return false;const K=usaKit(o.ty);if(K.f===renderer.info.render.frame+1)return false;K.f=renderer.info.render.frame+1;const s=o.ud.s;K.u.uU.value=s;K.b.setMatrixAt(0,M);K.c.matrix.copy(M);K.c.matrixWorldNeedsUpdate=true;
 UM.makeRotationY(-s*o.ud.a).setPosition(s*K.h.x,0,K.h.z).multiply(UN.makeTranslation(-s*K.h.x,0,-K.h.z)).premultiply(M);K.d.setMatrixAt(0,UM);
 for(const q of[K.b,K.d]){q.setColorAt(0,colDe(o));q.visible=true;q.instanceMatrix.needsUpdate=q.instanceColor.needsUpdate=true}K.c.visible=true;const g=K.b.geometry.attributes;g.dent.setXYZW(0,...o.dent);g.pn.setX(0,polE(o)?127:o.pn);g.st.setXYZW(0,o.brake,o.bl*blink,o.br*blink,o.on);g.dent.needsUpdate=g.pn.needsUpdate=g.st.needsUpdate=true;return true}
function usaCurat(){if(BUSM.b){BUSM.b.visible=BUSM.G0.visible=false;BUSM.on=0}for(const k in USA.k){const K=USA.k[k];K.b.visible=K.d.visible=K.c.visible=false;K.f=0}}
function usaStep(dt){for(let i=USA.S.length-1;i>=0;i--){const o=USA.S[i],u=o.ud;if(!u){USA.S.splice(i,1);continue}u.a+=clamp(u.w-u.a,-3.2*dt,2.4*dt);if(!u.w&&u.a<.01){o.ud=null;USA.S.splice(i,1);if(Math.hypot(o.x-car.x,o.z-car.z)<60)thump(4)}}
 if(carU.winU){const w=WIN;w.a+=clamp(w.w-w.a,-.55*dt,.55*dt);carU.winU.value=w.a}}
const usaD=(o,s,v)=>{if(v){if(!o.ud){o.ud={s,a:.012,w:1.12};USA.S.push(o)}o.ud.s=s;o.ud.w=1.12;burst(900,.25,.07)}else if(o.ud)o.ud.w=0};
/* inscripția de pe ușă se rotește odată cu ea */
const DECM={};function decalUsa(g,o){const K=o.ud&&USA.k[o.ty];if(!g.m0){g.m0=g.children.find(m=>m.material&&m.material.map);g.mt0=g.m0.material}if(!K||K.s!==scene){if(g.md)g.md.visible=false;g.m0.material=g.mt0;return}
 const mk=d=>{const k=g.key+d;if(DECM[k]&&DECM[k].K===K)return DECM[k].m;const m=g.mt0.clone();m.onBeforeCompile=s=>{Object.assign(s.uniforms,K.u);s.vertexShader='varying vec3 vPd;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPd=position;');s.fragmentShader='varying vec3 vPd;uniform float uU;uniform vec4 uA;\n'+s.fragmentShader.replace('#include <map_fragment>','bool ud=vPd.x*uU>0.&&vPd.z>uA.x&&vPd.z<uA.y;if('+(d?'!':'')+'ud)discard;\n#include <map_fragment>')};m.customProgramCacheKey=()=>'decu'+d;atm(m,'veh');DECM[k]={K,m};return m};
 if(!g.md){g.md=new THREE.Mesh(g.m0.geometry,mk(1));g.md.frustumCulled=false;g.md.matrixAutoUpdate=false;g.add(g.md)}g.md.material=mk(1);g.md.visible=true;g.m0.material=mk(0);const s=o.ud.s;g.md.matrix.makeRotationY(-s*o.ud.a).setPosition(s*K.h.x,0,K.h.z).multiply(UN.makeTranslation(-s*K.h.x,0,-K.h.z));g.md.matrixWorldNeedsUpdate=true}
/* omul coboară: deschide ușa, iese, face un pas în spate și o închide */
const usaP=(o,s,z)=>toWorld(o,{x:s*(o.t.hw+.62),z:z===undefined?-.05:z});
function iese(o,s,look,ex,cb){usaD(o,s,1);const w=toWorld(o,{x:s*.36,z:0}),p=actor(w.x,w.z,o.a,look,{low:1,mod:0,...ex});p.t0=-.55;p.sit={out:1,a:usaP(o,s),b:w,dir:o.a+s*Math.PI/2,done:()=>{p.path=[usaP(o,s,-.95)];p.cb=()=>{usaD(o,s,0);p.wait=.35;p.after=()=>cb(p)}}};return p}
function intra(p,o,s,cb){p.look=null;p.do=null;p.path=(p.path||[]).concat([usaP(o,s,-.95)]);p.cb=()=>{usaD(o,s,1);p.wait=.5;p.after=()=>{p.path=[usaP(o,s)];p.cb=()=>{p.t0=0;p.sit={a:{x:p.x,z:p.z},b:toWorld(o,{x:s*.36,z:0}),dir:o.a,done:()=>{actGone(p);usaD(o,s,0);cb&&setTimeout(()=>cb(),running?500:0)}}}}}}
/* geamul șoferului nostru */
const WIN={a:0,w:0};
/* partea pe care e loc de coborât */
const latura=(o,x)=>{const l=s=>!inBuilding(toWorld(o,{x:s*(o.t.hw+.6),z:0}))&&!inBuilding(toWorld(o,{x:s*(o.t.hw+1),z:-.9}));return l(x||1)?x||1:-(x||1)};
/* ================= LA POMPĂ =================
   Vine un angajat: ia furtunul, deschide capacul, alimentează zece secunde, închide, pune furtunul la loc și pleacă. */
const POMPE=[-2.6,3,8.8,14.4].map((u,i)=>u+(i%2?1.25:-1.25));
/* șase oameni ai stației, trei femei și trei bărbați, inventați */
const MOLO=[['f','#7a4a2c','#e0b494',.95],['fs','#8a8580','#dfae8d',.94],['f','#1b1512','#d59f7e',.98],['m','#2a1c12','#e0b08c',1.0],['mb','#8a8580','#dcab88',.98],['m','#5a3a1e','#e8bd9f',1.03]];
const FS={st:0,p:null,s:1,t:0};
function pompaL(){let b=null,d=5.4;for(const w of POMPE){const q=molP(w,4.7),e=Math.hypot(q.x-car.x,q.z-car.z);if(e<d){d=e;b={w,...q}}}return b}
/* capacul rezervorului: pe aripa din spate, pe partea dinspre pompă */
function capac(s){const hl=CAR.t?CAR.t.hl:2.2,z=-hl*.60,y=CAR.t&&CAR.t.belt?CAR.t.belt(0)-.13:.86;let x=CAR.t?CAR.t.hw-.05:.9;try{const f=fataX(CAR.vt!==undefined?CAR.vt:REAL[carKey()]);const v=f(y,z);if(v>.5)x=v}catch(_){}return{x:s*x,y,z}}
function capacPune(s){capacIa();const c=capac(s),g=new THREE.Group(),mt=atm(new THREE.MeshLambertMaterial({vertexColors:true}),'veh'),D=(r,x,col)=>{const q=new THREE.CylinderGeometry(r,r,.012,20);q.rotateZ(Math.PI/2);q.translate(x,0,0);return[q,col]},a=new THREE.Mesh(mergeGeo([D(.085,0,'#15171a'),D(.04,.008,'#2c3036')]),mt),h=new THREE.Group(),b=new THREE.Mesh(mergeGeo([D(.088,0,'#'+C(paintHex()).convertLinearToSRGB().getHexString())]),mt),k=new THREE.Mesh(mergeGeo([[new THREE.CylinderGeometry(.034,.034,.03,14).rotateZ(Math.PI/2),'#111315']]),mt);
 b.position.z=-.088;h.position.set(s*.014,0,.088);h.add(b);k.position.set(s*.03,0,0);g.add(a,h,k);g.position.set(c.x+s*.006,c.y,c.z);g.h=h;g.k=k;g.s=s;g.c=c;g.w=0;g.o=0;carMesh.susp.add(g);FS.cap=g;return g}
function capacIa(){if(FS.cap){FS.cap.parent&&FS.cap.parent.remove(FS.cap);FS.cap.traverse(o=>{if(o.isMesh)o.geometry.dispose()});FS.cap=null}}
function furtunIa(){if(FS.h){scene.remove(FS.h);FS.h.geometry.dispose();FS.h=null}if(FS.n)FS.n.visible=false}
/* furtunul atârnă între pompă și pistol */
function furtunDraw(){const cp=FS.cap;if(cp){cp.o+=clamp(cp.w-cp.o,-.06,.06);cp.h.rotation.y=cp.s*2.1*cp.o;cp.k.visible=cp.o<.55}
 if(!FS.on||!FS.a){furtunIa();return}const a=FS.a;let b;if(FS.inn&&cp){const q=toWorld(car,{x:cp.c.x+cp.s*.16,z:cp.c.z});b=[q.x,car.gy+car.y+cp.c.y+.02,q.z]}else if(FS.p){const p=FS.p,s=Math.sin(p.a),c=Math.cos(p.a);b=[p.x+s*.30-c*.22,G(p.x,p.z)+.92,p.z+c*.30+s*.22]}else return furtunIa();
 const d=Math.hypot(b[0]-a[0],b[2]-a[2]),low=Math.max(G(a[0],a[2])+.05,Math.min(a[1],b[1])-.75),P=[a,[a[0]+(b[0]-a[0])*.18,low+.22,a[2]+(b[2]-a[2])*.18],[a[0]+(b[0]-a[0])*.5,low,a[2]+(b[2]-a[2])*.5],[a[0]+(b[0]-a[0])*.86,Math.max(low,b[1]-.35),a[2]+(b[2]-a[2])*.86],b].map(q=>new THREE.Vector3(...q)),g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),22,.019,6);
 if(!FS.h){FS.h=new THREE.Mesh(g,FS.mh=FS.mh||atm(new THREE.MeshLambertMaterial({color:C('#15171a')}),'veh'));FS.h.frustumCulled=false;scene.add(FS.h)}else{FS.h.geometry.dispose();FS.h.geometry=g}
 if(!FS.n||FS.n.parent!==scene){const q=[[new THREE.CylinderGeometry(.014,.018,.2,10).rotateX(Math.PI/2).translate(0,.0,.10),'#b9bdc0'],[new THREE.BoxGeometry(.05,.13,.10).translate(0,-.03,-.03),FS.ev?'#1f2327':'#1d8a45'],[new THREE.BoxGeometry(.03,.02,.14).translate(0,-.10,.0),'#2a2d31']];FS.n=new THREE.Mesh(mergeGeo(q),atm(new THREE.MeshLambertMaterial({vertexColors:true}),'veh'));FS.n.frustumCulled=false;scene.add(FS.n)}
 FS.n.visible=true;FS.n.position.set(...b);FS.n.rotation.y=FS.inn&&cp?car.a-cp.s*Math.PI/2:FS.p.a}
/* drumul angajatului: printre insule, nu prin pompe */
const molGol=u=>[.2,5.9,11.6].sort((a,b)=>Math.abs(a-u)-Math.abs(b-u))[0];
const molUV=q=>{const x=q.x-MOLA.x,z=q.z-MOLA.z;return{u:x*MOLT.x+z*MOLT.z,v:-x*MOLT.z+z*MOLT.x}};
function molDrum(p,to){const a=molUV(p),b=molUV(to),L=[];if((a.v-4.7)*(b.v-4.7)<0||Math.abs(a.v-4.7)<.9&&Math.abs(b.v-4.7)<.9){const g=molGol((a.u+b.u)/2);L.push(molP(g,a.v<4.7?3.4:6),molP(g,b.v<4.7?3.4:6))}return L.concat([to])}
function langaMasina(p,s,z){return around(p,{x:s*((CAR.t?CAR.t.hw:.95)+.5),z},s)}
function plinStart(){const P=pompaL();if(!P||FS.st)return;const f0=FUEL(),l=toLocal(car,P),s=l.x>=0?1:-1,back=molUV(car).v<4.7,face=molP(P.w,back?3.72:5.68),d0=molP(molGol(P.w),.75);const k=MOLO[Math.random()*6|0];
 const p=actor(d0.x,d0.z,Math.atan2(-MOLT.z,MOLT.x),{skin:C(k[2]),top:C('#1d7a3f'),leg:C('#23272c'),hair:C(k[1]),k:k[0],h:k[3],iS:[0,opts.vreme===2?1.93:.62,.2,k[0]==='fs'?2:k[0]==='f'?0:1]},{v:1.75,mod:0});Object.assign(FS,{st:1,p,s,f0,L:Math.max(1,Math.round((1-f0)*50)),x0:car.x,z0:car.z,ev:0});const g=capacPune(s),pp=molP(P.w,back?4.38:5.02);
 const pas=(L,cb)=>{p.look=null;p.do=null;p.path=L;p.cb=cb},sta=(q,t,cb,d)=>{p.look=q;p.do=d||null;p.wait=t;p.after=cb};
 pas(molDrum(p,face),()=>sta(P,1.1,()=>{FS.a=[pp.x,G(pp.x,pp.z)+1.2,pp.z];FS.on=1;FS.st=2;burst(700,.3,.08);const q=langaMasina(p,s,g.c.z);pas(q,()=>{const c=toWorld(car,g.c);g.w=1;sta(c,1.3,()=>{FS.inn=1;FS.st=3;FS.t=0;FS.blk=1;burst(500,.35,.08);sta(c,10,()=>{FS.inn=0;FS.st=4;g.w=0;opts.comb=1;plata(FS.L*7,FS.L+' litri de combustibil');sta(c,1.2,()=>{FS.blk=0;pas(langaMasina(p,s,g.c.z).slice(0,0).concat(molDrum(p,face)),()=>sta(P,.8,()=>{FS.on=0;FS.st=5;burst(700,.3,.08);capacIa();pas(molDrum(p,d0),()=>{actGone(p);if(FS.p===p){FS.p=null;FS.st=0}})}))},null)},'alim')},'mana0')})}))}
function plinStop(){FS.on=FS.inn=FS.blk=0;FS.st=0;capacIa();furtunIa();if(FS.p){const p=FS.p;FS.p=null;if(peds.includes(p)){p.wait=0;p.after=null;p.cb=null;p.do=null;actFree(p)}}}
function plinStep(dt){if(!FS.st)return;if(FS.st===3){FS.t+=dt;opts.comb=clamp(FS.f0+(1-FS.f0)*FS.t/10,FS.f0,1);if(FS.ev&&FS.t>=10){FS.st=0;FS.inn=FS.on=FS.blk=0;capacIa();opts.comb=1;plata(FS.L*2,'încărcare completă')}}
 if(FS.ev)return;if(FS.st<5&&Math.hypot(car.x-FS.x0,car.z-FS.z0)>1.6||!peds.includes(FS.p)||car.sink){if(FS.st<4)note('Alimentarea s-a oprit');plinStop()}}
const plinText=()=>FS.ev?'Se încarcă… '+Math.round(FUEL()*100)+'%':['','Angajatul stației vine la pompă','Se deschide capacul rezervorului','Se alimentează… '+Math.round(FS.L*clamp(FS.t/10,0,1))+' din '+FS.L+' litri','Se închide capacul','Plinul e gata. Drum bun!'][FS.st];
/* ---------- mașinile electrice: stațiile puse în editor; până atunci, parcările de la Lidl și Kaufland ---------- */
function evLoc(){let b=null,d=1e9;for(const q of HM.evs||[]){const e=Math.hypot(q.x-car.x,q.z-car.z);if(e<d){d=e;b={x:q.x,z:q.z,st:1}}}if(b)return{...b,d};if(VN.evz===undefined||VN.evh!==current){VN.evh=current;VN.evz=[];for(const w of current.ways)if(w.t.building&&/lidl|kaufland/i.test(w.t.name||'')){let x=0,z=0;for(const p of w.g){x+=p.x/w.g.length;z+=p.z/w.g.length}const h=hard.filter(h=>h.tg&&Math.hypot((h.x0+h.x1)/2-x,(h.z0+h.z1)/2-z)<130).sort((a,b)=>(b.x1-b.x0)*(b.z1-b.z0)-(a.x1-a.x0)*(a.z1-a.z0))[0];if(h)VN.evz.push({x:(h.x0+h.x1)/2,z:(h.z0+h.z1)/2,h})}}
 for(const q of VN.evz){const i=inside(car,q.h),e=i?0:Math.hypot(q.x-car.x,q.z-car.z);if(e<d){d=e;b=q}}return b&&{x:b.x,z:b.z,st:0,d}}
function evStart(E){const l=toLocal(car,E),s=E.st?l.x>=0?1:-1:1,g=capacPune(s);g.w=1;Object.assign(FS,{st:3,ev:1,p:null,s,t:0,f0:FUEL(),L:Math.max(1,Math.round((1-FUEL())*60)),x0:car.x,z0:car.z,blk:1,inn:1,on:E.st?1:0,a:E.st?[E.x,G(E.x,E.z)+.95,E.z]:null});burst(500,.35,.08)}
/* ================= CANISTRA =================
   Un șofer obișnuit vine cu mașina lui, coboară, ia canistra din portbagaj, toarnă și pleacă. */
const CAN={o:null,t:0,st:0};
function trimite(min,max,ty,col,ex){let P=null,B=null;const N=net.lanes.filter(l=>l.c>=1&&nearBox(l,car,max+30));for(let i=0,f=0;i<600&&!P&&f<30&&N.length;i++){const l=N[Math.random()*N.length|0],q=pos(l,l.len/2),d=Math.hypot(q.x-car.x,q.z-car.z);if(d<min||d>max||i<360&&sees(q,220))continue;f++;const r=findRoute(q,Math.atan2(q.dx,q.dz),car);if(!r)continue;if(r.P.len<max*1.6)P=r.P;else if(!B||r.P.len<B.len)B=r.P}P=P||B;if(!P)return null;const q=pos(P,0),o=Object.assign(newVeh(q.x,q.z,Math.atan2(q.dx,q.dz),ty),{taxi:0,col:C(col),path:PD,P,ps:0,s:0,v:9,id:Math.random(),on:1,elv:1,...ex});npc.push(o);crewLoc(o);return o}
function canCheama(){const L=['logan','sandero','duster','golf4','octcombi'].filter(k=>REAL[k]!==undefined),o=trimite(60,240,REAL[L[Math.random()*L.length|0]],['#8d9296','#6b1a1e','#1f3358','#dcdddd'][Math.random()*4|0],{drv:canDrive});CAN.o=o;CAN.st=1;CAN.t=0;CAN.x=car.x;CAN.z=car.z;if(o)note('Un șofer vine cu o canistră')}
function canGata(){opts.comb=Math.max(opts.comb,.12);plata(60,EVC()?'încărcare la fața locului':'canistră adusă la fața locului');CAN.st=5}
function canStep(dt){if(!CAN.st)return;CAN.t+=dt;const o=CAN.o;if(!o||npc.indexOf(o)<0){if(CAN.st<5&&CAN.t>9){canGata();capacIa()}if(CAN.st===5)CAN.st=0;return}
 if(CAN.st<5&&!o.pleaca&&Math.hypot(car.x-CAN.x,car.z-CAN.z)>6){CAN.st=0;capacIa();if(o.om0){actGone(o.om0);usaD(o,1,0)}canPleaca(o);note('Mașina s-a mutat; ajutorul a plecat')}
 if(CAN.st===1&&CAN.t>75&&!o.sosit){npc.splice(npc.indexOf(o),1);CAN.o=null}}
function canPleaca(o){const l=net.lanes[Math.random()*net.lanes.length|0],r=findRoute(o,o.a,pos(l,l.len/2));o.bl=o.br=0;crewOb(o,0);if(r){o.P=r.P;o.ps=0}o.pleaca=1}
function canDrive(o,dt){const d=Math.hypot(o.x-car.x,o.z-car.z);if(o.pleaca){if(o.ps>o.P.len-6||d>170){const i=npc.indexOf(o);if(i>=0)npc.splice(i,1);return}drive(o,dt,11,.9,2.2);return}
 if(o.sosit){o.v=Math.max(0,o.v-8*dt);o.bl=o.br=1;if(!o.jos&&o.v<.1){o.jos=1;canOm(o)}return}
 const rem=o.P.len-o.ps-(o.inapoi||0);o.st0=o.v<.4?(o.st0||0)+dt:0;if(rem<.8||o.st0>6&&d<32){o.sosit=1;crewOb(o,1);return}drive(o,dt,Math.min(12,Math.sqrt(5*Math.max(.4,rem))),.9,2.6)}
function canOm(o){CAN.st=2;const s=latura(o,1),R=rndLook();o.om0=iese(o,s,{...R,k:'m',iS:[1,1.93,.4,1]},{v:1.55},p=>{const tr=toWorld(o,{x:0,z:-o.t.hl-.45}),pas=(L,cb)=>{p.look=null;p.path=L;p.cb=cb},sta=(q,t,d,cb)=>{p.look=q;p.do=d;p.wait=t;p.after=cb};
  pas([toWorld(o,{x:s*(o.t.hw+.6),z:-o.t.hl-.45}),tr],()=>sta(o,1.4,'apleaca',()=>{CAN.st=3;p.do='canistra';const l=toLocal(car,p),e=l.x>=0?1:-1,g=capacPune(e);pas([toWorld(o,{x:s*(o.t.hw+.6),z:-o.t.hl-.45}),toWorld(o,{x:s*(o.t.hw+.6),z:o.t.hl+.3})].filter(q=>Math.abs(toLocal(car,q).x)>1||Math.abs(toLocal(car,q).z)>2.6).concat(langaMasina(p,e,g.c.z).slice(-1)),()=>{const c=toWorld(car,g.c);g.w=1;CAN.st=4;sta(c,.9,'canistra',()=>sta(c,6,'toarna',()=>{canGata();g.w=0;sta(c,.9,'canistra',()=>{pas([toWorld(o,{x:s*(o.t.hw+.6),z:o.t.hl+.3}),toWorld(o,{x:s*(o.t.hw+.6),z:-o.t.hl-.45}),tr],()=>{sta(o,1.2,'apleaca',()=>{capacIa();p.path=[toWorld(o,{x:s*(o.t.hw+.6),z:-o.t.hl-.45})];intra(p,o,s,()=>{o.om0=null;canPleaca(o)})})})})}))})}))})}
const canText=()=>CAN.st===1?CAN.o?'Vine cineva cu o canistră, e la '+Math.round(Math.hypot(CAN.o.x-car.x,CAN.o.z-car.z)/10)*10+' m':'Vine cineva cu o canistră':CAN.st===4?'Se toarnă din canistră…':'Șoferul aduce canistra';
/* ================= REPARAREA =================
   Mașina se ridică puțin, tabla se îndreaptă, roțile revin la locul lor, apoi coboară. */
const REP={on:0,t:0,T:2.5,q:null,cb:null};
function repStart(cb){REP.on=1;REP.t=0;REP.cb=cb;REP.n=0;REP.q=carParts.map(q=>({q,p:q.m.geometry.attributes.position.array.slice(),d:q.m.geometry.attributes.dmg.array.slice()}));REP.w=wheels.map(w=>({w,p:w.pivot.position.clone(),toe:w.toe,cam:w.camber,off:w.off}));REP.y=car.y;REP.pt=car.pitch;REP.ro=car.roll;REP.sh=carU.shock.value;REP.hl=car.health;car.vx=car.vz=car.r=car.fwd=0;car.gas=0;CC.on=0;$('msg').style.display='none'}
function repStep(dt){const c=car,R=REP;R.t+=dt;const u=Math.min(1,R.t/R.T),k=sat((u-.18)/.62),e=k*k*(3-2*k),h=u<.18?u/.18:u>.82?(1-u)/.18:1,hs=h*h*(3-2*h);c.y=R.y*(1-hs)+.20*hs;c.pitch=R.pt*(1-Math.min(1,u*5));c.roll=R.ro*(1-Math.min(1,u*5));c.fire=0;
 for(const o of R.q){const a=o.q.m.geometry.attributes,P=a.position.array,O=o.q.o,D=a.dmg.array;for(let i=0;i<P.length;i++)P[i]=o.p[i]+(O[i]-o.p[i])*e;for(let i=0;i<D.length;i++)D[i]=o.d[i]*(1-e);a.position.needsUpdate=a.dmg.needsUpdate=true}
 for(const o of R.w){o.w.pivot.position.x=o.p.x+(o.w.base.x-o.p.x)*e;o.w.pivot.position.z=o.p.z+(o.w.base.z-o.p.z)*e;o.w.toe=o.toe*(1-e);o.w.camber=o.cam*(1-e);if(o.off&&e>.35){o.w.off=false;o.w.pivot.visible=true}o.w.u=.17*hs}
 carU.shock.value=R.sh*(1-e);if(e>.5)carU.dead.value=0;
 if((R.n-=dt)<0&&u<.86){R.n=.13;burst(1500+Math.random()*1600,.22,.05);const s=Math.random()<.5?1:-1,q=toWorld(c,{x:s*(CAR.t?CAR.t.hw:.9),z:(Math.random()-.5)*3.4});for(let i=0;i<5;i++)spark(q.x,.35+Math.random()*.6,q.z,s*Math.cos(c.a)*1.6+(Math.random()-.5)*2,1+Math.random()*2,-s*Math.sin(c.a)*1.6+(Math.random()-.5)*2,[1,.85,.45])}
 if(u>=1){R.on=0;R.q=null;const f=R.cb;R.cb=null;f&&f()}}
/* ================= PROGRAMELE PLĂCII VIDEO, PREGĂTITE TOATE ODATĂ =================
   Fără asta, placa le face unul după altul, iar pagina așteaptă la fiecare. Aici se pornesc toate deodată, pe firele libere ale procesorului,
   iar jocul le ia apoi gata făcute. Dacă ceva nu e permis de browser, se merge pe drumul obișnuit. */
const PAR={on:0,n:0,pas:0};
function parPune(){const gl=renderer.getContext(),P=Object.getPrototypeOf(gl),R=(n,...a)=>P[n].apply(gl,a),src=new WeakMap(),att=new WeakMap(),am=new WeakSet(),lene=new WeakSet(),surse=new Set(),gata=new Map(),loc=new WeakMap(),m=p=>p&&loc.get(p)||p,cheie=p=>(att.get(p)||[]).map(s=>src.get(s)).join('\u0001'),W=(n,f)=>{gl[n]=f};
 W('shaderSource',(s,t)=>{src.set(s,t);R('shaderSource',s,t)});W('compileShader',s=>{if(PAR.pas===1){surse.add(src.get(s));if(PRE.M.size)lene.add(s);else R('compileShader',s)}else if(PAR.pas===2&&surse.has(src.get(s)))am.add(s);else R('compileShader',s)});
 W('attachShader',(p,s)=>{const a=att.get(p)||[];a.push(s);att.set(p,a);R('attachShader',p,s)});
 W('linkProgram',p=>{const k=cheie(p);if(PAR.pas===1){const v=PRE.M.get(k);if(v){PRE.ok++;if(!gata.has(k))gata.set(k,v);return}for(const s of att.get(p)||[])if(lene.has(s)){R('compileShader',s);lene.delete(s)}R('linkProgram',p);if(!gata.has(k))gata.set(k,p);return}const g=PAR.pas===2&&gata.get(k);if(g){loc.set(p,g);PAR.n++;return}for(const s of att.get(p)||[])if(am.has(s)){R('compileShader',s);am.delete(s)}R('linkProgram',p)});
 W('getProgramParameter',(p,e)=>PAR.pas===1?(e===gl.LINK_STATUS?true:0):R('getProgramParameter',m(p),e));W('getProgramInfoLog',p=>PAR.pas===1||loc.has(p)?'':R('getProgramInfoLog',p));W('getShaderInfoLog',s=>PAR.pas===1||am.has(s)?'':R('getShaderInfoLog',s));W('getShaderParameter',(s,e)=>PAR.pas===1||am.has(s)?true:R('getShaderParameter',s,e));
 for(const n of['getUniformLocation','getActiveUniform','getActiveAttrib','getAttribLocation','getUniformBlockIndex','uniformBlockBinding'])if(P[n])W(n,(p,...a)=>R(n,m(p),...a));
 W('useProgram',p=>{if(PAR.pas!==1)R('useProgram',m(p))});W('deleteProgram',p=>{if(PAR.pas===1)return;const g=loc.get(p);if(g)loc.delete(p);R('deleteProgram',p)});
 for(const n of['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements'])if(P[n])W(n,(...a)=>{if(PAR.pas!==1)R(n,...a)});
 PAR.gata=gata;PAR.src=src;PAR.R=R;PAR.jos=()=>{for(const n of['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements'])delete gl[n]}}
async function parTot(L,li,T,da,cb){const gl=renderer.getContext(),X=gl.getExtension('KHR_parallel_shader_compile');if(!X||!/Chrome\//.test(navigator.userAgent)||/fara-paralel/.test(location.hash)||!renderer.properties)return false;const t0=performance.now(),M=new Set();if(PRE.p)await Promise.race([PRE.p,new Promise(r=>setTimeout(r,1500))]);parPune();PAR.on=1;
 try{PAR.pas=1;const B=T.background;T.background=null;let t=performance.now();for(const e of L){if(e.p)continue;const ms=[].concat(e.o.material);if(ms.some(m=>renderer.properties.get(m).program||renderer.properties.get(m).currentProgram))continue;const q=da(e);q.castShadow=false;T.children=[...li,q];for(const m of ms)M.add(m);renderer.render(T,camera);if(performance.now()-t>40){cb(.02);PAR.pas=0;await pauza();PAR.pas=1;t=performance.now()}}
  T.background=B;for(const m of M)m.dispose()}catch(e){jr('Pregătire în paralel: '+e.message);PAR.pas=0;PAR.gata.clear();for(const m of M)m.dispose();return false}
 PAR.pas=0;preTine();for(const[k,p]of PRE.M)if(!PAR.gata.has(k))gl.deleteProgram(p);const N=PAR.gata.size,A=new Set(PAR.gata.keys());while(A.size&&performance.now()-t0<60000){await new Promise(r=>setTimeout(r,30));for(const k of[...A])if(PAR.R('getProgramParameter',PAR.gata.get(k),X.COMPLETION_STATUS_KHR))A.delete(k);cb(.05+.6*(1-A.size/Math.max(1,N)))}
 for(const[k,p]of[...PAR.gata])if(A.has(k)||!PAR.R('getProgramParameter',p,gl.LINK_STATUS))PAR.gata.delete(k);
 if(renderer.state.reset)renderer.state.reset();jr('Pregătire în paralel: '+PAR.gata.size+' din '+N+' programe'+(PRE.n?' ('+PRE.ok+' începute din prima secundă)':'')+' în '+((performance.now()-t0)/1000).toFixed(1)+' s');PAR.pas=2;return true}
async function incalzire(cb){const gl=renderer.getContext(),px=new Uint8Array(4),all=scene.children,sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px),L=[],S=new Map();
 // ce apare abia mai târziu în joc: poliția, căruța, tractorul, platforma
 const pr=[];try{copKit();if(REAL.ok&&!COP.g.length)for(const[k,l]of[[REAL.logan,false],[REAL.golf8,false],[REAL.duster,true]])if(k!==undefined)COP.g.push(copGroup(k,l));for(const f of[()=>carutaG('car',1),()=>carutaG('tr',2),platG,()=>salGroup('amb'),()=>salGroup('fire'),probeMat])pr.push(f());if(REAL.ok){for(const k of['logan','golf4'])if(REAL[k]!==undefined)usaKit(REAL[k]);const q=COP.g[COP.g.length-1];if(q&&REAL.duster!==undefined){usaKit(REAL.duster);decalUsa(q,{ty:REAL.duster,ud:{s:1,a:.1}})}}const P0=net.lanes[0];gate(P0,1,'START','#b3161c');ringMark(car.x,car.z,'#35d07a',4)}catch(e){jr('Probe: '+e.message)}
 const vechi=new Set();if(REAL.ok)vehMesh.forEach((m,i)=>{if(m&&!VT[i%FAR].real&&!m.count)vechi.add(m)});scene.traverse(o=>{if(!o.material||!o.geometry||o.isSprite||vechi.has(o))return;const k=[].concat(o.material).map(m=>m.uuid).join()+(o.isInstancedMesh?1:0)+(o.instanceColor?1:0)+(o.receiveShadow?1:0)+(o.castShadow?1:0);const e={o,p:S.has(k)?1:0};S.set(k,1);L.push(e)});L.sort((a,b)=>a.p-b.p);
 const T=new THREE.Scene();T.fog=scene.fog;T.background=scene.background;T.environment=scene.environment;T.autoUpdate=false;const li=all.filter(o=>o.isLight),vp=new THREE.Vector4();renderer.getViewport(vp);let i=0,t=performance.now(),tt=t,n0=renderer.info.programs.length,slow=[];
 const da=e=>{const q=Object.create(e.o);q.children=[];q.visible=true;q.frustumCulled=false;q.castShadow=e.o.castShadow;if(q.isInstancedMesh)q.count=Math.max(1,Math.min(e.o.count||1,e.o.instanceMatrix.count));q.onBeforeRender=()=>{};q.onAfterRender=()=>{};return q};
 renderer.setViewport(0,0,4,4);const par=await parTot(L,li,T,da,cb);renderer.setViewport(0,0,4,4);t=performance.now();const cb0=cb;if(par)cb=x=>cb0(.65+.35*x);
 while(i<L.length){const nou=L[i].p===0,k=nou?1:Math.min(60,L.length-i),b=L.slice(i,i+k);T.children=[...li,...b.map(da)];const a=performance.now();try{renderer.render(T,camera);sync()}catch(e){jr('Încălzire: '+e.message)}const d=performance.now()-a;if(nou&&d>60)slow.push([d,(b[0].o.material.userData&&b[0].o.material.userData.k||'')+' '+(b[0].o.material.type||'grup')+(b[0].o.isInstancedMesh?' ×'+b[0].o.count:'')]);i+=k;if(performance.now()-t>45){cb(i/L.length);renderer.setViewport(vp);await pauza();renderer.setViewport(0,0,4,4);t=performance.now()}}
 if(par){PAR.pas=0;PAR.gata.clear();PAR.jos()}for(const g of pr)lasa(g);modClear();renderer.setViewport(vp);slow.sort((a,b)=>b[0]-a[0]);jr('Încălzirea plăcii video: '+((performance.now()-tt)/1000).toFixed(1)+' s, '+L.length+' obiecte, programe '+n0+' → '+renderer.info.programs.length+(slow.length?'; cele mai grele: '+slow.slice(0,5).map(q=>q[1]+' '+Math.round(q[0])+' ms').join(', '):''))}
const pauza=()=>new Promise(r=>{if(document.hidden){const c=new MessageChannel();c.port1.onmessage=()=>r();c.port2.postMessage(0);return}let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(()=>setTimeout(f));setTimeout(f,60)});
/* același oraș, construit pe bucăți, ca pagina să rămână vie */
async function playA(data,quiet){for(const q of playG(data,quiet)){prog(q[0],q[1]);await pauza()}}
/* fără placă video totul cade pe procesor: se spune de la început */
if(/swiftshader|basic render|llvmpipe|software/i.test(gpuN())&&!/fara-pregatire/.test(location.hash)){const e=document.createElement('p');e.id='fgpu';e.textContent='Browserul desenează acum fără placa video, deci jocul va merge greu. Se pornește „Accelerarea grafică” din setările browserului, la Sistem, apoi se redeschide browserul.';$('gata').before(e)}
function addPole(p){poles.push(p);put(pgrid,p.x-4,p.z-4,p.x+4,p.z+4,p)}
let skyDome,lampParts=[];
function instances(geo,color,list,fn){
 const m=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({color:C(color)}),list.length),o=new THREE.Object3D();
 list.forEach((p,i)=>{o.position.set(p.x,0,p.z);o.rotation.set(0,p.a||0,0);o.scale.set(1,1,1);fn(o,p,i);o.position.y+=G(p.x,p.z)+(p.y0||0);o.updateMatrix();m.setMatrixAt(i,o.matrix)});
 m.castShadow=true;m.frustumCulled=false;scene.add(m);return m;
}
let TG=null;
/* forme de copaci: rotund, înalt (mesteacăn, plop), tuia, molid, tufă; fiecare cu o variantă simplă pentru distanță */
function treeKit(){
 if(TG)return TG;
 const leaves=(dark,needle)=>tex(256,256,g=>{g.clearRect(0,0,256,256);const n=needle?900:330;for(let i=0;i<n;i++){const a=rnd(i,1)*6.28,r=Math.sqrt(rnd(1,i))*112,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r*(needle?.8:1),k=(.5+rnd(i,9)*.65)*dark;g.fillStyle=g.strokeStyle=`rgb(${Math.round((needle?66:98)*k)},${Math.round((needle?104:132)*k)},${Math.round((needle?72:58)*k)})`;
   if(needle){g.lineWidth=2.2;const b=Math.atan2(y-60,x-128)+(rnd(i,5)-.5)*1.1;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(b)*19,y+Math.sin(b)*19);g.stroke()}else{g.beginPath();g.ellipse(x,y,7+rnd(i,5)*6,3.5+rnd(5,i)*3,rnd(i,7)*6.28,0,7);g.fill()}}});
 // coroana = plăcuțe cu frunze așezate pe mai multe bule; interiorul și partea de jos sunt mai închise
 const crown=(blobs,cnt,size,drop)=>{const P=[],N=[],U=[],K=[],I=[],tot=blobs.reduce((s,b)=>s+b[3]*b[3],0),y0=Math.min(...blobs.map(b=>b[1]-b[4])),y1=Math.max(...blobs.map(b=>b[1]+b[4]));let id=0;
  for(const[bx,by,bz,r,ry]of blobs){const n=Math.max(2,Math.round(cnt*r*r/tot));for(let i=0;i<n;i++){id++;const y=1-2*(i+.5)/n,a=i*2.4+id*.3,q=Math.sqrt(1-y*y)*r*.78,c=[bx+Math.cos(a)*q,by+y*ry*.8,bz+Math.sin(a)*q],Q0=new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd(id,2)-.5)*2.2,rnd(2,id)*6.28,(rnd(id,4)-.5)*2.2)),w=size*(.8+rnd(id,6)*.45),b=P.length/3;
    for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=new THREE.Vector3(u*w,v*w*(drop||1),0).applyQuaternion(Q0),X=[c[0]+p.x,c[1]+p.y,c[2]+p.z];P.push(...X);const nn=new THREE.Vector3(X[0]-bx*.6,(X[1]-by)*.8+.55,X[2]-bz*.6).normalize();N.push(nn.x,nn.y,nn.z);U.push((u+1)/2,(v+1)/2);const h=sat((X[1]-y0)/(y1-y0)),k=.5+.5*h;K.push(k,k,k*.95)}I.push(b,b+1,b+2,b,b+2,b+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);return g};
 const spruce=(tiers,per)=>{const P=[],N=[],U=[],K=[],I=[];for(let t=0;t<tiers;t++){const u=t/(tiers-1),y=1.1+u*6.2,r=(1-u)*2.05+.28;for(let i=0;i<per;i++){const a=(i+(t%2)*.5)/per*6.283+rnd(t,i)*.35,c=Math.cos(a),s=Math.sin(a),w=r*(3.6/per)*.95,b=P.length/3,l=r*(.9+rnd(i,t)*.25);
   for(const[e,f]of[[-1,0],[1,0],[1,1],[-1,1]]){const q=f*l;P.push(c*q-s*e*w*(f?.95:.35),y+.95-f*(.75+r*.28),s*q+c*e*w*(f?.95:.35));const n=new THREE.Vector3(c*.7,.75,s*.7).normalize();N.push(n.x,n.y,n.z);U.push((e+1)/2,1-f);const k=(.55+.45*f)*(.7+.3*u);K.push(k,k,k)}I.push(b,b+1,b+2,b,b+2,b+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);return g};
 let T1,T2,T3;const mat=(map)=>{const m=new THREE.MeshLambertMaterial({map,alphaTest:map===T2?.42:.34,side:THREE.DoubleSide,color:0xffffff,vertexColors:true});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('gl_FrontFacing','true')};return atm(m,map===T1?'leafA':'leafB')},LV=(T1=timg('frunze_tei'),T2=leaves(1,true),T3=timg('frunze_buxus'));
 const round=[[0,4.0,0,1.4,1.3],[1.15,3.45,.45,.95,.8],[-1.0,3.65,-.7,1.05,.9],[-.35,3.2,1.15,.9,.72],[.4,5.05,-.35,.95,.85],[-.55,4.75,.5,.8,.7],[.75,4.3,-1.05,.75,.65]],tall=[[0,3.2,0,.95,1.2],[.2,4.7,.1,.85,1.25],[-.1,6.2,0,.6,1.1]],thu=[[0,1.2,0,.62,1.0],[0,2.4,0,.55,1.1],[0,3.7,0,.34,.9]],bush=[[0,.55,0,.75,.5],[.55,.45,.2,.5,.4],[-.5,.42,-.25,.5,.38]];
 const tr=(white)=>{const a=new THREE.CylinderGeometry(.19,.25,1.15,6,1,true),b=new THREE.CylinderGeometry(.10,.19,2.6,6,1,true);a.translate(0,.57,0);b.translate(0,2.4,0);return mergeGeo([[a,white?'#dcdad2':'#5c4635'],[b,'#5c4635']])};
 const M1=mat(T1),M2=mat(T2),M3=mat(T3);
 return TG={kinds:[{g:[crown(round,74,.80),crown(round,15,1.5)],m:M1,t:T1},{g:[crown(tall,46,.66),crown(tall,12,1.15)],m:M1,t:T1},{g:[crown(thu,26,.5,1.2),crown(thu,9,.8,1.2)],m:M2,t:T2},{g:[spruce(9,7),spruce(6,4)],m:M2,t:T2},{g:[crown(bush,22,.44),crown(bush,6,.75)],m:M3,t:T3},{g:[crown([[0,2.95,0,1.35,.62],[.6,2.8,.35,.85,.5],[-.55,2.85,-.4,.9,.5]],46,.6),crown([[0,2.95,0,1.45,.7]],13,1.05)],m:M1,t:T1},{g:[crown([[0,.5,0,.52,.5],[.26,.62,.12,.34,.32],[-.24,.4,-.16,.38,.36]],26,.32),crown([[0,.5,0,.55,.5]],7,.58)],m:M3,t:T3},
  {g:[crown([[0,3.9,0,1.55,1.05],[1.35,3.5,-.3,.9,.7],[-1.3,3.6,.35,.95,.75],[.3,3.3,1.2,.85,.65],[-.4,4.65,-.5,.95,.7],[.5,4.5,.6,.75,.6]],70,.78),crown([[0,3.9,0,1.7,1.1]],15,1.5)],m:M1,t:T1,tr:1},
  {g:[crown([[0,3.0,0,1.25,.85],[.2,4.1,.1,1.05,.95],[-.15,5.2,-.1,.75,.9],[0,6.05,.05,.42,.6]],66,.7),crown([[0,3.2,0,1.2,1],[0,5,0,.8,1.1]],14,1.3)],m:M1,t:T1,tr:1},
  {g:[crown([[0,3.0,0,1.0,.92],[.35,3.35,.25,.6,.55],[-.35,2.75,-.3,.62,.5]],44,.56),crown([[0,3.0,0,1.05,.95]],12,1.0)],m:M1,t:T1,tr:1},
  {g:[crown([[0,2.7,0,.85,.6],[.1,3.35,0,.78,.7],[-.05,4.0,.05,.5,.55]],42,.52),crown([[0,3.2,0,.85,1.05]],12,.95)],m:M1,t:T1,tr:1},
  {g:[crown([[-.75,2.9,.2,.72,.5],[.7,3.05,-.25,.78,.55],[.05,3.35,.55,.66,.5],[-.1,3.5,-.5,.6,.45]],46,.56),crown([[0,3.1,0,1.25,.6]],13,1.0)],m:M1,t:T1,tr:1}],trunk:[tr(false),tr(true)],flo:{g:crown([[0,.10,0,.24,.17]],6,.23),m:mat(timg('flori'))}};
}
function plantGroup(list,kindOf,sizeOf,trunk){
 const K=treeKit();tiled(list,l=>{const grp=new THREE.Group();scene.add(grp);const P=grp.userData.parts={L:[],lod:0},by=K.kinds.map(()=>[]);for(const p of l)by[kindOf(p)].push(p);for(const q of by){const n=Math.ceil(q.length*.45);q.forEach((p,i)=>p._e=i<n?1:0)}
  by.forEach((q,k)=>{if(!q.length)return;const kd=K.kinds[k],m=instancesW(kd.g[0],'#ffffff',q,(o,p)=>{const s=sizeOf(p),w=.86+rnd(p.x+3,p.z)*.28;o.scale.set(s*w,s*(.88+rnd(p.z,p.x+5)*.3),s*w);o.rotation.y=rnd(p.z,p.x)*6.28});m.material=kd.m;m.customDepthMaterial=kd.d=kd.d||new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:kd.t,alphaTest:.42});
   q.forEach((p,i)=>{p.im=m;p.ii=i;m.setColorAt(i,new THREE.Color().setHSL(p.blue?.45:(k===2||k===3||k===6?.27:.17)+rnd(p.x,2)*.10,.18+rnd(p.z,3)*.22,.70+rnd(2,p.z)*.28))});grp.add(m);P.L.push([m,kd.g])});
  if(trunk)for(const w of[0,1]){const q=l.filter(p=>(kindOf(p)<2||kindOf(p)===3||kindOf(p)===5||kindOf(p)>6)&&!!p.small===!!w).sort((a,b)=>(b._e|0)-(a._e|0));if(!q.length)continue;const m=instancesW(K.trunk[w],'#ffffff',q,(o,p)=>{const s=sizeOf(p),g=p.big&&REL.on?s*.55:s;o.scale.set(g,s,g)});m.material.vertexColors=true;m.userData.ne=q.reduce((n,p)=>n+(p._e|0),0);grp.add(m);(P.tr=P.tr||[]).push(m)}
  return grp},130)}
const flowerMesh=(l,k)=>{const F=treeKit().flo,m=instances(F.g,'#ffffff',l,(o,p)=>{const s=(.8+rnd(p.x,p.z)*.5)*(k||1);o.scale.set(s,s,s);o.rotation.y=rnd(p.z,p.x)*6;if(p.yy)o.position.y=p.yy-.05-G(p.x,p.z)});m.material=F.m;m.setColorAt(0,new THREE.Color(1,1,1));l.forEach((p,i)=>m.setColorAt(i,new THREE.Color().setHSL(rnd(p.x,5),.12,.80+rnd(5,p.z)*.2)));m.castShadow=false;return m};
/* pe stradă și în curți formele se amestecă, dar fiecare copac rămâne mereu același la locul lui */
const kindTree=p=>{if(p.kd!==undefined)return p.kd;const k=rnd(p.z,p.x),m=opts.gveg>0;if(p.small)return m?[5,9,10,11][rnd(p.x*1.7,p.z*.6)*4|0]:5;if(p.big||H(p.x,p.z)>8)return k>.6?3:k>.45?1:0;return k>.84?3:k>.76?2:k>.6?1:m?[0,7,8][rnd(p.x*.7,p.z*1.9)*3|0]:0};
function plant(all){if(all.length)plantGroup(all,kindTree,p=>p.sz||(.78+rnd(p.x,p.z)*.62)*(p.small?.80+rnd(p.z*1.3,p.x)*.26:p.big?1.55:1),true)}
function plantHedge(l){if(l.length)plantGroup(l,()=>6,p=>p.sz,false)}
function plantShrubs(l){if(l.length)plantGroup(l,()=>4,p=>.85+rnd(p.x,p.z)*.45,false)}
const instancesW=(...a)=>instances(...a);
function lampPosts(list){
 lampParts=[];if(!list.length)return;
 const post=new THREE.CylinderGeometry(.07,.12,7,7);post.translate(0,3.5,0);
 const arm=new THREE.BoxGeometry(1.6,.08,.08);arm.translate(.75,7,0);
 const head=new THREE.BoxGeometry(.6,.1,.26);head.translate(1.5,6.95,0);
 const cp=(r0,r1,y0,y1)=>{const g=new THREE.CylinderGeometry(r1,r0,y1-y0,8,1,true);g.translate(0,(y0+y1)/2,0);return g},bar=(x,y,z,sx,sy,sz)=>{const g=new THREE.BoxGeometry(sx,sy,sz);g.translate(x,y,z);return g};
 const con=b=>[[cp(.18,.165,0,1.3),'#a8a59c'],[cp(.166,.152,1.3,2.5),b?'#d8a51c':'#a8a59c'],[cp(.152,.10,2.5,8.4),'#aeaba2'],[bar(0,8.1,0,.08,.08,.9),'#4a4d50'],[bar(0,7.2,0,.07,.1,.4),'#4a4d50'],[bar(.7,7.75,0,1.4,.06,.06),'#8b8f93'],[bar(1.5,7.75,0,.55,.09,.2),'#d9dadb']];
 const KIND=[mergeGeo([[post,'#24262a'],[(()=>{const g=new THREE.BoxGeometry(1.9,.07,.5);g.translate(.95,0,0);g.rotateZ(.2);g.translate(0,7.1,0);return g})(),'#1b1f28'],[(()=>{const g=new THREE.BoxGeometry(1.5,.07,.5);g.translate(-.75,0,0);g.rotateZ(-.2);g.translate(0,7.1,0);return g})(),'#24262a'],[head,'#d9d6c8']]),mergeGeo(con(false)),mergeGeo(con(true))];
 for(let k=0;k<3;k++){const part=list.filter(p=>(p.con?p.band?2:1:0)===k);if(part.length)tiled(part,l=>{const m=instances(KIND[k],'#ffffff',l,()=>{}),g=new THREE.Group();m.material.vertexColors=true;g.add(m);scene.add(g);l.forEach((p,i)=>{p.lamp=i;p.lm=m});return g})}
 wires(list);
}
/* ================= TUFE ȘI TUIA: se trece prin ele, dar țin mașina și rămân culcate ================= */
let bushes=[],sgrid=new Map();
function bushAdd(p,w){p.bw=w;bushes.push(p);put(sgrid,p.x-3,p.z-3,p.x+3,p.z+3,p)}
/* gard viu: tufe neregulate, una lângă alta, în locul cutiilor drepte */
function hedgeRun(a,b,h,out){const l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.round(l/.62)),dx=(b.x-a.x)/l,dz=(b.z-a.z)/l;for(let i=0;i<n;i++){const u=(i+.5)/n*l+(rnd(a.x+i,a.z)-.5)*.22,o=(rnd(a.z,a.x+i)-.5)*.22;if(rnd(a.x+i*3,a.z+7)<.045)continue;out.push({x:a.x+dx*u-dz*o,z:a.z+dz*u+dx*o,kd:6,sz:h*(.84+rnd(i,a.x)*.34)})}}
const _bo=new THREE.Object3D();
function flatten(o,dx,dz){o.flat=1;const m=o.im;if(!m)return;m.getMatrixAt(o.ii,_bo.matrix);_bo.matrix.decompose(_bo.position,_bo.quaternion,_bo.scale);const tall=o.bw>1.5;_bo.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(dz,0,-dx).normalize(),tall?1.32:.5));_bo.scale.y*=tall?.9:.42;_bo.scale.x*=tall?.8:1.12;_bo.scale.z*=tall?.8:1.12;_bo.updateMatrix();m.setMatrixAt(o.ii,_bo.matrix);m.instanceMatrix.needsUpdate=true}
function bushStep(c,dt){const L=at(sgrid,c);if(!L.length)return;const hx=(CAR.t?CAR.t.hw:1)+.3,hz=(CAR.t?CAR.t.hl:2.2)+.25,v=Math.hypot(c.vx,c.vz);let inn=0;
 for(const o of L){if(o.im&&o.ii>=o.im.count)continue;const l=toLocal(c,o);if(Math.abs(l.x)>hx||Math.abs(l.z)>hz)continue;inn++;if(o.flat||v<.6)continue;
  flatten(o,c.vx/v,c.vz/v);const k=1-Math.min(.16,.022*o.bw+.1/(v+1)*o.bw);c.vx*=k;c.vz*=k;c.shake=Math.min(.8,c.shake+.1*o.bw);if(v>2)scratch({x:clamp(l.x,-hx,hx),z:clamp(l.z,-hz,hz)},{x:-Math.sign(l.x)*.3,z:-Math.sign(l.z)*.95},.05*o.bw,.3);
  burst(2600,Math.min(.5,.1+v*.03),.16);for(let i=0;i<5+o.bw*4;i++)emit({x:o.x+(Math.random()-.5),y:.3+Math.random()*.7*o.bw,z:o.z+(Math.random()-.5),vx:c.vx*.3+(Math.random()-.5)*3,vy:1+Math.random()*2.2,vz:c.vz*.3+(Math.random()-.5)*3,s:.07+Math.random()*.06,c:[.12+Math.random()*.1,.26+Math.random()*.14,.07],t:.9,l:.9,grow:0,a:1})}
 if(inn&&v>.3){const k=Math.exp(-dt*Math.min(2.4,.22*inn));c.vx*=k;c.vz*=k}}
/* stâlp doborât: cade în direcția loviturii */
const falling=[];
function knock(p,dx,dz){p.down=true;falling.push({p,t:0,ax:new THREE.Vector3(dz,0,-dx).normalize()})}
const CAZUT=[];
function stalpM(p,k,ax){const o=new THREE.Object3D();o.position.set(p.x,(k?.05:0)+G(p.x,p.z)+(p.y0||0),p.z);if(k)o.quaternion.setFromAxisAngle(ax,k);o.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),p.a||0));o.scale.setScalar(p.s||1);o.updateMatrix();for(const m of p.lms||[p.lm]){m.setMatrixAt(p.lamp,o.matrix);m.instanceMatrix.needsUpdate=true}}
function fallStep(dt){
 for(let i=falling.length-1;i>=0;i--){const f=falling[i];f.t+=dt;stalpM(f.p,Math.min(1,f.t*f.t*(f.p.sgn?3:1.1))*Math.PI/2*.97,f.ax);if(f.t>1){falling.splice(i,1);CAZUT.push(f.p)}}
 // ce a căzut e pus la loc după ce mașina a plecat departe
 if((fallStep.t=(fallStep.t||0)+dt)>3){fallStep.t=0;for(let i=CAZUT.length-1;i>=0;i--){const p=CAZUT[i];if(!poles.includes(p)){CAZUT.splice(i,1);continue}if(Math.hypot(p.x-car.x,p.z-car.z)>260){p.down=false;stalpM(p,0);CAZUT.splice(i,1)}}}
}
function inside(p,r){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];
 if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)c=!c}return c}
function closest(p,a,b){const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;const t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l)):0;return{x:a.x+dx*t,z:a.z+dz*t}}
function nearestRoad(p){let best=null,d=1e9;for(const s of roads){const q=closest(p,s.a,s.b),e=Math.hypot(p.x-q.x,p.z-q.z)-s.w/2;if(e<d){d=e;best={s,q,d:e}}}return best}
function onRoad(p,m){const n=roadAt(p);return n&&n.d<m}
let labels=null,photoWalls=[];

/* ---------- mașina: model 3D (masina.bin) ----------
   Bazat pe „Car Concept”, © Darmstadt Graphics Group / Unity Fan, colecția Khronos glTF Sample Assets, CC BY 4.0; modificat (fără sigle, mai îngust, simplificat). */
let wheels=[],sun,carParts=[],carU,steerWheel,carData=null,wreck=[];
let WR=.38,WZ=[1.40,-1.40],WX=.91;
const COLORS=[['Roșu','#9c0f16'],['Gri grafit','#33373c'],['Alb','#d9dbdc'],['Albastru','#153f86'],['Verde','#1d4a35'],['Negru','#0c0d0f'],['Bleu','#7fa3bd'],['Crem','#cfc09a'],['Vișiniu','#5b1220'],['Portocaliu','#c4521a']];
let colorIx=opts.color<10?opts.color|0:0;
let carP=null;
function loadCar(){return carP=carP||loadCar1().catch(e=>{carP=null;throw e})}
async function loadCar1(){
 await loadTex();await loadAuto();await loadOm();if(carData)return carData;
 const q=atob($('masina').textContent.trim()),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);
 const b=u.buffer,n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n;
 for(const p of h.parts){const a=new Int16Array(b,o+p.o,p.v*4),f=new Float32Array(p.v*3);for(let i=0;i<p.v;i++){f[i*3]=a[i*4]/8192;f[i*3+1]=a[i*4+1]/8192;f[i*3+2]=a[i*4+2]/8192}
  p.pos=f;p.nor=new Int8Array(b,o+p.o+p.v*8,p.v*4);p.ix=new(p.w===2?Uint16Array:Uint32Array)(b,o+p.o+p.v*12,p.i)}
 return carData=h;
}
const NOISE=`float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float crack(vec2 p){vec2 g=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),q=o+vec2(hh(g+o),hh(g+o+7.))-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
`;
/* aceeași completare pentru toate materialele: unde tabla e îndoită, lumina cade pe fețe drepte, nu pe suprafețe rotunjite */
function damageable(m,kind){
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,carU);
  s.vertexShader='attribute vec2 dmg;varying vec2 vD;varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvD=dmg;vO=position;');
  let f='varying vec2 vD;varying vec3 vO;uniform float brakeU;uniform float shock;uniform float dead;uniform float sigL;uniform float sigR;\n'+NOISE+s.fragmentShader;
  f=f.replace('#include <clearcoat_normal_fragment_begin>',`{vec3 fn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));normal=normalize(mix(normal,fn,.85*smoothstep(.03,.22,vD.x)));}
#include <clearcoat_normal_fragment_begin>
#ifdef CLEARCOAT
clearcoatNormal=normal;
#endif`);
  if(kind==='paint')f=f.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   float side=step(abs(vO.x),.7)*step(1.3,abs(vO.z));vec2 q=mix(vec2(vO.y*46.+vO.x*9.,vO.z*1.7),vec2(vO.x*5.+vO.y*11.,vO.y*26.-vO.x*6.),side);
   float px=max(fwidth(q.x),fwidth(q.y)),st=mix(nn(q)*.62+nn(q*vec2(2.3,1.9)+9.)*.38,.5,smoothstep(.35,1.1,px)),lo=nn(vO.zy*vec2(5.,7.)+vO.x*3.);
   float bare=smoothstep(.98-vD.y*.55,1.12-vD.y*.55,st+.25*lo)*smoothstep(.01,.08,vD.y);
   float chip=smoothstep(.6,.74,nn(vO.zy*vec2(8.,11.)+vO.x*7.))*smoothstep(.45,.95,vD.x);
   diffuseColor.rgb*=1.-.35*smoothstep(.2,1.,vD.x)*lo;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.42,.41),bare*.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.105,.1),chip*.8);
   roughnessFactor=mix(roughnessFactor,.62,max(bare,max(chip,.6*smoothstep(.1,.6,vD.x))));`)
   .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
#ifdef CLEARCOAT
material.clearcoat*=1.-max(max(bare,chip),.75*smoothstep(.1,.6,vD.x));
#endif`);
  if(kind==='glass')f=f.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   float k=max(shock,smoothstep(.05,.4,vD.x));
   if(k>.8&&nn(vO.xz*9.+vO.y*13.)>.92-(k-.8)*3.4)discard;
   vec2 q=vO.xz*vec2(7.,8.)+vO.y*5.;float c1=1.-smoothstep(.0,.05,crack(q)),c2=1.-smoothstep(.0,.07,crack(q*3.1));
   float ck=clamp(c1*smoothstep(.12,.3,k)+c2*smoothstep(.45,.75,k),0.,1.);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.8,.82),ck);diffuseColor.a=mix(diffuseColor.a,.85,ck);roughnessFactor=mix(roughnessFactor,.7,ck);`);
  if(kind==='lamp')f=f.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=(1.-smoothstep(.15,.3,vD.x))*(1.-dead);');
  if(kind==='signal')f=f.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=.05+2.6*(vO.x>0.?sigL:sigR);');
  if(kind==='brake')f=f.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=(.35+brakeU*2.2)*(1.-smoothstep(.15,.3,vD.x))*(1.-dead*.65);');
  s.fragmentShader=f;
 };
 m.customProgramCacheKey=()=>kind;return atm(m,'veh');
}
function carMaterials(env){
 const S=(c,r,m,kind,o)=>damageable(new THREE.MeshStandardMaterial({color:C(c),roughness:r,metalness:m||0,envMap:env,side:THREE.DoubleSide,...o}),kind||'plain');
 const paint=damageable(new THREE.MeshPhysicalMaterial({color:C(paintHex()),roughness:.34,metalness:.62,clearcoat:1,clearcoatRoughness:.05,envMap:env,envMapIntensity:.85,side:THREE.DoubleSide}),'paint');
 const glass=damageable(new THREE.MeshPhysicalMaterial({color:C('#0a0f13'),roughness:.04,metalness:0,envMap:env,envMapIntensity:1.5,transparent:true,opacity:.5,side:THREE.DoubleSide}),'glass');
 return{paint,glass,paint2:S('#17181a',.32,.5,'paint'),black:S('#0a0a0b',.75),inn:S('#141517',.6),accent:S('#5d1216',.55),mech:S('#26272a',.6,.6),metal:S('#8b8e93',.4,.85),caliper:S('#b3161c',.35,.2),
  tyre:S('#101010',.9),rim:S('#1a1b1e',.38,.75),rim2:S('#8f949a',.3,.9),mirror:S('#c9d2d8',.05,1),dash:S('#050505',.5,0,'lamp',{emissive:C('#ff9a3a'),emissiveIntensity:.5}),
  head:S('#111111',.3,0,'lamp',{emissive:C('#e8f3ff'),emissiveIntensity:1.6}),brake:S('#200405',.4,0,'brake',{emissive:C('#ff1408'),emissiveIntensity:1}),signal:S('#1c0d02',.4,0,'signal',{emissive:C('#ff8a00'),emissiveIntensity:1})};
}
let plateTex=null;
function drawPlate(){if(!plateTex)return;const g=plateTex.image.getContext('2d');g.fillStyle='#f4f4f1';g.fillRect(0,0,512,112);g.fillStyle='#1d3fa0';g.fillRect(0,0,50,112);g.fillStyle='#fff';g.font='bold 26px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('RO',25,88);g.fillStyle='#111';g.font='bold 82px system-ui,sans-serif';const t=opts.plate||'NT 00 TGN',w=g.measureText(t).width;g.save();g.translate(282,62);if(w>430)g.scale(430/w,1);g.fillText(t,0,0);g.restore();plateTex.needsUpdate=true}
function makeCar(){PIE.L=[];PIE.b={};NERV.g=null;
 carMesh=new THREE.Group();wheels=[];carParts=[];wreck=[];
 carU={fdU:{value:0},fdR:{value:new THREE.Vector4(-.4,.9,.3,1.4)},fdB:{value:new THREE.Vector2(.4,.9)},brakeU:{value:0},shock:{value:0},shR:{value:new THREE.Vector4(0,.9,2,.5)},dead:{value:0},sigL:{value:0},sigR:{value:0},stU:{value:new THREE.Vector4(0,0,0,1)},revU:{value:0},doorU:{value:0},livU:{value:0},winU:{value:0},winV:{value:new THREE.Vector4(1.5,.9,-.3,.9)}};if(CARS[carKey()]&&VT[CARS[carKey()].vt]){const t=VT[CARS[carKey()].vt];{const zf=t.wz[0]-.44;carU.fdR.value.set(zf-1.02,zf,t.flo(0)+.10,t.top(-.1)-.06);carU.fdB.value.set(t.hw*.5,(t.belt?t.belt(.4):.9)-.03)}carU.winV.value.set(t.top(-.1),t.belt?t.belt(0)-.04:.9,GEAMZ[t.n]===undefined?-.2:GEAMZ[t.n],t.wz[0]-.30)}setCarParams();carNow=carKey();DOOR.g=null;DOOR.s=0;
 const susp=new THREE.Group();carMesh.add(susp);carMesh.susp=susp;scene.add(carMesh);
 if(CAR.t){plateTex=tex(512,112,g=>g);drawPlate();return genCar(susp)}
 const env=environment(),M=carMaterials(env);carMesh.mats=M;
 const steer=new THREE.Group();steer.matrixAutoUpdate=false;steer.matrix.fromArray(carData.steer);susp.add(steer);steerWheel=new THREE.Group();steer.add(steerWheel);
 const wheelBits=[];let pad;
 for(const p of carData.parts){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p.pos.slice(),3));
  const ib=new THREE.InterleavedBuffer(p.nor,4);g.setAttribute('normal',new THREE.InterleavedBufferAttribute(ib,3,0,true));
  g.setAttribute('dmg',new THREE.BufferAttribute(new Float32Array(p.v*2),2));g.setIndex(new THREE.BufferAttribute(p.ix,1));
  const m=new THREE.Mesh(g,M[p.mat]);m.frustumCulled=false;m.castShadow=p.mat==='paint'||p.mat==='paint2'||p.part==='wheel';
  if(p.mat==='glass')m.renderOrder=2;
  if(p.part==='wheel')wheelBits.push(m);else if(p.part==='pad')pad=m;else if(p.part==='steer')steerWheel.add(m);
  else{susp.add(m);carParts.push({m,o:p.pos,mat:p.mat,n:p.v})}
 }
 // plăcuță neutră
 const pt=tex(512,112,g=>g);plateTex=pt;drawPlate();
 const plate=new THREE.Mesh(new THREE.PlaneGeometry(.46,.1),atm(new THREE.MeshLambertMaterial({map:pt}),'veh'));plate.position.set(0,.33,-2.035);plate.rotation.y=Math.PI;susp.add(plate);carMesh.plate=plate;
 for(const x of[1,-1])for(const z of WZ){
  const pivot=new THREE.Group();pivot.position.set(x*WX,WR,z);carMesh.add(pivot);
  const w=new THREE.Group();pivot.add(w);const flip=new THREE.Group();if(x<0)flip.rotation.y=Math.PI;w.add(flip);for(const b of wheelBits)flip.add(b.clone());
  const pf=new THREE.Group();if(x<0)pf.rotation.y=Math.PI;pf.add(pad.clone());pivot.add(pf);
  wheels.push({pivot,w,x,z,front:z>0,base:pivot.position.clone(),toe:0,camber:0,off:false,h:0});
 }
 scene.add(carMesh);
}

/* ---------- deformare ----------
   Partea din față și cea din spate se strivesc ca o armonică până la cabină; cabina rezistă mai mult.
   Pliurile sunt ascuțite (undă în dinți de fierăstrău), ca la tablă, nu unduite. */
const HULL1=[[0,2.31],[.62,2.24],[.95,1.92],[1.03,1.35],[1.03,0],[1.03,-1.25],[.97,-1.75],[.6,-1.99],[0,-2.03],[-.6,-1.99],[-.97,-1.75],[-1.03,-1.25],[-1.03,0],[-1.03,1.35],[-.95,1.92],[-.62,2.24]];
let HULL0=HULL1;let hull=HULL0.map(p=>({x:p[0],z:p[1]}));
const tri=w=>4*Math.abs(w-Math.floor(w+.5))-1,sat=v=>v<0?0:v>1?1:v;
/* cât se îndoaie la o viteză de impact dată (m/s): sub ~10 km/h nimic, 50 km/h botul, 160 km/h tot până la parbriz */
const crushDepth=v=>v<3?0:Math.min(1.35,.027*(v-2.6)+.00045*(v-2.6)*(v-2.6));
function crushField(p,n,depth,spread,pole){
 const ox=-n.x,oz=-n.z,ext=p.x*ox+p.z*oz,long=Math.abs(oz)>.7,cell=Math.abs(oz)*(oz>0?CAB[0]:CAB[1])+Math.abs(ox)*.6;
 const zone=Math.max(.12,ext-cell),D=Math.min(depth,zone*.86),over=Math.min(.22,Math.max(0,depth-D)*.4+depth*.05),R=(pole?.24:.42)+spread+depth*(pole?.28:.6);
 return(x,y,z)=>{
  const d=x*ox+z*oz,lat=(x-p.x)*oz-(z-p.z)*ox,f=Math.exp(-Math.pow(lat/R,2));if(f<.02)return null;
  const u=(d-cell)/zone,us=sat(u),tall=long?1:y>.92?.4:y<.22?.6:1;
  const k=f*tall*(D*Math.pow(Math.min(1.1,Math.max(0,u)),1.2)+over*Math.exp(Math.min(0,u)*1.6));if(k<.004)return null;
  const fold=Math.sin(6.283*(d/.42+.22*Math.sin(lat*2.6+1)))*.72+tri(d/.19+lat/.5)*.16,A=Math.min(.075,depth*.16)*f*Math.min(1,us*3);
  let dx=-ox*k,dy=0,dz=-oz*k;
  if(long){
   if(y>.5)dy=A*fold+D*.52*f*Math.pow(Math.sin(Math.PI*us),1.5)*sat(1.15-x*x)*sat((y-.45)*4);else dy=-A*.4*fold-D*.08*f*us;
   if(Math.abs(x)>.6)dx+=Math.sign(x)*A*fold*.9+Math.sign(x)*D*.09*f*Math.sin(Math.PI*us);
  }else{const w=A*(tri(z/.27+y*1.7)*.6+tri(z/.12-y/.3)*.4);dx+=ox*w;dz+=oz*w;dy=-A*.3*fold}
  return[dx,dy,dz,k+Math.abs(A*fold)*2.2];
 };
}
/* ================= TABLA ÎNDOITĂ =================
   Fiecare față a mașinii (bot, spate, cele două laterale) ține minte cât a fost împinsă, pe o rețea de puncte. Obstacolul lasă urma formei lui:
   zidul turtește tot, stâlpul intră îngust, altă mașină apasă la înălțimea barei. Din aceste urme se calculează apoi toată caroseria, mereu
   de la forma nouă, ca loviturile să se adune fără să se întindă tabla. Capota este piesă separată: se frânge și se ridică la mijloc. */
const DEF={on:0,f:null,s:null,mot:null,k:'',pn:null};
const DA=33,DY=11,defNou=()=>[0,1,2,3].map(()=>new Float32Array(DA*DY));
const fata=i=>i<2?{long:1,s:i?-1:1}:{long:0,s:i===2?1:-1};
/* înainte de prima lovitură: triunghiurile mari se împart, iar capota se desparte de aripi */
function taieTabla(){const q=carParts[0];if(q.taiat)return;q.taiat=1;const g=q.m.geometry,t=CAR.t,A=g.attributes,no=Object.keys(A).filter(k=>k!=='position'),S={},Z={};
 S.position=Array.from(q.o);for(const k of no){S[k]=Array.from(A[k].array);Z[k]=A[k].itemSize}Z.position=3;let I=Array.from(g.ix0||g.index.array);const P=S.position,K=S.kd,zF=t.u[1]-.16,zB=t.u[2]+.12,hw=t.hw;
 const reg=v=>{const x=Math.abs(P[v*3]),y=P[v*3+1],z=P[v*3+2];return z>zF||z<zB||x>hw*.62&&y<t.belt(0)+.03};
 for(let pas=0;pas<3;pas++){const M=new Map(),N=[],mij=(a,b)=>{const k=a<b?a*262144+b:b*262144+a;let m=M.get(k);if(m!==undefined)return m;const dx=P[a*3]-P[b*3],dy=P[a*3+1]-P[b*3+1],dz=P[a*3+2]-P[b*3+2];if(dx*dx+dy*dy+dz*dz<.0076||!reg(a)||!reg(b)){M.set(k,-1);return -1}m=P.length/3;for(const n in S){const s=S[n],w=Z[n];for(let i=0;i<w;i++)s.push(n==='kd'||n==='dr'?s[a*w+i]:(s[a*w+i]+s[b*w+i])/2)}M.set(k,m);return m};
  for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2],k=K[a];if(k===3||k===9&&Math.abs(P[a*3])<hw*.6||k===12||a===b){N.push(a,b,c);continue}const x=mij(a,b),y=mij(b,c),z=mij(c,a),n=(x>=0)+(y>=0)+(z>=0);
   if(!n)N.push(a,b,c);else if(n===3)N.push(a,x,z,x,b,y,z,y,c,x,y,z);else if(n===1){if(x>=0)N.push(a,x,c,x,b,c);else if(y>=0)N.push(b,y,a,y,c,a);else N.push(c,z,b,z,a,b)}else if(x<0)N.push(c,z,y,z,a,b,z,b,y);else if(y<0)N.push(a,x,z,x,b,c,x,c,z);else N.push(b,y,x,y,c,a,y,a,x)}
  I=N}
 // capota: ce se vede de sus, între parbriz și grilă
 const zr=t.u[1]-.03,pn=[],du=new Map();
 for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2];if(K[a]!==0&&K[a]!==11&&K[a]!==1)continue;const zc=(P[a*3+2]+P[b*3+2]+P[c*3+2])/3,xc=Math.abs(P[a*3]+P[b*3]+P[c*3])/3,yc=(P[a*3+1]+P[b*3+1]+P[c*3+1])/3;if(zc<zr||xc>hw*(.80-.09*(zc-zr)/(t.hl-zr))||yc<t.top(zc)-.16)continue;
  const ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vy=P[c*3+1]-P[a*3+1],vz=P[c*3+2]-P[a*3+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(Math.abs(ny)<.62*Math.hypot(nx,ny,nz))continue;
  for(let j=0;j<3;j++){const v=I[i+j];let m=du.get(v);if(m===undefined){m=P.length/3;for(const n in S){const s=S[n],w=Z[n];for(let e=0;e<w;e++)s.push(s[v*w+e])}pn[m]=1;du.set(v,m)}I[i+j]=m}}
 // marginea capotei devine o linie dreaptă, nu în zimți
 {const fo=new Uint8Array(P.length/3);for(const v of I)fo[v]=1;for(const[v,m]of du){if(!fo[v])continue;const z=P[v*3+2],x=P[v*3],l=hw*(.80-.09*(z-zr)/(t.hl-zr)),d=l-Math.abs(x);if(z>zr+.05&&z<t.hl-.38&&Math.abs(d)<.075){const X=x<0?-l:l;P[v*3]=P[m*3]=X;const y=P[v*3+1]-d*.12;P[v*3+1]=P[m*3+1]=y}}}
 const n=P.length/3,G2=new THREE.BufferGeometry();for(const k in S)G2.setAttribute(k,new THREE.BufferAttribute(new Float32Array(S[k]),Z[k]));G2.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(I):new Uint16Array(I),1));
 carMesh.traverse(o=>{if(o.geometry===g)o.geometry=G2});if(carMesh.geamM){carMesh.geamM.geometry.dispose();carMesh.geamM.geometry=doarGeam(G2)}g.dispose();q.o=G2.attributes.position.array.slice();q.n=n;q.t=q.g=null;q.anim=0;q.nr=G2.attributes.normal.array.slice();DEF.pn=new Uint8Array(n);for(let i=0;i<n;i++)if(pn[i])DEF.pn[i]=1;
 // până unde ajunge caroseria pe fiecare față, ca să se știe ce atinge obstacolul
 DEF.e=[0,1,2,3].map(()=>new Float32Array(DA*DY).fill(-9));const O=q.o,D=DEF;D.L=t.hl;D.W=t.hw;D.zr=zr;D.hf=new Float32Array(DA).fill(-9);
 for(let v=0;v<n;v++){const k=S.kd[v];if(k===3||k===9||k===12)continue;const x=O[v*3],y=O[v*3+1],z=O[v*3+2],iy=clamp(Math.round(defY(y)),0,DY-1);
  if(Math.abs(x)<hw+.02){const ia=clamp(Math.round((x/hw+1)*.5*(DA-1)),0,DA-1);for(let f=0;f<2;f++){const e=f?-z:z;if(e>1&&e>D.e[f][ia*DY+iy])D.e[f][ia*DY+iy]=e}if(DEF.pn[v]&&z>D.hf[ia])D.hf[ia]=z;
   const iz=clamp(Math.round((z/t.hl+1)*.5*(DA-1)),0,DA-1),f=x>0?2:3,e=Math.abs(x);if(e>D.e[f][iz*DY+iy])D.e[f][iz*DY+iy]=e}}
 for(const E of D.e){for(let pas=0;pas<8;pas++){const c=E.slice();for(let a=0;a<DA;a++)for(let y=0;y<DY;y++)if(c[a*DY+y]<-1){let m=-9;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=a+i,w=y+j;if(u>=0&&u<DA&&w>=0&&w<DY)m=Math.max(m,c[u*DY+w])}E[a*DY+y]=m}}for(let i=0;i<E.length;i++)if(E[i]<0)E[i]=0}
 for(let p=0;p<DA;p++)for(let a=0;a<DA;a++)if(D.hf[a]<0){const m=Math.max(a?D.hf[a-1]:-9,a<DA-1?D.hf[a+1]:-9);if(m>0)D.hf[a]=m}}
const defY=y=>(y-.2)/.13;
const defIa=(G,a,y)=>{a=clamp(a,0,DA-1.001);y=clamp(y,0,DY-1.001);const i=a|0,j=y|0,u=a-i,v=y-j,k=i*DY+j;return(G[k]*(1-v)+G[k+1]*v)*(1-u)+(G[k+DY]*(1-v)+G[k+DY+1]*v)*u};
/* zgomot fix, din colț în colț: rupe simetria */
const defZ=(a,b,s)=>{const h=(i,j)=>{const v=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return v-Math.floor(v)},i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;return((h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v)*2-1};
/* o lovitură nouă: fel = zid, stâlp sau mașină */
function defLoveste(p,n,depth,spread,fel){const D=DEF,ox=-n.x,oz=-n.z,long=Math.abs(oz)>.62,f=long?(oz>0?0:1):(ox>0?2:3),G=D.f[f],E=D.e[f],F=fata(f),half=long?D.W:D.L,oN=Math.max(.45,Math.abs(long?oz:ox)),oT=long?ox:oz,pa=long?p.x:p.z,spr=fel==='zid'?9:fel==='stalp'?.12:Math.max(.5,spread),cab=long?CAB[f]:.42;
 let m=-9;const S=(i,j)=>{const a=(i/(DA-1)*2-1)*half;return a*oT+(E[i*DY+j]-G[i*DY+j])*oN},over=j=>{const y=.2+j*.13;return fel==='masina'?Math.max(0,y-.72)*.9+Math.max(0,.36-y)*.5:fel==='stalp'?Math.max(0,y-1)*.5:0};
 const r=i=>Math.max(0,Math.abs((i/(DA-1)*2-1)*half-pa)-spr);
 for(let i=0;i<DA;i++)if(r(i)<.12)for(let j=0;j<DY;j++)if(E[i*DY+j]>.3)m=Math.max(m,S(i,j)-over(j));
 if(m<-8)return;const PL=m-depth,pan=fel==='stalp'?.95:1.7;let mx=0;
 for(let i=0;i<DA;i++)for(let j=0;j<DY;j++){const k=i*DY+j,a=(i/(DA-1)*2-1)*half;if(E[k]<.3)continue;let c=(S(i,j)-over(j)-PL-r(i)*pan)/oN;if(c<=0)continue;c*=1+.10*defZ(a*3.1,j*.45,D.s[0]);const mxc=long?(E[k]-cab)*.86:Math.min(.21,Math.max(.05,E[k]-.56));{const v=G[k]+c;G[k]=long?Math.min(mxc,v):mxc*(1-Math.exp(-v/mxc*1.15))};mx=Math.max(mx,G[k])}
 // tabla din jur este trasă după partea lovită
 const N=G.slice();for(let i=0;i<DA;i++)for(let j=0;j<DY;j++){let v=0;for(const[u,w]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+u,b=j+w;if(a>=0&&a<DA&&b>=0&&b<DY)v=Math.max(v,N[a*DY+b])}G[i*DY+j]=Math.max(N[i*DY+j],v*(long?.62:.66)-.012)}
 D.on=1;return mx}
/* unde ajunge un punct al caroseriei; R = [x, y, z, cât e mototolit, cât e zgâriat] */
const DR=[0,0,0,0,0];
function defPunct(x,y,z,K,pn){const D=DEF,R=DR,hw=D.W,s1=D.s[1],s2=D.s[2],ax=Math.abs(x),sx=x<0?-1:1;let X=x,Y=y,Z=z,cr=0,zg=0;const ia=(x/hw+1)*.5*(DA-1),iz=(z/D.L+1)*.5*(DA-1),iy=defY(y);
 for(let f=0;f<2;f++){const S=f?-1:1,za=z*S,cab=CAB[f];if(za<=cab)continue;const E=Math.max(cab+.2,defIa(D.e[f],ia,iy));
  if(!f&&pn){ // capota: două bucăți drepte, prinse la mijloc
   const h=clamp(ia,0,DA-1.001),i=h|0,hf=D.hf[i]*(1-h+i)+D.hf[i+1]*(h-i),L=Math.max(.3,hf-D.zr),hy=defY(CAR.t.top(hf)-.05),ch=Math.max(0,.4*defIa(D.f[0],ia,hy)+.2*(defIa(D.f[0],ia-4,hy)+defIa(D.f[0],ia+4,hy)+defIa(D.f[0],ia<16?ia+8:ia-8,hy))-.025),w=clamp((z-D.zr)/L,0,1.05);if(ch<=0)continue;
   const a=L*(.50+.07*s1)+x*.16*s2+.012*defZ(x*5,1,s1),b=L-a,bz=Math.max(L-ch,Math.abs(a-b)+.02,.3*L),pr=(a*a-b*b+bz*bz)/(2*bz),H=Math.min(.36,Math.sqrt(Math.max(0,a*a-pr*pr))*.80);let q=w*L;if(Math.abs(q-a)<.035)q=a;
   const zc=q<=a?pr*q/a:pr+(bz-pr)*(q-a)/b,u=q<=a?q/a:1-(q-a)/b,fr=Math.min(.028,ch*.10)*tri(z/.26+x*.9*s2)*sat(w*3)*(q>a?1:.35);
   Z=D.zr+zc;Y+=H*u*(1-.10*Math.pow(ax/hw,2))+fr+Math.max(0,ch-.42)*.35*w;cr=Math.max(cr,sat(ch*1.1+Math.abs(fr)*9)*(.35+.65*sat(1-Math.abs(q-a)/.22)));zg=Math.max(zg,sat(H*3.2)*sat(1-Math.abs(q-a)/.045)*.62,sat(ch*2)*sat((w-.93)*14)*.6);continue}
  const c=defIa(D.f[f],ia,iy);if(c<.002)continue;const u=(za-cab)/(E-cab),g=sat((u-.08)/.74),m=1-Math.abs(clamp(u,0,1)-.5)*2;let dz=c*g;
  if(K!==12&&K!==9){const j=Math.min(.032,c*.09)*sat((u-.7)*5);dz+=j*defZ(x*7,y*8,s1);Y+=j*.8*defZ(x*6+4,y*7,s2)}
  if(y<.6)Y-=c*.05*g;
  if(ax>hw*.6&&K!==9){const k=tri(.5*u+.25+.08*s2+y*.12),t=sat(m*1.35-.1)*sat((y-.28)*3.2),b=Math.min(.10,c*.30)*t;X+=sx*b*(.75+.25*k);Y+=b*.55*sat((y-.62)*4);cr=Math.max(cr,b*5);zg=Math.max(zg,b*5*sat(1-Math.abs(u-.5)/.05)*.5)}
  if(f&&y>.8)Y+=Math.min(.16,c*.42)*sat(m*1.4)*sat((y-.8)*6);
  Z-=S*dz;cr=Math.max(cr,sat(c*1.25)*sat((u-.35)*2.2));zg=Math.max(zg,sat(.25+c*1.5)*sat((za-E+.09)/.06)*(K===9?0:1))}
 for(let f=2;f<4;f++){const S=f===2?1:-1;if(x*S<.12)continue;const c=defIa(D.f[f],iz,iy);if(c<.002)continue;const E=Math.max(.5,defIa(D.e[f],iz,iy)),q=sat((ax-.14)/(E-.14));let d=c*q*(.35+.65*q);
  if(K!==9&&K!==3){const w=Math.min(.02,c*.11);d+=w*tri(z/.31+y*1.1*s1+.2*defZ(z*3,y*3,s2))*sat(c*12);Y+=w*.5*defZ(z*5,y*6,s1)}
  if(E-ax>.03)d=Math.max(d,ax-(E-c)+Math.min(.07,(E-ax)*.8)+(K===9||E-ax>.06?Math.min(.09,c*.6):0)); // ce e în spatele tablei rămâne în spatele ei
  X-=S*d;cr=Math.max(cr,sat(c*1.7)*(.4+.6*Math.abs(defZ(z*4,y*4,s1))));zg=Math.max(zg,sat(.2+c*1.6)*sat((ax-E+.07)/.05)*sat((c-.02)*20)*(K===9?0:1));}
 // portiera lovită nu mai stă la fel cu restul: marginea din spate rămâne ieșită
 if(D.us&&ax>hw*.62&&K!==9)for(const u of D.us)if(u.s===sx&&z>u.a&&z<u.b&&y>.24&&y<CAR.t.top(0)-.1)X+=sx*u.d*sat((u.b-z)/(u.b-u.a));
 R[0]=X;R[1]=Math.max(.05,Y);R[2]=Z;R[3]=cr;R[4]=zg;return R}
function defCalc(acum){const D=DEF,q=carParts[0],n=q.n,o=q.o,gm=q.m.geometry,A=gm.attributes,K=A.kd.array,dg=A.dmg.array,P=q.t||(q.t=new Float32Array(n*3)),g=q.g||(q.g=new Float32Array(n*2));
 // cât sunt strâmbate portierele
 D.us=[];{const r=carU.fdR.value,b=r.y-.02,a=r.x+.02,a2=a-.98;for(const s of[1,-1])for(const[x,y]of[[a,b],[a2,a-.03]]){let m=0;for(let z=x+.1;z<y;z+=.12)for(const h of[.45,.7])m=Math.max(m,defIa(D.f[s>0?2:3],(z/D.L+1)*.5*(DA-1),defY(h)));if(m>.05)D.us.push({s,a:x,b:y,d:Math.min(.045,m*.2)})}}
 for(let i=0,j=0;i<n;i++,j+=3){const R=defPunct(o[j],o[j+1],o[j+2],K[i],D.pn[i]);P[j]=R[0];P[j+1]=R[1];P[j+2]=R[2];g[i*2]=Math.max(g[i*2],R[3]);g[i*2+1]=Math.max(g[i*2+1],dg[i*2+1],R[4])}
 // lumina: normala veche plus schimbarea de înclinare a tablei
 const I=gm.ix0||gm.index.array,N=[o,P].map(V=>{const N=new Float32Array(n*3);for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,ux=V[b]-V[a],uy=V[b+1]-V[a+1],uz=V[b+2]-V[a+2],vx=V[c]-V[a],vy=V[c+1]-V[a+1],vz=V[c+2]-V[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){N[k]+=x;N[k+1]+=y;N[k+2]+=z}}for(let i=0;i<n*3;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N}),nr=A.normal.array;
 for(let i=0;i<n*3;i+=3){if(g[i/3*2]<.004)continue;let s=N[0][i]*q.nr[i]+N[0][i+1]*q.nr[i+1]+N[0][i+2]*q.nr[i+2]<0?-1:1;const x=q.nr[i]+s*(N[1][i]-N[0][i]),y=q.nr[i+1]+s*(N[1][i+1]-N[0][i+1]),z=q.nr[i+2]+s*(N[1][i+2]-N[0][i+2]),l=Math.hypot(x,y,z)||1;nr[i]=x/l;nr[i+1]=y/l;nr[i+2]=z/l}A.normal.needsUpdate=true;
 hull=HULL0.map(h=>{const R=defPunct(h[0],.47,h[1],1,0);return{x:R[0],z:R[2]}});
 defMotor();if(acum){A.position.array.set(P);dg.set(g);A.position.needsUpdate=A.dmg.needsUpdate=true;q.anim=0}else q.anim=.3}
/* ce se vede sub capota ridicată */
function defMotor(){const D=DEF,c=defIa(D.f[0],(DA-1)/2,defY(.72)),l=Math.max(c,defIa(D.f[0],5,defY(.72)),defIa(D.f[0],DA-6,defY(.72)));if(l<.06)return;if(!D.mot){const G=[],W=D.W,b=(x,y,z,sx,sy,sz,c)=>{const g=new THREE.BoxGeometry(sx,sy,sz);g.translate(x,y,z);G.push([g,c])};
  b(0,.36,.5,W*1.5,.10,1,'#0b0c0d');b(-.05,.56,.52,.62,.30,.50,'#25272a');b(-.05,.72,.52,.46,.05,.34,'#17181a');b(W*.52,.58,.26,.24,.24,.24,'#101113');b(W*.52,.705,.26,.20,.02,.18,'#3a3d41');b(-W*.52,.60,.38,.20,.20,.30,'#43464a');b(-W*.50,.70,.72,.16,.10,.16,'#c9ccc6');b(0,.56,.96,W*1.15,.34,.05,'#33373b');b(0,.62,.03,W*1.55,.34,.05,'#0d0e10');for(let i=0;i<5;i++)b(-.24+i*.10,.755,.52,.025,.03,.30,'#4a4e53');
  const m=new THREE.Mesh(mergeGeo(G),atm(new THREE.MeshLambertMaterial({vertexColors:true}),'veh'));m.frustumCulled=false;carMesh.susp.add(m);PIE.L.push(m);D.mot=m}
 const z0=CAB[0]+.12,z1=Math.max(z0+.18,defIa(D.e[0],(DA-1)/2,defY(.6))-l-.12);D.mot.position.z=z0;D.mot.scale.z=z1-z0;D.mot.position.y=Math.min(0,CAR.t.top(z0+.3)-.93)}
function defGata(){const q=carParts[0],D=DEF;D.on=0;D.f=defNou();D.us=null;D.mot=null;D.s=[Math.random()*9,Math.random()*2-1,Math.random()*2-1];if(q&&q.taiat){const a=q.m.geometry.attributes.normal;a.array.set(q.nr);a.needsUpdate=true}}
function deform(p,n,depth,spread,pole,fel){if(!CAR.t||!CAR.t.real||!carParts[0].m.geometry.attributes.kd)return deformV(p,n,depth,spread,pole);
 taieTabla();if(!DEF.f||DEF.k!==carMesh.uuid){DEF.k=carMesh.uuid;defGata()}const mx=defLoveste(p,n,depth,spread,fel||(pole?'stalp':'zid'));if(!mx)return;if(DEF.tc&&performance.now()-DEF.tc<90){DEF.rest=1;return}DEF.tc=performance.now();defCalc();
 for(const w of wheels){if(w.off)continue;const q=w.pivot.position,R=defPunct(w.base.x,.36,w.base.z,9,0),d=Math.hypot(R[0]-w.base.x,R[2]-w.base.z);if(d<.012)continue;q.x=w.base.x+clamp((R[0]-w.base.x)*.6,-.16,.16);q.z=w.base.z+clamp((R[2]-w.base.z)*.9,-.30,.30);w.toe=clamp(w.toe+(Math.random()-.5)*Math.min(.6,d*2.2),-.5,.5);w.camber=clamp(w.camber+d*.5,0,.35)}}

/* mașinile desenate simplu păstrează îndoirea veche */
function deformV(p,n,depth,spread,pole){
 const F=crushField(p,n,depth,spread,pole);
 for(const q of carParts){
  const a=q.m.geometry.attributes.position,P=q.t||(q.t=a.array.slice()),o=q.o,G=q.m.geometry.attributes.dmg,g=q.g||(q.g=G.array.slice());let ch=false;for(let i=1;i<g.length;i+=2)g[i]=Math.max(g[i],G.array[i]);
  for(let i=0,j=0;i<q.n;i++,j+=3){
   const r=F(P[j],P[j+1],P[j+2]);if(!r)continue;ch=true;
   P[j]=o[j]+clamp(P[j]+r[0]-o[j],-.6,.6);P[j+1]=Math.max(.06,o[j+1]+clamp(P[j+1]+r[1]-o[j+1],-.3,.42));P[j+2]=o[j+2]+clamp(P[j+2]+r[2]-o[j+2],-1.42,1.2);
   g[i*2]=Math.min(1,g[i*2]+r[3]*1.5);g[i*2+1]=Math.min(1,g[i*2+1]+r[3]*.8);
  }
  if(ch)q.anim=.3;
 }
 hull.forEach((h,i)=>{const r=F(h.x,.6,h.z);if(!r)return;h.x=HULL0[i][0]+clamp(h.x+r[0]*.95-HULL0[i][0],-.55,.55);h.z=HULL0[i][1]+clamp(h.z+r[2]*.95-HULL0[i][1],-1.35,1.1)});
 for(const w of wheels){if(w.off)continue;const q=w.pivot.position,r=F(q.x,.4,q.z);if(!r)continue;
  q.x=w.base.x+clamp(q.x+r[0]*.35-w.base.x,-.16,.16);q.z=w.base.z+clamp(q.z+r[2]*.55-w.base.z,-.34,.34);w.toe=clamp(w.toe+(Math.random()-.5)*r[3]*.9,-.5,.5);w.camber=clamp(w.camber+r[3]*.35,0,.4)}
 const pr=F(0,.33,-2.03);if(pr&&pr[3]>.12)carMesh.plate.visible=false;
}
/* tabla ajunge la forma strivită în circa o zecime de secundă */
/* ================= PIESE CARE SE DESPRIND =================
   Bara atârnă de o parte sau cade, farul lovit și oglinda se desprind, iar cioburile rămân pe drum.
   Piesele se taie din modelul mașinii: aceleași puncte, altă listă de triunghiuri. */
const PIE={L:[],b:{}};
function piesaTaie(pred){const q=carParts[0];if(!q||!CAR.t||!CAR.t.real)return null;const g=q.m.geometry,ix=g.index,A=ix.array,o=q.o;if(!g.ix0)g.ix0=A.slice();const K=g.attributes.kd.array,I=[];let x0=9,x1=-9,y0=9,y1=-9,z0=9,z1=-9;
 for(let i=0;i<A.length;i+=3){const a=A[i],b=A[i+1],c=A[i+2];if(a===b)continue;let ok=true;for(const v of[a,b,c])if(!pred(o[v*3],o[v*3+1],o[v*3+2],K[v])){ok=false;break}if(!ok)continue;I.push(a,b,c);A[i]=A[i+1]=A[i+2]=a;for(const v of[a,b,c]){x0=Math.min(x0,o[v*3]);x1=Math.max(x1,o[v*3]);y0=Math.min(y0,o[v*3+1]);y1=Math.max(y1,o[v*3+1]);z0=Math.min(z0,o[v*3+2]);z1=Math.max(z1,o[v*3+2])}}
 if(I.length<9)return null;ix.needsUpdate=true;const G2=new THREE.BufferGeometry();for(const k in g.attributes)G2.setAttribute(k,g.attributes[k]);G2.setIndex(I);const m=new THREE.Mesh(G2,carMesh.mats.paint);m.frustumCulled=false;m.castShadow=true;const w=new THREE.Group(),c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];m.position.set(-c[0],-c[1],-c[2]);w.add(m);return{g:w,m,c,box:[x0,x1,y0,y1,z0,z1]}}
/* piesa cade pe drum și rămâne acolo */
function piesaJos(P,v,n){const q=toWorld(car,{x:P.c[0],z:P.c[2]});P.g.rotation.set(0,car.a,0);loose(P.g,q.x,P.c[1],q.z,car.vx*.5+n.x*v*.12+(Math.random()-.5)*2,1.2+Math.random()*1.4,car.vz*.5+n.z*v*.12+(Math.random()-.5)*2,.07);const w=wreck[wreck.length-1];w.sx*=.35;w.sz*=.35}
function piesaBara(f,sd,jos,v,n){const k=f?'f':'s',B=PIE.b[k];if(B&&!B.on)return;
 if(B&&B.on){if(!jos)return;B.on=0;carMesh.susp.remove(B.p);B.p.remove(B.P.g);const c=B.P.c;piesaJos({g:B.P.g,c},v,n);return}
 const zf=WZ[0]+WR+.06,zs=WZ[1]-WR-.06,P=piesaTaie(f?(x,y,z,K)=>z>zf&&y<.60&&K!==4&&K!==3:(x,y,z,K)=>z<zs&&y<.62&&K!==5&&K!==3);if(!P){PIE.b[k]={on:0};return}
 // ce se vede în spatele barei
 const s=new THREE.Mesh(new THREE.BoxGeometry((CAR.t.hw-.16)*2,.26,.2),atm(new THREE.MeshLambertMaterial({color:C('#17181a')}),'veh'));s.position.set(0,.44,f?P.box[5]-.42-(CAR.t.hl-hullZ(1)):P.box[4]+.42);s.frustumCulled=false;carMesh.susp.add(s);PIE.L.push(s);
 if(jos){PIE.b[k]={on:0};piesaJos(P,v,n);return}
 const p=new THREE.Group(),px=sd*(CAR.t.hw-.12);p.position.set(px,.5,P.c[2]);P.g.position.set(P.c[0]-px,P.c[1]-.5,0);p.add(P.g);carMesh.susp.add(p);PIE.L.push(p);PIE.b[k]={on:1,p,P,sd,f,a:0,w:0,to:Math.asin(clamp((P.box[2]-.05)/(CAR.t.hw*1.7),.06,.3)),km:0}}
const hullZ=s=>{let z=0;for(const h of hull)if(h.z*s>z*s)z=h.z;return Math.abs(z)};
function piesaFar(sd,v,n){const k='far'+sd;if(PIE.b[k])return;PIE.b[k]={on:0};const P=piesaTaie((x,y,z,K)=>K===4&&x*sd>.2&&y>.5);if(P)piesaJos(P,v,n)}
function piesaOglinda(sd,v,n){const k='ogl'+sd;if(PIE.b[k]||!CAR.t.real)return;PIE.b[k]={on:0};const t=CAR.t,z=t.u[1],P=piesaTaie((x,y,q)=>x*sd>t.hwf(z-.2)-.03&&y>t.belt(0)-.16&&y<t.belt(0)+.24&&q<z+.12&&q>z-1.0);if(P&&P.box[1]-P.box[0]>.07)piesaJos(P,v,n)}
/* cioburi și bucățele de plastic, rămase pe asfalt */
const CIOB={n:0,m:null};
function cioburi(p,n,v){if(!CIOB.m||CIOB.m.parent!==scene){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,-.35,.55,0,-.2,-.1,0,.5],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));CIOB.m=new THREE.InstancedMesh(g,atm(new THREE.MeshPhongMaterial({color:0xffffff,shininess:120,specular:0xffffff,side:THREE.DoubleSide}),'n'),420);CIOB.m.setColorAt(0,new THREE.Color(1,1,1));for(let i=0;i<420;i++)CIOB.m.setMatrixAt(i,ZEROM);CIOB.m.frustumCulled=false;CIOB.m.receiveShadow=true;CIOB.n=0;scene.add(CIOB.m)}
 const N=Math.min(120,Math.round(14+v*6)),col=new THREE.Color();for(let i=0;i<N;i++){const a=Math.random()*6.283,r=Math.pow(Math.random(),.7)*(1.1+v*.10),x=p.x+Math.cos(a)*r+n.x*v*.07,z=p.z+Math.sin(a)*r+n.z*v*.07,s=.018+Math.random()*Math.random()*.075,j=CIOB.n++%420;E3.set((Math.random()-.5)*.35,Math.random()*6.28,(Math.random()-.5)*.35);Q.setFromEuler(E3);CIOB.m.setMatrixAt(j,M4.compose(V3.set(x,groundY(x,z,car.gy+1)+.022+Math.random()*.012,z),Q,S3.set(s,1,s*(.6+Math.random()*.8))));S3.set(1,1,1);const u=Math.random();CIOB.m.setColorAt(j,u<.62?col.setRGB(.72,.82,.84):u<.78?col.setRGB(.05,.05,.055):u<.9?col.copy(C(paintHex())):col.setRGB(.75,.08,.05))}CIOB.m.instanceMatrix.needsUpdate=CIOB.m.instanceColor.needsUpdate=true}
/* ce se desprinde la o izbitură: lp = unde, ln = din ce parte, d = cât s-a îndoit */
function piese(p,lp,ln,d,v,n){if(v>4.5)cioburi(p,n,v);const f=lp.z>0,sd=lp.x>=0?1:-1;
 if(Math.abs(ln.z)>.6&&Math.abs(lp.z)>1.2){if(d>.21)piesaBara(f,-sd,d>.55||PIE.b[f?'f':'s']&&d>.2,v,n);if(f&&d>.22){if(Math.abs(lp.x)>.25||d>.5)piesaFar(sd,v,n);if(d>.62&&Math.abs(lp.x)<.5)piesaFar(-sd,v,n)}}
 else if(Math.abs(ln.x)>.6&&d>.10&&lp.z>-.4)piesaOglinda(sd,v,n)}
/* bara atârnată se leagănă și scoate scântei pe asfalt */
function pieseStep(dt){for(const k of['f','s']){const B=PIE.b[k];if(!B||!B.on)continue;const v=Math.abs(car.fwd);B.w+=(-(B.a-B.to)*60-B.w*5)*dt+(Math.random()-.5)*Math.min(8,v)*dt*1.6;B.a=clamp(B.a+B.w*dt,0,B.to+.02);if(B.a>=B.to&&B.w>0)B.w*=-.25;B.p.rotation.z=B.sd*B.a;B.km+=v*dt;if(v>4&&B.a>B.to*.85&&Math.random()<dt*Math.min(30,v*2)){const q=toWorld(car,{x:-B.sd*CAR.t.hw*.8,z:B.P.c[2]});spark(q.x,car.gy+.05,q.z,-car.vx*.1+(Math.random()-.5),.6+Math.random(),-car.vz*.1+(Math.random()-.5),[1,.72,.3])}
  if(B.km>420&&v>6)piesaBara(B.f,B.sd,true,2,{x:0,z:0})}}
function pieseGata(){for(const o of PIE.L)if(o.parent){o.parent.remove(o);o.traverse(q=>{if(q.isMesh&&q.geometry&&!q.geometry.attributes.kd)q.geometry.dispose()})}PIE.L=[];PIE.b={};const q=carParts[0],g=q&&q.m.geometry;if(g&&g.ix0){g.index.array.set(g.ix0);g.index.needsUpdate=true}}
function crumpleStep(dt){if(DEF.rest&&performance.now()-DEF.tc>90){DEF.rest=0;DEF.tc=performance.now();if(DEF.on)defCalc()}for(const q of carParts){if(!(q.anim>0))continue;q.anim-=dt;const k=q.anim<=0?1:1-Math.exp(-dt*22),a=q.m.geometry.attributes.position,A=a.array,G=q.m.geometry.attributes.dmg,g=G.array;for(let i=0;i<A.length;i++)A[i]+=(q.t[i]-A[i])*k;for(let i=0;i<g.length;i++)if(q.g[i]>g[i])g[i]+=(q.g[i]-g[i])*k;a.needsUpdate=G.needsUpdate=true}}
/* atingere ușoară: doar vopseaua, fără tablă îndoită */
let lastScr=0;
function scratch(p,n,amount,spread){
 const t=performance.now();if(t-lastScr<50)return;lastScr=t;
 const ox=-n.x,oz=-n.z,ext=p.x*ox+p.z*oz,R=.16+spread;
 for(const q of carParts){if(q.mat!=='paint'&&q.mat!=='paint2')continue;const P=q.m.geometry.attributes.position.array,G=q.m.geometry.attributes.dmg,g=G.array;let ch=false;
  for(let i=0,j=0;i<q.n;i++,j+=3){const e=ext-(P[j]*ox+P[j+2]*oz);if(e>.1||P[j+1]>.95)continue;const lat=(P[j]-p.x)*oz-(P[j+2]-p.z)*ox,f=Math.exp(-Math.pow(lat/R,2))*sat(1-e/.1);if(f<.05)continue;
   g[i*2+1]=Math.min(1,g[i*2+1]+amount*f);ch=true}
  if(ch)G.needsUpdate=true}
}
function repair(){if(RST.on)roataFin();pieseGata();if(DEF.f)defGata();carU.shR&&carU.shR.value.set(0,.9,2,.5);
 for(const q of carParts){const g=q.m.geometry;g.attributes.position.array.set(q.o);g.attributes.dmg.array.fill(0);q.t=q.g=null;q.anim=0;g.attributes.position.needsUpdate=g.attributes.dmg.needsUpdate=true}
 hull=HULL0.map(p=>({x:p[0],z:p[1]}));carU.shock.value=carU.dead.value=0;carMesh.plate.visible=true;
 for(const w of wheels){w.pivot.position.copy(w.base);w.toe=w.camber=0;w.off=false;w.pivot.visible=true}
 for(const d of wreck)scene.remove(d.o);wreck=[];podIntreg();
}
/* piese care zboară: roți și bucăți de tablă */
function loose(o,x,y,z,vx,vy,vz,r){o.position.set(x,y+groundY(x,z,car.gy+1),z);scene.add(o);wreck.push({o,vx,vy,vz,r,sx:(Math.random()-.5)*14,sz:(Math.random()-.5)*14})}
function loseWheel(c,w){
 if(w.off)return;w.off=true;w.pivot.visible=false;const p=toWorld(c,{x:w.pivot.position.x,z:w.pivot.position.z}),o=w.w.clone();o.rotation.set(0,c.a,0);
 loose(o,p.x,.4,p.z,c.vx*.6+Math.cos(c.a)*w.x*3+(Math.random()-.5)*3,2.5+Math.random()*2.5,c.vz*.6-Math.sin(c.a)*w.x*3+(Math.random()-.5)*3,WR);
}
const plateGeo=(()=>{const g=new THREE.PlaneGeometry(.42,.26,5,3),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,tri(p.getX(i)*6+p.getY(i)*3)*.03+p.getX(i)*p.getX(i)*.7);const q=g.toNonIndexed();q.computeVertexNormals();return q})();
function shed(p,n,count,v){for(let i=0;i<count;i++){const m=new THREE.Mesh(plateGeo,new THREE.MeshStandardMaterial({color:C(i%3?paintHex():'#17181a'),roughness:.5,metalness:.4,side:THREE.DoubleSide,envMap:environment()}));
 const s=.12+Math.random()*Math.random()*.55;m.scale.set(s,s*(.5+Math.random()),s);m.castShadow=true;loose(m,p.x,.4+Math.random()*.4,p.z,n.x*v*.25+(Math.random()-.5)*v*.4,2+Math.random()*4,n.z*v*.25+(Math.random()-.5)*v*.4,.04)}}
function wreckStep(dt){for(const d of wreck){const p=d.o.position;d.vy-=9.8*dt;p.x+=d.vx*dt;p.y+=d.vy*dt;p.z+=d.vz*dt;
 const g0=groundY(p.x,p.z,p.y+1);if(p.y<d.r+g0){p.y=d.r+g0;d.vy=Math.abs(d.vy)>1?-d.vy*.35:0;const k=Math.exp(-dt*(d.r>.2?.9:5));d.vx*=k;d.vz*=k;const s=Math.hypot(d.vx,d.vz);if(s<.4){d.sx*=.85;d.sz*=.85}
  if(d.r<.2&&s<1){d.o.rotation.x+=(-Math.PI/2-d.o.rotation.x)*Math.min(1,dt*6);d.sx=d.sz=0}}
 if(inBuilding(p)){d.vx*=-.4;d.vz*=-.4;p.x+=d.vx*dt*3;p.z+=d.vz*dt*3}
 d.o.rotation.x+=d.sx*dt;d.o.rotation.z+=d.sz*dt}}
function respawn(from){
 if(from.fix)return place(from);
 const n=roadAt(from)||nearestRoad(from),s=n.s,l=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)||1,dx=(s.b.x-s.a.x)/l,dz=(s.b.z-s.a.z)/l;
 let a=Math.atan2(dx,dz);if(car&&!s.oneway&&Math.cos(car.a-a)<0)a+=Math.PI;
 const o=s.off||0,x=n.q.x-Math.cos(a)*o,z=n.q.z+Math.sin(a)*o;
 place(locLiber(x,z,a));
}
function place({x,z,a}){
 car={x,z,a,gy:groundY(x,z),tp:0,tr:0,fall:0,vx:0,vz:0,r:0,steer:0,gas:0,gear:1,shift:0,rpm:900,ax:0,ay:0,engine:1,health:1,pull:0,slipF:0,slipR:0,spin:0,
  y:0,vy:0,roll:0,pitch:0,vr:0,vp:0,sink:0,shake:0,fwd:0,surfF:null,surfR:null,hF:0,fire:0,dead:false,lost:0};
 repair();$('msg').style.display='none';
}

/* ---------- comenzi ---------- */
const keys={};
const MAP={ShiftLeft:'sport',ShiftRight:'sport',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'brake'};
addEventListener('keydown',e=>{if(e.target.matches&&e.target.matches('input:not([type=checkbox]):not([type=range])'))return;startAudio();if(MAP[e.code]){keys[MAP[e.code]]=true;e.preventDefault()}if(e.repeat)return;if(running){if(e.code==='KeyC')nextCam();if(e.code==='KeyH')horn(true);if(e.code==='KeyQ')setBlink(1);if(e.code==='KeyE')setBlink(-1);if(e.code==='KeyN')toggleNames();if(e.code==='KeyX')avarii();if(e.code==='KeyV')ccSet();if(e.code==='KeyZ')lumZ();if(e.code==='KeyL')lumL();if(e.code==='KeyB')bordNou()}if(e.code==='KeyR'&&running)fixCar();if(e.code==='KeyT'&&running)goHome();if(e.code==='Escape'&&current&&$('start').style.display==='none'){if(!$('ask').hidden)$('askN').onclick();else if(!ED.on)showMenu($('menuP').hidden)}});
addEventListener('keyup',e=>{if(e.code==='KeyH')horn(false);if(MAP[e.code])keys[MAP[e.code]]=false});
const letGo=()=>{CC.on=0;horn(false);for(const k in keys)keys[k]=false;joyEnd()};addEventListener('blur',letGo);document.addEventListener('visibilitychange',()=>{if(document.hidden)letGo()});
/* joystick pentru un singur deget, fix în dreapta jos; sus = accelerație, jos = frână, lateral = volan */
const joy={id:null,x0:0,y0:0,x:0,y:0},JR=62;
function joyDraw(){const b=$('joy').style;b.left=joy.x0+'px';b.top=joy.y0+'px';$('joy').className=joy.id===null?'idle':'';$('knob').style.transform=`translate(${joy.x*JR}px,${-joy.y*JR}px)`}
function joyStart(e){startAudio();joy.id=e.pointerId;joyMove(e)}
function joyMove(e){let dx=e.clientX-joy.x0,dy=joy.y0-e.clientY;
 joy.x=clamp(dx/JR,-1,1);joy.y=clamp(dy/JR,-1,1);joyDraw()}
function joyEnd(){joy.id=null;joy.x=joy.y=0;joyDraw()}
function joyHome(){joy.x0=innerWidth-95;joy.y0=innerHeight-(innerWidth>innerHeight?92:112);joyDraw()}
addEventListener('resize',()=>{joy.id=null;joy.x=joy.y=0;joyHome()});
for(const[id,k]of[['hb','brake']]){const el=$(id);el.addEventListener('pointerdown',e=>{startAudio();keys[k]=true;try{el.setPointerCapture(e.pointerId)}catch(_){}});for(const ev of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,()=>keys[k]=false)}
let padR=false,padC=false,padL=false,padE=false;
function input(){
 const i={gas:keys.up?(keys.sport?1:.71):0,back:keys.down?1:0,steer:(keys.left?1:0)-(keys.right?1:0),hand:!!keys.brake};
 if(joy.id!==null){const x=joy.x,y=joy.y;if(Math.abs(x)>.1)i.steer=-Math.sign(x)*Math.pow((Math.abs(x)-.1)/.9,1.35);if(y>.16)i.gas=y>.97?1:.12+(y-.16)/.81*.59;if(y<-.22)i.back=Math.min(1,(-y-.22)/.6)}
 let g=null;try{g=[...navigator.getGamepads()].find(x=>x&&x.connected)}catch(_){}
 if(g){const x=g.axes[0]||0;if(Math.abs(x)>.12)i.steer=-Math.sign(x)*Math.pow((Math.abs(x)-.12)/.88,1.5);
  const b=k=>g.buttons[k]||{value:0,pressed:false};i.gas=Math.max(i.gas,b(7).value);i.back=Math.max(i.back,b(6).value);i.hand=i.hand||b(0).pressed;
  if(b(3).pressed&&!padR)fixCar();if(b(2).pressed&&!padC)nextCam();padR=b(3).pressed;padC=b(2).pressed;if(b(4).pressed&&!padL)setBlink(1);if(b(5).pressed&&!padE)setBlink(-1);padL=b(4).pressed;padE=b(5).pressed}
 return ccStep(i);
}

/* ---------- fizica mașinii ---------- */
const K={m:1450,I:2250,lf:1.40,lr:1.40,h:.44,gears:[3.55,2.1,1.42,1.06,.84,.68],final:3.9};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const torque=n=>{const x=n/6500;return 285*Math.max(0,.62+1.35*x-1.1*x*x)};
/* ce e sub roată: h = înălțime, mu = aderență, drag = cât ține mașina pe loc, rough = denivelări */
const SURF={asphalt:[1.02,170,0],concrete:[1,190,.1],paving_stones:[.88,320,.35],sett:[.84,380,.55],cobblestone:[.82,420,.65],gravel:[.62,900,.75],fine_gravel:[.66,800,.6],compacted:[.72,600,.45],unpaved:[.6,950,.8],dirt:[.58,1050,.85],ground:[.56,1100,.9],earth:[.56,1100,.9],grass:[.45,2600,1]};
const mk=(a,h,name)=>({mu:ICE?Math.min(a[0]*.9,name==='iarbă'?.30:.40)*FG:a[0]*GRIP*FG,drag:a[1],rough:a[2],h,name});
let ISL=[];
function surface(p){
 for(const i of ISL){const dx=p.x-i.x,dz=p.z-i.z;if(dx>i.r||dx<-i.r||dz>i.r||dz<-i.r)continue;const d=Math.hypot(dx,dz);if(d<i.r)return mk([.55,1100,.6],d>i.r1?.13:.13+(i.h-.13)*Math.min(1,(i.r1-d)/.45),'iarbă')}
 const r=roadAt(p);
 if(r&&r.d<0)return mk(SURF[r.s.surf]||SURF.asphalt,0,r.s.cls);
 if(at(cgrid,p).some(q=>inside(p,q)))return mk(SURF.asphalt,0,'colț');
 for(const h of hard)if(inside(p,h))return mk([.9,420,.28],0,'parcare');
 if(decks.length&&deckY(p.x,p.z,car?car.gy:undefined)!==null)return mk([.8,300,.4],0,'pod');
 const v=r&&r.s.vb?vbAt(r.s,p,r.q):null;if(r&&r.s.walk&&r.d<(v?v.t:r.s.ww)){if(v&&r.d<v.g)return mk([.55,1100,.6],.13,'iarbă');return mk([.8,1000,.5],.13,'trotuar')};
 if(wn>0&&pru(p))return firApa(p)?mk([.50,1900,.42],apaH(p),'apă'):mk([.56,520,.7],0,'prundiș');
 return mk([.62,420,.45],0,'iarbă');
}
function physics(c,dt,inp){
 const sa=Math.sin(c.a),ca=Math.cos(c.a),m=K.m,L=K.lf+K.lr;
 const vf=c.vx*sa+c.vz*ca,vl=c.vx*ca-c.vz*sa,sp=Math.hypot(vf,vl),av=Math.abs(vf);
 const mF=c.surfF.mu,mR=c.surfR.mu*1.07;
 // volan: unghiul maxim scade cu viteza, după cât poate ține cauciucul
 const lim=Math.min(.6,Math.atan(L*9.81*mF/Math.max(5,vf*vf))+.06),beta=sp>4&&vf>1?Math.atan2(vl,vf):0;
 const want=clamp(inp.steer*lim+(Math.abs(beta)>.05?beta*.75:0)+(c.pull+(c.pana?c.pana*.018:0))*Math.min(1,sp/8),-.62,.62);
 const rate=(Math.abs(want)<Math.abs(c.steer)||want*c.steer<0?3.6:2.1)/(1+av*.035);
 c.steer+=clamp(want-c.steer,-rate*dt,rate*dt);
 // accelerație / frână / marșarier
 let drive=0,brake=0;
 if(inp.gas){if(vf<-.8)brake=inp.gas;else drive=inp.gas}
 // frâna ținută apăsată oprește mașina și o ține pe loc; marșarierul intră abia la o nouă apăsare
 if(!inp.back)c.hold=false;else if(vf>.8)c.hold=true;
 if(inp.back){if(c.hold)brake=Math.max(brake,inp.back);else if(!inp.gas)drive=-inp.back}
 c.gas+=clamp(Math.abs(drive)-c.gas,-8*dt,5*dt);c.braking=brake;c.rev=drive<0||(vf<-.5&&!brake);
 // cutie automată
 const ratio=(c.rev?3.4:K.gears[c.gear-1])*K.final,wheelRpm=av/WR*ratio*9.549;
 c.rpm+=(Math.max(850+c.gas*1500,wheelRpm)-c.rpm)*Math.min(1,dt*14);
 c.shift=Math.max(0,c.shift-dt);
 if(c.rev)c.gear=1;else if(!c.shift){
  const k=sat((c.gas-.72)/.28); // mers normal: schimbă pe la 2300; cu accelerația la podea (Shift) trage până la 6000
  if(wheelRpm>2300+3700*k&&c.gear<6){c.gear++;c.shift=.22}
  else if(c.gear>1&&wheelRpm<1150+1950*k){c.gear--;c.shift=.14}}
 let Fd=c.shift>0||c.rpm>6700?0:torque(c.rpm)*ratio/WR*.87*c.gas*c.engine*POW*CAR.pw;
 // electrice: fără trepte, împing la fel de tare de pe loc, apoi scad cu viteza
 if(CAR.ev){c.shift=0;c.gear=1;c.rpm=850+av*62;Fd=av>CAR.vm/3.6?0:Math.min(CAR.pw*7950,CAR.cp*662/Math.max(av,1))*c.gas*c.engine*POW}
 if(drive<0)Fd=-Fd*.55*(vf<-9?0:1);
 if(!drive&&av>.5)Fd=-Math.sign(vf)*(160+ratio*45);
 // greutatea se mută în față la frânare și în spate la accelerare
 const NF=Math.max(900,m*(9.81*K.lr-c.ax*K.h)/L),NR=Math.max(900,m*(9.81*K.lf+c.ax*K.h)/L),capF=mF*NF,capR=mR*NR;
 const TR=CAR.dr===undefined?.42:CAR.dr; // partea din putere trimisă la roțile din față
 const stop=av*m/dt*.5;
 const pt=.9*(TR===1?1.22:TR===0?1.14:1)*(CAR.lim||1); // motorul stă greu peste roțile care trag
 const axle=(cap,share,hand)=>{
  let f=Fd*share,s=0;if(drive&&Math.abs(f)>cap*pt){s=Math.abs(f)/cap;f=Math.sign(f)*cap*pt}
  if(brake)f=-Math.sign(vf)*Math.min(cap*.95*brake,stop);
  if(hand)f=-Math.sign(vf)*Math.min(cap*.72,stop);
  return[f,s]};
 let[FxF,sF]=axle(capF,TR,false),[FxR,sR]=axle(capR,1-TR,inp.hand);
 const d=c.steer,cd=Math.cos(d),sd=Math.sin(d),vlf=vl+K.lf*c.r,vlr=vl-K.lr*c.r;
 const wx=cd*vf+sd*vlf,wy=-sd*vf+cd*vlf,aF=Math.atan2(wy,Math.max(Math.abs(wx),1.3)),aR=Math.atan2(vlr,Math.max(av,1.3));
 const tyre=(al,cap,fx)=>-cap*Math.sin(1.42*Math.atan(11.5*al))*Math.sqrt(Math.max(.06,1-Math.pow(fx/cap,2)));
 const lt=drive?pt/.9:1,FyF=tyre(aF,capF,FxF/lt),FyR=tyre(aR,capR,FxR/lt)*(inp.hand?.5:1);
 const roll=(c.surfF.drag+c.surfR.drag)/2*Math.min(1,av)*(1+av*.045);
 const Fx=FxF*cd-FyF*sd+FxR-Math.sign(vf)*roll-(CAR.cx||.5)*vf*sp+m*9.81*clamp(Math.sin(c.tp)+(REL.on?(T0(c.x-sa*1.4,c.z-ca*1.4)-T0(c.x+sa*1.4,c.z+ca*1.4))/2.8:0),-.26,.26),side=FxF*sd+FyF*cd,Fy=side+FyR-.52*vl*sp;
 let M=K.lf*side-K.lr*FyR-c.r*(inp.hand?250:1300);
 c.vx+=(Fx*sa+Fy*ca)/m*dt;c.vz+=(Fx*ca-Fy*sa)/m*dt;c.r+=M/K.I*dt;
 if(sp<.25&&!drive){const k=Math.exp(-dt*12);c.vx*=k;c.vz*=k;c.r*=k}
 c.a+=c.r*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;
 const f=Math.min(1,dt*12);c.ax+=(Fx/m-c.ax)*f;c.ay+=(Fy/m-c.ay)*f;c.fwd=vf;
 const hot=sp>3?1:0;c.slipF=hot*clamp((Math.abs(aF)-.13)*6,0,1);c.slipR=hot*Math.max(clamp((Math.abs(aR)-.13)*6,0,1),inp.hand?1:0);
 if(brake>.9&&sp>6)c.slipF=Math.max(c.slipF,.35);c.spinF=sF>1.05&&av<14?1:0;c.spinR=sR>1.05&&av<14?1:0;c.spin=c.spinF||c.spinR;if(c.spinF)c.slipF=Math.max(c.slipF,.6);if(c.spinR)c.slipR=Math.max(c.slipR,.6);
}
/* ---------- ciocniri ---------- */
const toWorld=(c,l)=>{const s=Math.sin(c.a),k=Math.cos(c.a);return{x:c.x+l.x*k+l.z*s,z:c.z-l.x*s+l.z*k}};
const toLocal=(c,p)=>{const s=Math.sin(c.a),k=Math.cos(c.a),x=p.x-c.x,z=p.z-c.z;return{x:x*k-z*s,z:x*s+z*k}};
function edgeNear(p,r){let b=null,d=1e9;for(let i=0;i<r.length;i++){const q=closest(p,r[i],r[(i+1)%r.length]),e=Math.hypot(q.x-p.x,q.z-p.z);if(e<d){d=e;b=q}}return{q:b,d}}
function resolve(c,p,n,depth,spread,give,pole){
 c.x+=n.x*depth;c.z+=n.z*depth;
 const dx=p.x-c.x,dz=p.z-c.z,px=c.vx+c.r*dz,pz=c.vz-c.r*dx,vn=px*n.x+pz*n.z;if(vn>=0)return 0;
 const arm=dz*n.x-dx*n.z,e=vn<-4?.06:.15,j=-(1+e)*vn/(1/K.m+arm*arm/K.I)*(give||1);
 const tx=-n.z,tz=n.x,vt=px*tx+pz*tz,at=dz*tx-dx*tz,jt=clamp(-vt/(1/K.m+at*at/K.I),-.3*j,.3*j);
 c.vx+=(j*n.x+jt*tx)/K.m;c.vz+=(j*n.z+jt*tz)/K.m;c.r+=(j*arm+jt*at)/K.I;
 hit(c,-vn*(give||1),p,n,spread,pole,Math.abs(vt));return-vn;
}
let FEL='';
function hit(c,v,p,n,spread,pole,slide){
 const lp=toLocal(c,p),s=Math.sin(c.a),k=Math.cos(c.a),ln={x:n.x*k-n.z*s,z:n.x*s+n.z*k};
 if(v>.25||slide>1.2){
  scratch(lp,ln,Math.min(.9,.1+v*.13+slide*.035),spread);
  if(slide>4&&Math.random()<.35)spark(p.x,.4+Math.random()*.4,p.z,n.x*2+(Math.random()-.5)*2,1.5+Math.random()*2,n.z*2+(Math.random()-.5)*2,[1,.72,.3]);
 }
 if(v>.6)crash(v);if(v>.9){fault('Producerea unui accident de circulație',21);modHit(v,!pole)}c.shake=Math.min(1.6,c.shake+Math.max(0,v-.8)*.05);
 if(v>12&&!npc.some(o=>Math.hypot(o.x-c.x,o.z-c.z)<7))accNou(null,v);if(v<3)return;
 if(!pole){ // perete drept: toată partea care ajunge la zid se strivește odată
  const ox=-ln.x,oz=-ln.z,ex=Math.max(...hull.map(h=>h.x*ox+h.z*oz)),dd=.1+Math.min(.5,crushDepth(v)),T=hull.filter(h=>h.x*ox+h.z*oz>ex-dd).map(h=>h.x*oz-h.z*ox),lo=Math.min(...T),hi=Math.max(...T),mid=(lo+hi)/2;
  if(hi-lo>.5){lp.x=ex*ox+mid*oz;lp.z=ex*oz-mid*ox;spread=(hi-lo)/2}}
 const long=Math.abs(ln.z)>.7,front=lp.z>1&&ln.z<-.3,depth=DMG*Math.min(crushDepth(v)*(pole?1.25:1),long?1.35:.52);
 deform(lp,ln,depth,spread,pole,FEL);piese(p,lp,ln,depth,v,n);{const w=carU.shR.value,r=.5+Math.min(1.35,depth)*1.5;if(r>w.w*.8)w.set(lp.x,.95,lp.z,r)}
 c.health=Math.max(0,c.health-depth*(long?.72:.9));
 if(front)c.engine=Math.max(0,c.engine-depth*1.05);
 if(lp.z>.6)c.pull=clamp(c.pull+(lp.x>=0?1:-1)*depth*.06,-.09,.09);
 carU.shock.value=Math.min(1,Math.max(carU.shock.value,(depth-.14)*1.15));
 c.vp+=(front?1:-.5)*Math.min(3.4,v*.075);c.vy+=Math.min(2.2,v*.05);c.vr+=ln.x*Math.min(3,v*.06);
 if(front&&depth>.62){const side=lp.x>=0?1:-1;for(const w of wheels)if(w.front&&(w.x===side||depth>1.05))loseWheel(c,w)}
 if(!long&&depth>.42)for(const w of wheels)if(Math.sign(w.x)===Math.sign(lp.x)&&Math.abs(w.z-lp.z)<.7)loseWheel(c,w);
 if(c.engine<.25||c.health<.08||(front&&depth>.8)){c.engine=0;if(!c.dead){c.dead=true;carU.dead.value=1;c.fire=depth>1.05?1:0;
  $('msg').firstChild.textContent='💥 Daună totală ('+Math.round(v*3.6)+' km/h)';setTimeout(()=>{if(car===c&&c.dead&&!c.sink&&$('act').hidden)$('msg').style.display='block'},1600)}}
 if(depth>.3)shed(p,n,Math.round(depth*13),v);
 for(let i=0;i<Math.min(150,v*4.2);i++)spark(p.x+(Math.random()-.5)*spread,.3+Math.random()*.8,p.z+(Math.random()-.5)*spread,n.x*v*.22+(Math.random()-.5)*(3+v*.25),1+Math.random()*(3+v*.12),n.z*v*.22+(Math.random()-.5)*(3+v*.25),Math.random()>.5?[.72,.82,.86]:[.06,.06,.07]);
 for(let i=0;i<1+depth*9;i++)puff(p.x+(Math.random()-.5)*1.6,.4+Math.random()*.6,p.z+(Math.random()-.5)*1.6,.5+depth*.5,[.5,.48,.45],1.3+Math.random());
}
/* ---------- gardul de lemn al podului ----------
   Peste 40 km/h, bucata lovită se rupe și mașina poate cădea. La „la punctul de pornire” sau reparație, gardul e întreg din nou. */
let PODG=[];
const podJos=(c,b)=>b.pod.jos||c.gy<b.pod.y-1.5; // sub pod gardul nu are cum să fie atins
function podRupe(c,b,n){const v=-(c.vx*n.x+c.vz*n.z),sp=Math.hypot(c.vx,c.vz);if(sp<11||v<3.2)return false;const P=b.pod;P.jos=1;P.m.visible=false;
 c.vx*=.93;c.vz*=.93;c.health=Math.max(.15,c.health-.04-sp*.002);c.shake=1;crash(5);
 const mt=podRupe.m||(podRupe.m=atm(new THREE.MeshLambertMaterial({color:C('#8a6f52')}),'n')),g=podRupe.g||(podRupe.g=[new THREE.BoxGeometry(.09,.11,2.1),new THREE.BoxGeometry(.13,1.1,.13)]);
 for(let k=0;k<7;k++){const u=(k-3)*.45,o=new THREE.Mesh(g[k%3?0:1],mt);o.castShadow=true;o.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);wreck.push({o,vx:c.vx*(.7+Math.random()*.5)+(Math.random()-.5)*3,vy:2+Math.random()*3.5,vz:c.vz*(.7+Math.random()*.5)+(Math.random()-.5)*3,r:.09,sx:(Math.random()-.5)*9,sz:(Math.random()-.5)*9});o.position.set(P.c[0]-P.n[1]*u,c.gy+.4+Math.random()*.7,P.c[1]+P.n[0]*u);scene.add(o)}
 return true}
function podIntreg(){for(const b of PODG)if(b.pod.jos){b.pod.jos=0;b.pod.m.visible=true}}
/* căderea de la înălțime: botul și puntea față iau lovitura */
/* ---------- căderea: roțile din față pleacă primele, botul se lasă, apoi mașina zboară, se rotește și lovește pământul ---------- */
function cadere(c,g,h){const gf=(g[0]+g[2])/2,gr=(g[1]+g[3])/2,q=(gf+gr)/2,hi=Math.max(gf,gr),lo=Math.min(gf,gr);
 if(!c.air&&!c.land){if(c.gy-lo<1.3)return false; // denivelările mici rămân cum erau
  if(c.gy-hi<.7){const s=gf<gr?1:-1;c.wp=(c.wp||0)+s*3.6*h;c.tp+=c.wp*h;c.gy=Math.max(lo,hi-1.35*Math.sin(Math.min(1.2,Math.abs(c.tp))));if(Math.abs(c.tp)>.62){c.air=1;c.fall=1.5;c.airT=0}return true}
  c.air=1;c.airT=0;c.fall=c.fall||0}
 if(c.air){c.airT+=h;c.fall+=9.8*h;c.gy-=c.fall*h;c.wp=(c.wp||0)+(c.airT<.5?.7*h:0);c.tp=clamp(c.tp+c.wp*h,-1.35,1.35);c.wr=c.wr===undefined?(Math.random()-.5)*.5:c.wr;c.tr=clamp(c.tr+c.wr*h,-.7,.7);
  if(!onRoad(c,0)||c.gy>groundY(c.x,c.z,-50)+.3)c.a+=c.r*h*0;const jos=q+Math.abs(Math.sin(c.tp))*1.55+Math.abs(Math.sin(c.tr))*.6;
  if(c.gy<=jos){c.gy=jos;const v=c.fall;c.air=0;c.land=.001;c.wl=Math.min(2.2,v*.12);c.shake=1;thump(Math.min(20,v*2.2));aterizare(c,v);const k=Math.max(.25,1-v*.07);c.vx*=k;c.vz*=k;for(let i=0;i<14;i++)puff(c.x+(Math.random()-.5)*3,.2,c.z+(Math.random()-.5)*3,.35,[.55,.5,.42],.9);c.fall=0}return true}
 // după lovitură cade pe roți, cu o mică săritură
 c.land+=h;const tp=Math.atan2((g[1]+g[3]-g[0]-g[2])/2,2.8),tr=Math.atan2((g[0]+g[1]-g[2]-g[3])/2,1.82);c.wl+=6.5*h;const st=c.wl*h,D=(a,b)=>Math.abs(b-a)<st?b:a+Math.sign(b-a)*st;c.tp=D(c.tp,tp);c.tr=D(c.tr,tr);
 c.gy=q+Math.abs(Math.sin(c.tp-tp))*1.55+Math.abs(Math.sin(c.tr-tr))*.6+Math.max(0,.22-c.land*.3)*Math.abs(Math.sin(c.land*9));c.vx*=1-h*1.2;c.vz*=1-h*1.2;
 if(Math.abs(c.tp-tp)<.01&&Math.abs(c.tr-tr)<.01&&c.land>.35){if(c.wl>1.6)thump(9);c.land=0;c.wp=0;c.wr=undefined;c.gy=q;c.vy-=1.6}return true}
function aterizare(c,v){c.health=Math.max(.08,c.health-(v-4)*.045);const k=Math.max(.35,1-v*.05);c.vx*=k;c.vz*=k;crash(v);if(v>7)deform({x:0,y:.5,z:CAR.t?CAR.t.hl:2.2},{x:0,y:0,z:-1},Math.min(.5,(v-6)*.06),.9);if(v>9){const w=wheels.filter(w=>w.front&&!w.off);if(w.length)loseWheel(c,w[Math.random()*w.length|0])}note(v>9?'Aterizare foarte dură':'Aterizare dură');fault('Accident: mașina a căzut de pe pod',21)}
function collide(c){
 const seen=new Set(),W=hull.map(h=>toWorld(c,h));
 for(const q of[c,W[0],W[8]])for(const b of at(bgrid,q)){
  if(b.urc||seen.has(b))continue;seen.add(b);const cs=[];
  if(c.x<b.x0-3||c.x>b.x1+3||c.z<b.z0-3||c.z>b.z1+3)continue;
  for(const p of W)if(p.x>b.x0&&p.x<b.x1&&p.z>b.z0&&p.z<b.z1&&inside(p,b.r)){
   const rd=roadAt(p);if(rd&&rd.d<-.5)continue; // gang peste drum
   const e=edgeNear(p,b.r);if(e.d>1e-5)cs.push({p,d:e.d,n:{x:(e.q.x-p.x)/e.d,z:(e.q.z-p.z)/e.d}})}
  for(const v of b.r){const l=toLocal(c,v);if(Math.abs(l.x)<1.05&&Math.abs(l.z)<2.35&&inside(l,hull)){const e=edgeNear(l,hull);
   const w=toWorld(c,e.q),d=Math.hypot(v.x-w.x,v.z-w.z);if(d>1e-5)cs.push({v:true,p:v,d,n:{x:(v.x-w.x)/d,z:(v.z-w.z)/d}})}}
  if(!cs.length)continue;
  const m=cs.reduce((a,e)=>e.d>a.d?e:a),g=cs.filter(e=>e.n.x*m.n.x+e.n.z*m.n.z>.8),p={x:0,z:0};if(b.pod&&(podJos(c,b)||podRupe(c,b,m.n)))continue;
  for(const e of g){p.x+=e.p.x/g.length;p.z+=e.p.z/g.length}
  resolve(c,p,m.n,m.d,Math.max(...g.map(e=>Math.hypot(e.p.x-p.x,e.p.z-p.z))),1,g.every(e=>e.v));
 }
 for(const o of at(pgrid,c)){if(o.jos&&c.gy>o.jos)continue;
  if(o.down)continue;const l=toLocal(c,o);if(Math.abs(l.x)>1.5||Math.abs(l.z)>2.9)continue;
  const e=edgeNear(l,hull),inn=inside(l,hull);if(!inn&&e.d>o.r)continue;
  const w=toWorld(c,e.q),d=Math.hypot(o.x-w.x,o.z-w.z)||1e-4,s=inn?1:-1,n={x:(o.x-w.x)/d*s,z:(o.z-w.z)/d*s};
  const v=-(c.vx*n.x+c.vz*n.z);
  if(o.sgn&&v>2.6){resolve(c,w,n,0,.05,.10,true);knock(o,-n.x,-n.z);burst(520,.5,.18)}
  else if(o.lamp!==undefined&&v>7.5){resolve(c,w,n,0,.05,.4,true);knock(o,-n.x,-n.z)}
  else resolve(c,w,n,inn?d+o.r:o.r-d,.05,1,true);
 }
}
function step(frame){
 if(REP.on)return repStep(frame);
 const c=car,inp=c.sink?{gas:0,back:0,steer:0,hand:false}:input();if(MOD.hold||COP.hold){inp.gas=inp.back=0;inp.hand=true}vnTaie(inp);if(c.dead){inp.gas=0;if(c.fwd<.8)inp.back=0}
 // fiecare roată calcă pe altceva: carosabil, bordură, trotuar, iarbă
 let F=null,R=null;const hs=[];
 wheels.forEach((w,i)=>{const p=toWorld(c,{x:w.base.x,z:w.base.z}),u=surface(p);if(HM.bump&&HM.bump.length)u.h+=hmBump(p);hs.push(u.h-(NOI.on?noiWheel(c,w,p,Math.hypot(c.vx,c.vz)):0));
  if(i<4&&w.u!==undefined&&u.h-w.u>.08){const v=Math.hypot(c.vx,c.vz); // urcă bordura
   if(v>1.5){thump(v);c.vy+=Math.min(1.5,v*.055);c.vr+=-w.x*Math.min(1.6,v*.05);c.shake=Math.min(1,c.shake+v*.012);const mare=u.h-w.u>.17?1:0,k=1-Math.min(mare?.22:.09,(mare?.08:.02)+v*.0022);c.vx*=k;c.vz*=k;if(mare&&v>5){c.health=Math.max(.1,c.health-(v-5)*.006);burst(300,.5,.2,'bandpass')}
    if(v>13&&Math.random()<.16)panaNoua(w);if(v>14){c.health=Math.max(.1,c.health-(v-14)*.004);w.toe=clamp(w.toe+(Math.random()-.5)*(v-14)*.02,-.3,.3);c.pull=clamp(c.pull+w.x*(v-14)*.0012,-.09,.09)}}}
  w.u=u.h;const m=w.front?F:R,x=m?{mu:(m.mu+u.mu)/2,drag:(m.drag+u.drag)/2,rough:Math.max(m.rough,u.rough),name:u.name}:u;if(w.front)F=x;else R=x});
 c.surfF=F;c.surfR=R;if(CAR.grip){F.mu*=CAR.grip;R.mu*=CAR.grip}if(CAR.off&&F.rough>.2){F.drag*=CAR.off;R.drag*=CAR.off;F.mu*=1.15;R.mu*=1.15}{const v=Math.hypot(c.vx,c.vz);if((F.name==='apă'||R.name==='apă')&&v>1.5){c.fire=0;if((c.st1=(c.st1||0)-frame)<0){c.st1=.09;for(let i=0;i<Math.min(16,3+v);i++){const a=Math.random()*6.3;if(i%3===0)emit({x:c.x+Math.sin(a)*1.1,y:.1,z:c.z+Math.cos(a)*1.7,vx:Math.sin(a)*2.2+c.vx*.35,vy:1+Math.random()*(1.5+v*.12),vz:Math.cos(a)*2.2+c.vz*.35,s:.10+Math.random()*.16,c:[.8,.88,.92],t:.7,l:.7,g:9.8,a:.6,wet:1})}if(Math.random()<.5)burst(1500,Math.min(.5,.08+v*.03),.18)}}}c.lost=wheels.filter(w=>w.off).length;
 if(c.pana){F.mu*=.78;R.mu*=.8;F.drag+=350;F.rough=Math.max(F.rough,.4)}
 if(c.lost){F.mu*=.6;F.drag+=2600*c.lost;F.rough=Math.max(F.rough,.7)}
 const s=Math.sin(c.a),k=Math.cos(c.a);
 if(!c.sink&&!c.air&&!c.land&&adanc(c)&&(adanc({x:c.x+s*1.4,z:c.z+k*1.4})||adanc({x:c.x-s*1.4,z:c.z-k*1.4}))){c.sink=.001;c.fire=0;splash(1);
  $('msg').firstChild.textContent='🌊 Mașina s-a scufundat';$('msg').style.display='block'}
 if(c.sink)return sinkStep(c,frame);
 bushStep(c,frame);doorStep(frame);const n=Math.max(1,Math.ceil(frame*240)),dt=frame/n;
 for(let i=0;i<n;i++){if(c.air){c.x+=c.vx*dt;c.z+=c.vz*dt;c.a+=c.r*dt}else physics(c,dt,inp);collide(c);if(i%3===2)collideCars(c)}
 collideCars(c);
 if(!isFinite(c.x+c.z+c.a+c.vx+c.vz))return respawn(homePoint());
 if(c.air){c.r*=1-Math.min(1,frame)*.2}
 const rough=(F.rough+R.rough)/2*Math.min(1,Math.abs(c.fwd)/8),t=performance.now()/1000,h=Math.min(frame,.033);
 // hs: stânga-față, stânga-spate, dreapta-față, dreapta-spate
 const lift=(hs[0]+hs[1]+hs[2]+hs[3])/4,tilt=Math.atan2((hs[1]+hs[3]-hs[0]-hs[2])/2,2.8),bank=Math.atan2((hs[0]+hs[1]-hs[2]-hs[3])/2,1.82);
 {const g=wheels.map(w=>{const p=toWorld(c,{x:w.base.x,z:w.base.z});return groundY(p.x,p.z,c.gy)}),q=(g[0]+g[1]+g[2]+g[3])/4;
  if(!cadere(c,g,h)){if(q<c.gy-.25){c.fall+=9.8*h;c.gy=Math.max(q,c.gy-c.fall*h);if(c.gy===q&&c.fall>3){c.vy-=Math.min(4,c.fall*.4);c.shake=1;thump(c.fall*2);if(c.fall>6)aterizare(c,c.fall);c.fall=0}}else{c.gy=q;c.fall=0}
  const e=Math.min(1,h*14);c.tp+=(Math.atan2((g[1]+g[3]-g[0]-g[2])/2,2.8)-c.tp)*e;c.tr+=(Math.atan2((g[0]+g[1]-g[2]-g[3])/2,1.82)-c.tr)*e}}
 const LO=(w,a)=>w.off?a:0,dl=LO(wheels[0],.13)+LO(wheels[2],.13),dr=LO(wheels[0],-.07)+LO(wheels[2],.07);
 c.vr+=((c.ay*.0048+bank+dr-c.roll)*130-c.vr*14+rough*Math.sin(t*23)*1.8)*h;c.roll=clamp(c.roll+c.vr*h,-.3,.3);
 c.vp+=((-c.ax*.0048+tilt+dl*.55-c.pitch)*130-c.vp*14+rough*Math.sin(t*31+1)*1.3)*h;c.pitch=clamp(c.pitch+c.vp*h,-.25,.25);
 c.vy+=((lift-dl*.45-c.y)*170-c.vy*15+rough*Math.sin(t*27+2)*4.5)*h;c.y=clamp(c.y+c.vy*h,F.name==='apă'||R.name==='apă'?-.42:-.16,.8);
 if(rough>.2)c.shake=Math.max(c.shake,rough*.16*Math.min(1,Math.abs(c.fwd)/14));
 effects(c,frame);
}
/* plutește puțin, apoi intră cu botul în jos (motorul e greu) */
function sinkStep(c,dt){
 c.sink+=dt;const k=Math.exp(-dt*1.5);c.vx*=k;c.vz*=k;c.r*=k;c.x+=c.vx*dt;c.z+=c.vz*dt;c.a+=c.r*dt;collide(c);c.fwd=Math.hypot(c.vx,c.vz);
 const t=c.sink,f=Math.max(0,(t-1.6)/6),y=t<1.6?-.42*Math.min(1,t*2)+Math.sin(t*5)*.06:-.42-f*f*2.2-f*.5;
 c.y+=(y-c.y)*Math.min(1,dt*5);c.pitch+=(Math.min(.38,t*.07)-c.pitch)*Math.min(1,dt*2);c.roll+=(Math.sin(t*1.3)*.07-c.roll)*Math.min(1,dt*2);
 c.rpm=Math.max(0,c.rpm-dt*2500);c.gas=0;c.braking=0;c.rev=false;c.slipF=c.slipR=0;c.engine=Math.max(0,c.engine-dt);carU.dead.value=c.sink>2.5?1:carU.dead.value;
 if(t<11&&Math.random()<dt*22){const a=Math.random()*6.3,r=Math.random()*1.7;puff(c.x+Math.sin(a)*r,.02,c.z+Math.cos(a)*r,.16,[.8,.9,.93],.8)}
}

const smoothTable=(t)=>z=>{ // interpolare lină între puncte [z, valoare], z crescător
 let i=0;while(i<t.length-2&&z>t[i+1][0])i++;
 const p0=t[Math.max(0,i-1)],p1=t[i],p2=t[i+1],p3=t[Math.min(t.length-1,i+2)],h=p2[0]-p1[0],u=Math.max(0,Math.min(1,(z-p1[0])/h));
 const d=(p2[1]-p1[1])/h,s=(a,b)=>{const l=(b[1]-a[1])/((b[0]-a[0])||1);return l*d<=0?0:2*l*d/(l+d)};
 const m1=i?s(p0,p1):d,m2=i<t.length-2?s(p2,p3):d,u2=u*u,u3=u2*u;
 return(2*u3-3*u2+1)*p1[1]+(u3-2*u2+u)*h*m1+(3*u2-2*u3)*p2[1]+(u3-u2)*h*m2};
const topY=smoothTable([[-2.3,.8],[-2.26,.95],[-2.15,1.04],[-1.95,1.08],[-1.5,1.23],[-.95,1.4],[-.4,1.455],[0,1.425],[.35,1.31],[.98,1.0],[1.4,.945],[1.9,.85],[2.18,.75],[2.27,.67],[2.3,.6]]);
const beltY=smoothTable([[-2.3,.72],[-2.24,.88],[-2.1,.97],[-1.6,.98],[-1,.955],[0,.915],[.98,.885],[1.4,.84],[1.9,.75],[2.2,.65],[2.3,.55]]);
const floorY=smoothTable([[-2.3,.44],[-2.2,.32],[-1.9,.21],[1.85,.19],[2.15,.21],[2.26,.27],[2.3,.36]]);
const halfW=smoothTable([[-2.3,.62],[-2.25,.77],[-2.1,.86],[-1.7,.915],[-1,.93],[1,.925],[1.6,.91],[2.0,.85],[2.2,.72],[2.3,.52]]);
/* ================= CIRCULAȚIA: benzi, mașini, pietoni, reguli ================= */
let net=null,npc=[],peds=[],parked=[],clock=0,exam=null;
/* un traseu = puncte + lungimi adunate; se citește poziția la orice distanță */
function mkPath(pts){const l=[0];for(let i=1;i<pts.length;i++)l.push(l[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z));return{pts,l,len:l[l.length-1]}}
function pos(P,s){const l=P.l,n=l.length;if(n<2){const q=P.pts[0]||{x:0,z:0};return{x:q.x,z:q.z,dx:0,dz:1}}let lo=0,hi=n-2;while(lo<hi){const m=(lo+hi+1)>>1;if(l[m]<=s)lo=m;else hi=m-1}
 const a=P.pts[lo],b=P.pts[lo+1],d=l[lo+1]-l[lo]||1e-6,u=(s-l[lo])/d;return{x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,dx:(b.x-a.x)/d,dz:(b.z-a.z)/d}}
function cutPath(P,s0,s1){const r=[pos(P,s0)];P.pts.forEach((p,i)=>{if(P.l[i]>s0+.05&&P.l[i]<s1-.05)r.push(p)});r.push(pos(P,s1));return mkPath(r.map(p=>({x:p.x,z:p.z})))}
function offsetPts(g,o){
 const n=g.length,loop=n>3&&Math.hypot(g[0].x-g[n-1].x,g[0].z-g[n-1].z)<1e-3,R=i=>{const a=g[i],b=g[i+1],l=Math.hypot(b.x-a.x,b.z-a.z)||1;return[-(b.z-a.z)/l,(b.x-a.x)/l]};
 return g.map((p,i)=>{const a=i?R(i-1):loop?R(n-2):R(0),c=i<n-1?R(i):loop?R(0):R(n-2),d=Math.max(-.2,a[0]*c[0]+a[1]*c[1]);return{x:p.x+(a[0]+c[0])/(1+d)*o,z:p.z+(a[1]+c[1])/(1+d)*o}})}
const angle=(ax,az,bx,bz)=>Math.atan2(az*bx-ax*bz,ax*bx+az*bz); // + = la stânga
const nearBox=(P,c,m)=>{if(!P.bx){P.bx=[1e9,1e9,-1e9,-1e9];for(const p of P.pts){P.bx[0]=Math.min(P.bx[0],p.x);P.bx[1]=Math.min(P.bx[1],p.z);P.bx[2]=Math.max(P.bx[2],p.x);P.bx[3]=Math.max(P.bx[3],p.z)}}return c.x>P.bx[0]-m&&c.x<P.bx[2]+m&&c.z>P.bx[1]-m&&c.z<P.bx[3]+m};
function buildNet(data){
 const S=data.ways.filter(w=>w.r&&w.r.c>=1&&(w.t.highway!=='service'||w.fort||w.mon)&&!/no|private/.test(w.t.access||'')),deg=new Map(),N=new Map(),lanes=[],walks=[],edges=[];
 for(const w of S)w.g.forEach((p,i)=>deg.set(key(p),(deg.get(key(p))||0)+(i&&i<w.g.length-1?2:1)));
 const node=p=>{const k=key(p);let n=N.get(k);if(!n)N.set(k,n={p,arms:[],in:[],out:[],R:1,top:0});return n};
 for(const w of S){let st=0;for(let i=1;i<w.g.length;i++)if(i===w.g.length-1||deg.get(key(w.g[i]))>2){const g=w.g.slice(st,i+1);st=i;const P=mkPath(g);if(P.len<1.5)continue;
  const e={w,P,a:node(g[0]),b:node(g[g.length-1])};if(e.a===e.b)continue;edges.push(e);e.a.arms.push(e);e.b.arms.push(e)}}
 for(const n of N.values()){n.ring=n.arms.some(e=>e.w.r.round);n.top=Math.max(...n.arms.map(e=>e.w.r.c));n.real=n.arms.length>2;
  n.R=n.real?Math.max(...n.arms.map(e=>e.w.r.W/2))+(n.ring?1.5:3.2):n.arms.length===1?.2:.6}
 for(const e of edges){const r=e.w.r,L=e.P.len,ta=Math.min(e.a.R,L*.36),tb=Math.min(e.b.R,L*.36);
  const lw=r.one?r.dw/r.lanes:r.dw/2/Math.max(1,Math.floor(r.lanes/2)),off=r.one?(r.lanes>1?r.dw/2-lw/2:0):Math.max(1.04,r.dw/2-lw/2);
  for(const d of r.one&&(e.w.t.oneway!=='-1')?[1]:r.one?[-1]:[1,-1]){
   const g=d>0?e.P.pts:e.P.pts.slice().reverse(),full=mkPath(offsetPts(g,off)),k=full.len/L,l=Object.assign(cutPath(full,(d>0?ta:tb)*k,full.len-(d>0?tb:ta)*k),{e,d,from:d>0?e.a:e.b,to:d>0?e.b:e.a,limit:r.limit/3.6,c:r.c,W:r.W,cr:[],next:[],lane:true});
   lanes.push(l);l.to.in.push(l);l.from.out.push(l)}
  // trotuar folosibil = doar porțiunile care nu cad peste alt carosabil, clădire sau apă
  if(r.walk&&L>10)for(const s of r.round?[1]:[1,-1]){const W=mkPath(offsetPts(e.P.pts,s*(r.W/2+pasT(r,s)))),ok=u=>{const p=pos(W,u);return!onRoad(p,.35)&&!inLung(p)&&!at(cgrid,p).some(q=>inside(p,q))&&!inBuilding(p)&&!inWater(p)};
   let st=-1;for(let u=0;;u+=1){const end=u>=W.len,g=!end&&ok(u);if(g&&st<0)st=u;if((!g||end)&&st>=0){const z=Math.min(u-1,W.len);if(z-st>5)walks.push(Object.assign(cutPath(W,st,z),{e,s,na:st<e.a.R+9?e.a:null,nb:z>W.len-e.b.R-9?e.b:null,cr:[]}));st=-1}if(end)break}}
 }
 // cine are prioritate: indicatoarele din hartă, apoi strada mai mare, sensul giratoriu; altfel prioritatea de dreapta
 for(const l of lanes){const n=l.to,E=pos(l,l.len);l.sign=null;l.end=E;
  for(const o of data.signs||[])if((o.k==='stop'||o.k==='give_way')&&Math.hypot(o.x-n.p.x,o.z-n.p.z)<26&&Math.hypot(o.x-E.x,o.z-E.z)<14){const u=E.dx*(n.p.x-o.x)+E.dz*(n.p.z-o.z);if(u>0)l.sign=o.k}
  l.rank=l.sign?-1:l.e.w.r.round?50:n.ring?1:n.top>=3?l.c:0;
  l.yields=n.real&&!l.sign&&n.arms.some(e=>(e.w.r.round&&!l.e.w.r.round)||(n.top>=3&&!n.ring&&l.c<n.top));}
 for(const n of N.values())for(const a of n.in){for(const b of n.out){if(a.e===b.e&&n.arms.length>1)continue;const p=pos(a,a.len),q=pos(b,0),D=Math.hypot(q.x-p.x,q.z-p.z),ang=angle(p.dx,p.dz,q.dx,q.dz);
   if(Math.abs(ang)>2.5&&n.arms.length>1)continue;const k=n.arms.length===1?5:D*.42,c=[];
   for(let i=0;i<=9;i++){const u=i/9,v=1-u,A=v*v*v,B=3*v*v*u,G=3*v*u*u,H=u*u*u;c.push({x:A*p.x+B*(p.x+p.dx*k)+G*(q.x-q.dx*k)+H*q.x,z:A*p.z+B*(p.z+p.dz*k)+G*(q.z-q.dz*k)+H*q.z})}
   a.next.push(Object.assign(mkPath(c),{a,b,ang,node:n,cf:new Map(),uturn:n.arms.length===1}))}}
 for(const o of data.sigs||[]){let b=null,d=22;for(const n of N.values())if(n.real){const e=Math.hypot(n.p.x-o.x,n.p.z-o.z);if(e<d){d=e;b=n}}if(b)b.sig=true}
 const nodes=[...N.values()],ngrid=new Map();for(const n of nodes)if(n.real)put(ngrid,n.p.x-30,n.p.z-30,n.p.x+30,n.p.z+30,n);
 // trecerile de pietoni
 const crosses=[];
 for(const p of data.cross){const r=roadAt(p);if(!r||r.d>0)continue;const s=r.s,l=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)||1,d={x:(s.b.x-s.a.x)/l,z:(s.b.z-s.a.z)/l},h=s.w/2+(s.vb?s.vb[1].m:1.1),hB=s.w/2+(s.vb?s.vb[-1].m:1.1);
  if(crosses.some(c=>Math.hypot(c.x-r.q.x,c.z-r.q.z)<5))continue;
  const c={x:r.q.x,z:r.q.z,d,W:s.w,A:{x:r.q.x-d.z*h,z:r.q.z+d.x*h},B:{x:r.q.x+d.z*hB,z:r.q.z-d.x*hB},peds:new Set()};if(GEO&&Math.hypot(c.x-TSEM.x,c.z-TSEM.z)<14){c.sem=1;c.q={s:0,t:0}}crosses.push(c);
  for(const ln of lanes){if(!nearBox(ln,c,14))continue;let bs=-1,bd=3.2;for(let u=0;u<=ln.len;u+=1){const q=pos(ln,u),e=Math.hypot(q.x-c.x,q.z-c.z);if(e<Math.min(bd,s.w/2+.6)&&Math.abs(q.dx*d.x+q.dz*d.z)>.8){bd=e;bs=u}}if(bs>=0)ln.cr.push({c,s:bs})}
  for(const wk of walks)if(nearBox(wk,c,14))for(const E of['A','B']){let bs=-1,bd=s.vb?3.2:1.6;for(let u=0;u<=wk.len;u+=.8){const q=pos(wk,u),e=Math.hypot(q.x-c[E].x,q.z-c[E].z);if(e<bd){bd=e;bs=u}}if(bs>=0){wk.cr.push({c,E,s:bs});c['w'+E]={wk,s:bs}}}}
 const free=(a,b)=>{for(let i=1;i<8;i++){const p={x:a.x+(b.x-a.x)*i/8,z:a.z+(b.z-a.z)*i/8};if(onRoad(p,.1)||inBuilding(p))return false}return true};
 for(const wk of walks){wk.ends=[wk.na,wk.nb].map((n,i)=>{if(!n)return null;const E=pos(wk,i?wk.len:0);let b=null,d=16;
   for(const o of walks)if(o!==wk&&(o.na===n||o.nb===n))for(const j of[0,1])if((j?o.nb:o.na)===n){const q=pos(o,j?o.len:0),e=Math.hypot(q.x-E.x,q.z-E.z);if(e<d&&free(E,q)){d=e;b={wk:o,s:j?o.len:0,dir:j?-1:1}}}return b});
  wk.opp=walks.filter(o=>o.e===wk.e&&o.s!==wk.s)}
 const cum=a=>{let t=0;return a.map(q=>t+=q.len)};net={lanes,walks,nodes,ngrid,crosses,lc:cum(lanes),wc:cum(walks)};
}
/* alegere la întâmplare, proporțional cu lungimea: străzile lungi primesc mai mulți */
function pickBy(list,c){const r=Math.random()*c[c.length-1];let lo=0,hi=c.length-1;while(lo<hi){const m=(lo+hi)>>1;if(c[m]<r)lo=m+1;else hi=m}return list[lo]}
/* semafor: 0 verde, 1 galben, 2 roșu */
function signal(l){const n=l.to;if(!n.sig)return 0;if(n.ref===undefined)n.ref=Math.atan2(l.end.dx,l.end.dz);const g=Math.abs(Math.cos(Math.atan2(l.end.dx,l.end.dz)-n.ref))>.7?0:15,t=(clock+n.p.x+g+3000)%30;return t<11?0:t<13.5?1:2}
/* are b prioritate față de a? (conn = pe unde trece prin intersecție) */
function hasPriority(a,ca,b,cb){
 if(b.rank!==a.rank)return b.rank>a.rank;
 const A=a.end,B=b.end;if(A.dx*B.dz-A.dz*B.dx>.5*0+.5&&true)return false;
 const left=B.dx*A.dz-B.dz*A.dx; // b merge spre stânga mea => vine din dreapta
 if(left>.5)return true;
 if(A.dx*B.dx+A.dz*B.dz<-.7&&ca&&ca.ang>.6&&!(cb&&cb.ang>.6))return true; // virajul la stânga cedează celui din față
 return false;
}
function conflict(p,q){if(p===q||p.a===q.a)return false;if(p.b===q.b)return true;if(p.cf.has(q))return p.cf.get(q);let r=false;for(let u=0;u<=p.len&&!r;u+=1)for(let v=0;v<=q.len;v+=1){const A=pos(p,u),B=pos(q,v);if(Math.hypot(A.x-B.x,A.z-B.z)<2.5){r=true;break}}p.cf.set(q,r);q.cf.set(p,r);return r}

/* ---------- mașinile din trafic: forme generate, câte un desen pentru fiecare tip ---------- */
const VT=[
 {n:'sedan',hw:.92,hl:2.34,wr:.335,wz:[1.42,-1.42],z:2.34,u:[.36,1.02,-1.72,-.98],sd:[-1.42,.86],ly:[.665,.9],m:1450,
  top:smoothTable([[-2.34,.86],[-2.32,1.0],[-2.24,1.09],[-1.8,1.12],[-1.62,1.17],[-.95,1.41],[-.35,1.47],[.1,1.44],[.42,1.34],[1.08,1.0],[1.5,.945],[1.95,.86],[2.22,.76],[2.31,.68],[2.34,.58]]),
  belt:smoothTable([[-2.34,.8],[-2.26,.95],[-2.05,1.02],[-1.5,1.03],[-.6,.985],[.2,.95],[1.08,.905],[1.55,.86],[2.0,.76],[2.25,.66],[2.34,.52]]),
  flo:smoothTable([[-2.34,.42],[-2.26,.3],[-2.0,.22],[2.0,.2],[2.24,.22],[2.34,.32]]),hwf:smoothTable([[-2.34,.68],[-2.29,.8],[-2.12,.87],[-1.6,.915],[-.6,.92],[1,.915],[1.6,.905],[2.02,.85],[2.24,.74],[2.34,.56]])},
 {n:'hatch',hw:.89,hl:2.02,wr:.325,wz:[1.29,-1.25],z:2.02,u:[.5,1.12,-1.93,-1.5],sd:[-1.5,.96],ly:[.725,1.0],m:1150,
  top:smoothTable([[-2.02,.8],[-2.0,1.02],[-1.93,1.16],[-1.56,1.44],[-1.4,1.47],[-.9,1.5],[-.1,1.5],[.45,1.41],[1.16,1.05],[1.45,.99],[1.75,.89],[1.94,.78],[2.02,.6]]),belt:smoothTable([[-2.02,.74],[-1.95,.95],[-1.7,1.04],[-1,1.0],[0,.965],[1.12,.93],[1.45,.89],[1.8,.77],[2.02,.54]]),flo:smoothTable([[-2.02,.44],[-1.94,.3],[-1.65,.21],[1.65,.2],[1.92,.23],[2.02,.34]]),hwf:smoothTable([[-2.02,.7],[-1.96,.8],[-1.75,.86],[-1,.89],[1,.885],[1.5,.865],[1.82,.77],[2.02,.54]])},
 {n:'suv',hw:.95,hl:2.26,wr:.375,wz:[1.4,-1.36],z:2.26,u:[.56,1.2,-2.18,-1.8],sd:[-1.78,1.04],ly:[.88,1.1],m:1750,
  top:smoothTable([[-2.26,.85],[-2.24,1.14],[-2.17,1.32],[-1.84,1.62],[-1.6,1.665],[-.6,1.69],[.1,1.675],[.5,1.59],[1.24,1.19],[1.6,1.135],[1.98,1.05],[2.18,.95],[2.26,.7]]),belt:smoothTable([[-2.26,.8],[-2.18,1.06],[-1.9,1.15],[-1,1.12],[.2,1.09],[1.2,1.06],[1.65,1.02],[2.05,.9],[2.26,.62]]),flo:smoothTable([[-2.26,.5],[-2.16,.36],[-1.85,.27],[1.85,.26],[2.14,.31],[2.26,.42]]),hwf:smoothTable([[-2.26,.76],[-2.2,.87],[-1.95,.93],[-1,.95],[1.5,.94],[2,.87],[2.18,.77],[2.26,.6]])},
 {n:'van',hw:.99,hl:2.65,wr:.345,wz:[1.75,-1.62],z:2.65,u:[1.12,1.84,-9,-9],sd:[.5,1.62],ly:[.84,1.05],m:2100,
  top:smoothTable([[-2.65,1.1],[-2.64,1.82],[-2.58,1.97],[-2.2,2.02],[0,2.02],[.95,1.98],[1.15,1.92],[1.92,1.24],[2.15,1.15],[2.45,1.0],[2.61,.86],[2.65,.62]]),belt:smoothTable([[-2.65,.95],[-2.55,1.12],[0,1.14],[1.8,1.11],[2.15,1.04],[2.48,.88],[2.65,.56]]),flo:smoothTable([[-2.65,.46],[-2.55,.32],[-2.2,.24],[2.15,.23],[2.5,.28],[2.65,.4]]),hwf:smoothTable([[-2.65,.93],[-2.6,.965],[-2.3,.99],[1.6,.985],[2.2,.93],[2.52,.8],[2.65,.58]])}];
/* ================= GARAJUL: mașinile jucătorului =================
   „sport” este modelul 3D inclus; celelalte sunt forme generate, aceleași ca în trafic, dar cu interior, șofer, ușă și tablă care se îndoaie. */
VT.push({n:'clasic',old:1,hw:.82,hl:2.17,wr:.3,wz:[1.2,-1.24],z:2.17,u:[.26,.86,-1.5,-.92],sd:[-1.3,.68],ly:[.665,.74],m:930,
  top:smoothTable([[-2.17,.74],[-2.14,.84],[-2.0,.885],[-1.55,.95],[-1.4,1.0],[-.95,1.3],[-.72,1.395],[-.2,1.43],[.1,1.415],[.3,1.35],[.88,.945],[1.2,.915],[1.75,.875],[2.05,.835],[2.14,.79],[2.17,.7]]),
  belt:smoothTable([[-2.17,.7],[-2.1,.8],[-1.5,.875],[-.5,.885],[.8,.875],[1.4,.855],[2.0,.8],[2.12,.75],[2.17,.66]]),
  flo:smoothTable([[-2.17,.44],[-2.08,.32],[-1.85,.25],[1.8,.24],[2.08,.3],[2.17,.42]]),hwf:smoothTable([[-2.17,.7],[-2.1,.765],[-1.8,.795],[-1,.815],[.8,.815],[1.5,.8],[2.05,.775],[2.17,.71]])});
const CARS={
 logan:{n:'Dacia Logan',d:'Liniștită și ușor de condus',m:1080,dr:1,pw:0.397,cx:0.345,cp:75,s:13,vm:162,snd:.8},
 sandero:{n:'Dacia Sandero Stepway',d:'Scurtă, intră ușor în parcare',m:1110,dr:1,pw:0.424,cx:0.385,cp:87,s:12.4,vm:163,snd:.82},
 duster:{n:'Dacia Duster',d:'Se descurcă pe iarbă și pietriș',m:1290,dr:0.5,pw:0.507,cx:0.423,cp:110,s:11.8,vm:171,snd:.74,off:.55},
 golf4:{n:'Volkswagen Golf 4',d:'Mică și sigură pe drum',m:1180,dr:1,pw:0.483,cx:0.231,cp:105,s:10.9,vm:192,snd:.82},
 golf8:{n:'Volkswagen Golf 8 GTI',d:'Sprintenă, ține bine în curbe',m:1350,dr:1,pw:1.163,cx:0.333,cp:245,s:6.3,vm:250,snd:.95,grip:1.04,lim:1.16},
 jetta:{n:'Volkswagen Jetta',d:'Sedan cuminte, cu portbagaj mare',m:1320,dr:1,pw:0.493,cx:0.253,cp:105,s:11.9,vm:188,snd:.8},
 taigo:{n:'Volkswagen Taigo',d:'Înaltă și scurtă, bună în oraș',m:1220,dr:1,pw:0.531,cx:0.259,cp:110,s:10.4,vm:191,snd:.84},
 octcombi:{n:'Škoda Octavia 2 Combi',d:'Break lung, stabil la drum',m:1400,dr:1,pw:0.52,cx:0.263,cp:105,s:11.9,vm:191,snd:.76},
 oct14:{n:'Škoda Octavia 3',d:'Liniștită și încăpătoare',m:1310,dr:1,pw:0.538,cx:0.265,cp:105,s:10.8,vm:194,snd:.78},
 oct25:{n:'Škoda Octavia nouă',d:'Pornește repede, frânează scurt',m:1420,dr:1,pw:0.772,cx:0.23,cp:150,s:8.6,vm:227,snd:.82},
 toledo:{n:'Seat Toledo',d:'Sedan mic de la începutul anilor 2000',m:1280,dr:1,pw:0.491,cx:0.241,cp:105,s:11.5,vm:192,snd:.84},
 exeo:{n:'Seat Exeo',d:'Așezată pe drum',m:1430,dr:1,pw:0.709,cx:0.303,cp:143,s:9.2,vm:214,snd:.8},
 alhambra:{n:'Seat Alhambra',d:'Șapte locuri, se simte greutatea',m:1680,dr:1,pw:0.543,cx:0.324,cp:115,s:13.7,vm:181,snd:.7,grip:.96},
 audi:{n:'Audi A5',d:'Rapidă și așezată pe drum',m:1540,dr:0.4,pw:0.954,cx:0.246,cp:211,s:7,vm:248,snd:.92,grip:1.03},
 a8:{n:'Audi A8',d:'Mare, grea și foarte silențioasă',m:1870,dr:0.4,pw:1.272,cx:0.357,cp:250,s:6.4,vm:250,snd:.6},
 sq8:{n:'Audi SQ8 e-tron',d:'Electrică: accelerează tare, cântărește mult',m:2580,dr:0.45,pw:2.291,cx:0.42,cp:503,s:4.5,vm:210,ev:1,snd:.3},
 tesla:{n:'Tesla Model Y',d:'Electrică, pornește imediat',m:1980,dr:0.45,pw:1.461,cx:0.42,cp:514,s:5,vm:217,ev:1,snd:.25},
 hiace:{n:'Toyota Hiace',d:'Dubă: lungă și grea, frânează mai târziu',m:1880,dr:0,pw:0.558,cx:0.614,cp:117,s:15.5,vm:160,snd:.62,grip:.93},
 clasica:{n:'Clasică (desenată)',d:'Berlină românească de altădată, ușoară și domoală',vt:4,m:930,dr:1,pw:0.244,cx:0.189,cp:54,s:20,vm:140,snd:.86,rim:'capac',grip:.9},
 sport:{n:'Sport',d:'Coupé rapid, pentru cine știe să frâneze',m:1450,dr:0,pw:1.492,cx:0.406,cp:300,s:5.2,vm:260,snd:1}};
let CAR=CARS.sport,carNow='';
const CAB=[.74,.95];
const carKey=()=>{const k=CARS[opts.car]&&(CARS[opts.car].vt!==undefined||opts.car==='sport')?opts.car:REAL.ok?'logan':'clasica';return MOD.k==='taxi'&&!/clasica|microbuz/.test(k)?(REAL.ok?'logan':'clasica'):k};
const paintHex=()=>MOD.k==='taxi'?'#f2b705':opts.paint||COLORS[colorIx][1];
/* completarea pentru mașina jucătorului: urme de lovituri, geam transparent cu interior, ușă care se deschide */
function playerShader(s,t,part){Object.assign(s.uniforms,carU);const f=v=>'('+Number(v).toFixed(3)+')';
 s.vertexShader=s.vertexShader.replace('attribute vec4 dent;attribute vec4 st;attribute float pn;','attribute vec2 dmg;attribute vec3 o3;uniform vec4 stU;varying float vE;').replace(/vO=position;[\s\S]*?vD=min\(1\.,k\*2\.4\);\}/,'vO=o3;vS=sec;vT=stU;vP=0.;vD=dmg.x;vE=dmg.y;');
 let g='varying float vE;uniform float revU;uniform float doorU;uniform float shock;uniform vec4 shR;uniform float livU;\n'+s.fragmentShader;
 g=g.replace(/vec3 pc=texture2D\(plT,[\s\S]*?\)\.rgb;/,'vec3 pc=texture2D(plT,pu).rgb;');
 const yb=t.ly[1],ly=t.belt(0)-.2;
 g=g.replace('// rosturi',`float zr=${f(t.wz[1]+.36)}+max(0.,.72-y)*.9,dr=step(.5,ax)*step(${f(t.flo(0)+.09)},y)*step(v,.8)*step(z,-.2)*step(zr,z)*body*step(.5,vO.x*doorU);
  ${part==='door'?'if(dr<.5)discard;':part==='glass'?'if(gl<.5||dr>.5)discard;':'if(gl>.5||dr>.5)discard;'}
  if(livU>.5&&body>.5&&v<.02){float b=step(.5,ax)*step(abs(y-${f(ly)}),.05);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.015+.75*mod(floor(z/.05)+floor((y-${f(ly)})/.05),2.)),b);}
  // rosturi`);
 g=g.replace('diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33),sc);','sc=max(sc,smoothstep(1.02-vE*.55,1.16-vE*.55,nn(vO.zy*vec2(2.6,58.)+ax*9.)*.62+.38*nn(vO.zy*vec2(6.,21.))+.12)*smoothstep(.02,.1,vE));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33),sc);');
 g=g.replace('if(!gl_FrontFacing&&body>.5)',`em+=vec3(1.)*bk*rb(bp,vec2(${f(t.hw-.3)},${f(yb-.045)}),vec2(.05,.016),.01)*revU*2.2*ok;
  ${part==='glass'?`diffuseColor.rgb=vec3(.02,.028,.03);diffuseColor.a=.5;float gk=max(shock*(1.-smoothstep(shR.w,shR.w+.8,distance(vO,shR.xyz))),smoothstep(.05,.4,vD));if(gk>.8&&nn(vO.xz*9.+vO.y*13.)>.92-(gk-.8)*3.4)discard;
   {vec2 cq=vO.xz*vec2(7.,8.)+vO.y*5.;float ck=clamp((1.-smoothstep(0.,.05,crack(cq)))*smoothstep(.12,.3,gk)+(1.-smoothstep(0.,.07,crack(cq*3.1)))*smoothstep(.45,.75,gk),0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.75,.77),ck);diffuseColor.a=mix(.5,.85,ck);}`:''}
  if(!gl_FrontFacing&&body>.5)`);
 g=g.replace('#include <common>',`#include <common>
float crack(vec2 p){vec2 g=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),q=o+vec2(hh(g+o),hh(g+o+7.))-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}`);s.fragmentShader=g}
/* roți: jante cu spițe sau capace de tablă */
function capWheel(){const p=[],c=[],R=(r,t,x)=>[x,Math.cos(t)*r,Math.sin(t)*r],q=(r0,x0,r1,x1,a,b,k,m)=>{for(const v of[R(r0,a,x0),R(r0,b,x0),R(r1,a,x1),R(r0,b,x0),R(r1,b,x1),R(r1,a,x1)]){p.push(...v);c.push(k,k,k*(m||1))}},w=.098,n=64;
 for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;q(1,-w*.8,1,w*.8,a,b,.02);for(const s of[1,-1]){q(1,s*w*.8,.95,s*w,a,b,.017);q(.95,s*w,.74,s*w,a,b,.022);q(.74,s*w,.71,s*w*.95,a,b,.4);q(.71,s*w*.95,.6,s*w*.7,a,b,.34);const h=i%8<4;q(.6,s*w*.7,.47,s*w*.8,a,b,h?.03:.42);q(.47,s*w*.8,.24,s*w*1.02,a,b,.5);q(.24,s*w*1.02,.2,s*w*1.16,a,b,.62);q(.2,s*w*1.16,0,s*w*1.2,a,b,.55)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g}
/* unde se termină în spate geamul din față, la modelele cu altă tăietură */
const GEAMZ={hiace:.2};
function setCarParams(){CAR=CARS[carKey()];const t=VT[CAR.vt];CAR.t=t||null;
 WR=t?t.wr:.38;WZ=t?t.wz.slice():[1.4,-1.4];WX=t?t.wx||t.hw-.13:.91;CAB[0]=t?t.u[1]-.12:.74;CAB[1]=t?(t.n==='van'?1.9:-t.u[2]-.1):.95;
 HULL0=HULL1.map(([x,z])=>t?[x*t.hw/1.03,z*(z>0?t.hl/2.31:t.hl/2.03)]:[x,z]);const L=WZ[0]-WZ[1];K.m=CAR.m;K.lf=WZ[0];K.lr=-WZ[1];K.I=CAR.m*(L*L*.2);K.h=t?(/^(van|hiace)$/.test(t.n)?.62:/^(suv|duster|sq8)$/.test(t.n)?.55:/^(taigo|alhambra|tesla)$/.test(t.n)?.51:.46):.44}
function genCar(susp){
 if(CAR.t.real)return realCar(susp);const t=CAR.t,env=environment(),geo=vehGeometry(t,false,opts.gcar<1),n=geo.attributes.position.count,o3=geo.attributes.position.array.slice();
 geo.setAttribute('o3',new THREE.BufferAttribute(o3,3));geo.setAttribute('dmg',new THREE.BufferAttribute(new Float32Array(n*2),2));geo.computeBoundingSphere();
 const mk=part=>{const m=vehMaterial(t,part);m.color.copy(C(paintHex()));return m},body=mk('body'),glass=mk('glass'),door=mk('door');glass.transparent=true;glass.side=THREE.FrontSide;glass.envMapIntensity=1.5;glass.depthWrite=false;
 const M=carMesh.mats={paint:body,door,glass},add=(g,m)=>{const q=new THREE.Mesh(g,m);q.frustumCulled=false;susp.add(q);return q};
 const b=add(geo,body);b.castShadow=true;carParts.push({m:b,o:o3,mat:'paint',n});const gl=add(geo,glass);gl.renderOrder=2;
 const dp=new THREE.Group(),dm=new THREE.Mesh(geo,door);dm.frustumCulled=false;dp.add(dm);dp.visible=false;susp.add(dp);DOOR.g=dp;DOOR.m=dm;DOOR.s=DOOR.a=DOOR.want=0;
 // interior: scaune, bord, volan, torpedou
 const G=[],bx=(x,y,z,sx,sy,sz,c,rx)=>{const g=new THREE.SphereGeometry(1,12,8),p=g.attributes.position,e=v=>Math.sign(v)*Math.pow(Math.abs(v),.42);for(let i=0;i<p.count;i++)p.setXYZ(i,e(p.getX(i))*sx,e(p.getY(i))*sy,e(p.getZ(i))*sz);g.computeVertexNormals();if(rx)g.rotateX(rx);g.translate(x,y,z);G.push([g,c])};
 const by=t.belt(0),ty=t.top(-.3),sx=t.hw*.41,van=t.n==='van',zf=van?.55:-.18,zb=van?-.75:-1.02,c1=t.old?'#6b4a33':'#24262a',c2=t.old?'#7a563c':'#2d3036';
 for(const z of[zf,zb]){for(const s of[1,-1]){bx(s*sx,by-.36,z+.22,sx*.62,.09,.27,c1);bx(s*sx,(by-.36+ty-.36)/2+.06,z-.1,sx*.6,(ty-by)/2+.03,.07,c2,-.16);if(!t.old||z===zf)bx(s*sx,ty-.24,z-.2,.12,.075,.045,c1)}}
 const zd=t.u[1]-.2;bx(0,by-.05,zd-.1,t.hw-.16,.13,.24,'#17181b');bx(sx,by+.06,zd-.26,.17,.055,.07,'#0c0d0f');bx(0,by-.3,zf+.25,.09,.1,.45,'#1b1c1f');if(!t.old)bx(0,ty-.12,zd-.52,.12,.035,.015,'#0e0f11');
 const im=atm(new THREE.MeshLambertMaterial({vertexColors:true}),'veh'),inn=add(mergeGeo(G),im);inn.castShadow=false;
 const steer=new THREE.Group();steer.position.set(sx,by+.0,zd-.42);steer.rotation.x=-1.12;susp.add(steer);steerWheel=new THREE.Group();steer.add(steerWheel);
 {const r=t.old?.2:.175,tr=new THREE.TorusGeometry(r,t.old?.011:.016,8,30);tr.rotateX(Math.PI/2);const s1=new THREE.BoxGeometry(r*2,.018,.03),s2=new THREE.BoxGeometry(.03,.018,r);s2.translate(0,0,-r/2);steerWheel.add(new THREE.Mesh(mergeGeo([[tr,'#101113'],[s1,'#1a1b1e'],[s2,'#1a1b1e']]),im))}
 carMesh.seat={x:sx,gy:ty-1.79,z:zf+.04,zb:zb+.06};
 // roți
 const wm=atm(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.45,side:THREE.DoubleSide,envMap:env,envMapIntensity:.8}),'veh'),wg=(opts.jante||CAR.rim)==='capac'?capWheel():npcWheelGeo(false);
 for(const x of[1,-1])for(const z of WZ){const pivot=new THREE.Group();pivot.position.set(x*WX,WR,z);carMesh.add(pivot);const w=new THREE.Group();pivot.add(w);const m=new THREE.Mesh(wg,wm);m.scale.set(t.wr/.335,t.wr,t.wr);m.castShadow=true;w.add(m);wheels.push({pivot,w,x,z,front:z>0,base:pivot.position.clone(),toe:0,camber:0,off:false,h:0})}
 carMesh.plate=new THREE.Group()}
/* șoferul și clientul de pe bancheta din spate */
const DRIVER={top:C('#5b6b52'),skin:C('#c9936f'),hair:C('#3b281a'),leg:C('#23293a')};
/* caseta TAXI cu led: verde = liber, roșu = ocupat */
let taxiTex=null;const taxiFace=()=>taxiTex=taxiTex||tex(256,72,g=>{g.fillStyle='#ffd21e';g.fillRect(0,0,256,72);g.fillStyle='#111';for(let i=0;i<32;i++)for(let j=0;j<2;j++)if((i+j)%2){g.fillRect(i*8,j*6,8,6);g.fillRect(i*8,60+j*6,8,6)}g.font='900 46px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('TAXI',128,38)});
const LED={liber:[.05,1.5,.22],ocupat:[1.7,.05,.04]};
function taxiKit(){if(carMesh.taxi){carMesh.susp.remove(carMesh.taxi);carMesh.taxi=null}if(carU.livU)carU.livU.value=MOD.k==='taxi'?1:0;if(MOD.k!=='taxi'||!CAR.t)return;const t=CAR.t,g=new THREE.Group(),y=t.top(-.35),box=(w,h,d,py,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.y=py;g.add(q);return q};
 box(.72,.05,.3,.02,atm(new THREE.MeshLambertMaterial({color:C('#17181b')}),'veh'));const f=atm(new THREE.MeshLambertMaterial({map:taxiFace(),emissive:C('#8a6a10'),emissiveMap:taxiFace(),emissiveIntensity:.5}),'veh');box(.62,.17,.2,.13,f);g.led=box(.64,.035,.22,.235,atm(new THREE.MeshBasicMaterial({color:C('#0f0')}),'none'));
 g.position.set(0,y,-.35);carMesh.susp.add(g);carMesh.taxi=g;taxiLed()}
function taxiLed(){if(carMesh&&carMesh.taxi)carMesh.taxi.led.material.color.setRGB(...LED[MOD.st>=1.5?'ocupat':'liber']);if(carMesh&&carMesh.rider){carMesh.susp.remove(carMesh.rider);carMesh.rider=null}if(carMesh&&carMesh.seat&&MOD.k==='taxi'&&MOD.st===2&&MOD.look){const s=carMesh.seat;carMesh.susp.add(carMesh.rider=seated((MOD.side||-1)*s.x,s.gy,s.zb,MOD.look))}}
/* ușa din spate: se deschide doar cât urcă sau coboară cineva */
const DOOR={g:null,m:null,s:0,a:0,want:0};
function doorSet(side,open){if(!DOOR.g||!carMesh.seat)return;if(open){DOOR.s=side;const h={x:side*(CAR.t.hwf(-.2)-.02),z:-.2};DOOR.g.position.set(h.x,0,h.z);DOOR.m.position.set(-h.x,0,-h.z);DOOR.g.visible=true;carU.doorU.value=side;if(carU.fdU)carU.fdU.value=0}DOOR.want=open?1.1:0;if(open)burst(900,.25,.07)}
function doorStep(dt){if(!DOOR.g||!DOOR.s)return;const o=DOOR.a;DOOR.a+=clamp(DOOR.want-DOOR.a,-3.4*dt,2.6*dt);DOOR.g.rotation.y=-DOOR.s*DOOR.a;if(!DOOR.want&&DOOR.a<.01){if(o>=.01||!DOOR.a)thump(4);DOOR.s=0;DOOR.g.visible=false;carU.doorU.value=0;if(carU.fdU)carU.fdU.value=0}}
/* schimbă mașina pe loc, fără să refacă orașul */
function stareIa(){return{c:{...car},msg:$('msg').style.display,hull:hull.map(h=>({...h})),pl:carMesh.plate.visible,shock:carU.shock.value,dead:carU.dead.value,p:carParts.map(q=>({n:q.n,m:q.mat,t:(q.t||q.m.geometry.attributes.position.array).slice(),g:(q.g||q.m.geometry.attributes.dmg.array).slice()})),w:wheels.map(w=>({p:w.pivot.position.clone(),toe:w.toe,camber:w.camber,off:w.off,b:w.base.clone()})),def:DEF.on&&carParts[0].taiat?{f:DEF.f.map(a=>a.slice()),s:DEF.s.slice()}:null}}
function starePune(S){Object.assign(car,S.c);$('msg').style.display=S.msg;hull=S.hull;carMesh.plate.visible=S.pl;carU.shock.value=S.shock;carU.dead.value=S.dead;
 wheels.forEach((w,i)=>{const o=S.w[i];if(!o)return;w.pivot.position.copy(w.base).add(o.p.sub(o.b));w.toe=o.toe;w.camber=o.camber;w.off=o.off;w.pivot.visible=!o.off});
 if(S.def&&CAR.t&&CAR.t.real){taieTabla();DEF.k=carMesh.uuid;defGata();DEF.f=S.def.f;DEF.s=S.def.s;DEF.on=1;defCalc(true);hull=S.hull;return}
 // tabla îndoită se mută pe noua formă numai dacă are aceleași puncte
 if(S.p.length===carParts.length&&S.p.every((q,i)=>q.n===carParts[i].n))carParts.forEach((q,i)=>{const A=q.m.geometry.attributes;A.position.array.set(S.p[i].t);A.dmg.array.set(S.p[i].g);q.t=S.p[i].t;q.g=S.p[i].g;A.position.needsUpdate=A.dmg.needsUpdate=true})}
function syncCar(force){if(!scene||!carMesh||!car)return;const k=carKey();{const t=VT[REAL[k]];if(REAL[k]!==undefined&&!t.real.full){loadFull(k).then(ok=>{if(!ok)t.fara=1;if(carKey()===k)syncCar(true)});if(!t.fara&&carNow!==undefined&&carNow!==null&&k!==carNow&&!force)return}}if(k!==carNow||force){const c=car,ac=k===carNow&&stareIa();if(!ac)for(const d of wreck)scene.remove(d.o);const wk=wreck;if(ac)wreck=[];scene.remove(carMesh);carMesh.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of[].concat(o.material))m.dispose()}});makeCar();addDriver();place({x:c.x,z:c.z,a:c.a});car.vx=c.vx;car.vz=c.vz;car.fwd=c.fwd;if(ac){wreck=wk;starePune(ac)}}else{taxiKit()}
 for(const m of[carMesh.mats.paint,carMesh.mats.door])if(m)m.color.copy(C(paintHex()))}
/* ================= MAȘINI ADEVĂRATE: modele 3D cu licență liberă, simplificate pentru joc =================
   Stau în folderul masini/: trafic.js (CC BY, CC BY-SA, CC0), trafic-nc.js (CC BY-NC, doar pentru folosire necomercială)
   și câte un fișier plin-*.js pentru mașina condusă, încărcat când este aleasă. Autorii sunt în meniu și în README.
   Felul suprafeței stă pe vârfuri (kd): 0 vopsea, 1 plastic, 2 crom, 3 geam, 4 far, 5 stop, 6 semnalizare, 7 cauciuc, 8 jantă, 9 interior, 10 marșarier, 11 cu textură, 12 plăcuță. */
const REAL={},masini=window.masini={q:[],adauga(D){this.q.push(D)}};
const unz=async s=>{const q=atob(s),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()};
const addJs=async f=>{if(await dinMag(f)){PR.f=(PR.f||0)+1;if(PR.t==='mașinile')prog(.05+.15*Math.min(1,PR.f/20),'mașinile');return true}return addJs0(f)};
const addJs0=(f,n=0)=>new Promise(ok=>{const e=document.createElement('script');e.src='masini/'+f+'.js?v=2cd6a80a';e.onload=()=>{PR.f=(PR.f||0)+1;if(PR.t==='mașinile')prog(.05+.15*Math.min(1,PR.f/20),'mașinile');ok(true)};e.onerror=()=>{e.remove();if(n<2)setTimeout(()=>addJs0(f,n+1).then(ok),400+n*900);else{console.warn('nu s-a încărcat '+f);ok(false)}};document.head.append(e)});
/* [masă, cât de des apare în trafic] */
const NC=['alhambra','jetta','tesla','octcombi','hiace','exeo','toledo','sq8','golf8','oct14','oct25','taigo'];
const FLEET={logan:[1080,17],sandero:[1110,9],duster:[1290,10],golf4:[1180,12],octcombi:[1400,9],oct14:[1310,9],jetta:[1320,7],toledo:[1280,5],exeo:[1430,2],alhambra:[1680,5],golf8:[1350,4],taigo:[1220,4],oct25:[1420,3],audi:[1540,4],a8:[1870,1.5],sq8:[2580,1],tesla:[1980,1.5],hiace:[1880,5]};
const imN=[];
/* pe plăcile video vechi, orașul are mai puține modele diferite */
const PUTINE=['logan','sandero','duster','golf4','hiace'],USOARE=['logan','sandero','duster','golf4','octcombi','oct14','jetta','hiace','golf8'];
const PLF={logan:[[.525,2.165,0],0],oct25:[[.415,2.275,.14],[.79,-2.36,.31]],audi:[0,[.77,-2.352,.22]],a8:[0,[.795,-2.545,.09]],sq8:[[.59,2.405,.2],[.90,-2.477,-.35]]};
async function loadAuto(){prog(.05,'mașinile');const ales=FLEET[opts.car]?opts.car:'logan';
 if(REAL.ok)return;await Promise.all(Object.keys(FLEET).filter(k=>REAL[k]===undefined&&(!GPUS&&!TELEFON||(TELEFON?PUTINE:USOARE).includes(k)||k===ales)).map(k=>addJs((NC.includes(k)?'nc-':'trafic-')+k)));
 for(const D of masini.q.splice(0)){if(!D.cars)continue;const b=await unz(D.bin);
  for(const k in D.cars){if(REAL[k]!==undefined)continue;const h=D.cars[k],zs=h.zs;if(h.nm){const i=new Image();i.src='data:image/webp;base64,'+h.nm.s;h.nm.s='';h.nm.im=i;imN.push(i.decode().catch(()=>{h.nm=null}))}const f=a=>smoothTable(zs.map((z,i)=>[z,a[i]])),hl=(h.z1-h.z0)/2;for(const l of['near','far','mini','mic','wheel'])if(h[l])h[l].b=b;
   const t={n:k,real:h,hw:h.hw,hl:Math.max(h.z1,-h.z0),wr:h.wr,wx:h.wx,wz:[h.wz,-h.wz],z:hl,u:[h.ws[0],h.ws[1],h.ws[2],h.ws[3]],sd:[h.ws[3]-.1,h.ws[1]-.25],ly:[.7,.85],m:FLEET[k][0],top:f(h.top),hwf:f(h.hwf),belt:()=>h.belt,flo:()=>h.flo};
   if(PLF[k])PLF[k].forEach((q,i)=>{if(q)h.pl[i]=q});REAL[k]=VT.length;VT.push(t);CARS[k].vt=REAL[k]}}
 const e=$('auto');if(e){const D=JSON.parse(e.textContent),im=async s=>{const i=new Image();i.src=s;await i.decode();return i};TX.logan=await im(D.tex.logan);TX.loganN=await im(D.tex.loganN)}
 {const a=Object.keys(FLEET).filter(k=>REAL[k]!==undefined);if(a.length)for(const k of['logan','sandero','duster','hiace'])if(REAL[k]===undefined){REAL[k]=REAL[a[0]];CARS[k].vt=REAL[k];CARS[k].lipsa=1}REAL.ok=a.length>0}await Promise.all(imN.splice(0));jr('Mașini: '+JSN.mem+' din memoria browserului, '+JSN.net+' descărcate');if(REAL.ok){if(REAL[ales]===undefined)note('Fișierul mașinii alese lipsește; se conduce '+CARS[carKey()].n);await loadFull(carKey())}showCars()}
/* modelul cu interior al mașinii conduse */
async function loadFull(k){const t=VT[REAL[k]];if(!t||t.real.full)return false;if(!t.wait)t.wait=(async()=>{const n=t.n||k;try{await addJs('plin-'+n);const i=masini.q.findIndex(D=>D.car===n);if(i<0)return false;const D=masini.q.splice(i,1)[0];D.full.b=await unz(D.bin);t.real.full=D.full;return true}catch(e){jr('Interiorul mașinii '+n+' nu s-a încărcat: '+e.message);return false}finally{t.wait=null}})();return t.wait}
function rndVeh(){if(!REAL.ok)return Math.random()<.07?4:[0,0,1,1,1,2,2,3][Math.floor(Math.random()*8)];if(!REAL.w){REAL.w=Object.keys(FLEET).filter(k=>REAL[k]!==undefined);REAL.s=REAL.w.reduce((a,k)=>a+FLEET[k][1],0)}let r=Math.random()*REAL.s;for(const k of REAL.w)if((r-=FLEET[k][1])<=0)return REAL[k];return REAL.logan}
/* ce culori au mașinile: dubele sunt aproape mereu albe */
const vehCol=k=>C(VT[k].n==='hiace'&&Math.random()<.75?'#dfe1e0':PAINT[Math.floor(Math.random()*PAINT.length)]);
/* geometria unui nivel de detaliu; plăcuțele se adaugă în față și în spate */
function realGeo(t,which){const h=t.real,o=h[which],b=o.b,n=o.v,np=which==='wheel'?0:8,V=n+np,P=new Float32Array(V*3),Nn=new Float32Array(V*3),K=new Float32Array(V),D=new Float32Array(V),Cc=new Float32Array(V*3),U=new Float32Array(V*2),dv=new DataView(b,o.o),lc=TAB||(TAB=Float32Array.from({length:256},(_,i)=>{const c=i/255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}));
 for(let i=0,p=0;i<n;i++,p+=20){for(let c=0;c<3;c++){P[i*3+c]=dv.getInt16(p+c*2,true)/8192;Nn[i*3+c]=dv.getInt8(p+8+c)/127;Cc[i*3+c]=lc[dv.getUint8(p+12+c)]}K[i]=dv.getUint8(p+6);D[i]=dv.getUint8(p+7);U[i*2]=dv.getUint16(p+16,true)/65535;U[i*2+1]=dv.getUint16(p+18,true)/65535}
 const src=new(o.w===4?Uint32Array:Uint16Array)(b,o.io,o.i),ix=new Uint32Array(o.i+(np?12:0));ix.set(src);
 if(np){const pl={f:h.pl[0],r:h.pl[1]};let j=n,q=o.i;for(const s of[1,-1]){const[y,z,tl]=s>0?pl.f:pl.r,w=.26,hh=.056,nz=Math.cos(tl)*s,ny=Math.sin(tl);for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.set([a*w*s,y+c*hh*Math.cos(tl),z-c*hh*Math.sin(tl)*s],j*3);Nn.set([0,ny,nz],j*3);K[j]=12;U.set([(a+1)/2,(c+1)/2],j*2);j++}ix.set([j-4,j-3,j-2,j-4,j-2,j-1],q);q+=6}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('kd',new THREE.BufferAttribute(K,1));g.setAttribute('dr',new THREE.BufferAttribute(D,1));g.setAttribute('vc',new THREE.BufferAttribute(Cc,3));g.setIndex(new THREE.BufferAttribute(ix,1));return g}
let TAB=null,LT=null;
/* un singur material pentru toată mașina: trafic (part gol), caroserie, geamuri, ușă, roată */
function realMaterial(t,part,simplu){
 const pl=!!part,wh=part==='wheel',tx=t.n==='logan',rl=!pl&&t.real&&t.real.nm&&t.real.nm.im?t.real.nm:null,m=simplu?new THREE.MeshPhongMaterial({color:0xffffff,specular:0xffffff,shininess:60,side:THREE.DoubleSide}):new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:.4,roughness:.36,clearcoat:.9,clearcoatRoughness:.05,envMap:environment(),envMapIntensity:.8,side:THREE.DoubleSide});
 if(tx&&!LT)LT=[timg('logan'),timg('loganN',1)].map(x=>{x.flipY=false;return x});
 if(rl&&!rl.t){const mic=()=>{const c=document.createElement('canvas'),i=rl.im;c.width=i.width>>1;c.height=i.height>>1;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c},x=rl.t=new THREE.Texture(TELEFON?mic():rl.im);x.format=renderer.capabilities.isWebGL2?THREE.RedFormat:THREE.LuminanceFormat;x.flipY=false;x.anisotropy=4;x.minFilter=THREE.LinearMipmapLinearFilter;x.needsUpdate=true}
 m.onBeforeCompile=s=>{if(pl)Object.assign(s.uniforms,carU);if(rl){const q=rl.m;s.uniforms.rT={value:rl.t};s.uniforms.rM={value:new THREE.Vector4(q[0],q[1],q[2],q[3])};s.uniforms.rN={value:new THREE.Vector3(q[4],q[5],q[6])}}s.uniforms.plT={value:pl&&!wh?plateTex:plates()};s.uniforms.hwU={value:t.hw-.2};if(tx){s.uniforms.cT={value:LT[0]};s.uniforms.cN={value:LT[1]}}
  s.vertexShader=`attribute float kd;attribute float dr;attribute vec3 vc;attribute vec2 uv;varying float vK;varying float vR;varying vec3 vC;varying vec2 vU;varying vec3 vO;varying float vD;varying float vE;varying vec4 vT;varying float vP;${rl?'varying vec3 vNo;varying mat3 vNm;':''}
  ${pl?'attribute vec2 dmg;attribute vec3 o3;uniform vec4 stU;':'attribute vec4 dent;attribute vec4 st;attribute float pn;float tr(float w){return 4.*abs(w-floor(w+.5))-1.;}'}
  `.replace('attribute vec2 uv;','')+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vK=kd;vR=dr;vC=vc;vU=uv;${rl?`vNo=normal;
#ifdef USE_INSTANCING
  vNm=normalMatrix*mat3(instanceMatrix);
#else
  vNm=normalMatrix;
#endif
  `:''}${pl?`vO=${wh?'position':'o3'};vD=${wh?'0.':'dmg.x'};vE=${wh?'0.':'dmg.y'};vT=stU;vP=0.;`:`vO=position;vD=0.;vE=0.;vT=st;vP=pn;
  if(dent.z>.01){vec2 o=vec2(sin(dent.w),cos(dent.w));float d=dot(position.xz,o),e=dot(dent.xy,o),lat=dot(position.xz-dent.xy,vec2(o.y,-o.x));float k=dent.z*exp(-pow(lat/(.55+dent.z),2.))*exp(-max(0.,e-d)/(.35+dent.z*.9));float w=tr(d/.25+lat*.6)*.6+tr(d/.11-lat*1.9+position.y*2.)*.4;transformed.xz-=o*k;transformed.y+=min(.09,dent.z*.2)*w*min(1.,k*6.)+k*.22*step(.6,position.y);transformed.x+=w*.05*min(1.,k*5.);vD=min(1.,k*2.4);}`}`);
  let g=`${rl?'uniform sampler2D rT;uniform vec4 rM;uniform vec3 rN;varying vec3 vNo;varying mat3 vNm;':''}uniform sampler2D plT;uniform float hwU;${tx?'uniform sampler2D cT;uniform sampler2D cN;':''}${pl?'uniform float revU;uniform float doorU;uniform float shock;uniform vec4 shR;uniform float livU;uniform float winU;uniform vec4 winV;uniform float fdU;uniform vec4 fdR;uniform vec2 fdB;':''}varying float vK;varying float vR;varying vec3 vC;varying vec2 vU;varying vec3 vO;varying float vD;varying float vE;varying vec4 vT;varying float vP;
`+NOISE+s.fragmentShader;
  g=g.replace('#include <color_fragment>',`#include <color_fragment>
  float K=floor(vK+.5);vec3 pc=diffuseColor.rgb;${wh?'':`
  // poliția: alb, cu albastru pe laturi și pe capotă, dungă galbenă sub geamuri, tivuri în pătrățele
  if(pc.b>1.5){float px=abs(vO.x),py=vO.y,pz=vO.z,w=max(.003,fwidth(py)),wx=max(.003,fwidth(px));pc=vec3(.80,.82,.84);vec3 bl=vec3(.012,.115,.60),ga=vec3(.70,.86,.02);
   float yT=.79-.05*smoothstep(.95,1.9,pz)+.03*smoothstep(1.2,2.,-pz),yB=.475,lat=smoothstep(.60,.60+wx,px)*step(-2.02,pz),dr=step(px,2.)*lat;
   float sus=1.-smoothstep(yT,yT+w,py),jos=mix(smoothstep(yB,yB+w,py),1.,smoothstep(1.0,1.02,abs(pz))*step(py,yB+.4)*step(.36,py));
   float fb=step(1.86,pz)*step(py,.68);pc=mix(pc,bl,lat*sus*jos*(1.-fb));
   float cub=step(.5,fract(pz/.085));pc=mix(pc,bl,lat*cub*(1.-fb)*step(yT+.012,py)*(1.-smoothstep(yT+.040,yT+.040+w,py)));pc=mix(pc,bl,lat*cub*step(abs(pz),1.0)*step(yB-.040,py)*(1.-step(yB-.012,py)));
   pc=mix(pc,ga,lat*step(-1.42,pz)*(1.-step(.98,pz))*smoothstep(.862,.862+w,py)*(1.-smoothstep(.918,.918+w,py)));
   float cap=step(.62,pz)*step(.72,py)*step(py,1.16);pc=mix(pc,bl,cap*step(.70,pz)*(1.-smoothstep(.47,.47+wx,px)));
   if(fb>.5){pc=mix(pc,bl,step(.55+(py-.40)*.5,px)*step(.36,py)*step(py,.60));pc=mix(pc,ga,step(px,.46)*step(.50,py)*step(py,.545));}
  }`}vec3 bc=vC;float R0=.6,M0=0.,CC=0.;vec3 em=vec3(0.);float ax=abs(vO.x),y=vO.y,z=vO.z;
  bool gl=K==3.;float dv=vR*(vR>1.5?-.5:1.);bool door=${pl&&!wh?'doorU*dv>.4&&K<11.5||fdU>.5&&K<11.5&&vO.x>(K==9.?fdB.x*2.-.17:fdB.x)&&z>fdR.x&&z<fdR.y-(y>fdB.y?.16:0.)-max(0.,(y-fdB.y)/(fdR.w-fdB.y))*.72&&y>fdR.z&&y<fdR.w':'false'};
  ${part==='door'?'if(!door)discard;':part==='glass'?'if(!gl||door)discard;if(winU>.01&&vO.x>.3&&z>winV.z&&z<winV.w&&y>mix(winV.x,winV.y,winU)){vec3 wn=normalize(cross(dFdx(vO),dFdy(vO)));if(abs(wn.x)>.62)discard;}':part==='body'?'if(gl||door)discard;':''}
  float lamp=0.;if(K==0.){bc=pc;R0=.33;M0=.42;CC=1.;}
  else if(K==1.){R0=.62;}else if(K==2.){bc=mix(vec3(.55),bc,.4);R0=.12;M0=1.;}
  else if(gl){bc=vec3(.008,.011,.013);R0=.03;CC=.6;}
  else if(K==4.){bc=mix(vec3(.62),bc,.35);R0=.1;M0=.55;CC=1.;em+=vec3(1.,.95,.85)*(aA.x*2.6*step(.9,vT.w)+.10+max(0.,vT.w-1.)*1.5)*step(.5,vT.w);}
  else if(K==5.){bc=mix(vec3(.34,.010,.012),bc,.15);R0=.14;CC=1.;em+=vec3(1.,.03,.02)*(aA.x*.35*step(.9,vT.w)+(vT.w>1.2?.16:0.)+vT.x*.95)*step(.5,vT.w);}
  else if(K==6.){bc=vec3(.55,.22,.03);R0=.18;CC=1.;}
  else if(K==7.){bc=vec3(.012);R0=.92;}else if(K==8.){bc=mix(bc,vec3(.42),.4);R0=.32;M0=.85;}
  else if(K==9.){R0=.85;bc*=.8;}else if(K==10.){bc=vec3(.55);R0=.15;CC=1.;em+=vec3(1.)*${pl&&!wh?'revU':'0.'}*1.6;}
  else if(K==12.){${pl?'bc=texture2D(plT,vU).rgb*.85;':'vec2 pu=clamp(vU,.01,.99);bc=texture2D(plT,vec2((mod(vP,4.)+pu.x)*.25,1.-(floor(vP*.25)+1.-pu.y)/32.)).rgb*.85;'}R0=.5;}
  ${tx?`else if(K==11.){vec3 c=sRGBToLinear(texture2D(cT,vU)).rgb;float b=c.b-max(c.r,c.g),pm=smoothstep(.012,.05,b)*step(c.r*2.2,c.b);float lum=max(c.r,max(c.g,c.b));lamp=step(pm,.4);bc=mix(c,pc*clamp(c.b/.135,.55,1.15),pm);
    R0=mix(mix(.62,.16,smoothstep(.25,.6,lum)),.33,pm);M0=mix(smoothstep(.25,.6,lum)*.75,.42,pm);CC=pm;${wh?'if(lum<.10){R0=.92;M0=0.;bc=vec3(.012);}else{bc=mix(bc,vec3(.42),.3);M0=.85;R0=.34;}':`if(z>1.62&&ax>.36&&y>.6&&y<.86&&pm<.4){bc=mix(bc,vec3(.6),.3);R0=.1;M0=.6;CC=1.;em+=vec3(1.,.95,.85)*lum*(aA.x*3.+.12)*step(.5,vT.w);}if(z<-1.5&&y>.62&&y<1.02&&pm<.4&&ax>.36){bc=mix(bc,vec3(.22,.008,.01),.75);em+=vec3(1.,.03,.02)*(aA.x*.3+vT.x*.8)*step(.5,vT.w);CC=1.;R0=.15;M0=0.;}`}}`:''}
  bool sigF=(K==4.||K==6.||(K==11.&&lamp>.5&&z>1.62&&ax>.62&&y>.6&&y<.86))&&z>0.,sigR=(K==6.||(${tx?'(K==5.||K==11.&&lamp>.5&&z<-1.5)&&y>.62&&y<1.02':'K==5.'}&&ax>hwU))&&z<0.;
  if((K==6.||sigF&&ax>hwU||sigR)&&K!=0.)em+=vec3(1.,.33,.01)*(vO.x>0.?vT.y:vT.z)*1.05;
  ${pl&&!wh?`if(livU>.5&&(K==0.||K==11.)&&ax>.6&&abs(y-.66)<.05&&CC>.5){bc=vec3(.015+.75*mod(floor(z/.05)+floor((y-.66)/.05),2.));}`:''}
  ${pl&&!wh?`
  // zgârieturi lungi pe direcția frecării, vopsea sărită cu margine clară, tablă la vedere pe muchii
  float sc,px;{float lat=step(hwU+.02,ax)*step(abs(z),1.75);vec2 sp=mix(vec2(vO.x,y+z*.55),vec2(z,y),lat);px=max(fwidth(sp.x),fwidth(sp.y));
   float f1=1.-smoothstep(.006,.02,px),s1=mix(.5,nn(sp*vec2(5.,120.)+3.),f1)*.42+nn(sp*vec2(6.,34.))*.33+nn(sp*vec2(11.,13.))*.25,s2=nn(sp*vec2(17.,19.)+7.)*.6+mix(.5,nn(sp*vec2(55.,49.)),f1)*.4,aw=.02+px*3.;
   float t1=.93-vE*.50,t2=1.0-vE*.34-vD*.18,z1=smoothstep(t1,t1+aw,s1)*step(.02,vE),c1=smoothstep(t2,t2+aw,s2)*step(.05,vE+vD),c2=smoothstep(t2+.055,t2+.055+aw,s2)*step(.05,vE+vD);
   float pl0=K==1.?1.:0.;sc=max(z1,c1)*max(step(.01,CC),pl0*.6);bc*=1.-.22*smoothstep(.2,.9,vD);
   vec3 gr=mix(vec3(.30,.30,.29),vec3(.12,.12,.125),step(y,.60)*step(1.7,abs(z)));bc=mix(bc,gr,z1*.8*sc);bc=mix(bc,vec3(.36,.36,.35),c1*sc);bc=mix(bc,mix(vec3(.13,.125,.12),vec3(.075,.045,.03),nn(sp*40.)),c2*sc*.8);}
  bool fz=K==4.||K==5.||(K==11.&&lamp>.5&&z>1.62&&ax>.36&&y>.6&&y<.86);if(fz&&vD>.12){float cz=1.-smoothstep(0.,.06,crack(vO.xy*22.+z*9.)),sp0=step(.42-vD*.5,nn(vO.xy*13.+z*5.));bc=mix(bc,vec3(.55),cz*.7);if(vD>.3){bc=mix(bc,vec3(.018),sp0);CC*=1.-sp0;M0*=1.-sp0;R0=mix(R0,.8,sp0);}}
  R0=mix(R0,.62,max(sc,vD*.25*CC));CC*=1.-max(sc,vD*.35);`:`float sc=smoothstep(.6,.9,nn(vO.zy*vec2(9.,34.)+ax*5.)*.6+vD*.5)*smoothstep(.1,.4,vD);sc*=CC;bc=mix(bc,vec3(.33),sc);R0=mix(R0,.7,max(sc,vD*.6*CC));CC*=1.-max(sc,vD);`}float ok=1.-smoothstep(.25,.5,vD);em*=ok;
  if(!gl&&K!=12.)bc*=1.-.2*(1.-smoothstep(.25,.6,y));
  ${rl?`
  // relieful: fața cea mai apropiată de direcția suprafeței (lateral, sus, față, spate)
  vec3 rn=normalize(vNo),ra=abs(rn),rx=dFdx(vO)*rM.y,ry=dFdy(vO)*rM.y;vec2 rp,ga,gb;float rk,sx=vO.x<0.?-1.:1.;
  if(ra.x>=ra.y&&ra.x>=ra.z){rk=0.;rp=vec2((z-rM.x)*rM.y,(rM.z-y)*rM.y);ga=vec2(rx.z,-rx.y);gb=vec2(ry.z,-ry.y);}
  else if(ra.y>=ra.z){rk=1.;rp=vec2((z-rM.x)*rM.y,rM.w+8.+min(rN.x-.6,rN.x-ax*rM.y));ga=vec2(rx.z,-sx*rx.x);gb=vec2(ry.z,-sx*ry.x);}
  else{rk=rn.z>0.?2.:3.;rp=vec2((rn.z>0.?0.:768.-rN.y)+rN.y*.5+vO.x*rM.y,rM.w+rN.x+16.+(rM.z-y)*rM.y);ga=vec2(rx.x,-rx.y);gb=vec2(ry.x,-ry.y);}
  vec2 rs=vec2(1./768.,1./(3.*rN.z));rp*=rs;ga*=rs;gb*=rs;
  vec2 rv=vec2(textureGrad(rT,rp,ga,gb).r,textureGrad(rT,rp+vec2(0.,1./3.),ga,gb).r)*2.-1.;float rd=textureGrad(rT,rp+vec2(0.,2./3.),ga,gb).r;
  float rw=sqrt(max(.0,1.-min(1.,dot(rv,rv))));vec3 rq=rk<.5?vec3(sx*rw,rv.y,rv.x):rk<1.5?vec3(sx*rv.y*smoothstep(.0,.04,ax),rw,rv.x):vec3(rv.x,rv.y,rk<2.5?rw:-rw);
  float ro=dot(normalize(rq+vec3(1e-5)),rn)>.45&&K<11.5?1.-smoothstep(.02,.2,vD):0.;if(!gl){bc*=mix(1.,rd,ro);CC*=mix(1.,rd,ro);if(K==0.&&ro==0.&&vD<.02){bc*=.4;CC=0.;R0=.7;}}`:''}
  diffuseColor.rgb=bc;
  ${part==='glass'?`diffuseColor.rgb=vec3(.02,.028,.03);diffuseColor.a=.45;float gk=max(shock*(1.-smoothstep(shR.w,shR.w+.8,distance(vO,shR.xyz))),smoothstep(.05,.4,vD));if(gk>.8&&nn(vO.xz*9.+vO.y*13.)>.92-(gk-.8)*3.4)discard;{vec2 cq=vO.xz*vec2(7.,8.)+vO.y*5.;float ck=clamp((1.-smoothstep(0.,.05,crack(cq)))*smoothstep(.12,.3,gk)+(1.-smoothstep(0.,.07,crack(cq*3.1)))*smoothstep(.45,.75,gk),0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.75,.77),ck);diffuseColor.a=mix(.45,.85,ck);}`:''}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=R0;').replace('#include <metalnessmap_fragment>','float metalnessFactor=M0;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=em;')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef CLEARCOAT\nmaterial.clearcoat*=CC;\n#endif')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  ${tx?`if(vK>10.5&&vK<11.5){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vU),s1=dFdy(vU);vec3 S=q0*s1.y-q1*s0.y,Tt=-q0*s1.x+q1*s0.x;float dd=max(dot(S,S),dot(Tt,Tt));if(dd>1e-20){float sg=sign(s0.x*s1.y-s1.x*s0.y);float iv=sg*inversesqrt(dd);vec3 mn=texture2D(cN,vU).xyz*2.-1.;mn.y=-mn.y;mn.xy*=.9;normal=normalize(S*iv*mn.x+Tt*iv*mn.y+normal*mn.z);}}`:''}
  ${rl?'if(ro>0.)normal=normalize(mix(normal,normalize(vNm*rq),ro));':''}
  {vec3 fn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));normal=normalize(mix(normal,fn,${pl&&!wh?'.72*smoothstep(.10,.45,vD)':'.85*smoothstep(.05,.3,vD)'}));}`);
  if(rl)g=g.replace('#include <clearcoat_normal_fragment_begin>','#ifdef CLEARCOAT\nvec3 clearcoatNormal=normal;\n#endif');if(simplu)g=g.replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
  material.specularShininess=mix(110.,7.,R0);material.specularStrength=(gl?.9:CC>.01?.55:.12);material.specularColor=vec3(.5);material.diffuseColor*=1.-.5*M0;`).replace('#include <envmap_fragment>',`
  {vec3 V=normalize(vViewPosition),n2=dot(normal,V)<0.?-normal:normal,r2=reflect(-V,n2);float up=dot(r2,(viewMatrix*vec4(0.,1.,0.,0.)).xyz),nv=max(0.,dot(n2,V));
  #if NUM_HEMI_LIGHTS > 0
  vec3 sk=hemisphereLights[0].skyColor,gr=hemisphereLights[0].groundColor;
  #else
  vec3 sk=vec3(.7),gr=vec3(.2);
  #endif
  vec3 ev=mix(gr*.30,mix(sk*1.15,sk*.72,smoothstep(.05,.8,up)),smoothstep(-.10,.10,up));float fr=gl?.07+.75*pow(1.-nv,4.):CC>.01?.045+.45*pow(1.-nv,4.):K==1.||K==7.?.02:.06;
  outgoingLight+=ev*(fr+(gl?0.:M0*.42)*bc+vec3(M0>.9?.35:0.));}`);
  s.fragmentShader=g};
 m.customProgramCacheKey=()=>'real7'+(simplu?'s':'')+(tx?'t':'')+(rl?'r':'')+(part||'');return atm(m,'veh')}
/* mașina jucătorului, din modelul întreg */
/* aceleași puncte, dar numai fețele de geam */
function doarGeam(g){const K=g.attributes.kd.array,A=g.index.array,I=[];for(let i=0;i<A.length;i+=3)if(K[A[i]]===3||K[A[i+1]]===3||K[A[i+2]]===3)I.push(A[i],A[i+1],A[i+2]);const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(I.length?I:[0,0,0]);return q}
function realCar(susp){
 const t=CAR.t,geo=realGeo(t,t.real.full?'full':'near'),n=geo.attributes.position.count,o3=geo.attributes.position.array.slice(),env=environment();geo.setAttribute('o3',new THREE.BufferAttribute(o3,3));geo.setAttribute('dmg',new THREE.BufferAttribute(new Float32Array(n*2),2));
 const mk=p=>{const m=realMaterial(t,p);m.color.copy(C(paintHex()));return m},body=mk('body'),glass=mk('glass'),door=mk('door'),wm=mk('wheel');glass.transparent=true;glass.depthWrite=false;glass.envMapIntensity=1.5;
 carMesh.mats={paint:body,door,glass};const add=m=>{const q=new THREE.Mesh(geo,m);q.frustumCulled=false;susp.add(q);return q},b=add(body);b.castShadow=true;carParts.push({m:b,o:o3,mat:'paint',n});{const q=add(glass);q.renderOrder=2;q.geometry=doarGeam(geo);carMesh.geamM=q}
 const dp=new THREE.Group(),dm=new THREE.Mesh(geo,door);dm.frustumCulled=false;dp.add(dm);dp.visible=false;susp.add(dp);DOOR.g=dp;DOOR.m=dm;DOOR.s=DOOR.a=DOOR.want=0;steerWheel=new THREE.Group();
 const S=SEAT[t.n]||[t.top(-.2)-.03,.0,-.85];carMesh.seat={x:.36,gy:S[0]-1.79,z:S[1],zb:S[2]};
 const wg=realGeo(t,'wheel');for(const x of[1,-1])for(const z of WZ){const pivot=new THREE.Group();pivot.position.set(x*WX,WR,z);carMesh.add(pivot);const w=new THREE.Group();pivot.add(w);const f=new THREE.Group();if(x<0)f.rotation.y=Math.PI;const m=new THREE.Mesh(wg,wm);m.castShadow=true;f.add(m);w.add(f);wheels.push({pivot,w,x,z,front:z>0,base:pivot.position.clone(),toe:0,camber:0,off:false,h:0})}
 carMesh.plate=new THREE.Group()}
const SEAT={logan:[1.5,.02,-.86],duster:[1.6,.02,-.82],sandero:[1.52,.02,-.82],audi:[1.39,-.06,-.9],hiace:[1.80,.56,-.3],alhambra:[1.64,.1,-.75]};
const PAINT=['#dcdddd','#dcdddd','#a9adb1','#a9adb1','#5e6368','#5e6368','#15171a','#15171a','#2a3037','#6b1a1e','#1f3358','#38506b','#3b4239','#8d8474','#c7c3ba'];
function vehGeometry(t,far,mid0){
 const NZ=far?30:mid0?66:120,F=far?1:2,L=far?7:mid0?12:17,U=far?7:mid0?12:20,P=[],V=[],ix=[],van=t.n==='van';
 for(let i=0;i<=NZ;i++){const u=i/NZ*2-1,z=t.z*Math.sign(u)*(1-Math.pow(1-Math.abs(u),1.6)),T=t.top(z),S=Math.min(t.belt(z),T-.02),B=t.flo(z),W=t.hwf(z),cab=sat((T-S-.08)/.28),pts=[],box=van?sat((.9-z)/.5):0;
  const yc=S-.135,mid=sat(1.25-Math.abs(z)/2.1*1.0); // linia de caroserie, o muchie clară sub geamuri
  for(let k=0;k<F;k++)pts.push([W*.88*k/F,B,0]);
  for(let k=0;k<L;k++){const q=k/(L-1),y=B+(S-B)*q;let x=W*(1-.12*Math.pow(1-q,6));
   if(!van){x-=y>yc?.05*(y-yc)/(S-yc)*(.5+.5*mid):0;const e=(yc-y)/(yc-B);if(e>0)x-=.026*mid*Math.sin(Math.min(1,e*1.25)*Math.PI)-.008*(1-Math.min(1,e*8))}else x-=.012*sat((y-S+.1)/.1);
   for(const w of t.wz){const d=Math.hypot(z-w,y-t.wr);x+=.02*Math.exp(-Math.pow(Math.max(0,d-t.wr-.07)/.09,2))*sat((d-t.wr)*9)}
   pts.push([x,y,0])}
  const x0=pts[pts.length-1][0];
  for(let k=1;k<=U;k++){const q=k/U*Math.PI/2,n=2/(2.3+cab*1.5+box*4),v=Math.pow(Math.sin(q),n);let x=x0*(1-.035*cab*(1-box))*Math.pow(Math.max(0,Math.cos(q)),n);x*=1-(box?.035:.215)*cab*v;pts.push([x,S+(T-S)*v,v])}
  for(const p of pts.concat(pts.slice(1,-1).reverse().map(p=>[-p[0],p[1],p[2]]))){P.push(p[0],p[1],z);V.push(p[2],T-S)}}
 const R=P.length/3/(NZ+1);for(let i=0;i<NZ;i++)for(let j=0;j<R;j++){const a=i*R+j,b=i*R+(j+1)%R;ix.push(a,b,a+R,b,b+R,a+R)}
 for(const[e,f]of[[0,1],[NZ,0]]){let y=0;for(let j=0;j<R;j++)y+=P[(e*R+j)*3+1];const id=P.length/3;P.push(0,y/R,P[e*R*3+2]);V.push(0,0);for(let j=0;j<R;j++){const a=e*R+j,b=e*R+(j+1)%R;f?ix.push(id,b,a):ix.push(id,a,b)}}
 // piese adăugate: oglinzi, bare pe plafon, antenă, mânere (sec.y = -1 vopsea, -2 negru)
 const box3d=(cx,cy,cz,sx,sy,sz,k,r)=>{const g=new THREE.SphereGeometry(1,far?5:mid0?8:14,far?3:mid0?6:10),p=g.attributes.position,o=P.length/3,e=r||.5;for(let i=0;i<p.count;i++){const f=v=>Math.sign(v)*Math.pow(Math.abs(v),e);P.push(cx+f(p.getX(i))*sx,cy+f(p.getY(i))*sy,cz+f(p.getZ(i))*sz);V.push(0,k)}for(const i of g.index.array)ix.push(o+i)};
 const zm=t.sd[1]-.2,ym=t.belt(zm)+.07,xm=t.hwf(zm);for(const s of[1,-1]){box3d(s*(xm+.09),ym+.02,zm,.1,.068,.055,-1,.6);box3d(s*(xm-.01),ym-.035,zm+.01,.05,.02,.03,-2);
  for(const zd of van?[.35]:[-.12,-.95])box3d(s*(t.hwf(zd)-.022),t.belt(zd)-.085,zd,.022,.014,.085,-1);
  if(t.n==='suv')box3d(s*.6,t.top(-.6)+.02,-.65,.016,.018,.95,-2)}
 box3d(0,(t.flo(0)+t.belt(0))/2-.02,0,t.hw-.31,(t.belt(0)-t.flo(0))/2-.1,t.z-.42,-2,.12);
 if(!van)box3d(0,t.top(-1.0)+.035,-1.0,.018,.035,.07,-2);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('sec',new THREE.Float32BufferAttribute(V,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
/* mașina clasică: faruri rotunde, grilă lată, bare cromate */
function oldShader(s,t){const f=v=>'('+Number(v).toFixed(3)+')',q=(a,b)=>{const n=s.fragmentShader.replace(a,b);if(n===s.fragmentShader)console.warn('oldShader',String(a));s.fragmentShader=n},hx=f(t.hw-.17),yf=f(t.ly[0]),yb=f(t.ly[1]);
 q(/float hl=fr[^;]*;/,`float hr=length(vec2(ax-${hx},y-${yf}));float hl=fr*(1.-smoothstep(.09,.096,hr));`);q(/float pr=hl[^;]*;/,'float pr=hl*(.35+.65*smoothstep(.085,.02,hr));');q(/float drl=[^;]*;/,'float drl=0.;');
 q(/float gr=fr[^;]*;/,`float gr=fr*step(${f(t.z-.4)},z)*rb(vec2(ax,y),vec2(0.,${yf}),vec2(${f(t.hw-.29)},.075),.01);`);q(/float lo=fr[^;]*;/,'float lo=0.;');q(/float tl=bk[^;]*;/,`float tl=bk*rb(bp,vec2(${f(t.hw-.2)},${yb}),vec2(.13,.055),.012);`);q(/float tle=[^;]*;/,'float tle=tl*.4;');
 q('if(cab<-1.5){plastic=1.;}',`float chr=body*max(step(${f(t.z-.15)},abs(z))*smoothstep(.355,.365,y)*(1.-smoothstep(.465,.475,y)),max(fr*ln(hr-.1,.016),gr*ln(y-${f(t.ly[0]+.07)},.012)+gr*ln(y-${f(t.ly[0]-.07)},.012)));chr=max(chr,step(.5,ax)*ln(y-${f(t.belt(0)-.012)},.012)*body);plastic*=1.-chr;if(cab<-1.5){plastic=1.;chr=0.;}`);
 q('float ok=1.','diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62),chr);M0=mix(M0,1.,chr);R0=mix(R0,.14,chr);float ok=1.')}
const vehMesh_ief=[];
function vehMaterial(t,part){if(t.real)return realMaterial(t,part);
 const m=new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:.4,roughness:.36,clearcoat:.9,clearcoatRoughness:.06,envMap:environment(),envMapIntensity:.8,side:THREE.DoubleSide}),f=v=>'('+Number(v).toFixed(3)+')',van=t.n==='van';
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec2 sec;attribute vec4 dent;attribute vec4 st;attribute float pn;varying float vP;varying vec3 vO;varying vec2 vS;varying float vD;varying vec4 vT;\nfloat tr(float w){return 4.*abs(w-floor(w+.5))-1.;}\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vO=position;vS=sec;vT=st;vP=pn;vD=0.;
   if(dent.z>.01){vec2 o=vec2(sin(dent.w),cos(dent.w));float d=dot(position.xz,o),e=dot(dent.xy,o),lat=dot(position.xz-dent.xy,vec2(o.y,-o.x));
    float k=dent.z*exp(-pow(lat/(.55+dent.z),2.))*exp(-max(0.,e-d)/(.35+dent.z*.9));float w=tr(d/.25+lat*.6)*.6+tr(d/.11-lat*1.9+position.y*2.)*.4;
    transformed.xz-=o*k;transformed.y+=min(.09,dent.z*.2)*w*min(1.,k*6.)+k*.22*step(.6,position.y);transformed.x+=w*.05*min(1.,k*5.);vD=min(1.,k*2.4);}`);
  const yb=t.ly[1],yf=t.ly[0],fl=t.flo(0),tz=t.z;
  s.uniforms.plT={value:plates()};
  s.fragmentShader=`uniform sampler2D plT;varying float vP;varying vec3 vO;varying vec2 vS;varying float vD;varying vec4 vT;
  float ln(float d,float w){float a=max(.004,fwidth(d));return 1.-smoothstep(w*.5,w*.5+a,abs(d));}
  float bx(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;float e=max(d.x,d.y),a=max(.004,fwidth(e));return 1.-smoothstep(0.,a,e);}
  float rb(vec2 p,vec2 c,vec2 h,float r){vec2 d=abs(p-c)-h+r;float e=length(max(d,0.))+min(max(d.x,d.y),0.)-r,a=max(.004,fwidth(e));return 1.-smoothstep(0.,a,e);}
  float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float ax=abs(vO.x),z=vO.z,y=vO.y,v=vS.x,cab=vS.y,body=step(-.5,cab);
  float arch=min(length(vec2(z-${f(t.wz[0])},y-${f(t.wr)})),length(vec2(z-${f(t.wz[1])},y-${f(t.wr)})));
  if(body>.5&&ax>.5&&arch<${f(t.wr+.05)})discard;
  float R0=.36,M0=.4,CC=1.;vec3 em=vec3(0.);
  float clad=${t.n==='suv'?`ax>.5?1.-smoothstep(${f(t.wr+.115)},${f(t.wr+.12)},arch):0.`:`ax>.5?1.-smoothstep(${f(t.wr+.062)},${f(t.wr+.066)},arch):0.`};
  float plastic=max(clad,1.-smoothstep(${f(fl+(t.n==='suv'?.13:.05))},${f(fl+(t.n==='suv'?.137:.057))},y))*body;
  // geamuri, cu ramă neagră și stâlpi negri
  float wsF=smoothstep(${f(t.u[0])},${f(t.u[0]+.012)},z)*(1.-smoothstep(${f(t.u[1])},${f(t.u[1]+.012)},z)),wsR=smoothstep(${f(t.u[2])},${f(t.u[2]+.012)},z)*(1.-smoothstep(${f(t.u[3])},${f(t.u[3]+.012)},z));
  float up=smoothstep(.862,.872,v)*max(wsF,wsR);
  float zs=z+(v-.4)*.22,sd=smoothstep(.075,.085,v)*(1.-smoothstep(.76,.77,v))*smoothstep(${f(t.sd[0])},${f(t.sd[0]+.01)},zs)*(1.-smoothstep(${f(t.sd[1])},${f(t.sd[1]+.01)},z))*step(.1,cab);
  float frame=smoothstep(.03,.036,v)*(1.-smoothstep(.79,.8,v))*smoothstep(${f(t.sd[0]-.05)},${f(t.sd[0]-.04)},zs)*(1.-smoothstep(${f(t.sd[1]+.05)},${f(t.sd[1]+.06)},z))*step(.1,cab);
  float pil=sd*max(ln(z+.2,.075),${van?'0.':`ln(z-${f(t.sd[1]-.24)}+(v-.3)*.02,.018)`});
  float edge=max(up*max(max(ln(z-${f(t.u[0]+.03)},.05),ln(z-${f(t.u[1]-.03)},.06)),max(ln(z-${f(t.u[2]+.03)},.06),ln(z-${f(t.u[3]-.03)},.05))),0.);
  float gl=max(up,sd*(1.-pil));plastic=max(plastic,max(frame*(1.-sd),max(pil,edge)));gl*=1.-edge;
  // rosturi: uși, capotă, portbagaj, bară, bușon
  float side=step(.55,ax)*step(${f(fl+.09)},y)*(1.-step(.05,v))*body,seam=side*max(max(ln(z-${f(t.sd[1]+.16)}+(y-.6)*.1,.009),ln(z+.2,.009)),${van?'0.':`ln(z+${f(-t.wz[1]-.36)}+max(0.,.72-y)*-.9,.009)`});
  float topv=step(.05,v)*body;
  seam=max(seam,topv*step(${f(t.u[1]+.08)},z)*step(z,${f(tz-.24)})*ln(ax-(${f(t.hw-.2)}-(z-1.)*.09),.009));
  seam=max(seam,step(z,${f(-tz+.5)})*body*max(ln(ax-.62,.008)*step(${f(yb-.32)},y)*step(y,${f(yb+.1)}),step(ax,.62)*ln(y-${f(yb-.32)},.009)));
  seam=max(seam,step(${f(tz-.5)},z)*body*step(ax,.8)*ln(y-${f(yf+.075)},.009));
  // față: far cu lentilă întunecată, două proiectoare și bandă de zi; grilă cu lamele; prize de aer
  float fr=step(${f(tz-.62)},z)*body,bk=step(z,${f(-tz+.45)})*body;vec2 fp=vec2(ax,y-(ax-.6)*.11);
  float hl=fr*rb(fp,vec2(${f(t.hw-.285)},${f(yf)}),vec2(.185,.052),.03);
  float pr=hl*max(1.-smoothstep(.026,.034,length(fp-vec2(${f(t.hw-.36)},${f(yf)}))),1.-smoothstep(.026,.034,length(fp-vec2(${f(t.hw-.25)},${f(yf)}))));
  float drl=hl*ln(fp.y-${f(yf-.038)},.013);
  float gr=fr*step(${f(tz-.4)},z)*rb(vec2(ax,y),vec2(0.,${f(yf-.02)}),vec2(${f(t.hw-.52)},.052),.03);
  float lo=fr*step(${f(tz-.4)},z)*max(rb(vec2(ax,y),vec2(0.,${f(yf-.27)}),vec2(.46,.062),.03),rb(vec2(ax,y),vec2(${f(t.hw-.24)},${f(yf-.25)}),vec2(.085,.05),.025));
  float slat=.5+.5*sin(y*${f(240)});
  // spate: stopuri în formă de L, placă, bară neagră jos
  vec2 bp=vec2(ax,y);float tl=bk*max(rb(bp,vec2(${f(t.hw-.17)},${f(yb-(van?.08:0))}),vec2(.13,${van?'.19':'.06'}),.03),${van?'0.':`rb(bp,vec2(${f(t.hw-.36)},${f(yb+.018)}),vec2(.13,.026),.02)`});
  float tle=tl*max(ln(y-${f(yb+.02)},.018),ln(ax-${f(t.hw-.11)},.02));
  float pl=step(${f(tz-.3)},abs(z))*body*bx(bp,vec2(0.,z>0.?${f(yf-.155)}:${f(yb-.2)}),vec2(.26,.056));vec2 pu=clamp(vec2(z>0.?vO.x+.26:.26-vO.x,y-(z>0.?${f(yf-.155)}:${f(yb-.2)})+.056)/vec2(.52,.112),.01,.99);vec3 pc=texture2D(plT,vec2((mod(vP,4.)+pu.x)*.25,1.-(floor(vP*.25)+1.-pu.y)/32.)).rgb;
  plastic=max(plastic,max(gr,max(lo,bk*step(y,${f(fl+.2)}))));
  float bl=max(fr*rb(fp,vec2(${f(t.hw-.12)},${f(yf-.012)}),vec2(.035,.03),.01),bk*rb(bp,vec2(${f(t.hw-.15)},${f(yb-.045)}),vec2(.09,.014),.01))*(vO.x>0.?vT.y:vT.z);
  if(cab<-1.5){plastic=1.;}
  float sc=smoothstep(.6,.9,nn(vO.zy*vec2(9.,34.)+ax*5.)*.6+vD*.5)*smoothstep(.1,.4,vD);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33),sc);R0=mix(R0,.7,max(sc,vD*.6));
  diffuseColor.rgb*=1.-.22*(1.-smoothstep(${f(fl)},${f(fl+.4)},y)); // praf și umbră jos
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012)+vec3(.02)*slat*max(gr,lo),max(plastic,seam));R0=mix(R0,.55,plastic);M0=mix(M0,0.,max(plastic,seam));CC*=1.-max(plastic,seam);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006,.008,.01),gl);R0=mix(R0,.03,gl);M0=mix(M0,0.,gl);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.075,.085),hl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7),pr);M0=mix(M0,.6,hl);R0=mix(R0,.12,hl);
  diffuseColor.rgb=mix(diffuseColor.rgb,pc*.8,pl);M0=mix(M0,0.,pl);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.004,.006),tl);R0=mix(R0,.14,tl);M0=mix(M0,.1,tl);
  float ok=1.-smoothstep(.25,.5,vD),on=step(.5,vT.w);
  em+=vec3(1.,.95,.84)*(pr*3.2+hl*.35)*aA.x*on*ok+vec3(1.,.03,.02)*tl*.22*aA.x*on*ok+vec3(.85,.93,1.)*(drl*.9+pr*.25)*on*ok+vec3(1.,.02,.015)*(tle*(.3*on+vT.x*1.2)+tl*vT.x*.45)*ok+vec3(1.,.42,.01)*bl*1.8;
  if(!gl_FrontFacing&&body>.5){diffuseColor.rgb=vec3(.01);M0=0.;R0=1.;CC=0.;em=vec3(0.);}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=R0;').replace('#include <metalnessmap_fragment>','float metalnessFactor=M0;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=em;')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef CLEARCOAT\nmaterial.clearcoat*=CC*(1.-vD);\n#endif')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 fn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));normal=normalize(mix(normal,fn,.85*smoothstep(.05,.3,vD)));}');
 if(t.old)oldShader(s,t);if(part){playerShader(s,t,part);s.uniforms.plT={value:plateTex}}};m.customProgramCacheKey=()=>'veh3'+t.n+(part||'');return atm(m,'veh');
}
let vehMesh=[],vehWheels=null,vgeo=null;const VMAX=150,WMAX=1800;
/* roată: anvelopă, jantă cu 5 spițe duble, adâncită, disc în spate */
/* roțile din trafic: o formă simplă, cu fotografia jantei fiecărui model */
const JAN=["logan", "duster", "sandero", "audi", "golf4", "alhambra", "jetta", "tesla", "octcombi", "hiace", "exeo", "toledo", "sq8", "golf8", "oct14", "oct25", "taigo", "a8"],JANT=(()=>{const i=new Image(),t=new THREE.Texture(i);t.flipY=false;t.anisotropy=4;i.onload=()=>t.needsUpdate=true;i.src='data:image/webp;base64,UklGRva/AABXRUJQVlA4IOq/AABwiAOdASrAA+ABPmEqkkckIiGlJfDr6KAMCWlujBVfCRl2fK3pBJtAYRN+AdHHvc/qG8AdOSiD6q/3X+T9c/jJ+s/wf+W84/OT7o/iP87/xf8P8v/7xmr7YNTj5V+Iv4X+E/ef4xf3X7R+Ovzu/3v9B7BH5H/R/9H+aX+B9Z/cYXR9Av3v+3f9b/G/6D24/uPOD+G/1n/e9wH9f//D5b/hh+rewF/Rf8d/8P8//p/dd/9/9z6FfrP/7f7D4Ef6F/gv/N67v///4XwR/dP///9D/7/LL+3f///6BuepzX/shI2/7Int9T1mHJ6tuYIBzSnuS138ghyvv+YMK6Hk1YOcAQePsQgADbmrYJQS+CbUwb8o82kv18yQgLMBczrrbzIOO9N64rdzRYdhTxSumjO2tmmSkbP32sGmeKGIon/BWFP/2nx2vRAMX5kvoCMj+UlpYv375CmxiMk4tMEpo/Tyl9z4IR5wllgmsL7bD6UIl8vjs1NmrWOcEu9pe3vDae4oBRSNI2sPnEo8+uqV/lpxYRGUhireYsKwzXEm8m3/lWNRUrr4Rv0JbxBE5KT3GMnDslgbWqFiPl/4pQ+IeXDlKTKbzqS1aPOThD0CJ6dmlaiugQdPH22XN+x2xKtceZLoaTlCh6tSOxJpn3zNWY0lfxx+T/xxSpNf+xtiPSAwNp//UNksehu1IX9CA5h+v0rkkU/iTKGVuIcwa5fTXzTLkaVFnoVJt6APqJonnnFLtS1UqWLfnvvYbjTwKVzeSl7bBIPPpy7aD6dp0BvBtRtlPCOAhrsEytRXlt8EsIpjFlSR2K8p8gR11cbuptGxT/bBnde0gNcUSEbx9DxVt5mE3hRhsCpPF7cZuh40ZJ9zHxbFlpCpokcCdjSMbRASt4j9oSTVsJPNjQTydUDtwZickIIvmN3jkcak+nR601nxGsG1cw0l6a80lIJB+uUHDegCWCW/jZvrdcCtRSPcO17V8UOsD458OqaNjJ/UuF5KAT+h62WYEAqnYC9HvyH8VfTdcylmS4LAI121z6/mLJbPRVCqIOheb0sYyplOIYLiMwGh/DBKHK1ZXa7zbMhVB4/IylOG1b+ab5bkP+hFxQT2QyrJ7JI5Pld3app5cP1Ld1RuB4hzLxDTYv2v3yvhW9bh1j6XPJNV6dY7jhYvkZBkXxMjy0HMWEPM3arLih/TZ+rVur6Fv5t0EUzjpF77oKCKFc/xYywAgzl+QhQ3xsw2LWWeZmTCz3cVEs+53cceLiwFd23KYAMsnN7jDJ/6BK26WydA+crltMvMwkPMJaO6z+ZKHYnynqwUFoPOs/rSvO4Y5v8X/h6ZSVMs5z4LM5yXiJzBkZdx+ipI/obwhGxTzen2EsZ+MuGxO4Va+p84xizzOXeiv5cj3SQId5A/SZeeJy6DU4r8bmTpjsUULbgBtb4Ewo3sJyx+xdEdwYxoE3yCFf1Pwt5oLP9SwnLx+hEVl5LzMwji8h7lINVPeMxFlvYG5Vbdb+pn6LV/JXiK/BqL4oI9kpoYW/ez1gcj7L+Nl1l74kKvom39HEqh5f5MbVCcN/2KWcS/FD9mtWGqDyDuSWskkjnlTPDimRbpi+OWfuZzmJUrFek+KjRB5Uple3FXu/hadZzIGh30MZ/YDe7ktR+cp+mX26VqTCt5zAVYGyI+1l+/yvBj9aRi73z6a9EILs6Z0alpJKgr7LpVv1uwchKn2yapTYFWFWDX0wivD+cVN5c5cqEqwy+GQ39O7ZJPOjKV32+ZwG0CWvdF6Y3OKs1qYLP1ixioGrhsXQjTIBrqZfi+tHRPBoRYZWBDYs7w/B7O2qiTJ1m/AyUzeHf3O3GSIefItM/i42zGJdJ9eOje52MKcuiWTZN7+m1dPCLA4he0cTiPo15TqetqGmulGSDVNtYUjwWB/xv5gwF4CZGGci3DHmnlHQJQf8TQRTyZ3Q2rAbF39/INDPMQ0a/mGqylTpUmBiAZDEZgF7pyPnoGP/1IlEHhHuGlqzlIMQ7DXyjMBR8695CJxDQO5/lV3Lo67BVBarehgn8eLllZEk2z9qYuKH3cuu2bPVC8Nrn4Zi/2MuiggvTHEuRbf6YIkmYRVAHsJ1a4ji1ANHD6tNmSnGAgk5qe/q7jsSAymlIx7SQKmYtxKm1k1LVwoueWj4DgDvwRxwY1ecqXW980Qye/5+fmZQx+sZjYz9prYjU68+6+EQKh09RFaI2JrTQdzCKFZ85Np/8y4oDs/fi3Al9tC0474WGgBKUkKptS4moZ1BmaFPamdTmpaEy9CSaSX98oJp91FgjJI7arn+pBszOd3SfRkHqqS0vhCCn4DfguWlc9gVS8PjFIFkQZfRqyKeIy8mIrfm/h3MzSC0mfv1qwFKN3lwJFRE3Lh3HL0KjqkHiVKOvHTSndUxr55iiiRJ5CWXYGHe+wNnUAHwSpMlf76ZTLSffRmMZ9FhVS02F1IQ7I+W3QcG0rXDgESfJD4Z5wNNVmmtoxEBusdMIUZbbv/+HR502ENBue+zgHkjB06NvTFFzvf/0qiVgXI9i4cidioziVNb9VxgVxtXA4SE81eH+X0zq7FvPusazB+KBhh02bix2+FLqFbLxmxVL/F1t/YLp5ebwNTg81PtW0+zWgS3sC86j0LY9J1ns6b7Qllx+a++/U6efRzlGuODkVa2r+rW5YelQ8iFpm2JC3dzTs07qssfiuN2/TtJ9lVQAMFOYulVtXqtWbvwmMdzZvuA+3T1edlhQNg1qynfcnNBqbBJQPHoV3bww9/av0AfZJSgc13/EIU9HLmyHFZIJDw+1TOxeZPWAdKLxwCXRpVG6hWN+GajIk2UlhZKixU80XUsxlJsGW/sadj0pqKDOVKlacSRjsj/zWNtpx5sV7+3NX0noOzVbokfpcqQUknrT7klB9OyN08K+PLEu6mh7pTMIznf7/zFdriv7c20P9tScIanDxMP4Wo2TriA+V497VlMPRP7e6xiptnGAncwKKmgwBGmJTRV4h55GB8E1s0KPICDFYnd/RvQ8fLf3uQP6NTWCLJp8pgXasGngWStjwTlH3/chZRSIR5DOWz4HR80Dq4/bKPwG0uEyw3/gyh5sg0hDfDnDdb8/V/Kk1+yQPeKYl9jHcx/kskLfChvba/QgtxVkN3+2jbzPFW1cM3M1QXQuG/5xCDHxu1LU39V0AvKogS4NTfX1Lxmt4Hdb0PzrlotiyiPASgSJPmMcYsnlfjnz+DIbXRTOcri5eiOZjwHTO68qXyW/az3/KLsYAQvaFTgxViksDtNwum0VlGWacL9R6G4QKDZ6PLiN/YWWnX6fDVehDY+HDccskvSyFbF30ftDe9t22/m3OE7exXiGMH0EwpeDjn2mPibZbFMJ4bOvLXK3h49UFOX67Heq2cdWg08LIzv4ra7OZ9HC3xs24+//qqjoZZQfhGBN9utVhyrB1cbX0dv82KpgKX3HC9ygMcW7O0TTe9AX//gPIXwBaPAm7wTBaBWPT4lDLWoefTZisrLDy9j42Lf//yhRf2j56VXF5K/RROjMN+q5Mg7hjAeAfHf2XSDVb+w8x37DgavftyBEvR1rDHHIhGrK0rsrpCegPmUhh2KGXaXFhC///MPAqFX69cgz0df6YTtuluHL0IyFNL5xJdcZjan+6j0hxYy3RRyStunW92rBRe75OMeu1BCf9byAbwk+ID5sWZxzJ89GSlCGl6URtbFQgsHSOnq6a4jeGEACJIAoNhMsEEIueuCnys6pwEkMUh0/0okVfnyhWbnAByODEqRmMLEmqcDzu4xkEVEBCYGSpKoJV21ZHNUP94EEFw4ZOrpCMnj83KV/JpWQJC3ewWGb5ig0PvuHIenWwyfdB3ej58aDICv3h36zBB8mQ/HlvRXTl46Hq/tenPJRoJ5h+72G6yZEy24NzYEM4+mnophIand/1i8m6wX3bAQU8QG2HzC7vN0d06H827OSH3FtnT4/hf95+WozXom0GGZkPABqaDRdPNL0KG/K8GbFIKdyRcfIw9+jf9UN2zNm9bF6c2Q+fX0mSfPkei8ZF6CLtr6+i3op3/5JtkI/RcAhOhtYciFyh6yZ6jh4i6jnIjkv+SDH5GD0hkVne5A6uNtZJuVWBUbz60CCuuQUR0QGSFpSp9a3WU9aDcxFLv2Jh1YezrdNE+zp5L0IC0OBbLX10PUmOsjV45s2fx8+bHASPZphIoJYk1WGpI3Imr4ARcJVh1NXuJ0Gx8tXprPPFbKoJ55jeUkc5Waxle56oZXVqsKM9DEYbswyAj+9OmHxRCkMGwzubJDv/U2nc1qxoaXI4lq8JtWtS/PyoSo/PdBlbfruAUu8NwlOv+G7xl5Cj2cItqZVylAJrJjcv4dVxG17ened+n3dPaLgq1tMeljYDAUHxHkYp5rp87MU1oAIiVOX6lhRuszoa189pj5V2im9qObs/MwpqjE+g+n6rOfz629x2/eTCBoYvMONBXKvgn/eyD44O/sKvXniPRryswacECMq0HZ5VzOR/+6CXHK75wG+3RfCxbN6xg1drRssLalCOMB4gkLK0XBYEPXb7ON13jWrXFeH0pG4z2W/RMngM1jlxDT2d7z5V3jv7k4UAwbzFK/qS1jShanktTwHMxNMkLD4gHyUd6NcID58apgb23ad2/yerZw90o9OPHcvgtHlkzXGAH+9ggS+Jun8c6auMeGWfhVlrH0ymz7Hoy49KGTeeY0hB1+vF8pxA1DZL1C+I9Lb0tbHOybWyO+CXtp0ivNWEKaWAzVIGLW29F39qXuNgEIL30Q5tvWp4cBWdUzEquJw0ZbDUsa/edHk/Hbu89MKK6LxoxxGXDNKWqdWehL94ExoQmjltzEs4draLaAjHX+GaCfbmubbN4H1ty+/L0uTVlkROl9E9t+dU+HaqA8MWmSomHhPStdjetKl4p9hBYluaEvT16wFIWk7BTF3uGrgiTpXPNDIS2BSigbCR6L8yh17wT0grKEOM/NoBGilIOHESjOFLcBna8WcmJLpbRQUV1tesIm3vaf1Qq4zPNWGRaHye1y5nrzWruxl2dUT3/ur9J2OhAhotQ+bUp2ef7vasQ1gcfR0p1Oq073pDmSViLfZvxAcL7cCHUOWMTF/3KeITTQ4X0vR+hq94WlSln7pd50eLfF0WkkoiwrzYd9X1RQDi4KpR30/7XE7x/yF+71XS3MZmqNmYhlvbfyzZ43Rli64L3soEJOrGyYYwlGise+1Jz3cMkYu8oCEIabvxdq7G4dFtvGczlYFLA6lEVHcp6bl9rXhF96Oi92TSyd8SbxDVUOIqS4TUZTS+oVlh5kziLWAQRjvnH6LeUGM3ZfAvJnGJQZhGGG2lRsN+st+vF7+4L5PZ6/R5le6pSsr1wGIbXtSvMV5AYFH00dklgB2qGAsUX8f2PcqBZqxrQewXjvsBPmebqVQ+hNETrPN8O2ceZggGdZPbdhZV0GexSMOKRl0AypmwgfI7AgytxDrySe0GapOrEA0SWLSclEh5WcpzOeevvMZOf+352kNTJSg4nbi5x0g5cqY06VP5RiPI61HhHFc90YAEFZe6AXqR/n5gouHIPsjOpNyS5IEiHydT8WyC5ii5soAtFVe0hIBQ20VenBV2jzU8zdGt9xx0LACRWaRnR+V3VsVyym9ESN8aGgqeqBasB2NoB6sCEpIOkqCLi1GOCEQojntaXMnjUgwUpKo7swyxJdImUJ6vpiYB+q6KSkh7+EsoSvb4Qzv5vu+CeNha227pQ+gVX68cJqONVCQGu/062TnfkkpgP7Pj1Npyy+NmB8L6cqoQLwrSR7/4RGeW5d7gqRnb4MiFKxF/C55nFfzv9SP0RJTsR9GasPOMHHbn1Da65ScQ6ZPLaTjI4aMpzr9PDGrR5cUUu5AAHMKcp1MGOmqOurhR4IQxGoX6rSgr4obVSRtmRm2TVuUdUZqzEAA9gLhODwilFr5WUPmia4IAf1ngSiaUQ8AKDpmCMei8LIbAg/zyFwFtupmHMzHKDJiDjRjOsQepTrFTCcYcfq1PxecubHcFjTJz/xj6lzkPv3v4lXIlvXPUwrdNNCa+Eqyzeys3uO9I9uFLgBN9tmKMKrXP9jr/kyNVUJIFupHrjLiUaUVwv+j728hzpD0OBf6pdc5U7shGhc6QLYT94EwNc+qtiVNbTf9UX/9dV1oqidiK/UHLxpHuhl1rLODgZsI7nCfRVDihledp0e3Y9zZf03NctQG8/FgHw7r/zlQxBgMuHjTUUu1oFvI9uDIH5QyOxT2K7ZO7eL1LCP3TwSlyPZ14vmakb3OTlHcK4j8YdXN/5j3wFcrDrb5upnB7Up9ikrNvMiNzCV6eVNtbv3xfe0X6a/kQa+iQnWY9yf3pB/2E72iiuexlJ+/MOCizQqU6OyP4ccBYdcCV0V6kJd/8+pYooK4Ywp4sYumIEousL0wEjfl18u3/svkmbDmfcSWF3BQLsq+9MdIW2sY65CbcOehOJy8xMsKJPq3+Mr/goutSkuq43lSG2UlYz9wj8vSv/+r0uR4V4R0U/NLAdIbt9ph/BTvNc1VHPEKFNyj1kUHNY+9tYSkbMR6a4n8y3IsMzk5C3h//GlGbndM+N830DxYqBgiLKX4foixKaN5iD0g2Hkkfo6XiRbX0P//OMJVtLvyA5QKpaLawY0VBom7Lnm/Quo1egZq6kJdv8nIEePFHXWYqCSCuQPdI+WpfvjsDIElyAVaIT6pGm18kEJdowhnSmp5LDj6M1BENS5zRIRaT9KPMIbIhueluHlP+nmQrq63H98CW5NZC+lyCGEAvTrvYR6SvDxUc+/mYKsfJ6wjq97/5D3g2WfcZrDDenc/jZfLKVNZUgafDqQV/CsLrjF/d6YjngjZ7aEfBHVqfAmncu52+WAVDj96lGdfS/7/VL3ui3EsSJFMOBzLIcEyF9CXWr1dWTKBA22nC82aStu4nD9POlD0cy+nHs98qljX9SLvYf8c4AyTMQXZ8g3cdKuwQo4eY0UB6Ymnl4lq7tbJYK1qlxaiMXio2CCQkvkbDuGdsy1qoKCz4XCEie9gfjsn9It0ZBCilQ7S5w+4klqqVI/wx8aAryrZDXyuJJIHymt+Cpw6YwhC5UDD0v4BG+avz8j/DV4P36KgiPu1ZVBf6LRpM12AKGWPxdEUH86DVfsiO1dGiYOLDSVpogsZGmbyTHamaV0wbvpKOwRuDep8LE6J4h5NwofmEZ8vKS+bTFijvvNfnzNXNiOTqZ5+MxFKiY7bP3HIdmF/nQPzO48Z5ruKuqWY+6ZPpZo6Yh6bxe6aH/EPRD4bmgKvI1CRZ5HnOp3rC2pu4GnyDjUdEf+1F5WvYhvIU26DQdWs90weCIcoeUDhLmA4FB9/2urQSGPQqOJ/QZ447F5CG9CCZ/2yR4V2EluUWnaZoFbvptQkbbuxtEsNHmcV1XHFv6y95N7C5b88MF0oF62nKkHyy3t1bO9hA4pxbTfDCfbXzs/h475NLoKXO9LgBb4b9/6bR2K4TkoUCeMishQq9fP+5kkzDyrnv7p47yzCGmAff8Rw30qZ569+dAY1TopenySEb+o13YzgaIdnxS3JeDawUQpRkCtzZoIX4x9pKQjG8J1TzmUbGHYRV+vexBaianfM0GNy8q/cpR3Bf9DaJYx8Ae4VxD7Kq1t3maO73mUtKlcqqOyOHXlq2Jn/IRqd5p4w/8yCsAH5EbiAHbL99xKCrOTdntqyQbXEc78zX/1zJz0J5j/dNTq6i9imZox975/vGGEx+KzTQB/GT6E5+BIPv6hASBCZOttNEb46A51tgArtJ9nm4n4pEtazgDD3LzpLAjE9DDTBo3PYixKg2mu9LfzI1v1uD5S38DJZ47M5M7OoB7C+bhjMIEPy0zD0bdFHxoZonMCF6OtsxRyg+4i4hNYldfv8aqVBSf+hh9UViEuZ2MzqhRx1NUQV7+BhiMfdRrFPkBv70c5PaNiEQZiAC//2qX5m3DbTlvI67DueoVy/efAyAdd4JK9P01aUse7qxLLPfp9sJ5dZzUknwh97Rlneag8wbUvo4dd0VCLIGMjQ2QoCsVx6iguOZAKCl66fJPuZ7nD9WVm04TtjVezhz3gG/5/tlLzm1y6r2bEfz8Ik4ZOb9j++w8q3ElDWBsWoWx7JmdZF2xrimft80pNfmXjFwrXl+wqQUs4j54mgqcGp11m26XQA2mMX3t1YAJEM3MMvqAe+vFCEbhaMwYoMJQChidNazKpqcXUbZx0cBtJf22IDpJWhm8JirG757B+1lZet/+lhUt2TQfUt2M95Hxw45Hr5cgjB/iyOcQcudMxO4RU42YJZEtmO6yWCCRnmkefvmlxoPBgDBdLypHbcBx9248VDhJ/WAIe/m1tqxfdnuvGgkkikN5qB71Ndj1mzfF8/a7FqMQAj/y5J5hakDXcgh8WXKeXUUXrzKIOL45I+cwMxPDMVPC8jqcX7qI5OneP1Or2SajSuHkMUhjCr5dugoLJ4dr4dOSzaRghjH0YlDVr5Bei2mFGX0/6MIwAasOP5JaAQ2TD8Na0FgO10DehUhfhIHlIxizfGlj3QzNMYH81l6hYujjUtKq33TLexwgiOr9upFDWYXfMK4KP3IFmtPtaFJ1WNY2SBgc534e4Fqdq3ZDl2JAVC0nKLtCpPPX3Jr3taCe9+WcyN6+IJW6XxObvOk/eltRB6/yShMSwhF7iovf2mJpqW/Jv+XvP9rvFYfN6O/2wxAsU9EMqr3jc2WwUgezlIpLAJTen08SNU+4imAYvcHKBr2SPiy7+P53DQDeVxeHvUK2qEYsNAhOgZquTzonm+93OZRsciBXVHVGusNAMHFlECZKqWyQZt9F75QKyuIGFDVbgaTqQOy5pDabTbIzKa/wj70YX6JD9oDfnqaSpEnxciw75I6JPNYIjmdUZsN2uickSUfK4Q5F41fhqSDUb9ia05vWMpkPDVUKhYYuzQVq6cD3/mGqMwHJjluU6rnym6I49qZgv+rqy7R0PEozb2hY9KXro6Jr5YVfFcZLQo/HvynCLvrvVuFbSoG85Jx/fMMznxw7GVuIyH/ANdJso509/xmdSknewwcZDI62VcO2OVfv4w/Ts0o/C1lLgIfW5hoQv4FQMdl6yn0TRgFH5/7o5DUF84orsNuiL7kN1D4DFBOVOdOG0swPLsFy2pFER1XMynBxbspRCLzK/bCBZFqfWqX3NmN4P1qmkeTOFrw8Vcf7X1c6SHJzpq3wI+EgbmDY5G+KlIsRdDnlFVDKu6l4BjA7i9B3cqM2uezXgJWp/DFjBcsizw51+eTwIR6AVtcNC4HjCO0VxTUnftNlh3/72KdgF4Bys9TsVE0UzxEinDhMXKHUj1x0q84d4aof/4lwo1rSKFVSPNCaChzaSexGd2Ncl27VsTEXfomiNoCCchlXIa+LBbuHQAde7oEyoOm3cRss/Eg/WiiTCKELiOSFp9D8Ju3VrZvf9IKAbvSi0YdUzXCBv97kl29NnPqEVy2OPEdtj1KBChH+g8NprdpNpyMJ8/oBLolRmV//55afqw+b1xREpQXxxJhWQOcD1PsaEuHFQwtmDBfF621zjwy85d8svhp39HvvBONY4QPHwH+E/SDRvz4/hwekZiyUyXKB8atUFceBlhzQJZDcIL/tRFbRxMX0908aEbUQAD+3yyD8juEkYTZRYZCaTiwdkHM8iU0ca4lIhbeRDoK00yV4/buh7qOWVXWEdh633covT2s1utwgp6YmhbHm6LLOTFSEL3CuhCrLAWFkp2mEcx+NogDEVqCvaCWUCXcPpFkcacaHZr+4xHq170u9SGlCwGtb7k8zoipDIlm86nF4CvAEo4jImBmM6fLzaJwaWC0+iuNskhTmRr2ReahnLooNqq3sSPNrJ0KRDr3+BJa0QmApYJeQVfs5kAYjKePkWEN90qM5m+6XqHV3c8mbd3ghbfTM7vCefY6CRCp2rez7rjYVclu7IzLrIl8klWM3RC/A6MYhrXuvoIcXKYrUbqlrGEkoJQ8QTDqGiIeoByI+JHJaOAzgHgdJUUKbrYhbF5cU4GvyxgWd47qQtfg2kmt8f2FhWQQoL6lmvbyKXN8BIn+afu3XzOus9/OuSQVu5ImuoxpQudf97I5E7KY4i2Hi9iN/H868fk0d8QaNB4tZGU3tDvS2U4Rpd85HFUhaa3QNC7ufqkhSakfYpbh2Q6bEj7DAb8WfinyYnDuZSf0kmOfwHAevUQPgItIz4QC8m0qhXzC2Nzc+Dw0CsFTnLZxlbx4KtU1RcgI214Dtw9+f0dC82gcfX2LgNoaEyz501mFKBswQ8kbcfAUUGEULm+ciiA7a/yabCkj689unefkxe7eHWyauD4FOADP8ABYSKGNFlrF+NZtNmkubUVQ1adWdtYRR5IkzY3DLzClCKJkhI7SHKSLTtTFKQ/lu2OG76TC1xY2auxkqrJl+u9mjeylTMbQLVH/0ZWtKBlo8cl5n8HzYAU00xJL878bWTwwtEagoUfaqAmS4ESFEg1++2L00YinJOrXIP/cufGNEjgfjnKjJeLRS814Q/La83WkCi1SnaQaD64ib7WWZm6luNgLwHH11HJ9O7O1gsr586WeNmvJoWuetR4fqR+cZ2BAEBOOkbsMoZkYo68+d5/Ao+MXAf0fy+Hc1GMl5J7aX2QC+CzYEurCzCc25evFc+chOYD16MufMYjwZISTqF1sLcNj99lbOI9JWpAr1c1dzKUXe4aW3uTOS/3KOAkljmYfpbRHW1FX2e7EkQae6VAR01UlagxIA/RyGgS/kXwnjYKYLgVrBqrNs8psNNYNfWk+l74nZlWDQF7EvvWNQme+k+XvqEKe+CLTVgaBp2qNwEjBocyOGM13paLc6IwEQzV+aEDR1ZtblmrtL9N4kx/ts2BEwhWKM//OoyyF/pnmKJlDEKMfcyqSnIY6kxCIo5zChVv7SopWugCFs3GfvN8xbPbkuCGOHDBxf/p9LMj7XH0iBxTEsRbZezy+WE/x1o5YA4yI0YWizFX4nSLz4x719vDvFcxv0lAl+D38buKV7nR3uNRssXkyFCNkbrDxcOR8e7k/kSl4Fo44BXl2eO116EDOi4XHZQ0T5ELUVXnmIDktM/r9ZBugjnqtju11u0Mne419eOKYp3Qwztaa0fDuqOxjmUcAFUAKIpQZlgGlS1iA/ytkShyTDJQNt9zRwdNFB5G1fJJvqbG6IJ09mabAo9vQ22Z27rL/HYcw5Yi/8S7NpoC8PA3whz5jdBfQvBzJ1HFgDJoF+ck+7HEAqCCz5QOHXiieghfAWKYzjhISLXeXdFXVhbudiQB54i3akKHoyW9w/+8/cJwVtEOsAhToEI3YHbfvn6E/vOrNG0GiVmzih3nniRVVC7/ZsRcjSbeSN28H5lur4aiHKJRIgQxW5isYoEgAFRStHlpi4uu+BafRJAfDcc5s0NCyeSgWj/2Fd3EiGrZhigeJc+o7T8J/0ICsUz1+psdRaEmXd5kPyXncs4ur+vJ8zRsrIXFX1jz4AbEYRVgIH3PwDEKTqmI1nHhfo3n1Wk7KKc6WFgzjUCw7J2iF6W68nLAXYT1B70/tSQmml3NYAbJrFvkAVktpEmjpUOy8s374DTqQ3tK83bg5knYzyqlbAHZvqaKxXvjxjRDU3y4SIsAwwWx0VaG9DJU6OGk8MN1OPNRzT+Sd+d9HIhjd8hCPV0J6XOoWkS1kBd4pzf92nKgZbzsdfPDJaFFiv3KcNNoY+No/LENHBbT7ZzBpukqcE5GqW+7T74AbLutxKuXkrDUc6ORYnf4mOgPbHzi6nEiBIrCW5bprwAF63GWd0R5F82/9+cyNyj8wJms1xrr05rNcwJUkQPbALrv51tEQWMX4u+YlT/XrLytmV/czZobhLqN3OVKmG6AyXoQMZXFAhXcVco0f5WNg7DzA6aHZKiVH31ces1WiuDW+6rcm87Z/vFf4T3jJ8ZYXP6bi7IAMaIC3UTp4xg0WaWuVz2OYRMfQ4gnhkuXqr79OOewI5NYRmReHSalVmFV6IVGkMaYtfCROivwEB7uINTyjudBJGAf+CEapoAS+kNAt9TQNrY7ff9Vn637MYHZJrChRuKDQuJ5CIPA+VvqL1ESnFOqLMOHDrv1Buho9K+t+Cniay+twacZe+xSS8WcvVV7a8j7ghy+XMdmAG2YNoj4qDmUHycYUVwcKViirugkuTwmrCci8UxcAdJELAB4zrJOtXQoGojnw8P87sfpEGiVL0nPnlbuVCRk56rOVlvKHBzMYGhu569D1lk1EfGHFT5R0jzJXYpSZ1DfVoRoGdOenzHrbT3IK4ysWb2o8wSRjV++oYsc2K3NlVfDcSxrMg9ofIxJjoTFH3g5ioeveTTzskazabCTpiR12ZAliRDtofi4u9tS4ubqtyvtKEhx6+5obBayGN68L6A++U2DOaKragmA1cMsIokn8zSBUTWnH8VcxTE7HVFflibd+smI2LpWEInNw5Ec3zmQ2D6zgWHjnW+pw0XxsWrXuunbeaQ+a0eP51vVwiGUUJilzYtTMLKx9nK16J51UL7Rw0ETyzUv+mx6/zDscDod4k2Q3CcRbOGkkeqXIg3pszqV0sgB9liOzv49Tjj6BunT5WsmcKXqVPIXMZ6lN6eJKjLbCoPZHTNzHOK/pYdOoQQmROL4uW4wZbIFA+MV7DM8bLEsynoDVpRaUSCSzXUFDtPzpDgTIfiaJsCvIZZ24e139K8CfwYnxmayGP/qtYt6Njq6qs+9kkbziPvHcwGu/Z0DaPwL362IwlazFe80mDbuqk8zdsMW1YQG9tGJIbkdIQkLXZuJFCC0btl6BAInB+NMr5e3dVebIVDChk/PGXmfzouWyZvYCpxYBe7tiT5IaH4GvMx+D89/KahmIJZp3RBUin2VO76uZwXcOBgwIC/dhp+l3GkUT0S+R4mFQLjw0EGFYEHoijdFO3UdW/6vHhAhQV1LFwuHSaWZmQqKolBg7cVXJyYMoESVkQOG94cCVbR3Ompg/7K2c6h/JvWUJl4Lqkvnt6WFnh1xp71YWSxAjcAjhhLzqbVaiHuNcac3y/mYh4YMhHz209y/ORoPVDXtcQVXznBfnlnMuuhErrb4SsqEUeyVHjCSNhXlSHYiod+GkQouFXv+BmMdOH3zDQS3Kjhg+M72NLtkHuCA40DEi1SyhPaq7It/CWMuPL20m9ddYjh9XPm+w/qiOZ2XOBxRWCn3N008Rsh06pk/9Gunlu1yN8JMvEZB/SsId2YH1+Wkq0i0YfY8HPxbvcPg8INDU1Vgqz+wFD/KXO3meWsIb791PfD+4cSSk2kGky/eusO+gD/anyf//0JA9I7hZWaYHJgawDMY4ldRNaMoV9j5UN/eYKiDQ9T7DZRg+bazYTiZHtVrzL4cc07lNcJumA0LsD3JOCJILfGHbylGAnN96/PCc31bLmcBTSzMsJF0yAiHPg6lb/LrcWGojioM7CGUl8QgZ7qJ7xTJSlsKrQB7zzJE/y3yXvSs4+ARdZ8VTM9SQCLgokfd6S9L7OG/SsCn0Wjr6l0VJPDvIhTJ9NyXTyxBDIe3IEGpAj4qLAJyRqfSBTPDTSZCOb4O4q1W73jKOkL8bL1Aiei03PNyn+EV1AlwVqLsjMS2mMmIpolALymvz8EIYBphebhxKB683sSa6zLXV+bQ8OL4fAJ7P/Y3f5j36qspt4zNzRAmTY1Um89PyBWhL7HLCh29feWksIWn4sjwPXU4QeuRzYfqNFMJgJ5DsacvPSAWbFpZ2DL5nZI5b147NQZsnogeR/Ae0kWaGB8nkrab1TF/AgN6LQiFCRdvjM/CLiWOtSaigLdxksCJXO6+f303q2I65N6WDurkRB+yZO4aFdmk94qXQJxk7694FZ6jUV1RZh238IF8Q2OIHTgNUBNgsXUalrKOQKemfVyMs2f6acAclVgzklHAWIxSvVDsFqZxPlqf/MrZYnY346FJb11MPFmV8ZEKszhWoX5ZbD8dxSTke3+wQbyHyKVkbzxrt3Kvu1qf2tLM8bXHkbncLx3p1dHMPaud5u/Fa6AVR4thqmTwFg4nEXb9UcBk8oHFdgovajLUT3zjXvBQ32asl1J/Ms1b+wtcmvzLPdUc3pCHl3iYsx1S7dUdwlaRztOlWqJun4IF/1ezzUaTzUXnkRjWEKOMXEDF1x2ShMBd7yHEkzlnFmQ4E7xEPdu8eniQtHSwxBap10ziuNS6/Qor6J+axKxlnCfdddMm6js9ogtn2SFmz5qqsrBEVp2nCuE1W7NqshjiSn4CesnUpch81PIFHGB0TYH+iO1GTLhpXR29EAbYqtftZPbuar5jjuLkVOrM+FarHsfvPkYfaJ6GZuknWtbNZF6fh3s0sQuA8vlFfoW9Svjc522+8XQz2MOIe1Thyg80WcBTCYI2rPz1UO6geCL+KL5+Z6nE7+LlsIhtwUYhRH38useqbR0JQqL5xAqMn4JA179wli0STQItnT3TKYJeSG8tv5paOjkWnQIxDG8zBVzzRmTMZjbL5whUHtu8mtHIqjEn6PwDxvDNFW6p3gviDjRQkShDexuxinrYQzCrLWcNjmPhzbGa0sLKK1vAHrFOClsYhxTXonqeoEIcCmbup2/GVjp1BKWIASKSvnSWVgZpsU/tvf9AyMGtt4nj+FknnyVMVNw0PIJTEjQFh63yAdKr7u1Zxv8gJ4FFO1Vj+FLCfvX7PuBsK/G47cefQOwsurnvUW3mqERAVKc8B1Hxs7u1/F2KqPJpqKw5ETZpW3psIvfKKz2/Fy0pNHsQ3ZNa51DkoupCrapf5YvPB67YdFByIC9wniU2l2TY7Rs7mp/YCPXqHUJ+QNtvauFz5TPCNMBirZCE+SFoLk7yYtv+hF8NTb9K1xHHy4qVb3oZPD+rXVr3qT7LmEBpmhgL35zMM+dlGeexUNnobobZJZzJNtMgBmSb1N1KSg17MeNP/RXU8Cy4cYBmBX5YDwoDhKMgYSa4+BPYBuld9esFbZACB+VBhTzQvBwhvKUwkJz6ie7bhOrdTe1ufC2SBkdV5LDgTe21ACTKI0aODOfw1r/0FMMPMS9Zulj06b20Aiywjg1YF9bq9BYm7mVf75WsM0oHeNLNnaMXaadiiIG4GfHpwJsw4x1mayYD4ScX3nGv2VsTLJZjRknYTfTGLhHTn8fC8wSMxI2uj1b8we7EjchMrOnpBOVbJYwQ8sVi5zOe9EujEB6SMVY1FbzuNqy8soPFwIMdcfhu5gsvGcZSARyUPRKJH0eDfa5LdhSIS0pe7hOiL/Rysx2kcqJYXcFaHcUAWz4LQL2m+21OqVyzOWItbHUTBoI61eNWTkvHeufPxvq6mqXXY146xEKMODbAn4F8lzTHfLu2WmXs7ysFby53bIwRPKJceE4sxBEfiGpPindi5Tu3M+Eb9GtIl3CHRUPn3TYp0G2SRXxRjZ7hX3hPV+PTDWhLYWAwBwKMVOP8QAHdPV/9tmk9uInuXkY4WhL7WZ+grWNmiLbVmuEmTXjCkFVKzY3y+8nVwlTl0LZAErGtFQQnEgMKa2b7sXDbkF2VdD5V2QcZe91Vfj52RBVaAkWazn0YBw2MPEUg9NTuCV8AE6atQnx6nuBv1FpsH5l07+30iXsf16K+aWn3J+eqf2PmAdMzKD5ygRsSQYnptxvUml5w0Q28gxEI9atjgQLpqZszNbRDrQGV6XmpQrsORB9XLN18H1J4JCXcP/EyZ7O0cb89cAeu0mzQ0V2ZNhSgqfg43yD5RZ60770S5dkYAsYbY0ocfDqXa+Bsyj0RpfOPQ3TZ+4Ags8w0mFuLtR7Q60Nik6lwBaaeSWXw01Pkin9F7xLB98mc/hFNcWJMwZhK3iJjsH5ykua3ybHKvdEsGU0olfggcWr/uchRJJW7bW6G8M5QWj+LJU1LBv/7BfjZAvvNj0DGZW9Mu5zIyb+8NEH3u5Z4v3/hd6L70A15JqY/I1wg8+ylFhwHUf6A837EN/oPQYVuc9Z5Vf7D0oyWKWpqFOwzRpQAzHfm58NETuFiXMRnGDmtJa+QFMe6Tnh33Rx9Ju5Itm4mYc4bgeuhL7I3lQNqHLnpyRkjNR9mg+U7BNVfKvNyyhCQBWIwpeM2ZTKKXk2hQx2Ac3SoANjdHt4WSTBB3ZI8IDBDWqpCPPNZEIOO2ofilqrCqFF8qrx8SzHW4OF++aA2pQBlcxl85zQalwGkKRIFFi8Y1onEtsRz339cWpGo5aA8BDivjVxkka/jRAIGKJxIXmdS5m2bOtkN3FBnbcgfhNcf5P79w+nKsgeVKz8iQWdLyJ3o/9ou5H+4/Vm3o5JSrc8jN1KAzxpDdjvJKT3OZeQqe9ZBoD7shZr/JUFcAPbh61XoXKbENwIT7y91Z1kBw2nS+1LbwLPk9xrtUL9Y5oTFqpLYaXWFyuwjvbZplOgmB7EKD5YKmy4gSMDiC0SXzlzJ6UX5F8jG5Hjl6I4EpuxGcurTTgRiTo/fQ9q/cCU3klQ6ChwXMqMWL32TQ/cOmvNj6KebCDNdVchPqEninLzbt/gQ8vfQKSEPuHyw3zrdkPTN4YsyOakLKz0rTDB3fYsiVpsfqNZZWyb5tRmFkG/YXVriWPdd0XsW30ayAkS/LBkhKsN8JolQsMFlxmfM/NgrUHHhE+FCIoPVsKb7BqdO4FBfh1/ixrjamu6kvqvLUKkItfw7vQ1qru/7k6IggGLBi1DChQqejxEdTJguMBZtGp23OVDTOPm3iwNPbrKA8Xvy2c8+ghpW6tMRJ3oh8HAVCBhc/mN+Y7ARkYWAE6iTA0REH/vGXU2NUxgkkunFh1uvdXEzY2gtFpHUgLxvIDFEicXo1jEKHLFLXffG8YotbCXSwYlnM8AN3v+cuv4lkOIwQCmtl7u/ZHU/b/06E06D08BvRc9L1IAtv402rC5jG/rw5cd7uyrI/U95ZrUNXac3rUotEIuHtDaVtjz9W+ifBewHt7nNsgYzEayQF1IG9p6wRvOORMHeTN0mJ7pqdtJrU2h0mWFi38GwVAqFQ8EQZ6OLHc2L+M2ToNSJkqJdTLy0DKp73/Fcz7THx+eSgKbml+DbPkUI17mKTcC/xPUDb/COFBjUqNz8mitxW51X/jS+NfOKO3fxw4/MdsVaKS1plBbGQwLwjmR/Mt5I83aDweDcu+zuQDY0oXD0YPuSurCcqhZbknhV55eKNko7+hGNRJ6WgdYpxxL3LgAj6WLPbqFHREuAF1UKv1XqmwGxW8IJaXis80N4eZR7631vZBNsYKd3uirbW6+5/w5EJ9gj3Bll5mH5zDqzpRVH/nVG+ELBbqALGLOUUkfYbYs7IWqyF+B9rbfzsNb2huUkJnHv3m2BJseXBEjapqVjJA3ISFetvY9z5+dCn4X7TycFh4u5EvhiNUAZMBqBtcQwrkqs1erGtPHKn0fRDLmIZ7Z3F+54uViff9nRekCBzbPhhQrI69GvsnsYLE90bjF+mtw7YTh18lUJ/dzlWFPwrlbmykYiCh1qv8cSfXSb5UXSD7bTqn3E4tVm8I4XBWKzS7njqvsG0/V6aoI2zmwNmhezcuyIuKbu+3WHnPH4V+YuKmUdtM/SUtTtdZ5rQm/GUTh2pPIy+fysy9ij1Cka6kKnG25F8vIZuro2IrAfyXi3uBhW1TWcjMHwDxAItKihcPtf1v29xoaQpGIiY20iQPJDvykwtNLv9R4QhYRrgfiRr8m5lCKU3G+sQTd4IZWzUah5N8DnH8szFk2wiMvfXKcrmpv1Y5d8r9aaih9lNIOHMNYUQZe8qGBa5uzZfhmiFcYunNXN0gaTa+f7ZOQLVBaxUyRT8nJyNIJgXWwL/o180nCbOb86TYUwtScTelZpfUMMzsZ09vgbV8ukgNsgqZszrXFrtyJxv8vJdTKqurzjcaWO2+QgpYHo11aZ61j3yOwgpxJ2Tw1ftc/UvhYTwdgccBz/xJbDZxyFUyZio3Hur06zjHUCXsecgzNk/yWWhOqOYEd0w2w9hu+Gha8wEWVSar6AmJyBL5Le/NL0PLIKze8gzVoR9vAFfKzyo6vx7c7zgMT53sh0eyyePTMVTHj3aJSpvBEV/EVFuLjL4At9Wfuubez6urWLwLeO5cpag+QwFdOtjMDgjtIeaekNfy4zROjuK5UQuWo3wQrZ3p9vlTJ7SulF9usA9IolZk6DEnu+r8L6QnYlwySI3mRpoVXoDSKh5fvHLAPylW48FfOioUrDZDlaD4IgSsB9o8i5m8oOOuYk/xOntDLpaIZLW8OajDq+FTj33dSyoOhCluk2Iu0+HDiSVz3uZlzZbIDyB0/qWgu/OgAuc60d1NzZenUM/EVg+eXsie2QZAMNtw1jpnya5N1SJSWcNg0QCRU8xJ3Li/yziSgV9JjQoirbwCdaP3qg0x4BuXVDnBV8CRXB+rjsInTbVjdWlUg2clAJrZcn7fgXhI/gnqbeC8ZXy0K+6Cjd5hIM1RpELYi1crOJsSyEdqkonk4F8ScdCaVZDSthzMr3z6tFxvvG2ukTHRThIG2T2NXCgT1Hp9GIaAqqWx8q4OxOEbhRjyHv8aP2JB0awRXZpkxAqlHg5GydENV/LMu02q36A9jexNub+DnhLR7krajzNMUCEWSscNXngNiMLchSXQoteQCo+wZ2AVFg1uNFb1GxmcnlM0IhYKKixCJUeSQrkVK38Bk0WiXABbEDbiUu/84ZdIFWAi59dOusmwk65fiEqjWQ7b2FJZKYrWtlSH4u1ACrX6+D/eLtE7rS9jAQKi1PLQgnoRXk07eeHinQGg0rlVuoCuJ/iL+Mik4xvnmft7DBiWrzITe1hFbfPFT4425aMVqlzFJKb5ZZjZko+xC1nsEv8+Kx3sk42ShpLUNSjNtNYLYYbFGuYnd/Pl/nycn6oXL8C8OHBtiihIe5NcFYWuzRDS7A1SFDekOUquiFPC+XKrRxCqV5e90yRkh/Tr5ZoQSUeA5FfjmDFQBtN29zuSv2LoKbd2XbYLmqHECCCHKMK1JvvUUvll8fVkaUhc1eZYfr/9ngbfiDPBNoxEz2qXobAi2o/EoK2JeUSux841GbLEkbWCkymgKuVmoPd8ClWzc64eJt8Sl7z6wA97Xq7yB+R3OtIvN4wblLO39/WhSrRamUmMQs5DSX0yPMvqlQOM5vxGLPVpdIZHycCM9VV4LoLaXVWkZ1gqnE6oi+y+PFoHHfIunFRemLPMGZeEmngDSq5vt/eyEXyqN0XedwKUSjY+hfVPrgw3M2Pa0jYM4VcUG42nYhsVB88EgSix3SCoKc7yn+OOeRz6WvSz+U588C/e1Dzm+vm8E9UEaN5WjhFA6hvJD9vjE5z2wlS0O/+9U51B+g9FRuaPpUnDaHDs7opil+4ND7HHU//S07xydFDfXDK+GHCXw+kTPH8AUgBz58ksO9O46kDKTcahEmhhBTNIpDFqxikGhgnc9IErnJgUtc3JtttUPMjJoSFNQqWBi3j0nRukM8wfFCxmr8FRAelwseK0gWWz9f/Cevw9BdRZlmYb8sehs9/37BJgqpANcIo+AQ8auJpBWodtYYrgw65isxA2pa0xdYNgkduLeLJvnX6bN+/83eWkF2gvJpgEzBfiE83BRv0EcRg0ct5l9/KOBrdltbF3MjYYoPuedk10ZP65JoX6UPHuoo4Dyzt0DutEIthQIq2iGOo6BBQTJNYuCWHPTjqvB3OaNaLmaB5ggdP0uVhYilsyW9XhS/eDW1CYThzS04df5UMuEPRcdisDuiu0eUy2XB7LXjahmO2ss8qrs3a8UyPhN6CkTAnCdeG6DjpLdDuxMu3fdbTNBdfcc6hCvjbHmTS3MhczcvFMJZWhzDqLhvgWv7hem+6Zwo4Nb+y8TBnMPxQAwf8ayeXtc75MNl/RlcsDOFRH3SCXlkBqzA+a9uNiCPurfEMMReUBYhxvFLvsdK1KXaO9/nwwk3tlsV6+DmSV6JMUIsYfC5TnFlZhF7/u1O9BMXLKTIzJOZusWsLG3Grw8wiEnV+sml6qpNHXecFvk10T5RxQodBJS+3x+t3GiN/PGfTyNJkLp6NNA8h5vYyGDJY0hIIWqz9r5LwjSQvmJJo74DY3VYEJlyBRLAf1jydQr+2e5/OGRZsICilyFAJHqkvMiypvB4QBlE2bWDtFSrIO7/OZW1zKtOD4P/mU/iq8ZJTXRxbwcl64RoLjXmEVnuXeF9kp+Dc6msfOAR3WE2yNGT7bJ938K7DXuh0E1oZ1gLoCyJsQFBjoXFgvAyp4hSJZ8USyIZ8rutoiXvOEQX3JAcD8uTMJ31V59zSaahR/Ufc72RL4i6aVS5DzbGmL6qZE8k/S8vfPl4zbqvMN9vWmFES45W6hVBMGgMPIrjwL2s48sbK1k9QEaO8VlFpal5jrkf7YfzYA6Vc7C3cLVKgUdeylRnzifkiByNGNmwbNnPaK1T+NDtTtn/ButUlaK90FUMI1bCDqRPtpcM03WnT4Cufx49sGXADzQek4PQU1Wk1G4kLbZxpy/xLLZKwvNM1IqGCJxPB0mH76rikPuxaYUgF7TLo5odwsc/TKti0K0TnBIP0WAajcKWF0bFknLqyJiYnUWa6VjhBOsP/Xwn6GasW22y+rEE1QcdHKhPH3XcPoFv6B4DiDLSib8n8DHFqsNpXshxd8gGJ5F6oSU7YPWK/B1Sp87evY3MNmB9tm0pkAb49Prhn2OhmGf8XWZGm4OjS+cG5yKtzKc4IQqMK8eONuDGPphaNNWyVW7c4D4y+VRUvqDTizKrrltJd8frN51PaOd4u39yvP4AG7PWI179SX1p7FHZktjcO0nnIFe1Zlso+4ckEoztzKobpv7dJvSI5dhJuq6vh0srPNMJawIVYZmtvW+HAIoDZFTjdqIYY+i2ObXvqkwT3nCNJeRIWfxsVFS4atjrXRzjAOzW8+aG/RYRjmrehlxIl2JJIk9wzOGHI93hVS2dNg3cVLi4gDMZOQBAUHLoiaeeKOikMWYlZBx9jykkct5R0pA3v+R/Bbg43jRU3DC3rEJ7W/6qNPe94otKKRnXwJYIgKRk0RmO+JyLxpqEOl04NRBz+lExvQbn4RtKrcnvtVP3mynAnTn8/2uDY7fK6ghtXoIVBVsOO3Tj06AZMwBGKNqceBJmlYD8g5si9LE70W6N6+x6wvxtcNTGdNCfjDrIcz0AEbPdCs2HdcKDx4lWc3lZxWpK/LFOPLOQYBSF0DgPIaxzd4X7fCqstBY1tOnaVbmMBcdo4bC3gBtbNM5t2nirvtgaWISn/asJLXk73qpeAjGCB6JqMDk7o0WJvzzvUnl8S/zWHTg1cOcLVv3+EhrgIncCliWqDLNngY/bAOYd+adD0o7NmEruPX43PqYnW6h389davcldkoNgFhfS0O80it8wkHp07MYv1Vk9MmWD95RjZmc83MAWA7dd8t3gq0cInE920MP6yLhvf2fowuyGOQC+8BcuWCqik7A8lvUN1nhg6zj7uYGqsbJmX6UbRR2Wm8ZsqX2zl8mfKvvvDOn/0tmaA0p2FNRXd72dcI3+G4VxUJNmHiopCOy8Ef53wL/co4Mvtj49dSIdB6XBchF4Yg46t16q5TNiRd91oEFOx7AiTlCfY54tiLAVtjS7dkKxkkx2ZqAVhfiEpuU5GJRikDsLS7n4Rwl3cMh+cFnzalc8FAzwdY/8lo+SiFDwRzi/vju+tbghp8EPziV1CCmslJJ3pA+EaPhXFVvD+ZVRkyuS5+ot4YBobO6+t+dO6VwanACX1eChhQdKFhgNUylrEOBkxq4MsC9/osdftWXHmgC1uUTPi7JRvZXO4OGfB4LXAY7Wq4KUxNB4f2DsBfMHdKGfpWS4taSt0o/NcmY8CnzGckeYXRe0RoZlk8zbDbC9y5EGTJKkOEV5ntldHehN6bU8H7cad+9WRKOjmsMj/KA0I++Plzr05J0CHKwy4JbMlf75baKf+bAi82WuAKy2C0KNXbwn2NwhhD1MRutnZXDvdPdeGgursXHbfXAGV90xy5QPt5pK8LlzEpCYG1QYu7fmbRRuuwmDIB3BzE3lGRPPUnHe4XpanpiuWFJAXpB78HkmH/NS95BAx2pe+RIx9InBXzbl2mv05nO1kIHzCc9MG7rKxUCL3adMZvdBSeYtkGxTGFeEssMHQeo9oxHNgxEHHwS1VQkyzsKUAZWNp2x9zLhesbbN1nA0N6jBA4ZonT6wIiIufdN7h71XP3UT9wUEJLfBEHZjw23bNr2mQCuIZX/gSLtpJyfuAAIa79fKA2vpQXcBFXrBOIVtO5BOaXABmIZIIt6NbhVCpvGVMaoCPlU03plptoTq8hAzImuABDFHpNXaaskBMepB4VZ8LEFq6FJreT6Pjebb1c5PV/kPTn/Z+8YuiLOxyNQJJqSeXmnKP0WOuCNvotSbEr7BvrRAZhPHMECCTyZstRK1YD+hT3SMxHaKf3bE0S8WRmGk8+jc/AlR/Mel0su1bQI//edE5au0PzgndZ0/24+7LuZitE3i2eEZLfNZQ7yPJeGHQUBfkMi7j02JGZiPbwF3v128UBKG3KH+Rmeqj92+rG8VgY6+rzAXigBFM0geE+ByGmzvCxAEtxJf5YT6ZeTqznfanJpxq2RpvAmGPD9rSA+2TyIR/ofR2MYJ+vOWptEFOr6fvB+n/gfii4Q0MC5exz5wIvMPtlmIbI28d1V/5wj6aGOuzxpahv2QJr0AxDoDT/HL7MOzEA32EMrxiPqbtFB/EXss3cKM2iR/S3dUA9mDvoHtAR+LxUsDOSWbjpnHGKGWWqW3A3vTX7ZSrQOlIj5iHX4rKGeh+1bNJB2J5fUYY45dsXQ3S4j4P6ZMh5A7tYKE+S9VKLgM5Z0OzogK8wAzNB8AjZ9KSTHce5z/G0O6UydnYX06KGJd7+V3BddmaYVKW/b8gCLDAiPJcJO5jUmurKr1UoYmP6sgbwh2nLiCZIXP6Ud7CBetIYoinFAUw8EfM4KL/mgxcI5vkBsNz7A0Ct2FV/KIBgXlKVykg8wqkmqKOmW7Y5sXP/NvQ1/oIoeA1D982EWkNVWIZL9/p3s2nWJM10pcDIMTnvwfK3UBdEIU3RT8qVTkgLpWo+XuPqc4fvkeQrRZHfvExGkeNQ75jvETJKETUxnYJZ3KlQJFf4NnlsiI0ZdI39BONl7nr6QLodM9VREh3sZzhG7xbHaHGadFOOz1pWtCp7gDg4vtHRJFs5uTgHNnXt6EokzcEOTR5Ko0+5xtERmTGWyKze4+1dOIAcz4p0JHn4u0K6Xg/VPVnyA8HN+DB/riAVsPNCNOae/MrjImCo12obDbcSRC1cHDO/vJbT36cNiC6UoHV51U5t61IlZFM3CirIyqEdqcPVsQxvj3HvyVQFK/nZCxvfeWWz0CsBp9F6HhBv60tLbFsoFPBv4p3BNFqO4BcHEgP6V+oBn75ucZP6zLyEB2vrPFc8MyU+fkgruwt3benoUbIgKOBr2gOWv1h1K8m6xAz6fyszid76HIDiL1bvQK3OvJzNRoj+l58WZakbYK+eW11LGad/KCJ/N1cM75WmIoBNJ6j1WcdGSDFUWIbVFKwgdjEE2Kcs4Vg/4ymdJ07RdtDUTC/OLiprEy/1KCJ+losWgg8sgfuf5DYniuH63MmeJf4H/TTnHQlDOMXrF/S02wpSjUMD/zhOjjCJYlPI/40pcDnz2NNdPKXxKNt/0fd1pNQvAZOtRPH1N+isWyd9zjDNUBJPfo9srtQb9gHNewyrUp//J71/fc2sGtsGz/UbkUvI4hquCWcaLdzLpNB2bhq5NHA63UfdCoUL79+9wHspiTcvXOnCm5k/lEqase18k+xXBtQayCulhY2Ub5wRTfgN+Z7JM0Jg1VUxNaeUyzYXLeK9ZYtjH6arkEn+gcncs5hQ4U4ID/jHqY+XjytBA+dbrz4kI4DdA4yMR7phPe+zC23bEWGH08cb77H9KSEpubzD73tagMpdylig10JJU3rFx/1PZf0lUsZYShw/kB1UBgtoZvyO9EjgbtFYC3QtEb0DHKx6+46mOwZhs03Fiaa4S1fT9c8R8b3U0PeQe6IAaLN2RUBBbmpPT9t02vxKZB/MJzJ+sULV179lDKAhyUk4j3lrlqW1iapfrpZliDh4u629EHuSwN8bJRK63cWVEc1oeuV1PA4/zABjrSArjMPik7pjhOyloeBgN5SQLYOy/jFKqRMn8wM18HytRv88gi1a128WdcX+WuvlyklQkGF2TO0saQVzklJKC004OA3PFcjiofMq+Wl9zwtqAL5nrNTBVyE6iBe8rkQ8+0Icye9BjuBicPJEXmn+C4pErn3D9q9QxscZktGUEjtwW7tZFpv43CbRg9qqdwgUzIZMRrYif2N0bwFNvCfb1pE7HU3ge3HjqQ7tbGJZUbJZGOQC0onwC19od9m0kQU/5tHt3ccmBn6+wUDZu25xvQfwl+9iJ7QFyCid9zE5gliuhk+YFY3jJ00ygrKkx4MvHfayHdn8234EGPjdvvEDpGhdkyqhsUTW5Kt4HwstURO3jkFL5/sm79/IFRqKZTcg6lDKwoJFY33kTipUPb+OeL5/x+Uynz4dWcJBSrmJDaftn7+Ei3hdEgNDmQzNNEbqDL60WtRAfbntHrmFUOc6lQs9/uehaxPUlQl3+ACMTyi6658DZArER/0jw+KjuUE63dvvQzfzQjNJMgPrwtsABcoibOaLHEHBBHbok4vqtyIcugAwyl9EByAlBbIQPFHXKiXU+d1ct2JCwvBJ0+3k1j7HiorywJ3twEWBvuNnzpHiBYSBCqK+lczhYXAp0P/BDkxzqkEcqfiPZ+uAfjPldbv3noGoHkGZyJ/LkvjZ64FTjtNoMZE/jbYji+orzKaXkQJsLN8wo6n+3paw+sh7NbE/9G2qYPQwAPVf75YJ51oc9vNh9mS/1sEOOkpV6nH5Ykr0oof3p3QZJG4uO8YX8pLtBXAs7+PifF1JsHM1WUoS3ZKOlTlto82rd0gah0i3MtsREuHn9ENMMxbGvzmYjOtrVxUXASD8bIPCoZXV04dYek/bxC6Hv4ZZP+kPL4Ru26BKHzVRKJvDE5aBmbZDEb3EjOCkkYMcjYb20jjtqpYF56691kXCVc+5CbKUGCs35xsmjkExMi6iLu2Q40FEbxA2FAZSYchQI8TiFNEG3p3QfRqzPq2cq3rjRx6FIAG5Uc8fBkdsGBgnHktkGqtFfljgQCUBzx8cqUXZACP5HNCLlHxrvi1vmds00F/zUe3sn1AgA5an/nXkqxI5Crufg3MxOIDg/0IXIng8gq+jZHcFLm/JQEGzQ62MLj6DmIXk11O8YnLk7M8ojz3YZHcMk0N1cLgElEU/PsvGgWOLGm+6iOK1h9RTnAlDQroy9mr+wdoXS7zQvaMYIjBo7y9iINm2noR21osGFBCg4NcH9OFGdjFRyEBHH96OvN2uq3u3XzKgP6A4qd/fhukkAjuwyRgpabi073Xd6BSYGQTXoFcCgFdoRZqpk4862ZWFV3p643tzrJ0PoZGe4noaCePXkeuNF6UOFZF4+GEPQcEfy1rwkrmu6Ujiv/6IEFwzX0en/u830PvE4oCix1D6p2PJY3OB+JV+PbliEJDW5DgDDZnM7hgCsLCw3Zdpr+62PgDh4bLQoi0tqFw5IyqfIY26w5WRSmETkGE1vdWd+7pdBPlC3gsaTIg1e0Q6XCNMsrlpxJz0+J9beDLj6F4wUv6wAx0afJynYVETkxi322jFWM1RcZ6vMFar3L7BRgmn7AAx4G6qAtWWF3Ts7GSIpnd76EFDYzBGWgDZkP2NOQgHXY/KxQzEcgzMIb1X2tPVM5gi69m4XNGk2TzESHZPCT1gt6EF/lJop2yTAyIZYwlb68bRQeaw96zg32x5wBVne/0czZkSTICTeVKC6w78PGQiMeDyBAHfbRxdFAQZQz7moJR84B50oC7VOUIB2t6DLkaylICpSqefonooryroHphrfRtzWTuJ0fnpT9p5wQgXpvnwQng3UiCnqxCpx4RcxO9GLhvBtOVC3i5i6MT2RDW6XgO4gFqOEkb7eLjj4z+fYv2UXab1XQzmsr3GvnEX+rcQF4nStzUdOIWtfMyKPbDn8oW//P6zoYmuXWlHKj6UI6SXauflzqo4XqR1c50nByoPQ1Q4jgQ9NeVDYpFrl0YPLiPDkM57XwWCABvvJebOg9FcG+srR/94IcPYJUNSw9s7/nDzy8tXXOeRRd+bV/lUKTHol55F4/mbYkCsVpiDZqFh/v8jOCxCGaAGBfRQXGceUh03dPD7BQ14q0Uay/VyauDoMe8Y/e1HTtBj2sL8G4MYV1D5DUcL556ZEK4PN5rlLTVBHWJcnxZRwKekHgJ74QNU8/P/SpgvYd+aoeQ5OslJmbLedkIWo9E8nVM4S092QG0s8qiIgOB8sS17xUXF0L0IS818BJAy+/AMzPi5SW/obqt1c5HEp6P5zG/PQNuqXJtMN56/d2msS/lhwt/Js1WjVGJFXOVZWDLWp6Ilv3Tk38VAWvQW84fzsjxdgm57gtR1MHRMa7qP8VjGXVcfuoETM14SMM6zEUGOip+dlkPoCJdM60iNHktkqqv2yCQklf8ZYuICwq2ELrMKUjVA10Cg2D/+hQRfW8XZTzJ5pVvzfvpM80blGAv3RvVzUXlKiOUbQIVIAkhIKNqtifI6xAHue3wq43Ej0FbFB2Oo5ApYDDJbCCQqWE5h09E4Wk8ANcb4URp0gBS8v2XE8e6kIQo59dtuvg3sstmtDWihmxuZJuOXRs89l/HVddFp7AuuZWN9OWFFNLcWHleaNkT7SFuw4F+dxHEjSlr/VhS3AYTSCxdSoSj+gpjZF95Qvt6cmoZ5pB6DzYVc6uW9HvCZEAvFFsnL8aV+pJtggRzBCybN11ibD+Gy69mPGMtd9QqCnWXhOQmWS+veiLMziY0EuBrTe7A+6PzmN/BoB4ESxt+i2LBzEUCd65X3V/ZJzyrsJtHojWdcnGhwQkod6t0qs59pC/uT6JaaDUL8IwTwA1MvkJE6hh7sSoY58zmXWILn71DnZp+SvIuhbwla4/S6BYP8D8CN8MuJ7fLNH7uZ4IMkHGgUMLAoebhoqwvVznBvOyTOPKsAqNSZL4FMZpyDeDWAI8KANnrPTj4dJC/2CnhT9uAE7M03yTYWwvFlZrTl1f2AR9Ei9urCjz4U7DTg5OkhLWjyBDi3FZmvVRLLEbkVOhDHuEIVQGTtwxG99xH6WvAGeoVwDUh46QhTtkYOUrd1wIR/vpPHbvub+eB0kTk6FJadK8e9gLQeFR0Fh7OpKKcnif6UEBjQKaaSYxMU324giM1zk61314Xr6WpbstgoU8vz2mOLJzcRyqN5YEKhMqbug0RX9xqXlk7uhWB7K5CWUiNyG4kmlUletXfh044Tl375XNaxbSe05gdNl6LTfgjkw3rwTT4TJ+P6ON5tCK1yD4bDPJZXo6DNJ5rgg3ULxbsCuKkwsAq0houEkdQBtcD0zrjLtaITJavr+usMobiIe+3+ZPdIQx/WRSw89tURiPXgH38IShn80O/OIo5KxwxdeAMg1KP+7KAzhFAHlTFZC0+fBzNE6ttKc6LLPmLQpQAACC7uhD7ghWpdj/GBXrScuRn11NNFYW+wN07PEnJZqNe/XszVnRewVOGQFuRtFT5c1TrnpEP9YUZRkvZBxNk43tTHAUJQW+R41XlJVmk0+87sfgoSF7xikLDxCYXY6dYK9E4OqSjEiwJ1o0QIY/w9E5xJT8t+k6kyJZuuX+wnILQOKWQj9CCfRKLaZmSESaAq76V/tnGuahmCuiMBe/aEQhYGMu1i6bfOMv+GSls1YUOTx+tzQlNUgUrpwv50PLtzrvDGr17n4A8Sk3mmLFHp6MZHS1AupJo19h6bALT29Zr5UuEmabHm+9xlMhX45BXRFzZpwUOePt2n9OOmOVvPDTBbkse8A/6C4guBwXva8Wy21/33z/UCFNg/AdRXzHU8DK3eGKsvrwBLNDLIbuJJKyE8m7TRavoID61ei5ZStNVORl/DvAYt06wSr7AdC+1WxAbl3Qdi0YAxVLDQpaRfGTakzRp0VZZ1eB6gBj6ucQDf/qcXvxKmOWu46wPgN4Rxq3qyG7T7krH2yv14KocUDNkgHUBb4ZK4lOMN6+tlRlY/8S4FT3AwC4CctjViztYP3donQLugXUVTLiO4kFkrTd8plFHKQWf2X0aci5WptE/1fgtfa7wbU7rshZpeSXotLvmnLfCxfbnJG8PTa3p0iWG0ABsWqgNxPZdz+wIDZO+dZkQZbFRnmOk7/xRZAbrAWC4M4mCZvycWXBfrrEldvzUs8RGe+qyS3BPsiSVUzldW9hCy/pok1PasV9naasp7thxQaiCDU0fkZhUSVrsNBq6Y4Pg2HnqM4GTvQE8K+S009e3nyrI7uQ/+AxmKCDRnjKibbjgM6xw4x273zyY8ClChPAG+/p5jBVtZuDaXwWADo51zOBvHdZAIqkQzF5Pc/sMWaPlYjttkxIjvo4uxi1n5x/ly4ZEMZPF0g20gB26ilaebjU6SBvy5a5CZ1YUbkpy3lkC5skqGNQrYRt9lrxXdhZ/52Un0MDzbteHLnGgadxpAyB9u1AB5EGKa/pCLVXtGjvB0wwBMBvXdyE0+J13QnVoA6OccPeCgIpaotyq7TN7eoz75FA6GWZqfZdOTeg2x/741l+aiIBhnYPmfZqaQYDGiAt1IxzSmN7OnPqxiTuU/GoEjetJnHN02dbmroqmRLhSxyaWK/rcIBxQKa+1VCLBJ8JBUnxSHuVVJOHceAPYQBQTy+GttxnwnMFl+eKn/HujKHR0JnzIdk5I4LWqERO3Sa0kgZzXvAe8t7l5BOeYMNSF9SHefcu3x3X75+Pp0hbeohyDHvJMcFzZI6f75L0QlnjtlC89uY8HtyY7XYoD+53q/DOiBoFN5+OZAHy17jUilsRvoSSo3p7VCyAgnCr/MT/nD0j4o5FkdmKKu948bhlDSSBhdDM2zHK6b06jGyoY51oNUK0x3JAUYrVEWOvQ/Oh7t5WYNgT6knL09xVwboir9JpsfiFRTxWcscLJUE+9zuSEr3/eoHZ60zshVBReqyvZIrFZ/P6wEsNtMnbrZNbbSutKSVcsSyCRshaHawIf/mXNoDncc4HBYG5A+6XTWNMKykelq9VscK/uq11z+UqByoQPNB2E63feea7G2FQDP7HU4oGixl1PqXgkycss7vNfX/FHH1bXciF76h8HN3C0eCrFC6S/VwL/uz6Mo7znqH8UnUGz5Gh1m8npqAuLZnyk5gIql7hewtwkM3qr5nMKSiQynDrCTjVeYoUsO+QFOPNtAbpWMXZkUwAYxhi+u8xW5WDk97UI6ZgNKVuz6/NwXLm5UagJS71bjALXDYTJtS2jy/Uu8tTAb54X4uhM2dnesJB+tCJpvyIopZvhe/NqB6HmeCXjc39k6p6InFXkjqvg6zzs1mDY015q2ZQ5Ai6pDUOFaRHBcMo5ZyR5T4UFyVXA4MwRkkjd2cKbukzn1TlCfWuy67lpFuByqcn9onf7bwsuwYgSsuad3Pqd35ulhRD+UhWLD0YzlGF9PDOA8/DZKtgWXbYlY1d6+uAN35bEpNqb+u1pDqOn1WzPSAZ9YXdcX6W//UW9pOqWFfMiBd2cznNwaQh/LNoBOUTXaHVKjECIdRyZI4ofYTB5YMRUyf6PQWHbMxVIeP9xMxBshjWMPwmjtVyzL2dnaHT3uIhafUM/BAfHTw6xwzuICqoLABvafXJHf/uRO5Fhk/gxQyvTtVAokhiXwIjgI7oSsiZw/zrUDVGK/10yAD5yglQptXurDKoR3LOT/D0TPtc8oQMDVzU/RYd3gzzyou3W5Ddq9MvT0Cvlv4GmW/L0o0nuuSRU+BuQT3HzLZKKK1N5n0HTWQZQzUZ+zs5K8OgTvYFqyx9qfNTe55MHaGzFEtviIyU1muEqvMXK6iCZh2FUos34muW/c+dN1zHFenKkLgH6/tTItypFYOV/XZVX0VXmPfhcfj6GIWYjzoanFglj9rX2kqwM3Q4EOceTPBj7JwIIsgrE662GwDdBeaLhIsHYbPhaEwdxI6ekeI5MqYSafq+WgkAMHCODaoIV6m8DWX6UXdVtrElgnacMEw6RifN2PuAsD6koxt8bmJ7TdSImQ0TcWCehMAQnKVhqGMAkKDssbgjqWbE41I+tu7T91i/nOr4gsOV7OegAP1TOAW5INnPNjI2oU1x/wZ7OFg3kuxQBDlH/1FXAUJbbIZJFsagBAOy1tPU6L0MQAVVvAo7Fqm9l0YVRsEFpKNLtmmI4vQ4KPniEyhOSZZZ6l7VrjJ6WSuNViDAHR1X2zTVsxP9NuHn0YdB0vK26VqHCDaJpr2Gh4Y0y9lqxmiRP4MRDZdYawacfJqS1Ik7wvYhcsGeFGByYkv6mkRaNk6VY4F+UBzDsH33X70QsHgDuXAf5G7nkVEWXBJAg2GwHQhiC/BqlU39X9X61DX+yckubv4TuUWdJQd6A/NvAYATlzpCov6ulSoDeDq8DideL8ZpP3NJvv05C73SwcBQnCSmIvcjj3Dnt6J870LcbIGtVG6qoxfbsFjVG90yRc8o26+4La3hmjKbbLP2uCHgajqYdXTFgVSPwMlhN9ozw8VLYcgXs2/yh4rx8GYUC0fDldG51K2T0qiMpDBjWRy1auqfs5+GIEJpu+3DBRZzflsRoWUa4mXMcpnWqcThXrbwNC07F42XlQN6k6iDJJmYqYw1lDXNwOhuT2LMxXBeGwaFWAZOKvy0IrmfubL0JqHWy9Wo3mS/BgMb0+1s9XFgYIGsi+DV22Tp3qcmZY6uXvFwkVTyi0qxq144r/gnpHDsPApFp/MXpXjgAIYDIxBj2i/Vd0UJ2cFS+LTVMk3U1JP0ZDUU9yBsL6JITnLfOephqjLGeB7CeKthLfwCCHWW3PUj3tsuxl8EbiSWP/np9Jfq8oISH1jPXThKeIiGU5uCcgrC9AoDJRDVjOei/Rb2fVcC9ebf7WEilRVJuSNtTuH9O3DyLLPixkNGfupvZGlImFLk6qpuPI5Cbq4UzhmLflfu9sO1HyCHQVhhCv21Zh9qAZ+vcxHYVyYkYYkIoM8iAskRoCNVpWO7b7V60/Xotuy6pxAA46brphZt5A8qOaEKYWhR1xyBUYr6lWB/UUslk72ymWhi19HR9S5juzUlH29dnQ2X+xn7mTzDilQZD9auS/9Dn2Lb2IEiRWAkcFkisEZyOAgmbdaFIGUsj20JPAfg0Dtr/TjP2dXDBhEr9s/urn7R12NvK0c8kDxStmzL7mgUpscKmzBkC1VLtstEplrGBvznAWYjzfUSgrnuiWx6RS0gVaw5iWtZ/5i+gFo+8qeTO6SU/unFMLM/Ph7qhgcKkkl2et08xkuS5oROSEUKSpM2QagnZ5NW9DvbsxYrVvtx8h29LLdJjsF0bEWB0aKUsejJqMf5tzoj8dXqmjnXjNaJk7qEMDfiF67EGZ1KohETfnNaG0Sz8yesEstIV5yRCrkO50houNsunVWdFaIY356OIdmzewnJ3EchQuhUa48okxuhqj6QQE+ZysBXaLH31E23EqwRZ2D7/dRfU6ys6xrdsEL4P0NmFyjrnW2T5r0IAP7WgMKMWBO1G2cZ9xCcG5ibdHNnQOb7TiRfHxtt12frDk1bcbu9bEEi43jPXnpRPKzBGRFpyLiX6QHOtludT+CrIcmNDJgvJHhHy5NWRk5wd0JBhwbgMeQEo9jPEBZWdJsR56g/Y749+SPahytRilfmkCXn0AbHh7qNXSfVtxDsY8rQuc/tKt3K/JpiFRdz886ClEkdRROwtWVg2GktAQxQevYt2FLqAoXnNZZGsqtUj50ZWxP87IqZ7FTRefwUDNTv0CgYDo8xoeAb7EFY/U8I2jgAhOU3VX8UkLXzRZ/yQGCH4NrAMg9Q2tqWBDSbL9F9uonlGTjyT2nIMvgcoLQREPeAPZWA4OzrJqmH1yqwwLITXOeUa/wwSk9lZzvm1j5Nwh07pQt5zxzU7QTA4uC0nyV8VkBKOddm4C0kHUQdTD7ea0WOD+ZARJIiefKlYyywG0c/a7ImL6vCMUENQLszGzVykKzujFN0mo8vhz4hrnyAQHYrb7Zzxp8JwN1FGQHc9eZByHD/oVoeDoasOHjO7N66nz53tUmRNgA9OczYcd1zuKraD47fi0jjZ0dt8KxqfLXJVjfXOHofCA9e5+jr8ASh2f8kUArF6AP1J0Zfov1ZAbAPbiSif+n8a8c90Wxk9Eypa9oQ00AefITsVLbMFYLt/4UzO6lHl2djVMYuCOpsbJ+nuG42/+6kSEFD+8QKphvYbEFtL3PRxBEdi42UF9osS2BxWl6aoG0vhiRr8P7CMGK2pdi8euaky5wNjtW2RhZmSAExYrL7EVZRKT9SRA4XzI4fGWi8vOiNQMnnQwOBa2+Vk8rauwwlAnBF+bDFrv0z1xlmg/grvTQEK7Qt4/6PaWvmRCeiYanogFhRZmrmTwNZI7ufXHdy21rlGXlWadbVqkEg4LyOG0aZx8Ub8oO784tp7t5RoGg9cWiP5VTiZN7gMOdmKU9VihRbCYBnFsshqIQs255Hmrn88xd36kGzYn1mnRI4D/lC4syBe/zDrbcTBnCCphZDBBkzlV113O5LB8xCoJ7go1S6KVTf4f7vkrcvGmeo4Tu8eGWe9eTBcpYQunvAAwkotHf4KDLm3F/ZRlMdhdBRiKJ+FmlIxiDrM1AsiTH3gAirSg1X4pgDJ8+VAYo0eg4ySrsgjegZq+V2Oa9dzxDJVseqAmGONO/xJNU2RbIeZK1VbgSWc48oar0gBXzbyZfg3hTG8GFe6aysc8j2PAXelvkkDkcLn7LONL6BGrl469E1WWjK2RZb5M1ayqZW51vtwRUKeeRABZhODBwS7AYAf5YwWKbdxcF7bcLOi1STKe0aQ1PgxVn10UfU+XTLlMgcRlyXGWK7os19dp78OQW8bOc2UJzi385eIeAMGtHz/wdxPrI41k/Q/KKi6YA0+hdD1ZEHJQ29ZoFc163x7bf/H33jJYESQpFooZnMq4eG8OXbh5+t3F7Ypg5SGlMETFUEWKtQ9MjlfW3B6JTdX2XoaywprQG+WXp/mqVXEDJt9+aV5EsFD0ik/C2yUr0WtF6Ehb6UAUfakdOvBitoBEFxV4wTF5WFAoFdfanCFs2LmicGfcfg7EgFEBuVVwpgRLuZnQ8SsIn1qONns8shHD4tYKG1qasFKcL00l9y3at3kHtA2PMklp7WB5sVBMls2/ZcTfALF/Dap2p5lSCRkJE7YWUy65Pk/zIZzm1hu6AvZXX6Bt+mar/PYbr6z5KJUjrQbgNua0GLePK2X9piqJLrlEdb/iz2WI6aMWJW5qcOaMPeefYkx++DN0MJZBQ7XmIqyaWZLka34qNwa6oHPrQsnr7xezDIPd8ni2i88cUm27gRu89oc6st7rJbED6KNOZNuo+4GZrndleXa8+0568058RooaGsIibwMSPg051s54PfKK99BNnxlrEAYppCnoiqUhsLU6IMMeCojzpJ1GwPICzJN5ZdTnxIlVq0pSOe2g9uEbVLlaPo8YrXQ+/5NJsWkH4BF/L6RFjvjnBLP8xI7UxBx58tD48BjJoY+FlHC9LCbjQlAcRAZvFYTQZEqShETfzjAD7yQOS61unaFSVdL0kUiC0xK8J4acG2igJeSSd2srM3ObMB+XpkPzqyesP20tjbF9HQSyWuKhIM+IG7Pnvj814OD7Be1RuAU3gk+MZ4X4MjpPrnRxEm7rOf1vraop90K60NrsgqFagfmpmQJ4jR/FiXcKBpA+GWJ0c/rhx7+ZhUYiLYs3kAihH6Unv7CnQjyHB/kObNSqN63A5oTX4BfGJVpKgs7bfLor5lg4KQjPvomrNcZIFh3q7yPeI/nqKtoN8ddhTEkIGF5k8IcQa/pTkiWmafLnD8Bc5LYepIEAJ76J3jxmN1vx3aABoiMg+WZpj6KoFx1W2ByBdpTm3eSyqNjVPzC1H1zCGGC/ClMIaud+SkQoF3iz/W0Vr/AFZ1p57kf+JUsuRPkXXY+Rd6596odoeKXMVoFbGOo4NTpcEWdqI4rzvgDeOx1yo8YY9ZW+SN7SlcRJwAHG4EPh1c9CEqciz5mGR/M3242zt7Jl4UDBTRDZXsWzg0lYe1m3k9iilrRmMJWTS9S/rjuOLE+Q58QV31b7dVbNCQILl4fgspB+aglfdHDpnQ+bWG2P3sEqze6FQBoeelLuMjTeLAKFQZ2bmw2oOvc9u//x29xotKT92Nx3WWI3G9+VZsJwlphM0xk67Z6OXZeloSyRbd4hz/AYYxHS7lH5VDpfd/Ct3H470H1k1vawxp1mg3/jhqKeq+/2ng47DcjlKGGWx88xISuLUagpvTZmTW8m7JV8JugvNTuMNOShrJjJKSW2ZmEcDA077tNvyfbqIKgCsJpDKB9e0MX4DiaMLnIHvHssZfW27QDtFZKCFdQle5oSWfKDUUxHj4R58Dkrm8j9DCoYVklXShm2Iir7tibWXM9AHuYxGCTLCxp6DAlMhQ5xTF3CkikG5hPaV4rRX0N5Bkhznm7PYXZAtkfFHQki8b5Sk4Q1NK0XMBzKX/4uJzweqLH6YY9KNcSoh0jG0MQFHNYQh4gDWxvGrRGTvIsOASY7zdJg4i7vXeyqv0kJpjizGRTKhc4o05xq0SD5VSmoR3iNQRmEqBZN0ARx7ZnjfOv913vhX0xmAbfEjnrds3p+aIdLX4n8Cx9llqr06SUqoTFtxQkP4FF0NOOk57a6I/Jamj9R6GfVwadaVnqrhEd1x5qfzVQfhbFppAOlm1cH0Fk6MhdooWd4Lm9fnee2nTJqMXBdLO358/LmzKDg+l/bHq6MN7ac89zorniqUiihI2ldG2zeUZpIdHm0Ks1Ee86g+1ZmBMLZqd/RUwyEfxUwR9hIo8WBeaeK7ETgwk1LW7LVSaE7TINUAB77IlOqjikcuAFf44cNEDTvjmeOKA1ScVbwE8cooMyk0U9qC/spM6cRuDuhx0YSvqxQYeMLwwg3ov3+oUkCIceoVpgZMrS331z++7ePKA42I3xx4rKdtGYskhH5pv0xtMAEuJEDQ32yqR3uRSxq17m92RgXPtsgZpgmVfSDcd5oc6M7s+nvqr3VTGbU/9sWSl4dSbhgdxc1CLFW2OXmKNmN24LF3OHz0qagUmBTyz2HwNrt8zhyyqQJvLxZbaAT52+DGKjwPThhPmtdtYXbA9VszDoLtNnG1XSY+XwKYlHmS/G1Uj2y89+k0+XQnwPWQY+nKzBJa1jh1Vw+tg4EO31mQSMCzM+9VRan3q0u1H1gqOs3Jg7UkfAR65KscSdQW+zwMbtgxBWAA3lVFasVOfYCTxAA419+3AD9CAr+yvrqApT29RzOvDZnNhhCTKWolxy0GdGtJez0VIB7rcZY2shPz3Ih8IndQ+sBV04VAPBTR5NxcFKExCkust8w53QLszdE6ZdH2CpU0+Q/1VuO/CptlsSdOVu0/bRixFtDHS8q4L+JcasW4MnQSj7dsU+k+4TgJK8io6qxWoCjqA/UhrH+EFkEZC9ViyeuJt3iPj1HSwXolXyJ+zqLAzh55IO53mRbSZwc/4SzwO2f0J6BYuiT7zFcIWR+R+HSlPpoagIpK75eV6ZmspSh0zhcHkJ0kokcqQDrBFJ47RXzlVbKyZ/Aojqa1s534BOmqPHQbD8YFv6syi3Zoozcx31x9mNGdOItQSSr5m5K2Mt/6DmZZ/CCUCjk/PBJvBYKrCeb9nnncwgbQMX/+s8Dq6pv0MxgYDAR/aM4wWaBCwSGawAowbdelX8fUC//L2na1CukLiTaT7TnPASryPc0mLOy3+DmQI+6EMKXwoSxIqMqiCWFOA/M54kW5r2WbnTdh36h7tf1utWvYOYlW1v6VU++G6PwgAYZ4M9MMzHTX97/s0YAO2ZDQUjkHwp8YMOfNkOa2oCLiELFrWLCOCT+qxZ73Z+o1JIVS35L/W/lbJ3cEmTBtNatrqz9Zb1qnHu1SnmYDZzR4K3HN7/HldNOeZu5OpgsZXENclC/1SMZ6grhqlu67Q4tmOqcqDDZ3GgFU5VwOD8AQCFEVWFJArBJz1+rkiLTWrofxZoyBkFw5GGjKwH3khP4wfMYU8zgl1MmaA6zYuskMQrDW511PDqawrLCBf4CMVLBCgu/zN0PG5TmUGO8FRtb0aCXnRIa1pJqUfrI+Q6KMquxl5g80LcwFYh6FcVIIlUYHl17v2WB2/ogofD938Et+DMfntVvo1R9PxhmbBUhVnjrpYGWlYEc+9G4NqPO1mRaN4nT3aB5x8iZxJnkxTCNPuwM62+2w810/Rq0/X94xeOo7ANJ2RmhTYsC+G1q2UPOpbrGBuMBEeUkbnFZm3txQoT7DjnNQN1/Wcaz27IOYo1SC0EE3VXN1spa0fSpa+bd7hRlc3fj3YWwNArfEm6x2zishoIPyokAOlUrLn4QTRoycOF8cosJ0oONWRgNyCyJVoBvBOkjm7ndA04HySkA6gLwoSp7PgjO7Mb0WipEhFm8M/TGoYRoUN4pbiarf3LUVE87zIV7nUmYPyE+aiMg8GUQQ3hAkz6YsisW1MXLh5sdPklokvl6ezwd2ZqUMpHmLZlp9v3ceGTKugNAWMSERRTvJHDC85+2Hlazb3JsCbxzGc5MVNzt2EluURUAnaerLjrGLoNWdrwP/lC8HS1zvyeAraajP+86A09vvJUNtJpx44H36wnNNkdSpCVYX+daz54bGqDiiGZClpj7qmVeFG7nx8a9qtkT7HzlUTL7rVtJ7+R7rB1fJx+J5uRjybqZt3irFIwstTkMl/okoGI2DvEPXH4bpOxs49At4Lke5KxJ0KJS9fHTGYhw1jMdbtaaAX0TfiUEviKPW/yO69gpKexR2lkUJbGkQU5KcWLBQcCjTD37naURp8uonZQbae9VYCz2COMXTQOxX4croR4lTrfjbLCLyVR0XuMlGWfrk6I9uDFbBXYtTd4ZpGIveAn7O8ToZceucqOgZ67NC1oILCo/l+WAZyFtSNYLr4XQ4c2wLzbfahNn9zIh5m8biYb0t/WawoCaOyVkmTcpn94kTHdrD2cI6RbV1jDVsf+R3rPitx7kFWLK4ZVXuJYjRSpBOu6YOhst67TOLrpBF89fcMn9gL3E8NT5H8UMtqJPG1+4Pa2x30b8dz6V4Kvg1Hu+FieAyWz5NjCXUrQ4hRit0eRP1z4veRufJVyRIcLB0TdUsDemWrkE2/hS4kiSNNWtWC0lw236lWidc3iZQyWI82tU1frWA1mjJVJcu4lhl2rXCiRGIOu+sgi4jMZjDgjDMAONgSFcxB8lfQ8upZJICadPNBIfod5R7eyy+f83vXNr2nTuHna4EyiCozrLT+iyT3Qxkr2GmDgcpzXE6K372YyEXpB9rcMgcIdcWrzX8b1nwjMXeH5JQqMjjIIo63KTkmHwFIy3DHttoKRV19f0Gdc3J7wHPbX1ozjCOraCe+c6TfZLcaAdoSMx3Qg5Zp/Sh/D9JHIxyDju5nw3kTLsKZXD5uQ+1EiXXomBXpB9Obfb6mJ/N2UAt8QWXXxQbhQP7Ga5PY3pNZpb3Csd6E8mjvSy4KRwakWvzfGOT6KqSzA4XLV+nJS+Gg//mWDe7yzm4FvCLcsEbxRg/pIXLlYro/YGqNRzYaDT/AIRReMkGTmGoWzAI5tq+qH4wITgbhrV5WEXi6O7vEZUUxHzCJkjaqEeHsMBAJ816coK7ceOEM+5a8UO6o46jlRinhcAQMffl6ZPi0Fyy4D/lBS4LMJ0zzf/E0MB/FQ0e5JqFnWmzX/+f2RQ+PTY316UyDX/QLHwsKu7NzeaddQbao96pHF/h3hTktOTkfUWiz34QeFfg1+W2QnkIEcsyrPK0q1T6N3xUosG6qs3laImfpDT9R8JL3qlFeJwi9JHrng8AhXGd0XAPAnZODGkLj6uEspI/s7YXPyEnyAT83Y8CyLip0lAAppPye41Lo4XWYeF7CbikgFExbm7821x9H8L6rOEf6xHYEWFliWKy1qoJPWFNv5EH2ceKY17STvzcSuecEdMQoya4fPdqBI5iGFD9mNIi69AY9uowna3DR0lStaEo32Z9P96gDJpatxONEFbj6cuPuSHTdeEDRBLZwuUDAG6QDcfi3zqmmeoTkd1T6203AM23SNw2NHUYBfzhahJCbTtxZaOsIQkiHZyK0ebFfnjqkia6KS+8vgSCRQwIK0RA/PjyJumty2SnZczPZxlSrpHKA2JXAd1+XawYJ4EzwgY6kk2/w1fcBmCZoZ158MK+J9bXmof3dM4IHC6rInWVNTREztDWVz3FR0pRvmQnBbsXbBX3wACwsgbqae4HkAmY35KGNdH8Hv70ToJ9DbP/FOOEj/EnvTRJH0Z6NcKbFxdpYJf0Owqk/pFCpO0R6b70xhTn7MtSmJnD8+MtWVcMgh/43nN5DhUJdm2GV2vd67Wnz9Bpvp+Cj2Xj6ekZgrZETBL3JehV+v62DxAzQZhDnqUjTWh/j6Y+5AmpwxVrrmisjxabCsH0KLsjC+rygeICnjPWBpcEPQah6BMuXSL8I4H2pxIq2+SPPLEcmvSf+VLoC1p9sedywVQiLY7042SVmwyMIyQqYTccROZFxPjjGY6d8nhUdr7RdL6aPJJYEYjTBcfbnS4X52B/9eZRi6bUvTPby0GbMZlgmoaFUq+QJvmMVquM26HOsWv5WqG8wN63yyIs4tMLteaRsFXYnSVNxAcjfoSw7Y+FoLhSjbPV03ocgxPiFCav0d+EwlWy3KtPrxmT5uPMCqDXO/H/KFANW7ey3VOCDLnYqI4BBlMbSfvCftHHFUjE6pSIfrtTbZYpPWhTgwEA+851WgSaYrwaC3zZSSPMPLjj9d/LG1gzKD9Tb3lZVOHZONaHURqvOUkgKLJp0erJZ6Ly4LeX3sBVs8qnrhXYdNjzMZmQRz5n8WZ8rROwA/TR8iSTfh2QxlxOy+LUhSl6fx4qR4tE4eSPpF0ujqgJKdoydUYjUGRJHdWMpKjAtlZy/koJcWN6exOVz8wHeM4lrZEN2G+JMBzH9YTgHsvFDlNHd0Pai2WHT189luF9GYf0rWaO+tJdW4WdulK0O6/JSovCuY1qIbcnUjVmfBqMsmMiDqzRsVdsRSee1mm+FaU3owsaeraQN6CHr7h/qMC6MbCL8WHX8K1ubxyFqMiaBjGXb4Vpp2iZc3/UYwzA1DTnt6cVhYDSjH1VFVP4KYnMsNhYhXob8oCD2ATq3XC/49YKne1dF9nUpqNh5bo2xbk5X/a2tjJJuFwMg2c9sPZdU4Zm0ocQG7TlHBLrdfPPzenbWgyQXwVO53oi3XFoJoISNbIc2jksKxp/zBkNYOn5QbcF67DeJwHr+x8FUg/DL1CioXPf/0T2vGpc0pyL3/31fC5rTfkHaz/awGsznK2h4Z+0GUx9x02uezexlKKvsUs7bMQGM5/wjzoc3IGESzwNWO+Rg/mOR9JhEziKO6TYq526t8L271ZLJoaocEe5H9s2B6cHZKR5WPnkd/QPDp0h56H0pmF3zJ1Upx3Yw954VAx+w1bwvxAuQjvh4baSRqRLktwfslJqTNM9A3CTr5A+71/LHfpAIQ32DOBuu9ApLhinBcRiMlMXQaadfP4lrcK8DWhbLeTBBEsxTQOWXTY3quyKhQYHY4/62GO2Nukjru69JncTx4d+SCEwcwYOs4b2sffS2LPzCAGSp4PElnqNkrQW9gI+Ro+BRYiktQNhxOxewv210CHLtJa2LvDZRAHIvGamOk+jPhoeZlgnMUxUM/Pl2kTLDtbMP8KQd0G9QzmJpL4PLK81yqlqreaxWUNLedGg4677awYV+vSHaIH2aS2yuAIzSXfqnd5CeZiOl0JoRKwem5TdPR7pnwO030xLg2CQrrO2yfURSWv/MQgOrvWqCeDhiTDyNZVIwg8kjYjNQeyeevQ2Yq8xd0xc93M1aLHxIap5eXiAIBAs3EDbcll7bghbM3ePJvwiAg8+1G6btAcYUN8Ung4Suec3sgxRBtCFhBiFVV2vTj8Fu097xiMzstin8JqrD2MW1nIwGT6dp1bW0u4V34dE7RMKVf02LgvrWb5KKNKFMWPHfWza9Dl+9I6rZiwuTKbIGeDhIcnpEYcv+/LY1A4b/wpF3l+apNkRXbTd7LZaXRzGykcI6Fl0nZGbtIq1HHM81b0DpD7VhM3dvxmBkSw4rhwCgXhK3SDBYa5ED8AipTYt7HDHMNjhlvmq2WpGhdmt0gA19Kp1YlLdWLtCm+iG/5VjtBjqvy6JGjKCEMToq2/DbWxPigmuv1ECs7vl0lN41ZWLriYHCBRvb2Tu2cZjzQFNR54YUThSVeZstozkocAX4gsbdScrf3UqGJbyBSz6xEqViNYDufU4240nPvJ28hyXygk5AirvD5Rgyc5oUrAOZrREWAPTj/4D0sIG0H/WNPB0mmxyNZDyeK4ef7KSiaSqDItl44CU05ARL94Vri8cPgOHMFfIJajNdEfVAaGwLOkrAuo24GtXXJk4ZvUdzLc+FCcR3e8T9UonW4Vr1xqxoeiBK6Vhd1NosrWfAsYwDs+kqYolpgPDqJodcdI0+euoJsXjz6N50Dz62BR8XDyOnNbFAx/flUI1COA1AJ6C34ijUjJMfJtL35gzLV19cOvkKQoyCq5XQ6jqyUAtqTLY/hbF+VKTq+ZNqei/3v794hNA8jYFfFPKlPtwluwHqD7Bqhty5BtcsKk/F89PUXA/iZdQv307VrTt8bTcyAlFmO7mw4ax6PdOxoORAQxi5dYyv6NpdprWIbeClh5TlvO0QTZyno512h7zvILQ74yQDS/3evHwfAhiHDcPJokylDHyB6hWP2dUcWKA91GJk7QWxFlROOVy3y7j2r4Jlqa9uvRGskvj/fq77R9l3r+odA4TJJfX7TX7/HpQrdkEw59qWvP3PMaRCtU369Om0y19HBK4KrxW1rn1UjurXA0+LOdQg+2Ka/KsahUlUVqS+ohYDKjYaspnfEg+UhigRbAvVMefYHhpDV64ufRxRpVdxrUNWKQ1lWB3OxeozzEpVnC7SRAikiLgYZbXdWUNT5iP9O2wJhuQSVf0ZaBFbUa2Ec4JvTjja9GgBiO61PnmdVvMGs8wbxluShUSNXo2AMo+HwSmtdYd88fNaQT9B3kSPuntSOemR+dJ88b/oGKB6s9jHrJGWn64E90gGgcKJAzjvCYHDuaOzpvLCoaAqic+qN2NGNqVEEsdaw9J81WE9efafV37otmh+hFX9kKPShzfYxapJbciLElOEtC9OGlN8LH7sQYT5x7PEJxwFb41oTMfb/fBOY8BBSr+dZRP3DASTu53hxm/2yFtKtHM6JlQut2iz2U5ArnrttOAmhDf+yYxRRTzTFfiWOavAXea0AFjVAqL/UMvdLIgEAYZtEAfjr0dItz9TNlbK2Vr7+5vc9Sv4NuWcSSdFOBL0Cyc/XsuGqLl8pHOLFAE5sKfVMNUHC7y/3cingcXJhy2lF8ORsw4hf2d7ImOHg590KWV1j9JZD2wb4QHgadgpz+fjvQad+IYdjIOW0grUoLQJH4qTjr9Tz44xYFRUGuFZ4Qhx8IzNGCISxiLWU8uU0NwH26J4U5YSgkD0fCIL5XunpN3ElkC95nLyCye8+PgzCHM5KNO5nMP1TFxB5t9QEDtJatG+p5XFP1Xffnrr0lPBRpl1Q+iE0uIlPTz1qzspLbVEPbxD8BAP2Pp9DQ+dI5lghTAJ2LWN6B3vKfYS5sAcc2uAV1bjsz2CcaeUb/m/M5WY+FZo2o3OlM0nnA83SiNDHw6K8qnrMI2Yq+SiYMyKJK7+xpRtUkyeb///Zh+4KO/N0v/0vTIyIBXnvsAZQ7Hj2EL+C04CAMVTM4Vrm3CIkze7QWmes91AYylx1grWX2MHZ1jvxTaxOcCsrouxIedOhkYtPhd8USphCXzm2CY1hf3oK9SCkwwE2Hpbm1I0stKtR8x1JO98ZJSArE1ChZIleap+ZRGhNb3XmasU9FZWbd7zOENZdLBGtn0NLH4qIH8cMZe8cgQWu/jsGAKNFPlcHqXpPMhCfXlai4LnsB8PqpdhooOTr9T5hR7f5AKmOhip/1NrRYSYAXU6yvyxtd5hzpDjgmXj7oRTpn7duZ+5FbDO423SchVIfv/7HGNOQaJk9dXl2cJ3Py9zZia6kWhViAjpJ+L7AIm+VHFXP/ve03O8pqrw8LjK1VMrEZIUmF5Ix/gQhR4euKlTlDKtQmBcWKcRhT2y2GIzJHLK5YBI1Uatg2u5p3RH43/MpClLaQGkKraWj6mHCf3CBVw4+LBhM3biySUGrPtgU3Cd9T4I9dFHygnPV9LbOD45SqzPpWPTLH0wjOwr/g9ogcF2WWc1x/7r3HhLf9V/ofvHAgb1wRew2YhOxqpjav0rbAxaRW5KE73E69ZTxFj9a0IU5m/xR7IfPFrNN1yEhRZD/yqYXhCs4Ojpyioi+seqWZpyl4d2D4dwSzT6Tyu00JsySL3krn+F/Fott8mkClP5JjYo/1mrMP3v1r2gbYKzsOLNoIJP9rThSAOgLIEm9KEO5664NDniVh5FuajF8nI8hGRYsKVHKHLvonOcFNMgMZFsiCNFk2KnQKZtsbJHNw+P46oiOuRp/3D944yxccMujrFUi8ky5jV+RCe4iASrviXcqfojEs3DWFjpizeddJ+8f0iTLMF98FkdA6vMNP4Gtp/8JuSQhDaJZJkOMamil+LVnYAEpGriTeb/H5JpSseF857go98ZWuOtyDk7sTstWns7F6P9dCLY50nTA5MIv7Ud+wKJ82Yqv0usAewIGz8ih7sOfs5qv1LbtpHII6HhEutG1NpKIEdgwghM7FWOtQjzDJDMpGikLHeeEOEfUK7OVuc0wBi7qXA+RoXFHvarItloRkUyOyQ139V85ml9z7saqruye4yqmxkWAD1HQZDgeKhCnSqOQrXep3+DA/0nv5crZMS21KYrXp9eMCx5JKwPxy1yg1lmsIvOFW0I7tAws1UctsQfX+p4kzVZbsfzSF2QpO3ocfcK+CLf+HrQyTTyJZ0gQfboJGTvbobs6FQiYq+LqHN9ALxho7gvHx2tPdO6pUjDHCUtB/jdimlj2zyXPDcYQoWRPIpgg9FoTnxbzI+M1Xz2PgNei22id+0Y8BgLDvD6c2u+fjGvgDOxrGF+ResUG5rvvzrSwR4ifpzRuocKJe9WClgzA8B3T5ljpzw7IYpHN3V9tl9mLvtlDOrEZGpIN62bvRksdZXGowuw2Si0CCuwvzE1dv1XZXPqZVdhPmzDwVLtL7W9VsRGBdimVRvKt47usEAYQLK7SWWqfJS2Yp9p17AX2Irwfn3iFTnvUZ41dfRgahUnx2HViZw9MD5fUptbhcjoCLDoDwNtDgg9KAJabvRLSYgPPPVsZ36wLvjRLSUa2fyN+WSQZSVjdomqgMN8pJKRotTQRozWAgRGZtI+/80Yb+AYaeKnAwXx20Y592r7zJMl+ljt6snatguCD7Q8mm5lO93d8LWIUksPvTUAY6xg+B8UfguhLIn8sGo47UFyDl7C7IIxBsEFnU3YI5w/b3jrXmeuV+Eecq4NFLRyAew8ZFmWbwkPKJZJnAioBYSq7hO8WZKmml/QW0VuV/N0X18Z9j+n10ZzkALUxKLxZrGQx0x07tkl4HM2/Kr1NZki7mIDCVv7lU37zY0Qp5kOzxpBhZQyELkWR27lo7U67hkndXT6ozPxhLEOXfmxUXN70eJG1qh8wA2PqMJLKujl/nGueYYkhvKKENFYlfciI/nZXC09seD5hGHDTwIhe1NrnpUJahdEMuhRzmfeY6pc80sT+rb82dxlfOmNJh1YVey7yFs9tkF2quUh1uwmXH6mdpv48npu6YrW/KIy1W+kQ0+9k5gHUC0e+IskoCG3ySXiq2LfdhZAYZiNuPzzSx9UJrAsFbMNx79ZpAj22k29M69oBJqQxn4jKvzVSds2nv21wkwNmwt4zu24gZTdTx/7YaxJr/btoXA+GbHzfPnJzDaWtRxU67+Pk9HvGiAmVcaRow+g1KwXEeAikB5Jl6TMG+GjNA6HkrUtEDEHgT9/PSgtgchNeZn1ETLA8S2NAQijdOZyliBzVFRX1SDdufc6r8QbhWRgvzy2XehCGZ+kAmXyBijrrFF3MxPdb0e1XOb/rGvhGsdlZfFtSAQ2f1OXIKMn2O4HEOwaP8oqhIvCngoMa6YqfjuClT3vs3Yf0wBpPtyhfIUTMaf7p0p9JvpkJ21PyI27B84cGaAVNTJ3uZeb2j1UOGTbZEI5gvOLNOqnvFT+Myzz/JKkZB8tbWzKRiA9KjHCf5VLtQyqRUnuS4cpV4gGRrgAn/rg7C1xutttw9Oia3yGAT2H1uTfBaMjw5YkaVxbK7H6ngLzymgNp5n2D+RMDCGDI87W7amOi2CnyicyjSiGI4RkjS/09UKj3b0nSTPWz97wgocjHo7HMeRoABhYQslQxIwvEJ7IHGl5Dp5XXktc9jfjcT61gYVdJIAPNV2wTpR0MiRgixYxtHXlVRH+qAzAdq6LbgBCGFQsZXcXMs83te1q7MkYVDEjEUXvgzdS4pHBI8mUyW0ZELFt3ccHN1ISGUj4an45FVV1fmQtO0jDQi/gC9f+GvJcSBCgORRZnvQzdY/h5Xq5pCbd3Kv48xr2uozjLx66LpiRhgwnL/HcFxuAKIh8XbIFWa5/8x1KcQdQFt4jPDZUuRCfHuDfiRMOYEEdiERT0kJlMZIpvc1cASGFrekA+0Ic3fl9mwVIQ2rbECb6IbDfpO9mKl4Fuk3DNyq9rCQDuUg1jntC1/Z7Ffe11PIaT1vgieiKFSH5144DeLhE/BG7Z465UeL5153y2uMIl8MKU6iIwcmNroY9YENpeLmuaXhRco7JreZUNlRfbXvRh38eBp7ZRy9Vyhho58O9n3JYcs3KY2os1CKozFtpCit7VtGtJDdng3D8J8VfJeN4FRHVS2qmsUeZD+QwzF56lZeJIe63z3TKjOH+7RhJdyHBILc/948ar9ByIMgBq9/KdnsvO8DSN6pgMF9dVfu5jIj2ExPYWQIqJmmTaBIp+yGNntkwvtnfNfxNNsJwvOhzJMgwWhtlQrSXe1DhBzYFB4lUQCW6nDYkK9f3ftXqEG620JJvpWDCtm7bK/muh36e+APkTWAkWtC5UozuiT9S1JNuej07158BjtCvWu+wv1rqpUo/8WrUmwJegVXiyELMW4MkEzI4InK2jyccE0P9VlXnZgfiDiepWtPjD2Z69op2wgLEPLELjtkNkjnjtxLJa2BjI/+TqClRO9VBIq5DJbDbK4qnvI0Rn7ixTWHtJmR0hBk/sFwZpCW3BKuSysbp1HEIxfU/Teuz006dWxSH8pXUP4XaVIlh9xGMmrXLj0hbNHkU6TU2JPIW0HJlCYt9+WzOuMLr/PSHxvh2V62rHikpLPCaFUHMVQxl25AHf1ypcYUCyOVvYJU+HAsn3QE0/ilJDIpOXTfETQJUhXf9eEv3MGxM+vXPgHeti/5cwqVP5z5JeciVTezHQ/njd1D86kztXvljdRqw3sgrAT7JcmLkLJFJiBJ/jKznGjk4U+pxsqGbkR9uJQaWuuDsecA8HWhvGU6fVuk39oBMNg2lZWRk24p8uEzudBVI2/qS/mU4+GlZRY3LiE2bjBbRo82KkF3w9E/8AfhvBRvzIPWNkW4paYhLy7kJEGqMenGDmGyd+KNOZBO1zv67Fee2JFP2AwWfZiUnh+Hqv9ck0o9LmcfqfD8vyTZu75EorKtB4BS8Q4xLAyvPHyHdEwgS/EZjr3ZsbV37q6BcA4x3qmfhOmk2HzhMFPjo5hQF+cvhd1WsqX3hT/yChR6q3pgYQoCal/7Zkq0/JkFEGjT7XmrYVw6GYUPRGQLcGzm5F3okpCdRV/6B7xn3r0Eni546C6T0IPMUGnnG0h5uFyHltXKcPH1pNUVrWFxcWYb93r+I3wiT5Tf91FDCwKjmEQpY2SUdmfHTYq9dEKu265cHN3SSgeTiG9aX/QaVne36dtcn0p+8W/Itf5g+PIMgl89RumCFym9q58K947kexuJRtYK4eSe/RBAh8xjl77VjgCo4Lm8Iq6l1AzCor7rctYqRm7etPh4EOb9gbXpSdxpaAGR9KWZAnAiotK85A6Q/JBtYAJQk1ETPh3lrCPdo0pX+w4RNyY8ueXsKyp+MWiGHC/pZ5RPjIu+mYPka0i7paBvURl5FCiqjDOGoEeIQWaVZgQCTqe3SnP+Yn3h1L0aB2PTFg3Aw2yfe8A913oDb8oVm/aEi8IQTm8j2bWEx0ttqpQ7vyWSq3Erk657nNUgfQNR8GQCeyI5Q8cEAyfzaQNSAjnC1eXvfbSjNwDE2yq8GnTwBtyVTg/PyY46ML9bsG7HYGjwTkJKaWg8Qzp3JV84IoC4YTX5B4ZX4uTXspWb7BjvrtYSWwX8swrNGjPagKTdKfdBb6HxWsg6TI7HFcQjiW8wptgXJ8N2ku3ZDHEXvqZYB4D/FXqJieSC9UDEO6g8JAP8+tX1WarGy4hfhgXWkBzBDKQu3i5KtYlnnzfzipef6IzTV/8uer+e+WZ/8C6EqZqv+IrkfksWFC8nXO/3aAhkOyLzf/eaiw4NCZ4sxB5+K1ydxtjOJff8qtjsCip+uMbUGPzq7KOUKog9Gc90REAsuPHX/0wOg3fGmTa31Vhryqby4vtrWqtPXEzEgkuiBGs30qbA13mJ0ay2nqjwjkU0TIAjjz9l1eUHr+dAeEVKdgiHy9JVnjOWTgtQor5MJApO7E/9L30ZdhqjEGeqk1Qn5kDDZdV4gWScRoQHRq0ycSoiQRJBLPMpQLbGrQaYw+O2MGWdxZx07neKe1Elva9s9aQfBibTo3fLLK2NVg4IXLYh01C1v2x7/9HmyBUGzF/tj78z45BOBLunaI6y2+IkrPpzW0JxXD41vcCfhrHBqDMAQ7hq5QqGobvkr7QlEws1hfQWzxxFza+KPEI1EF/2fhgzmy8vCMtc+91eq1bghHjymTbf3lmGUuSeLAWYNJSbZlyE+3Pi5qx7ht5m0vLL6o8I8fycVLHwrEmQpPnI6KvI0D92WDo1xmFp+CJFz5+XoLRyYyYAtSsNGuTleSjgVyYYd6g2emrFdXvAn2Q026NaKSyUeT71qGWV57+cuvMABmM7a2VJXbFFQ39bQO2t9IDmSRVFH3DXHxKawGHXUrwjb8Sl9ukk8GDC1XJrGmKVE6v+mszLHuEHzV1brlUydWE/wIQ35zH6oA8934mGHTfM93/Z+u4ctEAWX8bDDaw0r6I/u5tZ6/2yQPqiEEHJY8ggFSgCIbqbhKHt+gxzacMLPSS8maNFYWGEGZlrzdE9L+DofmzWDwv1bPp/47jllu0JiIwtQiJL30hyO+7gvMbrKJZtSUAihe9ycYY6dYkoobBbqTbuony/1zeHN+79Tum75WkK1jI9UN8vyK/NEcFjZ5DJfhAJIUa9vwhRmx11Ytmk0Qd4I6ahPO7hSZCxp3yf6Jnw0IqoDWxb3r9R1oJT0Q927Fxe1GU6bPhQoDSi0mEjsVmPI2ndIxIOB6gEOQlipZ+alyfsyGVnco2X2tGATn+ABTEWxT2Sk/rCLY0KLoTA5+sPEGC1RufFo3X2JjaJGov/4r33yi1NXzQT8zI3wTr2mC2uc8qHeynpR6MKYGQVgNLSA1LSubY0KjPYOtW/RtcItEXCj8GKRhwX29v2fRND5DIwbmTHYx5ZMUpxfUYzUoCuPkq/+Vorxrk8njzEu5vt+j2NuXmr8ozg9vcqKTzSugFipomrw3qFXvXJ0nTSEJt2lPelw3oYUZFr38Gb+zvHJdOvn/FsC9oEEd+xgz80Y5JU5fPqoUdl7eCum4mIMGvlXiP0EK3SBejNfH5lJdIOEo6NTn+tkJuG9IK54M7fLXfJK2lOrgeHtervS/dQyUI0eowVYKT6UPGfceqdo92brp713fEay7ZzCZ8Lm3gN5gG7ZvPoUP3rRN+MkMidZeN8wpZRKFDryBL7yGjFZbDRmA4GQhY1b2qKwo9U5fdV+FyhumsT9Fy36uONV6VDoVEM+hfjiBFWOoaSRSnAHaAkg3NafbE2dujYtKdAZC536/h8Bk9nA73PrrDuLTXr4bpj3f2WocEGZt8UdGcTgYU1nzHXigukfzkRzIhNgacVFP+20ja82YA4NoX6NQxOO2Jat2BcCeBfCabV1smV/eo/5hnvXZfTDbtGsp7kh+eV14HKBg/A9Rl2WoT5Y9W7/G1/5b2AeJ/IORN50qmOVWFCIfiFH9W3wgzEj73p+qDJBmRRO73aKOE5lYup12DXTMazePpKxhNVCYwXQOSmyooSoNf6w6xnuWSc365lkCZyPsL8OvDfeHTiq1Od15ctpL72RBelXaAxFWuPghpvaLh1u2q7jin7wZ6fUS8afOhlA5Lyr+dFy1C5V3V/3XX7qihya1RPz4kdiYaMLbwmeeGEyQZ8rnYw1aZ79dp9sKdff3phJ/WLAyqyh7K3018SJi6IdRpCt+VqgKm5D1r6CwZqFSUvdc8ncuGYoZUspiP1MCjbuCGerbo3xKhw36hePTElR4oLjLwl0XTWt4AKKQeNFA1za5jw+GtcdviX+NDLh7ZiVNchIm0ub9TM+XkQHnh2xS6bxlpq9qA/JG2hofqu/9M2pwZ+iyvUX10Gg78Yjzs10cRfNvj7aQwUehwtwU9sI1sPVeFieOtRVTQISG+VcZdjDcuRulWMSZTP5nyTkb+LxFAZh7X0bUV6RsB1AJ1vu3hVUT/Qti7HzeoeRmfFja5VAyZackJd7D0EI5p85lqsx0J+5DKrn6+lUngI2wNhwrp/w3rLegViXPt2eVy9E8h/eQxTBiAb7WO+kenAaOYSF7cUZnX7Wr97XbdowcU3M03nO9VQ84zuyUeRtE2ZIhJ4KQTgGn6+12CadXgFFx81RVJ9tGfvmTA1jLuFptAKl5Vq9ZQrPji89raakjSuTmJoZWI4CfNEH9zHyjgeZ8+5a8M2wguaGrC6me8LzRxpcln6KRvOyz8L1iZkLBRbMlHt9p6mcvRWbehB3tDH3WtWRvpZLgiq5pBnj2Y0qiMQUx9UzzuTglTVYgwrS2PzebOuyde/78hx9rbAZic/Y8S91FzVTebCf/1meOeiBXf87dFnCwUz1OryStHQo/V3PpyCLAwVpYWtfdGdCRWvqn/DwinXuWtDaP0u8OK9ZLcwmZrONWoF835vlvL5AmL01ZpiVfOuTGuklZmfs568eQe4+MRnQxwWmWMWYeLQV09knmhZ8HnLsHfEUHmWnopEsODPZpEKfoAyjbC8Wpo8EVGabQIBQl+0yFiEhfTavQAVJdrS3tre1gfYAN022Jeup7/iBkMm9+TGArpveF84qRhvjc8mND13W594bDVik1BPTv4Lgo7BZT0UBfpRjamlgddxDTkDI2GbrDDkhDTCVzWNMD5mQXsmFA/RqFWNNTIA3uIBHdGemv2CXGhE43/TlpBRwkoAAM7VSHDRrqoh/fXkvCWEc9E0blzaMFm4fXHjHux7VrYIy8nvRkRbM9YUf6LjxJ6Ge5WaXtPpYl7hw/J4/hYiXJ8IB5IM58z8xJt7JjmEcmmGBiV1yi5xEpdeGgBfK4l+EffF3kTEOabxbxWdq2IxrBLe5XpH7djJjWrtTFCE6dnzj9ODR2x2P5aRyBZdT5WFUYYRzdJGhDXHSObUkkveXVeNLfR5Mlxa63HZ77kxAUpPBaSvqGmUv53n3EDfQMkcydEuDagN5e2NSAJegG8WL1dgGSgIoo7LI+1McJlvy/Kc4kzhCBLktFHnflDBP3+5dOlOcQNmSulWZK7DWTEUWRXhpsRaZBCefFZBrzKOMFUZdjIdnGHzI8y1BKeXA1DxEiPxlxdpt3GoGZH2cEpkRdrifxKQEXhsWAQmUf7bAf+A4tSTmTyZjftv2F4hSQ+dAG3Gvn2C6kOQ/hIAKW0MwXLLsShodzQr5/jjp1kEj225BGuMD1Q/OnobYz8Ist1Vm+5H/uqECHYCNKe1YbVNu80v/HW0KhtzeB2FS+NZt4GnCOv5yDxqSei8fwt9kMU26WUIPxhnpPSmLOOtGfJXMlVwPpUQszdYOqAuXSEc0ADpxeFK3zN2WrqOwo6Phom8lMemWDhLma6MYv5gCxrzjIs+te6jMbo9tI+Q6r9x3KQV1NH7htENUBDr5FiGaiKTaJ3qhgAZf++bEU2ONoQIup/ESzfZwWE4M7s2bv/YPbWbHdUd/ixDVAlnyHcs0paf1X1MZbrjVEgQ6/4VVQ6EY8lPkDLHpmGqk3y8Q+MPaZcX8/5noJ7OOWOzLfncICfge4dRbH/T8yFlDJMZyXC/WG5HN2YKGZ+58FsSA9uJ77eBm8aW1plV8nRFpRwKm7kZMtoERjyxRqvC4pqhcAkkZhcamQkkNKtWnb4+2+yJWxHedWHsLbZO2aejMHCQcGR4yKa4/DkuRRL3HXoJacT5ogrI4PLdOXLdBche0NMqr2IThMiZlGugFRWuqO7zTRSNrZ+8BAb8QVisHKr1Ga/43lMOfu8psUwFNfI+E38bw2xHPOirzDAw583Z3i2/G4UG1b/6hbQr3v7f2QCfk549JyZE6t+1AHbE/uHkDAirN3/ajvZxSDnnmtRMTM4I6GmqMta1DqgHXZspinwKfe96BGwqeUOLX82CMqde8ahQmUu9KxHMRuUBWqHeE1Lcn7pwStRKfQguOisP66FN4XzcHX+kTZL6I3Be1zPpKFkvkCVY/bi+hYm2ohnvAULbS/SZi4xxE9ceBu1EYnWIRLapHjaU7xQebzMNIWjB6mRR5524xe5eU5092oURiooMDN1Ff3ZSSqviDDh6oKXB9PhMyb0REMYpzRxsJQsG6Rz+jXj8Tgo0Ct/QwV3p0ms+wEiWtDVj8K69B5l1GVX8dp8ki7yxy+8DnHeCIdOGW8nVFjCuabLyNmEUiX9dY0l09zJt1ToXO+KNhH1AEopGtul005LIMA0Jqwb8lHkwN9LbZuQ3GRkfzdTaUb/BfvIX69B+8juH6a7yIcUMHxRBa0kfLxQziLtCudhwqEkNuNE0nLQEadhs2uwf8wNb5Et9OEiQ6oudlflDq5wRylSDsofUAalMzOSV9WX98hwwfh0HyCUL4dLnNGLCBnY7E9JDoHSVmFwsmHgih7rOWwFEd26oPv2Q0q9DynsWnemJJaP1fjMhqUXG0dJaIQAddbvhm7nbd33iXSDr/M/PtaGRWjgW5I0VCLRz8ZQOv5pSyuVOEhAiG1yr5OHOm4LQn/KlHDlyHcfG3nTAnc6Y6Pyiw1SkeiGzCRvUX33r2V2w4B1DTBicN7ARD4HDUoKoQKVeaVzHId+yz5ZWdmEsEQ7jQUT8L04lu8Idy6I3IvkOGOg2sbZG5wcu7j12NFwlEKrZ7P9dQf6sJSIP9XaxBgbddeAMiFM+2TOraxMR2Hxm3Ggg0vQzzeCvMtujBtW7yQwxbHSsVCU7O174y66bOgkEr0dsyKIHS8k5tmg/Gb37oDNxr4MrAqwxbkcWmcKhgSKXe3P4b5myfF86YOiXcn60npKYfWyJtBp9ZrQ/qMwvLtbu6cwMBSbS81wthmHvsy5PhCkCzSCCqysM/rU/mHvSV/+vKcs7fRPYOw0naKYHMc59FFXF1gyvQS1voTXfcjGKwVlLsv3ugr+00fd6WzC98RxJsbRpMMnJ0wdHX8rUKow/fTHY4YAQGmFR0pagEGAUkUmQD3bMiQQT2h4XUm2Nt7Ivl8xpJGMpyVRR8rJdQJffP4ZkghM0QFgbkuOq4Wq61Ld/Pxm64mkDISkZ67VA2Zs+q9Jgz1AhdUovOzb6wiJ9f4rSoIqn2YRK3fK5+PsfzmQqzUYsy6DNAjpV/uf5gAvHmvLTGx6x6aeRsZloaZ+4S+X97Ij79JnzNQjAS/r9DrvVgf7QrH419qqbsSEyyJtr93KoZHu7hq6+D0XI2xqFKn6nZux1gV6ZCsN3psAvdewYiQml7RhOXn6sBoSkF8JuYyT1PtPB22K2MB3UsjB2xuC5jhfcoPCmXei9XlpBBa1dCBhJhI6burAAE+C+8bOuvTzYo4zbQtZXhYHN+dcpk3uBOk3bTd2voTIAjc+HBAhkG0b4IuZ7BebHizNDl2A9cqaSPf06ZeTtnYjJlnkx5GJ2ePZfZbtBONOp78MMiJSZiceAL9Xpl/5oINVIlvCNjpTHdlTNzFvPxRNCRQqduafNAawZqV91p0+/cBIipNcV2uFCXQjJstWJvMkmnPr8WfkgDZBN5uzOHpxq8rCte5llJ2na5Aqfmh63JBH8t4MdrscSOCsES3MMf+fx4C0+S9LzGMDJF61tGSdol0G2bEmk4Wyoigb5DJewt1L+Smhfqpyz3F/cwojIk8ONl35O/8rdY8Q3Q34JIsvhINZWLf6z4t63TYtCzEkLHzsoGVkBxOvMixmViI3i9MZ5I5TPwlvbbZcMRqBnp2tLX1qT060TtKSAsbT4HvC45+raUa7Yj2EnVCfHevAToRC0bOcJ78fu2QiNXmYfIQrBvtV3D4sQIgw+iv+ufq9GHR0rhG40TPdhgM9DjSTA8Dr3cXltyVkbv0Cg3OxKSzps7pKN4wNC/mwlgUIsEhKA/DiX356DwXcskpGLJkIZOenMJSs2M27tJuwRO+4pbR6+n+Rk/8j4pH7CGyofB1ZyErL4cJgk6JvCMrrFVRoxoYl+QgXQE61kFdS0lqBGxFp2bUsi+4kaOUC3i5D87A3m7kmT7qdb/jrQiTwXEkGKqdmJgln45nNzuBXgD1Gd/ZpgHwN2Pe2Q9ePPmGl4peSol8oxUf4dI2nnm2gY88rVXKWILMh+J84YW2gy7fpZzoqb49H1HAVIvDuurUhcZMDcnaAj4IAOqQpiyOm6UIdCTiA3mKy/JgWDSMzij/0QW0aGem4EQTJb9nBNCvzqnXcu34buGTTkRPJ4w4DYOlRm47IDS6PsUFcpVIE5IJ503trVllpsUjH6O+3sYvJetlNr+Lly+oADEuWVmnM9VD0lXdW5m8AXQDWHeROnoMQfG37UqtR3BnMY/wNekTO6iNtMOPW9ibpZ8vKkkjkkXFPgAEAqOXdsZL+YUYBOf4ECH17DPU3lr3qo8Ck+qMtsSAiYDz3dsofE1WM4tmQdwQDZ6nRf6hezxBBMBrYanbrloQ7XZMGiFs0rV/FtOcTN6fWKHvIb38W0f+feABSE+TwaTJNBjBLH/ElvuQGV6gs5NlsE5vGqz6Q6NZe5+Wazvxu6e5Y2GyJZXwhE+BzxNg67TmdzfX7H+hLilgLfH4RA1d3DqY3XfGIgg85rOra+H5xHmOKHgz0Rz7S35AqEkhW/noW6Vj8FLxl+MJW6WKAesGhGHN1bVEArWUkV7y+STi/aL+ACWHG3cmOBcXWKiiRRyNrUrzenUdyISmcLlM30zS0sDbTwiPEZaa65XWMWfY/+9lbiI49Qx8ctzROb8oHTFMogHSTFv4vhwwJ5V1842hZZqRVvK9sqQKQeTNf+GdUMNy2g+WKBU2W4qdPoC5P8ITdoVZ9Rq3RIfzL9+KfHfln+uXIeKbD4rIHOtSZiqG887UQZx6iYkvg+4VEvLEUv8yE+PeeHsMvt490BBSuOf7LhtRMEItd+h3MCxf6uewaXibTfgPYId7Nye+/rtX1mF7qyDLTfKIMKuVnTRyBpCDAM1wlWvX9gPPRrKief1wrxnlsRPwhGL7sw95PANAk9TC4AcI5S1fkaYBymEMlAeoYisCmi381HyOcbA6w7r9RSpkY+ILyTbjdwJzKvVridsQgVqeMAe/NmQRTfqyBHI31bIh/ujXINBKUyJ6bZTHC4bQx30YoSJiFxyI1nTYMx/FiSQE3aqLkJgXGblmEgHCmHcz9l94KOV9oHdM3T/Mj2qDVChG4rpl13YMCJ8aEduWog6vy6RbhOoEnnphald3eKMU8mn6s3S7GqILj1b2fLtgqhAHpleGbWZqwhwADx4B391EkvDDEO/Ulg71KLEaBP0BiLiw6BAPInPeosxbCWwgghddQ/2IaFf9PPddBdVtKgdedxLiPsnTKLZXan86B4VTyGEZcUCHNRzf6BYEn0TwhqHm9l/Y10idF9WK7p111+l2O8f5V0KXYLesBKFBzc9mNWfDilri3SpLAx7Ws0IZ6DSnqZCC/chptyKS9YblNEIxmImpv5AyFPk+aq/K1+GdC3oqQLnwFbBLW49YLDbqsjU48XNAeHsB+QJryPO/DSt58ktA0beCFdsxnRPoMH56yP6wMI9gc5BMUSkGCXuDfF+mVIw0iM8nxwPY9qBdYghWThEOFrLRs7zwjzAsPiU66iWFHTWjCqIxgpqn4TxoK+GnQimd8NBZwSHDLuPH3qtppPvfD8QM3OGefU30JezmnYVqKml+QJAl2wjiFCd9SlPJdv7ky2ANYHNmvZTKbEw/mYpieDWQWL5k/jbEQr6qDfUikQpkLA0FgENfxF8l+cHdAa0zXqR8txk3Uv+/HOGceDN0uxizy2gCVXijGEYqP0K2q6TTNtPVtQnqJQ1WGRyRWgkrD9I4ajiieMGh3ZU5VQ1zJfK8tVKLrHWH4NBuLHXS5cKUpkwmpUi4W/I2JB3kXxFihJtZx2JEUCu2Zj2NTgAgx+QSrJbL/VKyCXMIv2HWkGZLLRibGlxVQNxgKiGOAfHqJJueStYcHoOTPsk/Wm388lxowpy+A1vTMMzKDy1TI2y9lBQ8ld8khHb6tXbhPFyCN6PhcoysM0ndgSULWQKLcAiqXw4FWkFF8m+UzYqWBQ8NwnApQCPnD8s+4+Cp86ChHvHlGmqORXVTP1jWeUR3vqVALqg+buA2xmMS3fbePFGgv/ezGD3nfe2OWMbi8HboHDODSV1Ss9uu7t9UxR3/19S/GBhll2W0ptSaq3QHfvNhgVwKyY2W2gfHFqAqiOmrOP6wIIERAB7rvIFE3+wZpbf+6jZEjKBNaMjgE9nflOHlKxjbhkNjNOcJeIsTIhTgvmDnrlr74NXEetGryQXJJaH3UCBdq88q72HpOyJGnCsIB3mHzA8n2p63Zgm7OgnFSc87Xkf0d9Frbp895P5lNDOaFIK1gKoeNbvkFhInXwiYWMFs4CqIRryGybETl7Zk/+wZG3R/X+Sp8lmEdHQ5rDIXDsG73xsQ696n1IOrZA7u88nIK76ucgF9Vz1OYEV4vjp9sO6bliKDWbcKDCFTkHnIni6RgWTNCoQCVu5iOj8W+9aC3NCXZTpW6x0dnt1v1m4eOgSth/K6F2StS95cQbepMLdhvjq0Zmu9LsErslfmlVisWAvm2INo2BfoWRfNS1YeQ9+rebqNp0H8W4mu3h4bmrVEPHx/OQbVXbELTwhOF0DieR5ZMMGoHpitOxoe8hHJx+wMXLckWrTeedmA7s3ldrYj3Q4t9WyxSij6t80TMp5fOFQc+nF/P29ACtZpp3J1LDhUKT5Qrd1F5Tmz2sCEvRYXC2nfTjxcEvauOYMJqeTHiwUU6/k29Qzd7ckiwtNg2SxYkarJIC9k3YeC5k51fuFXwvf84WsopuVwMxwTib759DrqYlWN2Oy+xcjlS9t9nhxCgajUL3Mg12vwXOQMF2A6f4mq3EZNxh9PR5hVxNaUw3VFUPg/GgF7Oc5n0L4h1Qea9blAHAHmRXFqjRuPJRDTTY+0xaulth8Urf1QLy9V8dEC/BJWcVZ/jsKZdAwqeU1xN1tcZNRR3+L6O1Qmh1Rd66COSb3OLQ/Qade0CR0xEN4CHhiTaK0P3vyrZN8ri8UsnbF4FAbOxjIn4fhahyRWcL36pI3pcPH8rdapZBdE/lGqxCOhXGPg5rsCWdm+CjPynm8ItaNbuej0UHr8gkLCS4axCpSmJ+asvrCd/hh51EGXgBpvJv8dIKDnNZQWMqpqNfLF6KKQZ6vaorwrf/o1Kf8Dfa+0Hd9DBoWxQXdQ8s+h8YUK/OB+7CU1b+PW3qQey5pMDMBoR70h2aw/ZtERR8Z6/1gbIhgzvbgCkH6Yb5v2LrxbsVnazMqkObstXAV8M9sEahkQYCDZ0JLURUbXm0NdCvDh7mVLRtz4Ml2g7WNKiLz07Jc2b/PS77i/DiIt3kzZqnL1bLkkd9sgbhh3syrBQKe/ji75paAwW11wSSA9rCFr12KU6aQlmgRVKANhmHYwDC7rtB8nLoum/zvYoWbSMlw16ovR1XcwozPM73BVGSghX6CnBLXaO39Xa3HXU+dXwEbtePYgUM/zpZLPGfn/QwV7YxK5vhJAjx7WU5BNTaXTv+mG/kGfmPwoEf3g2up62LYXUMUMx5VeKTo+1398uxtx8bn+2wUQGaDEzqvFX0TrrYrT4+QCLQmal2MVFmd9N6asr0LUddmfU35H6T69mfcb4TiY22pkyN4jEG4B7EvJzXQ03v9drmuOfFJv0KT89OPXQ7AiSqcLt/pQRU5mRghL5IcqiLlTwz96r718P0H9cYRRiZVxZlo4V2wOUwuQwImEYrHjcSs6Ja615BKDYU4TGuhceEhUbsrAnpx/sD0ukwgXEoFmaDuYBH/HMl+w3kz5P8LLY5TeIbMjW3ooTxrcGeE5s9TdSB+MJB08zjTWDcB85LmNBSzfEpUf9Y2eLvyWPnUxIpxP2gAtSx8XPYGSUCglIR/0/HY9GuuRNlqK3RfXswDxozr9fqOKRGW9jNzsJWZaEdBh7F1jObP9lYARTT4xwyPQVpTVTI5mbvhSAtesaTddsrUIJ3QnPQQesl9oYjq+X/yHKDRVWqMQa5n5KUc0A1qigpe4RlZtAgEMzhLkwE49FygIzm8HmYKrlv74ZMAmsH098PK0M1oZfHajjIysx6WPSHLOfyqH6IBdk2TZQFwyKdhJlcFlGAPGvFSMT/UVm43NaVrT4WHhYP0fTm1tjhHma+Ev3Sj+Lkc4Pli19h2Xdb+LRFHsGVk0IGKoF+tTH6285wYJRZAFgmEOmSkRrQxnGOou5z7h38q5F+LVoB9DxeZr/owBofQlt7tXxBKmWZ9zxy/GoZvdFFF9reMx0R/2CG9w+FlIOOl830U6Z2gvYU4ENkzoCx3nZMs0KvHyqtdrzV4aGKu1LDLxpUVK7q6vQlLyDZGFYU2qnB54Sda3FevlSnlrObUaIKSDYEYfz+Vn1PPpzHWwJ+8rRm/lYEvAYya9kcX2MKoHR+gfUG7iNdvKXVZHtg+33fmJhDTS1ZctLac6UfTida7qzllva+N8DJJr/qyioqWNdoeOkJ1IeSggqnyf0ZOLh+OE8ZywBZJiZ0L3S2EUlBSnp/llO8O/xmwIPMRbZ7y3Bq33PP9OkM7T0GgsqA03ra56GCle3r3WeRDVTveCM/8YGBVargFbbiRvxMs86Gsuz2Gbud8fGziKWIhkt623OxOHXoOeRYmZ0ACFQjlsPkrHLeRMCmUI5yGIQ0YQXbOiUwzhGXrm69RYY6QJky92vooqBAcEjRlJFdjcgnkl2zRGRUhXZVS5Z0CT5jOSxCGrWUH+ZnB99QByzm8r34uyD2tirPsHZgMtTh2v6GsV5ZSw3GKHd12XrJc3Zg4ZrqcqbXLHa8/0jgieM1FTvLHj0Grku1i3UjjnnFttMYV4eDtSdm8xDLwdyh04hDvbo8Ejp4oQr4BG5SonMKKqBWnML2IbIHcG1ZBZzAEscwZ2N+o79k9ojFJI843PAME42qcu/DAA9OrvR78egR9HXcyaPQ9SWrW+XHXfUw8Qsb3DaJup3MbABmUMvx3Pshqnx2ayO5a0kDpdg8hVPF9hBz7HmHmuaofo/KczGdf93gC3E3LELu/5dhs7hwFXVjXpp7ULh1VXrLYt/gf+BZWm9TiAAt4u5TXLtpj4+sGwchC66I64g6TSzcgaEDG55XnVss/lv/eyR3M00FBoqA7vhIad8NBQeOUIDYnAk1mzSb3NENpIvy/0WZeAZHNajMMoit9rRTQVpjbrU71ZURExb+arCrVU2O/7VKP4LF26C1Dhsy5IrULwaEu+VVXyno3RbiAjm+0YNBWNytfdDKWFz0V3AcwlRUdNp+IMJrp9LWm4eA/Zg+SjOGrIsNzbXcyTPAiO1X2T7zGTr45RaFrEZEMwDgj6J+M05rnrOAdU0p/DJIus/EQ+oOuWiue5SYnbu93vIgEAH5F2/edV5/WTxYA3wLSLnJRJnNfuUCVv5K8w1xPMHWxSl+TGLyfzj0hI1WfUr2yAMLsUrCZQmIZqnpM57zahfpZgOKF0qmY/G9iXDtSk6S0l/QDCJlMEPzq3idvCTwycjQy4O8gAINKFd41CleOZnGZeVjl9w5+3i/hmiffin5mbcvDDDCs/HbUrRxpAmYqkCl+ajECQm/GyNSIga9SUFixlnEwqwlo+bbkB/tyZGWW3PNMAVDNBNhb70jjjslyrLVgn53Q/HGh9q9LM5rtS5w4UvYeW+3+rxE7o16T6rAwOU1bLhGEk+aR67QT3+LJKQ47Go3UIbFKdIGVWQyvH/YT70a53BRtY8L+UFed9WZN3k38fCvSMNBAt9wmkzsipJn5MSBDz7D7uEXndtKgm4myRs07c6ORl7hE5QNIa6NWjFO9zeFqoRKd21yqbiT9xXpBkpttd1qCA3E5YKB7Lw/29y+BhkJ5ZKX28559JTjIqsRkHlOyDb393hub8RvgRAVGF7wGovm8KtxeFg65qRHy8bYLtACqaRjqkHs/BGdriLfywqVrX0lOfgC/SvdR+MyxgYBir6kpSgZNEcP/6Pa015yzxK/1L21aGjbveZGCTIcJ0YDQQ2AXULINPMgGcqvUeQ9f1Hyv6RQsOiy7Z7DdQPaesFWBRW+lmNPHz7uUAi7eRbrp6fBkMVXihuk0jkhDFS6YClN9/FP1I2oYA9cIs01i+xG2kdhHQgTV7wJd+NVVEeOKDcF+PbhAHGd8HKPgO3rJHdsqy/9fxa+FcKno3qremyfPwr86y6Chd11S71RPNlJKAGpe/hIsWppO8+irYf5UG3DT3Ewd6Qv6Y4kXCBn+1iFV7uNvh9HURM+XCjESdHFNFEJzCO5moph/a6uBM5d2LCUL1znLsJB8NLuNAkChPymz39o9YkzqKKlUPpcOf+WllfyfKXIYECnFOKvOiDnSCnMUsDV/CQoTzm38ud32S3fnEJuKOHxdomWSgRbmz30CmYm2mcvLRwpvkdwbQIFA4Nt4HZzgSuhnL+lPNh/ZzD4zVllHvZr6mQz4bPBkVHlcYGFIuNgQzq4Z3a6Zi8nXVtue/2gT/gWJfAcc+4jHm+EJs6hSLx1tfcMSa7So7V/Wnkh8B4AArG64TrK1xkLXh6eaEs30uQNLggSe1lmoIuxiIwDkoYClwbLfAyMVIZtawjIuSR0br+p629tw6lDhCMSWn+L1iZ92rHnRmKX0LfRwYRCoKF4Cv7X6WWTHQhdFohFAZ9eob3L/u868AKzVf3UrtlDp/Qx/Ya50zJig5skX/MgfxKBzO0T/8cIrmZ7++eFZu1wnB8ZEp8CPjzHrCq8KJZHh0AsWm/iJXwuDV4Gy/SS16StYvvB4vjHmTd1lXoJRQGLLbLBvZWh3oFZFC8UqZ0FY1HnVDybVsN+/uKXPy7JAdrI/Y6sOibv1jdPIUOFq/cWhVohNbx7WeFbaporbhBfcrbtd/8+seSh/JamI9WL8/MWWgnhUdZDgzJaTCg/bFJd1iZ8Wy5Pc5/oqXNe7AY4tjgmGknzoJaXVzc72GWFbH5vM+TZ4553o9VQHcrz/VjaQXsfVZDrygYDFJ6XhluRuagFyGMVlzLf2Jm1U4fS9s+aK+Uty4xtgSG7si3n7qQ66bo535+R53EI872rtYpapfU5rr/JQlJcqu+150Qm4Ma6woXqjVpYhqjbSNENjvODCpWOfQfba5EJ0VNaUjhQU+IqW0KEzLHbRmnIJ7pOCQmyTSFqd7+tp/U5KxvH+VUkTMkWaMd0UhO3NwBup65KrQaR7SKU+KTjOJNpWtLxy03Ihw0zQQHO5SUfgCCVc0mxg4wwb+x+2K9kOF8v6tkcq84Non2lbPW9YJz7xDcX9fhYzNsJANZOVgO/vIhP0LHdrSJQR52eZBMdqgbv8N8qZ7KNWGF+yowJ+FVIS2Stk++43PNNAt31G9DIaB4zm0BQ8+wKGgIO/tFO4sOGYC/ckBRKTVD9pT/Ej8LSrDlAsHH9epEaXIPS5A6k1Wa4f9fHCjkk57O5ye46WDzuhhP2vHAd6D05w9xW2KxP/LyK+hfKqXR/bociTDNBc9gr2AewNznBMgNJtFBJPiIod2W9h0WCNGk4FKZZLLGYH671UwnMIIlw58xycAABLLuSUexYzxW8BCdmAOFiDpV7FK5tPLe8a14wOBXdz8x+Hc5cB2mCbACoeYkeXM1yA6gbkm5pw2usmanKCVuKwTjvNK1oVqiy2THvYAS78praSjujzfc5GjnrtyT2IqPxkm5eUf9ADOEFs8WlN/rkpDkvw7SBX7tAzlJB3x74Q63fuzC6hsFUMNE6ouRuDB3XQHXOVP6h2hv17HapPNm0MwulFWT3ObH4Rhd/aSkEZSD7CPTmIYFncUhALbsDbaEFr84zzzAzVBoTU2L6YItgmgt/DNShT8jKsJRuhxILgXpzil82OsMED+QsKY1ODXum6PBg+qruPzqEjKA5/PMhPpFb0S9vZf9EQ/ZUjjfNA5HpxRnRcIYa+Ou0jUGxTCa3lRJ2wm0GAQB1Unhosawf9eHCFnLtp+iHIY1Z3/gPHZHzQYx0SvccR40mKihP5JIdIaqgUZ2UC77goAOHfmwI++gjF8X/BoQkNcpAtYLcywhK4KEF8xlX7/9LVTDP0UE/lMtH/H8YKalamI8cgfyTanGRmmrfESwEL7Ti3r61vVj521R0bXAeug285h3xI5fxwQ5gvEui0WduzzR4n/idKy/jHGKRCMSfIPwqWanJWe2Utw0mjT/W35F1XyYR8IfGuj6RpWQTcunFcK/A2MVTBdds0LpEtdYpw4BsL1kvQJgpsHUL3Q+JmZDxEaGhLAIgLVvjADMWwPhqJqufiWo484epCqq3bTNpkwkS6RL7oAjUC2AjVIC31gDQt8Dtgoj5uyv95wrExNSQeZciqz45K6uVdOyGcQFXz6GYsysii2s5lzTH4CEoTVLW27wwpjyMHdcZe8bfvryvF6qEOWHMRx14lW4Ak0044AjgBR+9xKEng4/7ycI2d4/f771ZMHRDqkG/rIO+7UqSVokbS8sKYJd95HiS0177jFc/2j6WNkvmZ6HS0/J7I1qIPaplzXnoXyBKkSyhGCNIbH/ga53DsdnKA9fyGcJS7kt0N24p78h4Vukc/zef4Wq7bnWRlSkSSZcLxF4l4ylRyULO3o2spRleO6BoAaWndXEbGJTbkkh601XEgksBMN3B9lqsMNJGCduWaRhdZZb85u5pQ4GXOHG7Eo1ujf8wrn6kKevjtmjQqWzn9RAs4e2QlGxlQYRKkSPiinXa0M3UFTBjH8s08FRjF7++mxUm+E4Y5+/bPRO2YhaZ9aF4UKrHXIf98Ux6/Q/LYYc4hUtOVzz8KC3vUrr8qP8h9XbL5vvI8T/EvQI2cKHTdTYLAo07/5CnewGmhwIO5niG/B/WfJzkeED+qZFtYcB3XJ+oH6I2TVY98jKK8P8NVN/K03AxffkPuo0P0Bwp/BpcMyG2iloH23QGcWbP5hyXOf76alHlAqnvEMXJA2Z262jZB/brNa+y4USWKWYlRBCI5SwQbSpcvz6pg78z9MvPIRKeB9WS9WZS2myZNYhBu3lFC55WkSZYAIEJKoCvjNSMpS4wzposL3QiQg6nDf2n1GhXdHDpfyH0zq2g1gWnXlrUYfgSbNZC/A9fHyICnTWA3T7P3B0SAZaRz2cdEgpOSkgifMbgeVHHlaqD7o3JBsF9Si4iZGbpz1+8iT0ZN1xbppt+gUZrAyR/AoT71tu0hTAwgaE1BxKQ4q6sZbAZiO3Mlgte6a3o/Gvzn9am1nqOzuQOxn2J9RkvgLiQbmXNtk0DzYEYWHYBI+727386b6Yf58TQ0v13i8OYXI9iVIJLTkYcql6XYRuf7zMWW0kuB1zyMlAlvS456wYa9NOib1xcKEtsEtx2VEshV3mu0MMJ6KMOOkvi2/N20sfZshHtIuWyGH5cQownXTebHS9ai7nJ4IIqHUXHWyVV7ZNRM8+dCIXCD8joYc59YBaHJqlT23BXzCIXpyadnq7uC3uGfXvWdRG/mbJ4UKlshGIioLAFXPvV/RYpV5gYwThvHTr0VRH9RnrDIXz4DJhVdfhWAPq+umVq6oG89/11N7yTzv8bEKfVzt5d8170+vZlgD43DtZSFUuh6lVye6w7+Heo5b/Kj3gkwOOJfWANXf1KLBWrldUhlWIcLuqIU13yVRBbRt8F/AXALFm5mU7mn/YI3q+R9xpbuV7k9+JsPlm3pgXz53lbCA0jena/pvXXHUGKZrf7Et1GE0Ztei6LoIsr1Ps06P4qgk8FM05+aLFqUnvlisSAEL0tizPx9jK4WhzwGNntYprJMb/PMsgYJs9SP87zKQTt97Zw77CQTWb+gkHxTK1gWRxrGR1MC+Ds7bpOzasFahkEPmuS/yUbHNGVB7/yp6C4N5WtUhq+8h86sAXHqWmRKJ4HWy/YwTT/IQXbHbKbASGpzKklLv2qs+thC8uSXx/33PvFHKo1Tfj2rIQaAhfR/XQ8zMFFHd0lmABRnQO7byhnrgChxGZy9zP/rb3nBGD0nY1GblJTf6gEH5GYn07CDGcKT9igllBh9ESlDFamf+d28Z8DMPBL0Rm/FNPwCiAWPlY5vCfrh3wbPHWqWdC4CdIr4gNPTj8Z6MPaudhYjrawCFXu0MF3YbDY3L/lDMv5TQL6SowkyuSQnQe/SaU3DamHfv/ZT3hi9CjRgGxslOmgBamsdBrKzox1xTc8B13sqBlx1hmR+lAmkdFU6yvO0wPlgPC1q3AxopslQq62lRwpkYbzNrKuI/ubV/GMGyk3i9ShFamHIhiSjKxjvmduvnYLLbRHV3Yl7srdQBzQBmeXSgdPfmhs6jN3QNNDNW2L2Ai6A89lAkt93AqEP4PAGmhQSnDEzrMmaGCLSaUny32JkUttExgaEbncgoAf4EghCAjD1LH53v4j2ip3ZlrsfaKuH27QQuTcrQ6J8YE6aB/AOR6TNcuWdhd0+/OxuN3jx9/QPek5rxBlMh/gQvVx9uGV1OMePlIkgFL1k7Ay6O1L3C0CdWvY9tJ+ZwrIEd1astoWTiVVahJpsv8m2Si/MSoagNtsF/DzyJ+ST3ZSF+Ib6yeCP7OR5ONJlPBwMyEePGagDdygZfksl7xIBQntHCVjrdsxXZuUaM0Z1veyX9Zm6EWFkUBJ1igW0LAMINjWebeEVJdcDNZ5mgkaYbz/66XeD1E2FVTPlOUOErnmvXJOT8joSSuNJtrHZU2tjQRF0vNGTmn/zzZKv2hKKi2boqBmDUnhHdmohLldOCiXrH1IacloW/s1zcPSGDI/xknWWDm0VXtPuUG47KSLktT4IQLoocJMTWF+IjUoAlee4B65hLQ3FMR5JSamoC86WT2eYDioVaunVWI6JyP3VotbRVowk5jphSltx20A9wm+0r1rDiG2OcpHHH+517kWTwNBc2yn5nQKPoyNarwg6XkrTmrch5cikrmzImHoNjSrmDIHOZYf8UE8/4tTELsK98yJLrRKBji6+EO1NfC+ZxA2rAlylnKWonpx/D5ZlYmai/BePWiRr0JA9LVEtepj0yYrMyMAfZr/UtfEV8JpM8+iov/6aEy8xatbPnMqsSUYgDFewf+nMOAr+OcghMU9UQT6u19F8uD8jtyAIz7xM3U0bulYegfhksnl4sxaFeDAdhVVvaA+n5BAg4IDnH8hf1WKmQGJZy3eumtkmBfUzNfrvcFrSkwfg4YogDDGwNALG1tRm8uTi98Ee8FSel+SrP55mwZcVE6QYtH3VAGPeB67JP4W7f9nxBiVgCpDDU11HbWdotVlT5erWQPKFN0zzOxueKzH9WVu6UaDJSNncUFJaJshE2DKt/pzwGQyjS6nO6JBuH+uR3X6d6mlL1uaWstWjjPmrg54mCQArenQzh4ilrLjGTDEWes+Vsg52Fs6DcqZKoUXa2xhASr2AQ733rsosroLCKySDMY5KIUTW4bjrrbLCOqZXb5IQtcbezXZ+utQ3mZ+jtuPlJlvnC93/Cdbd0kZVmZkb/MLIQk8A5GpvkClfVU5YCOKxkIWsigLciuYmszdQ2sds0PyIWV37Yx5r8E4lGu1vrvEXQ9FcOeyYdWoiGJoXBahRPrLSLeH4VPUq4xJKSQ4TN447RzLuDivRUY8tuFQf4kYga4lvl5iMUoQ1UbZM8cBKqbBiTYvGvjc8PFxoWCgA+19FCAZgv4+vSCrtZjSabknmKEZyGlKAE7Qwxy0FTmjDF91eAgPeR35Z+CvQa4VqomlrmpnETqsyv5yh47vXT68Lo1R7YmtgOT7WMMytDzeKnbQKbCKCgocveOooOwV+Ua4V/dRsQVnGbAgdL9skWpV8skdrlRoCc2GYwf/+bX+DQYYvPIriF/g0w9g/bof+biTMj0LRgpfJck0/BK/lQq+hku3yEWdonNQrUeb2aPuSliYY3T/3T4772V1Si8b99GYLLBQaoj/RbiJsvnBsdQ/227PqP6JPVi3csAwYdSSc7MdyRU5G2L7LJwGgL6oiZSCZ0dP/mDfjTr5bviwhoAHLAZKIQfu4LySZ3l1oSKNirfr7abYu07am3Eboxbii3ikTHaBVraJ+Z1sH8CnAEe3NS3T2ZbBP2nYNXAp+2gxIWLnz8j80f4LkrKHBPuifMCwk9EaXX5fkOEZU6q8i2yEFLkUG85WqpQcxCP3nDhrwtjIesUPxsxO8wE9Xj6nz1DqURevZNabfaQW1p1wK+ziC0KbdLErDqNK4Xy/IioXHpKDQ39GxgriaW3AG99ALd4DhjpGQDVHd8AYT9uYwSlkmYQ669Y9C4eyKwF5coBX+4SqTgk1QYe2EoOgR34spaC+l7aaQ8xU6BcQTINwajlKKMnxGXXq0m3cawjZpNIQegeHSJYsVBG7x99XbDprcvrpIFDP2vZdUCvdHqTGfgz8qfVm6NgIFVif/lVCCNvNAC5lcnAL2agRaSHS7J5HFcpf7itIqyoUxxo9M9wh3Va71WCi2JnD/EhjjhSABc0AQf+RQhhzX30zo/zA6/HfEFVO0+BtUBG47BcMCUXf/J/FHVHYV4kSjjSf2ewFef8wdE24lOUrqGPbfkxdH2oBXYYJL7bfJ5mOcjS+DCaNKH7cYQaB/+pS/KHxC1QCr2Fp4gwfOsTL/AWefL60smm0pyPI0VvBypqfIlceEKpofZEtqVUyd28BEpdABfUEOk+lAW7yXSWxnju8ysnLbZrsIi0srA8vQapwU6tSqKbJJRdwVcKAAAAA==';return t})();
const jantaDe=t=>{if(t.jx===undefined){t.jx=JAN.indexOf(t.n);if(t.jx<0){for(const k in REAL)if(VT[REAL[k]]===t&&JAN.includes(k))t.jx=JAN.indexOf(k);if(t.jx<0)t.jx=JAN.indexOf('hiace')}}return t.jx};
function jantaGeo(n,max){const P=[],U=[],w=.105,q=(r0,x0,r1,x1,f)=>{for(let i=0;i<n;i++){const a=i/n*6.28318,b=(i+1)/n*6.28318,V=(r,t,x)=>[[x,Math.cos(t)*r,Math.sin(t)*r],[Math.sin(t)*(f||r),Math.cos(t)*(f||r)]],A=V(r0,a,x0),B=V(r0,b,x0),C=V(r1,a,x1),D=V(r1,b,x1);for(const v of r1?[A,B,C,B,D,C]:[A,B,C]){P.push(...v[0]);U.push(.5+.49*v[1][0],.5-.49*v[1][1])}}};
 q(1,-w*.8,1,w*.8,.92);for(const s of[1,-1]){q(1,s*w*.8,.95,s*w,.93);q(.95,s*w,.72,s*w);q(.72,s*w,.64,s*w*.72);q(.64,s*w*.72,0,s*w*.84)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uj',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();g.setAttribute('jx',new THREE.InstancedBufferAttribute(new Float32Array(max),1));return g}
function jantaMat(){const m=new THREE.MeshStandardMaterial({roughness:.42,metalness:.5,side:THREE.DoubleSide,envMap:environment(),envMapIntensity:.8});m.onBeforeCompile=s=>{s.uniforms.jT={value:JANT};s.vertexShader='attribute vec2 uj;attribute float jx;varying vec2 vJ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vJ=vec2((mod(jx,6.)+uj.x)/6.,(floor(jx/6.+.01)+uj.y)/3.);');
  s.fragmentShader='uniform sampler2D jT;varying vec2 vJ;\n'+s.fragmentShader.replace('#include <color_fragment>','vec3 jc=sRGBToLinear(texture2D(jT,vJ)).rgb;diffuseColor.rgb*=jc*1.15;float jm=smoothstep(.02,.12,jc.g);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor*=jm;roughnessFactor=mix(.9,roughnessFactor,jm);')};return m}
/* aproape: forma completă, cu umbră; departe (peste 60 m): formă simplificată, de zece ori mai ușoară */
let FAR=5;let farWheels=null;
function makeVehicles(){
 const fine=opts.gcar>1;FAR=VT.length;if(vgeo&&vgeo.fine!==fine)vgeo=null;if(!vgeo){const lg=VT[REAL.logan]||VT.find(t=>t.real),L3=w=>lg?VT.map(t=>realGeo(t.real?t:lg,w)):[];vgeo=[...VT.map(t=>t.real?realGeo(t,'near'):vehGeometry(t,false,!fine)),...VT.map(t=>t.real?realGeo(t,'far'):vehGeometry(t,true)),...L3('mini'),...L3('mic')].slice(0,REAL.ok?1e3:FAR*2);vgeo.fine=fine}
 for(const o of vehAll)drop(o);vehAll=[];
 vehMesh=vgeo.map((q,i)=>{const t=VT[i%FAR],far=i>=FAR,g=q.clone(),n=t.n==='van'?60:VMAX;for(const k of['dent','st']){const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a)}{const a=new THREE.InstancedBufferAttribute(new Float32Array(n),1);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('pn',a)}
  const m=new THREE.InstancedMesh(g,far?(t.real&&(i/FAR|0)>=(opts.gcar>1?2:1)?vehMesh_ief[i%FAR]||(vehMesh_ief[i%FAR]=realMaterial(t,undefined,1)):vehMesh_mat[i%FAR]):t.real&&opts.gcar<1?(vehMesh_ief[i]||(vehMesh_ief[i]=realMaterial(t,undefined,1))):(vehMesh_mat[i]=vehMaterial(t)),n);m.setColorAt(0,new THREE.Color(1,1,1));m.count=0;m.castShadow=!far;m.frustumCulled=false;scene.add(m);vehAll.push(m);return m});for(const m of vehMesh_mat){if(!m)continue;const k=opts.gcar>1?.9:0;if(m.clearcoat!==k){m.clearcoat=k;m.needsUpdate=true}}
 const wm=jantaMat(),_k=atm(wm,'veh'),W=(f,n)=>{const w=new THREE.InstancedMesh(jantaGeo(f===true?14:f?24:48,n),wm,n);w.count=0;w.frustumCulled=false;w.castShadow=false;scene.add(w);vehAll.push(w);return w};
 vehWheels=W(fine?false:1,360);farWheels=W(true,WMAX);
 // umbra mașinilor de la distanță: o formă simplă, care nu se vede, dar face umbră; plus o pată moale sub fiecare mașină
 const a=new THREE.BoxGeometry(1.9,.5,2);a.translate(0,.55,0);const b=new THREE.BoxGeometry(1.5,.55,1.05);b.translate(0,1.05,-.12);
 carShadow=new THREE.InstancedMesh(mergeGeo([[a,'#fff'],[b,'#fff']]),atm(new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),'none'),260);carShadow.castShadow=true;
 const g=new THREE.PlaneGeometry(2.7,2.5);g.rotateX(-Math.PI/2);blobTex=blobTex||tex(128,128,g=>{const r=g.createRadialGradient(64,64,18,64,64,63);r.addColorStop(0,'rgba(0,0,0,.72)');r.addColorStop(.55,'rgba(0,0,0,.42)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
 blobs=new THREE.InstancedMesh(g,atm(new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),'none'),460);blobs.renderOrder=-4;
 {const bx=(w,h,d,y)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(0,y,0);return g};taxiM=new THREE.InstancedMesh(bx(.6,.16,.2,.1),atm(new THREE.MeshLambertMaterial({map:taxiFace(),emissive:C('#8a6a10'),emissiveMap:taxiFace(),emissiveIntensity:.5}),'veh'),40);taxiL=new THREE.InstancedMesh(bx(.62,.03,.22,.2),atm(new THREE.MeshBasicMaterial(),'none'),40);taxiL.setColorAt(0,new THREE.Color(1,1,1))}
 for(const m of[carShadow,blobs,taxiM,taxiL]){m.count=0;m.frustumCulled=false;scene.add(m);vehAll.push(m)}
}
let vehAll=[],taxiM=null,taxiL=null,carShadow=null,blobs=null,blobTex=null;
function drop(o){scene.remove(o);o.geometry.dispose();if(o.dispose)o.dispose()}
/* mai multe forme lipite într-una singură, fiecare cu culoarea ei */
function mergeGeo(list){const P=[],N=[],K=[];for(const[g0,c]of list){const g=g0.index?g0.toNonIndexed():g0,k=C(c);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)K.push(k.r,k.g,k.b)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));return g}
const vehMesh_mat=[];
const newVeh=(x,z,a,k)=>{const tx=k===undefined&&Math.random()<.06,ty=tx?(REAL.ok?REAL.logan:0):k===undefined?rndVeh():k;return{x,z,a,ty,t:VT[ty],taxi:tx?1+(Math.random()<.5):0,pn:Math.floor(Math.random()*127),col:tx?C('#eab308'):vehCol(ty),v:0,spin:0,steer:0,dent:[0,0,0,0],brake:0,bl:0,br:0,on:1}};
const LEDC=[new THREE.Color(...LED.liber),new THREE.Color(...LED.ocupat)];
const M4=new THREE.Matrix4(),M5=new THREE.Matrix4(),Q=new THREE.Quaternion(),E3=new THREE.Euler(),V3=new THREE.Vector3(),S3=new THREE.Vector3(1,1,1);
function drawVehicles(){usaCurat();
 let nb=0,ns=0,nt=0;const near=[10,15,30][opts.gcar],seen=[150,280,420][opts.gdist],cnt=new Array(vehMesh.length).fill(0),wc=[0,0],blink=performance.now()%800<420?1:0,cx=camera.position.x,cz=camera.position.z;camera.getWorldDirection(V3);const fx=V3.x,fz=V3.z,fl=Math.hypot(fx,fz)||1;
 const one=o=>{if(o.own||GAR.on&&!ZB.on&&Math.hypot(o.x-car.x,o.z-car.z)<13)return;const dx=o.x-cx,dz=o.z-cz,d=Math.hypot(dx,dz);if(d>32&&(dx*fx+dz*fz)/fl<d*.35&&camera.position.y<60)return; // în spatele camerei
  const far=d>near?1:0,ti=o.ty+(o.t.real&&d>[30,46,85][opts.gcar]?(d>[58,84,150][opts.gcar]?3:2):far)*FAR,m=vehMesh[ti],i=cnt[ti];if(i>=m.instanceMatrix.count)return;cnt[ti]++;
  let gy=G(o.x,o.z)+(o.urc||0),tp=0,tr=0;if(gy>.03){const s=Math.sin(o.a),k=Math.cos(o.a),q=(x,z)=>G(o.x+k*x+s*z,o.z-s*x+k*z);tp=Math.atan2(q(0,-1.3)-q(0,1.3),2.6);tr=Math.atan2(q(.8,0)-q(-.8,0),1.6)}
  E3.set((o.pitch||0)+tp,o.a,(o.roll||0)+tr,'YXZ');Q.setFromEuler(E3);M4.compose(V3.set(o.x,gy,o.z),Q,S3);m.setMatrixAt(i,(o.ud&&!far&&usaDraw(o,M4,blink))||(o===VN.bus&&d<75&&busAprope(o,M4,blink))?ZEROM:M4);if(d<200&&nb<460)blobs.setMatrixAt(nb++,M5.makeScale(o.t.hw/.95,1,o.t.hl).premultiply(M4).setPosition(o.x,gy+.025,o.z));if(far&&d<95&&ns<260)carShadow.setMatrixAt(ns++,M5.makeScale(o.t.hw/.95,o.t.n==='van'?1.35:o.t.n==='suv'?1.15:1,o.t.hl).premultiply(M4));m.setColorAt(i,colDe(o));if(o.taxi&&d<190&&nt<40){M5.makeTranslation(0,o.t.top(-.35),-.35).premultiply(M4);taxiM.setMatrixAt(nt,M5);taxiL.setMatrixAt(nt,M5);taxiL.setColorAt(nt++,LEDC[o.taxi-1])}
  const g=m.geometry.attributes,h=o.free&&o.hurt?blink:0;g.dent.setXYZW(i,...o.dent);g.pn.setX(i,polE(o)?127:o.pn);g.st.setXYZW(i,o.brake,Math.max(h,o.bl*blink),Math.max(h,o.br*blink),o.on);
  const W=far?farWheels:vehWheels;if(d<(o.t.real&&o.t.real.nm?[40,75,150]:[80,110,220])[opts.gcar])for(const x of[1,-1])for(let k=0;k<2;k++)if(wc[far]<W.instanceMatrix.count){E3.set(o.spin,k?0:o.steer,0,'YXZ');Q.setFromEuler(E3);M5.compose(V3.set(x*(o.t.wx||o.t.hw-.13),o.t.wr,o.t.wz[k]),Q,S3.set(1,o.t.wr,o.t.wr));S3.set(1,1,1);W.geometry.attributes.jx.setX(wc[far],jantaDe(o.t));W.setMatrixAt(wc[far]++,M5.premultiply(M4))}};
 for(const o of npc)if(Math.abs(o.x-car.x)<seen&&Math.abs(o.z-car.z)<seen)one(o);for(const o of parked)if(Math.abs(o.x-car.x)<190&&Math.abs(o.z-car.z)<190)one(o);
 taxiM.count=taxiL.count=nt;taxiM.visible=taxiL.visible=nt>0;if(nt)taxiM.instanceMatrix.needsUpdate=taxiL.instanceMatrix.needsUpdate=taxiL.instanceColor.needsUpdate=true;
 vehMesh.forEach((m,i)=>{m.count=cnt[i];m.visible=cnt[i]>0;if(!cnt[i])return;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.geometry.attributes.pn.needsUpdate=m.geometry.attributes.dent.needsUpdate=m.geometry.attributes.st.needsUpdate=true});
 {E3.set(car.tp,car.a,car.tr,'YXZ');Q.setFromEuler(E3);M4.compose(V3.set(car.x,car.gy+.03,car.z),Q,S3);if(!car.sink)blobs.setMatrixAt(nb<460?nb++:459,M5.makeScale(1.05,1,2.3).premultiply(M4));blobs.count=nb;blobs.instanceMatrix.needsUpdate=true;carShadow.count=ns;carShadow.instanceMatrix.needsUpdate=true;carShadow.visible=ns>0&&sun.castShadow}
 [vehWheels,farWheels].forEach((w,i)=>{w.count=wc[i];w.visible=wc[i]>0;w.geometry.attributes.jx.needsUpdate=w.instanceMatrix.needsUpdate=true});
}
/* ---------- cum conduc ceilalți ---------- */
function pickNext(n){const l=n.path;if(!l.next.length){n.conn=null;return}const w=l.next.map(c=>(Math.abs(c.ang)<.5?3:1.2)*(c.b.bz===undefined?c.b.bz=busy(c.b.pts[c.b.pts.length>>1],c.b.e.w):c.b.bz)**.6);let r=Math.random()*w.reduce((a,b)=>a+b,0),i=0;while((r-=w[i])>0&&i<w.length-1)i++;n.conn=l.next[i];n.go=false;n.wait=0;n.stopped=false}
function spawnNpc(all){
 nearNet();if(!net.near.l.length)return;for(let k=0;k<10;k++){const l=pickBy(net.near.l,net.near.c);if(l.len<9)continue;const s=3+Math.random()*(l.len-6),p=pos(l,s),d=Math.hypot(p.x-car.x,p.z-car.z);if(d<(all?16:120))continue;
  if(!all&&d<260&&(p.x-camera.position.x)*Math.sin(camA)+(p.z-camera.position.z)*Math.cos(camA)>0)continue; // nu apare în fața ochilor
  if(npc.some(o=>Math.abs(o.x-p.x)<17&&Math.abs(o.z-p.z)<17)||npc.filter(o=>Math.abs(o.x-p.x)<70&&Math.abs(o.z-p.z)<70).length>(opts.dens>3?16:opts.dens*3+1+(l.bz>2?4:0))||inWater(p))continue;
  const o=Object.assign(newVeh(p.x,p.z,Math.atan2(p.dx,p.dz)),{path:l,s,v:l.limit*.6,f:.8+Math.random()*.2,id:Math.random()});pickNext(o);npc.push(o);return}
}
/* Două mașini din trafic care se lovesc cu viteză nu trec una prin alta: iese o tamponare. */
function npcAtinge(dt){const n=npc.length;for(let i=0;i<n;i++){const o=npc[i];if(o.free||Math.abs(o.x-car.x)>170||Math.abs(o.z-car.z)>170)continue;for(let j=i+1;j<n;j++){const m=npc[j];if(m.free||o.drv&&m.drv)continue;const dx=m.x-o.x,dz=m.z-o.z;if(Math.abs(dx)>5.6||Math.abs(dz)>5.6)continue;if(!obbHit({x:o.x,z:o.z,a:o.a,hl:o.t.hl,hw:o.t.hw},{x:m.x,z:m.z,a:m.a,hl:m.t.hl,hw:m.t.hw},-.12))continue;
  const so=Math.sin(o.a),co=Math.cos(o.a),sm=Math.sin(m.a),cm=Math.cos(m.a),d=Math.hypot(dx,dz)||1;
  // cât de repede se apropie
  const ap=((so*o.v-sm*m.v)*dx+(co*o.v-cm*m.v)*dz)/d;
  if(ap>2.6&&!o.drv&&!m.drv&&clock>(npcAtinge.t||0)&&Math.abs(Math.cos(o.a-m.a))<.94&&Math.max(o.v,m.v)>3.5){npcAtinge.t=clock+45;pushApart(o,m);for(const q of[o,m]){q.hurt=true;q.bl=q.br=1}if(Math.hypot(o.x-car.x,o.z-car.z)<90)note('Două mașini s-au tamponat');continue}
}}}
function mayEnter(o){
 const c=o.conn,l=o.path,n=l.to;if(SAL.v&&SAL.v!==o&&Math.hypot(SAL.v.x-n.p.x,SAL.v.z-n.p.z)<42&&Math.cos(SAL.v.a-o.a)<.5)return false;
 if(!n.real||!c)return true;
 const sg=signal(l);if(n.sig&&sg===2)return false;if(n.sig&&sg===1&&l.len-o.s>o.v*o.v/5)return false;
 if(l.sign==='stop'&&!o.stopped)return false;
 if((net.by.get(c.b)||[]).some(m=>m!==o&&m.v<1.5&&m.s<m.t.hl+o.t.hl+3.5))return false; // ieșirea e ocupată: nu blochează intersecția
 const late=o.wait>7;
 for(const m of npc){if(m===o||m.free||(m.path.node||m.path.to)!==n)continue;
  if(m.path.node===n){if(conflict(c,m.path))return false;continue}
  if(m.path.to===n&&m.conn&&conflict(c,m.conn)){if(m.go)return false;if(late)continue;const d=m.path.len-m.s;if(!n.sig&&d/Math.max(m.v,1.5)<4.3&&hasPriority(l,c,m.path,m.conn))return false;
   if(n.sig&&signal(m.path)<2&&d<25&&c.ang>.6&&m.conn.ang<.6)return false}}
 if(o.robot)return true;
 // jucătorul
 const px=n.p.x-car.x,pz=n.p.z-car.z,d=Math.hypot(px,pz),v=Math.hypot(car.vx,car.vz);
 if(d<n.R+1.5&&v>.5)return false;
 if(!late&&d<45&&v>1.5&&(px*car.vx+pz*car.vz)/d/v>.6&&(d-n.R)/v<3.2){const pl=playerLane(n);if(pl&&pl!==l&&hasPriority(l,c,pl,null)&&!(n.sig&&signal(pl)===2))return false}
 return true;
}
function playerLane(n){let b=null,d=5;const h={x:Math.sin(car.a),z:Math.cos(car.a)};for(const l of n.in){for(let u=l.len;u>=Math.max(0,l.len-45);u-=3){const p=pos(l,u);if(p.dx*h.x+p.dz*h.z<.55)continue;const e=Math.hypot(p.x-car.x,p.z-car.z);if(e<d){d=e;b=l}}}return b}
const PER=[0,190,95,55,34]; // metri de bandă pentru o mașină
function npcStep(dt){
 const D0=PER[opts.dens],want=D0?Math.round(clamp(Math.round((nearNet(),net.near.t)/D0),4,[0,24,48,76,115][opts.dens])*oraK(1)):0;
 if(npc.length<want)for(let i=0;i<(clock<.5?want*2:1)&&npc.length<want;i++)spawnNpc(clock<.5);
 bloStep(dt);const by=new Map();for(const o of npc)if(!o.free){let a=by.get(o.path);if(!a)by.set(o.path,a=[]);a.push(o)}net.by=by;
 // tot ce poate sta în cale, pe celule
 const G=new Map(),ob=(x,z,r,e)=>put(G,x-r-1.2,z-r-1.2,x+r+1.2,z+r+1.2,Object.assign({x,z,r},e));
 for(const k of[1.3,0,-1.3])ob(car.x+Math.sin(car.a)*k,car.z+Math.cos(car.a)*k,1.2,{p:car});
 for(const o of npc)for(const k of[1.35,-1.35])ob(o.x+Math.sin(o.a)*k,o.z+Math.cos(o.a)*k,.85,{o});
 for(const p of peds)if(p.road)ob(p.x,p.z,.8,{ped:p});
 for(let i=npc.length-1;i>=0;i--){const o=npc[i];
  if(o.drv){drvStep(o,dt);continue}if(o.path===PD&&!o.free){npc.splice(i,1);continue}
  const D=Math.hypot(o.x-car.x,o.z-car.z);if((npc.length>want&&!o.cop&&D>70)||D>640&&!o.robot){npc.splice(i,1);continue}
  if(o.free){freeStep(o,dt);if((o.freeT+=dt)>30&&D>45&&!o.acc)npc.splice(i,1);continue}
  o.idle=o.v<.2?(o.idle||0)+dt:0;if(o.gata){npc.splice(i,1);continue}if(o.idle>40&&D>90&&!o.robot){npc.splice(i,1);continue} // blocat de mult și departe: pleacă
  const P=o.path,rem=P.len-o.s,c=P.lane?o.conn:null,tr=NOI.on?o.tr:null,lst=noiLat(o,dt),inp=BLO.L.size>0&&bloInapoi(o,dt),oco=o.pas&&o.pas.blo?o.pas.o:null;let v0=(P.lane?P.limit:P.b.limit)*o.f*o.v0k*(o.ot?1.35:1)*(ICE?.62:GRIP<1?.86:1)*(COP.st!=='calm'&&!o.cop&&npc.some(q=>q.chase&&Math.hypot(q.x-o.x,q.z-o.z)<38)?.18:1),gap=1e9,dv=0;const see=(g,v)=>{if(g<gap){gap=g;dv=o.v-v}};
  const vc=k=>k.uturn?2.6:Math.abs(k.ang)>.9?4.8:Math.abs(k.ang)>.4?7.5:14;if(!P.lane)v0=Math.min(v0,vc(P));else if(c)v0=Math.min(v0,Math.sqrt(vc(c)**2+3.4*Math.max(0,rem)));
  if(lst<1e8)see(Math.max(.01,lst),0);if(oco)v0=Math.min(v0,5.5);if(inp)see(.01,0);if(o.av){const g=o.av.b.s-o.s;if(o.v<.15)o.av.b.s=o.s;else see(g+1.8,0)}
  const ld=(L,b)=>{for(const m of by.get(L)||[])if(m!==o&&!m.av&&Math.abs((m.lat||0)-(o.lat||0))<1.75&&!(o.ot&&o.ot.m===m)){const g=b+m.s;if(g>0||(g===0&&m.id>o.id))if(g<60)see(g-o.t.hl-m.t.hl,m.v)}};
  ld(P,-o.s);if(P.lane){if(c){ld(c,rem);ld(c.b,rem+c.len);if(rem<14)for(const k of P.next)if(k!==c)for(const m of by.get(k)||[])if(m.s<5)see(rem+m.s-o.t.hl-m.t.hl,m.v)}}else{ld(P.b,rem);if(P.b.len<30&&rem<20)for(const k of P.b.next)ld(k,rem+P.b.len)}
  if(P.lane&&P.to.real&&c){const brk=o.v*o.v/4.4+7;if(rem<brk&&!o.go){o.go=mayEnter(o);if(!o.go)see(rem-o.t.hl+(P.to.ring?-.6:1.2),0)}else if(rem<brk&&P.to.sig&&signal(P)===2&&rem>3)o.go=false;
   if(rem<(P.to.ring?7:4.5)&&o.v<.4){o.stopped=true;o.wait+=dt}}
  if(P.lane&&!c)see(rem,0);
  const cr=(L,base)=>{for(const k of L.cr){const g=base+k.s-o.t.hl-1.8;if(g<-1||g>32||g<o.v*o.v/12)continue;if(k.c.sem&&(k.c.q.s===2||k.c.q.s===1&&g>o.v*o.v/9)){see(g,0);continue}for(const p of k.c.peds)if(p.st==='cross'&&!(tr&&tr.zebra&&Math.abs(p.lat)>k.c.W/2-1.2)||!(tr&&tr.zebra)&&p.t0>.4&&!k.c.sem&&openFor(k.c)){see(g,0);break}}};
  if(P.lane){cr(P,-o.s);if(c)cr(c.b,rem+c.len)}else cr(P.b,rem);
  // ce e chiar în față: jucătorul, pietoni, alte mașini
  let hit=null;if(D<330){const F=Math.min(30,o.v*2.4+8);for(let d=o.t.hl*.7;d<F&&!hit;d+=1.1){let q,L=P,s=o.s+d;if(s>L.len){s-=L.len;L=L.lane?c:L.b;if(!L)break;if(s>L.len){s-=L.len;L=L.lane?null:L.b;if(!L||s>L.len)break}}q=pos(L,s);if(o.lat||o.latT){const k=d<5?o.lat+(o.latT-o.lat)*d/9:o.latT;q={...q,x:q.x+q.dz*k,z:q.z-q.dx*k}}
   for(const b of at(G,q)){if(oco&&(b.p||b.o)===oco&&(d>o.t.hl+1.1||Math.abs((o.lat||0)-(o.latT||0))<.35))continue;if(b.o===o||o.robot&&b.p||Math.hypot(b.x-q.x,b.z-q.z)>=b.r+o.t.hw-.12)continue;
    if(b.o&&!b.o.free){if(b.o.path===P||b.o.path===c||o.tre>0&&b.o===o.tro)continue;const fx=(b.x-o.x)*Math.sin(o.a)+(b.z-o.z)*Math.cos(o.a);if(fx<1)continue;if(o.idle>4&&o.id>b.o.id&&b.o.idle>2){if(D>60||D>16&&(o.x-car.x)*Math.sin(camA)+(o.z-car.z)*Math.cos(camA)<-4){o.gata=1;continue}if(o.idle>14)continue}} // două mașini care se așteaptă: una pleacă
    hit=b;let vf=0;if(b.p)vf=Math.max(0,car.vx*q.dx+car.vz*q.dz);else if(b.o&&!b.o.free)vf=Math.max(0,b.o.v*(Math.sin(b.o.a)*q.dx+Math.cos(b.o.a)*q.dz));see(d-o.t.hl-.4,vf);break}}}
  const sg=(tr&&tr.lipit?1.1:1.8)+Math.max(0,o.v*(ICE?1.9:GRIP<1?1.45:1.15)*(tr&&tr.lipit?.42:1)+o.v*dv/4.4);let a=1.9*(1-Math.pow(o.v/Math.max(.5,v0),4)-(gap<1e8?Math.pow(sg/Math.max(.25,gap),2):0));a=clamp(a,-8.5,1.9);if(gap<.4)a=-8.5;
  if(hit&&hit.p&&a<-3.6&&o.v>2.5)forcedBrake(o);
  if(hit&&hit.p&&o.v<.3){o.angry=(o.angry||0)+dt*(tr&&P.lane&&P.to.sig&&signal(P)===0?3.6:1);if(o.angry>5&&D<30){o.angry=-6;beep(D);if(tr)NOI.R.clax++}}
  o.v=Math.max(0,o.v+a*dt);o.brake=a<-.9||o.v<.15?1:0;o.s+=o.v*dt;o.spin+=o.v*dt/o.t.wr;
  if(o.s>=o.path.len){o.s-=o.path.len;if(o.path.lane){if(!c){npc.splice(i,1);continue}o.path=c}else{o.path=o.path.b;pickNext(o)}}
  // caroseria urmează roata din spate: virajele arată natural
  const p=pos(o.path,Math.min(o.s,o.path.len)),ta=Math.atan2(p.dx,p.dz),da=wrap(ta-o.a);o.a+=da*Math.min(1,dt*(1.2+o.v*.9));o.steer=clamp(da*1.6+(o.latT-o.lat)*.12,-.5,.5);{const k=o.lat||0;o.x=p.x+p.dz*k;o.z=p.z-p.dx*k;if(Math.abs(o.latT-k)>.03&&o.v>.6)o.a+=clamp((o.latT-k)*.5,-.22,.22)*Math.min(1,dt*3.2)}o.roll=(o.roll||0)*.9;o.pitch=(o.pitch||0)+((-a*.006)-(o.pitch||0))*Math.min(1,dt*6);
  const cc=o.path.lane?(o.path.len-o.s<32?o.conn:null):o.path;if(tr&&tr.muta){o.bl=o.br=0}else{o.bl=cc&&cc.ang>.55||o.ot||o.pas&&o.latT>1?1:0;o.br=cc&&cc.ang<-.55||o.give>0&&o.lat<-.3?1:0}if(o.av)o.bl=o.br=1;
 }
}
/* mașină lovită: alunecă liber, cu frecare */
function freeStep(o,dt){const f=o.f0,v=Math.hypot(f.vx,f.vz);if(v+Math.abs(f.r)<.03){f.vx=f.vz=f.r=0;return}
 const k=Math.max(0,1-7*dt/Math.max(v,.01));f.vx*=k;f.vz*=k;f.r*=Math.exp(-dt*2.2);o.x+=f.vx*dt;o.z+=f.vz*dt;o.a+=f.r*dt;
 const s=Math.sin(o.a),c=Math.cos(o.a);for(const z of[o.t.hl,-o.t.hl]){const p={x:o.x+s*z,z:o.z+c*z},b=inBuilding(p);if(b){const e=edgeNear(p,b.r);if(e.d>1e-4){const nx=(e.q.x-p.x)/e.d,nz=(e.q.z-p.z)/e.d,vn=f.vx*nx+f.vz*nz;o.x+=nx*e.d;o.z+=nz*e.d;if(vn<0){f.vx-=1.2*vn*nx;f.vz-=1.2*vn*nz;f.r*=.5}}}}
}
/* ciocnire între mașina jucătorului și altă mașină: impulsul se împarte după mase */
const PKA={a:null,n:0,t:-9,x:1e9,z:0,L:[]};
function collideCars(c){
 const J=PKA;if(J.a!==parked||J.n!==parked.length||clock-J.t>.5||clock<J.t||Math.abs(c.x-J.x)>14||Math.abs(c.z-J.z)>14){J.a=parked;J.n=parked.length;J.t=clock;J.x=c.x;J.z=c.z;J.L=parked.filter(o=>Math.abs(o.x-c.x)<44&&Math.abs(o.z-c.z)<44)}
 const list=[];for(const L of[npc,J.L])for(const o of L){const r=Math.max(5.6,o.t.hl+3.4);if(Math.abs(o.x-c.x)<r&&Math.abs(o.z-c.z)<r&&!list.includes(o))list.push(o)}
 for(const o of list){const t=o.t,box=[[-t.hw+.1,t.hl],[t.hw-.1,t.hl],[t.hw,t.hl-.4],[t.hw,-t.hl+.3],[t.hw-.1,-t.hl],[-t.hw+.1,-t.hl],[-t.hw,-t.hl+.3],[-t.hw,t.hl-.4]].map(p=>toWorld(o,{x:p[0],z:p[1]})),W=hull.map(h=>toWorld(c,h)),cs=[];
  for(const p of W)if(inside(p,box)){const e=edgeNear(p,box);if(e.d>1e-5)cs.push({p,d:e.d,n:{x:(e.q.x-p.x)/e.d,z:(e.q.z-p.z)/e.d}})}
  for(const v of box){const l=toLocal(c,v);if(inside(l,hull)){const e=edgeNear(l,hull),w=toWorld(c,e.q),d=Math.hypot(v.x-w.x,v.z-w.z);if(d>1e-5)cs.push({p:v,d,n:{x:(v.x-w.x)/d,z:(v.z-w.z)/d}})}}
  if(!cs.length)continue;const m=cs.reduce((a,e)=>e.d>a.d?e:a),n=m.n,g=cs.filter(e=>e.n.x*n.x+e.n.z*n.z>.7),p={x:0,z:0};for(const e of g){p.x+=e.p.x/g.length;p.z+=e.p.z/g.length}
  if(!o.free){o.free=true;o.freeT=0;o.f0={vx:Math.sin(o.a)*o.v,vz:Math.cos(o.a)*o.v,r:0};if(o.path&&o.path.lane)o.go=false}
  const f=o.f0,Io=t.m*1.6;c.x+=n.x*m.d*.6;c.z+=n.z*m.d*.6;o.x-=n.x*m.d*.4;o.z-=n.z*m.d*.4;
  const ax=p.x-c.x,az=p.z-c.z,bx=p.x-o.x,bz=p.z-o.z,rx=c.vx+c.r*az-f.vx-f.r*bz,rz=c.vz-c.r*ax-f.vz+f.r*bx,vn=rx*n.x+rz*n.z;if(vn>=0)continue;if(o.cop||o.cp)copHit(o,-vn);
  const A=az*n.x-ax*n.z,B=bz*n.x-bx*n.z,j=-1.12*vn/(1/K.m+1/t.m+A*A/K.I+B*B/Io),tx=-n.z,tz=n.x,vt=rx*tx+rz*tz,jt=clamp(-vt*500,-.3*j,.3*j),jx=j*n.x+jt*tx,jz=j*n.z+jt*tz;
  c.vx+=jx/K.m;c.vz+=jz/K.m;c.r+=(az*jx-ax*jz)/K.I;f.vx-=jx/t.m;f.vz-=jz/t.m;f.r-=(bz*jx-bx*jz)/Io;
  const v=-vn*.72,l=toLocal(o,p),s=Math.sin(o.a),k=Math.cos(o.a),wx=n.x*k-n.z*s,wz=n.x*s+n.z*k,dp=Math.min(Math.abs(wz)>.7?.95:.45,crushDepth(v)*.95);
  if(dp>o.dent[2])o.dent=[l.x,l.z,dp,Math.atan2(wx,wz)];if(v>2)o.hurt=true;if(v>4.2)accNou(o,v);else accAtins(o,v);
  FEL='masina';hit(c,v,p,n,Math.max(.25,...g.map(e=>Math.hypot(e.p.x-p.x,e.p.z-p.z))),g.length<3,Math.abs(vt));FEL='';
 }
}
/* două mașini care se ating: se împing pe direcția cea mai scurtă și își împart viteza */
function pushApart(o,m){
 const ax=[o,m].flatMap(q=>[[Math.sin(q.a),Math.cos(q.a)],[Math.cos(q.a),-Math.sin(q.a)]]),dx=m.x-o.x,dz=m.z-o.z,ext=(q,n)=>Math.abs(Math.sin(q.a)*n[0]+Math.cos(q.a)*n[1])*q.t.hl+Math.abs(Math.cos(q.a)*n[0]-Math.sin(q.a)*n[1])*q.t.hw;
 let b=null,bd=1e9;for(const n of ax){const c=dx*n[0]+dz*n[1],p=ext(o,n)+ext(m,n)-Math.abs(c);if(p<=0)return;if(p<bd){bd=p;b=c<0?[-n[0],-n[1]]:n}}
 for(const q of[o,m])if(!q.free){q.free=true;q.freeT=0;q.f0={vx:Math.sin(q.a)*q.v,vz:Math.cos(q.a)*q.v,r:0}}
 const M=o.t.m+m.t.m,ko=m.t.m/M,km=o.t.m/M;o.x-=b[0]*bd*ko;o.z-=b[1]*bd*ko;m.x+=b[0]*bd*km;m.z+=b[1]*bd*km;
 const vn=(o.f0.vx-m.f0.vx)*b[0]+(o.f0.vz-m.f0.vz)*b[1];if(vn<=0)return;const j=1.1*vn/(1/o.t.m+1/m.t.m),px=(o.x+dx/2),pz=(o.z+dz/2);
 for(const[q,s]of[[o,-1],[m,1]]){q.f0.vx+=s*j*b[0]/q.t.m;q.f0.vz+=s*j*b[1]/q.t.m;q.f0.r+=s*((pz-q.z)*b[0]-(px-q.x)*b[1])*j/(q.t.m*2.2)*.5;
  if(vn>2.5){const l=toLocal(q,{x:o.x+(m.x-o.x)/2,z:o.z+(m.z-o.z)/2}),k=Math.sin(q.a),c=Math.cos(q.a),nx=s*b[0],nz=s*b[1],d=Math.min(.4,crushDepth(vn*.55));if(d>q.dent[2])q.dent=[clamp(l.x,-q.t.hw,q.t.hw),clamp(l.z,-q.t.hl,q.t.hl),d,Math.atan2(-(nx*c-nz*k),-(nx*k+nz*c))];q.hurt=true}}
 if(vn>1.5&&Math.hypot(o.x-car.x,o.z-car.z)<60)crash(vn*.6);
}
/* ================= MAȘINILE NU INTRĂ UNA ÎN ALTA =================
   Tot ce s-a lovit, alunecă sau merge după un drum anume este ținut în afara celorlalte mașini. */
function obbPen(o,m){const dx=m.x-o.x,dz=m.z-o.z,R=o.t.hl+m.t.hl;if(Math.abs(dx)>R+1.4||Math.abs(dz)>R+1.4)return null;let b=null,bd=1e9;
 for(const q of[o,m])for(const k of[0,1]){const s=Math.sin(q.a),c=Math.cos(q.a),n=k?[c,-s]:[s,c],e=p=>Math.abs(Math.sin(p.a)*n[0]+Math.cos(p.a)*n[1])*p.t.hl+Math.abs(Math.cos(p.a)*n[0]-Math.sin(p.a)*n[1])*p.t.hw,h=dx*n[0]+dz*n[1],p=e(o)+e(m)-Math.abs(h);if(p<=0)return null;if(p<bd){bd=p;b=h<0?[-n[0],-n[1]]:n}}
 return{n:b,d:bd}}
const vitLa=(q,n)=>q.free?q.f0.vx*n[0]+q.f0.vz*n[1]:(q.v||0)*(Math.sin(q.a)*n[0]+Math.cos(q.a)*n[1]);
/* două mașini din trafic ajunse una peste alta, de obicei în intersecție: cea care o are pe cealaltă în față dă puțin înapoi, cealaltă pleacă */
let DEP=0;function departe(dt){if((DEP-=dt)>0)return;DEP=.5;const E=npc.filter(o=>(o.drv||o.cop||o.sal)&&Math.hypot(o.x-car.x,o.z-car.z)>130);if(E.length)for(const m of npc)if(!m.drv&&!m.cop&&!m.sal&&!m.free&&!m.acc&&!m.gata&&Math.hypot(m.x-car.x,m.z-car.z)>120&&E.some(e=>Math.abs(e.x-m.x)<6&&Math.abs(e.z-m.z)<6&&obbPen(e,m)))m.gata=1}
function descurca(dt){departe(dt);const L=[];for(const o of npc){if(o.tre>0)o.tre-=dt;if(!o.free&&!o.drv&&!o.acc&&o.path&&Math.abs(o.x-car.x)<190&&Math.abs(o.z-car.z)<190)L.push(o)}
 for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=L[i],b=L[j];if(Math.abs(a.x-b.x)>5.2||Math.abs(a.z-b.z)>5.2)continue;const q=obbPen(a,b);if(!q||q.d<.04)continue;const f=(b.x-a.x)*Math.sin(a.a)+(b.z-a.z)*Math.cos(a.a),g=(a.x-b.x)*Math.sin(b.a)+(a.z-b.z)*Math.cos(b.a);let o=f>=g?a:b,m=o===a?b:a;
  const loc=o=>{if(o.s<.1||o.av)return false;const w={x:o.x-Math.sin(o.a)*(o.t.hl+.9),z:o.z-Math.cos(o.a)*(o.t.hl+.9)};for(const k of L)if(k!==o){const l=toLocal(k,w);if(Math.abs(l.x)<k.t.hw+.3&&Math.abs(l.z)<k.t.hl+.4)return false}const l=toLocal(car,w);return!(Math.abs(l.x)<1.3&&Math.abs(l.z)<2.8)};if(!loc(o)){if(loc(m))[o,m]=[m,o];else{if(!(m.tre>0)){m.tre=2.5;m.tro=o}o.v=0;continue}}
  o.v=0;o.s=Math.max(0,o.s-Math.min(2.2*dt,q.d+.05));o.brake=1;if(!(m.tre>0)){m.tre=1.2;m.tro=o}}}
function separate(){
 const F=[];for(const o of npc)if(!o.urc&&(o.free||o.drv||o.acc)&&Math.abs(o.x-car.x)<260&&Math.abs(o.z-car.z)<260)F.push(o);for(const o of parked)if(o.free&&(o.freeT<1||Math.hypot(o.f0.vx,o.f0.vz)>.02))F.push(o);
 const mob=q=>q.free?1:q.drv&&!q.sosit&&!(q.tel&&VN.plt&&VN.plt.o===q&&VN.plt.k===1)?.6:0;
 for(const o of F){const mv=o.free?Math.hypot(o.f0.vx,o.f0.vz)>.02||o.freeT<1:o.v>.3;for(const L of[npc,parked]){if(L===parked&&!mv)continue;for(const m of L){if(m===o||m.urc||Math.abs(m.x-o.x)>8||Math.abs(m.z-o.z)>8||VN.plt&&(VN.plt.o===o&&VN.plt.c===m||VN.plt.o===m&&VN.plt.c===o))continue;const q=obbPen(o,m);if(!q||q.d<.03)continue;
  const n=q.n,vn=vitLa(o,n)-vitLa(m,n);
  // o izbitură adevărată scoate din loc și mașina oprită
  if(vn>1.4&&(o.free||m.free)){pushApart(o,m);continue}
  let a=mob(o),b=mob(m);if(!a&&!b){if(o.acc&&m.path&&m.path.lane&&!m.acc){m.v=0;m.s=Math.max(0,m.s-.05)}continue}
  const k=Math.min(q.d,.35);o.x-=n[0]*k*a/(a+b);o.z-=n[1]*k*a/(a+b);m.x+=n[0]*k*b/(a+b);m.z+=n[1]*k*b/(a+b);
  for(const[p,s]of[[o,1],[m,-1]]){const v=vitLa(p,n)*s;if(v<=0)continue;if(p.free){p.f0.vx-=n[0]*s*v*1.05;p.f0.vz-=n[1]*s*v*1.05;p.f0.r*=.6}else if(p.drv&&Math.abs(Math.sin(p.a)*n[0]+Math.cos(p.a)*n[1])>.6)p.v*=.4}
 }}}}
/* ================= ECHIPAJELE ȘI PLATFORMA OCOLESC =================
   Se încearcă mai multe linii de mers, de la cea normală până la marginea trotuarului. Fără loc, mașina oprește, dă puțin înapoi și încearcă din nou. */
function linLiber(o,R,off,ob,Dl){const hw=o.t.hw+.24,l0=o.lat||0;for(let d=1;d<Dl;d+=1.2){const u=Math.min(1,d/7.5),k=l0+(off-l0)*u*u*(3-2*u),p=pos(R,Math.min(R.len,o.ps+d)),x=p.x+p.dz*k,z=p.z-p.dx*k;
  for(const m of ob){const l=toLocal(m,{x,z}),e=Math.max(0,Math.abs(l.x)-m.t.hw),f=Math.max(0,Math.abs(l.z)-m.t.hl);if(e*e+f*f<hw*hw)return d}
  if(Math.abs(k)>1.3){if(inBuilding({x:x+p.dz*hw,z:z-p.dx*hw})||inBuilding({x:x-p.dz*hw,z:z+p.dx*hw}))return d;for(const b of at(pgrid,{x,z}))if(!b.down&&Math.hypot(b.x-x,b.z-z)<(b.r||.1)+hw-.05)return d}}return 1e9}
function planO(o,dt,vm,T){
 if(o.bk>0){o.bk-=dt;const s=Math.sin(o.a),c=Math.cos(o.a),q={x:o.x-s*(o.t.hl+1),z:o.z-c*(o.t.hl+1)};const B=[...npc,car].some(m=>{if(m===o)return false;const t=m===car?CAR.t:m.t;if(!t)return false;const l=toLocal({x:m.x,z:m.z,a:m.a},q);return Math.abs(l.x)<t.hw+.5&&Math.abs(l.z)<t.hl+.5});o.brake=0;o.steer=clamp(-(o.plo||0)*.2,-.4,.4);if(B||inBuilding(q)||inWater(q))o.bk=0;else{o.v=0;o.x-=s*1.9*dt;o.z-=c*1.9*dt;o.a+=clamp(-(o.plo||0)*.1,-.22,.22)*dt;o.spin-=1.9*dt/o.t.wr;return null}}
 const P=o.pl||(o.pl={t:0,off:T,cl:1e9});if((P.t-=dt)<=0){P.t=.18;const s=Math.sin(o.a),c=Math.cos(o.a),Dl=13+o.v*1.35,ob=[],urg=o.sal&&!o.lin||o.acu;let fl=1e9;
  for(const L of[npc,parked])for(const m of L){if(m===o||m.urc||o.tel&&VN.plt&&m===VN.plt.c||o.A&&m===o.A.o&&0)continue;const dx=m.x-o.x,dz=m.z-o.z;if(Math.abs(dx)>42||Math.abs(dz)>42)continue;const al=dx*s+dz*c;if(al<-1||al>Dl+4)continue;const w=(m.v||0)*Math.cos(m.a-o.a);if(w>o.v+1&&w>3)continue;if(!urg&&w>1.5){const la=Math.abs(dx*c-dz*s);if(la<1.9&&al>2)fl=Math.min(fl,Math.max(w,w+(al-o.t.hl-m.t.hl-5)*.5));continue}const h=Math.min(1.4,Math.max(0,al-6)/Math.max(6,o.v))*(m.v||0);ob.push({x:m.x+Math.sin(m.a)*h,z:m.z+Math.cos(m.a)*h,a:m.a,t:m.t})}
  if(CAR.t&&!(o.tel&&!(VN.plt&&VN.plt.c))){const dx=car.x-o.x,dz=car.z-o.z,al=dx*s+dz*c,w=car.fwd*Math.cos(car.a-o.a);if(al>-1&&al<Dl+4&&!(w>o.v+1&&w>3))ob.push({x:car.x,z:car.z,a:car.a,t:CAR.t,eu:1})}
  let B=null;const greu=(o.bT||0)>1||o.inN>0;for(const e of[T,0,1.4,-1.4,2.6,-2.6,3.6,-3.6,4.7,-4.7,5.8,-5.8]){const cl=linLiber(o,o.P,e,ob,Dl),p=pos(o.P,Math.min(o.P.len,o.ps+8)),r=roadAt({x:p.x+p.dz*e,z:p.z-p.dx*e}),af=!r||r.d>-.5;if(af&&!greu&&Math.abs(e)>1.5)continue;const k=Math.abs(e-T)*.8+Math.abs(e-(o.lat||0))*.5+(af?5:0)+(cl<Dl?(Dl-cl)*1.6+4:0);if(!B||k<B.k)B={k,off:e,cl,af}}
  P.off=B.off;P.cl=B.cl;P.af=B.af;P.fl=fl}
 o.plo=P.off;let v=Math.min(vm,P.fl===undefined?1e9:Math.max(0,P.fl));const L=P.cl-o.t.hl-1.6;if(P.cl<1e8)v=Math.min(v,L<=0?0:Math.sqrt(7*L));const sh=Math.abs(P.off-(o.lat||0));if(sh>1.1)v=Math.min(v,o.v>9?9:7);if(P.af)v=Math.min(v,4.5);
 if(o.v<.5&&P.cl<1e8&&L<1.6){o.bT=(o.bT||0)+dt;if(o.bT>1.8){o.bT=.6;o.inN=(o.inN||0)+1;if(o.inN%4!==0)o.bk=1.7;P.t=0}}else{o.bT=Math.max(0,(o.bT||0)-dt*.5);if(o.v>5)o.inN=0}
 return{off:P.off,v}}
/* ---------- pietonii ---------- */
const SKIN=['#e8bd9f','#dfae8d','#d59f7e','#ecc6aa'],CLOTH=['#2d3e5c','#7a2f35','#3f5b45','#c9b48a','#55565c','#8a5a86','#d6d3cc','#23262c','#a8602e','#4d7a96'],PANTS=['#23293a','#3a3a3d','#5b4b3b','#1d1f24','#4c5a70'],HAIR=['#2a1c12','#4b3320','#12100e','#8a8580','#7a5a30'];
/* ================= OAMENII =================
   Corpul vine din modelul de bază MakeHuman (CC0), îmbrăcat și simplificat pentru joc. Mișcarea se calculează din unghiurile a 17 oase. */
const OMK=['m','mb','f','fs','c'],PMAX=130,OMR=PMAX+20,OMN=17,OMP=[-1,0,1,2,3,2,2,5,6,7,8,0,0,11,12,13,14];
let pm=null;const OMD={};
async function loadOm(){if(OMD.ok)return;await addJs('oameni');const i=masini.q.findIndex(D=>D.oameni);if(i<0)throw new Error('Lipsește fișierul masini/oameni.js');const D=masini.q.splice(i,1)[0],b=await unz(D.bin);for(const k of OMK){const h=D.oameni[k];h.b=b;h.k=k;OMD[k]=h}OMD.ok=1}
function omGeo(h,l,cu){const o=h.L[l],n=o.v,P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*4),Jn=new Float32Array(n*3),W=new Float32Array(n*3),d=new DataView(h.b,o.o);
 for(let i=0,p=0;i<n;i++,p+=20){for(let c=0;c<3;c++){P[i*3+c]=d.getInt16(p+c*2,true)/16000;N[i*3+c]=d.getInt8(p+6+c)/127;Jn[i*3+c]=d.getUint8(p+14+c);W[i*3+c]=d.getUint8(p+17+c)/255}K[i*4]=d.getUint8(p+9);K[i*4+1]=d.getUint8(p+11)/100;K[i*4+2]=d.getInt8(p+12)/127;K[i*4+3]=d.getUint8(p+10)/255}
 curlHand(P,N,Jn,W,n,h,cu||.95);const g=new THREE.BufferGeometry(),A=(k,a,s)=>g.setAttribute(k,new THREE.BufferAttribute(a,s));A('position',P,3);A('normal',N,3);A('aK',K,4);A('aJ',Jn,3);A('aW',W,3);g.setIndex(new THREE.BufferAttribute(new Uint16Array(h.b,o.io,o.i),1));return g}
const OMSK=`uniform sampler2D bT;attribute vec3 aJ;attribute vec3 aW;attribute float iR;
mat4 bM(float j){float y=(iR+.5)/${OMR}.,x=j*3.;vec4 a=texture2D(bT,vec2((x+.5)/64.,y)),b=texture2D(bT,vec2((x+1.5)/64.,y)),c=texture2D(bT,vec2((x+2.5)/64.,y));return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
mat4 sK(){return bM(aJ.x)*aW.x+bM(aJ.y)*aW.y+bM(aJ.z)*aW.z;}
`;
/* hainele se desenează după locul de pe corp: tiv, guler, manșete, fermoar, dungi, vestă */
function omMat(h,stat){const m=new THREE.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=s=>{s.uniforms.bT={value:pm&&pm.T};s.uniforms.oU={value:new THREE.Vector4(h.hem,h.col,h.nz,h.H/1.75)};
 s.vertexShader=(stat?'attribute vec3 rp;':OMSK)+'attribute vec4 aK;attribute vec3 cS;attribute vec3 cT;attribute vec3 cL;attribute vec3 cH;attribute vec4 iS;varying vec4 oK;varying vec3 oP;varying vec3 oS,oT,oL,oH;varying vec4 oI;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',stat?'#include <beginnormal_vertex>':'#include <beginnormal_vertex>\nmat4 bk=sK();objectNormal=mat3(bk)*objectNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\noK=aK;oS=cS;oT=cT;oL=cL;oH=cH;oI=iS;'+(stat?'oP=rp;':'oP=position;transformed=(bk*vec4(position,1.)).xyz;'));
 s.fragmentShader='uniform vec4 oU;varying vec4 oK;varying vec3 oP;varying vec3 oS,oT,oL,oH;varying vec4 oI;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {float K=floor(oK.x+.5),q=oU.w,st=floor(oI.x+.5),cf=oP.y+.62*(oP.z-oU.z)-oU.y,sv=oK.y,ax=abs(oP.x),h=(oP.y-oU.x)/q;vec3 c=oL;
 if(K==0.){
  if(oK.z>0.&&oK.z>-.5){c=oH*(.72+.5*nn(vec2(atan(oP.x,oP.z-oU.z)*26.,oP.y*9.)));if(oI.w>2.5)c=oH*(.45+.55*nn(vec2(oP.x*210.+oP.z*40.,oP.z*26.+oP.y*30.))+.5*nn(vec2(oP.x*70.,oP.y*20.+oP.z*18.)));}
  else if(cf>0.||sv>oI.y){c=oS*mix(1.,oK.w,.85);if(cf<.02&&cf>0.&&sv<.1)c*=.72;if(oI.w>.5&&cf>.02){float b=smoothstep(.0,.05,oU.y+.155*q-oP.y)*smoothstep(-.02,.05,oP.z-oU.z);c=mix(c,c*vec3(.72,.70,.70),b*.55);if(oI.w>2.5){vec2 f=vec2(abs(oP.x)/q,oP.y/q);float jw=smoothstep(1.590,1.572,f.y-.50*max(0.,f.x-.040)),mu=smoothstep(1.583,1.586,f.y)*smoothstep(1.600,1.595,f.y)*smoothstep(.034,.024,f.x)*step(.10,oP.z);float br=max(jw,mu)*smoothstep(.02,.05,oP.z/q)*smoothstep(1.528,1.540,f.y)*(1.-smoothstep(1.,.6,length((f-vec2(0.,1.577))/vec2(.026,.0065))));float sb=smoothstep(.066,.080,f.x)*smoothstep(1.575,1.60,f.y)*smoothstep(1.67,1.64,f.y);c=mix(c,oH*1.05,min(1.,br*.50+sb*.30)*(.75+.4*nn(oP.xy*320.)));float eb=smoothstep(.0055,.0030,abs(f.y-1.682-.10*(f.x-.032)*step(f.x,.032)+.22*max(0.,f.x-.044)))*smoothstep(.012,.018,f.x)*smoothstep(.058,.048,f.x)*step(.06,oP.z);c=mix(c,oH*.8,eb*.9);c*=1.-.12*smoothstep(1.66,1.60,f.y);}}}
  else if(h>0.||sv>.02){c=oT;float cu=oI.y-sv;
   if(st==1.){if(ax<.007*q&&oP.z>oU.z-.05&&sv<.02)c*=.35;if(cf>-.05*q)c*=.62;if(oI.z>.45)c*=.80+.2*smoothstep(0.,.18,abs(fract(oP.y/q*13.+.02*sin(oP.x*40.))-.5)*2.);if(abs(h-.15)<.006&&ax>.075*q&&ax<.13*q&&oP.z>oU.z&&sv<.02)c*=.4;}
   else if(st==2.){float w=step(.5,fract(oP.y/q*9.+oI.z));c=mix(c,mix(vec3(.75),c*.35,step(.4,oI.z)),w*step(sv,1.9));if(cf>-.03*q)c=oT*.7;}
   else if(st==3.){float op=(.022+.17*max(0.,h-.12))*q;if(sv<.02&&oP.z>oU.z-.02&&ax<op&&cf<0.){c=mix(vec3(.62,.64,.68),vec3(.45,.10,.10),step(.7,oI.z));if(ax<.004*q)c*=.7;}else if(sv<.02&&oP.z>oU.z-.02&&ax<op+.022*q)c*=.68;}
   else if(st==4.){if(sv<.10){c=mix(vec3(.85,.24,.03),vec3(.58,.72,.05),step(.5,oI.z));float r=step(abs(h-.10),.024)+step(abs(h-.27),.024)+step(abs(ax-.095*q),.018*q)*step(.27,h);c=mix(c,vec3(.72),min(1.,r));if(ax<.006*q&&oP.z>oU.z)c*=.4;}else c=oT;}
   else{if(h<.045&&sv<.02||cu<.10&&cu>0.&&oI.y>1.5)c*=.78+.1*step(.5,fract(ax*90.));if(cf>-.024*q)c*=.7;}
   if(cu<.02&&oI.y<1.5)c*=.75;
   c*=.86+.22*nn(vec2(oP.x*22.+oP.z*17.,oP.y*13.));if(h<.012&&sv<.02)c*=.55;}
  else{if(oI.w>1.5&&oI.w<2.5)c=mix(oS*.8,vec3(.05,.045,.05),.45);else{c=oL*(.86+.2*nn(vec2(oP.x*30.+oP.z*24.,oP.y*10.)));if(h>-.03)c*=.5;}}
 }else if(K==3.)c=(oI.z<.3?vec3(.62,.62,.60):oI.z<.55?vec3(.085,.045,.025):vec3(.02))*(oP.y<.017*q?.35:1.);
 else if(K==4.)c=oK.w>.5?vec3(.62,.60,.58):vec3(.05,.035,.03);
 else if(K==5.){c=oL*(.85+.2*nn(vec2(atan(oP.x,oP.z-oU.z)*9.,1.)));if(h>.085)c*=.6;}
 diffuseColor.rgb=c;}`)};
 m.customProgramCacheKey=()=>'om'+(stat?1:0);return atm(m,'veh')}
/* ---------- oasele ---------- */
const OB=new Float32Array(OMN*12),OE=new Float32Array(OMN*3),OX={x:0,y:0,z:0,rx:0,rz:0};
function omBones(h){ // OE = unghiuri x,y,z; rezultat 3x4 pentru fiecare os, în spațiul corpului
 for(let b=0;b<OMN;b++){const x=OE[b*3],y=OE[b*3+1],z=OE[b*3+2],a=Math.cos(x),i=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z),J=h.J[b],o=b*12;
  // R = Ry · Rx · Rz
  const r0=c*e+d*i*f,r1=d*i*e-c*f,r2=a*d,r3=a*f,r4=a*e,r5=-i,r6=c*i*f-d*e,r7=d*f+c*i*e,r8=a*c,tx=J[0]-(r0*J[0]+r1*J[1]+r2*J[2]),ty=J[1]-(r3*J[0]+r4*J[1]+r5*J[2]),tz=J[2]-(r6*J[0]+r7*J[1]+r8*J[2]),q=OMP[b];
  if(q<0){OB[o]=r0;OB[o+1]=r1;OB[o+2]=r2;OB[o+3]=tx;OB[o+4]=r3;OB[o+5]=r4;OB[o+6]=r5;OB[o+7]=ty;OB[o+8]=r6;OB[o+9]=r7;OB[o+10]=r8;OB[o+11]=tz}
  else{const p=q*12;for(let k=0;k<3;k++){const u=OB[p+k*4],v=OB[p+k*4+1],w=OB[p+k*4+2];OB[o+k*4]=u*r0+v*r3+w*r6;OB[o+k*4+1]=u*r1+v*r4+w*r7;OB[o+k*4+2]=u*r2+v*r5+w*r8;OB[o+k*4+3]=u*tx+v*ty+w*tz+OB[p+k*4+3]}}}}
const omPt=(b,x,y,z)=>{const o=b*12;return[OB[o]*x+OB[o+1]*y+OB[o+2]*z+OB[o+3],OB[o+4]*x+OB[o+5]*y+OB[o+6]*z+OB[o+7],OB[o+8]*x+OB[o+9]*y+OB[o+10]*z+OB[o+11]]};
function omFloor(h){let m=9;for(const b of[15,16]){const J=h.J[b];for(const z of[-.055,.13]){const y=omPt(b,J[0],0,J[2]+z*h.H/1.75)[1];if(y<m)m=y}}return m}
/* telefonul ținut cu adevărat în mână: se alege locul telefonului (la ureche, în dreptul pieptului, în fața ochilor), apoi se îndoaie brațul până acolo */
const TELB=new THREE.Matrix4(),IK={a:new THREE.Vector3(),b:new THREE.Vector3(),c:new THREE.Vector3(),d:new THREE.Vector3(),e:new THREE.Vector3(),f:new THREE.Vector3(),m:new THREE.Matrix4(),r:new THREE.Matrix4()};
// matricea care duce cele trei axe din repaus peste cele trei axe dorite
function ikRot(d0,h0,d,h){const c0=IK.e.copy(d0).cross(h0),c=IK.f.copy(d).cross(h);IK.r.makeBasis(d0,h0,c0).transpose();return IK.m.makeBasis(d,h,c).multiply(IK.r)}
function ikOs(b,M,J,w){const e=M.elements,o=b*12;for(let r=0;r<3;r++){for(let c=0;c<3;c++)OB[o+r*4+c]=e[c*4+r];OB[o+r*4+3]=(r?r>1?w.z:w.y:w.x)-(e[r]*J[0]+e[4+r]*J[1]+e[8+r]*J[2])}}
const ikv=(x,y,z)=>new THREE.Vector3(x,y,z),IKF0=ikv(0,-.8,.6),IKT0=ikv(0,.6,.8);
/* k: 1 dreapta, 0 stânga; C = mijlocul telefonului, u = spre partea de sus a lui, s = încotro privește ecranul; cot = încotro cade cotul */
function bratTel(h,k,C,u,s,cot,q,df,dn){const g=k?1:-1,J=h.J,S0=J[5+k],E0=J[7+k],W0=J[9+k],n0=ikv(g,0,0),f=ikv().copy(s).cross(u).multiplyScalar(g).normalize();
 // încheietura: palma stă în spatele telefonului, degetele îl cuprind de o margine
 const W=ikv().copy(C).addScaledVector(f,-(.085+(df||0))*q).addScaledVector(u,-.030*q).addScaledVector(s,-(.040+(dn||0))*q),S=ikv(...omPt(OMP[5+k],...S0)),a=ikv(E0[0]-S0[0],E0[1]-S0[1],E0[2]-S0[2]),b=ikv(W0[0]-E0[0],W0[1]-E0[1],W0[2]-E0[2]),la=a.length(),lb=b.length();
 const D=ikv().copy(W).sub(S);let L=D.length();const mx=(la+lb)*.985;D.normalize();if(L>mx){L=mx;W.copy(S).addScaledVector(D,L)}
 const ca=clamp((la*la+L*L-lb*lb)/(2*la*L),-1,1),p=ikv().copy(cot).addScaledVector(D,-cot.dot(D)).normalize(),E=ikv().copy(S).addScaledVector(D,la*ca).addScaledVector(p,la*Math.sqrt(1-ca*ca));
 const h0=ikv().copy(a).cross(b).normalize(),d1=ikv().copy(E).sub(S).normalize(),d2=ikv().copy(W).sub(E).normalize(),h1=ikv().copy(d1).cross(d2).normalize();
 ikOs(5+k,ikRot(a.normalize(),h0,d1,h1),S0,S);ikOs(7+k,ikRot(b.normalize(),h0,d2,h1),E0,E);
 ikOs(9+k,ikRot(IKF0,IKT0,f,u),W0,W)}
function telPoza(p,h){const W=p.do,q=h.H/1.75,J4=h.J[4],pt=(x,y,z)=>ikv(...omPt(4,J4[0]+x*q,J4[1]+y*q,J4[2]+z*q)),O=pt(0,0,0),dir=(x,y,z)=>pt(x,y,z).sub(O).normalize();let C,u,s;
 if(W==='telefon'){const e=pt(-.094,.052,.012);u=dir(-.16,.80,-.58);s=dir(1,.10,-.06);s.addScaledVector(u,-s.dot(u)).normalize();C=e.addScaledVector(u,-.050);bratTel(h,1,C,u,s,ikv(-.70,-1,.05),q)}
 else{const oc=pt(0,.045,.10),poza=W==='poza',b=2,J=h.J[2],T=h.J[6];
  C=poza?ikv(-.01*q,oc.y-.03*q,oc.z+.33*q):ikv(...omPt(b,-.035*q,T[1]-.135*q,J[2]+.30*q));C.y+=.006*Math.sin(clock*1.3+(p.ps||0)*9);s=ikv().copy(oc).sub(C).normalize();u=ikv(0,1,0).addScaledVector(s,-s.y).normalize();
  const doua=poza||(p.ps||0)>.45;bratTel(h,1,C,u,s,ikv(-.45,-1,-.15),q,doua?.006:0);if(doua)bratTel(h,0,C,u,s,ikv(.45,-1,-.15),q,.012,.010)}
 IK.c.copy(u).cross(s);TELB.makeBasis(IK.c,u,s).setPosition(C)}
/* telefonul: colțuri rotunjite, ecran cu imagine, husă colorată, camere pe spate */
function telGeo(){const R=(w,h,r,z,d)=>{const s=new THREE.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);const g=d?new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:4}):new THREE.ShapeGeometry(s,4);g.translate(0,0,z);return g},B=(x,y,w,h,z)=>{const g=new THREE.PlaneGeometry(w,h);g.translate(x,y,z);return g},E=.0046;
 const ec=[[R(.074,.152,.010,.0008,.0034),'#17191c'],[R(.069,.147,.008,E,0),'#0b0d10'],[B(0,.0,.064,.134,E+.0003),'#dfe7ee'],[B(0,.059,.064,.016,E+.0006),'#2f6db3'],[B(0,.030,.056,.030,E+.0006),'#7fa9c9'],[B(-.008,.004,.040,.010,E+.0006),'#ffffff'],[B(.010,-.012,.036,.010,E+.0006),'#9fd3a8'],[B(-.010,-.028,.036,.010,E+.0006),'#ffffff'],[B(0,-.052,.056,.024,E+.0006),'#b8c2cb']],
  hu=[[R(.077,.155,.011,-.0046,.0060),'#ffffff'],[R(.026,.030,.006,-.0070,.0026),'#9a9a9a']];hu[1][0].translate(.020,.054,0);for(const[x,y]of[[.014,.061],[.026,.061],[.014,.048]]){const c=new THREE.CylinderGeometry(.0046,.0046,.002,10);c.rotateX(Math.PI/2);c.translate(x,y,-.0076);hu.push([c,'#141414'])}
 return[mergeGeo(ec),mergeGeo(hu)]}
const HUSE=['#1a1c20','#23324d','#7c2330','#d9d5cc','#2e4d43','#c98fa0','#34363a','#5b7fa6'].map(c=>new THREE.Color(c).convertSRGBToLinear());
/* poza unui om: mers, stat, șezut și ce face cu mâinile */
const oe=(b,x,y,z)=>{OE[b*3]=x;OE[b*3+1]=y||0;OE[b*3+2]=z||0};
function omPose(p,h){const t=p.t,mv=p.mv||0,run=Math.min(1,Math.max(0,((p.vv||0)-2)/1.4))*mv,s=Math.sin(t),c=Math.cos(t),A=(.40+.24*run)*mv,ps=p.ps||0,id=(1-mv),q=clock*.9+ps*6,W=p.do,old=p.k==='mb'||p.k==='fs'?1:0,br=Math.sin(clock*1.5+ps*9)*.012;
 const sh=Math.sin(q*.5);oe(0,0,.07*s*mv,.045*sh*id);oe(1,.02+.05*old+.10*run+br,0,-.05*sh*id);oe(2,.02+.07*old+.05*run,-.13*s*mv,0);oe(3,-.02-.05*old,0,0);oe(4,.02*Math.sin(q*.37),(p.hd||0)*.6+.05*s*mv+id*.32*Math.sin(q*.31+ps*4),0);OE[10]=(p.hd||0)*.4;
 for(const k of[0,1]){const g=k?-1:1,sg=s*g,cg=c*g;oe(11+k,-(sg*A+.05*mv)-id*.12*Math.max(0,sh*g),0,-g*(.082-.03*id));oe(13+k,(.06+.10*run)*mv+Math.pow(Math.max(0,Math.cos(t+(k?Math.PI:0)-.35)),1.6)*(.92+.6*run)*mv+.02+id*.22*Math.max(0,sh*g),0,0);oe(15+k,.12*Math.max(0,-sg)*mv-.10*Math.max(0,sg)*mv,0,g*(.082-.03*id));
  oe(5+k,sg*A*.72+.06*id+.03,0,g*.05);oe(7+k,.55*id-.75*run+(.50-.42*Math.max(0,-sg))*mv,0,-g*.03);oe(9+k,0,0,0)}
 let rx=0,ry=0,fl=1;OX.x=OX.z=OX.y=0;OX.rx=OX.rz=0;
 const R=(x,y,z,e,w)=>{oe(6,x,y,z);oe(8,e+.62,0,0);oe(10,w||0,0,0)},L=(x,y,z,e,w)=>{oe(5,x,-y,-z);oe(7,e+.62,0,0);oe(9,w||0,0,0)},w=Math.sin(clock*7+ps);
 if(p.wave)R(-.35,0,-2.45,-.55+w*.22);else if(p.salute)R(-1.15,.2,-1.05,-1.75);
 else if(W==='vorba'){const g=Math.sin(clock*2.3+ps*5),e=Math.sin(clock*1.3+ps*3);if(e>-.2)R(-.35-.18*g,.2,-.18,-.95-.3*g);if(e<.2)L(-.25+.14*g,.15,-.12,-.8+.25*Math.sin(clock*2.9+ps));OE[12]=.06*Math.sin(clock*3.1+ps*2)}
 else if(p.st==='dodge'){const j=p.t0<.55;if(j){const u=Math.sin(p.t0*15);R(-.45,.05,-.25,-.8);L(-.35,.05,-.2,-.8);for(const k of[0,1]){OE[(11+k)*3]=(k?-1:1)*u*.42;OE[(13+k)*3]=.22+Math.max(0,(k?1:-1)*u)*.4}}else if(p.ciuda>0){R(-1.75,.15,-.35,-.95+.35*Math.sin(clock*13));if(p.ps>.5)L(-.9,.1,-.55,-.7+.2*Math.sin(clock*9));OE[12]=-.06}}
 else if(W==='ceas'){L(-.75,.75,-.05,-1.25);oe(4,.38,.18,0)}
 else if(W==='poza')OE[13]=0;
 else if(W==='salut')R(-.6,.1,-1.5,-1.45+w*.2);
 else if(W==='telefon'){OE[12]=.05;OE[14]=.09}
 else if(W==='mesaj'||W==='scrie'){if(W==='scrie')oe(8,-1.15+.10*Math.sin(clock*9),0,0);R(-.42,.38,-.05,-1.15);if(W==='scrie'||ps>.45)L(-.42,.38,-.05,-1.05);oe(4,.42,0,0)}
 else if(W==='bratele'){R(-.50,1.0,.12,-1.30);L(-.42,1.05,.12,-1.42)}
 else if(W==='matura'){const g=Math.sin(clock*2.6+ps);oe(1,.20,.22*g,0);oe(2,.14,.16*g,0);R(-.72+.10*g,.25,-.05,-.55);L(-1.02+.12*g,.55,-.05,-.75);oe(4,.25,0,0)}
 else if(W==='duce'||W==='sacose'){for(const k of[0,1])if(k||W==='duce'||ps>.5){OE[(5+k)*3]*=.35;OE[(7+k)*3]=.68}oe(2,.06,OE[7],0)}
 else if(W==='targa'){R(-.30,.10,-.02,-.62);L(-.30,.10,-.02,-.62)}
 else if(W==='cutie'||W==='roata'){R(-.42,.06,-.02,-1.12);L(-.42,.06,-.02,-1.12);oe(1,-.04,0,0)}
 else if(W==='apleaca'){oe(1,.62,0,0);oe(2,.35,0,0);R(-.95,0,-.05,-.25);L(-.95,0,-.05,-.25);for(const k of[0,1]){OE[(11+k)*3]=-.55;OE[(13+k)*3]=.75;OE[(15+k)*3]=-.2}}
 else if(W==='mana'||W==='mana0'){R(-.62,.12,-.02,-.75,-.2)}
 else if(W==='alim'){oe(1,.26,0,0);R(-.36,.10,-.02,-.16,-.1)}
 else if(W==='canistra'){OE[(5+1)*3]*=.3;OE[(7+1)*3]=.55;oe(1,.03,0,.07)}
 else if(W==='toarna'){oe(1,.12,0,0);R(-.95,.10,-.02,-.75);L(-.75,.30,-.02,-.95)}
 else if(W==='dirijeaza'){const g=Math.sin(clock*4.2+ps);R(-1.45,0,-.25,-.55-.65*Math.max(0,g));if(g<-.2)L(-.5,0,-.5,-.3)}
 else if(W==='baston'){R(-.28-.16*s*mv,0,-.05,.05)}
 else if(W==='lesa'){R(-.32,.0,-.10,-.35)}
 if(p.low||W==='sade'){const f=p.low||1,e=p.vol?1:0;fl=0;for(const k of[0,1]){const g=k?-1:1;const kn=p.kn===undefined?1.42-.35*e:p.kn,kd=e?1.07-kn:0;oe(11+k,(-1.48-.13*kd)*f,-g*.06,-g*.03);oe(13+k,kn*f,0,0);oe(15+k,.02+(.25*e+.30*kd)*f,0,0)}if(W==='nervi'){const u=ps/.75-.5;R(-.88,.5,-.32,-1.2+u*.3);L(-.88,.5,-.32,-1.2-u*.3);oe(4,.10,u*1.15,0);oe(3,.04,u*.3,0)}else if(e){R(-.95,.16,-.06,-.62);L(-.95,.16,-.06,-.62)}else if(!W||W==='sade'){R(-.50,.12,-.03,-.75);L(-.50,.12,-.03,-.75)}oe(1,-.10*f*e-.02,0,0);if(p.seatY!==undefined)OX.y=p.seatY-h.J[11][1]+.085*h.H/1.75;else OX.y=-.42*f}
 if(p.fallK)for(const k of[5,6,7,8])OE[k*3]-=.8*p.fallK;
 omBones(h);if(W==='telefon'||W==='mesaj'||W==='poza')telPoza(p,h);if(fl){OX.y=-omFloor(h);if(mv>.5&&run>.3)OX.y+=Math.abs(c)*.035*run}}
/* ---------- desen ---------- */
function makePeds(){const T=new THREE.DataTexture(new Float32Array(64*OMR*4),64,OMR,THREE.RGBAFormat,THREE.FloatType);T.magFilter=T.minFilter=THREE.NearestFilter;T.generateMipmaps=false;pm={T,M:[],D:T.image.data};
 const dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dep.onBeforeCompile=s=>{s.uniforms.bT={value:T};s.vertexShader=OMSK+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(sK()*vec4(position,1.)).xyz;')};dep.customProgramCacheKey=()=>'omd';
 for(const k of OMK){const h=OMD[k],mt=omMat(h);for(let l=0;l<3;l++){const g=omGeo(h,l),A=(n,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(PMAX*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a)};A('iR',1);A('iS',4);A('cS',3);A('cT',3);A('cL',3);A('cH',3);const m=new THREE.InstancedMesh(g,mt,PMAX);m.count=0;m.visible=false;m.castShadow=l<2;m.customDepthMaterial=dep;m.frustumCulled=false;scene.add(m);pm.M.push(m)}}
 makeProps();makeDogs()}
/* ce au oamenii în mâini */
const PROP={};
function makeProps(){const B=(x,y,z,a,b,c)=>{const g=new THREE.BoxGeometry(a,b,c);g.translate(x,y,z);return g},Y=(x,y,z,r1,r2,h,n)=>{const g=new THREE.CylinderGeometry(r1,r2,h,n||8);g.translate(x,y,z);return g},S=(x,y,z,a,b,c)=>{const g=new THREE.SphereGeometry(1,12,8);g.scale(a,b,c);g.translate(x,y,z);return g},tor=(y,r)=>{const g=new THREE.TorusGeometry(r,.006,5,12,Math.PI);g.rotateY(Math.PI/2);g.translate(0,y,0);return g},m=()=>atm(new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true}),'prop');
 const G={ghiozdan:mergeGeo([[(g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i);if(y>.1)p.setZ(i,z*.7);p.setX(i,p.getX(i)*(1-.10*Math.abs(z)/.08))}g.computeVertexNormals();return g})(new THREE.BoxGeometry(.29,.40,.17,2,4,2)),'#ffffff'],[B(0,-.07,-.095,.22,.17,.05),'#d8d8d8'],[B(.10,.12,.10,.045,.30,.03),'#3a3d42'],[B(-.10,.12,.10,.045,.30,.03),'#3a3d42']]),sacosa:mergeGeo([[tor(-.10,.07),'#d8d8d8'],[(g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=1+.16*(-y-.10)+.03*Math.sin(p.getZ(i)*40);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();return g})(new THREE.BoxGeometry(.13,.32,.27,3,4,4).translate(0,-.27,0)),'#ffffff']]),cutie:mergeGeo([[B(0,0,0,.44,.30,.34),'#b28a58'],[B(0,.151,0,.45,.004,.06),'#d9c08e']]),matura:mergeGeo([[Y(0,.10,0,.013,.013,1.35),'#c29a5c'],[(g=>{g.scale(1,1,.35);g.translate(0,-.72,0);return g})(new THREE.CylinderGeometry(.035,.17,.36,12)),'#b7a045']]),baston:mergeGeo([[Y(0,-.40,0,.011,.009,.80),'#5b3a20'],[B(0,.0,.02,.022,.022,.12),'#3c2716']]),lesa:mergeGeo([[Y(0,.5,0,.006,.006,1,5),'#7a1f22']]),carnet:mergeGeo([[B(0,0,0,.15,.012,.21),'#23272c'],[B(0,.008,-.008,.135,.006,.18),'#f4f2ea'],[B(.05,.03,.02,.008,.05,.008),'#1f3fa0']]),canistra:mergeGeo([[B(0,-.24,0,.15,.32,.26),'#b3231d'],[B(0,-.06,-.03,.035,.03,.15),'#8f1a16'],[B(0,-.09,-.095,.03,.06,.025),'#8f1a16'],[B(0,-.09,.035,.03,.06,.025),'#8f1a16'],[Y(0,-.05,.10,.022,.026,.07),'#1b1d20'],[B(.077,-.24,0,.004,.20,.16),'#d9d4c4']]),tel:telGeo()[0],husa:telGeo()[1],pahar:mergeGeo([[Y(0,0,0,.036,.028,.095,12),'#f2efe8']])};
 for(const k in G){const im=new THREE.InstancedMesh(G[k],m(),60);im.setColorAt(0,new THREE.Color(1,1,1));im.count=0;im.visible=false;im.castShadow=true;im.frustumCulled=false;scene.add(im);PROP[k]=im;im.n=0}}
const WHITE=new THREE.Color(1,1,1);
function prop(k,M,c){const m=PROP[k];if(!m||m.n>=60)return;m.setMatrixAt(m.n,M);m.setColorAt(m.n++,c||WHITE)}
const OH=new THREE.Matrix4(),OV=new THREE.Vector3();
function omHand(M,h,k,dy,dz,out){const b=9+k,J=h.J[b],q=omPt(b,J[0]+(k?-1:1)*0,J[1]-(dy===undefined?.09:dy),J[2]+(dz||0)+.055);return(out||OH).makeTranslation(q[0],q[1],q[2]).premultiply(M)}
function omStyle(p){if(p.iS)return;const r=(a,b)=>rnd(a+p.ps*37.1,b+p.ps*11.7),f=p.k==='f'||p.k==='fs',cald=opts.vreme!==2;let st=r(1,2);st=p.cop?4:st<.30?0:st<.62?1:st<.80?2:3;const sl=cald&&(st===0||st===2)&&r(3,4)<.55?(f?.42:.66):1.93;p.iS=[st,sl,p.cop?.9:r(5,6),p.k==='fs'?2:f||p.k==='c'?0:r(7,8)<.4?1:0]}
const OMV=new THREE.Matrix4();
function omDress(p){if(p.iS)return;if(p.ps===undefined)p.ps=Math.random();if(p.hair&&p.k!=='mb'&&p.k!=='fs'&&p.hair.r>.2&&p.hair.b>.17)p.hair=C(HAIR[Math.floor(p.ps*3)]);if(!p.k)p.k=p.h<.86?'c':p.cop?'m':(r=>r<.34?'m':r<.52?'mb':r<.80?'f':'fs')(Math.random());omStyle(p)}
function drawPeds(){if(!pm)return;if(copK)copK.cap.visible=copK.sp.visible=copK.pt.visible=false;let row=0;for(const m of pm.M)m.count=0;for(const k in PROP)PROP[k].n=0;const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,LD=[[4,16],[8,28],[14,50]][opts.gcar];camera.getWorldDirection(V3);const fx=V3.x,fz=V3.z,fl=Math.hypot(fx,fz)||1;
 for(const p of peds){if(row>=OMR)break;if(p.hid||GAR.on&&!ZB.on&&Math.hypot(p.x-car.x,p.z-car.z)<11)continue;const dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);if(d>12&&(dx*fx+dz*fz)/fl<d*.2&&cy<60||d>[120,190,235][opts.gdist])continue;omDress(p);const h=OMD[p.k],l=d<LD[0]?0:d<LD[1]?1:2,m=pm.M[OMK.indexOf(p.k)*3+l],i=m.count;if(i>=PMAX)continue;m.count++;
  const f=p.st==='fall'?Math.min(1,p.t0*5)*(p.t0>3.2?Math.max(0,1-(p.t0-3.2)/.8):1):0,sc=p.k==='c'?p.h/.77:p.h;p.fallK=f;p.vv=(p.vv||0)+((p.sp||0)-(p.vv||0))*.2;omPose(p,h);
  E3.set(-f*1.35,p.a,0,'YXZ');Q.setFromEuler(E3);const gy=G(p.x,p.z)+(p.y0!==undefined?p.y0:p.road||f?(p.road&&onRoad(p,.4)?0:.0):.13),lw=p.low&&carMesh.seat&&!p.seatY?p.low*(carMesh.seat.gy+1.79-1.36):0;PM.compose(V3.set(p.x,gy+f*.12+lw,p.z),Q,S3.set(sc,sc,sc));S3.set(1,1,1);OMV.makeTranslation(OX.x,OX.y,OX.z);PM.multiply(OMV);
  m.setMatrixAt(i,PM);const D=pm.D,o=row*256;for(let b=0;b<OMN*12;b++)D[o+b]=OB[b];const g=m.geometry.attributes;g.iR.setX(i,row);g.iS.setXYZW(i,...p.iS);const C3=(a,c)=>a.setXYZ(i,c.r,c.g,c.b);C3(g.cS,p.skin);C3(g.cT,p.top);C3(g.cL,p.leg);C3(g.cH,p.hair);row++;
  if(l<2||d<70)omProps(p,h)}
 for(const m of pm.M){m.visible=m.count>0;if(!m.count)continue;m.instanceMatrix.needsUpdate=true;const g=m.geometry.attributes;g.iR.needsUpdate=g.iS.needsUpdate=g.cS.needsUpdate=g.cT.needsUpdate=g.cL.needsUpdate=g.cH.needsUpdate=true}pm.T.needsUpdate=true;
 for(const k in PROP){const m=PROP[k];m.count=m.n;m.visible=m.n>0;if(m.n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}}
const SACC=['#f0f0ee','#d8202a','#1d5fae','#f2b81a','#3a8a3f','#e9e4d8'].map(c=>new THREE.Color(c).convertSRGBToLinear());
/* rotație liberă pentru obiectele care atârnă vertical */
function hang(M,h,k,dy,tilt,ry){omHand(M,h,k,.10);const e=OH.elements,x=e[12],y=e[13],z=e[14];E3.set(tilt||0,ry||0,0,'YXZ');Q.setFromEuler(E3);return OH.compose(OV.set(x,y+(dy||0),z),Q,S3.set(1,1,1))}
function rucsac(p,h){const o=2*12,q=h.H/1.75;OH.set(OB[o],OB[o+1],OB[o+2],OB[o+3],OB[o+4],OB[o+5],OB[o+6],OB[o+7],OB[o+8],OB[o+9],OB[o+10],OB[o+11],0,0,0,1);OH.premultiply(PM);OH.multiply(RM.makeScale(q,q,q).setPosition(0,h.J[5][1]-.21*q,h.J[2][2]-.185*q));prop('ghiozdan',OH,p.ruc)}
const RM=new THREE.Matrix4();
function omProps(p,h){if(p.ruc)rucsac(p,h);if(p.cop)copProps(p,h);const W=p.do;if(!W)return;const c=SACC[Math.floor((p.ps||0)*31)%6];
 if(W==='sacose'){prop('sacosa',hang(PM,h,1,0,Math.sin(p.t)*.06,p.a),c);if(p.ps>.5)prop('sacosa',hang(PM,h,0,0,-Math.sin(p.t)*.06,p.a),SACC[Math.floor(p.ps*77)%6])}
 else if(W==='cutie'){const a=omPt(9,h.J[9][0],h.J[9][1]-.08,h.J[9][2]+.05),b=omPt(10,h.J[10][0],h.J[10][1]-.08,h.J[10][2]+.05);prop('cutie',OH.makeTranslation((a[0]+b[0])/2,(a[1]+b[1])/2+.06,(a[2]+b[2])/2+.06).premultiply(PM))}
 else if(W==='matura'){const a=omPt(10,h.J[10][0],h.J[10][1]-.08,h.J[10][2]+.05),V=OV.set(a[0],a[1],a[2]).applyMatrix4(PM),g=Math.sin(clock*2.6+p.ps);E3.set(-.42,p.a,g*.28,'YXZ');Q.setFromEuler(E3);prop('matura',OH.compose(V.setY(V.y-.02),Q,S3.set(1,1,1)))}
 else if(W==='baston')prop('baston',hang(PM,h,1,.02,-.10*Math.sin(p.t)*p.mv,p.a));
 else if(W==='telefon'||W==='mesaj'||W==='poza'){OH.copy(TELB).premultiply(PM);prop('tel',OH);prop('husa',OH,HUSE[Math.floor((p.ps||0)*53)%8])}
 else if(W==='scrie'){const a=omPt(9,h.J[9][0],h.J[9][1]-.10,h.J[9][2]+.05),b=omPt(10,h.J[10][0],h.J[10][1]-.10,h.J[10][2]+.05);prop('carnet',OH.makeRotationX(.65).setPosition((a[0]+b[0])/2,(a[1]+b[1])/2+.03,(a[2]+b[2])/2+.05).premultiply(PM))}
 else if(W==='canistra')prop('canistra',hang(PM,h,1,.02,0,p.a));
 else if(W==='toarna')prop('canistra',OH.copy(omHand(PM,h,1,.10,.02)).multiply(RM.makeRotationX(1.25)));
 else if(W==='mana')prop('pahar',hang(PM,h,1,.05,0,0));
 else if(W==='lesa'&&p.dog){const g=p.dog,a=omHand(PM,h,1,.10).elements,x=a[12],y=a[13],z=a[14],hs=g.h,gx=g.x+Math.sin(g.a)*.30*hs,gz=g.z+Math.cos(g.a)*.30*hs,gy=G(g.x,g.z)+.13+.60*hs,L=Math.hypot(gx-x,gy-y,gz-z);Q.setFromUnitVectors(V3.set(0,1,0),OV.set((gx-x)/L,(gy-y)/L,(gz-z)/L));prop('lesa',OH.compose(OV.set(x,y,z),Q,S3.set(1,L,1)));S3.set(1,1,1)}}
/* om fix, calculat o singură dată: șoferul, pasagerul, cel de la start */
function parSofer(g,h){const P=g.attributes.position.array,A=g.attributes.aK,K=A.array,q=h.H/1.76,n=P.length/3,cl=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
 for(let i=0;i<n;i++){const x=P[i*3]/q,y=P[i*3+1]/q,z=P[i*3+2]/q;if(Math.round(K[i*4])||y<1.575||Math.abs(x)>.13)continue;const ur=Math.abs(x)>.076&&y<1.69&&y>1.60&&z>.02&&z<.075; // urechea rămâne liberă
  const nz=nn3(x*60,y*50,z*60),zf=.028+.040*cl(1.655,1.70,y)+.16*cl(1.702,1.728,y+.010*Math.cos(x*38)+.006*nz),yb=z<.0?1.592:1.592+.052*cl(0,.03,z),m=Math.min(zf-z,(y-yb)*1.2);K[i*4+2]=ur?-1:Math.max(-1,Math.min(1,m*24));if(m<=0||ur)continue;
  const e=cl(0,.022,m),dx=x,dy=y-1.665,dz=z-.045,l=Math.hypot(dx,dy,dz)||1,a=e*(.006+.012*cl(1.68,1.75,y)+.010*cl(.06,.11,z)*cl(1.71,1.74,y)+.006*nz);P[i*3]+=dx/l*a*q;P[i*3+1]+=dy/l*a*q*1.15;P[i*3+2]+=dz/l*a*q}
 A.needsUpdate=true;g.setAttribute('normal',g.attributes.normal)}
const nn3=(a,b,c)=>Math.sin(a+1.3*Math.sin(b*.7))*Math.sin(c*.9+b*.6)*.5+Math.sin(a*2.1-c*1.7)*.3;
function omStatic(k,look,p,lod){const h=OMD[k],g0=omGeo(h,lod||0,p.grip?2.5:0);if(p.vol)parSofer(g0,h);const n=g0.attributes.position.count,P=g0.attributes.position.array,N=g0.attributes.normal.array,Jn=g0.attributes.aJ.array,W=g0.attributes.aW.array,A=new Float32Array(n*3),B=new Float32Array(n*3);const q=Object.assign({t:0,mv:0,ps:.3,k,h:1},look,p);omStyle(q);if(p.stil)q.iS=p.stil;omPose(q,h);if(p.grip)armFit(h,p.grip);
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){const w=W[i*3+j];if(!w)continue;const o=Jn[i*3+j]*12,x=P[i*3],y=P[i*3+1],z=P[i*3+2],u=N[i*3],v=N[i*3+1],t=N[i*3+2];for(let r=0;r<3;r++){A[i*3+r]+=w*(OB[o+r*4]*x+OB[o+r*4+1]*y+OB[o+r*4+2]*z+OB[o+r*4+3]);B[i*3+r]+=w*(OB[o+r*4]*u+OB[o+r*4+1]*v+OB[o+r*4+2]*t)}}
 for(let i=0;i<n;i++)A[i*3+1]+=OX.y;const g=new THREE.BufferGeometry(),S=(nm,a,s)=>g.setAttribute(nm,new THREE.BufferAttribute(a,s)),F=(nm,v)=>{const a=new Float32Array(n*v.length);for(let i=0;i<n;i++)a.set(v,i*v.length);S(nm,a,v.length)},cc=c=>[c.r,c.g,c.b];S('position',A,3);S('normal',B,3);S('rp',P,3);S('aK',g0.attributes.aK.array,4);F('cS',cc(q.skin));F('cT',cc(q.top));F('cL',cc(q.leg));F('cH',cc(q.hair));F('iS',q.iS);g.setIndex(g0.index);const m=new THREE.Mesh(g,omMat(h,1));m.frustumCulled=false;m.castShadow=!!p.umbra;return m}
/* mâna atârnă oblic în poza de bază: D = spre vârful degetelor, M = spre palmă */
const HD=[-.162,-.815,.557],HM0=[-.987,.134,-.091];
/* degetele se strâng ușor, altfel mâna pare de manechin; la volan se strâng de tot */
function curlHand(P,N,Jn,W,n,h,tot){const q=h.H/1.75,s0=.088*q,k=tot/(.100*q);for(let i=0;i<n;i++){let j=0;for(let a=0;a<3;a++){const b=Jn[i*3+a];if((b===9||b===10)&&W[i*3+a]>.5)j=b}if(!j)continue;const J=h.J[j],g=j===9?1:-1,D=[HD[0]*g,HD[1],HD[2]],M=[HM0[0]*g,HM0[1],HM0[2]],v=[P[i*3]-J[0],P[i*3+1]-J[1],P[i*3+2]-J[2]],e=v[0]*D[0]+v[1]*D[1]+v[2]*D[2],d=e-s0;if(d<=0)continue;const m=v[0]*M[0]+v[1]*M[1]+v[2]*M[2],t=Math.min(d*k,tot),c=Math.cos(t),s=Math.sin(t),a=s0+s/k-m*s,b=(1-c)/k+m*c;
  const ne=N[i*3]*D[0]+N[i*3+1]*D[1]+N[i*3+2]*D[2],nm=N[i*3]*M[0]+N[i*3+1]*M[1]+N[i*3+2]*M[2],ea=ne*c-nm*s,ma=ne*s+nm*c;for(let r=0;r<3;r++){P[i*3+r]+=(a-e)*D[r]+(b-m)*M[r];N[i*3+r]+=(ea-ne)*D[r]+(ma-nm)*M[r]}}}
/* mâna ajunge exact unde trebuie: se caută unghiurile umărului, cotului și încheieturii */
function armFit(h,T){for(const k of[0,1]){const g=k?-1:1,q=h.H/1.75,J=h.J[9+k],e=.10*q,m=.028*q,C0=[J[0]+(HD[0]*e+HM0[0]*m)*g,J[1]+HD[1]*e+HM0[1]*m,J[2]+HD[2]*e+HM0[2]*m],a=[-.6,.1,-.05,-.5,0,0,0],R=k+9,rot=(v)=>{const o=R*12;return[0,1,2].map(r=>OB[o+r*4]*v[0]*1+OB[o+r*4+1]*v[1]+OB[o+r*4+2]*v[2])},
  put=()=>{k?oe(6,a[0],a[1],a[2]):oe(5,a[0],-a[1],-a[2]);oe(7+k,a[3],0,0);oe(9+k,a[4],-g*a[5],-g*a[6])},t=T[k],er=()=>{put();omBones(h);const p=omPt(R,...C0),M=rot([HM0[0]*g,HM0[1],HM0[2]]),D=rot([HD[0]*g,HD[1],HD[2]]);return 9*((p[0]-t[0])**2+(p[1]-t[1])**2+(p[2]-t[2])**2)+.02*(1-(M[0]*-g*.45+M[1]*-.35+M[2]*.82))+.012*(1-(D[0]*-g*.75+D[1]*.55+D[2]*.35))+.004*(a[1]*a[1]+a[2]*a[2])+.006*(a[4]*a[4]+a[5]*a[5]+a[6]*a[6])+(a[3]>.3?(a[3]-.3)**2:0)};
  let b=er(),st=.3;for(let i=0;i<160&&st>.002;i++){let im=false;for(let d=0;d<7;d++)for(const s of[st,-st]){a[d]+=s;const e=er();if(e<b-1e-7){b=e;im=true}else a[d]-=s}if(!im)st*=.55}put()}omBones(h)}
/* volanele care există deja în modele: centru și rază */
const VOLM={logan:[.322,.96,.568,.184],hiace:[.332,1.183,1.141,.183]};
/* ---------- volan, bord și scaune pentru mașinile care nu le au în model ---------- */
function cabin(){const t=CAR.t,sp=!t,W={x:.36,y:.92,z:.43,r:.182,own:true};let bord=true,sca=true;
 if(t&&t.real&&t.real.full){const g=realGeo(t,'full'),p=g.attributes.position,k=g.attributes.kd;let nb=0,ns=0,nw=0,sx=0,sy=0,sz=0;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(k&&k.getX(i)!==9&&k.getX(i)!==1&&k.getX(i)!==11)continue;if(Math.abs(x)<.55&&y>.62&&y<1.12&&z>.5&&z<1.0)nb++;if(x>.15&&x<.6&&y>.7&&y<1.05&&z>-.65&&z<-.15)ns++}bord=nb<60;sca=ns<30;g.dispose()}
 return{W,bord,sca}}
/* cât de jos este podeaua mașinii în dreptul șoferului */
function podea(x,z){let lo=9;for(const q of carParts){if(q.mat&&q.mat!=='paint')continue;const P=q.o;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i])<.75&&P[i+2]>z-.2&&P[i+2]<z+.75&&P[i+1]<lo)lo=P[i+1]}return lo>1?undefined:lo+.05}
/* genunchii se întind atât cât tălpile să rămână deasupra podelei */
function genunchi(k,col,grip,y,fl){const jos=kn=>{const m=omStatic(k,col,{low:1,vol:1,seatY:0,stil:[1,1.93,.62,3],kn},2),P=m.geometry.attributes.position.array;let a=9,b=-9;for(let i=1;i<P.length;i+=3){if(P[i]<a)a=P[i];if(P[i]>b)b=P[i]}m.geometry.dispose();return y+1.745-(b-a)};let kn=1.07;for(;kn>.06&&jos(kn)<fl;kn-=.09);return Math.max(.05,kn)}
function addDriver(){if(!pm||!carMesh||!carData&&!carMesh.seat)return;if(carMesh.driver)carMesh.susp.remove(carMesh.driver);if(carMesh.cab){carMesh.susp.remove(carMesh.cab);carMesh.cab.traverse(o=>{if(o.geometry)o.geometry.dispose()});carMesh.cab=null}
 let s=carMesh.seat,W;const grp=new THREE.Group();
 if(!s){// mașina „Sport”: volanul are locul lui în model
  const m=carData.steer;W={x:m[12]+m[4]*.235,y:m[13]+m[5]*.235,z:m[14]+m[6]*.235,r:.155};s={x:W.x,gy:W.y+.50-1.79+.045,z:W.z-.40}}
 else if(CAR.t.real&&CAR.t.real.full&&VOLM[carKey()]){const v=VOLM[carKey()];W={x:v[0],y:v[1],z:v[2],r:v[3]};s={...s,x:v[0],z:v[2]-.46}}
 else{const c=cabin(),T=s.gy+1.745,old=!CAR.t.real;W=old?{x:s.x,y:CAR.t.belt(0),z:CAR.t.u[1]-.62,r:CAR.t.old?.2:.175}:{x:s.x,y:T-.565,z:s.z+.40,r:.182};
  if(!old){const G0=[],tr=new THREE.TorusGeometry(W.r,.0145,8,34);tr.rotateX(Math.PI/2);const s1=new THREE.BoxGeometry(W.r*1.9,.016,.034),s2=new THREE.BoxGeometry(.034,.016,W.r*.95);s2.translate(0,0,-W.r*.48);const hb=new THREE.CylinderGeometry(.062,.055,.045,18);G0.push([tr,'#121315'],[s1,'#1c1d20'],[s2,'#1c1d20'],[hb,'#17181b']);
   const st=new THREE.Group();st.position.set(W.x,W.y,W.z);st.rotation.x=-1.12;const w=new THREE.Mesh(mergeGeo(G0),grp.mt=atm(new THREE.MeshLambertMaterial({vertexColors:true}),'veh'));w.frustumCulled=false;st.add(w);grp.add(st);steerWheel=w;
   const L=[],bx=(x,y,z,sx,sy,sz,c,rx)=>{const g=new THREE.SphereGeometry(1,12,8),p=g.attributes.position,e=v=>Math.sign(v)*Math.pow(Math.abs(v),.42);for(let i=0;i<p.count;i++)p.setXYZ(i,e(p.getX(i))*sx,e(p.getY(i))*sy,e(p.getZ(i))*sz);g.computeVertexNormals();if(rx)g.rotateX(rx);g.translate(x,y,z);L.push([g,c])},hw=CAR.t.hw;
   bx(W.x,W.y-.06,W.z+.16,.035,.035,.16,'#17181b',.45);
   if(c.bord){bx(0,W.y-.09,W.z+.42,hw-.15,.15,.27,'#1a1b1e');bx(W.x,W.y+.05,W.z+.24,.17,.05,.07,'#0d0e10');bx(0,W.y-.05,W.z+.20,.13,.09,.03,'#0b0c0e');bx(0,W.y-.36,W.z-.08,.10,.12,.42,'#1c1d20')}
   if(c.sca)for(const z of[s.z,s.zb])for(const k of[1,-1]){bx(k*s.x,W.y-.42,z+.18,.24,.10,.27,'#24262a');bx(k*s.x,W.y-.10,z-.17,.23,.33,.07,'#2c2f34',-.16);bx(k*s.x,W.y+.30,z-.25,.12,.075,.045,'#24262a')}
   const m=new THREE.Mesh(mergeGeo(L),grp.mt);m.frustumCulled=false;grp.add(m)}}
 carMesh.cab=grp;carMesh.susp.add(grp);
 // brațele: mâinile prind volanul la „zece și zece”
 const c=Math.cos(1.12),sn=Math.sin(1.12),up=W.r*.36,rt=W.r*.93;carMesh.susp.add(carMesh.driver=seated(s.x,s.gy,s.z,DRIVER,[[W.x+rt,W.y+up*sn+.012,W.z+up*c-.012],[W.x-rt,W.y+up*sn+.012,W.z+up*c-.012]],podea(s.x,s.z)));if(carMesh.seat)taxiKit()}
function seated(x,y,z,col,grip,fl){const k=col.k||'m',lod=grip?0:1,P={low:1,kn:fl===undefined?undefined:genunchi(k,col,grip,y,fl),vol:grip?1:0,seatY:0,stil:grip?[1,1.93,.62,3]:col.iS},topOf=m=>{const b=m.geometry.attributes.position.array;let t=0;for(let i=1;i<b.length;i+=3)if(b[i]>t)t=b[i];return t};
 let m=omStatic(k,col,P,lod);const p=[x,y+1.79-.045-topOf(m),z-.10];if(grip){const oy=OX.y;m.geometry.dispose();m=omStatic(k,col,{...P,strans:1,grip:grip.map(t=>[t[0]-p[0],t[1]-p[1]-oy,t[2]-p[2]])},lod)}
 m.position.set(...p);const g=new THREE.Group();g.add(m);g.kn=P.kn;return g}
/* ---------- șoferul nostru, după amendă: ridică mâinile de pe volan și dă din cap ---------- */
const NERV={t:0,g:null,k:0};
function nervPune(){if(!pm||!carMesh||!carMesh.driver||!carMesh.seat)return;nervGata();const s=carMesh.driver.children[0].position,L=[];for(let i=0;i<4;i++){const m=omStatic(DRIVER.k||'m',DRIVER,{low:1,vol:1,do:'nervi',ps:i/4,seatY:0,stil:[1,1.93,.62,3],kn:carMesh.driver.kn},0);m.position.copy(s);m.visible=false;L.push(m)}const g=new THREE.Group();g.add(...L);carMesh.susp.add(g);NERV.g=g;NERV.t=4.2;NERV.k=-1}
function nervGata(){if(NERV.g){if(NERV.g.parent)NERV.g.parent.remove(NERV.g);NERV.g.traverse(m=>{if(m.geometry)m.geometry.dispose()});NERV.g=null}if(carMesh&&carMesh.driver)carMesh.driver.visible=true;NERV.t=0}
function nervStep(dt){if(!NERV.g)return;NERV.t-=dt;if(NERV.t<=0||!NERV.g.parent||Math.abs(car.fwd)>2.5)return nervGata();const k=[0,1,2,3,2,1][Math.floor(NERV.t*5.5)%6];if(k!==NERV.k){NERV.k=k;NERV.g.children.forEach((m,i)=>m.visible=i===k);carMesh.driver.visible=false}}
/* ================= PIETONII: nu pot fi loviți; văd mașina din timp, sar și se supără ================= */
function pedCar(p,dt,cs){const dx=p.x-car.x,dz=p.z-car.z,D=Math.hypot(dx,dz);if(D>26)return false;
 // privește după mașină
 if(D<17&&cs>1.5&&p.st!=='look'&&p.st!=='jay'){const w=clamp(wrap(Math.atan2(-dx,-dz)-p.a),-1.15,1.15);p.hd=(p.hd||0)+(w-(p.hd||0))*Math.min(1,dt*4);p.hs=.6}else if(p.hs>0&&(p.hs-=dt)<=0)p.hd=0;
 if(cs>1.2&&p.st!=='dodge'){const ux=car.vx/cs,uz=car.vz/cs,al=dx*ux+dz*uz,lat=dx*uz-dz*ux,hw=(CAR.t?CAR.t.hw:.95)+.75;if(al>-.5&&al<cs*1.15+3.2&&Math.abs(lat)<hw){pedSare(p,uz*(lat>=0?1:-1),-ux*(lat>=0?1:-1),cs,hw-Math.abs(lat));return true}}
 pedAfara(p);return false}
function pedSare(p,jx,jz,cs,d){if(p.cr&&(p.st==='cross'||p.old==='cross')&&p.road&&p.st!=='dodge')fault('Neacordarea priorității pietonilor la trecere',21);if(p.act===2&&p.S){viataFug(p,jx,jz);if(!peds.includes(p))return}else{p.old=p.st==='dodge'?p.old:p.st;p.st='dodge'}p.t0=0;p.jx=jx;p.jz=jz;p.jd=(d||1)+.55;p.a=Math.atan2(jx,jz);p.ciuda=cs>5?1.6+Math.random():0;p.look0=1;if(cs>4&&Math.hypot(p.x-car.x,p.z-car.z)<9&&clock-(pedSare.t||-9)>2.5){pedSare.t=clock;strigat()}}
/* dacă mașina ajunge totuși lângă el, omul e deja lângă ea, niciodată sub ea sau prin ea */
function pedAfara(p){const l=toLocal(car,p),hw=(CAR.t?CAR.t.hw:.95)+.30,hl=(CAR.t?CAR.t.hl:2.25)+.25;if(Math.abs(l.x)>=hw||Math.abs(l.z)>=hl)return;const sx=hw-Math.abs(l.x),sz=hl-Math.abs(l.z),q=toWorld(car,sx<sz+.6?{x:(l.x>=0?1:-1)*hw,z:l.z}:{x:l.x,z:(l.z>=0?1:-1)*hl});p.x=q.x;p.z=q.z}
function strigat(){if(!au)return;const x=au.x,t=x.currentTime,o=x.createOscillator(),g=x.createGain(),b=x.createBiquadFilter(),f=150+Math.random()*120;o.type='sawtooth';o.frequency.setValueAtTime(f*1.1,t);o.frequency.linearRampToValueAtTime(f*1.55,t+.10);o.frequency.exponentialRampToValueAtTime(f*.9,t+.42);b.type='bandpass';b.Q.value=2.2;b.frequency.setValueAtTime(520,t);b.frequency.linearRampToValueAtTime(980,t+.12);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(b);b.connect(g);g.connect(au.out);o.start(t);o.stop(t+.5)}
/* omul care stătea pleacă la plimbare, ca oricine */
function viataPleaca(p){const S=p.S;let b=null,d=22;for(const w of net.walks){if(!nearBox(w,p,d))continue;for(let u=0;u<=w.len;u+=2){const q=pos(w,u),e=Math.hypot(q.x-p.x,q.z-p.z);if(e<d){d=e;b={wk:w,s:u,dir:Math.random()<.5?1:-1}}}}if(!b)return;p.act=0;p.do=null;p.low=0;p.seatY=undefined;p.y0=undefined;p.st='corner';p.to=b;p.v=1.1+Math.random()*.4;p.skip=null;p.side=(Math.random()-.5)*.7;p.hd=0;p.old='corner';if(S&&S.p)S.p=S.p.filter(q=>q!==p);if(S&&S.p&&S.p.length===1&&S.k==='grup'){const q=S.p[0];q.do=Math.random()<.5?'mesaj':'telefon'}viataPed(p)}
/* ce mai fac trecătorii: se opresc la vitrină, se salută, copiii aleargă, unii fac mișcare */
function pedViata(p,dt){if(p.st==='stat'){p.t0-=dt;if(p.t0<=0){p.st='walk';p.do=p.do0||null;p.wave=0;p.hd=0;p.look=null}else{const a=p.look?Math.atan2(p.look.x-p.x,p.look.z-p.z):p.fa;p.a+=wrap(a-p.a)*Math.min(1,dt*5)}return true}
 if(p.st!=='walk'||p.dog||p.v>2)return false;if(Math.random()<dt*.035){const W=p.w,q=pos(W,clamp(p.s,0,W.len));p.st='stat';p.do0=p.do;p.fa=Math.atan2(-q.dz*-W.s,q.dx*-W.s);p.t0=3+Math.random()*6;if(!p.do)p.do=['mesaj','bratele','ceas',null,'poza'][Math.random()*5|0];return true}
 if(Math.random()<dt*.5)for(const o of peds)if(o!==p&&o.st==='walk'&&!o.act&&!o.dog&&(p.sal||0)<clock&&(o.sal||0)<clock&&Math.abs(o.x-p.x)<1.9&&Math.abs(o.z-p.z)<1.9&&o.dir!==p.dir){const t=2.5+Math.random()*7,lung=t>5.5;for(const[a,b]of[[p,o],[o,p]]){a.st='stat';a.do0=a.do;a.look=b;a.t0=t;a.sal=clock+60;if(!a.do||a.do==='mesaj')a.do=lung?'vorba':'salut'}return true}
 return false}
function spawnPed(all){
 nearNet();if(!net.nearW.l.length)return;
 for(let k=0;k<12;k++){const w=pickBy(net.nearW.l,net.nearW.c),s=Math.random()*w.len,p=pos(w,s),d=Math.hypot(p.x-car.x,p.z-car.z);if(d>210||d<(all?7:45))continue;
  if(!all&&d<120&&(p.x-camera.position.x)*Math.sin(camA)+(p.z-camera.position.z)*Math.cos(camA)>0)continue;
  if(peds.filter(q=>Math.abs(q.x-p.x)<14&&Math.abs(q.z-p.z)<14).length>(opts.pdens>2?4:1)+(w.bz>2?3:0))continue;
  const R=a=>C(a[Math.floor(Math.random()*a.length)]),kid=hourNow()!=='noapte'&&Math.random()<.18;peds.push({x:p.x,z:p.z,a:0,w,s,dir:Math.random()<.5?1:-1,v:(kid?1.35:1.05)+Math.random()*.45,st:'walk',t:Math.random()*9,t0:0,h:kid?.72+Math.random()*.1:.94+Math.random()*.12,side:(Math.random()-.5)*.8,skin:R(SKIN),top:R(CLOTH),leg:R(PANTS),hair:R(HAIR),skip:null,rash:Math.random()<.3});{const p=peds[peds.length-1],r=Math.random();if(!kid&&r<.06){omDress(p);p.v=2.7+Math.random()*.5;p.do=null;p.iS=[0,.42,Math.random(),p.iS[3]];p.top=R(['#e2452b','#2f7fd0','#d7e02a','#e9e9e6'].concat());p.leg=C('#1b1d22')}
   else{viataPed(p);if(r>.68&&!p.dog&&peds.length<PMAX-2){const q={...p,k:undefined,iS:undefined,ps:undefined,do:null,h:hourNow()!=='noapte'&&Math.random()<.3?.72+Math.random()*.1:.93+Math.random()*.12,skin:R(SKIN),top:R(CLOTH),leg:R(PANTS),hair:R(HAIR),st:'pereche',per:p,lt:Math.random()<.5?.62:-.62,rash:false};p.rash=false;p.side*=.4;omDress(q);if(p.do==='mesaj'||p.do==='telefon')p.do=null;peds.push(q)}}}return}
}
/* loc liber pentru traversat în afara trecerii */
function gapAt(p){for(const o of npc){if(o.free)continue;const dx=p.x-o.x,dz=p.z-o.z,al=dx*Math.sin(o.a)+dz*Math.cos(o.a);if(Math.hypot(dx,dz)<60&&al>-4&&Math.abs(dx*Math.cos(o.a)-dz*Math.sin(o.a))<9&&al<o.v*6+5)return false}
 const dx=p.x-car.x,dz=p.z-car.z,d=Math.hypot(dx,dz),v=Math.hypot(car.vx,car.vz);return!(d<70&&v>1&&(dx*car.vx+dz*car.vz)/v>-3&&d<v*5+6)}
/* pietonii trec în grup, apoi mașinile au și ele rând */
const openFor=k=>clock>(k.hold||0)||clock<(k.win||0);
function canCross(k){
 if(k.sem)return k.q.s===2&&k.q.t>.6&&k.q.t<5&&!npc.some(o=>o.v>2&&Math.hypot(o.x-k.x,o.z-k.z)<14);
 if(!openFor(k))return false;
 for(const o of npc){if(o.free||!o.path)continue;const f=(L,b)=>{for(const q of L.cr)if(q.c===k){const g=b+q.s;if(g>-1.5&&g<40&&o.v>.8&&g-3<o.v*o.v/5)return true}return false};if(o.path.lane?f(o.path,-o.s)||(o.conn&&o.go&&f(o.conn.b,o.path.len-o.s+o.conn.len)):f(o.path.b,o.path.len-o.s))return false}
 const dx=k.x-car.x,dz=k.z-car.z,al=dx*Math.sin(car.a)+dz*Math.cos(car.a),v=car.fwd;if(Math.hypot(dx,dz)<45&&al>-3&&v>.8&&al-4<v*v/6)return false;return true;
}
/* ---------- omul ocolește mașina oprită în drumul lui, nu trece prin ea ---------- */
let STAT=[];function statStep(){STAT=npc.filter(o=>(o.v||0)<1.5&&Math.abs(o.x-car.x)<90&&Math.abs(o.z-car.z)<90);for(const o of parked)if((o.bad||o.free)&&Math.abs(o.x-car.x)<90&&Math.abs(o.z-car.z)<90)STAT.push(o);if(Math.hypot(car.vx,car.vz)<1.5&&!car.sink)STAT.push({x:car.x,z:car.z,a:car.a,t:CAR.t||{hw:.95,hl:2.25}})}
function ocol(p,tx,tz){let B=null,bd=1e9;for(const o of STAT){const d=Math.hypot(o.x-p.x,o.z-p.z);if(d>9||d>bd)continue;const hw=o.t.hw+.38,hl=o.t.hl+.38,L=toLocal(o,p),T=toLocal(o,{x:tx,z:tz});let a=0,b=1,ok=true;for(const[u,v,m]of[[L.x,T.x,hw],[L.z,T.z,hl]]){const k=v-u;if(Math.abs(k)<1e-6){if(Math.abs(u)>=m)ok=false;continue}let e=(-m-u)/k,f=(m-u)/k;if(e>f)[e,f]=[f,e];a=Math.max(a,e);b=Math.min(b,f)}if(!ok||a>=b)continue;bd=d;B={o,hw,hl,L,T}}
 if(!B)return null;const{o,hw,hl,L,T}=B,sx=L.x>=0?1:-1,ex=T.x>=0?1:-1,W=(x,z)=>toWorld(o,{x,z});
 if(Math.abs(L.x)<hw-.05&&Math.abs(L.z)<hl-.05)return W(sx*(hw+.1),L.z);
 const s=Math.abs(L.z)>=hl-.05?(L.z>=0?1:-1):(hl-L.z+hl-T.z<=hl+L.z+hl+T.z?1:-1);if(Math.abs(L.z)<hl-.02)return W(sx*(hw+.12),s*(hl+.15));return W(ex*(hw+.12),s*(hl+.15))}
function pedStep(dt){pmvStep();statStep();
 const D1=[0,60,28,14,8][opts.pdens],near=(nearNet(),net.nearW.t),want=D1?Math.min([0,25,60,95,PMAX][opts.pdens],Math.round(near/D1))*oraK(0):0;let mers=0;for(const p of peds)if(!p.act&&!p.sc)mers++;for(let i=0;i<(clock<.5?want*2:1)&&mers<want&&peds.length<PMAX-3;i++){const a=peds.length;spawnPed(clock<.5);mers+=peds.length-a}
 const cs=Math.hypot(car.vx,car.vz);
 for(let i=peds.length-1;i>=0;i--){const p=peds[i];if(!p)continue;if(p.act===2&&!p.path.length&&!(p.wait>0)){p.sp=0;p.mv*=Math.max(0,1-dt*8);if(p.look)p.a+=wrap(Math.atan2(p.look.x-p.x,p.look.z-p.z)-p.a)*Math.min(1,dt*3);continue}if(p.act){actWait(p,dt);actStep(p,dt);if(!p.sit&&!p.low&&p.man===undefined){pedAfara(p);pedMasini(p)}continue}const D=Math.hypot(p.x-car.x,p.z-car.z);if(D>235||(!p.sc&&mers>want+3&&D>45&&mers--)){if(p.cr)p.cr.c.peds.delete(p);peds.splice(i,1);continue}
  let tx=null,tz,sp=p.v;p.road=false;
  if(p.st==='pereche'){const o=p.per;if(!peds.includes(o)||o.act){p.st='corner';p.to={wk:p.w,s:clamp(p.s,0,p.w.len),dir:p.dir};p.v=1.3}else{p.w=o.w;p.s=o.s;p.dir=o.dir;p.road=o.road;tx=o.x+Math.cos(o.a)*p.lt;tz=o.z-Math.sin(o.a)*p.lt;const d=Math.hypot(tx-p.x,tz-p.z);sp=d<.07?0:Math.min(Math.max(o.sp||0,.9)*1.35,d*4.5);p.a+=wrap(o.a-p.a)*Math.min(1,dt*6);const t=Math.sin(clock*.5+p.ps*9);if(!(p.hs>0))p.hd=t>.1?-Math.sign(p.lt)*.95:0;if(!(o.hs>0)&&o.st==='walk')o.hd=t<-.1?Math.sign(p.lt)*.95:0;if(o.st==='stat')p.do=o.look?'salut':null;else if(p.do==='salut')p.do=null}}
  else if(pedViata(p,dt))sp=0;
  else if(p.st==='walk'){const W=p.w,o=p.s;p.s+=p.v*p.dir*dt;
   for(const k of W.cr)if((o-k.s)*(p.s-k.s)<=0&&p.skip!==k.c&&k.c.wA&&k.c.wB){p.skip=k.c;if(Math.random()<.32){p.st='wait';p.cr=k;p.t0=0;k.c.peds.add(p);break}}
   if(p.st==='walk'&&p.rash&&W.opp.length&&W.e.w.r.W<11&&!W.e.w.r.round&&Math.random()<dt/45&&!W.cr.some(k=>Math.abs(k.s-p.s)<22)){const h=pos(W,clamp(p.s,0,W.len));let b=null,bd=W.e.w.r.W+3.6;for(const o of W.opp){for(let u=0;u<=o.len;u+=1.5){const q=pos(o,u),e=Math.hypot(q.x-h.x,q.z-h.z);if(e<bd){bd=e;b={wk:o,s:u,x:q.x,z:q.z}}}}if(b){p.st='look';p.t0=0;p.to=b}}
   if(p.st==='walk'&&(p.s<0||p.s>W.len)){const e=W.ends[p.s<0?0:1];p.skip=null;if(e&&Math.random()<.85){p.st='corner';p.to=e}else{p.dir*=-1;p.s=clamp(p.s,0,W.len)}}
   const q=pos(p.w,clamp(p.s,0,W.len));const wk=W.ob?noiWalk(p):0,kk=Math.abs(wk)>.1?wk:-p.side*p.dir*.6;tx=q.x+q.dz*kk;tz=q.z-q.dx*kk;if(Math.abs(wk)>.6)p.road=onRoad(p,-.1)}
  else if(p.st==='corner'){const q=pos(p.to.wk,p.to.s);tx=q.x;tz=q.z;if(Math.hypot(p.x-tx,p.z-tz)<.5){p.w=p.to.wk;p.s=p.to.s;p.dir=p.to.dir;p.st='walk'}}
  else if(p.st==='look'){p.t0+=dt;sp=0;tx=p.x;tz=p.z;p.a+=wrap(Math.atan2(p.to.x-p.x,p.to.z-p.z)-p.a)*Math.min(1,dt*5);p.hd=Math.sin(p.t0*2.6)*1.15;if(p.t0>2.4&&gapAt(p)){p.st='jay';p.hd=0}else if(p.t0>14){p.st='walk';p.hd=0;p.rash=false}}
  else if(p.st==='jay'){tx=p.to.x;tz=p.to.z;p.road=onRoad(p,0);sp=gapAt(p)?2.1:3.6;p.hd=Math.sin(clock*3)*.7;if(Math.hypot(p.x-tx,p.z-tz)<.4){p.w=p.to.wk;p.s=p.to.s;p.dir=Math.random()<.5?1:-1;p.st='walk';p.hd=0;p.rash=Math.random()<.3}}
  else if(p.st==='wait'){const q=p.cr.c[p.cr.E],r=p.cr.c;p.t0+=dt;tx=q.x;tz=q.z;if(Math.hypot(p.x-tx,p.z-tz)<.3){sp=0;p.a+=wrap(Math.atan2(r.x-p.x,r.z-p.z)-p.a)*Math.min(1,dt*6);if(p.t0>1.1&&canCross(r)){p.st='cross';if(clock>(r.hold||0)){r.win=clock+2.5;r.hold=clock+13}}}}
  else if(p.st==='cross'){const r=p.cr.c,F=p.cr.E==='A'?'B':'A',q=r[F];tx=q.x;tz=q.z;sp=p.v*1.12;const u=(p.x-r.x)*-r.d.z+(p.z-r.z)*r.d.x;p.road=Math.abs(u)<r.W/2;p.lat=u;if(Math.hypot(p.x-tx,p.z-tz)<.35){const w=r['w'+F];r.peds.delete(p);p.cr=null;p.w=w.wk;p.s=w.s;p.dir=Math.random()<.5?1:-1;p.st='walk'}}
  else if(p.st==='dodge'){p.t0+=dt;const k=Math.max(0,1-p.t0/.5)*4*(p.jd||1.6)*dt,q={x:p.x+p.jx*k,z:p.z+p.jz*k};if(!inBuilding(q)){p.x=q.x;p.z=q.z}p.road=onRoad(p,0);if(p.t0>.55)p.a+=wrap(Math.atan2(car.x-p.x,car.z-p.z)-p.a)*Math.min(1,dt*7);if(p.t0>1.1+(p.ciuda||0)){p.st=p.old==='stat'?'walk':p.old;p.t0=2;p.ciuda=0}sp=0}
  if(tx!==null&&sp>0&&STAT.length&&(p.st==='cross'||p.st==='jay'||p.st==='corner'||p.st==='walk'&&!(p.w&&p.w.ob))){const q=ocol(p,tx,tz);if(q){tx=q.x;tz=q.z}}
  if(tx!==null&&sp>0){const d=Math.hypot(tx-p.x,tz-p.z);if(d>.02){const m=Math.min(d,sp*(d>1.2&&p.st!=='pereche'?1.5:1)*dt);p.x+=(tx-p.x)/d*m;p.z+=(tz-p.z)/d*m;if(p.st!=='pereche'||d>.8)p.a+=wrap(Math.atan2(tx-p.x,tz-p.z)-p.a)*Math.min(1,dt*7)}}
  p.sp=sp;p.t+=dt*sp*4.6;p.mv=(p.mv||0)+((sp>0?1:0)-(p.mv||0))*Math.min(1,dt*8);
  if(!pedCar(p,dt,cs))pedMasini(p);
 }
}
const PM=new THREE.Matrix4(),PB=new THREE.Matrix4(),PX=new THREE.Matrix4();
/* ---------- semafoare și indicatoare de cedare ---------- */
let sigLamps=null,sigList=[];
function makeSignals(){sigList=[];for(const l of net.lanes)if(l.to.sig){const e=l.end,o=l.W/2-(l.e.w.r.one?0:l.W/4)+.7;sigList.push({l,x:e.x-e.dz*o,z:e.z+e.dx*o,a:Math.atan2(-e.dx,-e.dz)})}
 for(const k of net.crosses)if(k.sem)for(const e of[1,-1]){const dx=k.d.x*e,dz=k.d.z*e,o=k.W/2+.7;sigList.push({k,x:k.x-dx*2.6-dz*o,z:k.z-dz*2.6+dx*o,a:Math.atan2(-dx,-dz)})}
 sigLamps=null;for(const q of sigList)addPole({x:q.x,z:q.z,r:.07});if(!sigList.length)return;instances(new THREE.CylinderGeometry(.05,.06,3.4,8),'#4c5055',sigList,o=>o.position.y=1.7);const bx=new THREE.BoxGeometry(.32,.95,.22);bx.translate(0,3,0);instances(bx,'#15171a',sigList,()=>{});
 sigLamps=new THREE.InstancedMesh(new THREE.CircleGeometry(.105,18),atm(new THREE.MeshBasicMaterial({color:0xffffff}),'none'),sigList.length*3);sigLamps.frustumCulled=false;sigList.forEach((s,i)=>{for(let k=0;k<3;k++){const o=new THREE.Object3D();o.position.set(s.x+Math.sin(s.a)*.12,3.3-k*.3+G(s.x,s.z),s.z+Math.cos(s.a)*.12);o.rotation.y=s.a;o.updateMatrix();sigLamps.setMatrixAt(i*3+k,o.matrix);sigLamps.setColorAt(i*3+k,new THREE.Color(0,0,0))}});scene.add(sigLamps)}
const LC=[[1,.04,.03],[1,.6,.05],[.05,.95,.3]];
function drawSignals(){if(!sigLamps)return;const c=new THREE.Color();sigList.forEach((s,i)=>{const g=s.k?s.k.q.s:signal(s.l),on=g===0?2:g===1?1:0;for(let k=0;k<3;k++){const m=k===on?1:.07;sigLamps.setColorAt(i*3+k,c.setRGB(LC[k][0]*m,LC[k][1]*m,LC[k][2]*m))}});sigLamps.instanceColor.needsUpdate=true}

/* ================= ȘCOALA DE ȘOFERI ================= */
const newExam=()=>({p:0,km:0,list:[],over:false,cd:{},ov:0,side:0,walk:0,wrong:0,near:0,node:null,minV:9,sigT:{L:-9,R:-9}});
function fault(text,pts){
 if(!opts.rules){offence(text);return}if(EXZ.on&&EXZ.m&&EXZ.m.st&&/contrasens|[Nn]esemnaliz|trotuar|sens interzis|carosabil/.test(text)&&EXZ.m.k!=='opreste')return;if(!exam||exam.over||!car)return;const t=clock;if(exam.cd[text]&&t-exam.cd[text]<7)return;exam.cd[text]=t;exam.p+=pts;exam.list.unshift({text,pts,t});explain(text);burst(700,.35,.16,'bandpass');
 const d=document.createElement('div');d.textContent=opts.expl?'−'+pts+' puncte':'−'+pts+'  '+text;d.className=pts>=21?'big':'';$('toasts').prepend(d);setTimeout(()=>d.remove(),5200);
 if(exam.p>=21)endExam(false);showExam();
}
function showExam(){$('exam').hidden=!opts.rules;if(!opts.rules||!exam)return;$('exam').firstElementChild.textContent='Penalizare: '+exam.p+' din 21';$('exam').lastElementChild.textContent=(EXZ.on?'Proba '+Math.min(EXZ.i+1,EXZ.L.length)+' din '+EXZ.L.length:exam.km.toFixed(1).replace('.',',')+' km din 3');$('exam').className='box'+(exam.p>=12?' warn':'')}
function endExam(ok){const nm=exam.nm;if(EXZ.on)exzGata();exam.over=true;MOD.hold=1;const b=$('result');b.hidden=false;b.querySelector('h2').textContent=ok?'ADMIS ✔':'RESPINS';b.querySelector('h2').className=ok?'ok':'no';b.querySelector('p').textContent=ok?(nm!==undefined?nm+(nm===1?' manevră reușită':' manevre reușite')+' din 7, ':'3 km parcurși, ')+exam.p+' puncte de penalizare.':exam.p+' puncte de penalizare (limita este 21).';
 const u=b.querySelector('ul');u.textContent='';for(const f of exam.list.slice(0,4)){const li=document.createElement('li');li.textContent=f.text+' – '+f.pts+' puncte. '+(opts.expl?why(f.text):'');u.append(li)}$('again2').hidden=false;$('again2').textContent='Probă nouă';$('free').textContent='Continuare fără probă';$('redo2').hidden=ok||!exam.redo;$('expl').hidden=true}
function startExam(){MOD.hold=0;exam=newExam();HIST=[];$('expl').hidden=true;$('result').hidden=true;$('toasts').textContent='';if(opts.exv==='examen'&&opts.rules&&net&&car)exzStart();else exzGata();showExam()}
/* o mașină cu prioritate a trebuit să frâneze din cauza jucătorului */
function forcedBrake(o){if(!exam||!exam.node||!exam.lane)return;const n=exam.node,l=o.path.lane?o.path:o.path.a;if(l.to!==n||l===exam.lane)return;const c=o.path.lane?o.conn:o.path;if(n.sig?signal(l)===0&&signal(exam.lane)===2:hasPriority(exam.lane,exam.turn,l,c))fault('Neacordarea priorității de trecere unui vehicul',21)}
function rulesStep(dt){
 const c=car,v=Math.hypot(c.vx,c.vz),r=roadAt(c),lim=vnLim(c,r&&r.d<1?r.s.limit||50:50);c.limit=lim;if(!exam)return;const x=exam;if(!opts.rules&&!opts.pol||c.sink)return;
 const hx=Math.sin(c.a),hz=Math.cos(c.a);
 if(v*3.6>lim+4){x.ov+=dt;if(x.ov>1.2){fault('Depășirea vitezei legale ('+lim+' km/h)',9);x.ov=-6}}else x.ov=Math.min(x.ov+dt,0);
 // semnalizare folosită recent
 if(blinkP<0)x.sigT.R=clock;if(blinkP>0)x.sigT.L=clock;
 // intersecții
 let n=null;for(const q of at(net.ngrid,c)){const d=Math.hypot(q.p.x-c.x,q.p.z-c.z);if(d<q.R+.8){n=q;break}}
 if(!x.node){let A=null;for(const q of at(net.ngrid,c)){const l=Math.hypot(q.p.x-c.x,q.p.z-c.z);if(l<q.R+11&&(q.p.x-c.x)*hx+(q.p.z-c.z)*hz>0){A=q;break}}if(A!==x.app){x.app=A;x.minV=9;x.appLane=null}if(A){x.minV=Math.min(x.minV,v);const l=playerLane(A);if(l)x.appLane=l}}
 if(n&&!x.node){x.node=n;x.lane=x.app===n?x.appLane:playerLane(n);x.h0=c.a;x.turn=null;x.sigIn={L:clock-x.sigT.L<4,R:clock-x.sigT.R<4};
  if(x.lane&&v>1){if(n.sig&&signal(x.lane)===2)fault('Trecerea pe culoarea roșie a semaforului',21);else if(x.lane.sign==='stop'&&x.minV>.9)fault('Neoprirea la indicatorul STOP',9)}}
 if(x.node){const h=wrap(c.a-x.h0);x.turn={ang:h};if(clock-x.sigT.L<.2)x.sigIn.L=true;if(clock-x.sigT.R<.2)x.sigIn.R=true;
  if(Math.hypot(x.node.p.x-c.x,x.node.p.z-c.z)>x.node.R+2.5){const ring=x.node.ring;if(!ring&&Math.abs(h)>.8&&Math.abs(h)<2.6&&v>1&&!(h>0?x.sigIn.L:x.sigIn.R))fault('Nesemnalizarea schimbării direcției de mers',6);
   if(ring&&x.lane&&x.lane.e.w.r.round&&r&&!r.s.round&&!x.sigIn.R)fault('Nesemnalizarea ieșirii din sensul giratoriu',6);x.node=null;x.lane=null;blinkOff(h)}}
 // banda și sensul
 if(r&&r.d<0&&!x.node&&!n&&v>2){const s=r.s,l=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)||1,dx=(s.b.x-s.a.x)/l,dz=(s.b.z-s.a.z)/l,al=dx*hx+dz*hz,sg=c.fwd>0?Math.sign(al):0;
  if(s.oneway){x.wrong=al<-.6&&c.fwd>0?x.wrong+dt:0;if(x.wrong>.8){fault('Circulația în sens interzis',9);x.wrong=-8}}
  else if(sg&&Math.abs(al)>.8&&s.w>=5.2&&s.cls!=='service'&&(r.d+s.w/2)<(s.off*2+.6)){const lat=((c.x-r.q.x)*-dz+(c.z-r.q.z)*dx)*sg;x.side=lat<-.5?x.side+dt:Math.min(0,x.side+dt);if(x.side>2.2){fault('Folosirea incorectă a drumului: mers pe contrasens',6);x.side=-6}}}
 if(c.surfF&&c.surfR&&c.surfF.name==='trotuar'&&v>1.5&&!net.nodes.some(q=>q.arms.length===1&&Math.hypot(q.p.x-c.x,q.p.z-c.z)<12)){x.walk+=dt;if(x.walk>.5){fault('Circulația pe trotuar',6);x.walk=-5}}else x.walk=Math.min(0,x.walk+dt);
 // iarbă sau alt loc care nu e drum
 {const f=c.surfF&&c.surfR&&c.surfF.name==='iarbă'&&c.surfR.name==='iarbă';if(f&&v>1&&!net.nodes.some(q=>q.arms.length===1&&Math.hypot(q.p.x-c.x,q.p.z-c.z)<12)){x.off=(x.off||0)+dt;if(x.off>.7){fault('Părăsirea carosabilului',21);x.off=-6}}else x.off=Math.min(x.off||0,0)+(x.off<0?dt:0)}
 // treceri de pietoni
 for(const k of net.crosses){const dx=k.x-c.x,dz=k.z-c.z;if(Math.abs(dx)>8||Math.abs(dz)>8)continue;const al=dx*k.d.x+dz*k.d.z,la=-(dx*-k.d.z+dz*k.d.x);if(Math.abs(al)<2.6&&Math.abs(la)<k.W/2&&v>1.2)for(const p of k.peds)if(p.road&&p.st==='cross'){const to=p.cr.E==='A'?-1:1;if(p.lat*la>0||Math.abs(p.lat-la)<2.6||(la-p.lat)*to>0&&Math.abs(p.lat-la)<3.6)fault('Neacordarea priorității pietonilor la trecere',21)}}
 // distanța față de mașina din față
 let close=false;if(v>5)for(const o of npc){if(o.free||o.robot)continue;const l=toLocal(c,o);if(Math.abs(l.x)<1.2&&l.z>0&&l.z-o.t.hl-2.3<v*.55&&Math.cos(o.a-c.a)>.8)close=true}x.near=close?x.near+dt:Math.min(0,x.near+dt);if(x.near>2){fault('Nepăstrarea distanței față de vehiculul din față',9);x.near=-6}
 // verdictul vine la urmă, după toate abaterile din acest pas
 if(!x.over&&opts.rules){if(c.fwd>0&&r&&r.d<0)x.km+=v*dt/1000;if(x.km>=3&&x.p<21&&!EXZ.on)endExam(true)}
 showExam();
}
/* semnalizatoare jucător: +1 stânga, -1 dreapta */
let blinkP=0,tick=0,HAZ=0;
/* ================= LUMINI =================
   Seara, noaptea și pe vreme rea se aprind singure. L le aprinde sau le stinge, Z pune și scoate faza lungă. */
const LUM={m:null,f:0,k:'',t:0,j:0};
function lumOn(){const k=hourNow()+'/'+(opts.vreme|0);if(k!==LUM.k){LUM.k=k;LUM.m=null}return LUM.m===null?hourNow()!=='zi'||opts.vreme>0:LUM.m}
function lumBt(){const b=$('lumb');if(b)b.className=LUM.f||lumOn()?'on':''}
function lumZ(){LUM.f=LUM.f?0:1;burst(LUM.f?1700:1500,.2,.02);lumBt()}
function lumL(){if(LUM.f){LUM.f=0;LUM.m=false}else LUM.m=!lumOn();burst(1900,.25,.03);lumBt()}
/* butonul de pe ecran: scurtă, lungă, stins */
function lumC(){if(LUM.f){LUM.f=0;LUM.m=false}else if(lumOn())LUM.f=1;else LUM.m=true;burst(1900,.25,.03);lumBt()}
function avarii(v){HAZ=v===undefined?HAZ?0:1:v;burst(1900,.25,.03);const b=$('hazb');if(b)b.className=HAZ?'on':''}
/* ================= VITEZĂ CONSTANTĂ =================
   V o pornește la viteza de acum. Accelerația trece peste ea, apoi viteza revine; frâna o oprește. Nu frânează singură. */
const CC={on:0,v:0,i:0};
function ccSet(){if(CC.on){CC.on=0;note('Viteză constantă oprită');return}const v=car.fwd;if(v<4||car.dead||car.sink)return note('Viteza constantă se pornește de la 15 km/h în sus');CC.on=1;CC.v=v;CC.i=clamp(car.gas,.05,.6);note('Viteză constantă: '+Math.round(v*3.6)+' km/h. Frâna o oprește')}
function ccStep(i){if(!CC.on)return i;if(i.back||i.hand||car.dead||car.sink||car.fwd<2||COP.st==='walk'){CC.on=0;note('Viteză constantă oprită');return i}if(i.gas>.3)return i;const e=CC.v-car.fwd;CC.i=clamp(CC.i+e*.004,0,1);i.gas=clamp(CC.i+e*.22,0,1);if(i.gas<.03)i.gas=0;return i}

function setBlink(d){blinkP=blinkP===d?0:d}
function blinkOff(h){if(blinkP&&Math.sign(h)===blinkP&&Math.abs(h)>.6)blinkP=0}
function lifeStep(dt,faraDesen){clock+=dt;semStep(dt);npcStep(dt);copsStep(dt);salStep(dt);accStep(dt);vnStep(dt);curStep(dt);rapStep(dt);fugStep(dt);noiStep(dt);for(const o of parked)if(o.free){o.freeT+=dt;freeStep(o,dt)}npcAtinge(dt);descurca(dt);separate();pedStep(dt);viataStep(dt);lesaStep(dt);rulesStep(dt);histStep(dt);modStep(dt);if(blinkP){const p=Math.floor(clock*2.5);if(p!==tick){tick=p;burst(p%2?2600:1900,.12,.03,'highpass')}}if(!faraDesen)lifeDraw()}
function lifeDraw(){furtunDraw();drawVehicles();copDraw();salDraw();accDraw();busDraw();curDraw();drawPeds();drawDogs();drawSignals()}
function beep(D){if(!au)return;const t=au.x.currentTime,g=au.x.createGain();g.gain.value=.14*Math.max(.1,1-D/40);g.gain.setTargetAtTime(0,t+.35,.03);g.connect(au.out);for(const f of[370,466]){const o=au.x.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(g);o.start();o.stop(t+.6)}}

/* ================= BORDUL =================
   Două variante, cu aceleași martori: digital și cu ace. A treia e viteza simplă. Tasta B trece de la una la alta. */
const BORD=['dig','ace','sim'];
function bordNou(v){opts.bord=v||BORD[(BORD.indexOf(opts.bord)+1)%3];opts.dash=opts.bord!=='sim';BD.st=null;BD.t0=performance.now();applyOpts();document.querySelectorAll('#bordS button').forEach(b=>b.className=b.dataset.v===opts.bord?'on':'')}
const BD={st:null,k:'',t0:0,r:0,v:0};
/* martorii: pictogramă, culoare, când se aprinde */
const MART=[
 ['ulei','#ff4b3a',c=>c.engine<.4||c.dead,g=>{g.beginPath();g.moveTo(-8,-1);g.lineTo(-3,-1);g.lineTo(0,-4);g.lineTo(3,-1);g.lineTo(9,-4);g.lineTo(5,5);g.lineTo(-5,5);g.closePath();g.stroke();g.beginPath();g.arc(9.5,1,1,0,7);g.fill()}],
 ['motor','#ffb020',c=>c.engine<.8||c.health<.6,g=>{g.beginPath();for(const[x,y]of[[-7,-2],[-4,-2],[-4,-5],[3,-5],[3,-3],[6,-3],[6,-1],[8,-1],[8,4],[6,4],[4,6],[-4,6],[-5,3],[-7,3]])g.lineTo(x,y);g.closePath();g.stroke();g.beginPath();g.moveTo(-3,-7.5);g.lineTo(2,-7.5);g.moveTo(-.5,-7.5);g.lineTo(-.5,-5);g.stroke()}],
 ['roata','#ffb020',c=>!!c.pana||!!c.rez||c.lost>0,g=>{g.beginPath();g.arc(0,-.5,6.4,2.5,.64);g.stroke();g.beginPath();g.moveTo(-6,4.5);g.lineTo(6,4.5);g.stroke();g.fillRect(-.8,-4.5,1.6,5);g.fillRect(-.8,1.6,1.6,1.6)}],
 ['comb','#ffb020',()=>viu()&&FUEL()<=.12,g=>{if(EVC()){g.strokeRect(-7,-4,13,8);g.fillRect(6,-2,2,4);g.fillRect(-5,-2,3,4);return}g.strokeRect(-6,-7,7.5,13);g.fillRect(-4.2,-5,4,3.4);g.beginPath();g.moveTo(1.5,-1);g.lineTo(4,0);g.lineTo(4,4);g.quadraticCurveTo(5.6,6,7,4);g.lineTo(7,-3);g.lineTo(4.4,-5.6);g.stroke();g.beginPath();g.moveTo(-7.4,6.4);g.lineTo(3,6.4);g.stroke()}],
 ['avarii','#ff4b3a',(c,f)=>(HAZ||c.dead)&&f,g=>{for(const r of[8.5,4.6]){g.beginPath();for(let i=0;i<3;i++){const a=i*2.0944-1.5708;g.lineTo(Math.cos(a)*r,Math.sin(a)*r+1.6)}g.closePath();g.stroke()}}],
 ['frana','#ff4b3a',c=>!!keys.brake||c.sink||VN.pk&&VN.pk.bl,g=>{g.beginPath();g.arc(0,0,5.6,0,7);g.stroke();for(const s of[1,-1]){g.beginPath();g.arc(0,0,8.6,s>0?-.8:2.34,s>0?.8:3.94);g.stroke()}g.font='800 8.5px system-ui';g.fillText('P',0,.6)}],
 ['faruri','#49d17a',()=>lumOn()&&!LUM.f,g=>{g.beginPath();g.moveTo(0,-5.5);g.quadraticCurveTo(8,-5,8,0);g.quadraticCurveTo(8,5,0,5.5);g.closePath();g.stroke();for(const y of[-4,0,4]){g.beginPath();g.moveTo(-2.4,y);g.lineTo(-8,y+1.6);g.stroke()}}],
 ['faza','#4aa0ff',()=>!!LUM.f,g=>{g.beginPath();g.moveTo(0,-5.5);g.quadraticCurveTo(8,-5,8,0);g.quadraticCurveTo(8,5,0,5.5);g.closePath();g.stroke();for(const y of[-4,0,4]){g.beginPath();g.moveTo(-2.4,y);g.lineTo(-8.4,y);g.stroke()}}],
 ['gheata','#59b7ff',()=>ICE,g=>{for(let i=0;i<3;i++){const a=i*1.047;g.beginPath();g.moveTo(-Math.cos(a)*7.5,-Math.sin(a)*7.5);g.lineTo(Math.cos(a)*7.5,Math.sin(a)*7.5);g.stroke()}g.beginPath();g.arc(0,0,3,0,7);g.stroke()}],
 ['tempomat','#49d17a',()=>CC.on,g=>{g.beginPath();g.arc(0,1,7,2.6,.54);g.stroke();g.beginPath();g.moveTo(0,1);g.lineTo(4,-3.4);g.stroke();g.beginPath();g.moveTo(-9,-6);g.lineTo(-4.6,-4.4);g.stroke()}]];
function martori(g,x,y,dx,c,f,sc){const all=performance.now()-BD.t0<1100;MART.forEach(([n,col,on,ic],i)=>{const a=all||on(c,f);g.save();g.translate(x+i*dx,y);g.scale(sc||1,sc||1);g.lineWidth=1.5;g.lineJoin=g.lineCap='round';g.strokeStyle=g.fillStyle=a?col:'rgba(150,170,190,.16)';if(a){g.shadowColor=col;g.shadowBlur=7}ic(g);g.restore()})}
function drawDash(){const cv=$('dash');if(cv.hidden)return;const W=380,Hh=190,g=cv.getContext('2d'),c=car,ms=performance.now(),f=ms%800<420,ev=EVC(),vk=Math.hypot(c.vx,c.vz)*3.6,vm=(CARS[carKey()]||{}).vm||180,mx=vm>235?280:vm>195?240:200;
 BD.v+=(vk-BD.v)*.45;const rp=ev?clamp(Math.abs(c.gas)*7000*(c.dead?0:1),0,7000):c.dead?0:c.rpm;BD.r+=(rp-BD.r)*.4;const k=opts.bord+mx+(ev?'e':'');if(k!==BD.k||!BD.st){BD.k=k;BD.st=document.createElement('canvas');BD.st.width=W*2;BD.st.height=Hh*2;const q=BD.st.getContext('2d');q.scale(2,2);(opts.bord==='ace'?aceFix:digFix)(q,W,Hh,mx,ev)}
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,W,Hh);g.drawImage(BD.st,0,0,W,Hh);g.textAlign='center';g.textBaseline='middle';
 const sm=(x,y,s,on)=>{g.beginPath();g.moveTo(x-s*9,y);g.lineTo(x+s*1,y-8);g.lineTo(x+s*1,y-3.6);g.lineTo(x+s*9,y-3.6);g.lineTo(x+s*9,y+3.6);g.lineTo(x+s*1,y+3.6);g.lineTo(x+s*1,y+8);g.closePath();g.fillStyle=on?'#3fe070':'rgba(150,170,190,.16)';if(on){g.shadowColor='#3fe070';g.shadowBlur=9}g.fill();g.shadowBlur=0},st=(blinkP>0||c.dead||HAZ)&&f,dr=(blinkP<0||c.dead||HAZ)&&f,lim=c.limit||50,V=viu(),fu=V?FUEL():1,km=Math.round(fu*125),pe=vk>lim+5,gear=c.rev?'R':vk<1&&!c.gas?ev?'P':'N':ev?'D':c.gear;
 const semn=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=pe?'#ffd9d5':'#fff';g.fill();g.lineWidth=r*.24;g.strokeStyle='#d31f1f';g.beginPath();g.arc(x,y,r*.87,0,7);g.stroke();g.fillStyle='#111';g.font='800 '+Math.round(r*.92)+'px system-ui';g.fillText(lim,x,y+.5)};
 const comb=(x,y,w)=>{const L=fu<=.12;g.fillStyle='rgba(150,170,190,.18)';g.fillRect(x,y,w,5);g.fillStyle=L?'#ffb020':ev?'#45c8ff':'#e8eef4';g.fillRect(x,y,w*fu,5);g.fillStyle=L?'#ffb020':'#9fb0c3';g.font='600 11px system-ui';g.textAlign='left';g.fillText(ev?Math.round(fu*100)+'%':(Math.round(fu*50))+' l',x,y+15);g.textAlign='right';g.fillText(V?km+' km':'',x+w,y+15);g.textAlign='center'};
 const san=(x,y,w)=>{const h=c.health;if(h>.985)return;g.fillStyle='rgba(150,170,190,.18)';g.fillRect(x,y,w,3);g.fillStyle=h>.6?'#59c36a':h>.3?'#e8a83c':'#f0533c';g.fillRect(x,y,w*h,3)};
 if(opts.bord==='ace'){const ac=(X,Y,R,v)=>{const a=Math.PI*(.75+1.5*clamp(v,0,1)),C1=Math.cos(a),S1=Math.sin(a);g.save();g.shadowColor='rgba(255,70,50,.75)';g.shadowBlur=8;g.beginPath();g.moveTo(X-C1*13-S1*2.4,Y-S1*13+C1*2.4);g.lineTo(X+C1*(R-13),Y+S1*(R-13));g.lineTo(X-C1*13+S1*2.4,Y-S1*13-C1*2.4);g.closePath();g.fillStyle='#ff4633';g.fill();g.restore();const q=g.createRadialGradient(X-2,Y-3,1,X,Y,10);q.addColorStop(0,'#5a6470');q.addColorStop(1,'#14181d');g.beginPath();g.arc(X,Y,9.5,0,7);g.fillStyle=q;g.fill()};
  ac(84,84,71,BD.v/mx);ac(296,84,71,BD.r/7000);g.fillStyle=pe?'#ff7a68':'#fff';g.font='700 25px system-ui';g.fillText(Math.round(vk),84,119);g.fillStyle='#fff';g.font='700 25px system-ui';g.fillText(gear,296,119);
  sm(174,20,1,st);sm(206,20,-1,dr);semn(190,54,16);g.fillStyle='#49d17a';g.font='700 11px system-ui';if(CC.on)g.fillText('▸ '+Math.round(CC.v*3.6),190,80);if(V){const L=fu<=.12;g.fillStyle='rgba(150,170,190,.18)';g.fillRect(168,94,44,5);g.fillStyle=L?'#ffb020':ev?'#45c8ff':'#e8eef4';g.fillRect(168,94,44*fu,5);g.fillStyle=L?'#ffb020':'#c3cfdb';g.font='600 12px system-ui';g.fillText(ev?Math.round(fu*100)+'%':Math.round(fu*50)+' l',190,110);g.fillText(km+' km',190,125)}san(168,140,44);martori(g,42,176,37,c,f,.95)}
 else{const R=clamp(BD.r/7000,0,1),n=44;for(let i=0;i<n;i++){const u=i/(n-1),on=u<=R+.001,x=24+u*(W-48),y=36-Math.sin(u*Math.PI)*14,h=10+4*Math.sin(u*Math.PI);g.fillStyle=on?u>.84&&!ev?'#ff4b3a':ev?'#45c8ff':u>.7?'#ffb020':'#e8eef4':'rgba(150,170,190,.15)';g.fillRect(x-2.4,y,4.8,h)}
  g.fillStyle=pe?'#ff7a68':'#fff';g.font='700 70px system-ui';g.fillText(Math.round(vk),W/2,92);g.fillStyle='#9fb0c3';g.font='600 13px system-ui';g.fillText('km/h',W/2,133);sm(W/2-86,92,1,st);sm(W/2+86,92,-1,dr);
  g.fillStyle='rgba(150,170,190,.13)';g.beginPath();g.roundRect?g.roundRect(24,66,46,50,10):g.rect(24,66,46,50);g.fill();g.fillStyle='#fff';g.font='700 31px system-ui';g.fillText(gear,47,92);semn(W-48,91,22);
  if(CC.on){g.fillStyle='#49d17a';g.font='700 13px system-ui';g.fillText('V '+Math.round(CC.v*3.6),W-48,126)}if(V)comb(24,130,86);san(W-110,140,86);martori(g,44,171,36.5,c,f,.95)}}
function digFix(q,W,Hh){const r=(x,y,w,h,k)=>{q.beginPath();q.roundRect?q.roundRect(x,y,w,h,k):q.rect(x,y,w,h)},g=q.createLinearGradient(0,0,0,Hh);g.addColorStop(0,'rgba(17,23,31,.94)');g.addColorStop(1,'rgba(7,10,14,.94)');r(0,0,W,Hh,26);q.fillStyle=g;q.fill();r(.75,.75,W-1.5,Hh-1.5,25);q.strokeStyle='rgba(150,175,200,.22)';q.lineWidth=1.5;q.stroke();q.fillStyle='rgba(150,170,190,.10)';q.fillRect(24,154,W-48,1)}
function aceFix(q,W,Hh,mx,ev){const g=q.createLinearGradient(0,0,0,Hh);g.addColorStop(0,'rgba(20,25,32,.95)');g.addColorStop(1,'rgba(7,10,14,.95)');q.beginPath();q.roundRect?q.roundRect(0,0,W,Hh,34):q.rect(0,0,W,Hh);q.fillStyle=g;q.fill();q.textAlign='center';q.textBaseline='middle';
 const cad=(X,Y,R,max,pas,mare,nr,div,rosu)=>{const b=q.createLinearGradient(X-R,Y-R,X+R,Y+R);b.addColorStop(0,'#8a95a1');b.addColorStop(.5,'#2a3038');b.addColorStop(1,'#79838f');q.beginPath();q.arc(X,Y,R+3,0,7);q.fillStyle=b;q.fill();const d=q.createRadialGradient(X,Y,R*.2,X,Y,R);d.addColorStop(0,'#1a2028');d.addColorStop(1,'#080b0f');q.beginPath();q.arc(X,Y,R,0,7);q.fillStyle=d;q.fill();const at=v=>Math.PI*(.75+1.5*v/max);if(rosu<max){q.beginPath();q.arc(X,Y,R-5,at(rosu),at(max));q.lineWidth=5;q.strokeStyle='#d23527';q.stroke()}
  for(let s=0;s<=max+.01;s+=pas){const a=at(s),m=Math.abs(s/mare-Math.round(s/mare))<.01,r=R-(m?15:9);q.beginPath();q.moveTo(X+Math.cos(a)*r,Y+Math.sin(a)*r);q.lineTo(X+Math.cos(a)*(R-3),Y+Math.sin(a)*(R-3));q.lineWidth=m?2.4:1.1;q.strokeStyle=m?'#fff':'#8fa0b2';q.stroke();if(Math.abs(s/nr-Math.round(s/nr))<.01){q.fillStyle='#eef3f8';q.font='600 12px system-ui';q.fillText(Math.round(s/div),X+Math.cos(a)*(R-26),Y+Math.sin(a)*(R-26))}}};
 cad(84,84,71,mx,10,20,mx>200?40:20,1,1e9);if(ev)cad(296,84,71,100,5,10,20,1,1e9);else cad(296,84,71,7000,500,1000,1000,1000,5800);q.fillStyle='#93a3b5';q.font='600 10.5px system-ui';q.fillText('km/h',84,136);q.fillText(ev?'putere %':'x1000 rot/min',296,60)}

/* ---------- fum, cioburi, urme de cauciuc ---------- */
let fx,skid;
function makeFx(){
 const N=700,g=new THREE.BufferGeometry(),a=(n,k)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(N*k),k));a('position',3);a('col',4);a('size',1);
 const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},
  vertexShader:'attribute vec4 col;attribute float size;varying vec4 c;varying float hard;uniform float h;void main(){c=col;hard=step(size,.1);vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=size*h/max(.1,-p.z);gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec4 c;varying float hard;void main(){float d=length(gl_PointCoord-.5)*2.;float a=mix(smoothstep(1.,.0,d),1.,hard)*c.a;if(a<.01)discard;a*=.55+.45*sin(gl_PointCoord.x*9.+c.r*20.)*sin(gl_PointCoord.y*8.+a*5.);gl_FragColor=vec4(c.rgb,a);\n#include <encodings_fragment>\n}'}));
 m.frustumCulled=false;scene.add(m);fx={m,N,i:0,p:Array.from({length:N},()=>({t:0}))};
}
function emit(o){o.b=groundY(o.x,o.z,car?car.gy+1:0);o.y+=o.b;fx.p[fx.i]=o;fx.i=(fx.i+1)%fx.N}
function puff(x,y,z,s,c,life){emit({x,y,z,vx:(Math.random()-.5)*.7,vy:.35+Math.random()*.6,vz:(Math.random()-.5)*.7,s,c,t:life,l:life,grow:1.5,a:.42})}
/* cioburile și bucățile mici sunt piese 3D care cad, sar și rămân pe asfalt; scânteile sunt dâre subțiri */
let shards=null,streaks=null;
function makeBits(){
 const g=new THREE.BufferGeometry(),v=[[-.5,0,-.35],[.55,0,-.2],[-.05,0,.6],[0,.16,0]],f=[[0,2,1],[0,1,3],[1,2,3],[2,0,3]];g.setAttribute('position',new THREE.Float32BufferAttribute(f.flat().flatMap(i=>v[i]),3));g.computeVertexNormals();
 const m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.22,metalness:.35,envMap:environment(),side:THREE.DoubleSide}),500),z=new THREE.Matrix4().makeScale(0,0,0);
 for(let i=0;i<500;i++){m.setMatrixAt(i,z);m.setColorAt(i,new THREE.Color(1,1,1))}m.frustumCulled=false;scene.add(m);shards={m,i:0,p:Array.from({length:500},()=>({t:0}))};
 const b=new THREE.BoxGeometry(.012,.012,1),k=new THREE.InstancedMesh(b,atm(new THREE.MeshBasicMaterial({color:C('#ffb347'),transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}),'none'),120);for(let i=0;i<120;i++)k.setMatrixAt(i,z);k.frustumCulled=false;scene.add(k);streaks={m:k,i:0,p:Array.from({length:120},()=>({t:0}))};
}
function spark(x,y,z,vx,vy,vz,c){
 const g0=groundY(x,z,car?car.gy+1:0);y+=g0;
 if(c[0]>.95){streaks.p[streaks.i]={x,y,z,vx:vx*1.6,vy:vy*1.2,vz:vz*1.6,g0,t:.25+Math.random()*.4};streaks.i=(streaks.i+1)%120;return}
 const gl=c[0]>.6,s=gl?.018+Math.random()*.03:.03+Math.random()*Math.random()*.11,i=shards.i;shards.p[i]={g0,x,y,z,vx,vy,vz,s,a:Math.random()*6,b:Math.random()*6,wa:(Math.random()-.5)*22,wb:(Math.random()-.5)*22,t:9+Math.random()*6,sy:gl?.7:.35+Math.random()};
 const q=gl?C('#a9c4cc'):C(Math.random()>.45?paintHex():'#15161a');shards.m.setColorAt(i,q);shards.m.instanceColor.needsUpdate=true;shards.i=(i+1)%500;
}
function bitsStep(dt){
 const D=new THREE.Object3D();let ch=false;
 shards.p.forEach((p,i)=>{if(p.t<=0||p.z===undefined)return;p.t-=dt;if(!p.rest){p.vy-=9.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.a+=p.wa*dt;p.b+=p.wb*dt;if(p.y<.015+p.g0){p.y=.015+p.g0;if(p.vy<-1.2){p.vy*=-.28;p.vx*=.55;p.vz*=.55;p.wa*=.5;p.wb*=.5}else{p.rest=true;p.a=0;p.b=0}}}else if(p.t>.6&&p.done)return;
  D.position.set(p.x,p.y,p.z);D.rotation.set(p.a,p.wa,p.b);const k=p.s*Math.min(1,p.t*2);D.scale.set(k,k*p.sy,k);D.updateMatrix();shards.m.setMatrixAt(i,D.matrix);p.done=p.rest;ch=true});
 if(ch)shards.m.instanceMatrix.needsUpdate=true;
 ch=false;streaks.p.forEach((p,i)=>{if(!(p.t>0))return;p.t-=dt;p.vy-=9.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.02+p.g0){p.y=.02+p.g0;p.vy*=-.4}const v=Math.hypot(p.vx,p.vy,p.vz);D.position.set(p.x,p.y,p.z);D.scale.set(1,1,p.t>0?Math.min(.35,v*.028):0);D.lookAt(p.x+p.vx,p.y+p.vy,p.z+p.vz);D.updateMatrix();streaks.m.setMatrixAt(i,D.matrix);ch=true});if(ch)streaks.m.instanceMatrix.needsUpdate=true;
}
function splash(k){const c=car;splashSound();for(let i=0;i<90;i++){const a=Math.random()*6.3,r=1+Math.random();emit({x:c.x+Math.sin(a)*r,y:.1,z:c.z+Math.cos(a)*r,vx:Math.sin(a)*3*k+c.vx*.3,vy:2+Math.random()*4.5*k,vz:Math.cos(a)*3*k+c.vz*.3,s:.16+Math.random()*.3,c:[.8,.88,.92],t:1.3,l:1.3,g:9.8,a:.75,wet:1})}}
function fxStep(dt){
 bitsStep(dt);
 const A=fx.m.geometry.attributes;
 fx.p.forEach((p,i)=>{
  if(p.t>0){p.t-=dt;if(p.g){p.vy-=p.g*dt;if(p.y<.03+p.b&&p.vy<0){if(p.wet)p.t=0;p.vy*=-.25;p.vx*=.5;p.vz*=.5;p.y=.03+p.b}}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.grow)p.s+=p.grow*dt}
  const on=p.t>0;A.position.setXYZ(i,p.x||0,on?p.y:-50,p.z||0);A.size.setX(i,on?p.s:0);
  if(on)A.col.setXYZW(i,p.c[0],p.c[1],p.c[2],p.a*Math.min(1,p.t/p.l*(p.g?3:1)))});
 for(const k in A)A[k].needsUpdate=true;fx.m.material.uniforms.h.value=innerHeight*renderer.getPixelRatio()*.9;
}
function makeSkids(){
 const N=900,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*18),3));
 const m=new THREE.Mesh(g,atm(new THREE.MeshBasicMaterial({color:0x0a0a0a,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide}),'none'));
 m.frustumCulled=false;m.renderOrder=-5;scene.add(m);skid={m,N,i:0,last:[]};
}
function skidAt(k,p,on){
 const l=skid.last[k];if(!on){skid.last[k]=null;return}
 if(!l){skid.last[k]=p;return}
 const dx=p.x-l.x,dz=p.z-l.z,d=Math.hypot(dx,dz);if(d<.25)return;if(d>3){skid.last[k]=p;return}
 const nx=-dz/d*.1,nz=dx/d*.1,y=.012+(car?car.gy:0),a=skid.m.geometry.attributes.position;
 a.array.set([l.x+nx,y,l.z+nz,p.x+nx,y,p.z+nz,p.x-nx,y,p.z-nz,l.x+nx,y,l.z+nz,p.x-nx,y,p.z-nz,l.x-nx,y,l.z-nz],skid.i*18);
 a.needsUpdate=true;skid.i=(skid.i+1)%skid.N;skid.last[k]=p;
}
function effects(c,dt){
 wheels.forEach((w,i)=>{if(w.off)return;const s=w.front?c.slipF:c.slipR,p=toWorld(c,{x:w.pivot.position.x,z:w.pivot.position.z}),su=w.front?c.surfF:c.surfR;
  skidAt(i,p,s>.3&&su.name!=='apă'&&su.name!=='prundiș');
  if((GRIP<1||ICE)&&Math.abs(c.fwd)>6&&Math.random()<dt*Math.min(20,Math.abs(c.fwd))){const n=hourNow()==='noapte'?.25:ICE?.92:.66;emit({x:p.x,y:.12,z:p.z,vx:c.vx*.25+(Math.random()-.5),vy:.7+Math.random()*1.1,vz:c.vz*.25+(Math.random()-.5),s:.3,c:[n,n,n],t:.5,l:.5,grow:1.6,a:.16})}
  else if(s>.45&&Math.random()<dt*26)puff(p.x,.15,p.z,.35,su.rough>.5?[.42,.34,.24]:[.72,.72,.74],1.1);
  else if(su.name==='apă'){const v=Math.abs(c.fwd);if(v>1&&Math.random()<dt*Math.min(60,8+v*7)){const q=w.x*(.6+Math.random()*1.4)*Math.min(2.2,.4+v*.16);emit({x:p.x,y:.02,z:p.z,vx:c.vx*.25+Math.cos(c.a)*q,vy:.7+Math.random()*Math.min(3.4,.6+v*.24),vz:c.vz*.25-Math.sin(c.a)*q,s:.05+Math.random()*.10,c:[.80,.87,.90],t:.55,l:.55,g:9.8,a:.55,wet:1})}}
  else if(su.rough>.5&&Math.abs(c.fwd)>7&&Math.random()<dt*12)puff(p.x,.1,p.z,.3,[.45,.4,.28],.9)});
 const eng=()=>toWorld(c,{x:(Math.random()-.5)*.9,z:Math.max(.9,hull[0].z-.5)});
 if(c.engine<.75&&Math.random()<dt*(1-c.engine)*30){const p=eng(),g=c.engine<.35?.09:.75;puff(p.x,.8,p.z,.3,[g,g,g],2.4)}
 if(c.fire){for(let i=0;i<2;i++)if(Math.random()<dt*45){const p=eng();emit({x:p.x,y:.65+Math.random()*.25,z:p.z,vx:(Math.random()-.5)*.5,vy:1.3+Math.random()*1.4,vz:(Math.random()-.5)*.5,s:.3+Math.random()*.35,c:Math.random()>.4?[1,.32,.03]:[1,.62,.12],t:.55,l:.55,grow:-.35,a:.85})}}
 if(c.lost&&Math.abs(c.fwd)>3)for(const w of wheels)if(w.off&&Math.random()<dt*70){const p=toWorld(c,{x:w.base.x,z:w.base.z});spark(p.x,.06,p.z,(Math.random()-.5)*3-c.vx*.2,1+Math.random()*2.5,(Math.random()-.5)*3-c.vz*.2,[1,.7,.25])}
}

/* ---------- sunet ---------- */
let au=null;const vol=()=>.8*Math.pow(clamp(+opts.vol,0,10)/10,1.4);
/* motor cu 6 cilindri: fiecare explozie e un impuls gros, amortizat, plus puțin suflu de evacuare */
function engineLoop(x,rpm){
 const sr=x.sampleRate,cyc=120/rpm,N=12,n=Math.round(cyc*N*sr),b=x.createBuffer(1,n,sr),d=b.getChannelData(0),amp=[1,.82,.95,.88,1.05,.8];
 for(let c=0;c<N;c++)for(let k=0;k<6;k++){const t0=(c+k/6+(Math.random()-.5)*.012)*cyc,a=amp[k]*(.9+Math.random()*.2),i0=Math.round(t0*sr),L=Math.round(.075*sr);let y=0;
  for(let i=0;i<L;i++){const t=i/sr,e=Math.exp(-t*48);y+=((Math.random()*2-1)-y)*.12;d[((i0+i)%n+n)%n]+=a*(e*(Math.sin(6.2832*62*t)*1+Math.sin(6.2832*98*t+.6)*.62+Math.sin(6.2832*171*t+1.1)*.24)+y*Math.exp(-t*95)*.75)}}
 let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]/m*1.6)*.8;return b;
}
/* accident: bufnitură joasă, tablă care se îndoaie (multe lovituri mici, cu rezonanțe nearmonice), apoi cioburi */
function crashBuf(x,v){
 const sr=x.sampleRate,n=sr*2|0,b=x.createBuffer(1,n,sr),d=b.getChannelData(0),R=Math.random;
 let ph=0,lo=0;for(let i=0;i<sr*.5;i++){const t=i/sr;ph+=6.2832*(34+46*Math.exp(-t*16))/sr;lo+=((R()*2-1)-lo)*.05;d[i]+=Math.sin(ph)*Math.exp(-t*9)*1.15+lo*Math.exp(-t*13)*3.2}
 for(let k=0;k<44;k++){const t0=k?Math.pow(R(),1.9)*.62:0,a=(k?.1+R()*.26:.55)*Math.exp(-t0*2.6),i0=t0*sr|0,M=[0,1,2,3].map(()=>[150*Math.pow(9,R()),R()*6.28,26+R()*46,.5+R()*.5]);let y=0;const c=.08+R()*.2;
  for(let i=0;i<sr*.16&&i0+i<n;i++){const t=i/sr;y+=((R()*2-1)-y)*c;let s=y*Math.exp(-t*(38+k))*2.1;for(const m of M)s+=Math.sin(6.2832*m[0]*t+m[1])*Math.exp(-t*m[2])*m[3]*.2;d[i0+i]+=s*a}}
 for(let k=0;k<26;k++){const t0=.09+Math.pow(R(),1.4)*1.15,i0=t0*sr|0,f=2300+R()*3600,a=.018+R()*.04;for(let i=0;i<sr*.07&&i0+i<n;i++){const t=i/sr;d[i0+i]+=a*(Math.sin(6.2832*f*t)+.6*Math.sin(6.2832*f*1.53*t))*Math.exp(-t*70)}}
 let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]/m*2.1)*.9;return b;
}
function startAudio(){
 if(au){if(au.x.state==='suspended')au.x.resume();return}
 try{
  const x=new(window.AudioContext||window.webkitAudioContext)(),out=x.createGain();out.gain.value=vol();out.connect(x.destination);
  const nb=x.createBuffer(1,x.sampleRate*2,x.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const lp=x.createBiquadFilter();lp.type='lowpass';lp.frequency.value=300;lp.Q.value=.4;const sh=x.createBiquadFilter();sh.type='lowshelf';sh.frequency.value=130;sh.gain.value=7;const eg=x.createGain();eg.gain.value=0;lp.connect(sh);sh.connect(eg);eg.connect(out);
  // trei înregistrări sintetice ale motorului, la turații diferite; se amestecă după turație
  const os=[1000,2100,4200].map(r=>{const s=x.createBufferSource(),g=x.createGain();s.buffer=engineLoop(x,r);s.loop=true;g.gain.value=0;s.connect(g);g.connect(lp);s.start();return{s,g,r}});
  const rv=x.createConvolver(),rb=x.createBuffer(2,x.sampleRate*.9|0,x.sampleRate);for(let c=0;c<2;c++){const d=rb.getChannelData(c);let y=0;for(let i=0;i<d.length;i++){y+=(Math.random()*2-1-y)*.35;d[i]=y*Math.exp(-i/x.sampleRate*7)}}rv.buffer=rb;const rg=x.createGain();rg.gain.value=.5;rv.connect(rg);rg.connect(out);
  const loop=(type,f,q)=>{const s=x.createBufferSource();s.buffer=nb;s.loop=true;const b=x.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=x.createGain();g.gain.value=0;s.connect(b);b.connect(g);g.connect(out);s.start();return{b,g}};
  au={x,out,nb,lp,eg,os,rv,crash:[0,1,2].map(i=>crashBuf(x,i)),sq:loop('bandpass',950,7),rain:loop('bandpass',2300,.35),wd:loop('lowpass',500,.5)};
 }catch(_){}
}
function burst(f,v,len,type){if(!au)return;const x=au.x,s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=au.nb;b.type=type||'lowpass';b.frequency.setValueAtTime(f,x.currentTime);b.frequency.exponentialRampToValueAtTime(f*.15,x.currentTime+len);
 g.gain.setValueAtTime(v,x.currentTime);g.gain.exponentialRampToValueAtTime(.001,x.currentTime+len);s.connect(b);b.connect(g);g.connect(au.out);s.start(0,Math.random());s.stop(x.currentTime+len)}
let hornOn=null;
function horn(on){
 if(!au||!!hornOn===on)return;const t=au.x.currentTime;
 if(on){const g=au.x.createGain(),f=au.x.createBiquadFilter();f.type='lowpass';f.frequency.value=2600;g.gain.value=0;g.gain.linearRampToValueAtTime(.3,t+.02);f.connect(g);g.connect(au.out);
  hornOn={g,o:[415,523].map(h=>{const o=au.x.createOscillator();o.type='sawtooth';o.frequency.value=h;o.connect(f);o.start();return o})}}
 else{hornOn.g.gain.setTargetAtTime(0,t,.03);hornOn.o.forEach(o=>o.stop(t+.2));hornOn=null}
}
function thump(v){if(!au)return;const x=au.x,o=x.createOscillator(),g=x.createGain(),T=x.currentTime;o.frequency.setValueAtTime(85,T);o.frequency.exponentialRampToValueAtTime(38,T+.12);g.gain.setValueAtTime(Math.min(1.1,.25+v*.05),T);g.gain.exponentialRampToValueAtTime(.001,T+.2);o.connect(g);g.connect(au.out);o.start();o.stop(T+.22);burst(420,Math.min(.6,.12+v*.025),.12)}
let lastCrash=0;
function crash(v){const t=performance.now();if(t-lastCrash<(v>4?90:220)||!au)return;lastCrash=t;const x=au.x,s=x.createBufferSource(),f=x.createBiquadFilter(),g=x.createGain(),T=x.currentTime,L=v<3?.16:v<7?.5:1.9;
 s.buffer=au.crash[Math.random()*3|0];s.playbackRate.value=(v<3?1.12:1.02-Math.min(.24,v*.008))+Math.random()*.1;f.type='lowpass';f.frequency.value=Math.min(11000,350+v*v*42+v*150);g.gain.setValueAtTime(Math.min(1.7,.12+v*.085),T);g.gain.setTargetAtTime(0,T+L*.6,L*.18);
 s.connect(f);f.connect(g);g.connect(au.out);if(v>4)g.connect(au.rv);s.start();s.stop(T+L*2+.2)}
function splashSound(){burst(1600,1.1,1.3)}
function soundStep(c){
 if(!au||!c.surfF)return;const t=au.x.currentTime,r=Math.max(500,c.rpm),w=[r<1000?1:sat(1-(r-1000)/1100),r<2100?sat((r-1000)/1100):sat(1-(r-2100)/2100),sat((r-2100)/2100)];
 au.os.forEach((o,i)=>{o.s.playbackRate.setTargetAtTime(r/o.r*(CAR.snd||1),t,.035);o.g.gain.setTargetAtTime(Math.sqrt(w[i]),t,.05)});
 au.lp.frequency.setTargetAtTime(190+r*.105+c.gas*430,t,.07);au.eg.gain.setTargetAtTime(c.sink||c.dead||!running?0:.3+c.gas*.3,t,.08);
 const hard=c.surfR.rough<.5,ru=(c.surfF.rough+c.surfR.rough)/2;au.sq.g.gain.setTargetAtTime(running&&hard?Math.max(c.slipF,c.slipR)*.5:0,t,.05);au.sq.b.frequency.setTargetAtTime(820+Math.abs(c.fwd)*14,t,.1);
 au.rain.g.gain.setTargetAtTime(running&&opts.vreme===1?.085:0,t,.4);
 au.wd.g.gain.setTargetAtTime(running?Math.min(.6,Math.abs(c.fwd)*.008*(1+ru*3.2)):0,t,.1);
}

/* ---------- viteza și limita, simplu ---------- */
const HUDV={};function hudStep(t){if(opts.dash)return;const c=car,v=Math.round(Math.hypot(c.vx,c.vz)*3.6),S=(id,k,x)=>{if(HUDV[id]!==x){HUDV[id]=x;if(k==='t')$(id).textContent=x;else $(id).className=x}},on=t%800<420,l=c.limit||50;S('hV','t',v);S('hG','t',c.rev?'R':c.gear);S('hS','t',l);S('hS','c',v>l+5?'over':'');S('hL','c',(blinkP>0||c.dead||HAZ)&&on?'on':blinkP>0?'w':'');S('hR','c',(blinkP<0||c.dead||HAZ)&&on?'on':blinkP<0?'w':'');const h=$('hH'),q=c.health<.93;if(h.hidden===q)h.hidden=!q;if(q)h.firstChild.style.width=c.health*100+'%'}
/* ---------- minimapă ---------- */
function makeMinimap(buildings){
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;
 for(const s of roads)for(const p of[s.a,s.b]){if(p.x<BND.x0-500||p.x>BND.x1+500||p.z<BND.z0-500||p.z>BND.z1+500)continue;x0=Math.min(x0,p.x);z0=Math.min(z0,p.z);x1=Math.max(x1,p.x);z1=Math.max(z1,p.z)}
 const sc=Math.min(1.2,3000/Math.max(x1-x0,z1-z0));
 mapImg=document.createElement('canvas');mapImg.width=(x1-x0)*sc+20;mapImg.height=(z1-z0)*sc+20;
 mapMin={x:x0-10/sc,z:z0-10/sc,sc};
 const g=mapImg.getContext('2d');g.scale(sc,sc);g.translate(-mapMin.x,-mapMin.z);
 for(const w of waters){g.strokeStyle=g.fillStyle=w.pru?'#d6cfbd':'#7fb2d0';g.beginPath();if(w.r){w.r.forEach((p,i)=>i?g.lineTo(p.x,p.z):g.moveTo(p.x,p.z));g.fill()}else{g.lineWidth=w.w;g.lineCap='round';g.moveTo(w.a.x,w.a.z);g.lineTo(w.b.x,w.b.z);g.stroke()}}
 if(HILL){g.fillStyle='#a9bf94';g.beginPath();HILL.p.forEach((p,i)=>i?g.lineTo(p.x,p.z):g.moveTo(p.x,p.z));g.fill()}
 g.fillStyle='#b9ad9a';for(const r of buildings){g.beginPath();r.forEach((p,i)=>i?g.lineTo(p.x,p.z):g.moveTo(p.x,p.z));g.fill()}
 if(FORT){g.fillStyle='#c9c2a8';g.beginPath();CET.contur.forEach((p,i)=>{const q=cP(...p);i?g.lineTo(q.x,q.z):g.moveTo(q.x,q.z)});g.fill();g.strokeStyle='#8a6f52';g.lineWidth=5;g.beginPath();FORT.g.forEach((p,i)=>i?g.lineTo(p.x,p.z):g.moveTo(p.x,p.z));g.stroke()}
 g.strokeStyle='#4b4f57';g.lineCap='round';
 for(const s of roads){g.lineWidth=s.w+1;g.beginPath();g.moveTo(s.a.x,s.a.z);g.lineTo(s.b.x,s.b.z);g.stroke()}
 if(FORT){g.lineJoin='round';g.strokeStyle='#5b5140';g.lineWidth=3;g.beginPath();CET.contur.forEach((p,i)=>{const q=cP(...p);i?g.lineTo(q.x,q.z):g.moveTo(q.x,q.z)});g.closePath();g.stroke();for(const[w,c]of[[7,'#5b3c22'],[4,'#c99a5e']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();FORT.g.forEach((p,i)=>i?g.lineTo(p.x,p.z):g.moveTo(p.x,p.z));g.stroke()}}
}
function drawMini(){
 const g=$('mini').getContext('2d');g.setTransform(1,0,0,1,0,0);g.fillStyle='#dfe6d5';g.fillRect(0,0,380,380);
 g.translate(190,190);g.rotate(car.a-Math.PI);g.scale(1.7/mapMin.sc,1.7/mapMin.sc);
 g.drawImage(mapImg,-(car.x-mapMin.x)*mapMin.sc,-(car.z-mapMin.z)*mapMin.sc);
 {const X=p=>(p.x-car.x)*mapMin.sc,Z=p=>(p.z-car.z)*mapMin.sc;if(NAV){g.strokeStyle='#1f7bff';g.lineWidth=7*mapMin.sc;g.lineJoin=g.lineCap='round';g.beginPath();NAV.P.pts.forEach((p,i)=>{if(NAV.P.l[i]<NAV.s-8)return;g.lineTo(X(p),Z(p))});g.stroke();const e=NAV.end;g.fillStyle='#1f7bff';g.beginPath();g.arc(X(e),Z(e),8*mapMin.sc,0,7);g.fill()}
  for(const o of npc)if(o.rival||o.cop){g.fillStyle=o.cop?(o.chase&&performance.now()%500<250?'#ff3b30':'#1746a2'):'#e07a10';g.beginPath();g.arc(X(o),Z(o),6*mapMin.sc,0,7);g.fill()}}
 g.setTransform(1,0,0,1,190,190);g.fillStyle='#c8202a';g.strokeStyle='#fff';g.lineWidth=4;
 g.beginPath();g.moveTo(0,-18);g.lineTo(12,14);g.lineTo(0,7);g.lineTo(-12,14);g.closePath();g.stroke();g.fill();
}

/* ---------- buclă ---------- */
const look=new THREE.Vector3();let odd=false,last=0,hud=0,camA=0;
const nextCam=()=>{opts.cam=camMode=(camMode+1)%4;applyOpts()};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const orbit={y:0,p:0,zoom:1,drag:false,t:0};
/* tras cu mouse-ul sau cu degetul: camera se rotește în jurul mașinii, apoi revine singură când mașina merge */
{const el=renderer.domElement;let id=null,x=0,y=0;el.style.cursor='grab';
 el.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&joy.id===null&&Math.hypot(e.clientX-joy.x0,e.clientY-joy.y0)<135){joyStart(e);try{el.setPointerCapture(e.pointerId)}catch(_){}return}if(id!==null)return;id=e.pointerId;x=e.clientX;y=e.clientY;orbit.drag=true;el.style.cursor='grabbing';try{el.setPointerCapture(id)}catch(_){}});
 el.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)return joyMove(e);if(e.pointerId!==id)return;orbit.y=wrap(orbit.y-(e.clientX-x)*.0052);orbit.p=clamp(orbit.p+(e.clientY-y)*.004,-.45,1.2);x=e.clientX;y=e.clientY});
 for(const n of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,e=>{if(e.pointerId===joy.id)return joyEnd();if(e.pointerId!==id)return;id=null;orbit.drag=false;orbit.t=1.8;el.style.cursor='grab'});
 el.addEventListener('wheel',e=>{e.preventDefault();orbit.zoom=clamp(orbit.zoom*Math.exp(e.deltaY*.0011),.6,2.6)},{passive:false});
 el.addEventListener('dblclick',()=>{orbit.y=orbit.p=0;orbit.zoom=1})}
function orbitStep(dt,v){if(orbit.drag)return;orbit.t-=dt;if(orbit.t<0&&v>2){const k=Math.exp(-dt*2.4);orbit.y*=k;orbit.p*=k}}

/* ================= ZBORUL DE LA HARTĂ LA MAȘINĂ =================
   Când desenul orașului e gata, camera pornește din același loc de deasupra lui și coboară lin până lângă mașină.
   Aceeași mișcare, mai scurtă, leagă ecranul de pornire de joc. */
/* ================= INTRARE: SCHIȚA DEVINE ORAȘ =================
   Orașul adevărat apare întâi în culorile desenului; de la mașină pornește un val care îl colorează. */
const VAL={on:0,t:0,m:null};
function valPune(){if(matchMedia('(prefers-reduced-motion: reduce)').matches||!car||!scene)return;const V=ATM.aV.value;const c0=INT0;V.set(c0.x,c0.z,-40,1);VAL.on=1;VAL.t=0;VAL.w=0;SKY.sk.value=1;const w=innerWidth*renderer.getPixelRatio(),h=innerHeight*renderer.getPixelRatio();ATM.aR.value.set(w,h);
 const P=[],L=(a,b,c,d,e,f)=>P.push(a,b,c,d,e,f),R=250;
 for(const b of buildings){const r=b.r||b;if(!r.length||!isFinite(r.valH))continue;let x=0,z=0;for(const p of r){x+=p.x/r.length;z+=p.z/r.length}if(Math.hypot(x-c0.x,z-c0.z)>R)continue;const y=G(r[0].x,r[0].z),h=r.valH;r.forEach((p,i)=>{const q=r[(i+1)%r.length];if(Math.hypot(p.x-q.x,p.z-q.z)<.4)return;L(p.x,h+.05,p.z,q.x,h+.05,q.z);L(p.x,y,p.z,p.x,h,p.z);L(p.x,y+.05,p.z,q.x,y+.05,q.z)})}
 for(const s of roads){const x=(s.a.x+s.b.x)/2-c0.x,z=(s.a.z+s.b.z)/2-c0.z;if(Math.hypot(x,z)>R)continue;const l=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)||1,nx=-(s.b.z-s.a.z)/l*s.w/2,nz=(s.b.x-s.a.x)/l*s.w/2;for(const k of[1,-1])L(s.a.x+nx*k,G(s.a.x,s.a.z)+.12,s.a.z+nz*k,s.b.x+nx*k,G(s.b.x,s.b.z)+.12,s.b.z+nz*k)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
 const m=new THREE.LineSegments(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{aV:ATM.aV,...RELU()},vertexShader:(REL.ok?THREE.ShaderChunk.clipping_planes_pars_vertex:'float relH(vec2 p){return 0.;}')+'\nvarying vec2 q;void main(){q=position.xz;vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=viewMatrix[1].xyz*relH(position.xz);p.xyz*=.997;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 q;uniform vec4 aV;void main(){float d=distance(q,aV.xy);float a=.62*smoothstep(aV.z,aV.z+12.,d)*(1.-smoothstep(215.,250.,d));if(a<.01)discard;gl_FragColor=vec4(.66,.86,1.,a);}'}));m.frustumCulled=false;m.renderOrder=7;scene.add(m);VAL.m=m;VAL.h=[];scene.traverse(o=>{if(o!==m&&(o.isLine||o.isPoints)&&o.material.visible){o.material.visible=false;VAL.h.push(o.material)}})}
function valFir(){for(const o of VAL.h||[])o.visible=true;VAL.h=[]}
function valPorni(){if(VAL.on){VAL.w=1;VAL.t=performance.now()+450}}
function valStep(){if(!VAL.on||!VAL.w)return;const t=(performance.now()-VAL.t)/1000,V=ATM.aV.value;if(t<0)return;V.z=-40+36*(Math.exp(t*1.45)-1);SKY.sk.value=clamp(1-(t-1.1)/1.1,0,1);if(VAL.m&&V.z>260){valFir();scene.remove(VAL.m);VAL.m.geometry.dispose();VAL.m.material.dispose();VAL.m=null}if(V.z>2600)valGata()}
function valGata(){VAL.on=0;valFir();ATM.aV.value.w=0;SKY.sk.value=0;if(VAL.m){scene&&scene.remove(VAL.m);VAL.m=null}}
const ZB={on:0,u:0,T:6,h:0,a:.35,s:[],e:[],of:0};
const INT0={x:-61.87,z:-1.32},zbCen=v=>{if(!ZB.c||v===undefined)return[car.x,car.gy+.62,car.z];const k=1-zbS(.05,.85,v);return[car.x+(ZB.c.x-car.x)*k,car.gy+.62+(G(ZB.c.x,ZB.c.z)-car.gy)*k,car.z+(ZB.c.z-car.z)*k]};
function zbDin(){const[x,y,z]=zbCen(),p=camera.position,dx=p.x-x,dy=p.y-y,dz=p.z-z,d=Math.hypot(dx,dy,dz)||1;return[d,Math.atan2(dx,dz),Math.asin(clamp(dy/d,-1,1))]}
const zbS=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10)};
function zbPoz(u,E){const S=ZB.s,d=Math.exp(Math.log(S[0])*(1-u)+Math.log(E[0])*u),A=S[1]+ZB.da*u,e=S[2]+(E[2]-S[2])*zbS(ZB.a,1,u),c=zbCen(u);return[c[0]+Math.sin(A)*Math.cos(e)*d,c[1]+Math.sin(e)*d,c[2]+Math.cos(A)*Math.cos(e)*d]}
// traseul se alege cât mai jos, dar fără să treacă prin clădiri
function zbTraseu(E){for(ZB.a=.25;ZB.a<.86;ZB.a+=.1){let ok=true;for(let u=.2;u<.98&&ok;u+=.02){const p=zbPoz(u,E),b=inBuilding({x:p[0],z:p[2]});if(b&&!b.low&&p[1]<G(p[0],p[2])+15)ok=false}if(ok)return}}
function zborJos(){if(matchMedia('(prefers-reduced-motion: reduce)').matches||!car)return;const W=innerWidth,H=innerHeight,F=(W>H?Math.min(W*.6,H*1.05):Math.min(W*.86,H*.62))*1.25;Object.assign(ZB,{on:1,u:0,T:6.2,h:.5,nou:1,s:[500,isFinite(DES.az)?DES.az:car.a+3.4,.58],fov:2*Math.atan(H/2/F)*57.2958,of:0,mare:1,c:Math.hypot(INT0.x-car.x,INT0.z-car.z)<4000?INT0:null,t:performance.now()})}
// de la ecranul de pornire în joc, din locul în care se află camera acum
function zborIn(){if(matchMedia('(prefers-reduced-motion: reduce)').matches||!car||!camera)return;const lung=ZB.on&&ZB.u<.2,s=lung&&ZB.c?(()=>{const c=zbCen(0),p=camera.position,dx=p.x-c[0],dy=p.y-c[1],dz=p.z-c[2],d=Math.hypot(dx,dy,dz);return[d,Math.atan2(dx,dz),Math.asin(clamp(dy/d,-1,1))]})():zbDin(),lunx=ZB.on&&ZB.u<.2,w=camera.view&&camera.view.enabled?[camera.view.offsetX,camera.view.offsetY]:[0,0];if(s[0]>620||!ZB.on&&s[0]>40){ZB.on=0;return}Object.assign(ZB,{on:1,c:lung&&ZB.c&&Math.hypot(ZB.c.x-car.x,ZB.c.z-car.z)>30?ZB.c:null,u:0,T:lung?5:ZB.on?2.6:1.5,h:0,nou:1,s,fov:camera.fov,of:w,mare:s[0]>60,t:performance.now()})}
function zborStep(){const n=performance.now(),dt=Math.min(.1,(n-ZB.t)/1000);ZB.t=n;const E=zbDin(),q=zborStep.q||(zborStep.q=new THREE.Quaternion()),fv=camera.fov;q.copy(camera.quaternion);
 if(ZB.nou){ZB.nou=0;let d=wrap(E[1]-ZB.s[1]);if(ZB.mare&&Math.abs(d)<.5)d+=0;ZB.da=d;ZB.e1=E[1];if(ZB.mare)zbTraseu(E);else ZB.a=0}else{ZB.da+=wrap(E[1]-ZB.e1);ZB.e1=E[1]}
 if(ZB.h>0)ZB.h-=dt;else ZB.u=Math.min(1,ZB.u+dt/ZB.T);const u=zbS(-.12,1,ZB.u)*(1+zbS(-.12,1,0))-zbS(-.12,1,0),v=clamp(u,0,1),p=zbPoz(v,E),c=zbCen(v);
 camera.position.set(p[0],Math.max(p[1],G(p[0],p[2])+.4),p[2]);camera.lookAt(c[0],c[1]-.6*(1-v),c[2]);camera.quaternion.slerp(q,zbS(ZB.mare?.72:0,1,v));camera.fov=ZB.fov+(fv-ZB.fov)*v;
 if(!ZB.of&&ZB.mare&&GAR.on){garFit();const W=innerWidth,H=innerHeight,g=camera.view&&camera.view.enabled?camera.view:{offsetX:0,offsetY:0},k=1-v;camera.setViewOffset(W,H,g.offsetX*v+(W>H?-.16*W:0)*k,g.offsetY*v+(W>H?0:.14*H)*k,W,H)}
 if(ZB.of){const k=1-v;if(ZB.u>=1)camera.clearViewOffset();else camera.setViewOffset(innerWidth,innerHeight,ZB.of[0]*k,ZB.of[1]*k,innerWidth,innerHeight)}camera.updateProjectionMatrix();
 if(ZB.mare){fogRange();const k=1+2.2*zbS(40,400,Math.exp(Math.log(ZB.s[0])*(1-v)+Math.log(E[0])*v));scene.fog.near*=k;scene.fog.far*=k}
 if(ZB.u>=1){ZB.on=0;camera.fov=fv;camera.updateProjectionMatrix();fogRange()}}
/* ---------- camera nu trece prin clădiri și nici prin mașini: se apropie, iar dacă nu are loc, se ridică ---------- */
const CAMX={d:0,e:0,v:[]};
function camVec(){const L=CAMX.v;L.length=0;for(const A of[npc,parked])for(const o of A){const dx=o.x-car.x,dz=o.z-car.z;if(Math.abs(dx)<18&&Math.abs(dz)<18)L.push(o)}}
function camLiber(ox,oz,el,D){const c=car,ce=Math.cos(el),se=Math.sin(el);for(let r=1.4;r<=D+.3;r+=.4){const x=c.x-ox*r*ce,z=c.z-oz*r*ce,y=c.gy+.85+r*se;
  for(const[u,v]of[[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6]]){const b=inBuilding({x:x+u,z:z+v});if(b&&!b.low&&y<(b.r.valH||c.gy+12)+1.4&&!(FORT&&c.gy<FORT.y-8&&Math.hypot(b.x0-FORT.x,b.z0-FORT.z)<70))return Math.max(.8,r-.7)}
  if(r>2.4)for(const o of CAMX.v){const l=toLocal(o,{x,z});if(Math.abs(l.x)<o.t.hw+.4&&Math.abs(l.z)<o.t.hl+.4&&y<G(o.x,o.z)+(o.t.top?o.t.top(0):1.5)+.55)return Math.max(.8,r-.7)}}
 return D}
function camLoc(ox,oz,el,D,dt,snap){camVec();let q=camLiber(ox,oz,el,D),e=el;if(q<Math.min(D,3.7))for(const u of[.22,.42,.65,.9,1.12]){if(el+u>1.38)break;const k=camLiber(ox,oz,el+u,D);if(k>q+.5){q=k;e=el+u}if(q>=4.3)break}
 if(q<3){e=1.36;q=Math.max(4.6,D*.8)}const S=CAMX;if(snap||!S.d)S.e=e-el;else S.e+=(e-el-S.e)*Math.min(1,dt*(e-el>S.e?9:2.2));let k=el+S.e,m=k>1.3?q:Math.min(q,camLiber(ox,oz,k,D));if(m<2.9){S.e=1.36-el;k=1.36;m=Math.max(4.6,D*.8);S.d=m}S.d=snap||!S.d||m<S.d?m:S.d+(m-S.d)*(1-Math.exp(-dt*2.6));return[S.d,k]}
function render(dt,snap){
 const c=car,v=Math.abs(c.fwd);orbitStep(dt,v);
 carMesh.position.set(c.x,c.gy+(c.sink?c.y:0),c.z);carMesh.rotation.set(c.sink?c.pitch:c.tp,c.a,c.sink?c.roll:c.tr,'YXZ');
 const s=carMesh.susp;if(c.sink){s.position.y=0;s.rotation.set(0,0,0)}else{s.position.y=c.y;s.rotation.set(c.pitch,0,c.roll)}
 for(const o of wheels){o.w.rotation.x+=((c.braking>.98&&!o.front)||(keys.brake&&!o.front)?.1:1)*c.fwd*dt/WR+((o.front?c.spinF:c.spinR)?dt*25:0);
  o.h+=((c.sink?0:o.u||0)-o.h)*Math.min(1,dt*22);o.pivot.position.y=WR+o.h;o.pivot.rotation.set(0,(o.front?c.steer:0)+o.toe,-o.x*o.camber,'YXZ')}
 steerWheel.rotation.y=c.steer*5;
 carU.brakeU.value=c.braking?1:0;{const f=performance.now()%800<420?1:0,h=(c.dead||c.health<.45||HAZ)&&!c.sink;carU.sigL.value=(h||blinkP>0)*f;carU.sigR.value=(h||blinkP<0)*f;carU.stU.value.set(c.braking?1:0,carU.sigL.value,carU.sigR.value,c.dead?0:LUM.f?2.6:lumOn()?1.5:.7);if(carMesh&&carMesh.mats&&carMesh.mats.head){const l=c.dead?0:LUM.f?2:lumOn()?1:0;carMesh.mats.head.emissiveIntensity=l?(1.6+(ATM.aA.value.x>0?4:1.2))*(l>1?1.7:1):.25}carU.revU.value=c.rev&&!c.dead?1:0}
 // camera privește spre direcția în care chiar merge mașina, deci derapajul se vede
 const dir=v>3&&c.fwd>0?Math.atan2(c.vx,c.vz):c.a,ta=c.a+wrap(dir-c.a)*.5;
 camA=snap?c.a:camA+wrap(ta-camA)*(1-Math.exp(-dt*5));
 const fx=Math.sin(camA),fz=Math.cos(camA),sh=c.shake*.18;c.shake=Math.max(0,c.shake-dt*2.2);
 let fov=60;
 if(camMode===1){const hx=Math.sin(c.a),hz=Math.cos(c.a),y=s.position.y+(c.sink?c.y:0);const t=CAR.t,zc=t?t.u[1]+.02:.8,yc=t?t.top(t.u[1]+.10)+.20:1.15;camera.position.set(c.x+hx*zc,yc+y+c.gy,c.z+hz*zc);{const A=c.a+orbit.y;look.set(c.x+hx*zc+Math.sin(A)*20,c.gy+yc-1.9+y-(c.pitch+c.tp)*20-orbit.p*14,c.z+hz*zc+Math.cos(A)*20)}fov=68}
 else if(camMode===3){camera.position.set(c.x-fx,110*orbit.zoom+c.gy,c.z-fz);look.set(c.x,c.gy,c.z)}
 else{
  let D=(camMode===2?11:5.9+v*.035)*orbit.zoom*(camera.aspect<1?1.45:1),el=clamp((camMode===2?.39:.17)+orbit.p,-.06,1.4);const A=camA+orbit.y,ox=Math.sin(A),oz=Math.cos(A),ce=Math.cos(el),ah=Math.cos(orbit.y)>.7?3*(1-Math.abs(orbit.y)):0;
  if(!GAR.on&&!ZB.on){const q=camLoc(ox,oz,el,D,dt,snap);D=q[0];el=q[1]}const ce1=Math.cos(el);
  {const X=c.x-ox*D*ce1,Z=c.z-oz*D*ce1,gc=groundY(X,Z,c.gy+3),up=orbit.y||c.sink||c.air||c.land?0:c.tp*.6;camera.position.set(X,Math.max(gc+.45,c.gy+.85+D*Math.sin(clamp(el+up,-.2,1.45))),Z)}look.set(c.x+fx*ah,c.gy+.85-(c.sink||c.air||c.land?0:Math.sin(c.tp)*ah),c.z+fz*ah);fov=60+Math.min(14,v*.35);
 }
 camera.position.x+=(Math.random()-.5)*sh;camera.position.y+=(Math.random()-.5)*sh;
 if(labels)labels.visible=!!opts.labels&&!GAR.on;camera.lookAt(look);if(GAR.on)garCam();else if(Math.abs(camera.fov-fov)>.05){camera.fov+=(fov-camera.fov)*(snap||ZB.on?1:Math.min(1,dt*4));camera.updateProjectionMatrix()}if(ZB.on)zborStep();
 {const t=T0(c.x,c.z);sun.position.set(c.x+SUN.x*230,c.gy+t+SUN.y*230,c.z+SUN.z*230);sun.target.position.set(c.x,c.gy+t,c.z)}cullTiles();if(DEAL.length)dealPas();
 skyDome.position.copy(camera.position);
 if(waterMat){waterMat.normalMap.offset.x+=dt*.03;waterMat.normalMap.offset.y+=dt*.045}if(rauU)rauU.wT.value=(rauU.wT.value+dt)%2000;
 atmStep(dt);if(UMB.k>1){renderer.shadowMap.autoUpdate=false;if(UMB.n++%UMB.k===0||snap)renderer.shadowMap.needsUpdate=true}else renderer.shadowMap.autoUpdate=true;valStep();desen(scene,camera);
}
function loop(t){
 requestAnimationFrame(loop);
 if((!running&&!ZB.on||cap30())&&t-last<30)return;const raw=t-last,real=raw>400?.05:Math.min(.2,raw/1000)||0,parts=Math.max(1,Math.ceil(real/.05-.001)),dt=real/parts;last=t;
 if(!running){JN.sar=1;if(GAR.on&&car&&scene&&!ED.on&&!document.body.classList.contains('gol')){garStep(real);render(real)}return}if(!ZB.on)frameStat(raw);const j0=performance.now();
 for(let i=0;i<parts&&running;i++){step(dt);lifeStep(dt,true);wreckStep(dt);pieseStep(dt);nervStep(dt)}lifeDraw();crumpleStep(real);fallStep(real);fxStep(real);oglinda();render(real);soundStep(car);
 if(odd=!odd){if(opts.mini)drawMini()}else drawDash();hudStep(t);jrCadru(raw,performance.now()-j0);
 if(t-hud>120){hud=t;const n=roadAt(car);edgeStep();labelStep();drawClock();if(opts.ora==='ceas')setAtm();
 {const q=n&&n.d<3?n.s.name:'';$('street').textContent=q;$('street').hidden=!q||!opts.street}}
}
/* denumirile au cam aceeași mărime pe ecran; se văd doar cele mai apropiate */
function labelStep(){if(!opts.labels)return;const L=[];for(const q of labels.children){const d=Math.hypot(q.position.x-camera.position.x,q.position.z-camera.position.z);q.visible=false;if(d>14&&d<190&&(opts.blocks||!q.block))L.push([d,q])}
 L.sort((a,b)=>a[0]-b[0]).slice(0,9).forEach(([d,q])=>{const h=clamp(d*.026,.55,3.6);q.scale.set(h*q.k,h,1);q.visible=true})}
/* dincolo de hartă drumul se vede până în zare, dar mașina este întoarsă */
let edgeT=0;
function note(text){const d=document.createElement('div');d.textContent=text;d.className='note';$('toasts').prepend(d);setTimeout(()=>d.remove(),4200)}
function edgeStep(){const c=car,o=Math.hypot(Math.max(BND.x0-c.x,c.x-BND.x1,0),Math.max(BND.z0-c.z,c.z-BND.z1,0));
 if(o>560&&!c.sink){const a=c.a;respawn(c);const m={x:(BND.x0+BND.x1)/2-car.x,z:(BND.z0+BND.z1)/2-car.z};if(Math.sin(car.a)*m.x+Math.cos(car.a)*m.z<0){const n=roadAt(car);car.a+=Math.PI;if(n&&!n.s.oneway){car.x=2*n.q.x-car.x;car.z=2*n.q.z-car.z}}render(0,true);note('Aici se termină harta. Mașina a fost întoarsă spre oraș.')}
 else if(o>330&&clock-edgeT>25){edgeT=clock;note('Se apropie capătul hărții')}}
/* punctul de pornire: cel ales de jucător sau strada Mihai Eminescu */
function homePoint(){if(GEO&&opts.home){const p=ll(opts.home.lat,opts.home.lon);if(p.x>BND.x0&&p.x<BND.x1&&p.z>BND.z0&&p.z<BND.z1&&(!inBuilding(p)))return{...p,a:opts.home.a,fix:true}}
 if(GEO&&(q=>q&&q.d<0&&q.s.wy==='362191740')(roadAt({x:-64.17,z:-1.77})))return{x:-64.17,z:-1.77};
 const R=roads.filter(s=>/eminescu/i.test(s.name)&&!s.round);if(R.length){const b=R.filter(s=>s.off<2.6&&s.w>16),L=b.length?b:R;return{x:(L[L.length>>1].a.x+L[L.length>>1].b.x)/2,z:(L[L.length>>1].a.z+L[L.length>>1].b.z)/2}}return{x:0,z:0}}
/* ce s-ar pierde dacă se schimbă acum modul sau locul */
function sePierde(){if(!car)return'';if(MOD.k==='taxi'&&(MOD.n||MOD.st>1))return'Tura de taxi se încheie'+(MOD.n?': '+taxiSum().replace(/ \(.*/,''):' și clientul rămâne pe drum')+'.';if(MOD.k==='cursa'&&(MOD.st===1||MOD.st===2))return'Cursa până la Cetate se încheie.';if(opts.rules&&exam&&!exam.over&&exam.km>.05)return'Proba se încheie, după '+exam.km.toFixed(1).replace('.',',')+' km din 3.';return''}
/* cere acordul doar când chiar se pierde ceva */
function askLeave(fn,yes){const b=sePierde();if(!b)return fn(false);const m=!$('menuP').hidden;if(m)showMenu(false);for(const k in keys)keys[k]=false;joyEnd();running=false;const A=$('ask');A.querySelector('h2').textContent='Renunți la misiune?';A.querySelector('p').textContent=b;$('askY').textContent=yes||'Da, renunț';A.hidden=false;const end=()=>{A.hidden=true;running=true};$('askN').onclick=end;$('askY').onclick=()=>{end();fn(true)};$('askN').focus()}
/* mutare în alt loc: misiunea în desfășurare se încheie întâi, cu tot cu porți, adversari și cronometru */
function jump(go){const k=MOD.k,b=sePierde();if(k==='cursa'||k==='taxi'&&b)startMod('plimbare');go();render(0,true);if(MOD.k==='taxi')startMod('taxi');else if(opts.rules){MOD.hold=0;startExam()}else if(NAV){const r=findRoute(car,car.a,NAV.dest);if(r)NAV=Object.assign(r,{s:0,off:0,t:0,name:NAV.name})}}
const goHomeNow=p=>jump(()=>{car=null;respawn(p||homePoint());blinkP=0});
function goHome(p){if(!car)return goHomeNow(p);askLeave(()=>goHomeNow(p),'Da, acasă')}
let current=null;
function play(d,q){for(const _ of playG(d,q));}
function* playG(data,quiet){yield[.22,'harta'];if(GAR.on)garView('');valGata();current=data;car=null;modObj=[];NAV=null;navMesh=null;HIST=[];MOD.k=opts.rules?'scoala':'plimbare';COP.st='calm';COP.hold=0;COP.p=null;COP.list=[];MOD.hold=0;siren(false);NOI.on=false;NOI.g=null;VS.L=[];VS.seats=[];NOI.tiles=[];NOI.dogs=[];NOI.bad=[];SAL.v=null;SAL.f=null;SAL.g={};accLiber();siren2(null);task(null);$('expl').hidden=$('result').hidden=true;yield* buildG(structuredClone(data));yield[.80,'ultimele detalii'];if(!quiet)DES.inchide();$('info').textContent=mapInfo;if(opts.rules)startExam();else exam=opts.pol?newExam():null;showMode();joyHome();const T9=[],t9=(n,f)=>{const a=performance.now();f();T9.push(n+' '+Math.round(performance.now()-a))};t9('mașina',()=>respawn(homePoint()));t9('obiecte',hmBuild);t9('stații',statii);t9('locuri',vnLocuri);t9('scene',viataBuild);DOGS2=[];noiSync();if(quiet){running=false;for(let k=0;k<4;k++){t9('viața '+(k+1),()=>{for(let i=0;i<5;i++)lifeStep(.05)});yield[.81,'ultimele detalii']}jr('Ultimele detalii, ms: '+T9.join(', '));window._st=1;return}showMenu(false);$('start').style.display='none';running=true;render(0,true);drawMini()}

/* ultima hartă rămâne în acest browser, ca să nu fie aleasă de fiecare dată */
function store(mode,fn){return new Promise((ok,no)=>{const q=indexedDB.open('tgneamt',1);q.onupgradeneeded=()=>q.result.createObjectStore('h');q.onerror=()=>no(q.error);
 q.onsuccess=()=>{const T=q.result.transaction('h',mode),r=fn(T.objectStore('h'));T.oncomplete=()=>{q.result.close();ok(r.result)};T.onerror=T.onabort=()=>{q.result.close();no(T.error||r.error)}}})}
async function open(text,save){
 if(cityP&&!cityOn)await cityP;cityOn=false;
 $('err').textContent='';
 try{text=await text;if(Array.isArray(text))text=await Promise.all(text);await new Promise(r=>setTimeout(r,30));const d=parseOSM(text);await loadCar();if(!photos)try{const f=await store('readonly',o=>o.get('fatade'));if(f)await loadPhotos(f)}catch(_){}await playA(d);progEnd();$('err').textContent='';
  if(save)try{await store('readwrite',o=>o.put(text,'harta'));$('again').hidden=false}catch(_){}}
 catch(e){$('err').textContent=e.message}
}
/* programele plăcii video, apoi prima imagine */
async function lumini(){prog(.82,'culorile și luminile');await pauza();cullTiles();if(/fara-paralel/.test(location.hash))await warm(k=>prog(.82+.06*k,'culorile și luminile'));prog(.88,'placa video');if($('start').style.display!=='none'){garView('start');drawVehicles();drawPeds()}cullTiles();try{await incalzire(k=>prog(.88+.09*k,'placa video'))}catch(e){console.warn('încălzire: '+e.message)}prog(.97,'prima imagine');const gl=renderer.getContext(),px=new Uint8Array(4);for(let i=0;i<4;i++){const a=performance.now();render(0,true);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i<2)jr('Cadrul '+(i+1)+': '+Math.round(performance.now()-a)+' ms');await pauza()}try{await proba()}catch(e){jr('Proba: '+e.message)}}
/* harta orașului vine odată cu jocul, comprimată */
async function cityMap(){prog(.02,'harta');await hmLoad();try{await relLoad()}catch(e){jr('Relieful nu s-a încărcat: '+e.message)}const q=atob($('harta').textContent.trim()),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);
 if(!window.DecompressionStream)throw new Error('Browserul este prea vechi pentru harta inclusă. Merge după o actualizare a lui.');return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}
let cityOn=false;
async function city(school,mode){startAudio();opts.rules=school;applyOpts();if(!cityOn&&cityP){$('start').classList.add('asteapta');await cityP;$('start').classList.remove('asteapta')}
 if(cityOn){if(mode||!school)zborIn();const z=ZB.on;ZB.on=0;garView('');$('start').style.display='none';joyHome();startMod(mode||(school?'scoala':'plimbare'));running=true;ZB.on=z;if(car)render(0,true);return}await open(cityMap());cityOn=$('err').textContent==='';if(cityOn&&mode)startMod(mode)}
{const m=matchMedia('(max-aspect-ratio:1/1),(max-height:520px)'),f=()=>{$('mai').open=!m.matches};f();m.addEventListener?m.addEventListener('change',f):m.addListener(f)}
$('goTaxi').onclick=()=>city(false,'taxi');$('goGar').onclick=async()=>{await city(false);showMenu(true);document.querySelector('#menuP [data-tab=masina]').click()};
$('goCity').onclick=()=>city(false);$('goSchool').onclick=()=>city(true);
/* mod de joc */
function showMode(){window.exvF&&exvF();document.body.classList.toggle('rules',!!opts.rules);const k=opts.rules?'scoala':MOD.k;document.querySelectorAll('#mode button').forEach(b=>b.className=b.dataset.m===k?'on':'')}
function setMode(r){startMod(r?'scoala':'plimbare')}
document.querySelectorAll('#mode button').forEach(b=>b.onclick=()=>{showMenu(false);const m=b.dataset.m;if(m==='traseu')return mapPick();askLeave(()=>startMod(m),m===MOD.k?'Da, de la capăt':'Da, schimb')});
{const show=()=>document.querySelectorAll('#stilS button').forEach(b=>b.className=b.dataset.v===opts.stil?'on':'');document.querySelectorAll('#stilS button').forEach(b=>b.onclick=()=>{if(car&&raceLock())return;opts.stil=b.dataset.v;PT.n=0;stilApply();applyOpts();show()});show();setTimeout(stilApply);
 $('polC').checked=opts.pol;$('polC').onchange=e=>{opts.pol=e.target.checked;applyOpts();if(!opts.pol)copsOff();if(!opts.rules)exam=opts.pol?newExam():null;e.target.blur()}}
{const n=$('noiC'),s=$('salC');{const w=$('viuC');w.checked=opts.viu!==false;w.onchange=()=>{opts.viu=w.checked;if(!opts.viu){VN.pk=null;clemaPune(false);if(car)car.pana=car.rez=0}applyOpts();baniArata();w.blur()};const f=()=>document.querySelectorAll('#ziS button').forEach(b=>b.className=b.dataset.v===(opts.zi||'auto')?'on':'');document.querySelectorAll('#ziS button').forEach(b=>b.onclick=()=>{opts.zi=b.dataset.v;if(b.dataset.v==='luni'&&opts.ora!=='dimineata')document.querySelector('#oraS [data-v=dimineata]').onclick();applyOpts();f()});f()}n.checked=opts.noi;s.checked=opts.sal;const f=()=>{$('rapB').hidden=!NOI.on};setTimeout(f);n.onchange=()=>{opts.noi=n.checked;applyOpts();if(scene&&car){noiSync();if(NOI.on)note('Ca la noi: situații inventate, fără locuri sau oameni anume');render(0,true)}f();n.blur()};s.onchange=()=>{opts.sal=s.checked;applyOpts();if(!opts.sal&&SAL.v)SAL.T=999;SAL.next=Math.min(SAL.next,20);s.blur()};$('rapB').onclick=()=>{showMenu(false);raport()}}
/* orașul se reface doar când se schimbă fațadele; mașina și proba rămân unde erau */
function rebuild(){const c=car,e=exam,m=!$('menuP').hidden;play(current);if(c)place({x:c.x,z:c.z,a:c.a});exam=e;showExam();if(m)showMenu(true)}
{const f=()=>document.querySelectorAll('#fcap button').forEach(b=>b.className=+b.dataset.v===(opts.fcap|0)?'on':'');document.querySelectorAll('#fcap button').forEach(b=>b.onclick=()=>{opts.fcap=+b.dataset.v;FR.lock=false;stat.bad=0;applyOpts();f()});f()}
/* oră și vreme */
{const show=()=>{for(const[i,k]of[['oraS','ora'],['vremeS','vreme']])document.querySelectorAll('#'+i+' button').forEach(b=>b.className=String(opts[k])===b.dataset.v?'on':'')};
 for(const[i,k]of[['oraS','ora'],['vremeS','vreme']])document.querySelectorAll('#'+i+' button').forEach(b=>b.onclick=()=>{if(k==='vreme'&&car&&raceLock())return;opts[k]=k==='vreme'?+b.dataset.v:b.dataset.v;applyOpts();show();if(scene&&car){setAtm();render(0,true)}});show()}
/* grafică */
{const N={gsh:['fără','normale','fine'],gdist:['aproape','mediu','departe'],gveg:['rari','normal','deși și detaliați'],gcar:['simple','medii','fine'],gfac:['simple','cu reflexii']};
 const show=()=>{document.querySelectorAll('#gp button').forEach(b=>b.className=b.dataset.g===opts.gp?'on':'');document.querySelectorAll('input[data-g]').forEach(i=>{const k=i.dataset.g;if(i.type==='checkbox')i.checked=opts[k];else{i.value=opts[k];i.parentNode.querySelector('b').textContent=k==='gres'?Math.round(opts[k]*100)+'%':N[k][opts[k]]}})};
 const go=old=>{applyOpts();show();stat.cap=9;stat.bad=stat.good=0;setRes();if(scene&&current){if(old!==opts.gcar)makeVehicles();applyGfx();drawVehicles();render(0,true)}};
 document.querySelectorAll('#gp button').forEach(b=>b.onclick=()=>{const o=opts.gcar;preset(b.dataset.g);opts.gpAles=1;go(o)});
 document.querySelectorAll('input[data-g]').forEach(i=>i.onchange=()=>{const o=opts.gcar;opts[i.dataset.g]=i.type==='checkbox'?i.checked:+i.value;opts.gp='own';go(o);i.blur()});show();$('fps').hidden=!opts.fps}
/* ================= GARAJ ȘI ECRANUL DE PORNIRE: camera se rotește încet în jurul mașinii ================= */
const GAR={on:0,k:'',a:2.5,p:.16,z:1,drag:null,spin:1};
function garView(k){GAR.on=k?1:0;GAR.k=k||'';document.body.classList.toggle('gar',k==='garaj');document.body.classList.toggle('intro',k==='start');garFit();if(labels)labels.visible=!k&&opts.labels;if(!k&&car)render(0,true)}
function garFit(){if(!GAR.on)return camera.clearViewOffset();const W=innerWidth,H=innerHeight,tall=W<H,w=GAR.k==='start'?Math.min(460,W*.5):Math.min(560,W*.55);if(GAR.k==='garaj'){const r=$('garS').getBoundingClientRect();if(r.width>50)camera.setViewOffset(W,H,Math.round(W/2-r.left-r.width/2),Math.round(H/2-r.top-r.height*.56),W,H);return}if(tall)camera.setViewOffset(W,H,0,GAR.k==='start'?H*.14:H*.27,W,H);else camera.setViewOffset(W,H,GAR.k==='start'?-w/2:w/2,0,W,H)}
function garCam(){const c=car,gr=GAR.k==='garaj'&&$('garS').getBoundingClientRect(),hh=CAR.t?CAR.t.hl:2.2,R=gr&&gr.width>50?GAR.z*Math.max(2*hh*innerHeight/(.689*.68*gr.width),((CAR.t?CAR.t.top(0):1.45)+.5)*innerHeight/(.689*.66*gr.height))+hh*.5:(hh*2.1+1.6)*GAR.z*(innerWidth<innerHeight?1.75:1.1),a=c.a+GAR.a,p=GAR.p;camera.position.set(c.x+Math.sin(a)*R*Math.cos(p),c.gy+.55+Math.sin(p)*R,c.z+Math.cos(a)*R*Math.cos(p));camera.lookAt(c.x,c.gy+.62,c.z);if(camera.fov!==38){camera.fov=38;camera.updateProjectionMatrix()}}
function garStep(dt){if(GAR.k==='garaj')garFit();if(!GAR.drag)GAR.a+=dt*(GAR.k==='start'?.07:.22)*GAR.spin;drawVehicles();drawPeds()}
addEventListener('resize',()=>garFit());
for(const id of['menuP','start','garS']){const e=$(id);e.addEventListener('pointerdown',v=>{if(v.target===e&&GAR.on){GAR.drag={x:v.clientX,y:v.clientY};e.setPointerCapture(v.pointerId)}});e.addEventListener('pointermove',v=>{const d=GAR.drag;if(!d)return;GAR.a-=(v.clientX-d.x)*.009;GAR.p=clamp(GAR.p+(v.clientY-d.y)*.005,.03,1.1);d.x=v.clientX;d.y=v.clientY});for(const u of['pointerup','pointercancel'])e.addEventListener(u,()=>GAR.drag=null);e.addEventListener('wheel',v=>{if(GAR.on&&v.target===e)GAR.z=clamp(GAR.z*(1+v.deltaY*.001),.75,1.8)},{passive:true})}
/* orașul se pregătește în spatele ecranului de pornire */
let cityP=null;const prep=()=>cityP=cityP||(async()=>{try{opts.rules=false;const d=parseOSM(await cityMap());await loadCar();if(!photos)try{const f=await store('readonly',o=>o.get('fatade'));if(f)await loadPhotos(f)}catch(_){}if(current||$('start').style.display==='none')return;await playA(d,true);await lumini();valPune();if(VAL.on)render(0,true);await DES.sfarsit();cityOn=true;progEnd();zborJos();DES.inchide();valPorni()}catch(e){console.warn('pregatire: '+e.message);cityP=null;$('gata').hidden=true;$('err').textContent='Orașul nu s-a putut pregăti: '+e.message}})();
requestAnimationFrame(loop);if(!/fara-pregatire/.test(location.hash))setTimeout(prep,350);
(async()=>{try{if(await store('readonly',o=>o.count('harta')))$('again').hidden=false}catch(_){}})();

$('again').onclick=()=>{startAudio();open(store('readonly',o=>o.get('harta')))};
$('file').addEventListener('change',e=>{if(e.target.files[0])open([...e.target.files].map(f=>f.text()),true);e.target.value=''});
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();if(e.dataTransfer.files[0])open([...e.dataTransfer.files].map(f=>f.text()),true)});
$('demo').onclick=async()=>{startAudio();cityOn=false;$('err').textContent='Se încarcă mașina…';try{await loadCar();play(demoTown());$('err').textContent=''}catch(e){$('err').textContent=e.message}};
$('ffile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;$('err').textContent='Se citesc fațadele…';
 try{const t=await f.text();await loadPhotos(t);try{await store('readwrite',o=>o.put(t,'fatade'))}catch(_){}
  const n=Object.keys(photos.uv).length;$('err').textContent=n+' fațade adăugate.'+(current?'':' Acum se deschide harta.');if(current){const c=car&&{...car};play(current);if(c){car.x=c.x;car.z=c.z;car.a=c.a}}}
 catch(x){$('err').textContent=x.message}});
document.querySelectorAll('[data-o]').forEach(b=>{b.checked=opts[b.dataset.o];b.onchange=()=>{opts[b.dataset.o]=b.checked;applyOpts();if(b.dataset.o==='fps')$('fps').hidden=!b.checked;if(b.dataset.o==='photos'&&current&&photos)rebuild();b.blur()}});
for(const k of['dens','pdens']){const T=['fără','puține','mediu','multe','foarte aglomerat'].map(x=>k==='pdens'?x.replace('puține','puțini').replace('multe','mulți'):x),f=()=>{$(k+'T').textContent=T[opts[k]]};opts[k]=clamp(+opts[k]||0,0,4);$(k).value=opts[k];f();$(k).oninput=e=>{opts.densAles=1;opts[k]=+e.target.value;f();applyOpts()};$(k).onchange=e=>e.target.blur()}
$('again2').onclick=()=>{if(MOD.k==='cursa')return startMod('cursa');startExam();respawn(car)};$('free').onclick=()=>{if(NOI.rep){NOI.rep=0;$('result').hidden=true;running=true;if(NOI.then){const f=NOI.then;NOI.then=null;f()}return}if(COP.st==='pay')return copPaid();setMode(false)};$('redo').onclick=$('redo2').onclick=redo;$('explX').onclick=()=>$('expl').hidden=true;
addEventListener('keydown',e=>{if(e.code!=='KeyM'||e.repeat||!running||ED.on||e.target.matches&&e.target.matches('input,textarea'))return;if(opts.rules){if(exam&&exam.redo&&(!$('expl').hidden||exam.over))redo()}else if(MOD.k!=='cursa'&&COP.st==='calm'){if(MOD.k==='taxi'&&MOD.st>1)note('Traseul clientului e deja pe hartă. Altă destinație înseamnă renunțarea la tură.');mapPick()}});
$('hornb').addEventListener('pointerdown',()=>{startAudio();horn(true)});for(const ev of['pointerup','pointercancel','pointerleave'])$('hornb').addEventListener(ev,()=>horn(false));
applyOpts();
$('cam').onclick=e=>{nextCam();e.target.blur()};
/* repararea în cursă costă 5 secunde */
function fixCar(){if(inRace()){if(MOD.st===1)return;MOD.t+=3;note('Reparare: +3 secunde')}else if(viu()&&VN.pk&&VN.pk.bl)return note('Roata e blocată. Întâi se plătește deblocarea');if(REP.on||RST.on||FS.st&&FS.st<5||COP.st==='walk')return;const h=car.health,k=inRace()?0:repCost(car),f=()=>{const r=roadAt(car),up=Math.abs(car.gy-groundY(car.x,car.z))<.4;if(up&&!car.lost&&r&&r.d<-.6&&!npc.some(o=>Math.hypot(o.x-car.x,o.z-car.z)<5&&Math.abs(toLocal(car,o).x)<1.7)&&!inBuilding(car)){const p={x:car.x,z:car.z,a:car.a};place(p)}else respawn(car);if(k)plata(k,'reparație')};if(car.sink||h>.985&&!car.lost&&!car.pana)return f();repStart(f)}
$('reset').onclick=$('msg').lastChild.onclick=e=>{if(running)fixCar();e.target.blur()};
function showMenu(on){if(on)diag();$('menuP').hidden=!on;baniArata();if(on)rapArata();if(GAR.k==='garaj'&&!on)garView('');else if(on&&car&&document.querySelector('#menuP nav .on').dataset.tab==='masina')garView('garaj');if(on){for(const k in keys)keys[k]=false;joyEnd();running=false;if(au&&car)soundStep(car)}else if(car&&$('start').style.display==='none')running=true;$('goFort').hidden=!FORT}
$('more').onclick=e=>{document.body.classList.toggle('more');e.target.blur()};
$('opt').onclick=e=>{e.target.blur();if(current)showMenu(true)};$('resume').onclick=()=>showMenu(false);
$('menuP').addEventListener('pointerdown',e=>{if(e.target===$('menuP')&&!GAR.on)showMenu(false)});
document.querySelectorAll('#menuP nav [data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('#menuP nav [data-tab]').forEach(q=>q.classList.toggle('on',q===b));document.querySelectorAll('#menuP section').forEach(q=>q.hidden=q.dataset.p!==b.dataset.tab);const g=b.dataset.tab==='masina'&&!!car;if(g!==(GAR.k==='garaj'))garView(g?'garaj':'')});
$('goHome').onclick=()=>{showMenu(false);goHome()};
$('setHome').onclick=()=>{if(!GEO){note('Merge doar pe harta reală');return}opts.home={lat:GEO.lat-car.z/110540,lon:GEO.lon+car.x/GEO.k,a:car.a};applyOpts();note('Punctul de pornire a fost salvat');showMenu(false)};
$('defHome').onclick=()=>{showMenu(false);askLeave(()=>{opts.home=null;applyOpts();goHomeNow()},'Da, acasă')};
$('goFort').onclick=()=>{showMenu(false);askLeave(()=>jump(()=>{const g=FORT.g,p=g[24],n=roads.filter(s=>Math.hypot(s.a.x-p.x,s.a.z-p.z)<.5)[0],q=g[22];car=null;{const l=Math.hypot(q.x-p.x,q.z-p.z);respawn({x:p.x-(q.x-p.x)/l*5.5,z:p.z-(q.z-p.z)/l*5.5,a:Math.atan2(q.x-p.x,q.z-p.z),fix:true})};}),'Da, la Cetate')};
const showPaint=()=>{[...$('sw').children].forEach((q,j)=>q.className=j===colorIx?'on':'')};
COLORS.forEach((c,i)=>{const b=document.createElement('button');b.style.background=c[1];b.title=c[0];b.setAttribute('aria-label',c[0]);b.onclick=()=>{colorIx=i;opts.color=i;applyOpts();syncCar();showPaint();if(car)render(0,true)};$('sw').append(b)});showPaint();
const trT=k=>{const d=CARS[k].dr;return d===1?'tracțiune față':d===0?'tracțiune spate':'tracțiune integrală'};
const specT=k=>{const c=CARS[k];return c.cp+'\u00a0CP · 0–100\u00a0în\u00a0'+String(c.s).replace('.',',')+' s · '+c.vm+'\u00a0km/h'};
const carPick=k=>{if(car&&raceLock())return;if(car&&MODK()==='taxi'&&k!==carKey())return note('La taxi se conduce Dacia Logan sau Clasica');opts.car=k;opts.jante=null;applyOpts();syncCar(true);showCars();if(car)render(0,!GAR.on)},pickStep=d=>{const L=Object.keys(CARS).filter(k=>!REAL.ok||CARS[k].vt!==undefined||k==='sport'),i=L.indexOf(CARS[opts.car]?opts.car:'logan');carPick(L[(i+d+L.length)%L.length])};
$('gsL').onclick=()=>pickStep(-1);$('gsR').onclick=()=>pickStep(1);$('pkL').onclick=()=>pickStep(-1);$('pkR').onclick=()=>pickStep(1);$('carB').onclick=e=>{e.target.blur();if(!current)return;showMenu(true);document.querySelector('#menuP [data-tab=masina]').click()};
const MODK=()=>{try{return MOD.k}catch(e){return''}};
const showCars=()=>{const tx=car&&MODK()==='taxi',cn=tx?carKey():CARS[opts.car]?opts.car:'logan';$('carD').textContent=(tx?'Taxi: se conduce '+CARS[cn].n+'. ':'')+CARS[cn].d+'. '+specT(cn)+', '+trT(cn)+'.'+(tx&&cn!==opts.car&&CARS[opts.car]?' După tură revine '+CARS[opts.car].n+'.':'');$('pkN').textContent=$('garN').firstChild.textContent=CARS[cn].n;$('pkS').textContent=specT(cn);if(REAL.ok)[...$('carL').children].forEach(b=>b.hidden=CARS[b.dataset.c].vt===undefined&&b.dataset.c!=='sport');[...$('carL').children].forEach(b=>b.className=b.dataset.c===cn?'on':tx&&!/logan|clasica/.test(b.dataset.c)?'nu':'');document.querySelectorAll('#janteS button').forEach(b=>b.className=b.dataset.v===(opts.jante||CARS[opts.car].rim)?'on':'');{const no=!CARS[opts.car].rim;$('janteS').hidden=$('janteS').previousElementSibling.hidden=no}};
for(const k in CARS){const b=document.createElement('button'),n=document.createElement('b');b.dataset.c=k;const q=document.createElement('small');n.textContent=CARS[k].n;q.textContent=specT(k);b.append(n,q);b.onclick=()=>carPick(k);$('carL').append(b)}
document.querySelectorAll('#janteS button').forEach(b=>b.onclick=()=>{opts.jante=b.dataset.v;applyOpts();syncCar(true);showCars();if(car)render(0,!GAR.on)});showCars();
$('plateT').value=opts.plate;$('plateT').oninput=e=>{opts.plate=e.target.value.toUpperCase().slice(0,10).trim();applyOpts();drawPlate()};
$('vol').value=opts.vol;$('volT').textContent=opts.vol*10+'%';$('vol').oninput=e=>{opts.vol=+e.target.value;$('volT').textContent=opts.vol*10+'%';if(au)au.out.gain.value=vol();applyOpts()};
document.querySelectorAll('#bordS button').forEach(b=>{b.className=b.dataset.v===opts.bord?'on':'';b.onclick=()=>bordNou(b.dataset.v)});$('lumb').onclick=e=>{if(running)lumC();e.target.blur()};$('hazb').onclick=e=>{avarii();e.target.blur()};$('sL').onclick=()=>setBlink(1);$('sR').onclick=()=>setBlink(-1);
/* ================= TRASEE: drumul cel mai scurt pe benzile din oraș ================= */
function laneNear(p,h,max){let b=null,d=max||60;for(const l of net.lanes){if(!nearBox(l,p,d+2))continue;for(let u=0;u<=l.len;u+=3){const q=pos(l,u);let e=Math.hypot(q.x-p.x,q.z-p.z);if(h!==undefined&&q.dx*Math.sin(h)+q.dz*Math.cos(h)<.1)e+=30;if(e<d){d=e;b={l,s:u,d:e}}}}return b}
function findRoute(p,h,dest){
 const A=laneNear(p,h,120),B=laneNear(dest,undefined,300);if(!A||!B)return null;
 const goal=l=>l.e===B.l.e,D=new Map([[A.l,0]]),F=new Map(),Hp=[[0,A.l]],up=(x)=>{let i=Hp.push(x)-1;while(i){const j=(i-1)>>1;if(Hp[j][0]<=Hp[i][0])break;[Hp[i],Hp[j]]=[Hp[j],Hp[i]];i=j}},down=()=>{const r=Hp[0],x=Hp.pop();if(Hp.length){Hp[0]=x;let i=0;for(;;){let k=i,a=2*i+1;if(a<Hp.length&&Hp[a][0]<Hp[k][0])k=a;if(a+1<Hp.length&&Hp[a+1][0]<Hp[k][0])k=a+1;if(k===i)break;[Hp[i],Hp[k]]=[Hp[k],Hp[i]];i=k}}return r};
 let end=null;const near=l=>{let s=0,d=1e9;for(let u=0;u<=l.len;u+=2){const q=pos(l,u),e=Math.hypot(q.x-dest.x,q.z-dest.z);if(e<d){d=e;s=u}}return s};
 if(goal(A.l)&&near(A.l)>=A.s)end=A.l;
 while(!end&&Hp.length){const[c,l]=down();if(c>D.get(l)+1e-6)continue;if(l!==A.l&&goal(l)){end=l;break}for(const k of l.next){const n=k.b,v=c+(k.len+n.len)/n.limit+(Math.abs(k.ang)>.6?2.5:0)+(k.uturn?6:0);if(v<(D.has(n)?D.get(n):1e9)){D.set(n,v);F.set(n,k);up([v,n])}}}
 if(!end)return null;const seq=[];for(let l=end;l!==A.l;){const k=F.get(l);seq.unshift(k);l=k.a}
 const pts=[],T=[];let len=0;const add=P=>{for(const q of P.pts){const z=pts[pts.length-1];if(z){const d=Math.hypot(q.x-z.x,q.z-z.z);if(d<.05)continue;len+=d}pts.push({x:q.x,z:q.z})}},sE=near(end);
 if(!seq.length)add(cutPath(A.l,Math.min(A.s,sE-.5),Math.max(sE,A.s+.5)));else{add(cutPath(A.l,Math.min(A.s,A.l.len-.5),A.l.len));let ex=0,rs=0;seq.forEach((k,i)=>{
   const ra=k.a.e.w.r.round,rb=k.b.e.w.r.round,nm=k.b.e.w.t.name||'';if(!ra&&rb){ex=0;rs=len;T.push({s:len,ring:1,ex:1,nm})}else if(ra){if(!rb||k.a.next.some(q=>!q.b.e.w.r.round))ex++;if(!rb){const t=T[T.length-1];if(t&&t.ring){t.ex=ex;t.nm=nm}}}else if(k.node.real&&Math.abs(k.ang)>.5||k.uturn)T.push({s:len,ang:k.uturn?3:k.ang,nm});
   add(k);add(i===seq.length-1?cutPath(k.b,0,Math.max(.6,sE)):k.b)})}
 const P=mkPath(pts);return{P,T,dest,end:pts[pts.length-1]};
}
/* ---------- traseul activ: linie pe asfalt, săgeți, hartă mică ---------- */
let NAV=null,navMesh=null,modObj=[];
function navSet(dest,opt){const r=findRoute(car,car.a,dest);if(!r)return null;NAV=Object.assign(r,{s:0,off:0,t:0},opt);navDraw();return NAV}
function navOff(){NAV=null;if(navMesh)navMesh.visible=false}
function navProject(r,p,fw){let b=r.s,d=1e9;for(let u=Math.max(0,r.s-12);u<=Math.min(r.P.len,r.s+(fw||60));u+=2){const q=pos(r.P,u),e=Math.hypot(q.x-p.x,q.z-p.z)+Math.abs(u-r.s)*.02;if(e<d){d=e;b=u}}return{s:b,d}}
function navStep(dt){if(!NAV)return;const n=NAV;n.t-=dt;if(n.t>0)return;n.t=.2;const q=navProject(n,car);n.s=q.s;n.off=q.d>22?n.off+.2:0;
 if(n.off>1.6&&!n.fix){n.off=0;const r=findRoute(car,car.a,n.dest);if(r)NAV=Object.assign(r,{s:0,off:0,t:0,kind:n.kind,name:n.name,mut:n.mut})}navDraw()}
function navDraw(){if(!NAV)return;if(NAV.mut){if(navMesh)navMesh.visible=false;return}
 if(!navMesh||navMesh.parent!==scene){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(60*18),3));navMesh=new THREE.Mesh(g,atm(new THREE.MeshBasicMaterial({color:C('#1f86ff'),transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}),'none'));navMesh.frustumCulled=false;navMesh.renderOrder=-4.5;scene.add(navMesh)}
 const a=navMesh.geometry.attributes.position.array;let k=0,o=null;for(let i=0;i<=60;i++){const u=NAV.s+4+i*3;if(u>NAV.P.len)break;const p=pos(NAV.P,u),y=G(p.x,p.z)+.05,w=.42,c=[p.x-p.dz*w,y,p.z+p.dx*w,p.x+p.dz*w,y,p.z-p.dx*w];if(o){a.set([...o,c[0],c[1],c[2],o[3],o[4],o[5],c[3],c[4],c[5],c[0],c[1],c[2]],k*18);k++}o=c}
 navMesh.geometry.setDrawRange(0,k*6);navMesh.geometry.attributes.position.needsUpdate=true;navMesh.visible=k>0}
const kmT=m=>m>=950?(m/1000).toFixed(1).replace('.',',')+' km':m>=95?Math.round(m/10)*10+' m':Math.max(0,Math.round(m/5)*5)+' m',secT=s=>{s=Math.max(0,s);return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')};
/* următoarea manevră */
function navHint(){const n=NAV,t=n.T.find(q=>q.s>n.s-3),L=n.P.len-n.s;if(n.off>.5)return['↺','Revenire pe traseu',''];if(!t||t.s-n.s>L)return['⚑',kmT(L),n.name?'până la '+n.name:'până la destinație'];
 const d=kmT(t.s-n.s);if(t.ring)return['⟲','Sens giratoriu în '+d,'ieșirea '+t.ex+(t.nm?', '+t.nm:'')];return[t.ang>=2.6?'↶':t.ang>0?'↰':'↱',(t.ang>=2.6?'Întoarcere':t.ang>0?'Stânga':'Dreapta')+' în '+d,t.nm]}
let taskQ=false;const task=(ic,a,b,pol)=>{if(taskQ)return;const e=$('task');e.hidden=ic===null;document.body.classList.toggle('tk',ic!==null);if(ic===null)return;e.className='box'+(pol?' pol':'');e.children[0].textContent=ic;const q=e.children[1].children;if(q[0].textContent!==a)q[0].textContent=a;if(q[1].textContent!==b)q[1].textContent=b||''};
/* semne în oraș: cerc pe asfalt cu lumină, poartă de cursă, om care așteaptă */
function ringMark(x,z,col,r){const g=new THREE.Group(),y=G(x,z),m=(o,s)=>atm(new THREE.MeshBasicMaterial({color:C(col),transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,fog:false,...s}),'none'),a=new THREE.Mesh(new THREE.RingGeometry(r*.82,r,40),m(.85,{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));a.rotation.x=-Math.PI/2;a.position.y=.06;const b=new THREE.Mesh(new THREE.CylinderGeometry(r*.9,r*.9,14,28,1,true),m(.13));b.position.y=7;g.add(a,b);g.position.set(x,y,z);scene.add(g);modObj.push(g);return g}
function gate(P,s,text,col){const p=pos(P,s),g=new THREE.Group(),y=G(p.x,p.z),L=mat=>new THREE.MeshLambertMaterial(mat),post=L({color:C('#d8dadc')});for(const k of[-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(.3,6,.3),post);m.position.set(k*6.4,3,0);m.castShadow=true;g.add(m)}
 const t=tex(1024,128,q=>{q.fillStyle=col;q.fillRect(0,0,1024,128);q.fillStyle='#fff';for(let i=0;i<8;i++)for(let j=0;j<4;j++)if((i+j)%2){q.fillRect(i*16,j*32,16,32);q.fillRect(896+i*16,j*32,16,32)}q.font='800 78px system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(text,512,68)});
 const f=L({map:t});f.userData.k='sign';const b=new THREE.Mesh(new THREE.PlaneGeometry(12.8,1.6),f);b.position.y=5.5;b.rotation.y=Math.PI;const b2=new THREE.Mesh(b.geometry,f);b2.position.set(0,5.5,.04);g.add(b,b2);g.position.set(p.x,y,p.z);g.rotation.y=Math.atan2(p.dx,p.dz);scene.add(g);modObj.push(g)}
/* ================= OAMENI CARE JOACĂ UN ROL: clientul de taxi, polițistul ================= */
const rndLook=()=>{const R=a=>C(a[Math.floor(Math.random()*a.length)]);return{skin:R(SKIN),top:R(CLOTH),leg:R(PANTS),hair:R(HAIR)}};
function actor(x,z,a,look,o){const p=Object.assign({x,z,a,st:'act',v:1.5,t:0,t0:0,h:.98,mv:0,side:0,path:[],mod:1,act:1},look||rndLook(),o);peds.unshift(p);return p}
const actGone=p=>{const i=peds.indexOf(p);if(i>=0)peds.splice(i,1)};
function actStep(p,dt){let sp=0;p.road=onRoad(p,0);if(p.man!==undefined){p.sp=p.man;p.t+=dt*p.man*4.6;p.mv+=((p.man>0?1:0)-p.mv)*Math.min(1,dt*8);return}if(p.path.length&&!p.sit)actDrum(p);
 if(p.sit){p.t0+=dt;const k=sat(p.t0/.85),e=k*k*(3-2*k),f=p.sit.out?1-e:e,A=p.sit.a,B=p.sit.b;p.x=A.x+(B.x-A.x)*f;p.z=A.z+(B.z-A.z)*f;p.low=f;p.a+=wrap(p.sit.dir-p.a)*Math.min(1,dt*6);p.road=true;if(k>=1){const g=p.sit.done;p.sit=null;p.low=0;g&&g(p)}}
 else if(p.path.length){const q=p.path[0],dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);sp=p.v;const m=Math.min(d,sp*dt);if(d>.01){p.x+=dx/d*m;p.z+=dz/d*m;p.a+=wrap(Math.atan2(dx,dz)-p.a)*Math.min(1,dt*8)}if(d<.12){p.path.shift();if(!p.path.length&&p.cb){const f=p.cb;p.cb=null;f(p)}}}
 else if(p.look)p.a+=wrap(Math.atan2(p.look.x-p.x,p.look.z-p.z)-p.a)*Math.min(1,dt*5);
 p.sp=sp;p.t+=dt*sp*4.6;p.mv+=((sp>0?1:0)-p.mv)*Math.min(1,dt*8)}
/* drum pe lângă mașină, fără să treacă prin ea */
function around(from,to,side){const l=toLocal(car,from),hw=(CAR.t?CAR.t.hw:1)+.75,hl=(CAR.t?CAR.t.hl:2.2)+.6,P=[];if(Math.sign(l.x)!==side||Math.abs(l.x)<hw-.1){const z=l.z>=0?hl:-hl;if(Math.sign(l.x)!==side&&Math.abs(l.z)<hl&&Math.abs(l.x)>.3)P.push({x:Math.sign(l.x)*hw,z});P.push({x:side*hw,z:clamp(l.z,-hl,hl)>=0&&Math.abs(l.z)<hl?z:l.z})}P.push(to);return P.map(q=>toWorld(car,q))}
/* după ce și-a terminat rolul, omul devine pieton obișnuit */
function actFree(p){nearNet();let b=null,d=26;for(const w of net.walks){if(!nearBox(w,p,d))continue;for(let u=0;u<=w.len;u+=2){const q=pos(w,u),e=Math.hypot(q.x-p.x,q.z-p.z);if(e<d){d=e;b={wk:w,s:u,dir:Math.random()<.5?1:-1}}}}p.act=p.mod=0;p.look=null;if(!b){p.gone=1;return actGone(p)}p.st='corner';p.to=b;p.side=(Math.random()-.5)*.8;p.v=1.2+Math.random()*.4;p.skip=null}
const seatW=s=>toWorld(car,{x:s*carMesh.seat.x,z:carMesh.seat.zb+.12}),doorW=s=>({x:s*(CAR.t.hw+.42),z:-.72});
function taxiBoard(){const p=MOD.cl.p,s=toLocal(car,p).x>=0?1:-1;MOD.st=1.5;MOD.side=s;MOD.hold=1;MOD.look={skin:p.skin,top:p.top,leg:p.leg,hair:p.hair,k:p.k,iS:p.iS,ps:p.ps,h:p.h};MOD.t=0;for(const o of modObj)scene.remove(o);modObj=[];p.wave=0;p.look=null;p.v=1.9;p.path=around(p,doorW(s),s);
 p.cb=()=>{doorSet(s,true);p.look=toWorld(car,{x:0,z:-.6});setTimeout(()=>{},0);p.wait=.45;p.after=()=>{p.t0=0;p.sit={a:{x:p.x,z:p.z},b:seatW(s),dir:car.a,done:()=>{actGone(p);doorSet(s,false);MOD.cl=null;MOD.go=.7}}}}}
function taxiDrop(){MOD.st=3;MOD.hold=1;MOD.t=0;const out=k=>toWorld(car,{x:k*(CAR.t.hw+1.7),z:-.7}),s=!onRoad(out(-1),-.6)||onRoad(out(1),-.6)?-1:1,L=MOD.look||rndLook();if(carMesh.rider){carMesh.susp.remove(carMesh.rider);carMesh.rider=null}doorSet(s,true);
 const w=seatW(s),p=actor(w.x,w.z,car.a,L,{low:1});MOD.cl={p};p.t0=-.35;p.sit={out:1,a:toWorld(car,doorW(s)),b:w,dir:car.a-s*Math.PI/2+Math.PI,done:()=>{const q=toWorld(car,{x:s*(CAR.t.hw+2.1),z:-1.3});p.path=[q];p.cb=()=>{doorSet(s,false);p.look=car;p.wave=.9;p.wait=1;p.after=()=>{p.wave=0;MOD.cl=null;MOD.go=.01;actFree(p)}}}}}
function actWait(p,dt){if(!(p.wait>0))return;p.wait-=dt;if(p.wait<=0){const f=p.after;p.after=null;f&&f(p)}}
/* polițistul: coboară, vine la geamul șoferului și abia apoi apare amenda */
const COPL=()=>({skin:C('#e0b08c'),top:C('#c9d92b'),leg:C('#141d38'),hair:C('#2a1c12')});
function copWalk(caught){COP.st='walk';COP.t=0;COP.hold=1;COP.fz=0;siren(false);const o=cops().filter(q=>q.chase).sort((a,b)=>Math.hypot(a.x-car.x,a.z-car.z)-Math.hypot(b.x-car.x,b.z-car.z))[0];if(!o||car.sink)return copEnd(caught);
 const so=latura(o,1),hw=CAR.t?CAR.t.hw:1,hl=CAR.t?CAR.t.hl:2.2,lib=x=>{const q=toWorld(car,{x,z:.05});return!inBuilding(q)&&!inBuilding(toWorld(car,{x:x+Math.sign(x)*.3,z:.05}))},sc=lib(hw+.5)?1:-1;COP.car=o;COP.sc=sc;o.ret=0;
 COP.p=iese(o,so,COPL(),{cop:1},p=>{const D=Math.hypot(p.x-car.x,p.z-car.z);p.v=D>11?2.9:1.8;const l=toLocal(car,p);p.path=(l.z<-hl||Math.sign(l.x)!==sc?[{x:sc*(hw+.6),z:l.z<0?Math.min(l.z,-hl-.5):l.z}]:[]).concat({x:sc*(hw+.52),z:.02}).map(q=>toWorld(car,q));
  p.cb=()=>{COP.fz=1;WIN.w=sc>0?1:0;p.look=toWorld(car,{x:sc*.4,z:.05});p.salute=1;p.wait=1.7;p.after=()=>{p.salute=0;p.do=null;p.wait=1.2;p.after=()=>{COP.fz=2;p.do='scrie';p.wait=copRut()?3:5.5;p.after=()=>{p.do=null;p.wait=.6;p.after=()=>copEnd(caught)}}}}})}
function copBackIn(){const p=COP.p,o=COP.car;COP.p=null;COP.fz=0;WIN.w=0;if(!p||!peds.includes(p))return;if(!o||!npc.includes(o))return actFree(p);o.ret=1;p.look=null;p.v=1.8;const s=latura(o,1),l=toLocal(car,p),hw=CAR.t?CAR.t.hw:1,hl=CAR.t?CAR.t.hl:2.2,oz=toLocal(car,o).z;p.path=oz<-hl?[toWorld(car,{x:Math.sign(l.x)*(hw+.6),z:-hl-.4})]:[];if(toLocal(o,p).x*s<o.t.hw)p.path.push(toWorld(o,{x:s*(o.t.hw+.7),z:o.t.hl+.5}));intra(p,o,s,()=>{o.ret=0;copBack(o)})}
function person(x,z,a){const g=omStatic('m',{top:C('#b3261e'),skin:C('#e0b08c'),hair:C('#3a2a1e'),leg:C('#23293a')},{wave:1,umbra:1});g.position.set(x,G(x,z)+.13,z);g.rotation.y=a;scene.add(g);modObj.push(g);return g}
/* obiectele misiunii (porți, cercuri) au geometrii, texturi și materiale proprii: se eliberează o singură dată */
function modClear(){const S=new Set();for(const o of modObj){scene.remove(o);o.traverse(q=>{if(!q.isMesh)return;S.add(q.geometry);for(const m of[].concat(q.material)){S.add(m);if(m.map)S.add(m.map)}})}for(const q of S)q.dispose();modObj=[]}
/* ================= ȘOFERI CARE URMĂRESC UN DRUM: rivali și poliție ================= */
const PD={lane:true,to:{},len:1e9,pts:[{x:0,z:0}],l:[0],next:[],cr:[],limit:14};
function drive(o,dt,vmax,lat,acc){
 const g=ICE?.45:GRIP,R=o.P;{let b=o.ps,d=1e9;for(let u=Math.max(0,o.ps-2);u<Math.min(R.len,o.ps+12+o.v*.3);u+=1){const q=pos(R,u),e=Math.hypot(q.x-o.x,q.z-o.z);if(e<d){d=e;b=u}}o.ps=b;o.offP=d}
 // viteza din curbe: se privește înainte și se frânează la timp
 let v=vmax;for(let d=0;d<70;d+=7){if(o.ps+d+12>R.len)break;const a=pos(R,o.ps+d),b=pos(R,o.ps+d+12),t=Math.abs(angle(a.dx,a.dz,b.dx,b.dz));if(t>.05)v=Math.min(v,Math.sqrt(Math.max(9,7.5*g*12/t*(lat||1))+2*6*g*d))}
 // ocolire: mașina din față pe aceeași linie
 let want=o.lt!==undefined&&!o.pleaca&&R.len-o.ps<34?o.lt:0;const s=Math.sin(o.a),k=Math.cos(o.a),PL=o.sal||o.acu||o.tel||o.cur||VN.crew===o;if(PL){let T=o.cur?o.curT||0:want;const rm=R.len-o.ps;if((o.acu||o.tel)&&!o.pleaca&&rm<34&&!(o.tel&&o.v<.5)){const e=pos(R,Math.min(R.len,o.ps+4));T=-margine(e,o.t.hw,Math.atan2(e.dx,e.dz))}else if((o.sal||o.acu)&&!o.lin&&!o.pleaca){const r=roadAt(o),w=r&&r.s;if(w&&!w.oneway&&w.w-2*(w.park||0)>=7)T=1.5}const p=planO(o,dt,v,T);if(!p)return;want=p.off;v=p.v}else for(const L of[npc,[car]])for(const m of L){if(m===o||m===car&&(o.cop||o.lt!==undefined))continue;const dx=m.x-o.x,dz=m.z-o.z,al=dx*s+dz*k,la=dx*k-dz*s;if(al<1||al>9+o.v*1.1||Math.abs(la)>2.5)continue;want=la>0?-2.7:2.7;const mv=m===car?m.fwd:m.v*Math.cos(m.a-o.a);if(al<6.5&&Math.abs(la)<1.7)v=Math.min(v,Math.max(2.5,mv));}if(o.v>.5||v<3)v=omInFata(o,v);
 if(PL);else if(want&&want!==o.lt){const r=roadAt(o),w=r&&r.s;if(w&&w.park){const D=(w.w-2*w.park)/4-1.05;if(want<-D)want=D<2.2?2.7:-D}}
 o.lat=(o.lat||0)+clamp(want-(o.lat||0),-3.2*dt,3.2*dt);
 const q=pos(R,Math.min(R.len,o.ps+5+o.v*.55)),tx=q.x+q.dz*o.lat,tz=q.z-q.dx*o.lat,da=wrap(Math.atan2(tx-o.x,tz-o.z)-o.a),w=clamp(da*3.2,-1,1)*Math.min(2.4,9.5*g/Math.max(3,o.v));
 if(Math.abs(da)>1.2)v=Math.min(v,5);const a=clamp((v-o.v)*2.5,-8.5*g,(acc||4.6)*g);o.v=Math.max(0,o.v+a*dt);o.brake=a<-1.2?1:0;o.a+=w*dt*Math.min(1,o.v/2.5);o.steer=clamp(da*1.4,-.5,.5);o.spin+=o.v*dt/o.t.wr;o.pitch=(o.pitch||0)+(-a*.007-(o.pitch||0))*Math.min(1,dt*6);o.roll=(o.roll||0)+(w*o.v*.006-(o.roll||0))*Math.min(1,dt*6);
 const nx=o.x+Math.sin(o.a)*o.v*dt,nz=o.z+Math.cos(o.a)*o.v*dt;const zid=[[-1,1],[1,1],[0,1.05],[-1,0],[1,0]].some(([e,f])=>inBuilding({x:nx+Math.sin(o.a)*o.t.hl*f+Math.cos(o.a)*o.t.hw*e,z:nz+Math.cos(o.a)*o.t.hl*f-Math.sin(o.a)*o.t.hw*e}));if(zid){o.v*=.6;if(o.chase&&(o.zt=(o.zt||0)+dt)>.5){o.zt=0;const r=findRoute(o,o.a,car);if(r){o.P=r.P;o.ps=0;o.rt=2.5}}const z=pos(R,o.ps);o.x+=(z.x-o.x)*Math.min(1,dt*2.5);o.z+=(z.z-o.z)*Math.min(1,dt*2.5);o.a+=wrap(Math.atan2(z.dx,z.dz)-o.a)*Math.min(1,dt*3)}else{o.x=nx;o.z=nz}
}
/* după ciocnire, mașina își reia drumul */
function drvStep(o,dt){if(o.free){freeStep(o,dt);o.freeT+=dt;if(o.freeT>1&&Math.hypot(o.f0.vx,o.f0.vz)<3){o.free=false;o.v=1;o.hurt=false}return}o.drv(o,dt)}
/* ================= MODURI DE JOC ================= */
const MOD={k:'plimbare',st:0,t:0},best=()=>opts.rec=opts.rec||{};
const inRace=()=>MOD.k==='cursa'&&(MOD.st===1||MOD.st===2),raceLock=()=>{if(!inRace())return false;note('În timpul cursei rămân mașina, stilul și vremea de la start');return true},recK=()=>opts.stil==='fun'?'cursaF':'cursa';
/* ---------- cât costă reparațiile: după mașină și după cât de lovită e ---------- */
const PRET={logan:12000,sandero:14000,duster:17000,golf4:8000,golf8:38000,jetta:16000,taigo:26000,octcombi:14000,oct14:20000,oct25:34000,toledo:15000,exeo:17000,alhambra:16000,audi:26000,a8:45000,sq8:80000,tesla:60000,hiace:18000,clasica:6000,sport:60000},DATL=-10000;
function repCost(c){const h=c.health,P=PRET[carKey()]||15000;return c.dead?P:h>=.975&&!c.lost?0:Math.max(100,Math.round(P*Math.pow(1-h,1.25)/10)*10+(c.lost?600:0))}
/* doar pe Realist: peste 10.000 lei datorie, banii se fac la taxi */
const datornic=()=>opts.viu!==false&&!FUN()&&!opts.rules&&bani()<DATL;
function datStep(v){if(!datornic()||MOD.k==='taxi'||MOD.k==='scoala'||v>1||car.dead||car.lost||car.sink||REP.on||COP.st!=='calm'||ACC.a&&ACC.a.t<4||VN.plt)return;startMod('taxi')}
const FUN=()=>opts.stil==='fun';let POW=1,FG=1,DMG=1;
function stilApply(){POW=FUN()?1.75:1;FG=FUN()?1.18:1;DMG=FUN()?.4:1}
function startMod(k){if(!car)return;if(EXZ.on)exzGata();const dat=datornic()&&k!=='scoala';if(dat)k='taxi';for(let i=peds.length-1;i>=0;i--)if(peds[i].mod)peds.splice(i,1);doorSet(-1,false);COP.hold=0;for(let i=npc.length-1;i>=0;i--)if(npc[i].rival)npc.splice(i,1);modClear();navOff();$('result').hidden=true;$('expl').hidden=true;$('cnt').textContent='';$('toasts').textContent='';task(null);Object.assign(MOD,{k,st:0,t:0,hold:0,sum:0,n:0,cl:null});opts.rules=k==='scoala';syncCar();if(opts.rules){copsOff();startExam()}else exam=opts.pol?newExam():null;if(SAL.v)SAL.T=999;noiSync();$('rapB').hidden=!NOI.on;applyOpts();showMode();showCars();blinkP=0;
 if(dat)setTimeout(()=>note('Datorie peste 10.000 lei: se plătește din taxi. Fiecare client scade cel puțin 1.000 lei'),900);
 if(k==='taxi')taxiNext();else if(k==='cursa')raceStart();else if(k==='traseu')mapPick()}
/* destinații cu nume, din hartă */
function places(){const L=edLayers();if(!L.pl){const S=new Set();L.pl=L.names.filter(n=>(n.b||n.p)&&n.n.length>3&&!/^(bl|bloc|sc|scara|corp|bancomat|atm|easybox)\b/i.test(norm(n.n))&&!S.has(n.n)&&S.add(n.n)&&/^[^a-zăâîșț]/.test(n.n)&&!/^(case?|magazine?|magzin|firma|depozit|vulcanizare|mobila|cabinet medical|garaje?|anexa|parcare|toaleta)\b(?! \S+ \S+ \S)/i.test(norm(n.n))&&laneNear(n,undefined,130))}return L.pl}
/* ---------- taxi ---------- */
function taxiNext(){MOD.st=1;MOD.hold=0;MOD.cl=null;MOD.go=0;modClear();taxiLed();let B=null,nr=0;
 // dintre câțiva clienți din apropiere se alege cel la care se ajunge cel mai repede pe drum
 for(let k=0;k<70&&nr<4;k++){const l=net.lanes[Math.random()*net.lanes.length|0];if(l.len<25||l.e.w.r.round||l.to.ring)continue;const u=l.len*(.35+Math.random()*.3),p=pos(l,u),d=Math.hypot(p.x-car.x,p.z-car.z);if(d<110||d>(k<45?420:900)||H(p.x,p.z)>1)continue;
  let o=1.6;while(o<9&&onRoad({x:p.x-p.dz*o,z:p.z+p.dx*o},.3))o+=.4;const c={x:p.x-p.dz*o,z:p.z+p.dx*o};if(o>=9||inBuilding(c)||inWater(c))continue;const r=findRoute(car,car.a,p);if(!r)continue;nr++;if(!B||r.P.len<B.r.P.len)B={r,p,c}}
 if(B&&navSet(B.p,{name:'client'})){const{p,c}=B;MOD.cl={...c,px:p.x,pz:p.z,p:actor(c.x,c.z,Math.atan2(p.x-c.x,p.z-c.z),null,{wave:1,look:car}),m:ringMark(p.x,p.z,'#ffc21f',4)};MOD.t=0;return}
 note('Nu este niciun client în apropiere');startMod('plimbare')}
/* unde merg oamenii cu taxiul: mai des la școli, piață, spital, bănci, biserici, gară; uneori acasă sau în alt loc */
const TXL=[[/spital|urgen|policlinic|medic|clinic|dispensar|farmaci|stomatolog|laborator/i,16,'sanatate'],[/liceu|colegiu|[sș]coal|gr[aă]dini|cre[sș]|afterschool/i,18,'scoala'],[/^pia[tț]|pia[tț]a|\bobor|bazar/i,14,'piata'],[/banc|\bbcr\b|\bbrd\b|raiffeisen|\bcec\b|\bing\b|po[sș]ta/i,12,'banca'],[/biseric|m[aă]n[aă]stir|catedral|paroh|adormirea|sf[aâ]nt|capel/i,13,'biserica'],[/kaufland|lidl|penny|profi|carrefour|mall|shopping|magazin|market/i,11,'magazin'],[/autogar|\bgar[aă]\b|statia cfr/i,9,'gara'],[/prim[aă]ri|judec[aă]tor|poli[tț]i|finan[tț]e|notar|casa de cultur|bibliotec|muzeu|cinema|cetat|hotel|pensiun|restaurant|cafe|pizz/i,10,'altele']];
const TXU=[];
function taxiFel(n){if(/curier|judec|pompier|poli[tț]i/i.test(n.n))return'altele';const t=n.t||{},a=String(t.amenity||'');if(/school|kindergarten|college/.test(a))return'scoala';if(/place_of_worship/.test(a)||/church|chapel/.test(t.building||''))return'biserica';if(/bank|post_office/.test(a))return'banca';if(/marketplace/.test(a))return'piata';if(/hospital|clinic|doctors|pharmacy|dentist/.test(a))return'sanatate';if(/bus_station/.test(a))return'gara';if(/supermarket|mall/.test(t.shop||''))return'magazin';for(const[r,,k]of TXL)if(r.test(n.n))return k;return''}
function taxiAles(L){const G1={};for(const n of L){const k=taxiFel(n)||'rest';(G1[k]=G1[k]||[]).push(n)}const W=Object.keys(G1).map(k=>[k,(k==='rest'?9:(TXL.find(q=>q[2]===k)||[0,8])[1])*(TXU.slice(-2).includes(k)?.25:1)]);let r=Math.random()*W.reduce((a,b)=>a+b[1],0),k=W[0][0];for(const[f,p]of W)if((r-=p)<0){k=f;break}TXU.push(k);if(TXU.length>6)TXU.shift();const S=G1[k];return S[Math.random()*S.length|0]}
function taxiGo(){const L=places(),P=L.filter(n=>{const d=Math.hypot(n.x-car.x,n.z-car.z);return d>350&&d<2300});const gr=P.length?P:L,n=taxiAles(gr);if(!n||!navSet(n,{name:n.n}))return taxiNext();
 modClear();const e=NAV.end;ringMark(e.x,e.z,'#35d07a',4.5);MOD.st=2;MOD.len=NAV.P.len;MOD.left=NAV.P.len/8.2+30;MOD.cf=100;MOD.name=n.n;taxiLed();note('„Bună ziua! Până la '+n.n+', vă rog.”')}
function taxiStep(dt){const v=Math.hypot(car.vx,car.vz);
 if(MOD.st===1&&MOD.cl){const d=Math.hypot(car.x-MOD.cl.px,car.z-MOD.cl.pz);task('🚕',d<14?'Oprire lângă client':'Client la '+kmT(NAV?NAV.P.len-NAV.s:d),taxiSum());MOD.t=d<9&&v<.7?MOD.t+dt:0;MOD.cl.p.look=car;if(MOD.t>.6)taxiBoard();return}
 if(MOD.st===1.5||MOD.st===3){MOD.t+=dt;task('🚕',MOD.st===3?'Clientul coboară':'Clientul urcă',taxiSum());if(MOD.go>0&&(MOD.go-=dt)<=0||MOD.t>16){MOD.hold=0;MOD.go=0;if(MOD.cl&&MOD.cl.p&&MOD.cl.p.act)actGone(MOD.cl.p);doorSet(MOD.side||-1,false);MOD.st===3?taxiNext():taxiGo()}return}
 if(MOD.st!==2||!NAV)return;if(!RST.on)MOD.left-=dt;const j=Math.max(Math.abs(car.ax),Math.abs(car.ay));if(j>6.2)MOD.cf-=dt*14;MOD.cf=clamp(MOD.cf,0,100);const h=navHint(),e=NAV.end,d=Math.hypot(car.x-e.x,car.z-e.z);
 task(h[0],d<16?'Oprire la destinație':h[1],MOD.name+' · '+(MOD.left>0?secT(MOD.left):'întârziere')+' · confort '+Math.round(MOD.cf)+'%');MOD.t=d<10&&v<.7?MOD.t+dt:0;
 if(MOD.t>.7){const fare=4+3.6*MOD.len/1000,tip=MOD.cf>55?fare*.35*(MOD.cf-55)/45*(MOD.left>0?1:.35):0,tot=Math.round((fare+tip)*10)/10;MOD.sum+=tot;MOD.n++;const b=best();if(MOD.sum>(b.taxi||0)){b.taxi=MOD.sum;applyOpts()}note('Cursă încheiată: '+lei(fare)+(tip>.5?' și bacșiș '+lei(tip):', fără bacșiș'));if(datornic()){const r=Math.min(-bani()+DATL+10,Math.max(1000,Math.round(-bani()*.2/10)*10));plata(-r,'rată din datorie, plătită prin taxi')}plata(-tot,'cursă de taxi');taxiDrop()}}
const lei=v=>v.toFixed(2).replace('.',',').replace(',00','')+' lei',taxiSum=()=>MOD.n?MOD.n+(MOD.n===1?' cursă, ':' curse, ')+lei(MOD.sum)+(best().taxi?' (record '+lei(best().taxi)+')':''):'prima cursă din tură';
/* ---------- cursa până la Cetate ---------- */
function raceStart(){if(!FORT){note('Cursa merge doar pe harta orașului');return startMod('plimbare')}
 const h=(()=>{const R=net.lanes.filter(l=>/eminescu/i.test(l.e.w.t.name||'')&&!l.e.w.r.round);R.sort((a,b)=>b.len-a.len);return R})();let r=null;const D=FORT.g[23];for(const l of h.slice(0,6)){const p=pos(l,2),a=findRoute(p,Math.atan2(p.dx,p.dz),D);if(a&&(!r||a.P.len<r.P.len))r=a}
 if(!r){note('Nu există drum până la Cetate pe această hartă');return startMod('plimbare')}
 NAV=Object.assign(r,{s:0,off:0,t:0,fix:1,name:'Cetate'});MOD.P=r.P;for(let i=npc.length-1;i>=0;i--){const q=navProject({P:r.P,s:30},npc[i],90);if(q.d<9)npc.splice(i,1)}
 const p=pos(r.P,3),C0=['#1f5fd0','#e0a21c','#2f9a4a'];place({x:p.x,z:p.z,a:Math.atan2(p.dx,p.dz)});npc=npc.filter(o=>Math.hypot(o.x-car.x,o.z-car.z)>12);
 for(let i=0;i<3;i++){const s=12+i*8.5,q=pos(r.P,s),o=Object.assign(newVeh(q.x,q.z,Math.atan2(q.dx,q.dz),REAL.ok?[REAL.sandero,REAL.logan,REAL.duster][i]:[1,0,1][i]),{rival:i+1,path:PD,s:0,P:r.P,ps:s,f:1,id:2+i,col:C(C0[i]),skill:[.90,.95,1][i],drv:rivalDrive});{const h=[1.5,-1.5,1.5][i];o.lat=h;o.x+=q.dz*h;o.z-=q.dx*h}npc.push(o)}
 gate(r.P,38,'START','#b3161c');gate(r.P,r.P.len-6,'SOSIRE','#b3161c');for(let s=500;s<r.P.len-250;s+=500)gate(r.P,s,kmT(r.P.len-s),'#1d3fa0');
 MOD.st=1;MOD.hold=1;MOD.t=3.6;MOD.done=0;navDraw();render(0,true)}
/* cât mai are de mers botul mașinii până la linia de sosire; linia e chiar sub poartă */
function laLinie(o,hl,P){const q=P.lin||(P.lin=pos(P,P.len-6)),x=o.x+Math.sin(o.a)*hl-q.x,z=o.z+Math.cos(o.a)*hl-q.z;return{d:-(x*q.dx+z*q.dz),l:Math.abs(x*q.dz-z*q.dx)}}
function treceLinia(o,hl,P,T,dt){const e=laLinie(o,hl,P),a=o.lin;o.lin=e.d;return e.d<=0&&a>0&&a<30&&e.l<14?T+dt*a/(a-e.d):0}
function rivalDrive(o,dt){if(MOD.hold||MOD.k!=='cursa'){o.v=0;return}if(o.fin||o.ps>o.P.len-2){if(!o.fin)o.fin=MOD.t+dt;o.v=Math.max(0,o.v-7*dt);o.x+=Math.sin(o.a)*o.v*dt;o.z+=Math.cos(o.a)*o.v*dt;return}
 const gap=o.ps-(NAV?NAV.s:0),k=clamp(1-gap*.0016,.80,1.16);drive(o,dt,31*o.skill*k,o.skill*k,5);const f=treceLinia(o,o.t.hl,o.P,MOD.t,dt);if(f)o.fin=f}
function raceStep(dt){if(MOD.st===1){const a=Math.ceil(MOD.t);MOD.t-=dt;const b=Math.ceil(MOD.t);if(a!==b){$('cnt').textContent=b>0&&b<=3?b:b<=0?'START':'';if(b<=3)tone(b>0?440:880,b>0?.12:.5)}task('🏁','Cursa până la Cetate',kmT(MOD.P.len)+', 3 adversari'+(best()[recK()]?', record '+secT(best()[recK()]):''));if(MOD.t<=0){MOD.st=2;MOD.hold=0;MOD.t=0;setTimeout(()=>$('cnt').textContent='',900)}return}
 if(MOD.st!==2||!NAV)return;MOD.t+=dt;const pl=1+npc.filter(o=>o.rival&&(o.fin||o.ps>NAV.s+1)).length,h=navHint();task(h[0],h[1]+(h[2]?', '+h[2]:''),'Locul '+pl+' din 4 · '+secT(MOD.t)+' · mai sunt '+kmT(NAV.P.len-NAV.s));
 const lf=treceLinia(car,CAR.t?CAR.t.hl:2.2,NAV.P,MOD.t-dt,dt)||(NAV.s>NAV.P.len-4&&laLinie(car,2.2,NAV.P).d<=0?MOD.t:0);if(lf){MOD.t=lf;MOD.st=3;const p=1+npc.filter(o=>o.rival&&o.fin&&o.fin<lf).length,b=best(),q=recK(),rec=!b[q]||MOD.t<b[q];if(rec){b[q]=MOD.t;applyOpts()}navOff();task(null);showResult(p===1?'Locul 1':'Locul '+p+' din 4',p===1,'Timp '+secT(MOD.t)+(rec?', record nou.':'. Recordul este '+secT(b[q])+'.'),[],'Încă o cursă','Continuare prin oraș');plata(-[1000,400,200,0][p-1],'premiul cursei',1)}}
function showResult(h,ok,p,list,a,b){const R=$('result');R.hidden=false;R.querySelector('h2').textContent=h;R.querySelector('h2').className=ok?'ok':'no';R.querySelector('p').textContent=p;const u=R.querySelector('ul');u.textContent='';for(const t of list){const li=document.createElement('li');li.textContent=t;u.append(li)}$('again2').textContent=a||'';$('again2').hidden=!a;$('free').textContent=b;$('redo2').hidden=true}
function tone(f,l){if(!au)return;const t=au.x.currentTime,o=au.x.createOscillator(),g=au.x.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.28,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g);g.connect(au.out);o.start();o.stop(t+l+.05)}
/* ---------- punctaj în stilul distractiv ---------- */
const PT={n:0,run:0,cd:0};
function funStep(dt){if(!FUN()||opts.rules)return;const v=Math.hypot(car.vx,car.vz);if(car.slipR>.55&&v>8&&!car.dead)PT.run+=v*dt*3;else if(PT.run){PT.cd+=dt;if(PT.cd>.7){if(PT.run>25){PT.n+=PT.run;note('Derapaj +'+Math.round(PT.run))}PT.run=PT.cd=0}}if(car.slipR>.55)PT.cd=0;
 if(v>13)for(const o of npc){if(o.free||o.nm&&clock-o.nm<6)continue;const l=toLocal(car,o);if(Math.abs(l.z)<2&&Math.abs(l.x)>1.9&&Math.abs(l.x)<2.9){o.nm=clock;PT.n+=50;note('La milimetru +50')}}}
/* harta mare: se alege destinația */
function mapPick(){edOpen(true)}
function pickDest(w,name){const r=findRoute(car,car.a,w);if(!r){edSay('Nu există drum până acolo');return}ED.r=Object.assign(r,{name:name||''});$('edGo').className='ok';{const X=r.P.pts.map(p=>p.x),Z=r.P.pts.map(p=>p.z),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z),c=$('edC');ED.x=(x0+x1)/2;ED.z=(z0+z1)/2;ED.k=clamp(Math.min((c.clientWidth-80)/(x1-x0+1),(c.clientHeight-190)/(z1-z0+1)),.12,4);ED.z-=45/ED.k}$('edTip').textContent=(name?name+': ':'')+kmT(r.P.len)+', cam '+Math.max(1,Math.round(r.P.len/9/60))+' min';edDraw()}
function modStep(dt){navStep(dt);funStep(dt);if(copHud())return;const amb=SAL.v&&SAL.near||accMv();taskQ=!!amb;try{misStep(dt)}finally{taskQ=false}if(amb&&!(SAL.v&&salHud()))accHud()}
function misStep(dt){if(EXZ.on&&opts.rules)return exzStep(dt);
 if(MOD.k==='taxi')taxiStep(dt);else if(MOD.k==='cursa')raceStep(dt);
 else if(NAV){const h=navHint(),e=NAV.end;task(h[0],h[1],h[2]+(FUN()&&PT.n?' · '+Math.round(PT.n)+' puncte':''));if(Math.hypot(car.x-e.x,car.z-e.z)<13){note(NAV.name?'Destinație atinsă: '+NAV.name:'Destinație atinsă');navOff();modClear();MOD.k='plimbare';showMode();task(null)}}
 else if(FUN()&&PT.n&&!opts.rules)task('★',Math.round(PT.n)+' puncte','derapaje și treceri la milimetru');else task(null)}
function modHit(v,isCar){if(MOD.k==='taxi'&&MOD.st===2)MOD.cf-=v*5;if(FUN()&&isCar&&v>4){PT.n+=v*6}}
/* ================= EXAMENUL AUTO =================
   Instructorul cere pe rând, în scris: viraje, parcare cu fața, cu spatele și laterală, mers înapoi, întoarcere, pornire în rampă, oprire pe dreapta. */
const EXZ={on:0,L:[],i:-1,m:null,out:[],obj:[]};
const EXN={fata:'Parcare cu fața',spate:'Parcare cu spatele',lateral:'Parcare laterală',inapoi:'Mers înapoi',intoarcere:'Întoarcerea vehiculului',rampa:'Pornire în rampă',opreste:'Oprire pe dreapta'};
function exzGata(){for(const o of EXZ.obj)if(o.parent){o.parent.remove(o);o.traverse(m=>{if(m.geometry)m.geometry.dispose()})}EXZ.obj=[];if(EXZ.on&&NAV){navOff()}for(const o of EXZ.out)if(!parked.includes(o)&&(!car||Math.hypot(o.x-car.x,o.z-car.z)>4))parked.push(o);EXZ.out=[];EXZ.on=0;EXZ.m=null;EXZ.L=[];EXZ.i=-1}
function exzStart(){exzGata();if(opts.exv!=='examen'||!opts.rules||!net||!GEO)return;const a=['fata','spate','lateral'].sort(()=>Math.random()-.5),b=['inapoi','intoarcere','rampa'].sort(()=>Math.random()-.5);EXZ.L=[a[0],b[0],a[1],b[1],a[2],b[2],'opreste'];EXZ.on=1;EXZ.i=-1;EXZ.t=0;EXZ.ok=0;exzUrm();note('„Bună ziua! Centura, oglinzile și pornim când e liber.”')}
function exzUrm(){for(const o of EXZ.obj)if(o.parent){o.parent.remove(o)}EXZ.obj=[];navOff();EXZ.i++;const k=EXZ.L[EXZ.i];if(!k){const n=EXZ.ok,p=exam.p;exzGata();exam.nm=n;endExam(p<21);return}
 let m=null;for(let i=0;i<4&&!m;i++)m=exzLoc(k,i);if(!m){exzUrm();return}EXZ.m=Object.assign(m,{k,t:0,st:0,f:0,b:0,ok:0,hint:''});
 if(m.dest){const r=findRoute(car,car.a,m.dest);if(!r){exzUrm();return}NAV=Object.assign(r,{s:0,off:0,t:0,mut:1,name:''})}}
/* un loc de parcare potrivit: în locul unei mașini parcate lângă stradă */
function exzLoc(k,inc){const D=inc?900:520;
 if(k==='fata'||k==='spate'||k==='lateral'){const L=[];for(const o of parked){if(o.bad||o.cp||o.amb||o.mol||o.trg||o.ev||inLocatar(o))continue;const d=Math.hypot(o.x-car.x,o.z-car.z);if(d<70||d>D)continue;const r=nearestRoad(o);if(!r||!r.s||r.d>(k==='lateral'?2.2:4.5))continue;const s=r.s,l=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)||1,c=Math.abs(((s.b.x-s.a.x)*Math.sin(o.a)+(s.b.z-s.a.z)*Math.cos(o.a))/l);if(k==='lateral'?c<.96:c>.80)continue;
   // cât loc e în față și în spate
   let g=9;for(const q of parked)if(q!==o&&Math.abs(q.x-o.x)<12&&Math.abs(q.z-o.z)<12){const e=toLocal(o,q);if(k==='lateral'){if(Math.abs(e.x)<1.6)g=Math.min(g,Math.abs(e.z))}else if(Math.abs(e.z)<3)g=Math.min(g,Math.abs(e.x))}if(k==='lateral'?g<5.6:g<2.5)continue;if(!laneNear(o,undefined,k==='lateral'?9:14))continue;L.push({o,w:Math.abs(d-190)+(k==='lateral'?-Math.min(g,8)*18:0)+Math.random()*90})}
  if(!L.length)return null;L.sort((a,b)=>a.w-b.w);let B=null;for(const{o}of L.slice(0,9)){const r=findRoute(car,car.a,o);if(r&&(!B||r.P.len<B[1]))B=[o,r.P.len];if(B&&B[1]<560)break}if(B){const o=B[0];parked.splice(parked.indexOf(o),1);EXZ.out.push(o);const m={loc:o,x:o.x,z:o.z,a:o.a,hw:k==='lateral'?1.35:1.42,hl:k==='lateral'?3.05:2.75,dest:o};exzDesen(m);return m}return null}
 if(k==='inapoi'||k==='intoarcere'){const L=net.lanes.filter(l=>l.c>=1&&l.c<=2&&l.len>46&&!l.e.w.r.one&&!l.e.w.r.round&&!l.e.w.long&&l.W>5.2&&!l.ob&&(()=>{const p=pos(l,l.len/2),d=Math.hypot(p.x-car.x,p.z-car.z);return d>60&&d<D&&Math.abs(G(p.x,p.z))<.05})());let B=null;for(let i=0;i<14&&L.length;i++){const l=L[Math.random()*L.length|0],p=pos(l,l.len*.5),r=findRoute(car,car.a,p);if(r&&(!B||r.P.len<B[1]))B=[p,r.P.len];if(B&&B[1]<480)break}return B&&B[1]<1500?{dest:B[0],x:B[0].x,z:B[0].z,R:12}:null}
 if(k==='rampa'){const h=p=>(REL.on?T0(p.x,p.z):0)+G(p.x,p.z),L=[];for(const l of net.lanes){if(l.len<30||l.c<1||l.e.w.r.round||l.e.w.fort)continue;const u=l.len*.5,a=pos(l,u-6),b=pos(l,u+6),d=Math.hypot(a.x-car.x,a.z-car.z);if(d<80||d>D*1.8)continue;const g=(h(b)-h(a))/12;if(g>.035&&g<.16)L.push([d-g*2500,pos(l,u)])}if(!L.length)return null;L.sort((a,b)=>a[0]-b[0]);let B=null;for(const q of L.slice(0,8)){const r=findRoute(car,car.a,q[1]);if(r&&(!B||r.P.len<B[1]))B=[q[1],r.P.len]}return B?{dest:B[0],x:B[0].x,z:B[0].z,R:14}:null}
 return{x:car.x,z:car.z,R:1e9}}
/* locul se vede de departe: chenar galben pe asfalt și o lumină slabă */
function exzDesen(m){const g=new THREE.Group(),mt=atm(new THREE.MeshBasicMaterial({color:C('#ffcf2e'),transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-12}),'none'),P=[],I=[],add=(x0,x1,z0,z1)=>{const o=P.length/3;for(const[x,z]of[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){const q=toWorld(m,{x,z});P.push(q.x,groundY(q.x,q.z)+.035,q.z)}I.push(o,o+1,o+2,o,o+2,o+3)},w=m.hw,l=m.hl;add(-w,w,l-.12,l);add(-w,w,-l,-l+.12);add(-w,-w+.12,-l,l);add(w-.12,w,-l,l);
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setIndex(I);const e=new THREE.Mesh(q,mt);e.frustumCulled=false;e.renderOrder=-4;g.add(e);const b=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,9,20,1,true),atm(new THREE.MeshBasicMaterial({color:C('#ffcf2e'),transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide,fog:false}),'none'));b.position.set(m.x,G(m.x,m.z)+4.5,m.z);g.add(b);scene.add(g);EXZ.obj.push(g);m.lum=b}
const exzBun=t=>{EXZ.ok++;note('„'+(t||['Bine.','Foarte bine.','Corect.','În regulă, mergem mai departe.'][Math.random()*4|0])+'”');burst(1200,.2,.05);exzUrm()};
function exzRau(t,p){const m=EXZ.m;fault(t,p||6);if(exam.over){return}note('„Mergem mai departe.”');exzUrm()}
const exzSari=()=>{if(EXZ.on&&EXZ.m)exzRau('Manevră neexecutată: '+EXN[EXZ.m.k].toLowerCase(),9)};
/* ce spune instructorul despre drum */
function exzDrum(){const n=NAV,t=n&&n.T.find(q=>q.s>n.s-3);if(!n)return['▲','Înainte',''];if(n.off>.5)return['↺','Nu pe aici. Se întoarce unde se poate',''];const L=n.P.len-n.s;if(!t||t.s-n.s>L)return['▲','Înainte, încă '+kmT(L),''];const d=t.s-n.s;if(d>170)return['▲','Mergem înainte',''];const c=d>45?'În '+kmT(d)+', ':'Aici, ';if(t.ring)return['⟲',c+'în sensul giratoriu ieșirea '+t.ex,''];return[t.ang>=2.6?'↶':t.ang>0?'↰':'↱',c+(t.ang>=2.6?'întoarcem':t.ang>0?'la stânga':'la dreapta'),'']}
function exzStep(dt){const m=EXZ.m;if(!m||!exam||exam.over)return task(null);const v=Math.hypot(car.vx,car.vz),d=Math.hypot(car.x-m.x,car.z-m.z),nr=(EXZ.i+1)+' din '+EXZ.L.length+' · '+EXN[m.k];m.t+=dt;
 if(NAV&&NAV.off>1.4&&!m.gr){m.gr=1;fault('Nerespectarea traseului indicat',3)}else if(NAV&&!NAV.off)m.gr=0;
 if(m.t>420)return exzRau('Timp depășit la: '+EXN[m.k].toLowerCase(),6);
 if(m.loc){if(m.lum)m.lum.material.opacity=.10+.07*Math.sin(clock*3);if(d>26){m.st=0;const h=exzDrum();return task(h[0],h[1],nr)}if(!m.st){m.st=1;m.t1=0;navOff()}m.t1+=dt;if(d<3.4){if(car.fwd>.15)m.f+=car.fwd*dt;else if(car.fwd<-.15)m.b-=car.fwd*dt}else if(d>7)m.f=m.b=0;
  const hl=CAR.t?CAR.t.hl:2.2,hw=CAR.t?CAR.t.hw:.9;let ix=0,iz=0;for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){const q=toLocal(m,toWorld(car,{x:a*(hw-.06),z:b*(hl-.1)}));if(Math.abs(q.x)>Math.abs(ix))ix=q.x;if(Math.abs(q.z)>Math.abs(iz))iz=q.z}const pe=Math.abs(ix)<m.hw+.12&&Math.abs(iz)<m.hl+.35,dr=Math.abs(Math.sin(car.a-m.a))<.17;
  task('P',m.k==='fata'?'Parcăm cu fața în locul marcat':m.k==='spate'?'Parcăm cu spatele în locul marcat':'Parcare laterală, cu spatele, în locul marcat',v<.15&&d<6?(pe&&dr?'Stăm pe loc…':!dr&&d<3.5?'Mașina e strâmbă':'Mai e puțin de potrivit'):nr);
  if(pe&&dr&&v<.15){m.ok+=dt;if(m.ok>1.4){if(m.k==='spate'&&m.b<m.f)return exzRau('Parcarea cerută era cu spatele',6);if(m.k==='fata'&&m.f<m.b)return exzRau('Parcarea cerută era cu fața',6);const g=Math.abs(toLocal(m,car).x);exzBun(g<.18?'Perfect la mijloc.':undefined)}}else m.ok=0;if(m.t1>150)exzRau('Parcarea nu a fost terminată la timp',6);return}
 if(m.k==='opreste'){task('■','Oprim pe dreapta, unde se poate',nr);if(v>3)m.st=1;if(m.st&&v<.12){m.ok+=dt;if(m.ok>1.2){const r=roadAt(car),g=r&&r.d<0?-r.d-(CAR.t?CAR.t.hw:.9)-(r.s.park||0):0;if(net.crosses.some(k=>Math.hypot(k.x-car.x,k.z-car.z)<9)||net.nodes.some(n=>n.real&&Math.hypot(n.p.x-car.x,n.p.z-car.z)<n.R+5))return exzRau('Oprire în loc nepermis: prea aproape de trecere sau de intersecție',6);if(g>1.3)return exzRau('Oprirea nu s-a făcut lângă marginea din dreapta',3);exzBun('Oprim aici. Motorul, frâna de mână.')}}else m.ok=0;return}
 if(!m.st){if(d>m.R&&!(d<m.R+14&&v<.3)){const h=exzDrum();return task(h[0],h[1],nr)}m.st=1;navOff();m.t1=0}
 m.t1+=dt;
 if(m.k==='inapoi'){if(m.st===1){task('■','Oprim aici, apoi mergem înapoi 15 metri, drept',nr);if(v<.15){m.st=2;m.o={x:car.x,z:car.z,a:car.a};m.dev=0}return}const l=toLocal(m.o,car);m.dev=Math.max(m.dev,Math.abs(l.x));task('▼','Înapoi, drept: '+Math.max(0,-l.z).toFixed(0)+' din 15 m',m.dev>.6?'Se abate din linie':nr);if(l.z>6)return exzRau('Mersul înapoi nu a fost executat',6);if(m.dev>1.3)return exzRau('Mers înapoi în afara liniei',6);if(-l.z>=15)return exzBun('Bine. Oprim.');if(m.t1>110)exzRau('Mersul înapoi nu a fost terminat la timp',6);return}
 if(m.k==='intoarcere'){if(!m.o){m.o={x:car.x,z:car.z,a:car.a};m.sch=0;m.sg=1}const D=Math.hypot(car.x-m.o.x,car.z-m.o.z),h=Math.abs(wrap(car.a-m.o.a)),sg=car.fwd>.3?1:car.fwd<-.3?-1:m.sg;if(sg!==m.sg){m.sg=sg;m.sch++}task('↶','Întoarcem aici, din mai multe mișcări',h>2.75?'Drept și înainte':'Cât de puține mișcări · '+nr);if(h>2.8&&v>1.2){exzBun(m.sch<=2?'Din trei mișcări, bine.':undefined);return}if(D>45&&h<1)return exzRau('Întoarcerea nu a fost executată',6);if(m.t1>130)exzRau('Întoarcerea nu a fost terminată la timp',6);return}
 if(m.k==='rampa'){if(m.st===1){task('■','Oprim în rampă și așteptăm',nr);if(v<.12){m.ok+=dt;if(m.ok>2.6){m.st=2;m.o={x:car.x,z:car.z,a:car.a};m.mn=0}}else m.ok=0;return}const l=toLocal(m.o,car);m.mn=Math.min(m.mn,l.z);task('▲','Pornim fără să dăm înapoi',m.mn<-.12?'Mașina a dat înapoi '+Math.round(-m.mn*100)+' cm':nr);if(m.mn<-.6)return exzRau('Mașina a coborât înapoi la pornirea în rampă',6);if(l.z>5)return exzBun();if(m.t1>90)exzRau('Pornirea în rampă nu a fost făcută la timp',6)}}
/* ================= POLIȚIA ================= */
const COP={st:'calm',t:0,uns:0,near:0,list:[],g:[]},PA=216.25; // valoarea punctului-amendă din a doua jumătate a anului 2026
/* abaterea → puncte-amendă, la minimul clasei */
const OFF=[[/roșie/,6],[/STOP/,4],[/pietonilor/,6],[/priorității/,6],[/accident/,6],[/sens interzis/,4],[/contrasens/,6],[/trotuar/,4],];
const sees=(o,R)=>{const d=Math.hypot(o.x-car.x,o.z-car.z);if(d>R)return false;for(let u=6;u<d-4;u+=5){const p={x:o.x+(car.x-o.x)*u/d,z:o.z+(car.z-o.z)*u/d},b=inBuilding(p);if(b&&!b.low)return false}return true};
const cops=()=>npc.filter(o=>o.cop);
function copsOff(){WIN.w=0;for(const o of USA.S)if(o.ud)o.ud.w=0;for(const o of cops()){o.cop=0;npc.splice(npc.indexOf(o),1)}COP.st='calm';COP.hold=0;COP.list=[];if(COP.p){actGone(COP.p);COP.p=null}siren(false);for(const g of COP.g)g.visible=false}
const AVT={};function avert(text){const k=/pietonilor/.test(text)?'Avertisment: pietonul de pe trecere are prioritate':/roșie/.test(text)?'Avertisment: trecere pe culoarea roșie':/STOP/.test(text)?'Avertisment: la STOP se oprește complet':'';if(!k||clock-(AVT[k]||-99)<7)return;AVT[k]=clock;note(k)}
function offence(text){if(!opts.rules&&(!opts.pol||COP.st==='calm'&&!cops().some(o=>!o.loc&&sees(o,75))))avert(text);if(!opts.pol||COP.st==='pay'||COP.st==='walk'||!car||car.sink)return;const m=OFF.find(q=>q[0].test(text));if(!m||FUN()&&m[1]<6||/accident/i.test(text)&&ACC.a&&ACC.a.t>.5&&ACC.a.t<20&&!ACC.a.o)return;add(text.replace(/ \(\d+ km\/h\)/,''),m[1])}
function add(t,p,rd){if(COP.st==='calm'){if((COP.ig||0)>clock)return;if(p<=4&&!rd&&Math.random()>.65){COP.ig=clock+9;return}}const w=cops().filter(o=>!o.loc&&(!o.free||o.chase)&&(!rd||o.rd||COP.st!=='calm')).find(o=>sees(o,75));if(!w||/accident/.test(t)&&COP.list.some(q=>/^Lovirea/.test(q.t)))return;const e=COP.list.find(q=>q.t===t);if(e){e.p=Math.max(e.p,p);return}COP.list.push({t,p});if(COP.st==='calm'){COP.st='stop';COP.t=0;COP.near=0;COP.hid=0;COP.vis=false;chase(w);siren(true)}}
/* În oraș poliția apare rar: ore întregi fără nicio patrulă, apoi una singură. Doar unele au radar. */
function copRitm(dt){COP.wt=(COP.wt===undefined?25:COP.wt)-dt;if(COP.wt<0){COP.want=Math.random()<.5?1:0;COP.wt=70+Math.random()*120}}
/* control de rutină pe Mihai Eminescu: actele, apoi drum bun */
const copRut=()=>COP.list.length===1&&COP.list[0].p===0;
function copControl(r,v){if(COP.nc===undefined)COP.nc=clock+240+Math.random()*360;if(clock<COP.nc||v<4||FUN()||MOD.k==='cursa'||!r||r.d>0||!/eminescu/i.test(r.s.name||''))return;const w=cops().filter(o=>!o.loc&&!o.free).find(o=>sees(o,70));if(!w){COP.want=1;return}COP.nc=clock+500+Math.random()*500;COP.list=[{t:'Control de rutină',p:0}];COP.st='stop';COP.t=0;COP.near=0;COP.hid=0;COP.vis=false;chase(w);siren(true)}
function copBun(){COP.st='pay';COP.hold=0;siren(false);running=false;showResult('Control de rutină',true,'Actele sunt în regulă. Drum bun!',[],null,'Continuare');$('free').focus()}
function chase(o){o.chase=1;o.drv=copDrive;o.path=PD;o.rt=0;o.P=null;o.ps=0}
/* loc pentru toată lățimea mașinii, nu doar pentru privire */
function drumLiber(o,c){const d=Math.hypot(c.x-o.x,c.z-o.z),ux=(c.x-o.x)/(d||1),uz=(c.z-o.z)/(d||1);for(let u=1;u<d;u+=2.2)for(const k of[-1.3,1.3])if(inBuilding({x:o.x+ux*u-uz*k,z:o.z+uz*u+ux*k}))return false;return true}
function copDrive(o,dt){const D=Math.hypot(o.x-car.x,o.z-car.z),pv=Math.hypot(car.vx,car.vz),see=D<55&&sees(o,55)&&drumLiber(o,car);o.rt-=dt;
 if(COP.st==='pay'||COP.st==='calm'||COP.st==='walk'){o.v=Math.max(0,o.v-6*dt);if(COP.st==='calm'&&!o.ret&&(o.lv=(o.lv||0)+dt)>3)copBack(o);return}
 if(!o.P||o.rt<=0){o.rt=see?.35:1.6;if(see){const f=Math.min(1.1,D/28),s=Math.sin(car.a),k=Math.cos(car.a),mg=pv<3?margine({x:car.x-s*6.8,z:car.z-k*6.8},o.t.hw,car.a):0,tx=car.x+car.vx*f-s*(pv<3?6.8:0)-k*mg,tz=car.z+car.vz*f-k*(pv<3?6.8:0)+s*mg,d=Math.hypot(tx-o.x,tz-o.z)||1;o.P=mkPath([{x:o.x,z:o.z},{x:tx,z:tz},{x:tx+(pv<3?s*2:(tx-o.x)/d*14),z:tz+(pv<3?k*2:(tz-o.z)/d*14)}]);o.ps=0}else{const r=findRoute(o,o.a,car);if(r){o.P=r.P;o.ps=0}}}
 if(!o.P){o.v=0;return}const top=FUN()?39:34;let v=D>60?Math.max(20,pv+9):D>14?Math.max(9,pv+5):pv<2?(D>8?5:0):pv+(FUN()?3.5:.6);if(COP.st==='stop')v=Math.min(v,D<16?pv:pv+7);if(o.ps>o.P.len-3)v=Math.min(v,D>10?6:pv);drive(o,dt,Math.min(top,v),1.15,6.5);
 // rămasă mult în urmă și nevăzută: reapare pe un drum din apropiere
 if(see)o.hq=0;if(D>260&&!see&&!o.hq){const p=copSpot(120,210);if(p){o.x=p.x;o.z=p.z;o.a=Math.atan2(p.dx,p.dz);o.v=14;o.P=null}}}
function copBack(o){if(o.acu){o.chase=0;o.cop=0;o.drv=accDrive;return}const l=laneNear(o,o.a,7);o.lv=0;if(!l)return;o.chase=0;o.drv=null;o.path=l.l;o.s=l.s;o.v=2;o.free=false;pickNext(o)}
function copSpot(a,b){for(let k=0;k<40;k++){const l=net.lanes[Math.random()*net.lanes.length|0];if(l.len<12)continue;const p=pos(l,l.len/2),d=Math.hypot(p.x-car.x,p.z-car.z);if(d<a||d>b)continue;const f=(p.x-camera.position.x)*Math.sin(camA)+(p.z-camera.position.z)*Math.cos(camA);if(f>0&&sees({x:p.x,z:p.z},b))continue;return{...p,l}}return null}
/* ---------- mașinile de poliție: inscripțiile stau lipite de caroserie, după forma fiecărui model ---------- */
const DEC={};
function decalTex(loc){const k=loc?'tl':'tp';return DEC[k]=DEC[k]||tex(2048,340,q=>{q.clearRect(0,0,2048,340);
  if(!loc){q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';q.font='700 178px Arial,Helvetica,sans-serif';[...'POLIȚIA'].forEach((c,i)=>q.fillText(c,1024+[-660,-430,-215,-45,120,285,470][i]*.94,238));return}
  const arc=(y,h,c,b)=>{q.fillStyle=c;q.beginPath();q.moveTo(0,y+b);q.quadraticCurveTo(700,y-b*.4,2048,y);q.lineTo(2048,y+h);q.quadraticCurveTo(700,y+h-b*.4,0,y+h+b);q.fill()};
  arc(232,40,'#1b3f94',10);arc(274,17,'#f0b90b',10);arc(293,17,'#c61f2b',10);if(loc)arc(20,14,'#1b3f94',4);
  q.fillStyle='#14296a';q.textAlign='center';q.textBaseline='middle';q.font=(loc?'800 118px':'900 176px')+' "Arial Narrow",Arial,sans-serif';const s=loc?'POLIȚIA  LOCALĂ':'POLIȚIA';if('letterSpacing' in q)q.letterSpacing=loc?'10px':'26px';q.fillText(s,1024,134)})}
function decalGeo(ty){const t=VT[ty],k='g'+ty;if(DEC[k])return DEC[k];const P=[],U=[],I=[],nu=34,nv=9,z0=-1.18,z1=1.22,b=t.belt?t.belt(0):.9,y1=b-.045,y0=y1-.40;let m=null;const fx=t.real?fataX(ty):null;
 for(const s of[1,-1]){const X=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const z=z0+(z1-z0)*i/nu,y=y0+(y1-y0)*j/nv;let x=NaN;if(fx){const h=fx(y,z);if(h>t.hw-.24&&h<t.hw+.03)x=h}X.push(x)}
  // găurile (rosturi, mânere) se completează din vecini, apoi se netezește
  const at=(i,j)=>X[clamp(i,0,nu)*(nv+1)+clamp(j,0,nv)];for(let r=0;r<6;r++)for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)if(isNaN(at(i,j))){let v=0,n=0;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const e=at(i+a,j+c);if(!isNaN(e)){v+=e;n++}}if(n)X[i*(nv+1)+j]=v/n}
  const o=P.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){let v=isNaN(at(i,j))?t.hw-.02:at(i,j);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const e=at(i+a,j+c);if(!isNaN(e))v=Math.max(v,e-.006)}P.push(s*(v+.007),y0+(y1-y0)*j/nv,z0+(z1-z0)*i/nu);U.push(s>0?1-i/nu:i/nu,j/nv)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=o+i*(nv+1)+j,c=a+nv+1;I.push(...(s>0?[a,a+1,c,c,a+1,c+1]:[a,c,a+1,c,c+1,a+1]))}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();if(m)m.geometry.dispose();return DEC[k]=g}
/* inscripția de pe capotă: foaia ia forma capotei */
function capotaG(ty){const k='h'+ty;if(DEC[k])return DEC[k];const t=VT[ty],M=new THREE.Mesh(realGeo(t,'near'),new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),R=new THREE.Raycaster(),nx=12,nz=6,z0=1.28,z1=1.64,P=[],U=[],I=[];M.updateMatrixWorld();
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=-.45+.9*i/nx,z=z0+(z1-z0)*j/nz;R.set(new THREE.Vector3(x,1.6,z),new THREE.Vector3(0,-1,0));const h=R.intersectObject(M)[0];P.push(x,(h&&h.point.y>.6?h.point.y:.9)+.008,z);U.push(i/nx,1-j/nz)}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,c=a+nx+1;I.push(a,c,a+1,a+1,c,c+1)}M.material.dispose();
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return DEC[k]=g}
const capotaT=()=>DEC.tc=DEC.tc||tex(1024,387,q=>{q.clearRect(0,0,1024,387);q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';q.font='800 196px Arial,Helvetica,sans-serif';q.save();q.translate(512,205);q.scale(1.08,1);[...'POLIȚIA'].forEach((c,i)=>q.fillText(c,[-335,-195,-60,35,118,208,315][i]*1.06,0));q.restore()});
function copGroup(ty,loc){const g=new THREE.Group(),t=VT[ty],bar=new THREE.Group(),B=(x,w,c,h,y)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h||.10,.25),atm(new THREE.MeshBasicMaterial({color:C(c)}),'none'));m.position.set(x,y||0,0);bar.add(m);return m};B(0,1.16,'#1d2024',.035,-.065);if(loc||!t.real){B(0,.26,'#e9ecee',.085);g.L=B(-.36,.43,'#0b2f8a');g.R=B(.36,.43,'#8a0b10')}else{ // lentile rotunjite: albastru în dreapta mașinii, roșu în stânga, jos fâșie transparentă
  const L=(x,c,y,h,r)=>{const s=new THREE.Shape(),w=.225,d=.15,k=x<0?-1:1;s.moveTo(-w*k,-d);s.lineTo((w-.09)*k,-d);s.quadraticCurveTo(w*k,-d,w*k,-d+.10);s.lineTo(w*k,d-.10);s.quadraticCurveTo(w*k,d,(w-.09)*k,d);s.lineTo(-w*k,d);const e=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:!!r,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:6});e.rotateX(-Math.PI/2);const m=new THREE.Mesh(e,atm(new THREE.MeshBasicMaterial({color:C(c),side:THREE.DoubleSide}),'none'));m.position.set(x,y,0);bar.add(m);return m};
  L(-.365,'#b9c1c8',-.05,.04);L(.365,'#b9c1c8',-.05,.04);const m0=B(0,.27,'#24272b',.085,.005);m0.scale.z=1.16;g.L=L(-.365,'#0b2f8a',0,.05,1);g.R=L(.365,'#8a0b10',0,.05,1);
  const an=new THREE.Mesh(new THREE.CylinderGeometry(.006,.009,.30,6),atm(new THREE.MeshLambertMaterial({color:C('#1b1d20')}),'veh'));an.rotation.x=-.45;an.position.set(0,t.top(.28)+.12,.22);g.add(an)}bar.position.set(0,t.top(-.12)+.095,-.12);g.add(bar);
 const m=new THREE.Mesh(decalGeo(ty),atm(new THREE.MeshLambertMaterial({map:decalTex(loc),transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide}),'veh'));m.frustumCulled=false;g.add(m);if(!loc&&t.real){const h=g.cap=new THREE.Mesh(capotaG(ty),atm(new THREE.MeshLambertMaterial({map:capotaT(),transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide}),'veh'));h.frustumCulled=false;g.add(h)}g.key=ty+(loc?'l':'p');g.visible=false;scene.add(g);return g}
function copDraw(){const L=(opts.pol?cops():[]).concat(npc.filter(o=>o.pz||o.acu==='pol'&&!o.cop),polParc());COP.g=COP.g.filter(g=>g.parent===scene);for(const g of COP.g)g.used=0;const f=performance.now()/110|0;
 for(const o of L){const k=o.ty+(o.loc?'l':'p');let g=COP.g.find(q=>!q.used&&q.key===k);if(!g)COP.g.push(g=copGroup(o.ty,o.loc));g.used=1;decalUsa(g,o);g.visible=Math.hypot(o.x-car.x,o.z-car.z)<260;g.position.set(o.x,G(o.x,o.z),o.z);g.rotation.set(o.pitch||0,o.a,o.roll||0,'YXZ');const ch=o.chase||o.pz&&SAL.f||o.acu&&!o.pleaca,a=ch&&f%4<2,b=ch&&f%4>1;g.L.material.color.setRGB(...(a?[.25,.55,2.4]:[.02,.06,.32]));g.R.material.color.setRGB(...(b?[2.6,.12,.08]:[.34,.02,.02]))}
 for(const g of COP.g)if(!g.used)g.visible=false}
/* în oraș: poliția merge cu Logan și Volkswagen, iar Duster este Poliția Locală */
function newCop(p,kind){const loc=kind==='loc'||!kind&&REAL.ok&&!cops().some(o=>o.loc)&&Math.random()<.45,ty=!REAL.ok?2:loc?REAL.duster:(REAL.golf8!==undefined&&Math.random()<.4?REAL.golf8:REAL.logan),o=Object.assign(newVeh(p.x,p.z,Math.atan2(p.dx,p.dz),ty),{cop:1,rd:Math.random()<.35?1:0,loc:loc?1:0,taxi:0,col:C('#eceeef'),path:p.l,s:p.l.len/2,v:6,f:.72,id:Math.random()});pickNext(o);npc.push(o);return o}
/* lovirea unei mașini de poliție nu trece neobservată */
function copHit(o,v){if(o.cp&&opts.pol&&!opts.rules&&v>.7&&COP.st==='calm'){const i=parked.indexOf(o);if(i>=0)parked.splice(i,1);POLP=POLP.filter(q=>q!==o);STA=STA.filter(q=>q!==o);o.cp=0;o.cop=1;o.id=Math.random();o.path=PD;o.on=1;npc.push(o)}if(o.cp||!opts.pol||opts.rules||v<.7||!car||COP.st==='pay'||COP.st==='walk')return;const t=o.loc?'Lovirea mașinii Poliției Locale':'Lovirea unei mașini de poliție';if(!COP.list.some(q=>q.t===t))COP.list.push({t,p:9});o.stat=0;if(COP.st==='calm'){COP.st='stop';COP.t=0;COP.near=0;COP.hid=0;COP.vis=true;siren(true);note(v>6?'Mașina de poliție a fost lovită. Trebuie oprit imediat.':'Atingere cu mașina de poliție. Trebuie oprit.')}if(!o.chase)chase(o)}
const undeE=o=>{const l=toLocal(car,o),D=Math.round(Math.hypot(l.x,l.z)/5)*5;return(l.z<-4?'în spate':l.z>4?'în față':'lângă mașină')+(Math.abs(l.z)>4&&D>9?', la '+D+' m':'')};
/* șapca albă cu bandă închisă și ecusoanele albastre „POLIȚIA” */
let copK=null;function copKit(){if(copK&&copK.s===scene)return copK;const Y=(y,r1,r2,h,sz)=>{const g=new THREE.CylinderGeometry(r1,r2,h,22);g.scale(1,1,sz||1.12);g.translate(0,y,0);return g},vis=new THREE.CylinderGeometry(.118,.118,.012,20,1,false,-1.05,2.1);vis.scale(1,1,1.25);vis.rotateX(.20);vis.translate(0,-.022,.034);
 const cap=new THREE.Mesh(mergeGeo([[Y(.045,.142,.112,.05),'#f1f2f0'],[Y(.072,.128,.142,.012),'#f1f2f0'],[Y(0,.110,.106,.045),'#11162a'],[vis,'#0c0d10'],[new THREE.SphereGeometry(.016,8,6).translate(0,.028,.135),'#d9b23a']]),atm(new THREE.MeshLambertMaterial({vertexColors:true}),'veh'));
 const T=tex(256,96,q=>{q.fillStyle='#17317c';q.fillRect(0,0,256,96);q.fillStyle='#fff';q.font='800 50px Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('POLIȚIA',128,51)}),mt=atm(new THREE.MeshLambertMaterial({map:T,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),'veh'),mk=(w,h)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt),sp=mk(.25,.094),pt=mk(.115,.043);
 for(const o of[cap,sp,pt]){o.matrixAutoUpdate=false;o.frustumCulled=false;o.visible=false;scene.add(o)}cap.castShadow=true;return copK={s:scene,cap,sp,pt}}
function copProps(p,h){const K=copKit(),q=h.H/1.75,J=h.J[4],at=(b,x,y,z,ry,out)=>{const o=b*12,M=new THREE.Matrix4().set(OB[o],OB[o+1],OB[o+2],OB[o+3],OB[o+4],OB[o+5],OB[o+6],OB[o+7],OB[o+8],OB[o+9],OB[o+10],OB[o+11],0,0,0,1),R=new THREE.Matrix4().makeRotationY(ry||0).setPosition(x,y,z);out.matrix.copy(PM).multiply(M).multiply(R);out.matrixWorldNeedsUpdate=true;out.visible=true;out.seen=clock};
 at(4,0,h.H-.032*q,h.nz+.01,0,K.cap);at(2,0,h.J[5][1]-.115*q,h.J[2][2]-.142*q,Math.PI,K.sp);at(2,-.078*q,h.J[5][1]-.085*q,h.J[2][2]+.130*q,0,K.pt)}
function copsStep(dt){
 if(!opts.pol||opts.rules||!net)return;const L=cops(),v=Math.hypot(car.vx,car.vz),lv=FUN()?4:2;COP.t+=dt;
 if(COP.st==='calm'){copRitm(dt);if(L.length<(FUN()?2:COP.want||0)&&clock-(COP.sp||-9)>1.5){COP.sp=clock;if(clock>6&&Math.hypot(car.x-LOC.pol.x,car.z-LOC.pol.z)<520&&hqCop());else{const p=copSpot(90,300);if(p)newCop(p)}}for(const o of L)if(Math.hypot(o.x-car.x,o.z-car.z)>420&&!o.chase)npc.splice(npc.indexOf(o),1);
  const over=v*3.6-(car.limit||50),rr=roadAt(car);if(over>(FUN()?35:10)&&rr&&rr.d<0&&rr.s.cls!=='service'&&(car.limit||50)>=20){const c=over>50?9:over>40?9:over>30?6:over>20?4:2;add('Depășirea vitezei legale cu '+Math.round(over)+' km/h',c,1)}copControl(rr,v);return}
 if(COP.st==='walk'){if(COP.t>36){if(COP.p)COP.p.do=null;copEnd(COP.ct)}return}if(COP.st==='pay')return;const A=L.filter(o=>o.chase),D=Math.min(...A.map(o=>Math.hypot(o.x-car.x,o.z-car.z)),1e9);sirenGain(D);
 if(!A.length){const p=copSpot(70,220);const h=hqCop();if(h)chase(h);else if(p)chase(newCop(p,'pol'));return}
 COP.near=(v<1||car.dead||car.sink)&&D<(COP.st==='stop'?24:12)?COP.near+dt:0;
 if(COP.st==='stop'){COP.vis=A.some(o=>sees(o,60));if(COP.vis)COP.hid=0;else{COP.t-=dt;COP.hid=(COP.hid||0)+dt;if(COP.hid>18){COP.st='calm';COP.list=[];siren(false);return}}
  if(COP.near>2)return copWalk(COP.ct=false);if(COP.t>(FUN()?7:20)&&v>3){COP.st='chase';COP.uns=0;COP.list.push({t:'Neoprirea la semnalul poliției',p:9});note('Urmărire!')}
  if(v<1&&D>=24)COP.t=Math.min(COP.t,8);return}
 if(A.length<lv&&clock-(COP.sp||-9)>4){COP.sp=clock;const o=L.find(q=>!q.chase&&!q.free&&!q.loc);if(o)chase(o);else{const h=!L.some(q=>q.hq)&&hqCop();if(h)chase(h);else if(L.length<2){const p=copSpot(150,300);if(p)chase(newCop(p,'pol'))}}}
 if(COP.near>2.5)return copWalk(COP.ct=true);COP.uns=A.some(o=>sees(o,125))?0:COP.uns+dt;
 if(COP.uns>(FUN()?8:12)){COP.st='calm';siren(false);for(const o of A)if(Math.hypot(o.x-car.x,o.z-car.z)>90)npc.splice(npc.indexOf(o),1);if(FUN()){PT.n+=500;note('Urmărire scăpată +500')}else note('Poliția a pierdut urma. Amenda vine prin poștă, după numărul mașinii');if(!FUN())plata(Math.round(copSum()*100)/100,'amendă primită prin poștă');COP.list=[]}}
const copSum=()=>COP.list.reduce((s,q)=>s+q.p*PA,0);
const copGrav=()=>COP.list.some(q=>/accident|Lovirea/.test(q.t));
function copEnd(caught){if(copRut())return copBun();COP.st='pay';COP.hold=0;siren(false);running=false;const n=COP.list.map(q=>q.t+(FUN()?'':' – '+lei(q.p*PA))),t=copSum();if(MOD.k==='taxi')MOD.sum=Math.max(0,MOD.sum-20);
 showResult(caught?'Prins de poliție':'Oprit de poliție',false,FUN()?(copGrav()?'Accidentul se plătește: '+lei(t)+' și punctajul scade la jumătate.':caught?'Punctajul scade cu un sfert.':'Doar un avertisment de data asta.'):'Amendă totală: '+lei(t)+'.'+(caught?' Permisul ar fi reținut.':copGrav()?' La un accident cu vinovăție se poate reține și permisul.':'')+' Sume orientative, la minimul clasei de sancțiuni.',n,null,'Continuare');if(!FUN()||copGrav())plata(Math.round(t*100)/100,FUN()?'accident':'amendă');if(FUN())PT.n*=copGrav()?.5:caught?.75:1;$('free').focus()}
function copPaid(){if(!copRut()&&!car.dead&&!car.sink){nervPune();note(['„Of, exact azi…”','„Numai mie mi se întâmplă…”','„Hai, că nu mergeam așa de tare…”'][Math.random()*3|0])}copBackIn();COP.st='calm';COP.list=[];COP.sp=clock+6;exam=newExam();$('result').hidden=true;running=true;if(car.dead||car.sink)respawn(car)}
function copHud(){const o=cops().filter(q=>q.chase).sort((a,b)=>Math.hypot(a.x-car.x,a.z-car.z)-Math.hypot(b.x-car.x,b.z-car.z))[0];if(COP.st==='walk'){task('●',['Polițistul vine la geam','Bună ziua! Actele, vă rog',copRut()?'Se verifică actele':'Se scrie procesul-verbal'][COP.fz||0],'Motorul stă pe loc',true);return true}if(COP.st==='stop'){if(!o||!COP.vis)return false;task('●',(o.loc?'Poliția Locală':'Poliția')+' cere oprirea','Mașina e '+undeE(o)+'. Oprire pe dreapta · '+COP.list[0].t,true);return true}if(COP.st==='chase'){const s=(FUN()?8:12)-COP.uns;task('●','Urmărire',COP.uns>.6?'Fără contact vizual, încă '+Math.ceil(s)+' s':(n=>n===1?'o mașină de poliție':n+' mașini de poliție')(cops().filter(o=>o.chase).length)+(o?', cea mai apropiată '+undeE(o):''),true);return true}return false}
let sir=null;function siren(on){if(!on){if(sir){const t=au.x.currentTime;sir.g.gain.setTargetAtTime(0,t,.15);sir.o.stop(t+1);sir.f.stop(t+1);sir=null}return}if(sir||!au)return;const x=au.x,o=x.createOscillator(),f=x.createOscillator(),m=x.createGain(),g=x.createGain(),b=x.createBiquadFilter();o.type='sawtooth';o.frequency.value=880;f.type='triangle';f.frequency.value=.42;m.gain.value=330;f.connect(m);m.connect(o.frequency);b.type='bandpass';b.frequency.value=1200;b.Q.value=.8;g.gain.value=0;o.connect(b);b.connect(g);g.connect(au.out);o.start();f.start();sir={o,f,g}}
function sirenGain(D){if(sir)sir.g.gain.setTargetAtTime(running?.24/(1+Math.pow(D/38,1.6)):0,au.x.currentTime,.12)}
/* ================= „CA LA NOI”: situații inventate, fără locuri sau oameni anume =================
   Mașini lăsate pe treceri și pe trotuare, avarii pentru „două minute”, gropi, pubele răsturnate, lucrări, câini, șoferi grăbiți.
   Pornește din meniu; la școala de șoferi este oprit. */
const NOI={on:false,g:null,gropi:[],pg:new Map(),lucruri:[],lg:new Map(),dogs:[],bad:[],works:[],R:null,dt:0,av:0};
const noiWant=()=>!!opts.noi&&!opts.rules&&!!net;
const rapNew=()=>({trec:0,trot:0,avar:0,gropi:0,cos:0,caini:0,lucr:0,dep:0,vit:0,pietoni:0,clax:0,km:0,t:0});
NOI.R=rapNew();
const leftOf=(p,k)=>({x:p.x+p.dz*k,z:p.z-p.dx*k}); // k metri spre stânga sensului de mers
function noiSync(){const w=noiWant();if(w&&!NOI.on)noiBuild();else if(!w&&NOI.on)noiClear();document.body.classList.toggle('noi',NOI.on)}
function noiClear(){NOI.on=false;if(NOI.g&&scene)scene.remove(NOI.g);NOI.g=null;for(const l of net?net.lanes:[])l.ob=null;for(const w of net?net.walks:[])w.ob=null;parked=parked.filter(o=>!o.bad);for(const o of npc){o.av=null;o.ot=null;o.latT=0;o.tr=null}NOI.gropi=[];NOI.pg=new Map();NOI.lucruri=[];NOI.lg=new Map();NOI.dogs=[];NOI.works=[]}
/* texturi: patru gropi pe o foaie */
function potTex(){return NOI.tx||(NOI.tx=tex(512,512,q=>{q.clearRect(0,0,512,512);let S=7;const R=()=>(S=(S*16807)%2147483647)/2147483647;
 for(let k=0;k<4;k++){const cx=128+(k&1)*256,cy=128+(k>>1)*256,P=(r,j)=>{q.beginPath();for(let i=0;i<=26;i++){const a=i%26/26*6.2832,e=r*(1+(ph[i%26]-.5)*j);q.lineTo(cx+Math.cos(a)*e*(k%2?1:1.18),cy+Math.sin(a)*e*(k%2?1.15:.92))}q.closePath()},ph=Array.from({length:26},R);
  P(112,.34);q.fillStyle='rgba(128,124,118,.38)';q.fill();P(98,.42);q.fillStyle='rgba(84,80,75,.92)';q.fill();P(84,.46);q.fillStyle='rgba(58,52,46,1)';q.fill();q.save();P(84,.46);q.clip();
  const g=q.createLinearGradient(cx,cy-80,cx,cy+80);g.addColorStop(0,'rgba(10,9,8,.85)');g.addColorStop(.45,'rgba(30,26,22,.25)');g.addColorStop(1,'rgba(150,135,112,.35)');q.fillStyle=g;q.fillRect(cx-128,cy-128,256,256);
  for(let i=0;i<260;i++){const v=52+R()*62|0;q.fillStyle=`rgba(${v},${v*.93|0},${v*.82|0},.8)`;q.beginPath();q.arc(cx+(R()-.5)*190,cy+(R()-.5)*180,1+R()*R()*5,0,7);q.fill()}q.restore();
  for(let i=0;i<40;i++){const a=R()*6.3,e=96+R()*28,v=80+R()*80|0;q.fillStyle=`rgba(${v},${v*.95|0},${v*.88|0},.7)`;q.beginPath();q.arc(cx+Math.cos(a)*e,cy+Math.sin(a)*e,1+R()*3,0,7);q.fill()}
  q.strokeStyle='rgba(35,33,31,.6)';q.lineWidth=2.2;for(let i=0;i<5;i++){const a=R()*6.3;let x=cx+Math.cos(a)*88,y=cy+Math.sin(a)*88;q.beginPath();q.moveTo(x,y);for(let j=0;j<4;j++){x+=Math.cos(a+(R()-.5)*1.8)*9;y+=Math.sin(a+(R()-.5)*1.8)*9;q.lineTo(x,y)}q.stroke()}}}))}
/* forme mici, făcute din cutii și cilindri */
const noiShapes=()=>{if(NOI.sh)return NOI.sh;const B=(x,y,z,a,b,c,r)=>{const g=new THREE.BoxGeometry(a,b,c);if(r)g.rotateX(r);g.translate(x,y,z);return g},Y=(x,y,z,r1,r2,h,n,rot)=>{const g=new THREE.CylinderGeometry(r1,r2,h,n||12);if(rot==='x')g.rotateZ(Math.PI/2);if(rot==='z')g.rotateX(Math.PI/2);g.translate(x,y,z);return g},S=(x,y,z,a,b,c,n)=>{const g=new THREE.SphereGeometry(1,n||10,8);g.scale(a,b,c);g.translate(x,y,z);return g};
 const cub=c=>{const g=new THREE.CylinderGeometry(.40,.29,.86,4,1);g.rotateY(Math.PI/4);g.translate(0,.53,0);return mergeGeo([[g,c],[B(0,.985,.02,.60,.07,.66),c],[B(0,.95,-.34,.5,.05,.07),'#1c1e20'],[Y(0,.11,-.24,.11,.11,.5,10,'x'),'#151617']])};
 const con=mergeGeo([[Y(0,.02,0,.2,.21,.04,4),'#1d1d1f'],[Y(0,.17,0,.105,.15,.26,14),'#e2521b'],[Y(0,.36,0,.075,.103,.12,14),'#f1efe9'],[Y(0,.5,0,.03,.073,.17,14),'#e2521b']]);
 const L=[];for(let i=0;i<8;i++)L.push([B(-1.05+i*.3,.92,0,.3,.2,.035),i%2?'#c9252b':'#f2f1ec']);for(const x of[-.95,.95])L.push([B(x,.5,0,.05,1,.05),'#6d7277'],[B(x,.04,0,.08,.08,.62),'#6d7277']);const bar=mergeGeo(L);
 const lamp=mergeGeo([[Y(0,1.1,0,.07,.07,.12,12),'#e58a12']]);
 const heap=(()=>{const g=new THREE.SphereGeometry(1,18,8,0,6.2832,0,Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.16*Math.sin(x*7+z*5)+.09*Math.sin(z*13-x*9);p.setXYZ(i,x*1.25*n,Math.pow(y,1.5)*.72*n,z*.95*n)}g.computeVertexNormals();return mergeGeo([[g,'#8d8576']])})();
 const sac=mergeGeo([[S(0,.2,0,.27,.22,.24),'#17181a'],[S(.03,.42,0,.07,.09,.07,6),'#17181a']]),sac2=mergeGeo([[S(0,.18,0,.25,.2,.22),'#c9cdd0'],[S(-.02,.38,.01,.06,.08,.06,6),'#c9cdd0']]);
 const cut=mergeGeo([[B(0,.13,0,.42,.26,.3),'#a88356'],[B(.27,.2,0,.16,.012,.3,.0),'#b08d60']]),st=mergeGeo([[Y(0,.035,0,.033,.033,.2,8,'x'),'#4b7a45'],[Y(.13,.035,0,.012,.02,.08,8,'x'),'#4b7a45']]),ha=mergeGeo([[B(0,.012,0,.26,.006,.19),'#e3e1da']]);
 return NOI.sh={cub:cub('#2f5b3a'),cubn:cub('#26292c'),cubg:cub('#c8a21a'),cuba:cub('#2a5c9a'),con,bar,lamp,heap,sac,sac2,cut,st,ha}};
/* câinele: trup, gât, cap și coadă dintr-o singură suprafață continuă, cu blană; picioarele au genunchi */
function loft(S,n,col){const P=[],N=[],U=[],K=[],rings=[];let v=0;
 for(let i=0;i<S.length;i++){const a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)],[x,y,z,rx,ry]=S[i],ty=b[1]-a[1],tz=b[2]-a[2],l=Math.hypot(ty,tz)||1,uy=tz/l,uz=-ty/l,R=[];if(i)v+=Math.hypot(y-S[i-1][1],z-S[i-1][2]);
  for(let j=0;j<=n;j++){const t=j/n*6.28318,c=Math.cos(t),s=Math.sin(t);R.push({p:[x+c*rx,y+s*ry*uy,z+s*ry*uz],m:[c/rx,s/ry*uy,s/ry*uz],u:[j/n*2,v*3],k:col?col(s,i/(S.length-1),x+c*rx):1})}rings.push(R)}
 const put=q=>{const l=Math.hypot(...q.m)||1;P.push(...q.p);N.push(q.m[0]/l,q.m[1]/l,q.m[2]/l);U.push(...q.u);K.push(q.k,q.k,q.k)},sg=Math.sign((S[S.length-1][2]-S[0][2])||(S[0][1]-S[S.length-1][1]));
 for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){const a=rings[i-1][j],b=rings[i-1][j+1],c=rings[i][j+1],d=rings[i][j];for(const q of sg>0?[a,b,c,a,c,d]:[a,c,b,a,d,c])put(q)}
 return{P,N,U,K}}
function meshOf(list){const g=new THREE.BufferGeometry(),P=[],N=[],U=[],K=[];for(const q of list){let o=q;if(q.isBufferGeometry||q.g){const h=(q.g||q).toNonIndexed(),k=q.k===undefined?1:q.k,n=h.attributes.position.count;o={P:[...h.attributes.position.array],N:[...h.attributes.normal.array],U:[...h.attributes.uv.array].map(v=>v*.6),K:new Array(n*3).fill(k)}}for(const v of o.P)P.push(v);for(const v of o.N)N.push(v);for(const v of o.U)U.push(v);for(const v of o.K)K.push(v)}
 for(const[k,a,s]of[['position',P,3],['normal',N,3],['uv',U,2],['color',K,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));return g}
const dogShapes=()=>{if(NOI.dsh)return NOI.dsh;const E=(x,y,z,a,b,c,k,rx,rz)=>{const g=new THREE.SphereGeometry(1,8,6);g.scale(a,b,c);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);g.translate(x,y,z);return{g,k}};
 const blana=(s,u)=>s<-.45?1.22:s>.35?.74+.12*Math.sin(u*9):.95;
 const body=meshOf([loft([[0,.515,-.435,.012,.02],[0,.52,-.42,.062,.075],[0,.525,-.36,.088,.108],[0,.53,-.27,.098,.118],[0,.532,-.17,.090,.105],[0,.522,-.06,.098,.118],[0,.500,.06,.122,.160],[0,.495,.15,.126,.168],[0,.505,.225,.116,.155],[0,.520,.285,.092,.120],[0,.530,.325,.060,.080],[0,.535,.345,.02,.03]],12,blana)]);
 // capul cu gât cu tot: se rotește de la baza gâtului
 const cap=(ear)=>meshOf([loft([[0,-.10,-.05,.05,.07],[0,-.045,-.005,.098,.120],[0,.01,.035,.086,.105],[0,.065,.075,.074,.090],[0,.120,.105,.072,.082],[0,.165,.130,.077,.080],[0,.185,.165,.078,.076],[0,.182,.200,.071,.066],[0,.166,.232,.053,.050],[0,.154,.268,.043,.041],[0,.148,.305,.038,.036],[0,.146,.330,.027,.026],[0,.147,.342,.008,.008]],12,(s,u)=>u>.66?s<0?1.25:.70:s>.3?.80:s<-.4?1.12:.98),E(0,.158,.340,.017,.013,.012,.06),E(.045,.200,.216,.010,.010,.009,.05),E(-.045,.200,.216,.010,.010,.009,.05),
  ...(ear?[1,-1].map(s=>{const g=new THREE.ConeGeometry(.034,.095,6,1);g.scale(1,1,.45);g.rotateZ(-s*.25);g.rotateX(-.10);g.translate(s*.052,.285,.135);return{g,k:.62}}):[1,-1].map(s=>E(s*.078,.200,.148,.013,.055,.034,.60,.15,0)))]);
 const leg=meshOf([loft([[0,.07,0,.034,.045],[0,.01,.0,.054,.074],[0,-.08,.004,.046,.060],[0,-.15,.006,.034,.041],[0,-.205,.006,.027,.030]],8,()=>.95)]),shin=meshOf([loft([[0,.018,0,.027,.030],[0,-.08,0,.0225,.024],[0,-.165,.0,.021,.022],[0,-.20,.004,.026,.027],[0,-.222,.016,.031,.038],[0,-.232,.020,.024,.031]],8,(s,u)=>1.05)]);
 const tail=meshOf([loft([[0,0,0,.022,.024],[0,.035,-.07,.023,.026],[0,.085,-.135,.024,.030],[0,.15,-.18,.021,.028],[0,.21,-.19,.012,.016],[0,.235,-.185,.003,.004]].reverse(),8,(s,u)=>.8)]);
 return NOI.dsh={body,head:cap(1),head2:cap(0),leg,shin,tail}};
const HS=new THREE.Vector3(1.16,1.1,1.1);
const DOGC=['#a87b4a','#5a4633','#c9ab7c','#2f2a26','#8a6a4a','#cfc3ae','#6b5a48','#b9936a'];
let furT=null;
function makeDogs(){const D=dogShapes();furT=furT||tex(256,256,g=>{g.fillStyle='#e6e6e6';g.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const v=150+Math.random()*105|0;g.strokeStyle=`rgba(${v},${v},${v},.5)`;g.lineWidth=.8;const x=Math.random()*256,y=Math.random()*256;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*4,y+6+Math.random()*7);g.stroke()}});
 const m=atm(new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true,map:furT}),'dog');NOI.dm={};for(const k in D){const im=new THREE.InstancedMesh(D[k],m,/leg|shin/.test(k)?80:20);im.setColorAt(0,C('#fff'));im.count=0;im.castShadow=true;im.frustumCulled=false;scene.add(im);NOI.dm[k]=im}}
function drawDogs(){const m=NOI.dm;if(!m)return;let n=0;const N={head:0,head2:0},S1=new THREE.Vector3(1,1,1);for(const g of NOI.dogs.concat(DOGS2)){if(n>=20)break;if(g.id===undefined)g.id=Math.random();
  const h=g.h,run=g.v>3?1:0,mv=Math.min(1,g.v/1.1),L=g.lie||0,y=G(g.x,g.z)+(onRoad(g,0)?0:.13)-L*.36*h+Math.abs(Math.sin(g.t))*.018*mv*(1+run*3);E3.set(run*Math.sin(g.t*2)*.08,g.a,L*.06+Math.sin(g.t)*.02*mv,'YXZ');Q.setFromEuler(E3);PM.compose(V3.set(g.x,y,g.z),Q,S3.set(h*(.9+g.id*.2),h,h));S3.set(1,1,1);
  const set=(k,i,M)=>{m[k].setMatrixAt(i,M);m[k].setColorAt(i,g.c)};set('body',n,PM);
  // capul: adulmecă, latră, privește în jur, gâfâie ușor după fugă
  const sn=g.st==='adulmeca'?1:0,bk=g.st==='latra'?Math.sin(clock*16)*.16:0,hk=g.id>.5?'head':'head2';E3.set(sn*1.15-bk+L*.25+Math.sin(g.t)*.04*mv+run*.25,Math.sin(clock*.8+g.id*30)*.35*(1-run),Math.sin(clock*.33+g.id*9)*.10*(1-mv),'YXZ');Q.setFromEuler(E3);PB.compose(V3.set(0,.555-sn*.02,.275),Q,HS);set(hk,N[hk]++,PX.multiplyMatrices(PM,PB));
  E3.set(-.25+run*.5+L*.7,Math.sin(clock*(g.st==='latra'?5:9)+g.id*7)*(.35+.35*(g.st==='merge'))*(1-L*.6),0,'YXZ');Q.setFromEuler(E3);PB.compose(V3.set(0,.555,-.415),Q,S1);set('tail',n,PX.multiplyMatrices(PM,PB));
  for(let i=0;i<4;i++){const f=i<2?1:-1,s=i%2?1:-1,ph=run?(f>0?0:2.4)+(s>0?.5:0):f*s>0?0:Math.PI,t=g.t+ph,sw=Math.sin(t)*(run?.80:.42)*mv,lift=Math.max(0,Math.cos(t))*(run?1.1:.7)*mv;
   const a=(f>0?sw+.06:sw-.22)*(1-L)-L*(f>0?1.25:-.9),b=(f>0?-.08-lift:.46+lift*.7)*(1-L)+L*(f>0?.95:-1.9),k=f>0?1:1.22;
   E3.set(a,0,-s*.03);Q.setFromEuler(E3);PB.compose(V3.set(s*.074,f>0?.435:.455,f>0?.19:-.315),Q,S3.set(k,1,k*(f>0?1:1.15)));S3.set(1,1,1);PX.multiplyMatrices(PM,PB);set('leg',n*4+i,PX);
   E3.set(b,0,0);Q.setFromEuler(E3);OH.compose(OV.set(0,-.192,.004),Q,V3.set(1/k,1,1/(k*(f>0?1:1.15))));set('shin',n*4+i,PX.multiply(OH))}n++}
 for(const k in m){m[k].count=/leg|shin/.test(k)?n*4:k in N?N[k]:n;m[k].visible=m[k].count>0;m[k].instanceMatrix.needsUpdate=true;m[k].instanceColor.needsUpdate=true}}
function noiBuild(){
 noiClear();NOI.on=true;NOI.R=rapNew();const g=NOI.g=new THREE.Group();scene.add(g);
 const vis=q=>!inBuilding(q)&&!inWater(q),laneFar=(l,s)=>Math.min(s,l.len-s),near=(L,q,r)=>L.some(o=>Math.abs(o.x-q.x)<r&&Math.abs(o.z-q.z)<r);
 const bad=(q,a,kind,hz)=>{const k=rnd(q.x+3,q.z)*100,ty=[REAL.logan,REAL.golf4,REAL.octcombi,REAL.duster,REAL.a8,REAL.hiace,REAL.sq8,REAL.toledo,REAL.audi,REAL.jetta].filter(v=>v!==undefined),o=Object.assign(newVeh(q.x,q.z,a,ty.length?ty[Math.floor(k)%ty.length]:1),{on:hz?1:0,bl:hz?1:0,br:hz?1:0,bad:kind,hz});if(near(parked,q,3.4))return null;parked.push(o);NOI.bad.push(o);return o};NOI.bad=[];
 const addOb=(l,s,o,off,dodge)=>{(l.ob=l.ob||[]).push({s,hl:o?o.t.hl:.5,off,o,dodge})};
 const markLanes=(o,q,extra)=>{for(const l of net.lanes){if(!nearBox(l,q,4))continue;let b=1e9,bs=0;for(let u=0;u<=l.len;u+=.8){const p=pos(l,u),e=Math.hypot(p.x-q.x,p.z-q.z);if(e<b){b=e;bs=u}}const p=pos(l,bs),lat=(q.x-p.x)*p.dz-(q.z-p.z)*p.dx;if(b<4.2&&Math.abs(lat)<o.t.hw+1.35&&lat<=.6)addOb(l,bs,o,lat+o.t.hw+1.12+(extra||0))}};
 // pe treceri și lipite de ele
 for(const c of net.crosses){const r=rnd(c.x,c.z);if(r>.40||c.W<5)continue;const sd=rnd(c.z,c.x)>.5?1:-1,al=(rnd(c.x,9)-.5)*3.4,lt=c.W/2-.18,x=c.x-c.d.z*lt*sd+c.d.x*al,z=c.z+c.d.x*lt*sd+c.d.z*al,q={x,z};if(!vis(q))continue;const o=bad(q,Math.atan2(c.d.x,c.d.z)+(sd>0?0:Math.PI)+(rnd(x,2)-.5)*.12,'trecere',rnd(x,z)>.35);if(o)markLanes(o,q)}
 // pe trotuar: pietonii ocolesc pe carosabil
 for(const w of net.walks){const r=w.e.w.r;if(r.vb||r.ww<1.2||w.len<26||r.round)continue;const n=(r.c>=3?.30:.13)*w.len/60;for(let i=0;i<Math.ceil(n);i++){const h=rnd(w.pts[0].x+i*7,w.pts[0].z);if(h>n-i)continue;const s=9+rnd(w.pts[0].z,i)*(w.len-18),p=pos(w,s);if(w.cr.some(k=>Math.abs(k.s-s)<7)||net.nodes.some(q=>q.real&&Math.hypot(q.p.x-p.x,q.p.z-p.z)<14))continue;
   const to=Math.min(1.15,r.ww/2),k=w.s*(to-.55),q={x:p.x+p.dz*k,z:p.z-p.dx*k};if(!vis(q)||at(HG(),q).some(b=>Math.hypot(b.x-q.x,b.z-q.z)<2.6)||at(pgrid,q).some(b=>Math.hypot(b.x-q.x,b.z-q.z)<2.4))continue;
   const o=bad(q,Math.atan2(p.dx,p.dz)+(w.s>0?0:Math.PI),'trotuar',rnd(q.x,q.z)>.72);if(o){(w.ob=w.ob||[]).push({s,h:o.t.hl,k:w.s*(to-.55+o.t.hw+.42)});markLanes(o,q)}}}
 // pe banda întâi, cu avariile pornite
 for(const l of net.lanes){if(l.c<2||l.W<6||l.len<46||l.e.w.r.round)continue;if(rnd(l.pts[0].x,l.pts[0].z+4)>(l.c>=4?.07:.10))continue;const s=16+rnd(l.pts[0].z,8)*(l.len-34),p=pos(l,s);if(l.cr.some(k=>Math.abs(k.s-s)<11))continue;const off=l.e.w.r.one?l.W/2:l.W/2-Math.abs(((p.x-roadAt(p).q.x)*p.dz-(p.z-roadAt(p).q.z)*p.dx)),q=leftOf(p,-(off-1.02));if(!vis(q)||near(parked,q,5))continue;const o=bad(q,Math.atan2(p.dx,p.dz),'avarie',true);if(o)markLanes(o,q)}
 // gropi: mai multe pe străzile mici
 for(const l of net.lanes){const r=l.e.w.r;if(r.round)continue;for(let s=6;s<l.len-4;s+=8){const p=pos(l,s);if(p.x>-1250&&p.x<2150&&p.z>-1000&&p.z<560||rnd(p.x*1.7,p.z)>.005)continue;const k=(rnd(p.z,p.x)>.5?.72:-.72)+(rnd(p.x,1)-.5)*.5,q=leftOf(p,k),R=.24+Math.pow(rnd(p.z,3),2)*.42;if(l.cr.some(c=>Math.abs(c.s-s)<3))continue;const o={x:q.x,z:q.z,r:R,a:rnd(q.x,q.z)*6.3,v:Math.floor(rnd(q.z,1)*4)};NOI.gropi.push(o);put(NOI.pg,q.x-1,q.z-1,q.x+1,q.z+1,o);
   if(R>.36)addOb(l,s,null,k<0?Math.min(.75,k+.72+R+.2+.1):-Math.min(.55,.72+R+.2-k+.1),true)}}
 if(GEO)for(const[x,z,r]of[[TSEM.x+.2,TSEM.z-.3,.40],[310,-118,.26],[-232,-60,.27]]){const l=laneNear({x,z},undefined,40),p=x===TSEM.x+.2?{x,z}:l&&pos(l.l,l.s);if(!p)continue;const o={x:p.x,z:p.z,r,a:1.1,v:1,mic:1};NOI.gropi.push(o);put(NOI.pg,o.x-1,o.z-1,o.x+1,o.z+1,o)}
 {const G9=new THREE.PlaneGeometry(2.7,2.7);G9.rotateX(-Math.PI/2);const m=atm(new THREE.MeshLambertMaterial({map:potTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-5}),'ground'),V=[0,1,2,3].map(v=>{const q=G9.clone(),u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.5+(v&1)*.5,u.getY(i)*.5+(v>>1)*.5);return q});
  tiled2(NOI.gropi,300,l=>{for(let v=0;v<4;v++){const L=l.filter(o=>o.v===v);if(!L.length)continue;const im=new THREE.InstancedMesh(V[v],m,L.length),o3=new THREE.Object3D();L.forEach((o,i)=>{const e=.6,hx=G(o.x+e,o.z)-G(o.x-e,o.z),hz=G(o.x,o.z+e)-G(o.x,o.z-e);o3.position.set(o.x,G(o.x,o.z)+.012,o.z);o3.rotation.set(0,0,0);o3.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-hx,2*e,-hz).normalize());o3.rotateY(o.a);o3.scale.set(o.r,1,o.r);o3.updateMatrix();im.setMatrixAt(i,o3.matrix)});im.renderOrder=-6;im.frustumCulled=false;im.receiveShadow=true;g.add(im);NOI.tiles.push({m:im,...mid(l),R:230})}})}
 // pubelele se pun doar din editor
 const T=NOI.lucruri,add=(kind,q,a,o)=>{const t=Object.assign({kind,x:q.x,z:q.z,a,r:.36},o);T.push(t);return t};
  // lucrări: o bucată de bandă închisă
 {let n=0;const L=net.lanes.filter(l=>l.c>=2&&l.len>70&&l.W>=6&&!l.e.w.r.one&&!l.e.w.r.round&&!l.ob).sort((a,b)=>rnd(a.pts[0].x,a.pts[0].z)-rnd(b.pts[0].x,b.pts[0].z));for(const l of L){if(n>=9)break;const s=l.len*.5,p=pos(l,s);if(NOI.works.some(w=>Math.hypot(w.x-p.x,w.z-p.z)<420)||l.cr.some(c=>Math.abs(c.s-s)<16)||near(parked,p,9))continue;n++;const A=Math.atan2(p.dx,p.dz);NOI.works.push({x:p.x,z:p.z,a:A});
   const K=(u,v)=>{const e=pos(l,s+u);return leftOf(e,v)};for(const u of[-6.2,6.2]){add('bar',K(u,.25),A,{r:.5});add('lamp',K(u,1.1),A,{r:.1,gol:1});add('lamp',K(u,-.6),A,{r:.1,gol:1})}for(let i=0;i<9;i++)add('con',K(-5.4+i*1.35,1.28),A,{r:.2});add('heap',K(1.4,-.35),A+.4,{r:.9,greu:1});add('heap',K(-2.6,-.7),A+2,{r:.6,greu:1,sc:.7});(l.ob=l.ob||[]).push({s,hl:6.6,off:2.75,w:1});
   for(const o of[-3,-.8,2.9]){const q=K(o,.2),t={x:q.x,z:q.z,r:.62,a:A,mic:1,v:o>0?1:2};NOI.gropi.push(t);put(NOI.pg,q.x-1,q.z-1,q.x+1,q.z+1,t)}}}
 // desen pe bucăți de hartă, ca să se vadă doar ce este aproape
 {const sh=noiShapes(),m=atm(new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true}),'n'),o3=new THREE.Object3D();NOI.mat=m;for(const k of new Set(T.map(t=>t.kind)))tiled2(T.filter(t=>t.kind===k),300,l=>{const im=new THREE.InstancedMesh(sh[k],m,l.length);l.forEach((t,i)=>{const y=G(t.x,t.z)+surface(t).h;o3.position.set(t.x,y+(t.fall?.36:0),t.z);o3.rotation.set(t.fall?Math.PI/2:0,t.a,0,'YXZ');o3.scale.setScalar(t.sc||1);o3.updateMatrix();im.setMatrixAt(i,o3.matrix);t.im=im;t.ii=i;t.y=y;if(!t.gol)put(NOI.lg,t.x-1,t.z-1,t.x+1,t.z+1,t)});im.castShadow=!/ha|st/.test(k);im.frustumCulled=false;g.add(im);NOI.tiles.push({m:im,...mid(l),R:k==='ha'||k==='st'?75:/cub|bar|heap/.test(k)?210:120})})}
 for(const o of npc)noiTrait(o);noiTiles();
}
/* gardurile vii, pe celule: nu se parchează în ele */
const HG=()=>NOI.hg&&NOI.hs===scene?NOI.hg:(NOI.hs=scene,NOI.hg=new Map(),(bushes||[]).forEach(b=>put(NOI.hg,b.x-3,b.z-3,b.x+3,b.z+3,b)),NOI.hg);
const mid=l=>({x:l.reduce((s,o)=>s+o.x,0)/l.length,z:l.reduce((s,o)=>s+o.z,0)/l.length});
function tiled2(list,D,fn){if(!NOI.tiles||NOI.tg!==NOI.g){NOI.tiles=[];NOI.tg=NOI.g}const M=new Map();for(const p of list){const k=Math.floor(p.x/D)+','+Math.floor(p.z/D);if(!M.has(k))M.set(k,[]);M.get(k).push(p)}for(const l of M.values())fn(l)}
function noiTiles(){const c=camera.position,K=[.7,1,1.5][opts.gdist];for(const t of NOI.tiles||[])t.m.visible=Math.hypot(t.x-c.x,t.z-c.z)<t.R*K+80}
/* felul de a conduce: fiecare șofer primește câteva obiceiuri */
function noiTrait(o){if(o.cop||o.sal||o.rival||o.robot)return;const r=Math.random;o.tr={fast:r()<.38,lipit:r()<.42,zebra:r()<.45,muta:r()<.5,dep:r()<.38,ocol:r()<.6};if(o.tr.fast&&!o.f1){o.f1=o.f;o.f*=1.22+r()*.28}}
/* e liber pe contrasens? privește mașinile care vin și jucătorul */
function clearLeft(o,len,T,ex){const s=Math.sin(o.a),c=Math.cos(o.a),t=(x,z,v,a)=>{const dx=x-o.x,dz=z-o.z,f=dx*s+dz*c,l=dx*c-dz*s;if(f<-3||l<1.2||l>5.6||f>len+90)return true;const op=Math.cos(a-o.a)<-.3;return op?f>len+Math.max(0,v)*T+4:f>len+8};for(const m of npc)if(m!==o&&m!==ex&&!t(m.x,m.z,m.v,m.a)){if(o.dbg)o.dbg=m;return false}return ex===car||t(car.x,car.z,Math.hypot(car.vx,car.vz),car.fwd<0?car.a+Math.PI:car.a)}
/* deplasarea laterală: ocoliri, depășiri, oprit la bordură. Întoarce distanța până unde trebuie oprit, sau 1e9 */
/* cât se poate trage o mașină spre dreapta fără să iasă de pe partea de mers */
function dreapta(P){const e=(P.lane?P:P.b).e,r=e&&e.w&&e.w.r;if(!r)return .5;const w=r.park?r.dw:r.W;return Math.max(0,(r.one?w/2:w/4)-(r.park?1.08:.78))}
/* ================= CE STĂ ÎN DRUM =================
   Un singur sistem pentru tot traficul: orice mașină oprită de câteva secunde pe bandă, fără să aștepte la semafor, la trecere sau în coloană,
   devine obstacol. Celelalte dau puțin înapoi dacă sunt prea aproape, așteaptă să fie liber din față și o ocolesc. */
const BLO={t:0,L:new Map()};
/* stă pentru că așa cere drumul? */
function stareNormala(o,l,s){const rem=l.len-s;if(l.to.sig&&rem<34&&signal(l)!==0)return true;if(l.cr.some(k=>k.s>s-1&&k.s-s<10&&k.c.peds.size))return true;
 for(const m of npc){if(m===o||m.free||BLO.L.has(m)||m.drv)continue;const q=toLocal(o,m);if(Math.abs(q.x)<1.7&&q.z>0&&q.z<11&&(m.v||0)<3&&Math.cos(m.a-(o.a))>.6)return true}return false}
function bloStep(dt){if((BLO.t-=dt)>0)return;const d=.35;BLO.t=d;const C=[car,...npc.filter(o=>(o.free||o.hurt)&&!o.drv&&!o.cop&&!o.sal)];
 for(const[o,b]of BLO.L)if(o!==car&&!npc.includes(o)){bloScoate(o,b);BLO.L.delete(o)}
 for(const o of C){const v=o===car?Math.hypot(car.vx,car.vz):o.free?Math.hypot(o.f0.vx,o.f0.vz):o.v||0;let b=BLO.L.get(o);
  if(v>.7){o.blT=0;if(b){const tr=npc.some(m=>m.pas===b.b);if(!tr||v>6){bloScoate(o,b);BLO.L.delete(o)}else{const q=pos(b.l,b.b.s),u=(o.x-q.x)*q.dx+(o.z-q.z)*q.dz;b.b.s+=u}}continue}
  if(b){if(Math.hypot(o.x-b.x,o.z-b.z)<.6)continue;bloScoate(o,b);BLO.L.delete(o)}
  const t=o===car?CAR.t||{hl:2.2,hw:.9}:o.t;let l=null;for(const m of net.near?net.near.l:net.lanes)if(nearBox(m,o,5))for(let i=1;i<m.pts.length;i++){const q=closest(o,m.pts[i-1],m.pts[i]),e=Math.hypot(q.x-o.x,q.z-o.z);if(e<2.9&&(!l||e<l.e))l={l:m,e,s:m.cum?m.cum[i-1]+Math.hypot(q.x-m.pts[i-1].x,q.z-m.pts[i-1].z):0,i,q}}
  if(!l){o.blT=0;continue}if(!l.l.cum){let u=0;for(let i=1;i<=l.i;i++){const a=l.l.pts[i-1],c=i===l.i?l.q:l.l.pts[i];u+=Math.hypot(c.x-a.x,c.z-a.z)}l.s=u}
  if(stareNormala(o,l.l,l.s)){o.blT=0;continue}o.blT=(o.blT||0)+d;const cap=l.l.len-l.s<9&&l.l.to.real;if(o.blT<(cap?14:3.5))continue;
  const p=pos(l.l,l.s),la=(o.x-p.x)*p.dz-(o.z-p.z)*p.dx,e=Math.abs(Math.sin(wrap(o.a-Math.atan2(p.dx,p.dz)))),lat=t.hw*(1-e)+t.hl*e,lon=t.hl*(1-e)+t.hw*e,B={s:l.s,hl:lon,off:la+lat+1.15,o,blo:1};if(B.off<.12)continue;
  l.l.ob=(l.l.ob||[]).concat(B);BLO.L.set(o,{b:B,l:l.l,x:o.x,z:o.z})}}
function bloScoate(o,b){b.l.ob=(b.l.ob||[]).filter(q=>q!==b.b);if(!b.l.ob.length)b.l.ob=null;for(const m of npc)if(m.pas===b.b)m.pas=null}
/* prea aproape de obstacol ca să mai poată vira: dă puțin înapoi, dacă în spate e loc */
function bloInapoi(o,dt){const b=o.pas||o.blA;if(!b||!b.blo||!o.path.lane||o.v>.35){o.re=0;return false}const loc=b.s-o.s-b.hl-o.t.hl;if(loc<0||loc>(o.re?3.7:2.9)||Math.abs((o.lat||0)-b.off)<.5){o.re=0;return false}
 const sp={x:o.x-Math.sin(o.a)*(o.t.hl+.9),z:o.z-Math.cos(o.a)*(o.t.hl+.9)};for(const m of[...npc,car]){if(m===o)continue;const t=m===car?CAR.t||{hl:2.2,hw:.9}:m.t,q=toLocal(m,sp);if(Math.abs(q.x)<t.hw+.6&&Math.abs(q.z)<t.hl+.35)return false}
 if(o.s<1.2||peds.some(p=>Math.hypot(p.x-sp.x,p.z-sp.z)<1.6))return false;o.re=1;o.v=0;o.s-=1.3*dt;o.spin-=1.3*dt/o.t.wr;return true}

function noiLat(o,dt){let T=0,stop=1e9;const P=o.path;
 if(o.sal||!o.tr&&!NOI.on&&!SAL.v&&!BLO.L.size&&!o.pas){o.lat=Math.abs(o.lat||0)<.01?0:o.lat*Math.max(0,1-dt*1.5);o.latT=0;o.v0k=1;return 1e9}
 if(o.give>0){o.give-=dt;T=-dreapta(P);for(const q of PKA.L){const l=toLocal(o,q);if(l.z<-5||l.z>10||l.x>0||l.x<-5)continue;const e=Math.abs(Math.sin(q.a-o.a))*q.t.hl+Math.abs(Math.cos(q.a-o.a))*q.t.hw;T=Math.max(T,Math.min(0,(o.lat||0)-Math.max(0,-l.x-e-o.t.hw-.25)))}o.v0k=.3}else o.v0k=1;
 if(o.av){o.av.t-=dt;T=o.av.lat;if(o.av.t<=0){o.av=null;o.bz=0}}
 else if(P.lane){let hold=false;o.blA=null;for(const b of P.ob||[]){if(b.o===o)continue;const d=b.s-o.s;if(d<-b.hl-o.t.hl-1||d>34)continue;if(b.dodge){if(o.tr&&o.tr.ocol&&d<13&&d>-2.5&&Math.abs(T)<.1)T=b.off;continue}
   if(b.off<.12)continue;const small=b.off<.75;if(small){if(d<16)T=Math.max(T,b.off);continue}
   if(o.pas===b){T=Math.max(T,b.off);hold=true;continue}if(d>20||d<b.hl)continue;if(b.blo&&d<13)o.blA=b;const L=d+b.hl+o.t.hl+3,ve=Math.max(4,o.v);if(P.e.w.r.one||clearLeft(o,L,L/ve*(o.tr&&o.tr.dep?.8:1.15)*(o.idle>18?.45:o.idle>9?.7:1),b.blo?b.o:null)){o.pas=b;T=Math.max(T,b.off);hold=true}else stop=Math.min(stop,d-b.hl-o.t.hl-3.2)}
  if(!hold)o.pas=null;
  // depășire: nerăbdătorii nu așteaptă în spatele cuiva care merge încet
  if(o.ot){const m=o.ot.m,dx=m.x-o.x,dz=m.z-o.z,f=dx*Math.sin(o.a)+dz*Math.cos(o.a);o.ot.t+=dt;T=3.05;if(f<-(o.t.hl+2.3+2.2)||o.ot.t>9||P.len-o.s<9||!o.ot.ab&&!clearLeft(o,8,1.1)){o.ot.ab=o.ot.t<9&&f>-3;o.ot=null;o.otc=clock+6}}
  else if(o.tr&&o.tr.dep&&NOI.on&&!P.e.w.r.one&&P.W>=5.8&&P.len-o.s>62&&clock>(o.otc||0)&&!o.pas&&T===0){let m=null,md=17;const s=Math.sin(o.a),c=Math.cos(o.a),t=(q,v,hl)=>{const dx=q.x-o.x,dz=q.z-o.z,f=dx*s+dz*c,l=dx*c-dz*s;if(f>0&&f-hl-o.t.hl<md&&Math.abs(l)<1.5&&v<P.limit*o.f*.72&&v>1.2){md=f-hl-o.t.hl;m=q}};for(const q of npc)if(q!==o&&!q.free)t(q,q.v,q.t.hl);t(car,car.fwd,2.2);if(m&&!P.cr.some(k=>k.s>o.s&&k.s<o.s+40&&k.c.peds.size)){const v=Math.max(o.v,9),L=(md+2*o.t.hl+8)*v/Math.max(2.5,v*1.35-(m===car?car.fwd:m.v));if(L<P.len-o.s-14&&clearLeft(o,Math.min(L,95),L/v/1.2)){o.ot={m,t:0};if(m===car)NOI.R.dep++}}}}
 else o.pas=null;
 o.latT=T;const w=(o.pas&&o.pas.blo?2.3*Math.min(1,o.v/2.2):(o.give>0||o.ot?2.3:1.5)*Math.min(1,o.v/3))*dt;o.lat=(o.lat||0)+clamp(T-(o.lat||0),-w,w);return stop}
/* „doar două minute”: din când în când, cineva oprește pe avarii */
function noiAvarie(){if(clock<NOI.av)return;NOI.av=clock+14+Math.random()*16;const L=npc.filter(o=>o.tr&&!o.free&&!o.av&&!o.ot&&o.path.lane&&o.path.c>=2&&o.path.W>=6&&o.path.len-o.s>34&&!o.path.e.w.r.round&&o.v>3&&!o.path.ob&&!o.path.cr.some(k=>Math.abs(k.s-o.s-9)<9)&&(d=>d>18&&d<150)(Math.hypot(o.x-car.x,o.z-car.z)));if(!L.length)return;const o=L[Math.random()*L.length|0],P=o.path,off=P.e.w.r.one?1:P.W/4;o.av={t:26+Math.random()*30,lat:-Math.max(.1,Math.min(off-.87,dreapta(P)))};const b={s:o.s+Math.max(3,o.v*o.v/7),hl:o.t.hl,off:o.av.lat+o.t.hw+1.1,o,tmp:1};P.ob=[b];o.av.b=b;o.av.P=P}
function noiWalk(p){const W=p.w;let k=0;for(const b of W.ob||[]){const d=Math.abs(p.s-b.s)-b.h;if(d<2.6)k=Math.abs(b.k)>Math.abs(k)?b.k*sat(1-(d-.3)/2.1):k}return k}
/* mașina calcă în groapă: zgomot, zdruncinătură, la viteză mare suferă suspensia */
function noiWheel(c,w,p,v){let h=null;for(const o of at(NOI.pg,p))if(Math.hypot(o.x-p.x,o.z-p.z)<o.r*.95){h=o;break}if(h&&w.pot!==h&&v>1.2){const k=Math.min(1.6,h.r*2.4);thump(Math.min(16,v*.8*k+2));c.vy-=Math.min(1.7,(.3+v*.055)*k);c.vr+=w.x*Math.min(1.5,(.25+v*.045)*k);c.vp+=(w.front?1:-1)*Math.min(.8,v*.03*k);c.shake=Math.min(1,c.shake+(.05+v*.014)*k);const q=1-Math.min(.05,.006+v*.001*k);c.vx*=q;c.vz*=q;if(!h.mic&&v>11&&h.r>.36&&Math.random()<.10)panaNoua(w);if(!h.mic&&v>13&&h.r>.42){c.health=Math.max(.15,c.health-(v-13)*.0022*k);w.toe=clamp(w.toe+(Math.random()-.5)*(v-13)*.012,-.3,.3);c.pull=clamp(c.pull+w.x*(v-13)*.0006,-.09,.09)}if(!h.hit){h.hit=1;NOI.R.gropi++}if(MOD.k==='taxi'&&MOD.st===2)MOD.cf-=k*Math.min(5,v*.35);
  if(precip&&opts.vreme===1)for(let i=0;i<5;i++)puff(p.x,.1,p.z,.22,[.55,.56,.55],.5)}w.pot=h;return h?h.r*.09:0}
/* lucruri ușoare: conuri, pubele, garduri de șantier; zboară la lovitură */
function noiThings(c){const v=Math.hypot(c.vx,c.vz);if(v<.4)return;const t=CAR.t,hw=(t?t.hw:.93)+.02,hl=t?t.hl:2.25,near=new Set();for(const z of[hl,0,-hl])for(const o of at(NOI.lg,toWorld(c,{x:0,z})))near.add(o);
 for(const o of near){if(o.hit||o.gol)continue;const l=toLocal(c,o);if(Math.abs(l.x)>hw+o.r*.6||Math.abs(l.z)>hl+o.r*.6)continue;
  if(o.greu){if(!o.on){o.on=1;thump(v);c.vy+=Math.min(2,v*.16);c.shake=Math.min(1,c.shake+v*.03);c.vx*=.72;c.vz*=.72}continue}
  o.hit=1;const M=new THREE.Matrix4().makeScale(0,0,0);o.im.setMatrixAt(o.ii,M);o.im.instanceMatrix.needsUpdate=true;if(o.mic)continue;const m=new THREE.Mesh(noiShapes()[o.kind],NOI.mat);m.castShadow=true;m.rotation.y=o.a;const hv=/cub|bar/.test(o.kind);loose(m,o.x,.2,o.z,c.vx*(hv?.75:1)+(Math.random()-.5)*2,1.2+v*(hv?.10:.22),c.vz*(hv?.75:1)+(Math.random()-.5)*2,o.kind==='bar'?.12:.26);if(hv){c.vx*=.94;c.vz*=.94;c.shake=Math.min(1,c.shake+v*.02);if(typeof crash==='function')crash(Math.min(3.4,1+v*.12))}else thump(v*.4);
  if(o.cos)NOI.R.cos++}
 for(const o of NOI.lucruri)if(o.on&&Math.hypot(o.x-c.x,o.z-c.z)>5)o.on=0}
/* ---------- câinii ---------- */
function dogStep(dt){const D=NOI.dogs,mg=Math.hypot(car.x-150,car.z+150)>950,want=opts.pdens?mg?4:2:1,cs=Math.hypot(car.vx,car.vz);nearNet();
 if(D.length<want&&net.nearW.l.length&&Math.random()<(clock-(NOI.t0||(NOI.t0=clock))<2?.6:dt*.5))for(let k=0;k<8;k++){const w=net.nearW.l[Math.random()*net.nearW.l.length|0],s=Math.random()*w.len,p=pos(w,s),d=Math.hypot(p.x-car.x,p.z-car.z);if(d<22||d>170)continue;const tr=NOI.lucruri.find(o=>o.fall&&Math.hypot(o.x-p.x,o.z-p.z)<25);D.push({x:p.x,z:p.z,a:Math.random()*6.3,w,s,dir:Math.random()<.5?1:-1,st:Math.random()<.4?'zace':'merge',t:Math.random()*9,T:6+Math.random()*16,v:0,h:.78+Math.random()*.42,c:C(DOGC[Math.random()*DOGC.length|0]),side:(Math.random()-.5)*1.1,cool:0});break}
 for(let i=D.length-1;i>=0;i--){const g=D[i],dx=g.x-car.x,dz=g.z-car.z,d=Math.hypot(dx,dz);if(d>210){D.splice(i,1);continue}g.T-=dt;g.cool-=dt;let tx=null,tz=0,sp=0;
  if(g.st==='merge'||g.st==='adulmeca'||g.st==='zace'){if(g.T<0){const r=Math.random();g.st=r<.5?'merge':r<.75?'adulmeca':'zace';g.T=5+Math.random()*(g.st==='zace'?25:9);if(g.st==='merge'&&Math.random()<.3)g.dir*=-1}
   if(g.st==='merge'){sp=1.55;g.s+=sp*g.dir*dt;if(g.s<0||g.s>g.w.len){const e=g.w.ends[g.s<0?0:1];if(e&&Math.random()<.8){g.w=e.wk;g.s=e.s;g.dir=e.dir}else{g.dir*=-1;g.s=clamp(g.s,0,g.w.len)}}const q=leftOf(pos(g.w,g.s),g.side+noiWalk({w:g.w,s:g.s}));tx=q.x;tz=q.z;
     if(g.w.opp.length&&g.w.e.w.r.W<12&&Math.random()<dt/140){const o=g.w.opp[0];let b=1e9,bs=0;for(let u=0;u<=o.len;u+=2){const q=pos(o,u),e=Math.hypot(q.x-g.x,q.z-g.z);if(e<b){b=e;bs=u}}if(b<18){g.st='trece';g.to={w:o,s:bs};g.T=14}}}
   if(cs>3&&cs<14&&d<11&&g.cool<0&&g.st!=='zace'&&!car.sink&&mg&&Math.random()<dt*.12){g.st='latra';g.T=3.5+Math.random()*3;g.sd=toLocal(car,g).x>=0?1:-1;g.lb=0}}
  else if(g.st==='trece'){const q=pos(g.to.w,g.to.s);tx=q.x;tz=q.z;sp=2.1;g.road=onRoad(g,0);if(Math.hypot(g.x-tx,g.z-tz)<.5||g.T<0){g.w=g.to.w;g.s=g.to.s;g.st='merge';g.T=8;g.road=false}}
  else if(g.st==='latra'){const q=toWorld(car,{x:g.sd*2.5,z:-.4});tx=q.x;tz=q.z;sp=Math.min(8.2,Math.max(3,cs+1.6));g.lb-=dt;if(g.lb<0){g.lb=.32+Math.random()*.5;bark(d)}if(g.T<0||d>17||cs<1){let b=null,bd=30;for(const w of net.nearW.l){if(!nearBox(w,g,20))continue;for(let u=0;u<=w.len;u+=3){const p=pos(w,u),e=Math.hypot(p.x-g.x,p.z-g.z);if(e<bd){bd=e;b={w,s:u}}}}if(!b){D.splice(i,1);continue}g.to=b;g.st='trece';g.T=12;g.cool=18;NOI.R.caini++}}
  else if(g.st==='sare'){g.t0+=dt;const k=Math.max(0,1-g.t0/.7);g.x+=g.jx*6.4*k*dt;g.z+=g.jz*6.4*k*dt;if(g.t0>.8){g.st='trece';g.to={w:g.w,s:clamp(g.s,0,g.w.len)};g.T=9;g.cool=12}}
  // câinele scapă mereu: se ferește înainte să ajungă mașina la el
  if(cs>1.5&&d<16&&g.st!=='sare'&&g.st!=='latra'){const ux=car.vx/cs,uz=car.vz/cs,al=dx*ux+dz*uz,lat=dx*uz-dz*ux;if(al>-1&&al<cs*.7+2.6&&Math.abs(lat)<1.9){const s=lat>=0?1:-1;g.st='sare';g.t0=0;g.jx=uz*s;g.jz=-ux*s;g.a=Math.atan2(g.jx,g.jz);yelp()}}
  if(d<3){const l=toLocal(car,g),hw=(CAR.t?CAR.t.hw:.93)+.35;if(Math.abs(l.x)<hw&&Math.abs(l.z)<2.7){const q=toWorld(car,{x:(l.x>=0?1:-1)*hw,z:l.z});g.x=q.x;g.z=q.z}}
  if(tx!==null){const ex=tx-g.x,ez=tz-g.z,e=Math.hypot(ex,ez);if(e>.05){const m=Math.min(e,sp*(e>1.5?1.35:1)*dt);g.x+=ex/e*m;g.z+=ez/e*m;g.a+=wrap(Math.atan2(ex,ez)-g.a)*Math.min(1,dt*7)}}
  g.v+=((g.st==='sare'?5:sp)-g.v)*Math.min(1,dt*6);g.t+=dt*g.v*(g.v>3?3.4:5.2);g.lie=(g.lie||0)+((g.st==='zace'?1:0)-(g.lie||0))*Math.min(1,dt*2.5)}}
function bark(d){if(!au)return;const x=au.x,t=x.currentTime,o=x.createOscillator(),g=x.createGain(),b=x.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(410,t);o.frequency.exponentialRampToValueAtTime(190,t+.13);b.type='bandpass';b.frequency.value=780;b.Q.value=1.1;const v=.38/(1+Math.pow(d/9,1.5));g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0008,t+.17);o.connect(b);b.connect(g);g.connect(au.out);o.start(t);o.stop(t+.2);burst(1100,v*.5,.09,'bandpass')}
function yelp(){if(!au)return;const x=au.x,t=x.currentTime,o=x.createOscillator(),g=x.createGain();o.type='triangle';o.frequency.setValueAtTime(900,t);o.frequency.exponentialRampToValueAtTime(1500,t+.07);o.frequency.exponentialRampToValueAtTime(700,t+.22);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g);g.connect(au.out);o.start();o.stop(t+.27)}
/* ce s-a văzut pe drum, pentru raport: un lucru se numără o singură dată */
function noiSee(){const s=Math.sin(car.a),c=Math.cos(car.a);const f=o=>{const dx=o.x-car.x,dz=o.z-car.z;return Math.hypot(dx,dz)<26&&dx*s+dz*c>-3};for(const o of NOI.bad)if(!o.sn&&!o.free&&f(o)){o.sn=1;NOI.R[o.bad==='trecere'?'trec':o.bad==='trotuar'?'trot':'avar']++}for(const o of npc)if(o.av&&!o.av.sn&&f(o)){o.av.sn=1;NOI.R.avar++}for(const o of NOI.lucruri)if(o.fall&&!o.sn&&f(o)){o.sn=1;NOI.R.cos++}for(const o of NOI.works)if(!o.sn&&f(o)){o.sn=1;NOI.R.lucr++}}
function noiStep(dt){if(!NOI.on)return;const R=NOI.R,v=Math.hypot(car.vx,car.vz);R.km+=v*dt/1000;R.t+=dt;if(v*3.6>(car.limit||50)+15)R.vit+=dt;NOI.dt-=dt;if(NOI.dt<0){NOI.dt=.3;noiTiles();noiSee();for(const o of npc)if(!o.tr)noiTrait(o)}
 noiAvarie();for(const o of npc)if(o.av)o.bl=o.br=1;for(const l of net.near?net.near.l:[])if(l.ob&&l.ob[0]&&l.ob[0].tmp&&(!l.ob[0].o.av||npc.indexOf(l.ob[0].o)<0))l.ob=null;noiThings(car);dogStep(dt);}
/* ================= VIAȚA DE ZI CU ZI =================
   Ora și ziua hotărăsc ce se întâmplă: elevi la școli, târg lunea dimineața. Peste tot: căruțe pe drumurile mici, radar în afara orașului, combustibil, pană, parcare cu plată, platformă. */
const oraN=()=>opts.ora==='ceas'?new Date().getHours()+new Date().getMinutes()/60:{dimineata:8,zi:14,seara:19,noapte:23}[opts.ora]||14;
const vacanta=d=>{const m=d.getMonth()+1,z=d.getDate();return m===7||m===8||m===6&&z>18||m===9&&z<8||m===12&&z>21||m===1&&z<8};
function ziN(){const d=new Date();return opts.zi==='luni'?{targ:1,sc:1}:opts.zi==='scoala'?{targ:0,sc:1}:opts.zi==='liber'?{targ:0,sc:0}:{targ:d.getDay()===1?1:0,sc:opts.ora==='ceas'?d.getDay()%6&&!vacanta(d)?1:0:1}}
const eTarg=()=>{const h=oraN();return ziN().targ&&h>=5.5&&h<13},eScoala=()=>{const h=oraN();return ziN().sc&&(h>=7.3&&h<8.6||h>=11.8&&h<14.8)};
const viu=()=>opts.viu!==false&&!opts.rules&&MOD.k!=='cursa';
const VN={sco:[],t:0,car:[],bus:null,rad:[],trg:null,plt:null,pk:null,crew:null,g:[],key:''};
const ctr=id=>{const w=current.ways.find(q=>q.id===id);if(!w)return null;let x=0,z=0;for(const p of w.g){x+=p.x/w.g.length;z+=p.z/w.g.length}return{x,z,g:w.g}};
/* mesajele scurte stau sub fereastra cu butoane, nu peste ea */
let acK='';function actLoc(){const e=$('act'),k=e.hidden+ACT.k+document.body.className+innerWidth;if(k===acK)return;acK=k;const t=$('toasts');t.style.top='';if(e.hidden)return;const A=e.getBoundingClientRect(),T=t.getBoundingClientRect();if(A.height&&A.top<innerHeight*.5)t.style.top=Math.round(Math.max(T.top,A.bottom+8))+'px'}
/* ---------- butonul de acțiune: F sau atingere ---------- */
const ACT={k:'',f:null,g:null};
function act(t,f,g){const k=t?t+'|'+(f?f[0]:'')+'|'+(g?g[0]:''):'';ACT.f=f&&f[1]||null;ACT.g=g&&g[1]||null;if(k===ACT.k)return;ACT.k=k;const e=$('act');e.hidden=!t;if(!t)return;e.children[0].textContent=t;for(const[b,q,l]of[[$('aF'),f,'F'],[$('aG'),g,'G']]){b.hidden=!q;if(q)b.innerHTML='<kbd>'+l+'</kbd> ',b.append(q[0])}}
$('aF').onclick=e=>{e.target.closest('button').blur();if(running&&ACT.f)ACT.f()};$('aG').onclick=e=>{e.target.closest('button').blur();if(running&&ACT.g)ACT.g()};
addEventListener('keydown',e=>{if(e.repeat||!running||ED.on||e.ctrlKey||e.metaKey||e.target.matches&&e.target.matches('input:not([type=checkbox]):not([type=range]),textarea'))return;if(e.code==='KeyF'&&ACT.f)ACT.f();if(e.code==='KeyG'&&ACT.g)ACT.g()});
/* ---------- locurile, din hartă ---------- */
function vnLocuri(){targPune(false);rezMarc();baniArata();for(const g of VN.g)scene.remove(g);if(VN.plt&&VN.plt.g)lasa(VN.plt.g);for(const q of VN.car)if(q.g)lasa(q.g);if(FS.st)plinStop();CAN.st=0;CAN.o=null;Object.assign(VN,{sco:[],t:0,car:[],bus:null,rad:[],trg:null,plt:null,pk:null,crew:null,g:[],key:'',cl:null,mol:null,vul:[],srv:[],plaT:0});act();if(!GEO||!net||!REAL.ok)return;
 const add=(n,x,z)=>{const q=VN.sco.find(s=>Math.hypot(s.x-x,s.z-z)<120),li=/liceu|colegi/.test(n)?1:0;if(q){q.li|=li;return}VN.sco.push({x,z,li,n})};
 for(const w of current.ways){const n=norm(w.t.name||'');if((w.t.amenity==='school'||/^(scoala|liceul|colegiul)/.test(n))&&!/sofer|auto/.test(n)){const c=ctr(w.id);if(c)add(n,c.x,c.z)}if(/vulcaniz/.test(n))VN.vul.push(ctr(w.id));if(/service auto/.test(n))VN.srv.push(ctr(w.id));if(w.t.amenity==='fuel'){const c=ctr(w.id);if(n==='mol'){VN.mol=molP(6,7.4);const S=molCurte.v||[];for(const q of S)if(!VS.L.includes(q))VS.L.push(q);molCurte.v=[]}}if(w.t.amenity==='marketplace'&&n==='obor')VN.obor=ctr(w.id)}
 for(const o of current.pts){const n=norm(o.t.name||'');if((o.t.amenity==='school'||/^(scoala|liceul|colegiul)/.test(n))&&!/sofer|auto/.test(n))add(n,o.x,o.z)}
 for(const S of VN.sco){S.wk=[];let b=null,d=95;for(const w of net.walks){if(!nearBox(w,S,130))continue;let m=1e9,u0=0;for(let u=0;u<=w.len;u+=3){const q=pos(w,u),e=Math.hypot(q.x-S.x,q.z-S.z);if(e<m){m=e;u0=u}}if(m<130)S.wk.push(w);if(m<d){d=m;const q=pos(w,u0);b={w,s:u0,x:q.x,z:q.z}}}S.gate=b;const l=b&&laneNear(b,undefined,30);S.lane=l}
 VN.sco=VN.sco.filter(S=>S.gate&&S.wk.length);
 // radarele: câte unul pe fiecare drum drept de la ieșirea din oraș
 for(const R of RADD){const p=radSpot(R);if(p)VN.rad.push({...p,on:Math.random()<.65,o:null,cd:0})}radPune();
 // câteva roți deja blocate pe străzile cu plată
 const g=new THREE.Group(),m=atm(new THREE.MeshLambertMaterial({vertexColors:true}),'veh');let n=0;for(const o of parked){if(n>7||rnd(o.x,o.z+3)>.05||o.cp||o.amb)continue;const r=roadAt(o);if(!r||!CUPL.test(r.s.name))continue;const c=new THREE.Mesh(clemaG(),m),t=o.t,q=toWorld(o,{x:t.hw+.03,z:t.wz?t.wz[0]:1.3});c.position.set(q.x,G(q.x,q.z)+(t.wr||.33),q.z);c.rotation.y=o.a;g.add(c);o.clem=1;n++}scene.add(g);VN.g.push(g)}
const CUPL=/eminescu|[sș]tefan cel mare/i;
/* clema galbenă de pe roată */
let clG=null;function clemaG(){if(clG)return clG;const B=(x,y,z,a,b,c,r)=>{const g=new THREE.BoxGeometry(a,b,c);if(r)g.rotateX(r);g.translate(x,y,z);return g},d=new THREE.CylinderGeometry(.2,.2,.04,20);d.rotateZ(Math.PI/2);d.translate(.05,0,0);return clG=mergeGeo([[d,'#f2b90c'],[B(.03,.02,0,.07,.09,.78,.6),'#f2b90c'],[B(-.08,.25,-.24,.26,.07,.09),'#d99f06'],[B(-.08,-.22,.25,.26,.07,.09),'#d99f06'],[B(.08,0,0,.03,.10,.10),'#2a2c2f']])}
/* ================= ELEVII ȘI MICROBUZUL ȘCOLAR ================= */
const RUC=['#c22f4e','#2a5c9a','#3a8a3f','#7a3fa0','#e58a12','#20242a'];
function elev(S,all){const R=a=>C(a[Math.random()*a.length|0]),w=S.wk[Math.random()*S.wk.length|0],s=clamp((w===S.gate.w?S.gate.s:Math.random()*w.len)+(Math.random()-.5)*70,0,w.len),q=pos(w,s);if(Math.hypot(q.x-S.x,q.z-S.z)>150)return;const d=Math.hypot(q.x-car.x,q.z-car.z);if(d<9||!all&&d<70&&(q.x-camera.position.x)*Math.sin(camA)+(q.z-camera.position.z)*Math.cos(camA)>0)return;const mic=!S.li||Math.random()<.2,p={x:q.x,z:q.z,a:0,w,s,dir:Math.random()<.5?1:-1,v:(mic?1.3:1.15)+Math.random()*.45,st:'walk',t:Math.random()*9,t0:0,h:mic?.72+Math.random()*.12:.92+Math.random()*.09,k:mic?'c':Math.random()<.5?'m':'f',side:(Math.random()-.5)*1.3,skin:R(SKIN),top:R(CLOTH),leg:R(PANTS),hair:R(HAIR),skip:null,rash:false,sc:S,ruc:C(RUC[Math.random()*RUC.length|0])};omDress(p);peds.push(p);
 if(Math.random()<.45&&peds.length<PMAX-3){const o={...p,k:mic?'c':Math.random()<.5?'m':'f',iS:undefined,ps:undefined,h:p.h*(.95+Math.random()*.08),top:R(CLOTH),leg:R(PANTS),hair:R(HAIR),st:'pereche',per:p,lt:Math.random()<.5?.6:-.6,ruc:C(RUC[Math.random()*RUC.length|0])};omDress(o);peds.push(o)}}
function scoalaStep(dt){const on=eScoala()&&opts.pdens>0;if(on)for(const S of VN.sco){const d=Math.hypot(S.x-car.x,S.z-car.z);if(d>230)continue;let n=0;for(const p of peds)if(p.sc===S)n++;const w=[0,8,14,20,26][opts.pdens];for(let i=0;i<(S.pl?2:40)&&n<w&&peds.length<PMAX-3;i++){const a=peds.length;elev(S,!S.pl);n+=peds.length-a}S.pl=1;if(d<90&&!S.zis){S.zis=1;note('Zonă de școală: 30 km/h')}}
 for(const p of peds)if(p.sc&&!on)p.sc=null;for(const S of VN.sco)if(Math.hypot(S.x-car.x,S.z-car.z)>330){S.pl=0;S.zis=0}
 // microbuzul galben merge de la o școală la alta
 const B=VN.bus;if(B){if(npc.indexOf(B)<0||Math.hypot(B.x-car.x,B.z-car.z)>620||!on){const i=npc.indexOf(B);if(i>=0)npc.splice(i,1);VN.bus=null}}
 else if(on&&(VN.bt=(VN.bt||0)-.8)<0){VN.bt=5;const L=VN.sco.filter(S=>S.lane&&Math.hypot(S.x-car.x,S.z-car.z)<420);if(L.length){const S=L[Math.random()*L.length|0];for(let i=0;i<14;i++){const l=net.lanes[Math.random()*net.lanes.length|0],q=pos(l,l.len/2),d=Math.hypot(q.x-S.x,q.z-S.z),e=Math.hypot(q.x-car.x,q.z-car.z);if(l.c<1||d<120||d>420||e<70||e<150&&sees(q,150))continue;const r=findRoute(q,Math.atan2(q.dx,q.dz),S.gate);if(!r)continue;const o=Object.assign(newVeh(q.x,q.z,Math.atan2(q.dx,q.dz),REAL.hiace),{taxi:0,col:C('#f0b40a'),drv:busDrive,path:PD,P:r.P,ps:0,s:0,v:7,id:Math.random(),on:1,elv:1,S});npc.push(o);VN.bus=o;break}}}}
function busDrive(o,dt){if(o.sta>0){o.v=Math.max(0,o.v-7*dt);o.bl=o.br=1;o.sta-=dt;if(!o.cob&&o.sta<13){o.cob=1;for(let i=0;i<6;i++)setTimeout(()=>{if(npc.indexOf(o)<0||!running&&i>9)return;const q=toWorld(o,{x:-o.t.hw-.7,z:.6}),p=actor(q.x,q.z,o.a-1.57,{skin:C(SKIN[i%SKIN.length]),top:C(CLOTH[(i*3+1)%CLOTH.length]),leg:C(PANTS[i%PANTS.length]),hair:C(HAIR[i%HAIR.length]),k:'c'},{h:.74+Math.random()*.1,ruc:C(RUC[i%RUC.length]),mod:0,v:1.6});p.path=[toWorld(o,{x:-o.t.hw-2.6,z:.8-i*.5})];p.cb=()=>actFree(p)},i*1100)}
  if(o.sta<=0){o.bl=o.br=0;const L=VN.sco.filter(S=>S!==o.S&&S.lane),S=L.sort((a,b)=>Math.hypot(a.x-o.x,a.z-o.z)-Math.hypot(b.x-o.x,b.z-o.z))[Math.random()*Math.min(3,L.length)|0],r=S&&findRoute(o,o.a,S.gate);if(r){o.P=r.P;o.ps=0;o.S=S;o.cob=0}else o.sta=20}return}
 const rem=o.P.len-o.ps-1.5;if(rem<1.2){o.sta=15;return}drive(o,dt,Math.min(10.5,Math.sqrt(4.4*Math.max(.4,rem))),.85,2.4)}
/* ================= CĂRUȚE ȘI TRACTOARE, doar pe drumurile mici ================= */
/* materialele se fac o singură dată, iar formele se eliberează la plecare */
const VMT={},vmt=(k,f)=>VMT[k]||(VMT[k]=f()),lasa=g=>{scene.remove(g);g.traverse(m=>{if(m.geometry&&!Object.values(calG||{}).includes(m.geometry))m.geometry.dispose()})};
let calG=null;const calSh=()=>{if(calG)return calG;const b=(s,u)=>s<-.5?1.12:s>.4?.82:.97,E=(x,y,z,a,c,d,k)=>{const g=new THREE.SphereGeometry(1,8,6);g.scale(a,c,d);g.translate(x,y,z);return{g,k}};
 const body=meshOf([loft([[0,1.18,-.80,.02,.03],[0,1.20,-.77,.17,.18],[0,1.20,-.62,.26,.28],[0,1.17,-.38,.27,.30],[0,1.12,-.08,.28,.33],[0,1.13,.22,.27,.32],[0,1.20,.46,.24,.30],[0,1.30,.62,.17,.24],[0,1.34,.68,.05,.08]],14,b)]),
  cap=meshOf([loft([[0,-.10,-.14,.10,.18],[0,.02,0,.17,.25],[0,.22,.14,.13,.21],[0,.44,.28,.105,.17],[0,.60,.40,.10,.145],[0,.64,.52,.105,.13],[0,.57,.66,.088,.10],[0,.46,.80,.070,.078],[0,.38,.90,.066,.066],[0,.34,.94,.03,.03]],12,(s,u)=>u>.75?.75:s>.55&&u<.55?.45:.95),...[1,-1].map(s=>{const g=new THREE.ConeGeometry(.035,.13,6);g.translate(s*.06,.80,.42);return{g,k:.8}}),E(.092,.62,.57,.014,.018,.018,.05),E(-.092,.62,.57,.014,.018,.018,.05),(()=>{const g=new THREE.BoxGeometry(.05,.62,.10);g.rotateX(.62);g.translate(0,.44,.10);return{g,k:.32}})()]),
  sus=meshOf([loft([[0,.12,0,.10,.14],[0,0,0,.105,.15],[0,-.18,.01,.075,.10],[0,-.36,.01,.052,.064],[0,-.44,.01,.058,.066]],9,()=>.95)]),jos=meshOf([loft([[0,.03,0,.050,.056],[0,-.14,0,.036,.042],[0,-.34,0,.034,.040],[0,-.41,.01,.046,.052],[0,-.47,.05,.060,.072],[0,-.50,.06,.064,.080]],9,(s,u)=>u>.8?.35:.8)]),
  coada=meshOf([loft([[0,-.62,-.10,.02,.02],[0,-.45,-.11,.065,.06],[0,-.20,-.09,.055,.05],[0,0,0,.035,.035]],8,()=>.42)]);return calG={body,cap,sus,jos,coada}};
const CAI=['#7a4a2c','#5b3a26','#9a6a3e','#3a2c24','#b9ab98'];
function carutaG(kd,cl){const B=(x,y,z,a,b,c,rx,rz)=>{const g=new THREE.BoxGeometry(a,b,c);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);g.translate(x,y,z);return g},Y=(x,y,z,r,l,ax,n)=>{const g=new THREE.CylinderGeometry(r,r,l,n||18);if(ax==='x')g.rotateZ(Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);g.translate(x,y,z);return g},g=new THREE.Group(),vm=vmt('v',()=>atm(new THREE.MeshLambertMaterial({vertexColors:true}),'veh')),M=(L)=>{const m=new THREE.Mesh(mergeGeo(L),vm);m.castShadow=true;m.frustumCulled=false;return m},roata=(r,w,c)=>[[Y(0,0,0,r,w,'x',20),'#17181a'],[Y(0,0,0,r*.55,w+.02,'x',14),c],[B(0,0,0,w+.03,r*1.0,.05),'#55585c'],[B(0,0,0,w+.03,.05,r*1.0),'#55585c']],lemn='#8a6238',ln2='#74502c';g.w=[];
 const fan=(z,w,h,y)=>{const L=[];for(let i=0;i<46;i++){const a=rnd(i,3)*w-w/2,b=rnd(3,i)*2.1-1.05,q=new THREE.SphereGeometry(1,6,4);q.scale(.22+rnd(i,5)*.16,.13+rnd(i,6)*.1,.26+rnd(i,7)*.16);q.translate(a*.66,y+rnd(i,8)*h*(1-Math.abs(a)/w),z+b);L.push([q,['#b99a4a','#a88a3f','#c7aa5c'][i%3]])}return L};
 if(kd==='car'){const z=-1.35,L=[[B(0,.74,z,1.12,.06,2.7),lemn],[B(0,.60,z+.85,1.0,.10,.10),'#3a3d40'],[B(0,.60,z-.85,1.0,.10,.10),'#3a3d40']];for(const s of[1,-1]){for(const y of[.92,1.10,1.28])L.push([B(s*(.60+(y-.9)*.22),y,z,.035,.09,2.7,0,-s*.22),y>1?ln2:lemn]);for(const q of[-1.2,-.4,.4,1.2])L.push([B(s*.66,1.06,z+q,.05,.62,.06,0,-s*.22),ln2]);L.push([B(s*.36,.86,1.15,.05,.06,2.9,.05),ln2])}
  L.push([B(0,1.10,z+.95,1.05,.05,.34),lemn],[B(0,1.02,z-1.38,1.24,.18,.03),'#e9e6dd'],[B(-.42,1.02,z-1.40,.2,.18,.02),'#c4161c'],[B(0,1.02,z-1.40,.2,.18,.02),'#c4161c'],[B(.42,1.02,z-1.40,.2,.18,.02),'#c4161c']);if(rnd(cl,2)>.4)L.push(...fan(z-.45,1.1,.75,.86));g.add(M(L));
  for(const s of[1,-1])for(const q of[.85,-.85]){const w=M(roata(.34,.15,'#b9402f'));w.position.set(s*.62,.34,z+q);g.add(w);g.w.push([w,.34])}
  const S=calSh(),cc=CAI[Math.floor(rnd(cl,7)*CAI.length)],hm=vmt(cc,()=>atm(new THREE.MeshLambertMaterial({color:C(cc),vertexColors:true,map:furT||null}),'dog')),mk=q=>{const m=new THREE.Mesh(q,hm);m.castShadow=true;m.frustumCulled=false;return m},H=g.cal=new THREE.Group();H.position.z=1.75;H.add(mk(S.body));g.cap=mk(S.cap);g.cap.position.set(0,1.32,.50);H.add(g.cap);g.coada=mk(S.coada);g.coada.position.set(0,1.30,-.78);H.add(g.coada);g.pic=[];for(let i=0;i<4;i++){const f=i<2,a=new THREE.Group(),s=mk(S.sus),j=new THREE.Group();a.position.set((i%2?1:-1)*.15,.98,f?.42:-.60);a.add(s);j.position.set(0,-.44,.01);j.add(mk(S.jos));a.add(j);H.add(a);g.pic.push([a,j,f?1:-1,i%2?1:-1])}
  {const h=new THREE.TorusGeometry(.30,.045,8,18);h.scale(.86,1.05,1);h.rotateX(-.25);h.translate(0,1.24,.56);H.add(M([[h,'#2a201a'],[B(0,1.50,-.05,.42,.03,.30),'#a3352c']]))}g.add(H);
  if(pm){const d=seated(0,.52,z+.92,{skin:C('#cf9a74'),top:C(['#3a4a3c','#4a3a2e','#2f3a4a'][Math.floor(rnd(cl,9)*3)]),leg:C('#2a2c30'),hair:C('#8a8580'),k:'mb',iS:[1,1.93,.3,0]});g.add(d);g.add(M([[Y(0,2.27,z+.86,.105,.12),'#2b2622']]))}}
 else{const c=['#2f6a3a','#2a5a9a','#a8302a'][Math.floor(rnd(cl,4)*3)],L=[[B(0,1.02,1.95,.62,.50,1.55),c],[B(0,.98,2.75,.56,.42,.08),'#1b1d1f'],[B(0,.66,1.6,.42,.30,2.6),'#33363a'],[B(0,1.02,.62,1.12,.12,1.2),c],[B(0,2.34,.62,1.22,.07,1.3),'#e6e3da'],[Y(.18,1.62,2.2,.035,.75),'#222427'],[B(0,.62,-.6,.12,.10,1.6),'#33363a']];for(const s of[1,-1]){L.push([B(s*.56,1.70,1.14,.05,1.24,.05),'#1f2225'],[B(s*.56,1.70,.10,.05,1.24,.05),'#1f2225'],[B(s*.74,1.36,.45,.34,.06,1.1),c],[B(s*.22,1.1,2.80,.13,.13,.04),'#f4efd8'])}
  const z=-2.35;L.push([B(0,.86,z,1.75,.08,2.7),'#6a4a2c'],[B(0,1.16,z+1.33,1.75,.55,.05),'#7a5632'],[B(0,1.16,z-1.33,1.75,.55,.05),'#7a5632'],[B(.86,1.16,z,.05,.55,2.7),'#7a5632'],[B(-.86,1.16,z,.05,.55,2.7),'#7a5632'],...fan(z,1.6,1.0,1.25));g.add(M(L));for(const[x,r,q,w]of[[.74,.72,.42,.34],[-.74,.72,.42,.34],[.56,.40,2.3,.2],[-.56,.40,2.3,.2],[.8,.38,z-.4,.2],[-.8,.38,z-.4,.2]]){const m=M(roata(r,w,'#d9b21e'));m.position.set(x,r,q);g.add(m);g.w.push([m,r])}
  if(pm)g.add(seated(0,.62,.60,{skin:C('#cf9a74'),top:C('#3b4a5c'),leg:C('#2a2c30'),hair:C('#3a2a1e'),k:'m',iS:[1,1.93,.5,0]}))}
 g.visible=false;scene.add(g);return g}
const TCAR={n:'caruta',hw:.72,hl:2.9,wr:.34,wx:.6,wz:[1,-1],z:2.9,u:[2,2,-2,-2],sd:[0,0],ly:[.5,.6],m:750,top:()=>1.6,hwf:()=>.7,belt:()=>1,flo:()=>.4},TTR={...TCAR,n:'tractor',hw:.95,hl:3.6,m:4200};
/* căruțele: deloc prin centru. Rar, între Lidl și ieșirea de peste pod sau între Kaufland și aceeași ieșire; luni dimineața ceva mai des, spre Obor */
const CRT=[[{x:-75,z:62},{x:-339,z:575}],[{x:-75,z:62},{x:-900,z:275}],[{x:205,z:168},{x:-339,z:575}],[{x:205,z:168},{x:-532,z:485}]];
function carutaStep(dt){for(let i=VN.car.length-1;i>=0;i--){const q=VN.car[i],o=q.o;if(npc.indexOf(o)<0||Math.hypot(o.x-car.x,o.z-car.z)>330){const j=npc.indexOf(o);if(j>=0)npc.splice(j,1);if(q.g){lasa(q.g);q.g=null}VN.car.splice(i,1)}}
 const tg=!!VN.trg;if(VN.car.length>=(tg?2:1)||(VN.ct=(VN.ct===undefined?20:VN.ct)-.8)>0||hourNow()==='noapte')return;VN.ct=6;
 for(let i=0;i<4;i++){let[A,B]=CRT[Math.random()*CRT.length|0];if(Math.random()<.5)[A,B]=[B,A];const l=laneNear(A,undefined,60);if(!l)continue;const q0=pos(l.l,l.s),r=findRoute(q0,Math.atan2(q0.dx,q0.dz),B);if(!r||r.P.len<200||r.P.len>1700||r.P.pts.some(p=>p.z<(A.x>200||B.x>200?95:-40)))continue;const P=r.P,L=[];for(let u=10;u<P.len-90;u+=15){const e=pos(P,u),d=Math.hypot(e.x-car.x,e.z-car.z);if(d>70&&d<280&&!(d<170&&sees(e,170))&&!npc.some(m=>Math.hypot(m.x-e.x,m.z-e.z)<14))L.push(u)}if(!L.length)continue;
  const s0=L[Math.random()*L.length|0],e=pos(P,s0),kd=Math.random()<.75?'car':'tr',o=Object.assign(newVeh(e.x,e.z,Math.atan2(e.dx,e.dz),REAL.logan),{t:kd==='car'?TCAR:TTR,own:1,anm:kd,taxi:0,drv:carutaDrive,path:PD,P,ps:s0,s:0,v:1.5,id:Math.random(),on:0,vm:kd==='car'?2.6+Math.random()*.8:5+Math.random()*2});npc.push(o);VN.car.push({o,g:null,kd,cl:Math.random()*99,t:0});VN.ct=tg?35:110+Math.random()*120;return}}
function carutaDrive(o,dt){if(o.ps>o.P.len-7){o.v=Math.max(0,o.v-1.5*dt);o.gata=(o.gata||0)+dt;if(o.gata>4&&Math.hypot(o.x-car.x,o.z-car.z)>60){const i=npc.indexOf(o);if(i>=0)npc.splice(i,1)}return}drive(o,dt,o.vm,.8,.9)}
function cartDraw(q,o,dt){if(!q.g)q.g=carutaG(q.kd,q.cl);const g=q.g,d=Math.hypot(o.x-car.x,o.z-car.z);g.visible=d<260;if(!g.visible)return;const v=o.v||0;q.t+=v*dt*(q.kd==='car'?2.3:0);const y=G(o.x,o.z);let tp=0;if(y>.03){const s=Math.sin(o.a),k=Math.cos(o.a);tp=Math.atan2(G(o.x-s*1.5,o.z-k*1.5)-G(o.x+s*1.5,o.z+k*1.5),3)}g.position.set(o.x,y,o.z);g.rotation.set(tp,o.a,0,'YXZ');for(const[w,r]of g.w)w.rotation.x+=v*dt/r;if(!g.cal)return;const mv=Math.min(1,v/1);g.cal.position.y=Math.abs(Math.sin(q.t))*.03*mv;g.cap.rotation.set(.10+Math.sin(q.t*2)*.06*mv+Math.sin(clock*.6+q.cl)*.05,Math.sin(clock*.4+q.cl)*.12,0);g.coada.rotation.z=Math.sin(clock*2.1+q.cl)*.16;for(const[a,j,f,s]of g.pic){const ph=q.t+(f*s>0?0:Math.PI)+(f<0?.5:0),w=Math.sin(ph)*.42*mv,l=Math.max(0,Math.cos(ph))*.95*mv;a.rotation.x=-w;j.rotation.x=f>0?l:l*.8+.04}const c=Math.floor(q.t/1.57);if(c!==q.c){q.c=c;if(d<34&&mv>.4&&running)burst(1100,.09/(1+d/9),.035,'bandpass')}}
/* ================= RADAR ASCUNS, la ieșirile din oraș ================= */
const RADD=[[-2674,-857,-1363,50],[-1392,1594,-2146,2425],[218,1109,1008,2295],[3599,-677,2986,-648]];
function radSpot(R){const[ax,az,bx,bz]=R,L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L;for(const u of[.52,.6,.45,.68,.38,.75])for(const sd of[1,-1]){const c={x:ax+dx*L*u,z:az+dz*L*u},r=nearestRoad(c);if(!r||r.d>25)continue;const s=r.s,l=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)||1,ex=(s.b.x-s.a.x)/l,ez=(s.b.z-s.a.z)/l,o=s.w/2+(s.ww||0)+4.6,q={x:r.q.x-ez*sd*o,z:r.q.z+ex*sd*o};if([0,3,-3].every(k=>{const w={x:q.x+ex*k,z:q.z+ez*k};return!inBuilding(w)&&!inWater(w)&&!onRoad(w,1)}))return{x:q.x,z:q.z,a:Math.atan2(ez*sd,-ex*sd)+.35,rx:r.q.x,rz:r.q.z,ex,ez,sd,lim:s.limit||50}}return null}
/* tufele care îl acoperă stau acolo mereu, ca să nu-l dea de gol */
function radTufe(L){for(const R of RADD){const p=radSpot(R);if(!p)continue;for(const k of[-6.2,-5,-3.9,4,5.1,6.3]){const o=1.9+Math.abs(k)*.06;L.push({x:p.x+p.ex*k+p.ez*p.sd*o,z:p.z+p.ez*k-p.ex*p.sd*o})}}}
function radPune(){for(const r of VN.rad){if(r.on&&!r.o){const o=r.o=Object.assign(newVeh(r.x,r.z,r.a,REAL.logan),{on:0,taxi:0,col:C('#eceeef'),cp:1,loc:0,radar:1});parked.push(o);POLP.push(o)}else if(!r.on&&r.o){const i=parked.indexOf(r.o);if(i>=0)parked.splice(i,1);POLP=POLP.filter(q=>q!==r.o);r.o=null}}}
function radStep(dt){const v=Math.hypot(car.vx,car.vz);for(const r of VN.rad){const D=Math.hypot(r.rx-car.x,r.rz-car.z);r.cd-=dt;if(D>900&&(r.t=(r.t||120)-dt)<0){r.t=150+Math.random()*120;r.on=Math.random()<.65;r.av=0;radPune()}if(!r.on||!r.o||opts.rules||parked.indexOf(r.o)<0)continue;if(D>800)continue;
  const al=(r.rx-car.x)*Math.sin(car.a)+(r.rz-car.z)*Math.cos(car.a);
  // șoferii care vin din sens opus au trecut deja pe lângă radar și dau flashuri
  if(al>110&&D<620&&v>5){let n=0;for(const o of npc)if(!o.fl0&&!o.drv&&Math.cos(o.a-car.a)<-.7){const l=toLocal(car,o);if(l.z>18&&l.z<120&&Math.abs(l.x)<9){o.fl=1.5;o.fl0=1;n++}}if(n&&!r.av){r.av=1;note('Un șofer dă flashuri din faruri')}
   if(!r.av&&!r.sp&&D<560){r.sp=1;const c={x:car.x+Math.sin(car.a)*170,z:car.z+Math.cos(car.a)*170},l=laneNear(c,car.a+Math.PI,14);if(l&&l.d<14){const q=pos(l.l,l.s);if(!npc.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<14)){const o=Object.assign(newVeh(q.x,q.z,Math.atan2(q.dx,q.dz)),{path:l.l,s:l.s,v:13,f:.95,id:Math.random()});pickNext(o);npc.push(o)}}}}
  if(D>800-1)r.sp=0;const over=v*3.6-r.lim;if(D<70&&al>-12&&over>10&&r.cd<0&&COP.st==='calm'&&!car.sink){r.cd=40;r.av=0;r.sp=0;const c=over>50?9:over>40?9:over>30?6:over>20?4:2,t='Radar: '+Math.round(v*3.6)+' km/h, la limita de '+r.lim;note(t);if(opts.pol){const o=r.o;parked.splice(parked.indexOf(o),1);POLP=POLP.filter(q=>q!==o);r.o=null;r.on=false;o.cp=0;o.cop=1;o.radar=0;o.id=Math.random();o.path=PD;o.on=1;npc.push(o);COP.list=[{t:'Depășirea vitezei legale cu '+Math.round(over)+' km/h, măsurată cu radarul',p:c}];COP.st='stop';COP.t=0;COP.near=0;COP.hid=-8;COP.vis=true;chase(o);siren(true)}}}
 for(const o of npc)if(o.fl>0){o.fl-=dt;if(Math.sin(o.fl*21)>.1)for(const s of[1,-1]){const q=toWorld(o,{x:s*o.t.hw*.72,z:o.t.hl+.05});emit({x:q.x,y:.68,z:q.z,vx:0,vy:0,vz:0,s:.42,c:[3.2,3.1,2.7],t:.07,l:.07,grow:0,a:.95})}}}
/* ================= COMBUSTIBIL ȘI PANĂ ================= */
const FUEL=()=>opts.comb===undefined?(opts.comb=.62):opts.comb,EVC=()=>!!(CARS[carKey()]||{}).ev;
function spreLoc(p,n){const r=findRoute(car,car.a,p);if(!r)return note('Nu este drum până acolo');if(MOD.k==='taxi')return note('Mai întâi se termină tura de taxi');modClear();NAV=Object.assign(r,{s:0,off:0,t:0,name:n});ringMark(r.end.x,r.end.z,'#1f86ff',4.5);navDraw()}
function panaNoua(w){if(!viu()||car.pana||car.dead||car.lost)return;car.pana=w.x>0?1:-1;car.panW=w;burst(700,.5,.25);burst(180,.7,.4);note('Pană de cauciuc')}
/* cât de tare cere drumul din rezervor: un plin ține între 100 și 150 km */
function combStep(dt){const v=Math.hypot(car.vx,car.vz);if(!viu()||car.sink)return;const f=FUEL();if(!car.dead&&f>0){opts.comb=Math.max(0,f-(v/125000*(.75+car.gas*.7)+(EVC()?0:.000002))*dt);if(f>.12&&opts.comb<=.12)note(EVC()?'Baterie puțină. Se încarcă la stațiile din parcări':'S-a aprins becul de rezervă. Se alimentează la MOL, lângă ceas');if(opts.comb<=0)note(EVC()?'Bateria s-a golit':'S-a terminat combustibilul')}
 VN.sv=(VN.sv||0)+dt;if(VN.sv>12){VN.sv=0;try{localStorage.setItem('tgneamt',JSON.stringify(opts))}catch(_){}}
 if(car.pana){if(v>3&&Math.random()<dt*7)thump(Math.min(5,1.5+v*.15));car.shake=Math.max(car.shake,Math.min(.35,v*.02))}else if(v>6&&!car.rez&&Math.random()<dt*v/90000)panaNoua(wheels[Math.random()*4|0]);
 // frâna motorului cu roata de rezervă: cel mult 80
 car.lim80=car.rez&&v>22.5}
/* ================= BANII =================
   Un buget de joc: din el ies amenzile, parcarea, deblocarea, plinul și reparațiile; intră din taxi, din cursă și din condus fără abateri. Poate trece și pe minus. */
const BANI0=1500,BN={L:[],km:0};
const bani=()=>{if(opts.baniV!==2){opts.baniV=2;opts.bani=BANI0;opts.baniL=[]}return opts.bani===undefined?(opts.bani=BANI0):opts.bani};
/* ================= RAPORTUL DE DRUM ================= */
const rap0=()=>({km:0,t:0,vm:0,am:0,na:0,rep:0,cs:0,al:0,cz:0}),RAP={z:rap0(),s:0};
const rapT=()=>opts.rapT||(opts.rapT=rap0());
function rapStep(dt){if(!car||GAR.on)return;const v=Math.hypot(car.vx,car.vz);if(v<.3)return;for(const R of[RAP.z,rapT()]){R.km+=v*dt/1000;R.t+=dt;if(v*3.6>R.vm&&!car.air)R.vm=v*3.6}if((RAP.s+=dt)>20){RAP.s=0;try{localStorage.setItem('tgneamt',JSON.stringify(opts))}catch(_){}}}
function rapBani(v,ce){for(const R of[RAP.z,rapT()]){if(v<0)R.cs-=v;else if(/amend|accident|radar|deblocarea/i.test(ce)){R.am+=v;R.na++}else if(/repara|platform|vulcaniz/i.test(ce))R.rep+=v;else R.al+=v}}
const rapAcc=()=>{for(const R of[RAP.z,rapT()])R.cz++};
function rapArata(){const e=$('rapT');if(!e)return;const T=rapT(),Z=RAP.z,km=v=>v.toFixed(1).replace('.',',')+' km',ore=s=>s<3600?secT(s)+' min':Math.floor(s/3600)+' h '+Math.floor(s%3600/60)+' min',L=[['Drum parcurs',r=>km(r.km)],['Timp la volan',r=>ore(r.t)],['Viteza cea mai mare',r=>Math.round(r.vm)+' km/h'],['Viteza medie',r=>r.t>5?Math.round(r.km/r.t*3600)+' km/h':'–'],['Amenzi',r=>r.na?r.na+' · '+lei(r.am):'niciuna'],['Accidente',r=>r.cz||'niciunul'],['Reparații și platformă',r=>r.rep?lei(r.rep):'–'],['Bani câștigați',r=>r.cs?lei(r.cs):'–'],['Combustibil, parcare, altele',r=>r.al?lei(r.al):'–']];e.textContent='';const tr=(a,h)=>{const r=document.createElement('tr');for(const t of a){const c=document.createElement(h||'td');c.textContent=t;r.append(c)}e.append(r)};tr(['','Acum','De la început'],'th');for(const[n,f]of L)tr([n,f(Z),f(T)]);
 const R=NOI.R,u=$('rapL');u.textContent='';const a=(n,s,m)=>{if(n){const l=document.createElement('li');l.textContent=n===1?s:n+(n%100>=20||n%100===0?' de ':' ')+m;u.append(l)}};a(R.trec,'o mașină parcată pe trecere','mașini parcate pe trecere');a(R.trot,'o mașină pe trotuar','mașini pe trotuar');a(R.gropi,'o groapă luată în plin','gropi luate în plin');a(R.lucr,'un loc cu lucrări','locuri cu lucrări');a(R.dep,'o depășire riscată','depășiri riscate');a(R.caini,'un câine alergat după mașină','câini alergați după mașină');a(R.loc,'loc făcut unei sirene','sirene cărora li s-a făcut loc');a(R.sal,'o sirenă ținută în loc','sirene ținute în loc');$('rapH').hidden=!u.children.length}
function plata(v,ce,ori){if(!v||!viu()&&!(ori&&opts.viu!==false))return;rapBani(v,ce);opts.bani=Math.round((bani()-v)*100)/100;BN.L.unshift((v>0?'−':'+')+lei(Math.abs(v))+' · '+ce);BN.L.length=Math.min(BN.L.length,12);opts.baniL=BN.L;baniArata();const e=$('bani');e.classList.remove('sus','jos');void e.offsetWidth;e.classList.add(v>0?'jos':'sus');note((v>0?'−':'+')+lei(Math.abs(v))+' · '+ce);try{localStorage.setItem('tgneamt',JSON.stringify(opts))}catch(_){}}
function baniArata(){const e=$('bani'),b=bani();e.hidden=opts.viu===false||!!opts.rules;e.textContent=(b<0?'−':'')+lei(Math.abs(b));e.classList.toggle('minus',b<0);const u=$('baniL');if(u&&!$('menuP').hidden){$('baniT').textContent=(b<0?'Datorie: ':'În buzunar: ')+lei(Math.abs(b));u.textContent='';for(const t of BN.L){const l=document.createElement('li');l.textContent=t;u.append(l)}if(!BN.L.length){const l=document.createElement('li');l.textContent='Nicio plată încă';u.append(l)}}}
if(Array.isArray(opts.baniL))BN.L=opts.baniL;
$('bani').onclick=()=>{showMenu(true);document.querySelector('#menuP [data-tab=raport]').click();baniArata()};$('rapZ').onclick=()=>{RAP.z=rap0();opts.rapT=rap0();applyOpts();rapArata()};
{const f=()=>{$('exvB').hidden=!opts.rules;document.querySelectorAll('#exvS button').forEach(b=>b.className=b.dataset.v===(opts.exv||'liber')?'on':'')};document.querySelectorAll('#exvS button').forEach(b=>b.onclick=()=>{opts.exv=b.dataset.v;applyOpts();f();if(car&&opts.rules){showMenu(false);startExam()}});f();window.exvF=f}
$('baniR').onclick=()=>{opts.bani=BANI0;BN.L=opts.baniL=[];applyOpts();baniArata()};
/* 3 km fără abateri și fără lovituri aduc un mic bonus */
function baniStep(dt){if(!viu())return;const v=Math.hypot(car.vx,car.vz);datStep(v);if(COP.st!=='calm'||ACC.a&&ACC.a.t<2||v*3.6>(car.limit||50)+12||car.health<(BN.h||0)-.02)BN.km=0;else BN.km+=v*dt/1000;BN.h=car.health;if(BN.km>=3){BN.km=0;plata(-100,'3 km fără abateri')}}
/* ================= PARCARE CU PLATĂ ȘI LOCURILE LOCATARILOR ================= */
function inPlata(c){const r=roadAt(c);if(!r||r.d>0||!r.s.park)return false;const pl=(HM.st[r.s.wy]||{}).pl;if(pl==='nu'||pl!=='da'&&!CUPL.test(r.s.name))return false;const s=r.s,l=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)||1,lat=Math.abs((c.x-r.q.x)*-(s.b.z-s.a.z)/l+(c.z-r.q.z)*(s.b.x-s.a.x)/l);return lat>s.w/2-s.park+.2}
/* parcările din spatele blocurilor; cele ale magazinelor rămân libere */
const inLocatar=c=>hard.some(h=>h.rez&&c.x>h.x0&&c.x<h.x1&&c.z>h.z0&&c.z<h.z1&&inside(c,h));
function rezMarc(){for(const h of hard){h.pay=0;if(h.lung){h.pay=(HM.st[h.wy]||{}).pl==='nu'||h.wy!=='362191740'?0:1;continue}const fz=h.wid&&HM.pr[h.wid];if(fz){h.rez=fz==='rez'?1:0;h.pay=fz==='str'?1:0;continue}if(h.keep)continue;if(h.back){h.rez=1;continue}if(!h.tg||/customers|private/.test(h.tg.access||'')||h.tg.name||h.x1-h.x0>75||h.z1-h.z0>75)continue;const c={x:(h.x0+h.x1)/2,z:(h.z0+h.z1)/2};h.rez=at(ngridB,c).some(b=>b.blk&&edgeNear(c,b.r).d<28)?1:0}}
/* felul locului sub mașină: întâi locurile puse în editor, apoi parcările, apoi strada */
const ZNT={str:'parcare neplătită',rez:'loc de locatar',hand:'loc pentru persoane cu dizabilități'};
function locPus(c){for(const b of HM.bay){if(Math.abs(b.x-c.x)>4||Math.abs(b.z-c.z)>4)continue;const l=toLocal(b,c);if(Math.abs(l.x)<b.hw&&Math.abs(l.z)<b.hl)return b.zn}return''}
function zonaP(c){const z=locPus(c),zi=hourNow()!=='noapte';if(z==='hand'||z==='rez')return z;if(z==='str')return zi?z:'';if(z){if(z==='mama'&&(VN.zm||0)<clock){VN.zm=clock+40;note('Loc pentru mama și copilul')}if(z==='taxi'&&MOD.k!=='taxi'&&(VN.zm||0)<clock){VN.zm=clock+40;note('Loc rezervat pentru taxi')}return''}
 if(hard.some(h=>h.pay&&c.x>h.x0&&c.x<h.x1&&c.z>h.z0&&c.z<h.z1&&inside(c,h)))return zi?'str':'';return zi&&inPlata(c)?'str':inLocatar(c)?'rez':''}
/* cât durează până vine echipajul: între 40 de secunde și 2 minute, după cât de departe este */
const sosire=()=>{const l=net.lanes[Math.random()*net.lanes.length|0],q=pos(l,l.len/2);return clamp(40+Math.hypot(q.x-car.x,q.z-car.z)*.08,40,120)};
/* unde oprește: tras pe dreapta, în spatele mașinii parcate; dacă mașina stă în lungul drumului, cu o lungime mai în urmă */
function crewLoc(o){const p=pos(o.P,o.P.len),hl=CAR.t?CAR.t.hl:2.2,al=Math.abs(Math.sin(car.a)*p.dx+Math.cos(car.a)*p.dz);let rr=-1e9,rn=1e9;for(const s of[1,-1]){const e=toWorld(car,{x:0,z:s*hl}),d=-((e.x-p.x)*p.dz-(e.z-p.z)*p.dx);rn=Math.min(rn,d);rr=Math.max(rr,d)}
 const l=laneNear(p,Math.atan2(p.dx,p.dz),6),D=l?dreapta(l.l):.8;o.lt=-(rn>0?clamp(rn-o.t.hw-.75,0,Math.max(D,Math.min(2.6,D+.9))):D);o.inapoi=rn>9?0:al>.8&&rn<2.6?hl+o.t.hl+1.6:al>.8?hl*.4+o.t.hl+1:0}
/* restul traficului ocolește mașina oprită */
function crewOb(o,on){if(!o)return;if(o.obL){o.obL.ob=(o.obL.ob||[]).filter(b=>b!==o.obB);if(!o.obL.ob.length)o.obL.ob=null;o.obL=null}if(!on)return;const l=laneNear(o,o.a,7);if(!l)return;const p=pos(l.l,l.s),la=(o.x-p.x)*p.dz-(o.z-p.z)*p.dx;o.obB={s:l.s,hl:o.t.hl,off:la+o.t.hw+1.1,o};l.l.ob=(l.l.ob||[]).concat(o.obB);o.obL=l.l}
function plataStep(dt){const K=VN.pk,v=Math.hypot(car.vx,car.vz),dK=K?Math.hypot(car.x-K.x,car.z-K.z):0;baniStep(dt);
 if(VN.crew&&!VN.crew.pleaca&&!VN.crew.sosit&&(VN.crew.tt=(VN.crew.tt||0)+dt)>55){const i=npc.indexOf(VN.crew);if(i>=0)npc.splice(i,1);{crewOb(VN.crew,0);VN.crew=null}VN.inc=(VN.inc||0)+1}
 if(VN.crew&&npc.indexOf(VN.crew)<0){crewOb(VN.crew,0);VN.crew=null}
 if(K){if(dK>5&&!K.bl||dK>9){VN.pk=null;clemaPune(false);return}
  if(K.cer&&K.bl){if(!VN.crew||VN.crew.pleaca){{crewOb(VN.crew,0);VN.crew=null}K.cer+=dt;if(K.cer>2)echipaj(1)}return}
  if(!K.pl&&!K.bl&&!VN.crew){K.t+=dt*(K.rep||1);if(K.t>=K.wt-30)echipaj()}else if(K.pl)K.pl=Math.max(0,K.pl-dt);return}
 const z=viu()&&v<.25&&!car.dead&&!car.sink&&COP.st==='calm'&&!(ACC.a&&ACC.a.t<60)?zonaP(car):'';
 if(z){VN.st0=(VN.st0||0)+dt;if(VN.st0>1.6){VN.st0=0;VN.inc=0;VN.pk={x:car.x,z:car.z,t:0,pl:0,bl:0,rep:1,zn:z,wt:sosire()}}}else VN.st0=0}
/* echipajul vine într-un Sandero alb: întâi ca să pună clema, apoi, după plată, ca s-o scoată */
function echipaj(deb){const K=VN.pk;K.rep=1;let P=null,B=null;const N=net.lanes.filter(l=>l.c>=1&&nearBox(l,car,320)),T=VN.inc>0||deb;for(let i=0,f=0;i<500&&!P&&f<26&&N.length;i++){const l=N[Math.random()*N.length|0],q=pos(l,l.len/2),d=Math.hypot(q.x-car.x,q.z-car.z);if(d<(T?45:80)||d>(T?170:300)||i<360&&sees(q,220))continue;f++;const r=findRoute(q,Math.atan2(q.dx,q.dz),car);if(!r)continue;if(r.P.len<(T?260:480))P=r.P;else if(!B||r.P.len<B.len)B=r.P}P=P||B;
 // nu se găsește drum: lucrarea se face oricum, ca jocul să nu rămână blocat
 if(!P||VN.inc>2){VN.inc=0;if(deb)deblocat();else blocat();return}
 const q=pos(P,0),o=Object.assign(newVeh(q.x,q.z,Math.atan2(q.dx,q.dz),REAL.sandero),{taxi:0,col:C('#eef0f0'),drv:crewDrive,path:PD,P,ps:0,s:0,v:9,id:Math.random(),on:1,om:[],deb,elv:1});npc.push(o);VN.crew=o;crewLoc(o);0}
function blocat(){const K=VN.pk;if(!K)return;K.bl=1;K.cer=0;clemaPune(true);burst(2200,.4,.12);note('Roata a fost blocată: '+ZNT[K.zn])}
function deblocat(){const K=VN.pk;if(!K)return;K.bl=0;K.cer=0;K.pl=K.zn!=='str'?90:3600;K.t=0;clemaPune(false);burst(1800,.4,.12);note(K.zn!=='str'?'Roata e liberă. '+(K.zn==='hand'?'Locul e pentru persoane cu dizabilități':'Locul e al unui locatar')+', deci mașina trebuie mutată':'Roata e liberă')}
const laRoata=o=>{const w=toWorld(car,{x:(CAR.t?CAR.t.hw:.95)+.55,z:WZ[0]});o.om.forEach((p,i)=>{const x=i?-1:1;p.look=null;p.do=null;p.path=[{x:w.x+x*.35*Math.sin(car.a),z:w.z+x*.35*Math.cos(car.a)}];p.cb=()=>{p.look=toWorld(car,{x:.8,z:WZ[0]});p.do=x>0?'apleaca':'mesaj'}})};
function crewDrive(o,dt){const K=VN.pk;if(o.pleaca){if(o.ps>o.P.len-6||Math.hypot(o.x-car.x,o.z-car.z)>170){const i=npc.indexOf(o);if(i>=0)npc.splice(i,1);if(VN.crew===o){crewOb(VN.crew,0);VN.crew=null}return}drive(o,dt,11,.9,2.2);return}
 if(o.sosit){o.v=Math.max(0,o.v-8*dt);o.bl=o.br=1;o.ts+=dt;if(!o.jos&&o.ts>.8){o.jos=1;for(const x of[1,-1]){const q=toWorld(o,{x:x*(o.t.hw+.5),z:.2});o.om.push(actor(q.x,q.z,o.a,{skin:C('#d9a37c'),top:C('#2b4a7a'),leg:C('#22304a'),hair:C('#2a1c12'),iS:[4,1.93,.9,0],k:'m'},{v:1.9,mod:0}))}if(o.deb)laRoata(o);else echipajLucru(o)}
  // plata făcută cât echipajul e încă lângă mașină
  if(!o.deb&&K&&K.bl&&K.cer&&o.ts<21&&!o.inap){o.deb=1;o.ts=2;for(const p of o.om)p.after=null;laRoata(o)}
  if(o.bil&&K&&K.bl&&!o.deb){o.bil=0;biletPune(true)}
  if(o.ts>9&&!o.gata&&K&&Math.hypot(car.x-K.x,car.z-K.z)<9){if(o.deb){if(K.bl){o.gata=1;deblocat()}}else if(!K.bl&&!K.pl)blocat()}
  if(o.ts>(o.deb?14:19)&&!o.inap){o.inap=1;for(const p of o.om){p.do=null;p.look=null;p.path=[toWorld(o,{x:o.t.hw+.5,z:.2})];p.cb=()=>actGone(p)}}
  if(o.ts>(o.deb?19:25)){for(const p of o.om)actGone(p);const l=net.lanes[Math.random()*net.lanes.length|0],r=findRoute(o,o.a,pos(l,l.len/2));o.bl=o.br=0;if(r){o.P=r.P;o.ps=0;o.pleaca=1;crewOb(o,0)}else o.ts=18}return}
 const d=Math.hypot(o.x-car.x,o.z-car.z),rem=o.P.len-o.ps-(o.inapoi||0);o.st0=o.v<.4?(o.st0||0)+dt:0;if(rem<.8||o.st0>6&&d<32){o.sosit=1;o.ts=0;crewOb(o,1);return}drive(o,dt,Math.min(12,Math.sqrt(5*Math.max(.4,rem))),.9,2.6)}
/* ================= UN LOC LIBER =================
   După reparare sau mutare, mașina apare pe primul loc gol de pe bandă, nu peste altă mașină. */
function locOk(x,z,a){const t=CAR&&CAR.t||{hl:2.2,hw:.92},q={x,z,a,hl:t.hl+.7,hw:t.hw+.35};for(const L of[npc,parked])for(const o of L)if(Math.abs(o.x-x)<9&&Math.abs(o.z-z)<9&&obbHit({x:o.x,z:o.z,a:o.a,hl:o.t.hl,hw:o.t.hw},q,.02))return false;if(inBuilding({x,z}))return false;return!at(pgrid,{x,z}).some(p=>{const l=toLocal(q,p);return Math.abs(l.x)<q.hw+(p.r||.2)&&Math.abs(l.z)<q.hl+(p.r||.2)})}
function locLiber(x,z,a){if(!net||!scene||locOk(x,z,a))return{x,z,a};const l=laneNear({x,z},a,12);if(l){for(let k=1;k<26;k++)for(const s of[1,-1]){const u=l.s+s*k*2;if(u<1||u>l.l.len-1)continue;const p=pos(l.l,u),b=Math.atan2(p.dx,p.dz);if(locOk(p.x,p.z,b))return{x:p.x,z:p.z,a:b}}}
 for(let r=3;r<40;r+=3)for(let i=0;i<12;i++){const t=i/12*6.2832,n=laneNear({x:x+Math.sin(t)*r,z:z+Math.cos(t)*r},undefined,9);if(!n)continue;const p=pos(n.l,n.s),b=Math.atan2(p.dx,p.dz);if(locOk(p.x,p.z,b))return{x:p.x,z:p.z,a:b}}return{x,z,a}}
function clemaPune(on){biletPune(false);if(VN.cl){VN.cl.parent&&VN.cl.parent.remove(VN.cl);VN.cl=null}if(!on)return;const c=VN.cl=new THREE.Mesh(clemaG(),atm(new THREE.MeshLambertMaterial({vertexColors:true}),'veh'));c.position.set((CAR.t?CAR.t.hw:WX)+.03,CAR.t&&CAR.t.wr||WR,WZ[0]);c.castShadow=true;carMesh.add(c)}
/* ce oprește mașina: fără combustibil, roată blocată */
function vnTaie(inp){const K=VN.pk;if(FS.blk||REP.on||RST.on){inp.gas=inp.back=0;inp.hand=true}if(K&&K.bl){inp.gas=inp.back=0;inp.hand=true}else if(viu()&&FUEL()<=0){inp.gas=0;if(car.fwd<.8)inp.back=0}else if(car.lim80)inp.gas=0}
/* ================= ROATA DE REZERVĂ, PUSĂ DE ȘOFER =================
   Șoferul coboară, ia roata din portbagaj, ridică mașina pe cric, schimbă roata, o pune pe cea spartă la loc și urcă. */
const RST={on:0};
function usaFata(d){if(!DOOR.g||!CAR.t)return;if(d){const t=CAR.t,z=t.wz[0]-.44,x=t.hw-.03;DOOR.s=1;DOOR.g.position.set(x,0,z);DOOR.m.position.set(-x,0,-z);DOOR.g.visible=true;carU.doorU.value=0;carU.fdU.value=1;burst(900,.25,.07)}DOOR.want=d?1.1:0}
const euC=()=>({x:car.x,z:car.z,a:car.a,t:CAR.t||{hw:.95,hl:2.25}});
function roataStart(){const w=car.panW||wheels[0],T=CAR.t;if(!pm||!T||!carMesh.driver||!GEO){VN.lucru={n:'Se schimbă roata',t:8,f:()=>roataGata()};return}
 car.vx=car.vz=car.r=0;const R=Object.assign(RST,{on:1,w,x:car.x,z:car.z,t:0,h:0,hw:0,pas:'Șoferul coboară',ms:[],c:null}),s=w.x>0?1:-1,K=T.hw,L=T.hl,P=(x,z)=>toWorld(car,{x,z}),C0=euC();usaFata(true);
 carMesh.driver.visible=false;const q=P(.36,0),p=R.p=actor(q.x,q.z,car.a,{...DRIVER,k:'m',iS:[1,1.93,.62,3]},{low:1,mod:0,v:2.5,eu:1});p.t0=-.25;
 const sta=(t,d,look,cb)=>{p.look=look;p.do=d;p.wait=t;p.after=()=>{if(R.on)cb()}},mers=(L,cb)=>{p.look=null;p.path=L.map(q=>P(...q));p.cb=()=>{if(R.on)cb()}},ro=()=>{const m=w.w.clone();m.rotation.set(0,0,0);m.visible=true;const g=new THREE.Group();g.add(m);scene.add(g);R.ms.push(g);return g},jos=(g,x,z)=>{const q=P(x,z);g.rotation.set(0,car.a,Math.PI/2);g.position.set(q.x,groundY(q.x,q.z)+.11,q.z)},W=P(s*K,w.z),lat=s*(K+.62),spate=[[K+.65,-L-.35],[.1,-L-.62]],laR=[[s*(K+.7),-L-.45],[lat,w.z-.12]];
 p.sit={out:1,a:P(K+.62,-.05),b:q,dir:car.a+Math.PI/2,done:()=>{usaFata(false);mers([[K+.72,-.95],...spate],()=>{R.pas='Ia roata și cricul din portbagaj';burst(500,.4,.1);sta(.9,'apleaca',P(0,-L+.6),()=>{const n=R.c=ro();p.do='roata';p.v=2;mers(laR,()=>{R.c=null;jos(n,s*(K+.95),w.z-.85);R.pas='Ridică mașina pe cric';R.hw=1;sta(1.5,'apleaca',W,()=>{R.pas='Schimbă roata';w.pivot.visible=false;const v=ro();jos(v,s*(K+.95),w.z+.62);burst(300,.3,.08);sta(1.1,'apleaca',W,()=>{n.visible=false;w.pivot.visible=true;car.pana=0;car.panW=null;car.rez=1;burst(300,.3,.08);sta(1.4,'apleaca',W,()=>{R.hw=0;R.pas='Strânge sculele';sta(.7,'apleaca',W,()=>{R.c=v;p.do='roata';mers([[s*(K+.7),-L-.45],[.1,-L-.62]],()=>{sta(.7,'apleaca',P(0,-L+.6),()=>{R.c=null;v.visible=false;p.do=null;p.v=2.6;R.pas='Șoferul urcă';mers([[K+.65,-L-.35],[K+.72,-.95]],()=>{usaFata(true);sta(.25,null,null,()=>{mers([[K+.62,-.05]],()=>{p.t0=0;p.sit={a:{x:p.x,z:p.z},b:P(.36,0),dir:car.a,done:()=>{actGone(p);roataFin();note('Roată de rezervă: cel mult 80 km/h')}}})})})})})})})})})})})})}}}
function roataFin(){const R=RST;R.on=0;for(const g of R.ms||[])scene.remove(g);R.ms=[];if(R.w&&!R.w.off)R.w.pivot.visible=true;usaFata(false);if(carMesh.driver)carMesh.driver.visible=true;if(R.p&&peds.includes(R.p))actGone(R.p);R.p=null}
function roataGata(){car.pana=0;car.panW=null;car.rez=1;note('Roată de rezervă: cel mult 80 km/h')}
function roataStep(dt){for(const w of wheels){const f=car.pana&&car.panW===w&&!w.off;if(f!==!!w.jos){w.jos=f;w.pivot.scale.set(f?1.05:1,f?.86:1,f?1.03:1);w.w.position.y=f?-WR*.15:0}}
 const R=RST;if(!R.on)return;R.t+=dt;if(Math.hypot(car.x-R.x,car.z-R.z)>1.2||R.t>75||!peds.includes(R.p)||car.dead||car.sink){const f=R.t>75;roataFin();if(f)roataGata();return}
 car.vx=car.vz=car.r=0;R.h+=clamp(R.hw-R.h,-dt*1.5,dt*1.1);if(R.h>0){const s=R.w.x>0?1:-1;car.y=R.h*.055;car.vy=0;car.roll=-s*R.h*.05;car.vr=0;car.pitch=(R.w.front?-1:1)*R.h*.018;car.vp=0}
 if(R.c){const p=R.p,g=R.c;g.position.set(p.x+Math.sin(p.a)*.43,G(p.x,p.z)+(p.road?0:.1)+.96,p.z+Math.cos(p.a)*.43);g.rotation.set(0,p.a+Math.PI/2,0,'YXZ')}}
/* ================= ÎNȘTIINȚAREA GALBENĂ DE PE GEAM ================= */
function biletPune(on){if(VN.bil){VN.bil.parent&&VN.bil.parent.remove(VN.bil);VN.bil=null}if(!on||!CAR.t)return;const t=CAR.t,y=t.belt(0)+.17,z=.12,fx=t.real?fataX(CAR.vt):null,X=(y,z)=>{let x=0;if(fx)for(const e of[-.05,0,.05])for(const d of[-.05,0,.05]){const v=fx(y+e,z+d);if(v>x)x=v}return x||t.hw-.14},x0=X(y-.09,z),x1=X(y+.09,z),m=new THREE.Mesh(new THREE.PlaneGeometry(.17,.21),vmt('bilet',()=>atm(new THREE.MeshLambertMaterial({map:tex(256,316,q=>{q.fillStyle='#f6d21c';q.fillRect(0,0,256,316);q.strokeStyle='#1c1c1c';q.lineWidth=7;q.strokeRect(9,9,238,298);q.fillStyle='#1c1c1c';q.textAlign='center';q.font='900 38px system-ui,sans-serif';q.fillText('ROATĂ',128,62);q.fillText('BLOCATĂ',128,102);q.font='700 21px system-ui,sans-serif';q.fillText('Nu porniți mașina',128,142);for(let i=0;i<5;i++)q.fillRect(34,168+i*24,[188,160,188,130,176][i],5)}),side:THREE.DoubleSide}),'veh')));
 m.position.set((x0+x1)/2+.018,y,z);m.rotation.set(0,Math.PI/2,0);m.rotateX(-Math.atan2(x0-x1,.18));m.frustumCulled=false;carMesh.susp.add(m);VN.bil=m}
/* echipajul: unul face poza din față, celălalt pune clema; la urmă, înștiințarea pe geam */
function blitz(p){burst(3200,.3,.05);const s=Math.sin(p.a),c=Math.cos(p.a);for(let i=0;i<3;i++)emit({x:p.x+s*.45,y:G(p.x,p.z)+1.5,z:p.z+c*.45,vx:0,vy:0,vz:0,s:.3+.25*i,c:[3,3,3.2],t:.10,l:.10,grow:0,a:.9})}
function echipajLucru(o){const L=CAR.t?CAR.t.hl:2.2,K=CAR.t?CAR.t.hw:.95,P=(x,z)=>toWorld(car,{x,z}),[a,b]=o.om,W=P(.8,WZ[0]);const du=(p,q,cb)=>{p.look=null;p.do=null;p.path=drumPas(p,q);p.cb=cb};
 du(b,P(K+.55,WZ[0]-.25),()=>{b.look=W;b.do='apleaca'});
 du(a,inBuilding(P(.3,L+1.9))?P(K+1.6,L+.6):P(.3,L+1.9),()=>{a.look={x:car.x,z:car.z};a.do='poza';a.wait=1.5;a.after=()=>{blitz(a);a.wait=1.3;a.after=()=>{blitz(a);a.wait=.7;a.after=()=>{o.poza=1;du(a,P(K+.52,.12),()=>{a.look=P(.2,.12);a.do='scrie';a.wait=2.4;a.after=()=>{a.do='mana';a.wait=1.6;a.after=()=>{if(VN.pk&&VN.pk.bl)biletPune(true);else o.bil=1;a.do=null}}})}}}})}
/* ================= PLATFORMA ================= */
const TPLT={n:'platforma',hw:1.18,hl:4.1,wr:.44,wx:1,wz:[2.7,-1.9],z:4.1,u:[2.5,3,-3,-3.8],sd:[0,0],ly:[.8,1],m:7200,top:()=>2.5,hwf:()=>1.18,belt:()=>1.5,flo:()=>.5};
function platG(){const g=new THREE.Group(),vm=vmt('p',()=>atm(new THREE.MeshPhongMaterial({color:0xffffff,vertexColors:true,shininess:50,specular:0x444444}),'veh')),B=(x,y,z,a,b,c,rx,ry)=>{const q=new THREE.BoxGeometry(a,b,c);if(rx)q.rotateX(rx);if(ry)q.rotateY(ry);q.translate(x,y,z);return q},Y=(x,y,z,r,l,n)=>{const q=new THREE.CylinderGeometry(r,r,l,n||20);q.rotateZ(Math.PI/2);q.translate(x,y,z);return q},gal='#eaa90f',ng='#1a1d20',gri='#8b9196',sti='#10171d',L=[];
 const ex=(P,w,col)=>{const s=new THREE.Shape();P.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const q=new THREE.ExtrudeGeometry(s,{depth:w-.1,bevelEnabled:true,bevelThickness:.05,bevelSize:.045,bevelSegments:3});q.rotateY(-Math.PI/2);q.translate(w/2-.05,0,0);L.push([q,col])};
 // cabina: partea de jos cu locul roții, apoi partea cu geamuri, mai îngustă
 ex([[4.02,.62],[4.06,1.12],[4.0,1.38],[2.02,1.38],[2.02,.98],[2.34,.98],[2.5,1.06],[2.72,1.1],[3.38,1.1],[3.6,1.02],[3.68,.62]],2.08,gal);
 ex([[3.93,1.36],[3.5,2.2],[3.34,2.34],[2.16,2.36],[2.06,2.26],[2.06,1.36]],1.94,gal);
 const rx=-Math.atan2(.43,.84);L.push([B(0,1.80,3.755,1.74,.80,.03,rx),sti]);
 for(const s of[1,-1]){L.push([B(s*.985,1.80,2.86,.02,.56,.86),sti],[B(s*.985,1.80,2.24,.02,.50,.20),sti],[B(s*1.045,1.24,2.42,.02,.05,.22),ng],[B(s*1.18,1.78,3.52,.14,.36,.10),ng],[B(s*1.08,1.62,3.5,.18,.04,.04),ng],[B(s*.78,1.02,4.085,.36,.20,.05),'#f1efe2'],[B(s*.99,1.02,4.05,.10,.20,.10),'#e08a1a'],[B(s*1.03,.55,2.2,.10,.10,.5),ng],
   [B(s*.98,1.02,-2.65,.30,.05,2.0),ng],[B(s*1.10,.74,-.4,.05,.30,2.2),gri],[B(s*.86,.90,-4.16,.30,.14,.04),'#b3161c'],[B(s*.62,.90,-4.16,.14,.12,.04),'#e08a1a'],
   // căile pe care stă mașina și marginile galbene
   [B(s*.72,1.12,-1.1,.52,.05,6.0),'#9aa0a4'],[B(s*1.12,1.12,-1.1,.07,.13,6.1),gal],[B(s*.72,1.42,-4.02,.44,.62,.06,.12),'#868c90']);for(let i=0;i<14;i++)L.push([B(s*.72,1.15,1.6-i*.42,.50,.02,.05),'#70767a']);for(let i=0;i<3;i++)L.push([B(s*.72,1.2+i*.2,-4.06,.46,.05,.03,.12),i%2?'#f3f2ec':'#cf2a22'])}
 L.push([B(0,.78,4.10,.92,.26,.05),ng],[B(0,.60,4.07,2.1,.24,.12),ng],[B(0,1.23,4.075,1.0,.05,.03),ng],[B(0,.98,-1.1,2.1,.16,6.1),'#5d6367'],[B(0,.72,-.9,.8,.30,6.2),'#25282b'],[B(0,1.85,1.93,2.0,.08,.08),gri],[B(0,1.28,1.93,2.0,.40,.06),gri],[B(0,1.20,1.55,.5,.26,.34),'#3b3f43'],[Y(0,1.26,1.32,.08,.42,12),gri],[B(0,.62,-4.1,2.0,.12,.1),ng]);for(const s of[-.96,-.32,.32,.96])L.push([B(s,1.62,1.93,.07,.5,.07),gri]);
 const m=new THREE.Mesh(mergeGeo(L),vm);m.castShadow=true;m.frustumCulled=false;g.add(m);
 g.w=[];for(const x of[1,-1])for(const z of[3.05,-2.2,-3.1]){const w=new THREE.Mesh(mergeGeo([[Y(0,0,0,.45,.27,28),'#17181a'],[Y(0,0,0,.27,.29,18),'#c3c7ca'],[Y(0,0,0,.10,.31,12),'#6d7276']]),vm);w.position.set(x*.93,.45,z);w.castShadow=true;g.add(w);g.w.push(w)}
 g.f=new THREE.Mesh(mergeGeo([[B(0,2.46,2.9,1.0,.14,.22),'#ffffff']]),vmt('g',()=>atm(new THREE.MeshBasicMaterial({color:0xff8800}),'none')));g.add(g.f);g.visible=false;scene.add(g);return g}
/* o = mașina de ridicat; fără ea vine după jucător */
function platCheama(o){if(VN.plt||!net)return false;const T=o||car;let P=null;for(let i=0,f=0;i<900&&!P&&f<14;i++){const l=net.lanes[Math.random()*net.lanes.length|0],q=pos(l,l.len/2),d=Math.hypot(q.x-T.x,q.z-T.z),e=Math.hypot(q.x-car.x,q.z-car.z);if(l.c<2||d<90||d>(i<600?330:1100)||e<150&&sees(q,150))continue;f++;const r=findRoute(q,Math.atan2(q.dx,q.dz),T);if(r&&(r.P.len<(i<350?270:400)||i>=600&&r.P.len<1500||f>12))P=r.P}if(!P)return false;
 const q=pos(P,0),t=Object.assign(newVeh(q.x,q.z,Math.atan2(q.dx,q.dz),REAL.hiace),{t:TPLT,own:1,taxi:0,drv:platDrive,path:PD,P,ps:0,s:0,v:10,id:Math.random(),on:1,tel:1,c:o||null});npc.push(t);VN.plt={o:t,c:o||null,k:0,g:null};return true}
function platDrive(o,dt){const Q=VN.plt;if(!Q||Q.o!==o){o.v=0;return}const T=Q.c||car;if(Q.k===2){if(o.ps>o.P.len-8){o.v=Math.max(0,o.v-5*dt);return}drive(o,dt,12,.75,2);return}if(Q.k>0){o.v=Math.max(0,o.v-7*dt);return}
 const d=Math.hypot(o.x-T.x,o.z-T.z),st=8.4,rem=Math.min(o.P.len-o.ps-(o.P.len-o.ps<st?0:0)-1,d<28?d-st:1e9);o.st0=o.v<.4?(o.st0||0)+dt:0;if((rem<1.1||o.st0>25)&&d>24){o.st0=0;Q.inc=(Q.inc||0)+1;const r=Q.inc<4&&findRoute(o,o.a,T);if(r){o.P=r.P;o.ps=0}else npc.splice(npc.indexOf(o),1);return}if(rem<1.1||d<st+.6||o.st0>7&&d<24){Q.k=1;Q.t=0;Q.a0={x:T.x,z:T.z,a:T.a};return}drive(o,dt,Math.min(14,Math.sqrt(5.5*Math.max(.4,rem))),.85,2.8)}
function platStep(dt){const Q=VN.plt;if(!Q)return;const o=Q.o,T=Q.c;if(npc.indexOf(o)<0){if(Q.g)lasa(Q.g);VN.plt=null;return}if(!Q.g)Q.g=platG();
 if(Q.k===1){Q.t+=dt;if(T){const u=sat((Q.t-1.2)/6.5),e=u*u*(3-2*u),D=toWorld(o,{x:0,z:-1.5}),A=toWorld(o,{x:0,z:-7.4}),k=Math.min(1,e*2),m=Math.max(0,e*2-1),fl=Math.cos(Q.a0.a-o.a)<0?Math.PI:0;T.free=false;T.v=0;T.drv=()=>{};T.x=Q.a0.x+(A.x-Q.a0.x)*k+(D.x-A.x)*m;T.z=Q.a0.z+(A.z-Q.a0.z)*k+(D.z-A.z)*m;T.a=Q.a0.a+wrap(o.a+fl-Q.a0.a)*k;T.urc=1.10*m;if(u>=1&&Q.t>9){Q.k=2;Q.t=0;T.bl=T.br=0;const S=VN.srv.filter(Boolean).sort((a,b)=>Math.hypot(b.x-o.x,b.z-o.z)-Math.hypot(a.x-o.x,a.z-o.z))[0]||{x:0,z:0},r=findRoute(o,o.a,S);if(r){o.P=r.P;o.ps=0}}}
  else if(Q.t>3.5){const kc=repCost(car),S=VN.srv.filter(Boolean).sort((a,b)=>Math.hypot(a.x-car.x,a.z-car.z)-Math.hypot(b.x-car.x,b.z-car.z))[0]||VN.mol,f=opts.comb;npc.splice(npc.indexOf(o),1);respawn({x:S.x,z:S.z});opts.comb=Math.max(f===undefined?.6:f,.25);VN.pk=null;clemaPune(false);plata(400+kc,'platformă și reparație');render(0,true)}}
 if(Q.k===2&&T){const D=toWorld(o,{x:0,z:-1.5}),fl=Math.cos(T.a-o.a)<0?Math.PI:0;T.x=D.x;T.z=D.z;T.a=o.a+fl;T.urc=.88;T.steer=0;Q.t+=dt;if(Q.t>8&&Math.hypot(o.x-car.x,o.z-car.z)>150||Q.t>70&&Math.hypot(o.x-car.x,o.z-car.z)>60){for(const L of[npc,parked]){const i=L.indexOf(T);if(i>=0)L.splice(i,1)}npc.splice(npc.indexOf(o),1)}}}
/* ================= TÂRGUL DE LUNI, la Obor ================= */
function targPune(on){if(!on){if(VN.trg){lasa(VN.trg.g);for(const q of VN.trg.c)if(q.g)lasa(q.g);for(const p of VN.trg.p){const L=pgrid;for(const[k,a]of L)if(a.includes(p))L.set(k,a.filter(q=>q!==p))}poles=poles.filter(p=>!p.trg);for(let i=parked.length-1;i>=0;i--)if(parked[i].trg)parked.splice(i,1);for(const S of VS.L)if(S.trg&&S.p)viataOff(S);VS.L=VS.L.filter(S=>!S.trg);VN.trg=null}return}
 if(VN.trg||!VN.obor)return;const O=VN.obor,g=new THREE.Group(),T=VN.trg={g,p:[],c:[]},r=O.g.slice(0,-1),B=(x,y,z,a,b,c,rx)=>{const q=new THREE.BoxGeometry(a,b,c);if(rx)q.rotateX(rx);q.translate(x,y,z);return q},m=vmt('n',()=>atm(new THREE.MeshLambertMaterial({vertexColors:true}),'n'));let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of r){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}
 const e=r.reduce((b,p,i)=>{const q=r[(i+1)%r.length],l=Math.hypot(q.x-p.x,q.z-p.z);return l>b.l?{l,a:Math.atan2(q.x-p.x,q.z-p.z)}:b},{l:0,a:0}),A=e.a,sx=Math.sin(A),sz=Math.cos(A),sp=[];let cx=(x0+x1)/2,cz=(z0+z1)/2,R=Math.hypot(x1-x0,z1-z0)/2+6;
 for(let i=-R;i<=R;i+=7.2)for(let j=-R,h=0;j<=R;j+=3.7,h++){const q={x:cx+sx*j+sz*i,z:cz+sz*j-sx*i};if(h%9!==8&&inside(q,r)&&!inBuilding(q)&&!onRoad(q,1.5)&&!inWater(q)&&!at(pgrid,q).some(b=>Math.hypot(b.x-q.x,b.z-q.z)<1.7))sp.push({...q,a:A+Math.PI/2+((Math.round((i+R)/7.2)%2)?Math.PI:0)})}
 if(!sp.length){VN.trg=null;return}
 // un târg strâns, cu alei, lângă cel mai apropiat drum
 {let b=null,m=1e9;for(const q of sp){const n=sp.filter(w=>Math.hypot(w.x-q.x,w.z-q.z)<30).length,l=laneNear(q,undefined,60),d=(l?l.d:70)-n*1.4;if(d<m){m=d;b=q}}sp.sort((u,v)=>Math.hypot(u.x-b.x,u.z-b.z)-Math.hypot(v.x-b.x,v.z-b.z));sp.length=Math.min(sp.length,64);cx=sp.reduce((n,q)=>n+q.x,0)/sp.length;cz=sp.reduce((n,q)=>n+q.z,0)/sp.length;R=Math.max(...sp.map(q=>Math.hypot(q.x-cx,q.z-cz)))+4}
 const CP=[['#2f6a9a','#eef0f0'],['#c23a2c','#f2ede0'],['#2f7a4a','#eef0f0'],['#e0a51e','#c23a2c']],MF=[['#c8402a','#e0761c','#d9b21e','#5a8a3a'],['#7a5a3a','#a8885a','#c9a870','#5a4630'],['#3a5a9a','#a02a5a','#e6e3da','#2a2c30'],['#e6dcc0','#c9b08a','#8a5a34','#b9402f']];
 for(let v=0;v<4;v++){const L=[];for(const a of[-1.45,1.45])for(const b of[-1.1,1.1])L.push([B(a,1.1,b,.05,2.2,.05),'#8d9296']);for(let i=0;i<6;i++)L.push([B(-1.375+i*.55,2.30,0,.55,.04,2.7,.10),CP[v][i%2]]);L.push([B(0,.78,.5,2.7,.05,.95),'#a8824e'],[B(0,.42,.96,2.7,.72,.03),CP[v][1]]);for(let i=0;i<9;i++){const x=-1.2+i*.3;L.push([B(x,.90,.36+(i%2)*.32,.27,.18+rnd(i,v)*.12,.30),MF[v][i%4]]);L.push([B(x,.18,-.45,.27,.30,.36),MF[(v+1)%4][(i+1)%4]])}const l=sp.filter((q,i)=>i%4===v);if(!l.length)continue;const im=new THREE.InstancedMesh(mergeGeo(L),m,l.length),o3=new THREE.Object3D();l.forEach((q,i)=>{o3.position.set(q.x,G(q.x,q.z),q.z);o3.rotation.y=q.a;o3.updateMatrix();im.setMatrixAt(i,o3.matrix)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;g.add(im)}
 for(const q of sp){for(const k of[-.9,0,.9]){const p={x:q.x+Math.cos(q.a)*k,z:q.z-Math.sin(q.a)*k,r:.6,trg:1};addPole(p);T.p.push(p)}const f={x:q.x+Math.sin(q.a)*1.9,z:q.z+Math.cos(q.a)*1.9},b={x:q.x-Math.sin(q.a)*.75,z:q.z-Math.cos(q.a)*.75},h=rnd(q.x,q.z);if(h<.85)VS.L.push({k:'taraba',x:f.x,z:f.z,a:q.a,f:q.a+Math.PI,h,b,trg:1})}
 // mașini lăsate pe unde s-a putut, pe străzile din jur
 let n=0;for(const l of net.lanes){if(!nearBox(l,{x:cx,z:cz},R+110)||l.c>3||l.len<16||n>34)continue;for(let u=6;u<l.len-6&&n<35;u+=6.4){const p=pos(l,u),d=Math.hypot(p.x-cx,p.z-cz);if(d>R+100||rnd(p.x,p.z)>.62||l.cr.some(k=>Math.abs(k.s-u)<6)||net.nodes.some(w=>w.real&&Math.hypot(w.p.x-p.x,w.p.z-p.z)<11))continue;const W=l.e.w.r,k=(W.one?W.W/2:W.W/4)+.75,q=leftOf(p,-k);if(inBuilding(q)||inWater(q)||parked.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<5.4)||at(pgrid,q).some(b=>Math.hypot(b.x-q.x,b.z-q.z)<1.6))continue;parked.push(Object.assign(newVeh(q.x,q.z,Math.atan2(p.dx,p.dz)+(rnd(q.z,1)-.5)*.14),{on:0,trg:1}));n++}}
 // două căruțe trase la margine
 for(let i=0;i<30&&T.c.length<2;i++){const t=i*2.4,q={x:cx+Math.cos(t)*R*(.45+i*.02),z:cz+Math.sin(t)*R*(.45+i*.02)};if(inBuilding(q)||onRoad(q,2.5)||inWater(q)||sp.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<4.6)||at(pgrid,q).some(b=>Math.hypot(b.x-q.x,b.z-q.z)<3))continue;const o={x:q.x,z:q.z,a:t,v:0};T.c.push({o,g:null,kd:'car',cl:i*7.3+3,t:0});for(const k of[-1.8,0,1.8]){const w=toWorld(o,{x:0,z:k}),p={x:w.x,z:w.z,r:.7,trg:1};addPole(p);T.p.push(p)}}
 scene.add(g);T.x=cx;T.z=cz;T.R=R;T.n=sp.length;T.a=A}
/* ---------- pasul comun ---------- */
const vnLim=(c,l)=>eScoala()&&VN.sco.some(S=>Math.hypot(S.gate.x-c.x,S.gate.z-c.z)<65)?Math.min(l,30):l;
function vnStep(dt){usaStep(dt);if(!net||!GEO||!REAL.ok||!VN.sco)return;plinStep(dt);canStep(dt);combStep(dt);plataStep(dt);platStep(dt);roataStep(dt);radStep(dt);for(const q of VN.car)cartDraw(q,q.o,dt);if(VN.trg&&Math.hypot(VN.trg.x-car.x,VN.trg.z-car.z)<330)for(const q of VN.trg.c)cartDraw(q,q.o,dt);
 {const Q=VN.plt;if(Q&&Q.g){const o=Q.o,g=Q.g;g.visible=Math.hypot(o.x-car.x,o.z-car.z)<340;g.position.set(o.x,G(o.x,o.z),o.z);g.rotation.set(o.pitch||0,o.a,(o.roll||0)*.5,'YXZ');for(const w of g.w)w.rotation.x=o.spin;const on=performance.now()%700<350;g.f.material.color.setRGB(...(on?[2.4,1.1,.05]:[.4,.16,.01]))}}
 VN.t-=dt;if(VN.t<0){VN.t=.8;scoalaStep(dt);carutaStep(dt);const k=eTarg()?'T':'';if(k!==VN.key){VN.key=k;targPune(!!k)}if(VN.trg&&!VN.zis&&Math.hypot(VN.trg.x-car.x,VN.trg.z-car.z)<VN.trg.R+130){VN.zis=1;note('Zi de târg: aglomerație la Obor')}}
 // ce se poate face acum
 const v=Math.hypot(car.vx,car.vz),K=VN.pk,V=viu();let a=null,evL=null;if(EXZ.on&&EXZ.m&&EXZ.m.st&&opts.rules)a=[EXN[EXZ.m.k],['Sari peste, 9 puncte',exzSari]];else if(COP.st==='calm'&&V&&!car.sink){const f=FUEL(),dM=VN.mol?Math.hypot(VN.mol.x-car.x,VN.mol.z-car.z):1e9,vz=VN.vul.concat(VN.srv).some(q=>q&&Math.hypot(q.x-car.x,q.z-car.z)<30);
  if(RST.on)a=null;else if(VN.lucru){const w=VN.lucru;w.t-=dt;if(v>1.2)VN.lucru=null;else if(w.t<=0){VN.lucru=null;w.f()}a=[w.n+'… '+Math.max(0,Math.ceil(w.t))+' s']}
  else if((car.dead||car.lost)&&v<.8)a=[VN.plt?'Platforma vine':'Mașina nu mai merge',VN.plt?null:['Cheamă platforma, '+lei(repCost(car)+400),()=>{if(!platCheama(null))note('Platforma nu ajunge aici')}],['Repară pe loc'+(inRace()?'':', '+lei(repCost(car))),()=>fixCar()]];
  else if(K&&K.bl)a=K.cer?[VN.crew?VN.crew.sosit?'Se scoate clema…':'Plătit. Echipajul e la '+Math.round(Math.hypot(VN.crew.x-car.x,VN.crew.z-car.z)/10)*10+' m':'Plătit. Echipajul e chemat…']:['Roată blocată: '+ZNT[K.zn],['Plătește 100 lei și cheamă echipajul',()=>{plata(100,'deblocarea roții');K.cer=.01}]];
  else if(car.pana&&v<.6)a=['Pană de cauciuc',[vz?'Repară pana':'Pune roata de rezervă',()=>{if(!vz)return roataStart();VN.lucru={n:vz?'Se repară pana':'Se schimbă roata',t:vz?5:8,f:()=>{car.pana=0;car.panW=null;car.rez=vz?0:1;if(vz)plata(40,'vulcanizare');else note('Roată de rezervă: cel mult 80 km/h')}}}],vz||!VN.vul.length?null:['Traseu la vulcanizare',()=>{const q=VN.vul.slice().sort((a,b)=>Math.hypot(a.x-car.x,a.z-car.z)-Math.hypot(b.x-car.x,b.z-car.z))[0];spreLoc(q,'Vulcanizare')}]];
  else if(car.rez&&vz&&v<.6)a=['Vulcanizare',['Repară roata',()=>{VN.lucru={n:'Se repară roata',t:5,f:()=>{car.rez=0;plata(40,'vulcanizare')}}}]];
  else if(FS.st)a=[plinText()];
  else if(CAN.st&&CAN.st<5)a=[canText()];
  else if(!EVC()&&dM<17&&v<1&&f<.97)a=pompaL()?['Rezervor '+Math.round(f*100)+'%',['Fă plinul',plinStart]]:['Rezervor '+Math.round(f*100)+'%: mașina trebuie trasă lângă o pompă',f<=0?['Cere ajutor',canCheama]:null];
  else if(EVC()&&v<1&&f<.97&&(evL=evLoc())&&evL.d<(evL.st?6.5:1))a=['Baterie '+Math.round(f*100)+'%',['Încarcă',()=>evStart(evLoc())]];
  else if(f<=0&&v<.8)a=[EVC()?'Baterie goală':'Fără combustibil',['Cere ajutor',canCheama]];
  else if(K&&!K.pl&&K.zn!=='str')a=[(K.zn==='hand'?'Loc pentru dizabilități: ':'Loc de locatar: ')+(VN.crew?'vine echipajul care blochează roata':'aici se blochează roata, chiar și cu plată')];
  else if(K&&!K.pl)a=[VN.crew?'Parcare neplătită: vine echipajul':'Parcare neplătită',['Plătește prin SMS, 3 lei',()=>{K.pl=3600;K.rep=1;plata(3,'parcare, o oră')}],VN.crew||K.rep>1?null:['Lasă mașina aici',()=>{K.rep=20}]];
  else if(f<=.12&&v<14&&!(NAV&&/^(MOL|Stația de încărcare)$/.test(NAV.name||''))&&(EVC()?(evL=evLoc())&&evL.d>40:dM>60))a=[(EVC()?'Baterie ':'Rezervă ')+Math.round(f*100)+'%',EVC()?['Traseu la încărcare',()=>spreLoc(evLoc(),'Stația de încărcare')]:['Traseu la MOL',()=>spreLoc(VN.mol,'MOL')]]}
 a?act(...a):act();if(a&&(car.dead||car.lost)&&!car.sink)$('msg').style.display='none';actLoc();const h=$('hF');h.hidden=!V;if(V){const f=FUEL();h.firstChild.style.width=f*100+'%';h.className=f<=.12?'mic':''}}
/* inscripția de pe microbuzul școlar */
function busDraw(){const o=VN.bus;let g=VN.busG;if(!o){if(g)g.visible=false;return}if(!g||g.parent!==scene){g=VN.busG=new THREE.Group();const T=tex(2048,340,q=>{q.clearRect(0,0,2048,340);q.fillStyle='#17191c';q.font='800 150px "Arial Narrow",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';if('letterSpacing' in q)q.letterSpacing='14px';q.fillText('TRANSPORT ELEVI',1024,182);q.fillRect(0,262,2048,20);q.fillRect(0,296,2048,8)});const m=new THREE.Mesh(decalGeo(REAL.hiace),atm(new THREE.MeshLambertMaterial({map:T,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide}),'veh'));m.frustumCulled=false;g.add(m);g.add(busGeam());
  const K=tex(512,128,q=>{q.fillStyle='#f3b310';q.fillRect(0,0,512,128);q.strokeStyle='#17191c';q.lineWidth=10;q.strokeRect(7,7,498,114);q.fillStyle='#17191c';q.font='800 84px "Arial Narrow",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('ȘCOLAR',256,68)}),t=VT[REAL.hiace],mt=atm(new THREE.MeshLambertMaterial({map:K}),'veh'),ng=atm(new THREE.MeshLambertMaterial({color:C('#17191c')}),'veh');
  for(const[z,f]of[[.35,1],[-1.75,-1]]){const y=t.top(z)+.13,b=new THREE.Mesh(new THREE.BoxGeometry(.86,.22,.05),ng),p=new THREE.Mesh(new THREE.PlaneGeometry(.83,.20),mt);b.position.set(0,y,z);p.position.set(0,y,z+f*.028);if(f<0)p.rotation.y=Math.PI;g.add(b,p);for(const x of[-.52,.52]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.05,.055,.10,14),atm(new THREE.MeshLambertMaterial({color:C('#ff9a1a')}),'veh'));l.position.set(x,y-.05,z);g.add(l)}}
  scene.add(g)}g.visible=Math.hypot(o.x-car.x,o.z-car.z)<240;g.children[1].visible=!BUSM.on;g.position.set(o.x,G(o.x,o.z),o.z);g.rotation.set(o.pitch||0,o.a,o.roll||0,'YXZ')}
/* ================= OAMENII OCOLESC CLĂDIRILE ȘI MAȘINILE =================
   Un drum pe jos, pas cu pas, printre ziduri, mașini și stâlpi. */
function liberSeg(a,b,B){const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.35);for(let i=1;i<n;i++)if(B(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true}
function piedici(a,b,R,mg){if(mg===undefined)mg=.34;const x0=Math.min(a.x,b.x)-R,x1=Math.max(a.x,b.x)+R,z0=Math.min(a.z,b.z)-R,z1=Math.max(a.z,b.z)+R,V=[];for(const L of[npc,parked,[car]])for(const o of L)if(o.x>x0-3&&o.x<x1+3&&o.z>z0-3&&o.z<z1+3&&Math.hypot(o.vx||0,o.vz||0)+(o.v||0)<2){const t=o===car?CAR.t:o.t;V.push([o.x,o.z,Math.sin(o.a),Math.cos(o.a),(t?t.hw:.95)+mg,(t?t.hl:2.2)+mg])}
 return(x,z)=>{for(const v of V){const dx=x-v[0],dz=z-v[1];if(Math.abs(dx*v[3]-dz*v[2])<v[4]&&Math.abs(dx*v[2]+dz*v[3])<v[5])return true}const p={x,z};if(inBuilding(p)||inBuilding({x:x+.32,z})||inBuilding({x:x-.32,z})||inBuilding({x,z:z+.32})||inBuilding({x,z:z-.32}))return true;for(const q of at(pgrid,p))if(Math.hypot(q.x-x,q.z-z)<(q.r||.15)+.22)return true;return false}}
function drumPas(a,b){const D=Math.hypot(b.x-a.x,b.z-a.z);if(D<.4||D>90)return[b];
 for(const R of[7,18]){const B0=piedici(a,b,R),B=(x,z)=>Math.hypot(x-a.x,z-a.z)>.75&&Math.hypot(x-b.x,z-b.z)>.6&&B0(x,z);if(liberSeg(a,b,B))return[b];const c=D>35?.7:.45,x0=Math.min(a.x,b.x)-R,z0=Math.min(a.z,b.z)-R,W=Math.ceil((Math.abs(a.x-b.x)+2*R)/c)+1,H1=Math.ceil((Math.abs(a.z-b.z)+2*R)/c)+1,N=W*H1;if(N>40000)return[b];
  const g=new Float32Array(N).fill(1e9),fr=new Int32Array(N).fill(-1),st=new Uint8Array(N),id=p=>Math.round((p.z-z0)/c)*W+Math.round((p.x-x0)/c),S=id(a),E=id(b),ex=E%W,ez=E/W|0,h=i=>Math.hypot(i%W-ex,(i/W|0)-ez),Q=[[h(S),S]];g[S]=0;let ok=0;
  const push=(f,i)=>{let k=Q.length;Q.push([f,i]);while(k){const q=(k-1)>>1;if(Q[q][0]<=Q[k][0])break;[Q[q],Q[k]]=[Q[k],Q[q]];k=q}},pop=()=>{const r=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let k=0;for(;;){let m=k,q=2*k+1;if(q<Q.length&&Q[q][0]<Q[m][0])m=q;if(q+1<Q.length&&Q[q+1][0]<Q[m][0])m=q+1;if(m===k)break;[Q[m],Q[k]]=[Q[k],Q[m]];k=m}}return r[1]};
  while(Q.length){const i=pop();if(i===E){ok=1;break}if(st[i]&2)continue;st[i]|=2;const x=i%W,z=i/W|0;for(let dz=-1;dz<2;dz++)for(let dx=-1;dx<2;dx++){if(!dx&&!dz||x+dx<0||x+dx>=W||z+dz<0||z+dz>=H1)continue;const j=i+dz*W+dx;if(!(st[j]&1)){st[j]|=1;if(B(x0+(x+dx)*c,z0+(z+dz)*c))st[j]|=4}if(st[j]&6)continue;const n=g[i]+(dx&&dz?1.414:1);if(n<g[j]){g[j]=n;fr[j]=i;push(n+h(j),j)}}}
  if(!ok)continue;const P=[b];for(let i=fr[E];i!==S&&i>=0;i=fr[i])P.push({x:x0+(i%W)*c,z:z0+(i/W|0)*c});P.push(a);P.reverse();const O=[];let k=0;while(k<P.length-1){let m=P.length-1;while(m>k+1&&!liberSeg(P[k],P[m],B))m--;O.push(P[m]);k=m}return O}
 return[b]}
/* înainte de fiecare drum, omul caută pe unde se poate trece */
/* un loc unde chiar se poate sta: cât mai aproape de T, dar nu într-o mașină, într-un zid sau peste altcineva */
function locOm(T,de,r,L,p0){const B=piedici(T,T,r+3.5,.30);let b=null,bc=1e9;for(let k=0;k<5;k++){const R=r+k*.45;for(let i=0;i<20;i++){const t=i*.31416,q={x:T.x+Math.sin(t)*R,z:T.z+Math.cos(t)*R};if(B(q.x,q.z)||(L||[]).some(o=>o!==p0&&Math.hypot(o.x-q.x,o.z-q.z)<.95))continue;const c=Math.hypot(q.x-de.x,q.z-de.z)+k*1.2+(liberSeg(T,q,B)?0:1.6);if(c<bc){bc=c;b=q}}if(b&&k)break}return b}
function actDrum(p){const q=p.path[0],o=p.mers||(p.mers={t:0,x:p.x,z:p.z,n:0});
 // a stat pe loc o secundă, deși are drum: îl caută din nou; dacă nici așa nu merge, se oprește unde poate
 if(clock-o.t>1){const st=clock-o.t<1.6&&Math.hypot(p.x-o.x,p.z-o.z)<.30&&!p.wait;o.t=clock;o.x=p.x;o.z=p.z;if(st){o.n++;p.pq=null;q.ok=0;if(o.n>3){const F=p.path[p.path.length-1],L=locOm(p,F,.8);o.n=0;if(Math.hypot(F.x-p.x,F.z-p.z)<4){p.path=[{x:p.x,z:p.z,ok:1}];p.pq=p.path[0];return}if(L){p.x=L.x;p.z=L.z}}}else o.n=0}
 if(p.pq===q)return;if(q.ok){p.pq=q;return}
 // ținta a ajuns într-o mașină: se ia cel mai apropiat loc liber de lângă ea
 let E=q;if(piedici(q,q,3.5,.02)(q.x,q.z)){const l=locOm(q,p,.35);if(l)E=l}
 const L=drumPas(p,E);if(L.length>1||E!==q){p.path.shift();p.path.unshift(...L);for(const e of L)e.ok=1}p.pq=p.path[0]}
/* ================= OAMENII SE FERESC ȘI DE CELELALTE MAȘINI ================= */
let PMV=[];function pmvStep(){PMV=npc.filter(o=>(o.v||0)>1.4&&(o.chase||o.acu||o.sal||o.pz||o.fug||o.tel||o.deb!==undefined||o.free||o.cop)&&Math.abs(o.x-car.x)<230&&Math.abs(o.z-car.z)<230)}
function pedMasini(p){for(const o of PMV){const dx=p.x-o.x,dz=p.z-o.z;if(Math.abs(dx)>30||Math.abs(dz)>30)continue;const s=Math.sin(o.a),c=Math.cos(o.a),al=dx*s+dz*c,la=dx*c-dz*s,hw=o.t.hw+.45,v=o.v;
  if(Math.abs(la)<o.t.hw+.28&&Math.abs(al)<o.t.hl+.25){const k=(la>=0?1:-1)*(o.t.hw+.32);p.x=o.x+c*k+s*al;p.z=o.z-s*k+c*al}
  if(!p.act||p.act===2){if(p.st!=='dodge'&&al>-.4&&al<v*1.1+o.t.hl+1.6&&Math.abs(la)<hw+.2){const k=la>=0?1:-1;pedSare(p,c*k,-s*k,v*.6,hw+.3-Math.abs(la));return true}}}return false}
/* mașinile speciale încetinesc când are cineva de trecut chiar în față */
function omInFata(o,v){const s=Math.sin(o.a),c=Math.cos(o.a);for(const p of peds){const dx=p.x-o.x,dz=p.z-o.z;if(Math.abs(dx)>26||Math.abs(dz)>26)continue;const al=dx*s+dz*c-o.t.hl,la=Math.abs(dx*c-dz*s);if(al>-.6&&al<3+o.v*1.1&&la<o.t.hw+.45)v=Math.min(v,Math.max(0,(al-.8)*1.6))}return v}
/* ================= CURIERII =================
   Dubele merg pe la adrese, opresc cum apucă, cu avariile pornite, iar curierul duce coletul până la ușă. Firmele sunt scrise simplu, fără sigle. */
const CURF=[['FAN CURIER','#17469e','#ffffff'],['SAMEDAY','#c8202c','#ffffff'],['GLS','#f2b705','#1b2f7a']],CUR={v:[],t:12,g:[],L:[]};
function curAdr(o){for(let k=0;k<26;k++){const l=net.lanes[Math.random()*net.lanes.length|0];if(l.c<1||l.c>4||l.len<34||l.e.w.r.round||l.e.w.long||l.ob)continue;const s=l.len*(.35+Math.random()*.3),p=pos(l,s),d=Math.hypot(p.x-car.x,p.z-car.z);if(d>330||Math.hypot(p.x-o.x,p.z-o.z)<70||l.cr.some(c=>Math.abs(c.s-s)<9))continue;
  // o clădire pe dreapta, nu prea departe
  let u=null;for(let e=4;e<24;e+=.6){const q=leftOf(p,-e);if(inWater(q))break;if(inBuilding(q)){u=leftOf(p,-(e-.75));break}}if(!u||onRoad(u,.4))continue;const r=findRoute(o,o.a,p);if(!r||r.P.len>1500)continue;return{l,s,p,u,P:r.P}}return null}
function curNou(){const F=CURF[Math.random()*3|0];for(let i=0;i<20;i++){const l=net.lanes[Math.random()*net.lanes.length|0],q=pos(l,l.len/2),d=Math.hypot(q.x-car.x,q.z-car.z);if(l.c<1||l.len<14||l.e.w.long||d<120||d>300||d<170&&sees(q,170))continue;const o=Object.assign(newVeh(q.x,q.z,Math.atan2(q.dx,q.dz),REAL.hiace),{taxi:0,col:C(F[0]==='GLS'?'#f3c21a':'#eef0f1'),drv:curDrive,path:PD,s:0,v:6,id:Math.random(),on:1,cur:F,tel:0,n:0}),A=curAdr(o);if(!A)continue;o.P=A.P;o.ps=0;o.A=null;o.ad=A;npc.push(o);CUR.v.push(o);return o}return null}
function curDrive(o,dt){if(o.st){curTreaba(o,dt);return}const rem=o.P.len-o.ps-1;if(rem<1.4){o.st=1;o.t0=0;o.v=0;curOprit(o);return}
 // la sfârșit trage spre dreapta, dar rămâne pe jumătate în drum
 const T=rem<20?-margine(o,o.t.hw)*(o.rau===undefined?(o.rau=Math.random()<.45?.25:.9):o.rau):0;o.curT=T;drive(o,dt,Math.min(11,Math.sqrt(4.2*Math.max(.4,rem))),.85,2.4)}
/* cât mai e până la marginea din dreapta a străzii */
function margine(o,hw,a){const r=roadAt(o);if(!r||r.d>0)return 0;const h=a===undefined?o.a:a,L=-(o.x-r.q.x)*Math.cos(h)+(o.z-r.q.z)*Math.sin(h),W=r.s.w/2-(r.s.park||0)-hw-.25;if(L<-1.2&&!r.s.oneway)return 0;return clamp(W-L,-.6,4.6)}
function curOprit(o){o.bl=o.br=1;let b=3.6,l0=null,s0=0;for(const l of net.lanes){if(!nearBox(l,o,5))continue;for(let u=0;u<=l.len;u+=.8){const p1=pos(l,u),e=Math.hypot(p1.x-o.x,p1.z-o.z);if(e<b&&Math.cos(Math.atan2(p1.dx,p1.dz)-o.a)>.3){b=e;l0=l;s0=u}}}if(l0){const p1=pos(l0,s0),lat=(o.x-p1.x)*p1.dz-(o.z-p1.z)*p1.dx;o.ob={s:s0,hl:o.t.hl+.6,off:lat+o.t.hw+1.1,o};(l0.ob=l0.ob||[]).push(o.ob);o.ol=l0}
 if(Math.hypot(o.x-car.x,o.z-car.z)>150){o.st=2;o.lung=25;return}
 const u=o.ad.u,sp=toWorld(o,{x:-.2,z:-o.t.hl-.65}),L={skin:C('#d9ab88'),top:C(o.cur[1]),leg:C('#2a2f38'),hair:C('#2a1c12'),k:'m',iS:[0,1.93,.6,1]};
 o.om=iese(o,1,L,{v:1.7},p=>{const lat=toWorld(o,{x:o.t.hw+.6,z:-o.t.hl-.6});p.path=[lat,sp];p.cb=()=>{p.look=o;p.do='apleaca';p.wait=2.2;p.after=()=>{p.look=null;p.do='cutie';p.v=1.45;p.path=[...drumPas(sp,u),u];p.cb=()=>{p.do='apleaca';p.wait=1.4;p.after=()=>{curColet(u,o.cur);p.do='mana';p.wait=2.6;p.after=()=>{p.do='mesaj';p.wait=4+Math.random()*7;p.after=()=>{p.do=null;p.v=1.9;p.path=[...drumPas(u,sp),sp,lat];p.cb=()=>intra(p,o,1,()=>{o.st=2;o.lung=2})}}}}}}});o.lung=110}
function curTreaba(o,dt){o.v=0;o.bl=o.br=1;o.t0+=dt;if(o.st===1){if(o.t0>o.lung){if(o.om&&o.om.act)actGone(o.om);o.st=2;o.lung=0}return}o.lung-=dt;if(o.lung>0)return;if(o.ob&&o.ol&&o.ol.ob){o.ol.ob=o.ol.ob.filter(b=>b!==o.ob);if(!o.ol.ob.length)o.ol.ob=null}o.ob=null;const A=curAdr(o);if(!A){o.lung=4;return}o.P=A.P;o.ps=0;o.ad=A;o.st=0;o.bl=o.br=0;o.rau=undefined;o.pl=null;o.n++}
/* coletul rămâne o vreme la ușă */
function curColet(u,F){const m=vmt('colet',()=>atm(new THREE.MeshLambertMaterial({vertexColors:true}),'n')),B=(x,y,z,a,b,c)=>{const g=new THREE.BoxGeometry(a,b,c);g.translate(x,y,z);return g},g=new THREE.Mesh(mergeGeo([[B(0,.14,0,.42,.28,.32),'#a88356'],[B(0,.283,0,.07,.006,.322),'#d9c79a'],[B(.12,.284,.05,.12,.006,.09),'#f2f2ee']]),m);g.position.set(u.x,G(u.x,u.z)+(surface(u).h||0),u.z);g.rotation.y=Math.random()*3;g.castShadow=true;scene.add(g);CUR.L.push({g,t:75});}
function curScoate(o){const i=npc.indexOf(o);if(i>=0)npc.splice(i,1);if(o.om&&o.om.act)actGone(o.om);if(o.ob&&o.ol&&o.ol.ob){o.ol.ob=o.ol.ob.filter(b=>b!==o.ob);if(!o.ol.ob.length)o.ol.ob=null}CUR.v=CUR.v.filter(q=>q!==o)}
function curStep(dt){for(let i=CUR.L.length-1;i>=0;i--){const c=CUR.L[i];if((c.t-=dt)<0||c.g.parent!==scene){lasa(c.g);CUR.L.splice(i,1)}}for(const o of CUR.v.slice())if(npc.indexOf(o)<0)curScoate(o);else{const d=Math.hypot(o.x-car.x,o.z-car.z);if(d>380||d>150&&o.n>4)curScoate(o)}
 const on=opts.dens>0&&!opts.rules&&hourNow()!=='noapte'&&MOD.k!=='cursa'&&REAL.hiace!==undefined&&GEO;if(!on){for(const o of CUR.v.slice())if(Math.hypot(o.x-car.x,o.z-car.z)>90)curScoate(o);return}if(CUR.v.length<2&&(CUR.t-=dt)<0){CUR.t=curNou()?30+Math.random()*40:4}}
function curTex(F){return tex(1024,170,q=>{q.clearRect(0,0,1024,170);if(F[0]!=='GLS'){q.fillStyle=F[1];q.beginPath();q.moveTo(0,28);q.lineTo(1024,10);q.lineTo(1024,150);q.lineTo(0,160);q.fill()}q.fillStyle=F[2];q.font='800 108px "Arial Narrow",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(F[0],512,88)})}
function curDraw(){for(const g of CUR.g)g.used=0;CUR.g=CUR.g.filter(g=>g.parent===scene);for(const o of CUR.v){let g=CUR.g.find(q=>!q.used&&q.F===o.cur);if(!g){const m=new THREE.Mesh(decalGeo(REAL.hiace),vmt('cur'+o.cur[0],()=>atm(new THREE.MeshLambertMaterial({map:curTex(o.cur),transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide}),'veh')));m.frustumCulled=false;g=new THREE.Group();g.add(m);g.key='cur'+o.cur[0];g.F=o.cur;scene.add(g);CUR.g.push(g)}g.used=1;decalUsa(g,o);g.visible=Math.hypot(o.x-car.x,o.z-car.z)<220;g.position.set(o.x,G(o.x,o.z),o.z);g.rotation.set(o.pitch||0,o.a,o.roll||0,'YXZ')}for(const g of CUR.g)if(!g.used)g.visible=false}
/* ================= PACIENTUL AJUNGE LA SPITAL =================
   La UPU coboară șoferul și asistentul, scot targa, o duc înăuntru, se întorc cu ea goală și ambulanța pleacă la stație. */
function targaG(pac){const Y=(r,l,ax,x,y,z,n)=>{const g=new THREE.CylinderGeometry(r,r,l,n||8);if(ax==='x')g.rotateZ(Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);g.translate(x,y,z);return g},B=(x,y,z,a,b,c)=>{const g=new THREE.BoxGeometry(a,b,c);g.translate(x,y,z);return g},E=(x,y,z,a,b,c)=>{const g=new THREE.SphereGeometry(1,14,10);g.scale(a,b,c);g.translate(x,y,z);return g},g=new THREE.Group(),m=atm(new THREE.MeshLambertMaterial({vertexColors:true}),'veh'),L=[];for(const s of[1,-1]){L.push([Y(.018,2.0,'z',s*.28,.74,0),'#b9bdc1'],[Y(.016,1.5,'z',s*.24,.30,0),'#9aa0a5']);for(const z of[-.72,.72])L.push([Y(.016,.52,'y',s*.26,.50,z),'#9aa0a5'],[Y(.09,.05,'x',s*.26,.09,z,14),'#17181a'])}L.push([B(0,.79,0,.56,.09,1.86),'#d9702a'],[B(0,.86,.72,.44,.08,.34),'#f2f2ee']);
 const M=k=>{const q=new THREE.Mesh(mergeGeo(k),m);q.castShadow=true;q.frustumCulled=false;g.add(q);return q};M(L);g.pac=M([[E(0,.96,.72,.085,.10,.115),'#d9a883'],[E(0,.99,.79,.09,.095,.09),'#5a4a3c'],[E(0,.93,.18,.23,.13,.50),'#e9ecec'],[E(0,.91,-.45,.19,.10,.48),'#cfe0ea'],[E(0,.93,-.86,.13,.13,.07),'#cfe0ea'],[B(0,1.0,.22,.50,.03,.09),'#2b2f36'],[B(0,.98,-.35,.46,.03,.08),'#2b2f36']]);g.pac.visible=pac;scene.add(g);return g}
function upuUsa(o){let b=null,bd=1e9;const L=new Set();for(let i=0;i<24;i++)for(const r of[4,12,22,32]){const t=i/24*6.2832,h=inBuilding({x:LOC.upu.x+Math.sin(t)*r,z:LOC.upu.z+Math.cos(t)*r});if(h)L.add(h)}const B=piedici(LOC.upu,o,30);for(const h of L)h.r.forEach((p,i)=>{const q=h.r[(i+1)%h.r.length],l=Math.hypot(q.x-p.x,q.z-p.z);if(l<3)return;for(let u=1.4;u<l-1.3;u+=1.2){const c={x:p.x+(q.x-p.x)*u/l,z:p.z+(q.z-p.z)*u/l},nx=(q.z-p.z)/l,nz=-(q.x-p.x)/l;for(const s of[1,-1]){const w={x:c.x+nx*s*.7,z:c.z+nz*s*.7};if(inBuilding(w)||B(w.x+nx*s*.4,w.z+nz*s*.4))continue;const d=Math.hypot(w.x-LOC.upu.x,w.z-LOC.upu.z)+Math.hypot(w.x-o.x,w.z-o.z)*.6;if(d<bd){bd=d;b={...w,ix:c.x-nx*s*1.2,iz:c.z-nz*s*1.2}}}}});return b}
function salGata(o){const S=o.sc;if(S){for(const p of S.om)actGone(p);if(S.g)lasa(S.g);o.sc=null}}
/* întoarce true cât timp ambulanța nu mai e în misiune cu sirena */
function pacStep(o,dt){
 if(o.lin){o.bl=o.br=0;if(o.ps>o.P.len-7&&o.v<.5&&(o.sta=(o.sta||0)+dt)>4&&Math.hypot(o.x-car.x,o.z-car.z)>45||Math.hypot(o.x-car.x,o.z-car.z)>420){const i=npc.indexOf(o);if(i>=0)npc.splice(i,1)}return true}
 if(o.sal!=='amb'||!o.upu||o.v>.3||o.ps<o.P.len-9.5)return false;if(!o.sc){o.sc={k:0,t:0,om:[],g:null};siren2(null);SAL.near=0}
 const S=o.sc;S.t+=dt;o.v=0;o.bl=o.br=1;const D=Math.hypot(o.x-car.x,o.z-car.z);if(D>260){salGata(o);return pleacaBaza(o)}
 const sp=z=>toWorld(o,{x:0,z:-o.t.hl-z}),pune=(p,q,a,v,d)=>{p.x=q.x;p.z=q.z;p.a+=wrap(a-p.a)*Math.min(1,d*9);p.man=v};
 if(S.k===0&&S.t>1.2){S.k=1;S.usa=upuUsa(o);for(const s of[1,-1]){const q=toWorld(o,{x:s*(o.t.hw+.5),z:1.1}),p=actor(q.x,q.z,o.a+s*1.57,ACCL.amb(),{v:1.8,mod:0,nof:1});p.path=[toWorld(o,{x:s*(o.t.hw+.5),z:-o.t.hl-.3}),toWorld(o,{x:s*.55,z:-o.t.hl-.75})];p.cb=()=>{S.n=(S.n||0)+1;p.look=o};S.om.push(p)}if(D<90)note('Ambulanța a ajuns la spital')}
 if(S.k===1&&(S.n===2||S.t>14)){S.k=2;S.t=0;S.g=targaG(true);for(const p of S.om)p.do='targa'}
 if(S.k===2){const k=sat(S.t/2.2),q=sp(-.9+2.2*k);S.g.position.set(q.x,G(q.x,q.z)+.16*(1-k)+.02,q.z);S.g.rotation.y=o.a;if(k>=1){S.t=0;const u=S.usa,a=sp(1.3);if(!u){salGata(o);return pleacaBaza(o)}S.P=mkPath([a,...drumPas(a,u),{x:u.ix,z:u.iz}]);S.s=0;S.k=3;for(const p of S.om){p.path=[];p.look=null;p.cb=null}}}
 if(S.k===3||S.k===5){const dus=S.k===3,L=S.P.len;S.s=clamp(S.s+(dus?1:-1)*1.45*dt,0,L);const q=pos(S.P,S.s),dr=dus?1:-1,a=Math.atan2(q.dx*dr,q.dz*dr);S.ga=S.ga===undefined?a:S.ga+wrap(a-S.ga)*Math.min(1,dt*3);const gx=Math.sin(S.ga),gz=Math.cos(S.ga);S.g.visible=S.s<L-.9;S.g.position.set(q.x,G(q.x,q.z)+(onRoad(q,0)?.02:.13),q.z);S.g.rotation.y=S.ga;S.om.forEach((p,i)=>{const e=i?-1.32:1.32;pune(p,{x:q.x+gx*e,z:q.z+gz*e},S.ga,1.45,dt)});
  if(dus&&S.s>=L){S.k=4;S.t=0;S.g.pac.visible=false;S.g.visible=false;for(const p of S.om){p.x=S.usa.ix;p.z=S.usa.iz;p.man=0;p.hid=1}}
  if(!dus&&S.s<=0){S.k=6;S.t=0;for(const p of S.om)p.man=undefined}}
 if(S.k===4&&S.t>9){S.k=5;S.ga=undefined;for(const p of S.om)p.hid=0}
 if(S.k===6){const k=sat(S.t/2),q=sp(1.3-2.2*k);S.g.position.set(q.x,G(q.x,q.z)+.16*k,q.z);S.g.rotation.y=o.a;if(k>=1){lasa(S.g);S.g=null;S.k=7;S.t=0;S.n=0;S.om.forEach((p,i)=>{const s=i?-1:1;p.do=null;p.path=[toWorld(o,{x:s*(o.t.hw+.5),z:-o.t.hl-.2}),toWorld(o,{x:s*(o.t.hw+.45),z:1.1})];p.cb=()=>{S.n++;actGone(p)}})}}
 if(S.k===7&&(S.n===2||S.t>12)){salGata(o);return pleacaBaza(o)}
 return true}
function pleacaBaza(o){const r=findRoute(o,undefined,LOC.amb);o.bl=o.br=0;o.lin=1;o.sta=0;if(r){const P=[{x:o.x,z:o.z},...r.P.pts];o.P=mkPath(P);o.ps=0;if(Math.hypot(o.x-car.x,o.z-car.z)<120)note('Ambulanța pleacă la stația de salvare')}return true}
/* ================= SUPRAFAȚA LATERALĂ A UNUI MODEL =================
   Cât de departe de mijloc e tabla la fiecare înălțime și lungime; pentru inscripții și geamuri lipite de caroserie. */
const FATA={};function fataX(ty){if(FATA[ty])return FATA[ty];const t=VT[ty],n=[210,80],z0=-t.hl-.05,dz=(2*t.hl+.1)/n[0],dy=2.3/n[1],A=new Float32Array(n[0]*n[1]).fill(NaN);if(t.real){const g=realGeo(t,'near'),P=g.attributes.position.array,I=g.index.array;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;if(P[a]<=0||P[b]<=0||P[c]<=0)continue;const u=[P[a+2],P[b+2],P[c+2]].map(v=>(v-z0)/dz),v=[P[a+1],P[b+1],P[c+1]].map(y=>y/dy),x=[P[a],P[b],P[c]],D=(u[1]-u[0])*(v[2]-v[0])-(u[2]-u[0])*(v[1]-v[0]);if(Math.abs(D)<1e-7)continue;
   for(let j=Math.max(0,Math.ceil(Math.min(...v)-.5));j<=Math.min(n[1]-1,Math.floor(Math.max(...v)-.5));j++)for(let k=Math.max(0,Math.ceil(Math.min(...u)-.5));k<=Math.min(n[0]-1,Math.floor(Math.max(...u)-.5));k++){const px=k+.5,py=j+.5,s=((px-u[0])*(v[2]-v[0])-(u[2]-u[0])*(py-v[0]))/D,q=((u[1]-u[0])*(py-v[0])-(px-u[0])*(v[1]-v[0]))/D;if(s<-.001||q<-.001||s+q>1.001)continue;const X=x[0]+(x[1]-x[0])*s+(x[2]-x[0])*q,o=j*n[0]+k;if(!(A[o]>=X))A[o]=X}}g.dispose()}
 return FATA[ty]=(y,z)=>{const k=Math.floor((z-z0)/dz),j=Math.floor(y/dy);return k<0||j<0||k>=n[0]||j>=n[1]?NaN:A[j*n[0]+k]}}
/* ================= MICROBUZUL ȘCOLAR, DE APROAPE =================
   Caroseria are ferestre tăiate cu adevărat, geam prin care se vede, banchete și copii așezați. De departe rămâne desenul simplu. */
const BGF=[[-2.02,-1.46],[-1.38,-.82],[-.74,-.18],[-.10,.34]];
const BUSM={s:null};
function busKit(){if(BUSM.s===scene&&BUSM.src===vehMesh[REAL.hiace])return BUSM;const ty=REAL.hiace,t=VT[ty],src=vehMesh[ty],g=new THREE.BufferGeometry();for(const k in src.geometry.attributes){const a=src.geometry.attributes[k];if(!a.isInstancedBufferAttribute)g.setAttribute(k,a)}g.setIndex(src.geometry.index);for(const k of['dent','st'])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(4),4));g.setAttribute('pn',new THREE.InstancedBufferAttribute(new Float32Array(1),1));
 const m=vehMaterial(t),f=m.onBeforeCompile,c=m.customProgramCacheKey(),W=BGF.map(([a,b])=>`(z>${a.toFixed(3)}&&z<${b.toFixed(3)})`).join('||');m.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('bool gl=K==3.;',`bool gl=K==3.;if(abs(vO.x)>.45&&y>1.17&&y<1.62&&(${W}))discard;`).replace(/\}\s*$/,'if(!gl_FrontFacing)gl_FragColor.rgb=gl_FragColor.rgb*.18+vec3(.04);}')};m.customProgramCacheKey=()=>c+'bus';
 const b=new THREE.InstancedMesh(g,m,1);b.setColorAt(0,new THREE.Color(1,1,1));b.frustumCulled=false;b.castShadow=true;b.visible=false;scene.add(b);
 // interiorul: podea, banchete, copii
 const G0=new THREE.Group(),B=(x,y,z,a,h,d)=>{const q=new THREE.BoxGeometry(a,h,d);q.translate(x,y,z);return q},L=[[B(0,.62,-.75,1.36,.05,3.1),'#3b3e42'],[B(0,1.0,-2.28,1.36,.8,.05),'#55585c']];const K0=['#3f5f9a','#a8403a','#4a7a52','#c9a23a','#7a4a86','#3a7a8a','#c4683a','#5a5f66'],rnZ=[.10,-.55,-1.20,-1.85];
 rnZ.forEach(z=>{for(const s of[1,-1]){L.push([B(s*.36,.80,z+.02,.56,.12,.42),'#2b4a86'],[B(s*.36,1.08,z-.22,.56,.52,.09),'#345695']);}});const mt=atm(new THREE.MeshLambertMaterial({vertexColors:true}),'veh'),inn=new THREE.Mesh(mergeGeo(L),mt);inn.frustumCulled=false;G0.add(inn);
 let n=0;rnZ.forEach((z,i)=>{for(const x of[.50,-.50,.22]){if((i*3+(x>0?x>.4?0:2:1)*5)%7===3)continue;const k=n++,q=seated(0,0,0,{k:'c',skin:C(SKIN[k%SKIN.length]),hair:C(HAIR[(k*3)%4]),top:C(K0[k%K0.length]),leg:C(PANTS[k%PANTS.length]),iS:[0,1.93,(k*.37)%1,k%4]});const me=q.children[0],a=me.geometry.attributes.position.array;let hi=0;for(let j=1;j<a.length;j+=3)hi=Math.max(hi,a[j]);const s=.80;q.scale.set(s,s,s);q.position.set(x,1.50+(k%3)*.035-(hi+me.position.y)*s,z+.12);q.rotation.y=(k%5-2)*.13;G0.add(q)}});
 // geamurile: o foaie de sticlă fumurie și peste ea banda neagră, cu deschideri rotunjite
 const fx=fataX(ty),nu=54,nv=8,z0=-2.10,z1=.43,y0=1.10,y1=1.69,foaie=(ies)=>{const P=[],U=[],I=[];for(const s of[1,-1]){const X=new Float32Array((nu+1)*(nv+1)),o=P.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const z=z0+(z1-z0)*i/nu,y=y0+(y1-y0)*j/nv;let x=0;for(const e of[-.06,-.03,0,.03,.06])for(const d of[-.07,-.035,0,.035,.07]){const v=fx(y+e,z+d);if(v>x)x=v}X[i*(nv+1)+j]=x||t.hw-.08}
  // netezire: rosturile din caroserie nu se văd în sticlă
  for(let r=0;r<5;r++)for(let i=1;i<nu;i++)for(let j=0;j<=nv;j++){const k=i*(nv+1)+j;X[k]=Math.max(X[k]-.002,(X[k-nv-1]+X[k+nv+1])/2)}
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){P.push(s*(X[i*(nv+1)+j]+ies),y0+(y1-y0)*j/nv,z0+(z1-z0)*i/nu);U.push(s>0?1-i/nu:i/nu,j/nv)}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=o+i*(nv+1)+j,c=a+nv+1;I.push(...(s>0?[a,a+1,c,c,a+1,c+1]:[a,c,a+1,c,c+1,a+1]))}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
 // pe partea dreaptă imaginea e în oglindă, deci geamurile se desenează la fel pe ambele fețe: de la bot spre spate
 const T=tex(2048,480,q=>{const X=z=>(z1-z)/(z1-z0)*2048,Y=y=>(y1-y)/(y1-y0)*480,R=(a,b,c,d,r)=>{q.beginPath();q.moveTo(a+r,b);q.arcTo(c,b,c,d,r);q.arcTo(c,d,a,d,r);q.arcTo(a,d,a,b,r);q.arcTo(a,b,c,b,r);q.closePath()};q.clearRect(0,0,2048,480);q.fillStyle='#0e1012';R(6,Y(1.668),2042,Y(1.122),46);q.fill();
  for(const[a,b]of BGF){q.globalCompositeOperation='destination-out';R(X(b)+8,Y(1.607),X(a)-8,Y(1.183),34);q.fill();q.globalCompositeOperation='source-over';q.strokeStyle='#33383d';q.lineWidth=5;R(X(b)+8,Y(1.607),X(a)-8,Y(1.183),34);q.stroke();
   q.strokeStyle='#0e1012';q.lineWidth=9;q.beginPath();q.moveTo(X(b)+10,Y(1.49));q.lineTo(X(a)-10,Y(1.49));q.stroke()}});
 const gl=new THREE.Mesh(foaie(-.012),atm(new THREE.MeshPhongMaterial({color:C('#18242c'),transparent:true,opacity:.50,shininess:140,specular:0x9fb4c0,side:THREE.DoubleSide,depthWrite:false}),'veh')),ra=new THREE.Mesh(foaie(.007),atm(new THREE.MeshPhongMaterial({map:T,alphaTest:.5,shininess:90,specular:0x4a5560,side:THREE.DoubleSide}),'veh'));for(const m of[gl,ra]){m.frustumCulled=false;G0.add(m)}gl.renderOrder=3;
 G0.matrixAutoUpdate=false;G0.visible=false;scene.add(G0);return Object.assign(BUSM,{s:scene,src,b,G0})}
function busAprope(o,M,blink){const K=busKit();K.b.setMatrixAt(0,M);K.b.setColorAt(0,o.col);K.b.visible=K.G0.visible=true;K.b.instanceMatrix.needsUpdate=K.b.instanceColor.needsUpdate=true;K.G0.matrix.copy(M);K.G0.matrixWorldNeedsUpdate=true;const g=K.b.geometry.attributes;g.dent.setXYZW(0,...o.dent);g.pn.setX(0,polE(o)?127:o.pn);g.st.setXYZW(0,o.brake,o.bl*blink,o.br*blink,o.on);g.dent.needsUpdate=g.pn.needsUpdate=g.st.needsUpdate=true;BUSM.on=1;return true}
/* microbuzul școlar are geamuri pe toată lungimea, cu elevi înăuntru */
function busGeam(){const ty=REAL.hiace,f=fataX(ty),t=VT[ty],P=[],U=[],I=[],nu=60,nv=8,z0=-2.12,z1=.52,y0=1.15,y1=1.64;for(const s of[1,-1]){const o=P.length/3,X=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const z=z0+(z1-z0)*i/nu,y=y0+(y1-y0)*j/nv;let x=0;for(const a of[-.05,0,.05])for(const b of[-.05,0,.05]){const e=f(y+a,z+b);if(e>x)x=e}X.push(x||t.hw-.06)}for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){P.push(s*(X[i*(nv+1)+j]+.012),y0+(y1-y0)*j/nv,z0+(z1-z0)*i/nu);U.push(s>0?1-i/nu:i/nu,j/nv)}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=o+i*(nv+1)+j,c=a+nv+1;I.push(...(s>0?[a,a+1,c,c,a+1,c+1]:[a,c,a+1,c,c+1,a+1]))}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const T=tex(1024,226,q=>{q.fillStyle='#e9ab08';q.fillRect(0,0,1024,226);for(let i=0;i<4;i++){const x=14+i*252,w=240;q.fillStyle='#14181c';q.beginPath();q.moveTo(x+22,12);q.arcTo(x+w,12,x+w,214,22);q.arcTo(x+w,214,x,214,22);q.arcTo(x,214,x,12,22);q.arcTo(x,12,x+w,12,22);q.fill();const G1=q.createLinearGradient(0,16,0,210);G1.addColorStop(0,'#5d7686');G1.addColorStop(.5,'#2b3740');G1.addColorStop(1,'#1a2127');q.fillStyle=G1;q.fillRect(x+10,22,w-20,182);
   q.fillStyle='rgba(18,28,36,.42)';q.fillRect(x+10,22,w-20,182);q.fillStyle='rgba(190,215,230,.13)';q.beginPath();q.moveTo(x+30,22);q.lineTo(x+92,22);q.lineTo(x+44,204);q.lineTo(x+10,204);q.lineTo(x+10,90);q.fill();q.fillStyle='#14181c';q.fillRect(x+w/2-3,22,6,64);q.fillRect(x+10,84,w-20,5)}});
 const m=new THREE.Mesh(g,atm(new THREE.MeshLambertMaterial({map:T,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),'veh'));m.frustumCulled=false;return m}
/* ---------- măsurătoare scurtă: ce costă cel mai mult pe placa video a acestui calculator ---------- */
async function proba(){const gl=renderer.getContext(),px=new Uint8Array(4),R=resNow,T=(n)=>{let b=1e9;for(let i=0;i<(n||3);i++){const a=performance.now();renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);b=Math.min(b,performance.now()-a)}return b},O=[];
 const fara=(n,L)=>{const V=L.filter(o=>o&&o.visible);for(const o of V)o.visible=false;O.push(n+' '+T(2).toFixed(0));for(const o of V)o.visible=true};const t1=T(1);if(t1>260)return jr('Proba plăcii video: un cadru durează '+Math.round(t1)+' ms');const tot=T(4);O.push('tot '+tot.toFixed(0));await pauza();
 fara('fără mașini',[...vehAll,carMesh]);fara('fără copaci și tufe',scene.children.filter(o=>o.isInstancedMesh&&o.material&&/leaf/.test(o.material.userData&&o.material.userData.k||'')));await pauza();
 const su=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;O.push('umbre oprite '+T(2).toFixed(0));renderer.shadowMap.autoUpdate=su;
 renderer.setPixelRatio(R*.5);renderer.setSize(innerWidth,innerHeight);T(1);O.push('la jumătate din rezoluție '+T(2).toFixed(0));renderer.setPixelRatio(R);renderer.setSize(innerWidth,innerHeight);await pauza();
 jr('Proba plăcii video, ms pe cadru la '+Math.round(innerWidth*R)+'×'+Math.round(innerHeight*R)+': '+O.join(', '));
 // o rezoluție care ține 30 de cadre, din prima
 if(opts.gauto&&tot>27){const j=parseFloat(/jumătate din rezoluție (\d+)/.exec(O.join(' '))[1]),pf=Math.max(0,(tot-j)/.75),b=tot-pf,k=clamp(Math.sqrt(Math.max(.01,(27-b)/Math.max(1,pf))),.6,1);setRes(Math.max(.6,R*k));T(1);jr('Pornește la '+Math.round(resNow*100)+'% din rezoluție')}}
/* ---------- oglinda: se desenează într-un colț al imaginii, înaintea cadrului, și se copiază răsturnată ---------- */
const accMv=()=>{for(const A of ACC.L)if(A.mv)return A.mv;return null};
const OGL={n:0,on:0};
function oglinda(){const o=OGL,who=car&&!car.sink&&!GAR.on&&!ED.on&&running&&((SAL.v&&SAL.near&&SAL.v)||accMv()||(COP.st!=='calm'&&COP.st!=='pay'&&cops().find(q=>q.chase&&toLocal(car,q).z<-3&&Math.hypot(q.x-car.x,q.z-car.z)<90)));o.on=who?Math.min(1,o.on+.08):Math.max(0,o.on-.05);const e=$('ogl');if(o.on<=0||opts.gp==='eco'){if(!e.hidden)e.hidden=true;return}e.hidden=false;e.style.opacity=o.on;if(o.n++%(cap30()?4:3))return;
 const W=384,H=112,k=resNow,vw=Math.min(innerWidth,W/k),vh=vw*H/W;if(!o.cam){o.cam=new THREE.PerspectiveCamera(24,W/H,.5,4000);o.c=e.getContext('2d')}
 const p=toWorld(car,{x:0,z:-1.7}),q=toWorld(car,{x:0,z:-20});o.cam.position.set(p.x,car.gy+1.35,p.z);o.cam.lookAt(q.x,G(q.x,q.z)+1.0,q.z);const su=renderer.shadowMap.autoUpdate,cv=carMesh.visible,vp=o.vp||(o.vp=new THREE.Vector4()),sp=skyDome.position.clone();renderer.getViewport(vp);renderer.shadowMap.autoUpdate=false;carMesh.visible=false;skyDome.position.copy(o.cam.position);renderer.setViewport(0,0,vw,vh);renderer.setScissor(0,0,vw,vh);renderer.setScissorTest(true);
 desen(scene,o.cam);const c=renderer.domElement,ph=Math.floor(vh*k),pw=Math.floor(vw*k);o.c.setTransform(-1,0,0,1,W,0);o.c.drawImage(c,0,c.height-ph,pw,ph,0,0,W,H);renderer.setScissorTest(false);renderer.setViewport(vp);skyDome.position.copy(sp);carMesh.visible=cv;renderer.shadowMap.autoUpdate=su}
/* ================= ACCIDENTE CU URMĂRI =================
   După o ciocnire serioasă, mașina lovită rămâne pe loc cu avariile pornite, șoferul coboară și sună la 112, iar echipajele vin la ea chiar dacă jucătorul pleacă.
   gr: 1 = poliția, 2 = și salvarea, 3 = și pompierii. */
const ACC={a:null,L:[],g:{},am:null};
const ACCL={amb:()=>({skin:C('#e0b08c'),top:C('#c8401c'),leg:C('#b23817'),hair:C('#2a1c12'),iS:[4,1.93,.3,0],k:'m'}),fire:()=>({skin:C('#e0b08c'),top:C('#1d2126'),leg:C('#1d2126'),hair:C('#1a1a1a'),iS:[4,1.93,.9,0],k:'m'})};
function accLiber(){ACC.g={};ACC.a=null;ACC.L=[];ACC.am=null}
function accGata(){const A=ACC.a;if(!A)return;for(const p of A.om)actGone(p);for(const u of A.u){if(u===SAL.v)continue;const i=npc.indexOf(u);if(i>=0)npc.splice(i,1)}if(A.con)scene.remove(A.con);if(A.ob&&A.ol&&A.ol.ob){A.ol.ob=A.ol.ob.filter(b=>b!==A.ob);if(!A.ol.ob.length)A.ol.ob=null}if(A.o){A.o.acc=0;A.o.bl=A.o.br=0}for(const k in ACC.g)ACC.g[k].visible=false;ACC.L=ACC.L.filter(q=>q!==A);ACC.a=null}
/* o este mașina lovită; fără ea, echipajele vin la mașina jucătorului */
function accNou(o,v){if(!net||!GEO||!REAL.ok||opts.rules||MOD.k==='cursa'||!car||o&&(o.cop||o.cp||o.sal||o.pz||o.acu||o.rival||o.robot||o.anm||o.tel||o.elv))return;const gr=v>13?3:v>8?2:1,w=o||car,A=ACC.L.find(q=>o&&o===q.o||Math.hypot(w.x-q.x,w.z-q.z)<30);if(A){if(gr>A.gr&&A.st<2){if(A.cer)A.cer.push(...['amb'].slice(A.gr-1,gr-1));A.gr=gr}return}
 // cel mult trei deodată: cel mai vechi, dacă nu se mai vede, se încheie
 if(ACC.L.length>2){const z=ACC.L.find(q=>Math.hypot(q.x-car.x,q.z-car.z)>70);if(!z)return;ACC.a=z;accGata()}
 const N=ACC.a={o,x:o?o.x:car.x,z:o?o.z:car.z,gr,t:0,u:[],om:[],st:0,stat:0,fug:0,v};ACC.L.push(N);rapAcc();if(o){o.acc=1;o.bl=o.br=1;o.on=1}N.eu=car;ACC.am=null}
function accPune(A){const o=A.o;if(!o)return;A.x=o.x;A.z=o.z;const s=onRoad(toWorld(o,{x:o.t.hw+1.2,z:0}),-.4)?-1:1,q=toWorld(o,{x:s*(o.t.hw+.9),z:.3}),p=actor(q.x,q.z,o.a+s*Math.PI/2,null,{do:'telefon',mod:0,h:.95+Math.random()*.1});p.look=null;A.om.push(p);A.sof=p;
 // conurile și ocolirea celorlalte mașini
 const g=A.con=new THREE.Group(),m=atm(new THREE.MeshLambertMaterial({vertexColors:true}),'n');for(const[x,z]of[[-1.3,-4.2],[0,-6],[1.3,-4.2]]){const w=toWorld(o,{x,z}),c=new THREE.Mesh(noiShapes().con,m);c.position.set(w.x,G(w.x,w.z)+surface(w).h,w.z);c.castShadow=true;g.add(c)}scene.add(g);
 let b=4.2,l0=null,s0=0;for(const l of net.lanes){if(!nearBox(l,o,5))continue;for(let u=0;u<=l.len;u+=.8){const p1=pos(l,u),e=Math.hypot(p1.x-o.x,p1.z-o.z);if(e<b){b=e;l0=l;s0=u}}}
 if(l0){const p1=pos(l0,s0),lat=(o.x-p1.x)*p1.dz-(o.z-p1.z)*p1.dx;A.ob={s:s0,hl:o.t.hl+1,off:lat+o.t.hw+1.15,o};(l0.ob=l0.ob||[]).push(A.ob);A.ol=l0}
 }
/* oamenii din jur vin pe trotuar, se uită, filmează, vorbesc */
function lume(A){const o=A.o||A.eu;let wk=null,s0=0,b=17;for(const w of net.walks){if(!nearBox(w,o,17))continue;for(let u=0;u<=w.len;u+=1){const q=pos(w,u),d=Math.hypot(q.x-o.x,q.z-o.z);if(d<b){b=d;wk=w;s0=u}}}A.lm=[];if(!wk||!opts.pdens)return;const N=Math.max(1,Math.round([0,3,5,7,9][opts.pdens]*oraK(0))),pe=()=>{const n=A.lm.length;return clamp(s0+(n%2?1:-1)*(1.3+Math.ceil(n/2)*.95),0,wk.len)},ia=p=>{p.st='corner';p.to={wk,s:pe(),dir:p.dir||1};p.v=1.75+Math.random()*.4;p.side=0;p.do=null;p.hd=0;p.stA=0;A.lm.push(p)};
 for(const p of peds)if(A.lm.length<N&&!p.act&&!p.dog&&(p.st==='walk'||p.st==='stat')&&p.w===wk&&Math.abs(p.s-s0)<70)ia(p);
 for(let i=0;i<14&&A.lm.length<N;i++){const n0=peds.length;spawnPed(true);if(peds.length===n0)break;const p=peds[n0],u=s0+(i%2?1:-1)*(26+Math.random()*30);while(peds.length>n0+1)peds.pop();const q=pos(wk,clamp(u,0,wk.len)),f=(q.x-camera.position.x)*Math.sin(camA)+(q.z-camera.position.z)*Math.cos(camA);if(f>0&&Math.hypot(q.x-car.x,q.z-car.z)<24||Math.hypot(q.x-o.x,q.z-o.z)<9){peds.splice(n0,1);continue}p.w=wk;p.s=clamp(u,0,wk.len);p.x=q.x;p.z=q.z;p.st='walk';p.per=null;ia(p)}}
function lumeStep(A){if(!A.lm)return;const o=A.o||A.eu;for(const p of A.lm)if(!p.stA&&p.st==='walk'){p.stA=1;p.st='stat';p.do0=null;p.look={x:A.x,z:A.z};p.t0=(A.st<2?26:6)+Math.random()*30;p.v=1.1+Math.random()*.3;p.do=['poza','bratele','vorba','telefon','poza',null][Math.random()*6|0]}}
/* echipajul pornește din baza lui; drumul lung se scurtează, ca să ajungă în cel mult un minut */
function accEchipaj(k){const A=ACC.a,base=k==='amb'?LOC.amb:LOC.pol,ai=k==='amb'&&alee0(LOC.amb)||[base],B0=ai[ai.length-1],T={x:A.x,z:A.z};let P=null;if(k!=='fire'){const r=findRoute(B0,undefined,T);if(r)P=mkPath([...ai.slice(0,-1),...r.P.pts].filter((q,i,L)=>!i||Math.hypot(q.x-L[i-1].x,q.z-L[i-1].z)>.3))}
 else for(let i=0;i<30&&!P;i++){const l=net.lanes[Math.random()*net.lanes.length|0],q=pos(l,l.len/2),d=Math.hypot(q.x-T.x,q.z-T.z);if(l.c<2||d<350||d>900)continue;const r=findRoute(q,undefined,T);if(r&&r.P.len<1300)P=r.P}
 if(!P||P.len<20)return null;let ps=Math.max(0,P.len-(k==='fire'?620:k==='amb'?470:410));for(let i=0;i<8;i++){const q=pos(P,ps);if(ps<=0||Math.hypot(q.x-car.x,q.z-car.z)>130||!sees(q,130))break;ps=Math.max(0,ps-90)}
 const q=pos(P,ps),ty=k==='pol'?REAL.logan:REAL.hiace,o=Object.assign(newVeh(q.x,q.z,Math.atan2(q.dx,q.dz),ty),{acu:k,own:k==='fire',taxi:0,col:C('#eceeef'),drv:accDrive,path:PD,P,ps,s:0,v:ps?12:0,id:Math.random(),on:1,stop:{pol:9.5,amb:18,fire:29}[k]});if(k==='fire')o.t=FIRE;o.A=A;npc.push(o);A.u.push(o);return o}
function accDrive(o,dt){const A=o.A;if(o.pleaca){if(o.ps>o.P.len-6){o.v=Math.max(0,o.v-6*dt);return}drive(o,dt,13,.9,2.6);return}if(o.sosit||!A){o.v=Math.max(0,o.v-8*dt);return}
 const d=Math.hypot(o.x-A.x,o.z-A.z),rem=Math.min(o.P.len-o.ps-o.stop,d<45?d-o.stop:1e9);if(rem<1.2){o.v=Math.max(0,o.v-9*dt);if(o.v<.2){o.v=0;o.sosit=1;o.ts=0}return}drive(o,dt,Math.min(o.acu==='fire'?16:19,Math.sqrt(5.5*Math.max(.4,rem))),o.acu==='fire'?.75:1,3.8);
 const s=Math.sin(o.a),c=Math.cos(o.a);for(const m of npc){if(m===o||m.free||m.drv||m.av)continue;const dx=m.x-o.x,dz=m.z-o.z,f=dx*s+dz*c,la=dx*c-dz*s;if(Math.abs(la)<7&&f>-2&&f<45&&Math.abs(Math.cos(m.a-o.a))>.5)m.give=Math.max(m.give||0,1.1)}
 o.st0=o.v<.5?(o.st0||0)+dt:0;if(o.st0>9&&d<70){o.sosit=1;o.ts=0}}
/* cine coboară și ce face */
function accCoboara(u){const A=ACC.a,T=A.sof||{x:A.x,z:A.z},add=(x,z,L,fa)=>{const q=toWorld(u,{x,z}),p=actor(q.x,q.z,u.a,L,{v:2.2,mod:0});const g={x:T.x+(q.x-T.x)*.0,z:T.z},dx=q.x-T.x,dz=q.z-T.z,d=Math.hypot(dx,dz)||1,k=fa.d||1;g.x=T.x+dx/d*k+(fa.l||0)*dz/d;g.z=T.z+dz/d*k-(fa.l||0)*dx/d;{const l=locOm(T,q,Math.max(1,k),A.loc=A.loc||[]);if(l){g.x=l.x;g.z=l.z;A.loc.push(l)}}p.path=[g];p.cb=()=>{p.look=T;p.do=fa.do||null};A.om.push(p);return p};
 if(u.acu==='pol'){const p=add(u.t.hw+.6,.3,COPL(),{d:1.3,do:'vorba'});p.cop=1}
 else if(u.acu==='amb'){add(u.t.hw+.6,.8,ACCL.amb(),{d:.9,l:.4,do:'apleaca'});add(-u.t.hw-.6,.8,ACCL.amb(),{d:1.2,l:-.7,do:'cutie'})}
 else{const o=A.o||A.eu,q=toWorld(o,{x:-2.6,z:(o.t?o.t.hl:2.2)+1.6});for(const x of[1,-1]){const e=toWorld(u,{x:x*1.9,z:2.4}),p=actor(e.x,e.z,u.a,ACCL.fire(),{v:2.5,mod:0});p.path=[{x:q.x+x*.8,z:q.z}];p.cb=()=>{p.look=o;p.do=x>0?'mana':'bratele';if(x>0)A.stinge=1};A.om.push(p)}}}
function accStep(dt){accAmiabil(dt);for(const A of ACC.L.slice()){ACC.a=A;accUnul(A,dt)}ACC.a=ACC.L[ACC.L.length-1]||null;
 // sirena se aude de la cel mai apropiat echipaj aflat pe drum
 if(!SAL.v||SAL.v.sc||SAL.v.lin){let mv=null,md=260;for(const A of ACC.L)for(const u of A.u)if(!u.sosit&&!u.pleaca){const d=Math.hypot(u.x-car.x,u.z-car.z);if(d<md){md=d;mv=u}}if(mv){siren2(mv.acu==='fire'?'fire':'amb');if(sir2)sir2.g.gain.setTargetAtTime(running?.20/(1+Math.pow(md/42,1.7)):0,au.x.currentTime,.15)}else if(!SAL.f)siren2(null)}}
function accUnul(A,dt){A.t+=dt;const o=A.o,D=Math.hypot(A.x-car.x,A.z-car.z),v=Math.hypot(car.vx,car.vz);if(D>900||MOD.k==='cursa'||opts.rules||o&&npc.indexOf(o)<0&&parked.indexOf(o)<0)return accGata();
 if(!A.pus&&A.t>1.6&&(!o||!o.free||Math.hypot(o.f0.vx,o.f0.vz)<.3)){A.pus=1;if(o)accPune(A);else{A.x=car.x;A.z=car.z}}
 if(!A.pus)return;if(!A.lm)lume(A);else lumeStep(A);if(o&&Math.hypot(o.x-A.x,o.z-A.z)>1){A.x=o.x;A.z=o.z}
 // fum din motor până vin pompierii
 if(A.gr>2&&o&&A.t<26&&Math.random()<dt*14&&D<220){const e=toWorld(o,{x:(Math.random()-.5)*.6,z:o.t.hl-.7});puff(e.x,.9,e.z,.4+Math.random()*.4,[.28,.28,.28],2)}
 if(A.stinge&&A.stat<1){A.stat+=dt/9;const e=toWorld(o||A.eu,{x:-1.6+Math.random()*1.4,z:(o?o.t.hl:2)+.6-Math.random()*1.2});if(Math.random()<dt*30)puff(e.x,.8,e.z,.35,[.9,.93,.95],.9)}
 if(A.st===0&&A.t>5){A.st=1;note('Cineva a sunat la 112');A.cer=['pol',...(A.gr>1?['amb']:[])]}
 if(A.st===1&&A.cer.length&&(A.nx=(A.nx||0)-dt)<=0){A.nx=2.2;accEchipaj(A.cer.shift())}
 // jucătorul pleacă de la locul accidentului
 if(o&&!A.fug&&D>75&&A.t>4){A.fug=1;if(opts.pol)note('Martorii au notat numărul mașinii')}
 let mv=null,md=1e9;for(const u of A.u){const d=Math.hypot(u.x-car.x,u.z-car.z);if(!u.sosit&&d<md){md=d;mv=u}if(u.sosit){u.ts+=dt;if(!u.jos&&u.ts>1){u.jos=1;accCoboara(u)}}}
 A.mv=mv&&toLocal(car,mv).z<-1&&md<65&&Math.cos(mv.a-car.a)>.4&&sees(mv,65)?mv:null;
 // polițistul ajuns la fața locului se ocupă și de jucător
 const P=A.u.find(u=>u.acu==='pol');if((P&&P.sosit&&P.ts>3||A.fug&&A.t>12)&&!A.judec&&opts.pol&&COP.st==='calm'){A.judec=1;if(!A.fug&&D<30&&v<1.5&&!car.sink){COP.list=[{t:'Producerea unui accident de circulație',p:A.gr>1?9:6}];P.cop=1;P.chase=1;P.loc=0;P.acu0='pol';COP.ct=false;copWalk(false);P.chase=0}
   else if(A.fug||D>30){const h=hqCop();if(h){h.hq=0;const s=copSpot(110,260);if(s){h.x=s.x;h.z=s.z;h.a=Math.atan2(s.dx,s.dz)}COP.list=[{t:'Producerea unui accident de circulație',p:6},{t:'Părăsirea locului accidentului',p:9}];COP.st='stop';COP.t=0;COP.near=0;COP.hid=-45;COP.vis=false;chase(h);siren(true);note('Un echipaj merge la accident, altul caută mașina')}}}
 // după ce toți și-au terminat treaba, pleacă
 if(A.st===1&&!A.cer.length&&A.u.length&&A.u.every(u=>u.sosit)&&A.u.every(u=>u.ts>(A.gr>1?24:16))&&COP.st!=='walk'&&COP.st!=='pay'){A.st=2;A.t2=0;for(const p of A.om.slice()){if(p===A.sof)continue;p.do=null;p.look=null;p.v=2.2;const u=A.u.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];p.path=[toWorld(u,{x:u.t.hw+.5,z:.3})];p.cb=()=>actGone(p)}}
 if(A.st===2){A.t2+=dt;if(A.t2>7)for(const u of A.u)if(!u.pleaca){if(u.acu==='amb'&&A.gr>1&&!SAL.v&&accLaSpital(u))continue;const l=net.lanes[Math.random()*net.lanes.length|0],r=findRoute(u,u.a,u.acu==='amb'?LOC.upu:u.acu==='pol'?LOC.pol:pos(l,l.len/2));if(r){u.P=r.P;u.ps=0;u.pleaca=1}else u.pleaca=2}
  // cele ușor lovite pleacă singure, celelalte sunt ridicate de platformă
  if(A.t2>5&&o&&A.gr>1&&!A.pl&&D<300)A.pl=platCheama(o)?1:2;if(A.pl===1&&VN.plt&&VN.plt.c===o){if(VN.plt.k===2)accGata();else if(A.t2<130)return}
  if(A.t2>12&&(D>110||A.t2>45&&D>60||A.t2>90)){if(o){const i=npc.indexOf(o),j=parked.indexOf(o);if(i>=0)npc.splice(i,1);else if(j>=0&&A.gr>1)parked.splice(j,1)}accGata()}}
 if(A.st===1&&A.t>150&&A.u.length<1)accGata()}
/* atingere ușoară: se oprește, se completează constatarea amiabilă și fiecare își vede de drum */
function accAtins(o,v){if(ACC.L.some(A=>A.o===o||Math.hypot(A.x-car.x,A.z-car.z)<30)||opts.rules||MOD.k==='cursa'||o.cop||o.cp||o.sal||o.pz||o.acu||o.rival||o.anm||o.tel||o.elv||v<1.2)return;if(!ACC.am||ACC.am.o!==o)ACC.am={o,t:0,s:0}}
function accAmiabil(dt){const M=ACC.am;if(!M)return;M.t+=dt;const D=Math.hypot(M.o.x-car.x,M.o.z-car.z),v=Math.hypot(car.vx,car.vz);if(M.t>16||D>30){ACC.am=null;return}if(v<.6&&D<13)M.s+=dt;if(M.s>3.2){ACC.am=null;note(parked.indexOf(M.o)>=0?'Bilet cu numărul de telefon, lăsat în parbriz':'Constatare amiabilă completată. Drum bun!');if(COP.st==='calm')COP.list=[];if(FUN())PT.n+=100}}
/* mașinile Poliției primesc desenul lor; Poliția Locală îl păstrează pe al ei */
const POLC=new THREE.Color(.8,.82,2.5),polE=o=>(o.cop||o.cp||o.acu==='pol'||o.pz)&&!o.loc&&!!o.t.real,colDe=o=>polE(o)?POLC:o.col;
/* girofarurile și inscripțiile echipajelor */
function accDraw(){for(const k in ACC.g)ACC.g[k].visible=false;if(!ACC.L.length)return;const f=performance.now()/105|0,nr={};for(const o of ACC.L.flatMap(A=>A.u)){const k=o.acu;if(k==='pol')continue;nr[k]=(nr[k]||0)+1;const K=k+nr[k];let g=ACC.g[K];if(!g||g.parent!==scene)g=ACC.g[K]=salGroup(k);g.visible=Math.hypot(o.x-car.x,o.z-car.z)<340;g.position.set(o.x,G(o.x,o.z),o.z);g.rotation.set(o.pitch||0,o.a,o.roll||0,'YXZ');if(g.w)g.w.forEach((w,i)=>w.rotation.set(o.spin,i%2?0:o.steer,0,'YXZ'));const on=!o.pleaca,a=on&&f%4<2&&f%2===0,b=on&&f%4>1&&f%2===0;const S1=k==='fire'?[2.7,.12,.06]:[.35,.7,2.6],S0=k==='fire'?[.26,.01,.01]:[.01,.04,.2];for(const m of g.L)m.material.color.setRGB(...(a?S1:S0));for(const m of g.R)m.material.color.setRGB(...(b?S1:S0))}}
/* cu pacientul spre UPU, cu sirena pornită */
function accLaSpital(u){const a=(alee0(LOC.upu)||[LOC.upu]).slice().reverse(),r=findRoute(u,u.a,a[0]);if(!r)return false;const P=r.P.pts.slice();for(const q of a){const z=P[P.length-1];if(Math.hypot(q.x-z.x,q.z-z.z)>2.5)P.push({x:q.x,z:q.z})}u.P=mkPath(P);u.ps=0;u.pleaca=1;u.acu='';u.sal='amb';u.upu=1;u.drv=salDrive;u.A.u=u.A.u.filter(q=>q!==u);SAL.v=u;SAL.blk=0;SAL.said=0;SAL.pass=0;SAL.bad=0;SAL.T=0;if(!SAL.g.amb||SAL.g.amb.parent!==scene)SAL.g.amb=salGroup('amb');siren2('amb');if(Math.hypot(u.x-car.x,u.z-car.z)<140)note('Ambulanța pleacă spre spital');return true}
function accHud(){const m=accMv();if(!m)return false;task('▲',({pol:'Poliția',amb:'Ambulanța',fire:'Pompierii'})[m.acu]+' '+undeE(m),'Tras pe dreapta, merge la un accident',true);return true}
/* ================= LOCURILE DE PLECARE =================
   Salvarea: stația din spatele primăriei; pacienții ajung la UPU, lângă policlinică. Poliția: parcarea din fața sediului.
   Se pot muta din editor, la „Locuri”. */
const LOC0={amb:{x:768,z:-211},upu:{x:7,z:-439.6},pol:{x:1074,z:-262}},LOC={...LOC0};let STA=[],AMBP=[],POLP=[];
function statii(){for(const o of STA){const i=parked.indexOf(o);if(i>=0)parked.splice(i,1)}for(const g of AMBP)scene.remove(g.g);for(const o of POLP){o.cp=0;if(o.old)Object.assign(o,o.old)}STA=[];AMBP=[];POLP=[];if(!GEO||!REAL.ok||!net)return;
 const liber=(q,r)=>!inBuilding(q)&&!inWater(q)&&!onRoad(q,-.2)&&!parked.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<r)&&!at(pgrid,q).some(b=>Math.hypot(b.x-q.x,b.z-q.z)<1.6),pune=(c,n,R,mk)=>{let k=0;const l=laneNear(c,undefined,60),p=l?pos(l.l,l.s):{dx:0,dz:1},a=Math.atan2(p.dx,p.dz)+Math.PI/2;for(let r=0;r<=R&&k<n;r+=1.5)for(let i=0;i<Math.max(1,r*4);i++){const t=i/Math.max(1,r*4)*6.2832,q={x:c.x+Math.sin(t)*r,z:c.z+Math.cos(t)*r},f=[-2.4,0,2.4].every(u=>[-1,1].every(v=>{const w={x:q.x+Math.sin(a)*u+Math.cos(a)*v,z:q.z+Math.cos(a)*u-Math.sin(a)*v};return!inBuilding(w)&&!onRoad(w,0)}));if(f&&liber(q,3.1)&&!parked.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<6&&obbHit({x:q.x,z:q.z,a,hw:1.05,hl:2.6},{x:o.x,z:o.z,a:o.a,hw:o.t.hw,hl:o.t.hl},.02))){const o=mk(q,a);STA.push(o);parked.push(o);if(++k>=n)break}}return k};
 pune(LOC.amb,3,26,(q,a)=>Object.assign(newVeh(q.x,q.z,a,REAL.hiace),{on:0,taxi:0,col:C('#eceeee'),amb:1}));for(const o of STA)if(o.amb)AMBP.push({o,g:null});
 const vw=REAL.golf8!==undefined?REAL.golf8:REAL.logan,near=parked.filter(o=>!o.amb&&Math.hypot(o.x-LOC.pol.x,o.z-LOC.pol.z)<34).sort((a,b)=>Math.hypot(a.x-LOC.pol.x,a.z-LOC.pol.z)-Math.hypot(b.x-LOC.pol.x,b.z-LOC.pol.z)).slice(0,6);near.forEach((o,i)=>{o.old={ty:o.ty,t:o.t,col:o.col,taxi:o.taxi,loc:0};o.ty=i%3===2?vw:REAL.logan;o.t=VT[o.ty];o.col=C('#eceeef');o.taxi=0;o.cp=1;o.loc=0;POLP.push(o)});
 if(near.length<5)pune(LOC.pol,5-near.length,24,(q,a)=>{const o=Object.assign(newVeh(q.x,q.z,a,near.length%2?vw:REAL.logan),{on:0,taxi:0,col:C('#eceeef'),cp:1,loc:0});POLP.push(o);return o})}
/* salvările parcate la stație */
function ambP(){for(const q of AMBP){const o=q.o,v=Math.hypot(o.x-car.x,o.z-car.z)<220;if(v&&!q.g)q.g=salGroup('amb');if(q.g){q.g.visible=v;q.g.position.set(o.x,G(o.x,o.z),o.z);q.g.rotation.y=o.a}}}
const polParc=()=>POLP.filter(o=>o.cp&&Math.hypot(o.x-car.x,o.z-car.z)<260);
/* un echipaj nou pleacă din fața sediului, nu apare din senin */
function hqCop(){const l=laneNear(LOC.pol,undefined,80);if(!l)return null;const p=pos(l.l,clamp(l.s,1,l.l.len-1)),o=newCop({...p,l:l.l},'pol');o.s=l.s;o.hq=1;return o}
/* salvarea: fie pleacă de la stație spre un caz, fie se întoarce cu pacientul la UPU. Drumul ales trece pe lângă jucător */
/* aleea dintre curte și stradă, dacă există în hartă: de la curte spre stradă */
function alee0(c){let b=null,d=32;for(const w of current.ways)if(w.t.highway==='service'&&w.g.length>1)for(const e of[0,1]){const g=e?w.g.slice().reverse():w.g,q=Math.hypot(g[0].x-c.x,g[0].z-c.z);if(q<d&&laneNear(g[g.length-1],undefined,14)&&!laneNear(g[0],undefined,6)){d=q;b=g}}return b}
function ambRuta(){let W=null;const ai=alee0(LOC.amb)||[LOC.amb],au1=(alee0(LOC.upu)||[LOC.upu]).slice().reverse(),A0=ai[ai.length-1],U0=au1[0],lip=(a,b)=>{const L=a.slice();for(const q of b){const z=L[L.length-1];if(!z||Math.hypot(q.x-z.x,q.z-z.z)>2.5)L.push({x:q.x,z:q.z})}return mkPath(L)};
 for(let i=0;i<34&&!(W&&W.d<7);i++){const out=Math.random()<.5,l=net.lanes[Math.random()*net.lanes.length|0];if(l.len<14||l.c<1)continue;const B=pos(l,l.len/2),D=Math.hypot(B.x-car.x,B.z-car.z);if(D<140||D>1500)continue;const r=out?findRoute(A0,undefined,B):findRoute(B,Math.atan2(B.dx,B.dz),U0);if(!r||r.P.len<120)continue;const P=out?lip(ai,r.P.pts):lip(r.P.pts,au1);let d=1e9,at=0;for(let u=0;u<P.len;u+=6){const q=pos(P,u),e=Math.hypot(q.x-car.x,q.z-car.z);if(e<d){d=e;at=u}}if(d>40)continue;if(!W||d<W.d)W={P,d,ps:Math.max(0,at-230),out}}return W}
/* ================= TRECERE CU SEMAFOR: roșu pentru mașini când cineva vrea să treacă ================= */
const TSEM={x:40,z:-320};
function semStep(dt){for(const k of net.crosses){if(!k.sem)continue;const z=k.q;z.t+=dt;let w=0,c=0;for(const p of k.peds){if(p.st==='wait')w++;else if(p.st==='cross')c++}if(z.s===0){if(z.t>(w?13:55)){z.s=1;z.t=0}}else if(z.s===1){if(z.t>2.8){z.s=2;z.t=0}}else if(z.t>9&&!c||z.t>30){z.s=0;z.t=0}
  const dx=k.x-car.x,dz=k.z-car.z,al=Math.abs(dx*k.d.x+dz*k.d.z),la=Math.abs(-dx*k.d.z+dz*k.d.x),inn=al<1.8&&la<k.W/2;if(inn&&!k.inn&&z.s===2&&z.t>.5&&Math.hypot(car.vx,car.vz)>1)fault('Trecerea pe culoarea roșie a semaforului',21);k.inn=inn}}
/* ================= AMBULANȚA, POMPIERII ȘI URMĂRIRILE DIN TRAFIC ================= */
const SAL={v:null,g:{},next:45,blk:0,said:0,f:null,fn:70};
/* autospecială de pompieri, desenată pentru joc; față spre +z */
const FIRE={n:'pompieri',hw:1.24,hl:3.75,wr:.5,wx:1.02,wz:[2.35,-1.75],z:3.75,u:[2.4,3,-3,-3.5],sd:[0,0],ly:[.8,1],m:13500,top:()=>3.1,hwf:()=>1.24,belt:()=>1.7,flo:()=>.55};
function fireTruck(){if(NOI.fg)return NOI.fg;const L=[],R='#b3121a',W='#e9e9e6',K='#15171a',M='#a9adb1',Y='#f0c419',
 RB=(x,y,z,w,h,d,c,r=.05)=>{const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-h/2);s.lineTo(a,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-b);s.lineTo(w/2,b);s.quadraticCurveTo(w/2,h/2,a,h/2);s.lineTo(-a,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,b);s.lineTo(-w/2,-b);s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r*.7,bevelOffset:-r*.7,bevelSegments:2,curveSegments:4});g.translate(x,y,z-d/2+r);L.push([g,c])},
 B=(x,y,z,w,h,d,c,ry)=>{const g=new THREE.BoxGeometry(w,h,d);if(ry)g.rotateX(ry);g.translate(x,y,z);L.push([g,c])},C1=(x,y,z,r,l,c,ax,n)=>{const g=new THREE.CylinderGeometry(r,r,l,n||16);if(ax==='x')g.rotateZ(Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);g.translate(x,y,z);L.push([g,c])};
 // cabina cu parbrizul puțin înclinat
 {const s=new THREE.Shape();[[3.72,.62],[3.74,1.62],[3.52,2.72],[3.36,2.82],[1.62,2.82],[1.55,2.74],[1.55,.62]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new THREE.ExtrudeGeometry(s,{depth:2.36,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2});g.rotateY(-Math.PI/2);g.translate(1.18,0,0);L.push([g,R])}
 B(0,2.10,3.70,2.12,.82,.03,'#0c1216',-.2);for(const x of[1,-1]){B(x*1.245,2.14,3.06,.02,.62,.62,'#0c1216');B(x*1.245,2.14,2.16,.02,.62,.76,'#0c1216');B(x*1.245,1.4,2.6,.015,1.6,.02,'#6d0b10');B(x*1.245,1.4,1.72,.015,1.6,.02,'#6d0b10');B(x*1.27,1.62,2.76,.04,.05,.22,K);B(x*1.27,1.62,1.88,.04,.05,.22,K);
  RB(x*.88,.96,3.79,.42,.26,.08,'#dfe5e8',.03);B(x*1.36,2.2,3.5,.07,.46,.2,K);B(x*1.3,2.36,3.5,.2,.04,.05,K);B(x*.98,1.05,-3.76,.22,.42,.03,'#7c0d10');B(x*.98,1.36,-3.76,.22,.12,.03,'#c96a12')}
 RB(0,.74,3.76,2.44,.36,.24,W,.05);B(0,1.36,3.77,1.7,.34,.04,K);B(0,1.60,3.77,2.2,.05,.05,M);
 // suprastructura cu obloane
 RB(0,1.84,-1.12,2.46,2.1,5.2,R,.05);B(0,.66,-.4,2.1,.3,6.6,'#24272b');
 for(const x of[1,-1]){for(const[z,w]of[[.72,1.16],[-.62,1.16],[-1.96,1.16],[-3.12,.82]]){B(x*1.235,1.98,z,.03,1.36,w,'#b9bdc0');for(let i=0;i<13;i++)B(x*1.253,1.36+i*.105,z,.012,.012,w-.04,'#8a8f93');B(x*1.26,1.33,z,.03,.05,w-.1,K)}B(x*1.236,1.14,-1.12,.03,.16,5.06,Y);B(x*1.243,1.22,2.62,.03,.12,2.0,Y);B(x*1.236,2.80,-1.12,.03,.07,5.06,W);
  for(const z of[2.35,-1.75]){const g=new THREE.TorusGeometry(.60,.06,8,20,Math.PI);g.rotateY(Math.PI/2);g.translate(x*1.2,.52,z);L.push([g,K])}}
 B(0,1.98,-3.735,1.5,1.36,.03,'#b9bdc0');for(let i=0;i<13;i++)B(0,1.36+i*.105,-3.752,1.46,.012,.012,'#8a8f93');B(0,.86,-3.78,2.3,.2,.12,W);for(let i=0;i<9;i++)B(-1+i*.25,.86,-3.845,.125,.2,.01,i%2?'#b3121a':'#f2efe6');
 // scara de pe acoperiș, furtun, tun de apă
 for(const x of[.34,.9]){C1(x,3.06,-1.3,.035,4.6,M,'z',8)}for(let i=0;i<14;i++)C1(.62,3.06,-3.4+i*.32,.02,.56,M,'x',6);C1(-.6,3.04,-.4,.2,.5,'#d8c9a0','x',18);C1(-.6,3.04,-.4,.08,.56,K,'x',12);C1(-.55,3.1,.8,.09,.4,'#b3121a',0,12);C1(-.55,3.34,1.05,.06,.9,M,'z',12);
 B(0,2.95,-1.12,2.3,.05,5,'#8d9196');RB(0,2.98,2.9,1.7,.13,.3,'#1b2a52',.03);
 const im=mergeGeo(L);NOI.fg=im;return im}
function salGroup(k){const g=new THREE.Group(),bas=c=>atm(new THREE.MeshBasicMaterial({color:C(c)}),'none'),lamp=(x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),bas('#12308a'));m.position.set(x,y,z);g.add(m);return m},lab=(t,w,h,x,y,z,ry,o)=>{const T=tex(1024,Math.round(1024*h/w),q=>{const H=q.canvas.height;q.clearRect(0,0,1024,H);o(q,H);q.font='800 '+Math.round(H*(t.length>10?.5:.62))+'px system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(t,512,H*.5)}),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),atm(new THREE.MeshLambertMaterial({map:T,transparent:true}),'veh'));m.position.set(x,y,z);m.rotation.y=ry;g.add(m)};
 if(k==='fire'){const b=new THREE.Mesh(fireTruck(),atm(new THREE.MeshPhongMaterial({color:0xffffff,vertexColors:true,shininess:70,specular:0x555555}),'veh'));b.castShadow=true;g.add(b);const wg=new THREE.CylinderGeometry(.5,.5,.32,24);wg.rotateZ(Math.PI/2);const hub=new THREE.CylinderGeometry(.27,.3,.34,16);hub.rotateZ(Math.PI/2);const w=mergeGeo([[wg,'#101112'],[hub,'#c4c7c9']]);g.w=[];for(const x of[1.02,-1.02])for(const z of FIRE.wz){const m=new THREE.Mesh(w,b.material);m.position.set(x,.5,z);m.castShadow=true;g.add(m);g.w.push(m)}
  g.L=[lamp(.58,3.05,2.9,.5,.12,.3),lamp(-.95,3.05,-3.45,.3,.16,.3)];g.R=[lamp(-.58,3.05,2.9,.5,.12,.3),lamp(.95,3.05,-3.45,.3,.16,.3)];const red=q=>{q.fillStyle='#f4f2ec'};lab('POMPIERI',1.5,.26,0,1.93-.52,3.80,0,red);for(const s of[1,-1])lab('POMPIERI  112',2.5,.30,s*1.275,1.03+.86-.02+.93,-1.1,s*Math.PI/2,red)}
 else{const t=VT[REAL.hiace!==undefined?REAL.hiace:3],y=t.top(.5);const base=lamp(0,y+.04,.55,1.25,.07,.26);base.material.color.set(C('#d9dcdf'));g.L=[lamp(.36,y+.12,.55,.46,.11,.24),lamp(.6,t.top(-2.2)+.06,-2.2,.16,.12,.16)];g.R=[lamp(-.36,y+.12,.55,.46,.11,.24),lamp(-.6,t.top(-2.2)+.06,-2.2,.16,.12,.16)];
  for(const s of[1,-1])lab('AMBULANȚA',3.3,.42,s*(t.hw+.012),1.04,-.55,s*Math.PI/2,(q,H)=>{q.fillStyle='#e8d21a';q.fillRect(0,0,1024,H);q.fillStyle='#c5161d';q.fillRect(0,0,1024,H*.12);q.fillRect(0,H*.88,1024,H*.12);q.fillStyle='#b3121a'})}
 g.visible=false;scene.add(g);return g}
/* sirena: două tonuri la ambulanță, tânguit la pompieri */
let sir2=null;function siren2(k){if(!k){if(sir2){const t=au.x.currentTime;sir2.g.gain.setTargetAtTime(0,t,.2);sir2.o.stop(t+1.2);sir2.f.stop(t+1.2);sir2=null}return}if(sir2||!au)return;const x=au.x,o=x.createOscillator(),f=x.createOscillator(),m=x.createGain(),g=x.createGain(),b=x.createBiquadFilter();o.type='square';o.frequency.value=k==='fire'?620:760;f.type=k==='fire'?'square':'sine';f.frequency.value=k==='fire'?.55:.3;m.gain.value=k==='fire'?85:300;f.connect(m);m.connect(o.frequency);b.type='bandpass';b.frequency.value=1050;b.Q.value=.7;g.gain.value=0;o.connect(b);b.connect(g);g.connect(au.out);o.start();f.start();sir2={o,f,g}}
/* pleacă din spate și trece pe lângă jucător */
function salStart(k){const am=k==='amb'&&GEO&&REAL.ok?ambRuta():null;if(k==='amb'&&GEO&&REAL.ok&&!am)return false;const s=Math.sin(car.a),c=Math.cos(car.a),pick=(a,b,sg)=>{let q=null;for(let i=0;i<60;i++){const l=net.lanes[Math.random()*net.lanes.length|0];if(l.len<14||l.c<2)continue;const p=pos(l,l.len/2),dx=p.x-car.x,dz=p.z-car.z,d=Math.hypot(dx,dz),al=(dx*s+dz*c)/d*sg;if(d<a||d>b||al<.35)continue;q=Object.assign(p,{l});if(al>.6)break}return q};
 let W=null;if(am){const q=pos(am.P,am.ps);W={A:q,h:Math.atan2(q.dx,q.dz),P:am.P,d:am.d}}else for(let i=0;i<26&&!(W&&W.d<5);i++){const A=pick(120,270,-1),B=pick(320,900,1);if(!A||!B)continue;const h=Math.atan2(A.dx,A.dz),r=findRoute(A,h,B);if(!r||r.P.len>1900)continue;let d=1e9,at=0;for(let u=0;u<r.P.len;u+=6){const q=pos(r.P,u),e=Math.hypot(q.x-car.x,q.z-car.z);if(e<d){d=e;at=u}}if(at>620||d>70)continue;if(!W||d<W.d)W={A,h,P:r.P,d}}if(!W)return false;const{A,h,P}=W;
 const t=k==='fire'?FIRE:VT[REAL.hiace!==undefined?REAL.hiace:3],o=Object.assign(newVeh(A.x,A.z,h,REAL.hiace!==undefined?REAL.hiace:3),{t,sal:k,own:k==='fire',taxi:0,col:C('#eceeee'),drv:salDrive,path:PD,P,ps:am?am.ps:0,s:0,v:am&&!am.ps?0:9,id:Math.random(),on:1});if(am&&!am.out)o.upu=1;npc.push(o);SAL.v=o;SAL.blk=0;SAL.said=0;SAL.pass=0;SAL.bad=0;SAL.T=0;if(!SAL.g[k]||SAL.g[k].parent!==scene)SAL.g[k]=salGroup(k);siren2(k);return true}
function salDrive(o,dt){
 // pompierii nu opresc nicăieri: la capătul drumului își aleg altul, până se pierd în zare
 if(o.sal==='fire'&&o.ps>o.P.len-75&&(o.dn=(o.dn||0)-dt)<=0){o.dn=1.2;for(let i=0;i<12;i++){const l=net.lanes[Math.random()*net.lanes.length|0];if(l.c<2||l.len<14)continue;const q=pos(l,l.len/2);if(Math.hypot(q.x-o.x,q.z-o.z)<450)continue;const r=findRoute(o,o.a,q);if(r&&r.P.len>300){o.P=r.P;o.ps=0;break}}}if(o.lin){if(o.ps>o.P.len-7){o.v=Math.max(0,o.v-6*dt);return}drive(o,dt,11.5,.85,2.2);return}if(o.ps>o.P.len-8){o.v=Math.max(0,o.v-7*dt);return}drive(o,dt,o.sal==='fire'?16:19,o.sal==='fire'?.75:.95,o.sal==='fire'?3:4.4)}
const salName=o=>o.sal==='fire'?'mașina de pompieri':'ambulanță';
function salStep(dt){
 if(!net||!car)return;const o=SAL.v;
 if(!o){if(!opts.sal||opts.rules||ACC.L.some(A=>A.st<2)||MOD.k==='cursa'||car.sink||COP.st!=='calm')return;if((SAL.next-=dt)<0){SAL.next=salStart(Math.random()<.8?'amb':'fire')?95+Math.random()*110:4}return}
 if(npc.indexOf(o)>=0&&pacStep(o,dt)){SAL.near=0;if(npc.indexOf(o)<0){salGata(o);SAL.v=null;for(const k in SAL.g)SAL.g[k].visible=false}return}
 const D=Math.hypot(o.x-car.x,o.z-car.z),l=toLocal(car,o),same=Math.cos(o.a-car.a),v=Math.hypot(car.vx,car.vz);SAL.T+=dt;
 if(sir2)sir2.g.gain.setTargetAtTime(running?.20/(1+Math.pow(D/42,1.7)):0,au.x.currentTime,.15);
 if(npc.indexOf(o)<0||SAL.T>150||o.v<.5&&D>140||l.z>0&&D>330||o.ps>o.P.len-9&&D>(o.upu?170:60)){const i=npc.indexOf(o);if(i>=0)npc.splice(i,1);SAL.v=null;siren2(null);for(const k in SAL.g)SAL.g[k].visible=false;return}
 // ceilalți șoferi se trag pe dreapta
 const s=Math.sin(o.a),c=Math.cos(o.a);for(const m of npc){if(m===o||m.free||m.drv||m.av)continue;const dx=m.x-o.x,dz=m.z-o.z,f=dx*s+dz*c,la=dx*c-dz*s;if(Math.abs(la)<7&&f>-2&&f<48&&Math.abs(Math.cos(m.a-o.a))>.5)m.give=Math.max(m.give||0,1.1)}
 if((SAL.vt=(SAL.vt||0)-dt)<=0){SAL.vt=.3;let m=1e9;for(let u=0;u<=130&&o.ps+u<o.P.len;u+=4){const q=pos(o.P,o.ps+u);m=Math.min(m,Math.hypot(q.x-car.x,q.z-car.z))}SAL.vad=m<9&&sees(o,65)}
 const back=l.z<-1&&D<65&&same>.4&&SAL.vad;SAL.near=back;
 if(back&&D<20&&v>2.5&&Math.abs(l.x)<1.9)SAL.blk+=dt;else if(back&&v<1.5&&D<30&&Math.abs(l.x)<1.6)SAL.blk+=dt*.35;
 if(SAL.blk>5.5&&!SAL.bad){SAL.bad=1;NOI.R.sal=(NOI.R.sal||0)+1;fault('Neacordarea priorității unei mașini cu sirena pornită',9);if(!opts.pol&&!opts.rules)note('Loc de trecere: banda din dreapta rămâne pentru cel care se oprește')}
 if(!SAL.pass&&l.z>4&&D<40&&same>.3){SAL.pass=1;if(!SAL.bad){note('Drum liber pentru '+(o.sal==='fire'?'pompieri':'ambulanță'));NOI.R.loc=(NOI.R.loc||0)+1;if(FUN())PT.n+=150}}}
function salDraw(){ambP();const o=SAL.v;if(!o)return;const g=SAL.g[o.sal];if(!g)return;g.visible=Math.hypot(o.x-car.x,o.z-car.z)<(o.own?420:[150,280,420][opts.gdist]);g.position.set(o.x,G(o.x,o.z),o.z);g.rotation.set(o.pitch||0,o.a,o.roll||0,'YXZ');if(g.w)g.w.forEach((w,i)=>w.rotation.set(o.spin,i%2?0:o.steer,0,'YXZ'));const f=performance.now()/105|0,a=f%4<2,b=!a;const S1=o.sal==='fire'?[2.7,.12,.06]:[.35,.7,2.6],S0=o.sal==='fire'?[.26,.01,.01]:[.01,.04,.2],on=!o.sc&&!o.lin;for(const m of g.L)m.material.color.setRGB(...(on&&a&&f%2===0?S1:S0));for(const m of g.R)m.material.color.setRGB(...(on&&b&&f%2===0?S1:S0))}
function salHud(){if(!SAL.v||!SAL.near)return false;task('▲',(SAL.v.sal==='fire'?'Pompierii':'Ambulanța')+' '+undeE(SAL.v),'Tras pe dreapta, viteză mică',true);return true}
/* ---------- poliția urmărește alt șofer, doar în „Ca la noi” ---------- */
function fugStart(){const L=npc.filter(o=>o.tr&&!o.free&&!o.av&&!o.ot&&o.path.lane&&o.path.len-o.s>12&&(d=>d>55&&d<190)(Math.hypot(o.x-car.x,o.z-car.z)));if(!L.length)return;const o=L[Math.random()*L.length|0],s=Math.sin(car.a),c=Math.cos(car.a);let r=null;for(let i=0;i<14&&!r;i++){const l=net.lanes[Math.random()*net.lanes.length|0],p=pos(l,l.len/2),d=Math.hypot(p.x-car.x,p.z-car.z);if(d<180||d>700)continue;r=findRoute(o,o.a,p);if(r&&(r.P.len<260||r.P.len>1700))r=null}if(!r)return;
 const p=pos(o.path,Math.max(0,o.s-13));if(npc.some(m=>m!==o&&Math.hypot(m.x-p.x,m.z-p.z)<7))return;Object.assign(o,{drv:fugDrive,P:r.P,ps:0,fug:1,path:PD});const k=REAL.duster!==undefined?REAL.duster:2,q=Object.assign(newVeh(p.x,p.z,Math.atan2(p.dx,p.dz),REAL.logan!==undefined?REAL.logan:k),{pz:1,taxi:0,col:C('#e9ebec'),drv:pzDrive,P:mkPath([{x:p.x,z:p.z},...r.P.pts]),ps:0,path:PD,v:o.v,id:Math.random()});npc.push(q);SAL.f={o,q,t:0,T:18+Math.random()*16}}
function fugDrive(o,dt){const F=SAL.f;if(!F||F.o!==o||F.t>F.T||o.ps>o.P.len-16){o.v=Math.max(0,o.v-5*dt);o.x+=Math.sin(o.a)*o.v*dt;o.z+=Math.cos(o.a)*o.v*dt;o.br=1;o.spin+=o.v*dt/o.t.wr;return}drive(o,dt,20,1,4.5)}
function pzDrive(o,dt){const F=SAL.f,m=F&&F.q===o?F.o:null;if(!m){o.v=Math.max(0,o.v-5*dt);return}const g=Math.hypot(m.x-o.x,m.z-o.z)-m.t.hl-o.t.hl;if(m.v<1&&g<7){o.v=Math.max(0,o.v-9*dt);return}drive(o,dt,g>22?24:g>7?m.v+4:Math.max(0,m.v-1.5),1.05,5.5)}
function fugStep(dt){const F=SAL.f;if(!F){if(!NOI.on||SAL.v||COP.st!=='calm'||MOD.k==='cursa')return;if((SAL.fn-=dt)<0){SAL.fn=6;fugStart();if(SAL.f)SAL.fn=120+Math.random()*120}return}
 F.t+=dt;const D=Math.hypot(F.q.x-car.x,F.q.z-car.z);if(!sir2&&F.o.v>1)siren2('amb');if(sir2&&!SAL.v)sir2.g.gain.setTargetAtTime(running&&F.o.v>1?.18/(1+Math.pow(D/40,1.7)):0,au.x.currentTime,.15);if(D<60&&!F.sn){F.sn=1;NOI.R.urm=(NOI.R.urm||0)+1}
 if(npc.indexOf(F.q)<0||npc.indexOf(F.o)<0||(F.o.v<.3&&(F.st=(F.st||0)+dt)>16||F.t>110)&&D>50){for(const m of[F.q,F.o]){const i=npc.indexOf(m);if(i>=0)npc.splice(i,1)}SAL.f=null;if(!SAL.v)siren2(null)}}
/* ---------- raportul de drum ---------- */
function raport(){const R=NOI.R,L=[],a=(n,u,m)=>{if(n)L.push(n===1?u:n+(n%100>=20||n%100===0&&n?' de ':' ')+m)};a(R.trec,'o mașină parcată pe trecere','mașini parcate pe trecere');a(R.trot,'o mașină pe trotuar','mașini pe trotuar');a(R.avar,'o oprire pe avarii, „doar două minute”','opriri pe avarii, „doar două minute”');a(R.gropi,'o groapă luată în plin','gropi luate în plin');a(R.cos,'o pubelă răsturnată','pubele răsturnate');a(R.lucr,'un loc cu lucrări','locuri cu lucrări');a(R.dep,'o depășire riscată','depășiri riscate');a(R.clax,'un claxon la semafor','claxoane la semafor');a(R.caini,'un câine alergat după mașină','câini alergați după mașină');a(R.urm,'o urmărire a poliției','urmăriri ale poliției');a(R.loc,'loc făcut unei sirene','sirene cărora li s-a făcut loc');a(R.sal,'o sirenă ținută în loc','sirene ținute în loc');if(R.vit>5)L.push(Math.round(R.vit)+' secunde peste limita de viteză');
 NOI.rep=1;running=false;const km=R.km.toFixed(1).replace('.',',');showResult('Raport de drum',true,(R.km<.05?'Încă nu s-a mers nimic.':km+' km în '+secT(R.t)+'.')+(L.length?'':' Nimic de semnalat.')+' Situațiile sunt inventate.',L,null,'Continuare');$('free').focus();NOI.R=rapNew();for(const o of NOI.bad)o.sn=0;for(const o of NOI.lucruri)o.sn=0;for(const o of NOI.works)o.sn=0;for(const o of NOI.gropi)o.hit=0}
/* ================= VIAȚA STRĂZII: oameni care au câte ceva de făcut ================= */
const VS={L:[],t:0,seats:[]};
/* locurile unde se întâmplă ceva se aleg o singură dată, din hartă */
function viataBuild(){VS.L=[];VS.t=0;const L=VS.L,side=(w,s,k)=>{const p=pos(w,s),q=leftOf(p,k);q.a=Math.atan2(p.dx,p.dz);return q},ok=q=>!inBuilding(q)&&!inWater(q)&&!onRoad(q,.25)&&!at(pgrid,q).some(b=>Math.hypot(b.x-q.x,b.z-q.z)<1.0)&&!at(HG(),q).some(b=>Math.hypot(b.x-q.x,b.z-q.z)<1.6);
 for(const w of net.walks){const r=w.e.w.r,b=busy(w.pts[w.pts.length>>1],w.e.w,true);if(w.len<18)continue;const out=-w.s*(Math.max(.2,r.ww-pasT(r,w.s))-.45); // partea dinspre clădiri
  for(let s=9;s<w.len-6;s+=17){const p=pos(w,s),h=rnd(p.x+1,p.z+2);if(h>Math.min(.42,.05+b*.13))continue;const q=side(w,s,out);if(!ok(q))continue;const u=rnd(p.z,p.x+5),f=q.a+(w.s>0?-Math.PI/2:Math.PI/2);L.push({k:u<.38?'grup':u<.52?'telefon':u<.62?'matura':u<.70?'asteapta':u<.80?'cutii':'grup',x:q.x,z:q.z,a:q.a,f,h:u,w})}}
 for(const s of VS.seats)if(rnd(s.x,s.z+1)<.28)L.push({k:'banca',...s,h:rnd(s.z,s.x)});
 // autogările: oameni care așteaptă cu bagaje
 for(const w of current.ways)if(/autogar/i.test(w.t.name||'')||w.t.amenity==='bus_station'){const g=w.g,n=g.length-1;let c={x:0,z:0};for(let i=0;i<n;i++){c.x+=g[i].x/n;c.z+=g[i].z/n}for(let i=0;i<3;i++){const e=g[Math.floor(rnd(c.x,i)*n)],d=Math.hypot(e.x-c.x,e.z-c.z)||1,q={x:e.x+(e.x-c.x)/d*2.2+i*.8,z:e.z+(e.z-c.z)/d*2.2};if(ok(q))L.push({k:'asteapta',x:q.x,z:q.z,a:0,f:Math.atan2(e.x-c.x,e.z-c.z),h:.5,bag:1})}}
 // la magazinele mari: cineva cere un ban, altcineva „dirijează” parcarea. Doar în „Ca la noi”
 for(const w of current.ways)if(/kaufland|\blidl\b|penny/i.test(w.t.name||'')&&w.t.building){const g=w.g;let c={x:0,z:0},n=g.length-1;for(let i=0;i<n;i++){c.x+=g[i].x/n;c.z+=g[i].z/n}let b=null,bd=-1;for(let i=0;i<n;i++){const A=g[i],B=g[i+1],m={x:(A.x+B.x)/2,z:(A.z+B.z)/2},d=Math.hypot(m.x-c.x,m.z-c.z)||1,o={x:m.x+(m.x-c.x)/d*14,z:m.z+(m.z-c.z)/d*14},v=(hard.some(h=>inside(o,h))?100:0)+Math.hypot(A.x-B.x,A.z-B.z);if(v>bd&&!inBuilding(o)){bd=v;b={m,nx:(m.x-c.x)/d,nz:(m.z-c.z)/d}}}
   if(b){const q={x:b.m.x+b.nx*1.7+b.nz*4,z:b.m.z+b.nz*1.7-b.nx*4};if(!inBuilding(q))L.push({k:'mana',x:q.x,z:q.z,a:0,f:Math.atan2(b.nx,b.nz),h:.4,noi:1});const e={x:b.m.x+b.nx*13,z:b.m.z+b.nz*13};if(!inBuilding(e)&&!onRoad(e,0))L.push({k:'parcagiu',x:e.x,z:e.z,a:0,f:Math.atan2(b.nx,b.nz),h:.6,noi:1})}}}
const om=(S,dx,dz,a,o)=>{const c=Math.cos(S.a),s=Math.sin(S.a),x=S.x+c*dx+s*dz,z=S.z-s*dx+c*dz,p=actor(x,z,a,null,{act:2,mod:0,ps:Math.random(),...o});peds.splice(peds.indexOf(p),1);peds.push(p);S.p.push(p);return p};
function viataOn(S){S.p=[];const R=Math.random;
 if(S.k==='grup'){const n=S.h<.2?3:2,r=.52,a0=R()*6.3;for(let i=0;i<n;i++){const a=a0+i/n*6.2832,dx=Math.sin(a)*r,dz=Math.cos(a)*r,p=om(S,dx,dz,0,{do:i?R()<.4?'bratele':'vorba':'vorba',h:.94+R()*.12});p.a=Math.atan2(S.x-p.x,S.z-p.z);p.a0=p.a}}
 else if(S.k==='taraba'){const a=S.a;om({...S,p:S.p},Math.cos(a)*0,0,0,{do:null,h:.98});const v=S.p[0];v.x=S.b.x;v.z=S.b.z;v.a=a;const n=1+(S.h>.3)+(S.h>.62);for(let i=0;i<n;i++){const u=(i-(n-1)/2)*.95+(R()-.5)*.2,p=om(S,0,0,S.f+(R()-.5)*.5,{do:[null,'sacose','vorba','bratele','sacose'][R()*5|0],h:.93+R()*.12});p.x=S.x+Math.cos(a)*u;p.z=S.z-Math.sin(a)*u}}
 else if(S.k==='telefon')om(S,0,0,S.f+(R()-.5),{do:R()<.5?'telefon':'mesaj',h:.96+R()*.1});
 else if(S.k==='matura')om(S,0,0,S.a,{do:'matura',h:1,k:R()<.6?'mb':'fs',iS:[4,1.93,R(),0],top:C('#2c3a52'),leg:C('#2b3140'),plimb:1});
 else if(S.k==='asteapta'){const n=2+Math.floor(R()*2);for(let i=0;i<n;i++)om(S,0,(i-n/2)*.95,S.f+(R()-.5)*.7,{do:['bratele','mesaj','sacose',null,'telefon'][Math.floor(R()*5)],h:.94+R()*.12})}
 else if(S.k==='banca'){const n=S.h<.45?2:1;for(let i=0;i<n;i++)om(S,n>1?(i?.38:-.38):(R()-.5)*.6,.02,S.a,{do:R()<.35?'mesaj':'sade',low:1,seatY:.47,y0:.13,h:.97+R()*.06,k:R()<.3?'mb':R()<.5?'fs':R()<.5?'f':'m'})}
 else if(S.k==='cutii'){const v=REAL.hiace;S.v=null;if(v!==undefined&&!parked.some(o=>Math.hypot(o.x-S.x,o.z-S.z)<7)){const r=S.w.e.w.r,p0=pos(S.w,Math.max(2,S.w.len*.5)),near=laneNear(S,undefined,14);if(near){let sB=near.s,b=pos(near.l,sB),off=near.l.e.w.r.one?r.W/2:r.W/4;const q=leftOf(b,-(off-.95));const o=Object.assign(newVeh(q.x,q.z,Math.atan2(b.dx,b.dz),v),{on:1,bl:1,br:1,bad:'marfa',hz:1,col:C('#e6e8e8'),taxi:0});parked.push(o);S.v=o;if(near.l.ob===null||near.l.ob===undefined)near.l.ob=[];S.ob={s:sB,hl:o.t.hl,off:-(off-.95)+o.t.hw+1.1,o};near.l.ob.push(S.ob);S.ol=near.l}}
  const o=S.v,A=o?toWorld(o,{x:-.3,z:-o.t.hl-.55}):{x:S.x+2,z:S.z},p=om(S,0,0,S.a,{h:1,k:'m',v:1.25,iS:[0,1.93,.7,1],top:C('#37404c')});p.x=A.x;p.z=A.z;const go=q=>{if(S.off||!q.act)return;q.do='cutie';q.path=[{x:(A.x+S.x)/2+(A.x-S.x)*.1,z:(A.z+S.z)/2+(A.z-S.z)*.1},{x:S.x,z:S.z}];q.cb=()=>{q.do='apleaca';q.wait=1.1;q.after=()=>{if(S.off||!q.act)return;q.do=null;q.path=[{x:A.x,z:A.z}];q.cb=()=>{q.do='apleaca';q.wait=1.2;q.after=go}}}};go(p)}
 else if(S.k==='mana')om(S,0,0,S.f,{do:'mana',h:1,look:null});
 else if(S.k==='parcagiu')om(S,0,0,S.f,{do:null,h:1,k:'m',park:1,iS:[1,1.93,.3,1]});
 for(const p of S.p){p.S=S;p.x0=p.x;p.z0=p.z;if(p.a0===undefined)p.a0=p.a}}
function viataOff(S){S.off=1;for(const p of S.p||[])if(p.act===2)actGone(p);if(S.v){const i=parked.indexOf(S.v);if(i>=0)parked.splice(i,1);if(S.ol&&S.ol.ob)S.ol.ob=S.ol.ob.filter(b=>b!==S.ob);if(S.ol&&S.ol.ob&&!S.ol.ob.length)S.ol.ob=null}S.p=null;S.v=null}
/* din rol înapoi la mers obișnuit, când se apropie o mașină */
function viataFug(p,jx,jz){const S=p.S;p.act=0;p.do=null;p.low=0;p.seatY=undefined;p.y0=undefined;let b=null,d=30;for(const w of net.walks){if(!nearBox(w,p,d))continue;for(let u=0;u<=w.len;u+=2){const q=pos(w,u),e=Math.hypot(q.x-p.x,q.z-p.z);if(e<d){d=e;b={wk:w,s:u,dir:1}}}}if(!b){p.act=2;p.x+=jx*1.5;p.z+=jz*1.5;p.x0=p.x;p.z0=p.z;return}p.old='corner';p.to=b;p.v=1.5;p.st='dodge';p.t0=0;p.jx=jx;p.jz=jz;p.skip=null;p.side=.2;if(S&&S.p)S.p=S.p.filter(q=>q!==p)}
function viataStep(dt){if(!net)return;VS.t-=dt;const lim=Math.round(([0,3,6,9,14][opts.pdens]||0)*(hourNow()==='noapte'?.17:hourNow()==='seara'?.6:1))+(VN.trg&&opts.pdens&&Math.hypot(VN.trg.x-car.x,VN.trg.z-car.z)<VN.trg.R+60?6+opts.pdens*4:0);
 if(VS.t<0){VS.t=.7;let on=0;for(const S of VS.L)if(S.p){const d=Math.hypot(S.x-car.x,S.z-car.z);if(d>165||S.noi&&!NOI.on||!lim)viataOff(S);else on++}
  if(on<lim){const C1=VS.L.filter(S=>!S.p&&(!S.noi||NOI.on)&&!(S.k==='cutii'&&MOD.k==='cursa')).map(S=>[Math.hypot(S.x-car.x,S.z-car.z)-(S.noi?40:0),S]).filter(q=>q[0]<130&&(clock<2||q[0]>42||(q[1].x-camera.position.x)*Math.sin(camA)+(q[1].z-camera.position.z)*Math.cos(camA)<0)).sort((a,b)=>a[0]-b[0]);for(const[,S]of C1.slice(0,clock<2?lim:2)){if(on++>=lim)break;S.off=0;viataOn(S)}}}
 const cs=Math.hypot(car.vx,car.vz);
 for(const S of VS.L)if(S.p)for(const p of S.p.slice()){const dx=p.x-car.x,dz=p.z-car.z,d=Math.hypot(dx,dz);
   if(pedCar(p,dt,cs)||p.act!==2||pedMasini(p))continue;
   if(!p.plimb&&/grup|banca|asteapta|telefon/.test(S.k)&&!p.bag&&d>9&&Math.random()<dt*.011){viataPleaca(p);continue}
   if(p.plimb){p.s1=(p.s1||0)+dt*.16;const k=Math.sin(p.s1)*3.2,x=p.x0+Math.sin(S.a)*k,z=p.z0+Math.cos(S.a)*k;p.t+=Math.hypot(x-p.x,z-p.z)*4;p.x=x;p.z=z;p.a=S.a+(Math.cos(p.s1)<0?Math.PI:0)}
   else if(p.park){const l=d<26&&!inBuilding(car);if(l){p.do=cs<7&&cs>.3?'dirijeaza':null;p.look=car;if(cs<.5&&d<9&&!p.sp0){p.sp0=1;note('„Lasă mașina aici, am eu grijă de ea!”')}}else{p.do=null;p.look=null}}
   else if(p.do==='mana'&&d<9)p.look=car;
   else if(p.do==='vorba'&&Math.random()<dt*.06)p.do='bratele';else if(p.do==='bratele'&&S.k==='grup'&&Math.random()<dt*.08)p.do='vorba'}}
/* trecătorii au și ei câte ceva în mână */
function viataPed(p){omDress(p);const r=Math.random(),k=p.k;if(k==='c'){if(r<.12)p.do='mesaj';return}if((k==='mb'||k==='fs')&&r<.28){p.do='baston';p.v*=.72;return}if(k==='mb'||k==='fs')p.v*=.86;if(r<.44)p.do='sacose';else if(r<.52)p.do='telefon';else if(r<.57)p.do='mesaj';else if(r<.62&&DOGS2.length<4){p.do='lesa';p.v=Math.min(p.v,1.15);p.dog={x:p.x,z:p.z,a:p.a,h:.55+Math.random()*.45,c:C(DOGC[Math.random()*DOGC.length|0]),t:0,v:0,st:'merge',lie:0,own:p};DOGS2.push(p.dog)}}
/* câinii din lesă merg lângă stăpân */
let DOGS2=[];
function lesaStep(dt){for(let i=DOGS2.length-1;i>=0;i--){const g=DOGS2[i],p=g.own;if(peds.indexOf(p)<0||p.dog!==g){DOGS2.splice(i,1);continue}const s=Math.sin(p.a),c=Math.cos(p.a),tx=p.x+s*.75+c*-.42+Math.sin(clock*.7+g.h*9)*.18,tz=p.z+c*.75-s*-.42+Math.cos(clock*.6+g.h*5)*.18,dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz),v=Math.min(5,d*2.6);if(d>.06){g.x+=dx/d*Math.min(d,v*dt);g.z+=dz/d*Math.min(d,v*dt);if(v>.25)g.a+=wrap(Math.atan2(dx,dz)-g.a)*Math.min(1,dt*6)}g.v+=(v-g.v)*Math.min(1,dt*6);g.t+=dt*g.v*5.2;g.st=p.sp?'merge':'adulmeca'}}
/* ================= ȘCOALA: explicații și repetarea manevrei ================= */
const WHY=[[/accident/,'Distanța, viteza și atenția la oglinzi lasă timp de reacție. După orice atingere, mașina se oprește și se verifică dacă este cineva rănit.'],
 [/unui vehicul/,'La intersecție trece întâi cine are prioritate: după semafor, apoi după indicatoare, iar fără ele cel care vine din dreapta. În sensul giratoriu are prioritate cine este deja în el. Celălalt nu trebuie obligat să frâneze.'],
 [/pietonilor/,'La trecere, pietonul angajat în traversare are prioritate. Se încetinește din timp și se pornește abia după ce a eliberat sensul de mers.'],
 [/roșie/,'La roșu, mașina se oprește înaintea liniei sau a semaforului. Galbenul înseamnă tot oprire, dacă se poate frâna în siguranță.'],
 [/STOP/,'La STOP roțile se opresc complet, chiar dacă drumul pare liber. Oprirea se face unde se vede bine în ambele părți, apoi se acordă prioritate.'],
 [/vitezei/,'În oraș limita este 50 km/h, dacă un indicator nu arată altceva. La 70 km/h, distanța de frânare este aproape dublă față de 50. Limita apare în cerculețul roșu de la bord.'],
 [/giratoriu/,'La ieșirea din sensul giratoriu se semnalizează dreapta, imediat după ieșirea dinaintea celei dorite. Așa știu ceilalți când pot intra.'],
 [/direcției/,'Semnalizarea se pune înainte de frânare și de viraj, ca ceilalți să înțeleagă din timp ce urmează. Tastele sunt Q pentru stânga și E pentru dreapta.'],
 [/sens interzis/,'Strada este cu sens unic, în direcția opusă. Înainte de intrare se caută indicatorul de acces interzis și direcția mașinilor parcate.'],
 [/contrasens/,'Se merge pe partea dreaptă, cât mai aproape de margine. Mijlocul drumului se trece doar la depășire sau ocolire, când celălalt sens este liber.'],
 [/trotuar/,'Trotuarul este al pietonilor. Dacă virajul a ieșit prea larg sau prea strâns, viteza la intrare a fost prea mare.'],
 [/carosabilului/,'Părăsirea drumului arată că mașina nu a fost sub control. Se frânează înainte de curbă, cu roțile drepte, apoi se virează.'],
 [/distanței/,'Se lasă cel puțin două secunde până la mașina din față. Pe ploaie distanța se dublează, iar pe zăpadă crește și mai mult.']];
const why=t=>(WHY.find(q=>q[0].test(t))||[0,''])[1];
let HIST=[],histT=0;
function histStep(dt){if(!opts.rules||!exam||exam.over||car.sink||car.dead)return;histT-=dt;if(histT<=0){histT=.5;HIST.push({x:car.x,z:car.z,a:car.a,t:clock,km:exam.km});if(HIST.length>60)HIST.shift()}}
/* locul de reluare: cu cel puțin 45 m sau 6 secunde înainte de greșeală */
function redoSpot(){const T=clock;for(let i=HIST.length-1;i>=0;i--){const h=HIST[i];if((T-h.t>4&&Math.hypot(h.x-car.x,h.z-car.z)>45||T-h.t>14)&&!npc.some(o=>Math.hypot(o.x-h.x,o.z-h.z)<7))return h}return HIST[0]||null}
function explain(text){if(!opts.expl)return;const h=redoSpot();exam.redo=h;const e=$('expl');e.hidden=false;e.children[0].textContent=text;e.children[1].textContent=why(text);$('redo').hidden=!h;clearTimeout(explain.t);explain.t=setTimeout(()=>{e.hidden=true},16000)}
function redo(){if(!exam||!exam.redo)return;const h=exam.redo,x=exam;for(const f of x.list)if(f.t>h.t)x.p-=f.pts;const L=x.list.filter(f=>f.t<=h.t);exam=Object.assign(newExam(),{p:Math.max(0,x.p),km:h.km,list:L});HIST=HIST.filter(q=>q.t<=h.t);MOD.hold=0;$('expl').hidden=true;$('result').hidden=true;$('toasts').textContent='';place({x:h.x,z:h.z,a:h.a});for(let i=npc.length-1;i>=0;i--)if(Math.hypot(npc[i].x-h.x,npc[i].z-h.z)<9)npc.splice(i,1);blinkP=0;render(0,true);showExam();note('Manevra se repetă. Punctele au fost șterse.')}
/* ce a fost pus pe hartă din editor și a intrat în joc pentru toată lumea */
const HARTA_JOC={"v":1,"jv":4,"la":"2026-12-23T22:29:00.000Z","ob":[{"id":"omy0mpuv57jsl","k":"cosdub","lat":47.201903949790704,"lon":26.376845444274267,"a":-1.12,"s":1},{"id":"omy0mpvxarb7u","k":"cosdub","lat":47.201894178481396,"lon":26.376852357034103,"a":-1.12,"s":1},{"id":"omy0mpvxa2ils","k":"cosdub","lat":47.201884407172095,"lon":26.37685926979394,"a":-1.12,"s":1},{"id":"omy0mpvxaz4xy","k":"cosdub","lat":47.20187463586279,"lon":26.37686618255378,"a":-1.12,"s":1},{"id":"omy0mpvxajbv9","k":"cosdub","lat":47.201864864553485,"lon":26.376873095313616,"a":-1.12,"s":1},{"id":"joc36c0","k":"contp","lat":47.204662601230325,"lon":26.36752798131136,"a":-0.209,"s":1,"j":1},{"id":"joc36c1","k":"contm","lat":47.204659043242266,"lon":26.367552560650694,"a":-0.209,"s":1,"j":1},{"id":"joc36c2","k":"contm","lat":47.20465548525421,"lon":26.36757713999003,"a":-0.209,"s":1,"j":1},{"id":"joc37r0","k":"reciclu","lat":47.20418653102949,"lon":26.359747548761355,"a":2.821107120656242,"s":1,"j":2},{"id":"joc37p0","k":"ecran","lat":47.205634875520175,"lon":26.359602105754146,"a":-2.835713782184941,"s":1,"j":2},{"id":"joc51g1","k":"garcuri","lat":47.2054850822126,"lon":26.359089003043202,"a":-1.9581,"s":1.003,"j":4},{"id":"joc51g2","k":"garcuri","lat":47.205459874183134,"lon":26.35907397466672,"a":-1.9581,"s":1.003,"j":4},{"id":"joc51g3","k":"garcuri","lat":47.20543466615367,"lon":26.35905894629024,"a":-1.9581,"s":1.003,"j":4},{"id":"joc51g4","k":"garcuri","lat":47.2054094581242,"lon":26.35904391791376,"a":-1.9581,"s":1.003,"j":4},{"id":"joc51g5","k":"garcuri","lat":47.20538425009474,"lon":26.359028889537278,"a":-1.9581,"s":1.003,"j":4},{"id":"joc51g6","k":"garcuri","lat":47.205359042065275,"lon":26.359013861160797,"a":-1.9581,"s":1.003,"j":4},{"id":"joc51g7","k":"garcuri","lat":47.20533383403581,"lon":26.358998832784316,"a":-1.9581,"s":1.003,"j":4},{"id":"joc51g8","k":"garcuri","lat":47.20530862600635,"lon":26.358983804407835,"a":-1.9581,"s":1.003,"j":4},{"id":"joc51g9","k":"garcuri","lat":47.205491576856105,"lon":26.35911700776032,"a":2.7543,"s":1.127,"j":4},{"id":"joc51g10","k":"garcuri","lat":47.20529058273651,"lon":26.358997180254406,"a":2.7543,"s":1.127,"j":4},{"id":"joc51c11","k":"coslem","lat":47.205501072056656,"lon":26.35910539005572,"a":0.38,"s":1,"j":4},{"id":"joc51c12","k":"coslem","lat":47.205280910070414,"lon":26.358975563137527,"a":0.38,"s":1,"j":4}],"st":{},"bl":{},"pr":{"1035025551":"lib"}},HARTA_CH={"omy0mnk4wobkr":[47.20361391727905,47.20360645063081,26.35852496372307],"omy0mnsk9mx69":[47.20331702935474,47.2033095627065,26.35841618086622],"omy0mnvngi8id":[47.20271633364074,47.20271088904254,26.35824148440742],"omy0moo4f98g3":[47.20649099024521,47.206478046823314,26.359814983011972],"omy0mosiv6hn8":[47.206341613484206,47.20633294236632,26.35968972572074],"omy0mpnkzcgnp":[47.20467458245633],"omy0mppbmdvqa":[47.20467306760435],"omy0mppbmny8j":[47.20467155275237],"omy0mppbmq069":[47.20467003790039],"omy0mppbmhy9o":[47.20466852304842],"omy0mn33c1r21":[47.20425639778955],"omy0mn97n9mpq":[47.20424823187659],"omy0mn97n4lkk":[47.204240065963624],"omy0mn97ngj4x":[47.204231900050665],"omy0mn97nuoh8":[47.2042237341377]};
/* harta păstrată de cineva primește o singură dată ce a intrat între timp în joc; ce a schimbat el după aceea rămâne al lui */
const HARTA_DEL=["omy0mnk4wobkr", "omy0mnsk9mx69", "omy0mnvngi8id", "omy0mo4e9mezh", "omy0mo6xhjpcl", "omy0mobtozrf2", "omy0mohyv9ieg", "omy0mokpi43r6", "omy0mokpi00kt", "omy0mokpirvs7", "omy0mokpiffam", "omy0moo4f98g3", "omy0mosiv6hn8", "omy0mp17zy88e"];
function hmJoc(d){if(!d||!HARTA_JOC||(d.jv||0)>=HARTA_JOC.jv)return d;const v=new Set((d.ob||[]).map(o=>o.id)),ob=[];for(const o of d.ob||[]){if(HARTA_DEL.includes(o.id))continue;const c=HARTA_CH[o.id];if(c&&Math.abs(o.lat-c[0])<1e-9){if(c.length>1)ob.push({...o,lat:c[1],lon:c[2]})}else ob.push(o)}for(const o of HARTA_JOC.ob)if(!v.has(o.id)&&((o.j||0)>(d.jv||0)||!d.ob||!d.ob.length))ob.push(o);return{...d,ob,pr:{...HARTA_JOC.pr,...d.pr},jv:HARTA_JOC.jv}}
/* ================= HARTA MEA: obiecte puse cu mâna, străzi și clădiri corectate =================
   HM.ob = obiecte {id,k,lat,lon,a,s}, HM.st = străzi {w,ww,pk,su}, HM.bl = clădiri {et,ac,wall,r,nume,mag}.
   Se păstrează în browser, online (dacă jocul rulează în Claude) și în fișierul exportat. HARTA_JOC = ce a intrat deja în joc. */
const HM={ob:new Map(),st:{},bl:{},pr:{},bay:[],la:'',grp:null,sel:null,arm:null,tab:'poze',undo:[],w:null,b:null,dirty:0,sc:[],okv:[]};
const OBC=['Mobilier','Stradă','Indicatoare','Utilități','Verdeață','Garduri','Locuri pentru joc','Parcări'],OBO=[0,7,1,2,3,4,5,6];
/* forme făcute din cutii, cilindri și sfere; fața este spre +z, baza la y=0 */
const OBK=(()=>{const B=(x,y,z,a,b,c,ry,rx)=>{const g=new THREE.BoxGeometry(a,b,c);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);return g},Y=(x,y,z,r1,r2,h,n,rot)=>{const g=new THREE.CylinderGeometry(r1,r2,h,n||14);if(rot==='x')g.rotateZ(Math.PI/2);if(rot==='z')g.rotateX(Math.PI/2);g.translate(x,y,z);return g},S=(x,y,z,a,b,c)=>{const g=new THREE.SphereGeometry(1,14,9);g.scale(a,b,c);g.translate(x,y,z);return g};
 const lemn='#8a5a34',fier='#2b2e32',gri='#8d9296',beton='#b3aea3',alb='#eeeeea',ver='#2f5b3a';
 const flat=(L,c)=>L.map(([x,z,a,b,r])=>[B(x,.02,z,a,.004,b,r||0),c||'#eeeeea']);
 const stalp=(h)=>[Y(0,h/2,0,.035,.04,h,10),gri];
 const gardV=(L,h,n,c,w)=>{const o=[];for(let i=0;i<n;i++)o.push([B(-L/2+(i+.5)*L/n,h/2+.06,0,w,h,.02),c]);return o};
 const K={
 banca:{c:0,n:'Bancă',d:[1.7,.6],p:[[-.55],[0],[.55]],r:.32,g:()=>[...[-.16,-.02,.12].map(z=>[B(0,.45,z,1.7,.045,.12),lemn]),...[.62,.78].map(y=>[B(0,y,-.25,1.7,.11,.04,0,-.12),lemn]),...[-.66,.66].flatMap(x=>[[B(x,.22,.10,.06,.44,.06),fier],[B(x,.42,-.24,.06,.86,.05,0,-.10),fier],[B(x,.42,-.05,.06,.05,.44),fier]])]},
 cos:{c:0,n:'Coș de gunoi',d:[.45,.45],p:[[0]],r:.24,g:()=>[[Y(0,.42,0,.21,.18,.7,16),'#3c4247'],[Y(0,.79,0,.225,.225,.05,16),'#23272b'],[Y(0,.83,0,.15,.2,.04,16),'#15181b'],[Y(0,.04,0,.12,.14,.08,12),fier]]},
 masa:{c:0,n:'Masă cu bănci',d:[1.8,1.6],p:[[-.5],[.5]],r:.55,g:()=>[[B(0,.74,0,1.7,.05,.75),lemn],[B(0,.44,.65,1.7,.05,.26),lemn],[B(0,.44,-.65,1.7,.05,.26),lemn],...[-.6,.6].flatMap(x=>[[B(x,.37,0,.07,.74,.09),fier],[B(x,.42,0,.07,.05,1.4),fier],[B(x,.21,.62,.07,.42,.07),fier],[B(x,.21,-.62,.07,.42,.07),fier]])]},
 jardi:{c:0,n:'Jardinieră cu flori',d:[1.4,.6],p:[[-.4],[.4]],r:.32,g:()=>[[B(0,.24,0,1.4,.48,.55),beton],[B(0,.47,0,1.24,.04,.4),'#3c2c1f'],...Array.from({length:18},(_,i)=>[S(-.55+(i%9)*.137,.56+rnd(i,2)*.08,(i<9?-.1:.1)+rnd(i,3)*.05,.085,.08,.085),['#c22f4e','#e9b02d','#f3f0ea','#3f7a3a','#b0407f','#3f7a3a'][i%6]])]},
 bolard:{c:0,n:'Stâlpișor',d:[.25,.25],p:[[0]],r:.12,g:()=>[[Y(0,.42,0,.055,.06,.84,12),fier],[Y(0,.74,0,.060,.060,.08,12),alb],[S(0,.85,0,.06,.05,.06),fier]]},
 bici:{c:0,n:'Rastel de biciclete',d:[2,.6],p:[[-.7],[0],[.7]],r:.25,g:()=>[[B(0,.05,0,2,.05,.05),gri],...[-.8,-.4,0,.4,.8].flatMap(x=>{const t=new THREE.TorusGeometry(.26,.018,6,16,Math.PI);t.rotateY(Math.PI/2);t.translate(x,.08,0);return[[t,gri]]})]},
 cismea:{c:0,n:'Cișmea',d:[.6,.8],p:[[0]],r:.3,g:()=>[[B(0,.55,-.1,.34,1.1,.3),beton],[B(0,.12,.25,.5,.24,.5),beton],[Y(0,.82,.12,.02,.02,.18,8,'z'),'#a88b3f']]},
 foisor:{c:0,n:'Foișor de lemn',d:[3.4,3.4],p:[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]],r:.14,g:()=>{const L=[];for(const x of[-1.5,1.5])for(const z of[-1.5,1.5])L.push([B(x,1.2,z,.14,2.4,.14),lemn]);L.push([B(0,.08,0,3.3,.12,3.3),'#9a7146'],[B(0,.5,-1.45,2.9,.06,.35),lemn],[B(-1.45,.5,0,.35,.06,2.9),lemn],[B(1.45,.5,0,.35,.06,2.9),lemn]);const r=new THREE.ConeGeometry(2.7,1.2,4);r.rotateY(Math.PI/4);r.translate(0,2.95,0);L.push([r,'#6b3f2c']);return L}},
 bancas:{c:0,n:'Bancă fără spătar',d:[1.7,.45],p:[[-.55],[0],[.55]],r:.25,g:()=>[...[-.14,0,.14].map(z=>[B(0,.45,z,1.7,.05,.12),lemn]),...[-.6,.6].map(x=>[B(x,.22,0,.12,.44,.36),beton])]},
 cosdub:{c:0,n:'Coș pentru reciclat',d:[1.2,.45],p:[[-.35],[.35]],r:.25,g:()=>['#c8a21a','#2a5c9a','#2f5b3a'].flatMap((c,i)=>[[B(-.4+i*.4,.5,0,.36,.8,.36),c],[B(-.4+i*.4,.93,0,.38,.06,.38),'#23272b'],[B(-.4+i*.4,.78,.185,.2,.08,.01),'#15181b']])},
 terasa:{c:0,n:'Terasă cu umbrelă',d:[2.6,2.6],p:[[0],[-.85],[.85]],r:.3,g:()=>[[Y(0,1.25,0,.03,.03,2.5,8),gri],[Y(0,.72,0,.5,.5,.04,18),'#e9e6dc'],[Y(0,.03,0,.26,.28,.06,14),fier],[(()=>{const g=new THREE.ConeGeometry(1.45,.5,8);g.translate(0,2.55,0);return g})(),'#a3352c'],...[0,1,2,3].flatMap(i=>{const a=i*1.571,x=Math.sin(a)*.88,z=Math.cos(a)*.88;return[[B(x,.44,z,.42,.04,.42,a),lemn],[B(x+Math.sin(a)*.2,.68,z+Math.cos(a)*.2,.42,.46,.04,a),lemn],[B(x,.21,z,.34,.42,.34,a),fier]]})]},
 troita:{c:0,n:'Troiță de lemn',d:[1.6,1.2],p:[[0]],r:.35,g:()=>[[B(0,.12,0,1.4,.24,1),beton],[B(0,1.55,0,.22,2.7,.18),lemn],[B(0,2.15,0,1.1,.2,.16),lemn],[B(-.45,2.98,0,1.05,.06,.7,0),fier],[B(.45,2.98,0,1.05,.06,.7,0),fier],[B(0,3.08,0,1.0,.16,.6),'#6b3f2c'],[B(0,3.2,0,.5,.12,.5),'#6b3f2c'],[B(0,1.45,.1,.3,.42,.01),'#c9a55a']]},
 statuie:{c:0,n:'Bust pe soclu',d:[.9,.9],p:[[0]],r:.42,g:()=>[[B(0,.1,0,1,.2,1),beton],[B(0,.9,0,.6,1.5,.6),'#a9a59b'],[S(0,1.86,0,.3,.26,.19),'#5b4a35'],[Y(0,2.08,0,.08,.1,.2,12),'#5b4a35'],[S(0,2.28,0,.13,.17,.15),'#5b4a35']]},
 tobogan:{c:0,n:'Tobogan',d:[1,3],p:[[0,-1],[0,.6]],r:.35,g:()=>[[B(0,1.4,-.9,.8,.08,.8),'#c4161c'],...[-.36,.36].flatMap(x=>[[B(x,1,-.55,.07,2,.07),'#1f56a8'],[B(x,1,-1.25,.07,2,.07),'#1f56a8']]),[B(0,.78,.42,.55,.05,2.3,0,.56),'#e0b41c'],...[-.29,.29].map(x=>[B(x,.86,.42,.04,.2,2.3,0,.56),'#e0b41c']),...[.35,.7,1.05].map(y=>[B(0,y,-1.35,.6,.04,.06),gri])]},
 leagan:{c:0,n:'Leagăn',d:[2.6,1.6],p:[[-1.2],[1.2]],r:.25,g:()=>[[Y(0,2.1,0,.04,.04,2.6,10,'x'),'#c4161c'],...[-1.25,1.25].flatMap(x=>[[B(x,1.03,.36,.06,2.2,.06,0,-.34),'#1f56a8'],[B(x,1.03,-.36,.06,2.2,.06,0,.34),'#1f56a8']]),...[-.5,.5].flatMap(x=>[[B(x,.5,0,.42,.04,.2),'#1c1d1f'],[B(x-.19,1.3,0,.012,1.6,.012),gri],[B(x+.19,1.3,0,.012,1.6,.012),gri]])]},
 atm:{c:3,n:'Bancomat',d:[.8,.6],p:[[0]],r:.36,g:()=>[[B(0,.85,0,.75,1.7,.5),'#33424f'],[B(0,1.25,.255,.42,.32,.01),'#4c86b8'],[B(0,.95,.27,.44,.05,.12),gri],[B(0,1.78,0,.78,.18,.54),'#c4161c']]},
 hidrant:{c:3,n:'Hidrant',d:[.4,.4],p:[[0]],r:.17,g:()=>[[Y(0,.4,0,.09,.1,.8,14),'#c4161c'],[S(0,.82,0,.1,.07,.1),'#c4161c'],[Y(0,.6,0,.05,.05,.32,10,'x'),'#a01016'],[Y(0,.03,0,.15,.15,.05,14),fier]]},
 groapa:{c:1,n:'Groapă în asfalt',d:[1.1,.9],flat:1,g:()=>[[Y(0,.010,0,.55,.55,.004,9),'#3b3936'],[Y(.03,.013,.02,.42,.42,.004,8),'#22201e']]},
 insula:{c:1,n:'Separator de sens',d:[.4,3],p:[[0,-1],[0],[0,1]],r:.2,g:()=>[[B(0,.09,0,.4,.18,3),'#c9c5ba'],...[-1.2,1.2].map(z=>[B(0,.092,z,.41,.18,.3),'#c4161c'])]},
 loc:{c:7,n:'Loc obișnuit',d:[2.5,5],flat:1,g:()=>flat([[-1.25,0,.12,5],[1.25,0,.12,5],[0,2.44,2.5,.12]])},
 locm:{c:7,n:'Loc cu mașină',d:[2.5,5],flat:1,car:1,g:()=>flat([[-1.25,0,.12,5],[1.25,0,.12,5],[0,2.44,2.5,.12]])},
 locl:{c:7,n:'Loc în lungul străzii',d:[5.8,2.2],flat:1,g:()=>flat([[0,1.1,5.8,.12],[-2.9,0,.12,2.2],[2.9,0,.12,2.2]])},
 loch:{c:7,n:'Loc pentru dizabilități',cl:'#1f56a8',zn:'hand',d:[3.6,5],flat:1,g:()=>[[B(0,.012,0,3.5,.004,4.9),'#1f56a8'],...flat([[-1.8,0,.12,5],[1.8,0,.12,5],[0,2.44,3.6,.12],[-.1,-.3,.14,1.1],[.15,-.8,.6,.14],[.42,-1.1,.14,.6],[.1,.05,.5,.13]]),[Y(-.1,.022,.55,.16,.16,.005,16),alb]]},
 parcom:{c:7,n:'Parcometru',d:[.55,.45],p:[[0]],r:.26,g:()=>{const co='#3d4247',br='#b9a07c',px=(x,y,a,b,c,z)=>[B(x,y,.196+(z||0),a,b,.012),c];return[[B(0,.05,0,.56,.10,.44),'#8f8c85'],[B(0,.94,0,.46,1.70,.34),co],[B(0,1.81,0,.50,.05,.38),'#2c3034'],[B(0,.95,.178,.39,1.62,.03),br],
  px(0,1.63,.24,.15,'#1d2226'),px(0,1.63,.20,.11,'#8fb0b4',.006),px(-.1,1.47,.05,.05,'#3fa35a'),px(0,1.47,.05,.05,'#d8b13a'),px(.1,1.47,.05,.05,'#c23b34'),px(0,1.33,.28,.035,'#4a4032'),px(0,1.285,.22,.022,'#4a4032'),px(-.09,1.15,.13,.10,'#23282c'),px(-.09,1.15,.09,.018,'#d9dcdd',.006),px(.1,1.15,.11,.13,'#2a2f34'),px(.1,1.17,.07,.05,'#4c86b8',.006),px(0,.95,.20,.05,'#23282c'),px(0,.78,.24,.14,'#2a2e32'),px(0,.76,.18,.08,'#0f1113',.006),px(0,.50,.30,.18,'#e9e4d6'),px(0,.54,.24,.02,'#4a4032',.006),px(0,.49,.24,.02,'#4a4032',.006),px(0,.445,.16,.02,'#4a4032',.006),
  [B(.236,1.2,0,.012,.34,.26),'#1f56a8'],[B(-.236,1.2,0,.012,.34,.26),'#1f56a8'],...[1,-1].flatMap(k=>[[B(k*.244,1.2,.035*k,.006,.22,.035),alb],[B(k*.244,1.29,-.01*k,.006,.035,.09),alb],[B(k*.244,1.2,-.01*k,.006,.035,.09),alb],[B(k*.244,1.245,-.05*k,.006,.10,.035),alb]]),
  [Y(0,2.25,0,.028,.03,.86,8),co],[B(0,2.72,0,.56,.035,.40,0,.55),'#2b2f33'],[B(0,2.742,.012,.52,.012,.36,0,.55),'#16243c']]}},
 loch2:{c:7,n:'Dizabilități, loc îngust',cl:'#1f56a8',zn:'hand',d:[2.5,5],flat:1,g:()=>[[B(0,.012,0,2.4,.004,4.9),'#1f56a8'],...flat([[-1.25,0,.12,5],[1.25,0,.12,5],[-.1,-.3,.14,1.1],[.15,-.8,.6,.14],[.42,-1.1,.14,.6],[.1,.05,.5,.13]]),[Y(-.1,.022,.55,.16,.16,.005,16),alb]]},
 locf2:{c:7,n:'Mama și copilul, loc îngust',cl:'#c9568f',zn:'mama',d:[2.5,5],flat:1,g:()=>[[B(0,.012,0,2.4,.004,4.9),'#c9568f'],...flat([[-1.25,0,.12,5],[1.25,0,.12,5],[.4,-.1,.42,.9],[.28,-1,.15,.9],[.52,-1,.15,.9],[-.45,-.55,.32,.6],[-.53,-1.15,.12,.6],[-.37,-1.15,.12,.6]]),[Y(.4,.022,.62,.2,.2,.005,18),alb],[Y(-.45,.022,-.04,.17,.17,.005,18),alb]]},
 locf:{c:7,n:'Mama și copilul',cl:'#c9568f',zn:'mama',d:[3.6,5],flat:1,g:()=>[[B(0,.012,0,3.5,.004,4.9),'#c9568f'],...flat([[-1.8,0,.12,5],[1.8,0,.12,5],[0,2.44,3.6,.12],[.5,-.1,.42,.9],[.38,-1,.15,.9],[.62,-1,.15,.9],[.08,.12,.6,.13,.5],[-.45,-.55,.32,.6],[-.53,-1.15,.12,.6],[-.37,-1.15,.12,.6]]),[Y(.5,.022,.62,.2,.2,.005,18),alb],[Y(-.45,.022,-.04,.17,.17,.005,18),alb]]},
 locp:{c:7,n:'Loc cu plată',cl:'#3f7fd0',zn:'str',d:[2.5,5],flat:1,g:()=>[...flat([[-1.25,0,.12,5],[1.25,0,.12,5],[0,2.44,2.5,.12]],'#3f7fd0'),...flat([[.3,-.2,.18,1.5],[0,.46,.7,.18],[0,-.18,.7,.18],[-.3,.14,.18,.7]],'#3f7fd0')]},
 locpl:{c:7,n:'Cu plată, în lung',cl:'#3f7fd0',zn:'str',d:[5.8,2.2],flat:1,g:()=>[...flat([[0,1.1,5.8,.12],[-2.9,0,.12,2.2],[2.9,0,.12,2.2]],'#3f7fd0'),...flat([[.3,-.1,.16,1.3],[0,.46,.7,.16],[0,-.1,.7,.16],[-.3,.18,.16,.6]],'#3f7fd0')]},
 locr:{c:7,n:'Loc de locatar',cl:'#e0b41c',zn:'rez',d:[2.5,5],flat:1,g:()=>[...flat([[-1.25,0,.12,5],[1.25,0,.12,5],[0,2.44,2.5,.12]],'#e0b41c'),...flat([[.3,-.2,.18,1.5],[0,.46,.7,.18],[0,-.18,.7,.18],[-.3,.14,.18,.7],[-.08,-.58,.18,.95,.75]],'#e0b41c')]},
 locrl:{c:7,n:'Locatar, în lung',cl:'#e0b41c',zn:'rez',d:[5.8,2.2],flat:1,g:()=>[...flat([[0,1.1,5.8,.12],[-2.9,0,.12,2.2],[2.9,0,.12,2.2]],'#e0b41c'),...flat([[.3,-.1,.16,1.3],[0,.46,.7,.16],[0,-.1,.7,.16],[-.3,.18,.16,.6],[-.08,-.42,.16,.8,.75]],'#e0b41c')]},
 loce:{c:7,n:'Loc electric',cl:'#2c8a45',zn:'ev',d:[2.6,5],flat:1,g:()=>[[B(0,.012,0,2.5,.004,4.9),'#2c8a45'],...flat([[-1.3,0,.12,5],[1.3,0,.12,5],[0,2.44,2.6,.12],[-.1,.35,.24,1,-.5],[0,-.12,.8,.2],[.1,-.6,.24,1,-.5]])]},
 loct:{c:7,n:'Loc de taxi',cl:'#e9c31e',zn:'taxi',d:[2.5,5],flat:1,g:()=>[...flat([[-1.25,0,.12,5],[1.25,0,.12,5],[0,2.44,2.5,.12]],'#e9c31e'),...flat([[0,-.3,.2,1.4],[0,.5,1,.2]],'#e9c31e')]},
 incarc:{c:7,n:'Stație de încărcare',d:[.8,.5],p:[[0]],r:.32,g:()=>[[B(0,.08,0,.9,.16,.6),beton],[B(0,1.05,0,.62,1.8,.36),'#eef0f0'],[B(0,1.9,0,.64,.12,.38),'#2c8a45'],[B(0,1.45,.185,.40,.30,.01),'#12202a'],[B(0,1.45,.192,.30,.05,.004),'#4fd07a'],[B(0,1.0,.185,.10,.36,.01,0),'#2c8a45'],...[-.36,.36].flatMap(x=>[[B(x,1.05,.02,.08,.22,.12),'#1b1e21'],[Y(x*1.12,.72,.05,.018,.018,.7,8),'#1b1e21'],[Y(x*.8,.40,.05,.018,.018,.32,8,'x'),'#1b1e21']])]},
 autom:{c:7,n:'Automat de parcare',d:[.4,.4],p:[[0]],r:.2,g:()=>[[Y(0,.5,0,.09,.12,1,12),'#33424f'],[B(0,1.25,0,.36,.6,.26),'#1f56a8'],[B(0,1.36,.135,.24,.14,.01),'#cfe0c8'],[B(0,1.17,.135,.22,.08,.01),'#15181b'],[B(0,1.6,0,.30,.16,.03),'#f1f2f0'],[B(0,1.6,.02,.06,.1,.01),'#1f56a8']]},
 bariera:{c:7,n:'Barieră',d:[4,.4],p:[[-1.9]],r:.2,g:()=>[[B(-1.9,.5,0,.3,1,.3),'#e0a21c'],...Array.from({length:8},(_,i)=>[B(-1.55+i*.45,.92,0,.45,.09,.05),i%2?'#c4161c':'#f1efe9']),[B(1.95,.45,0,.07,.9,.07),fier]]},
 opritor:{c:7,n:'Opritor de roți',d:[1.8,.2],flat:1,g:()=>[[B(0,.05,0,1.8,.1,.15),'#1c1d1f'],...[-.6,0,.6].map(x=>[B(x,.052,0,.22,.1,.155),'#e0b41c'])]},
 zebra:{c:1,n:'Trecere de pietoni',d:[7,4],flat:1,g:()=>flat(Array.from({length:7},(_,i)=>[-3+i,0,.5,4]))},
 limit:{c:1,n:'Limitator de viteză',d:[6,.9],flat:1,bump:1,g:()=>Array.from({length:12},(_,i)=>[(()=>{const g=new THREE.CylinderGeometry(.45,.45,.5,14,1,false,-1.2,2.4);g.rotateZ(Math.PI/2);g.scale(1,.17,1);g.translate(-2.75+i*.5,.0,0);return g})(),i%2?'#e0b41c':'#1c1d1f'])},
 capac:{c:1,n:'Capac de canal',d:[.7,.7],flat:1,g:()=>[[Y(0,.012,0,.34,.34,.006,24),'#4b4a48'],[Y(0,.016,0,.29,.29,.006,24),'#2f2e2d'],...[-.15,0,.15].map(x=>[B(x,.021,0,.03,.003,.42),'#5a5855'])]},
 sageata:{c:1,n:'Săgeată înainte',d:[.8,3],flat:1,g:()=>[...flat([[0,-.4,.16,2]]),[(()=>{const g=new THREE.CylinderGeometry(.42,.42,.004,3);g.scale(1,1,1.5);g.translate(0,.02,.95);return g})(),alb]]},
 con:{c:1,n:'Con de semnalizare',d:[.4,.4],p:[[0]],r:.14,g:()=>[[Y(0,.02,0,.2,.21,.04,4),'#1d1d1f'],[Y(0,.17,0,.105,.15,.26,14),'#e2521b'],[Y(0,.36,0,.075,.103,.12,14),'#f1efe9'],[Y(0,.5,0,.03,.073,.17,14),'#e2521b']]},
 ...Object.fromEntries([['stop','STOP'],['cedeaza','Cedează trecerea'],['trecere','Trecere pietoni'],['parcare','Parcare'],['interzis','Acces interzis'],['l30','Limită 30'],['l50','Limită 50'],['nostop','Oprirea interzisă'],['dreapta','Sens obligatoriu'],['copii','Atenție, copii'],['p_hand','P dizabilități'],['p_mama','P mama și copilul'],['p_plata','P cu plată'],['p_ev','P încărcare electrică'],['p_taxi','P taxi'],['unic','Sens unic'],['prio','Drum cu prioritate'],['girat','Sens giratoriu'],['stanga','Interzis la stânga'],['fundat','Fundătură']].map(([k,n],i)=>['s_'+k,{c:2,n,d:[.6,.2],p:[[0]],r:.08,sg:i,g:()=>[stalp(2.75)]}])),
 strada:{c:2,n:'Tăbliță cu numele străzii',d:[1,.2],p:[[0]],r:.08,nume:1,g:()=>[stalp(2.7),[B(0,2.5,.03,.96,.26,.03),'#1b4b9b']]},
 statie:{c:3,n:'Stație de autobuz',d:[3.6,1.6],p:[[-1.6,-.6],[-.8,-.6],[0,-.6],[.8,-.6],[1.6,-.6]],r:.3,g:()=>[[B(0,2.45,0,3.7,.10,1.7),'#33424f'],...[-1.72,1.72].flatMap(x=>[[B(x,1.2,-.68,.08,2.4,.08),fier],[B(x,1.2,.55,.06,2.4,.06),fier]]),[B(0,1.3,-.70,3.4,1.7,.03),'#a9c3cc'],[B(-1.72,1.3,-.1,.03,1.7,1.1),'#a9c3cc'],[B(0,.46,-.42,2.6,.05,.34),lemn],[B(-1,.22,-.42,.06,.44,.3),fier],[B(1,.22,-.42,.06,.44,.3),fier],[B(0,2.62,.8,1.6,.26,.05),'#1f56a8']]},
 chiosc:{c:3,n:'Chioșc',d:[2.6,2.2],p:[[-.8,-.5],[.8,-.5],[-.8,.5],[.8,.5],[0,0]],r:.62,g:()=>[[B(0,1.2,0,2.5,2.4,2.1),'#dfe3e4'],[B(0,1.45,1.06,1.9,1.0,.03),'#2c3a44'],[B(0,.93,1.2,2.0,.05,.35),gri],[B(0,2.5,.25,2.9,.12,2.8),'#a3352c'],[B(0,2.3,1.40,2.6,.3,.05),'#a3352c']]},
 tomberon:{c:3,n:'Tomberon mare',d:[1.4,1],p:[[-.35],[.35]],r:.45,g:()=>[[B(0,.72,0,1.35,1.0,.9),ver],[(()=>{const g=new THREE.CylinderGeometry(.5,.5,1.38,16,1,false,-Math.PI/2,Math.PI);g.rotateZ(Math.PI/2);g.scale(1,.6,.95);g.translate(0,1.2,0);return g})(),'#26492f'],...[-.55,.55].flatMap(x=>[-.35,.35].map(z=>[Y(x,.1,z,.1,.1,.08,10,'x'),'#151617']))]},
 contm:{c:3,n:'Container metalic',d:[1.4,1.1],p:[[-.35],[.35]],r:.45,g:()=>{const z='#8b9195',z2='#6f757a',L=[[B(0,.80,.44,1.3,.86,.04),z],[B(0,.80,-.44,1.3,.86,.04),z],[B(-.64,.80,0,.04,.86,.88),z],[B(.64,.80,0,.04,.86,.88),z],[B(0,.42,0,1.26,.05,.86),'#3b3f42'],[B(0,1.24,.47,1.38,.07,.07),z2],[B(0,1.24,-.47,1.38,.07,.07),z2]];for(const x of[-.66,.66]){L.push([Y(x,1.22,0,.46,.46,.04,18,'x'),z]);for(const q of[-.36,.36])L.push([Y(x*.8,.13,q,.13,.13,.07,12,'x'),'#1b1d1f'],[B(x*.8,.30,q,.05,.24,.05),z2])}for(const x of[-.42,-.14,.14,.42])L.push([B(x,.80,.465,.05,.8,.02),z2]);L.push([B(-.5,.95,.468,.13,.17,.006),'#c8382d'],[B(.5,.95,.468,.13,.17,.006),'#e8e6e0']);return L}},
 contp:{c:3,n:'Container albastru',d:[1.3,1],p:[[-.35],[.35]],r:.45,g:()=>[[B(0,.72,0,1.14,.82,.84),'#1f4c96'],[B(0,1.16,0,1.3,.08,1.0),'#2356a8'],[B(0,1.05,.44,1.2,.14,.05),'#2356a8'],[B(0,1.205,-.1,1.1,.02,.6),'#12171d'],[B(.2,.85,.425,.34,.2,.006),'#e6e8ea'],...[-.45,.45].flatMap(x=>[-.32,.32].flatMap(z=>[[Y(x,.12,z,.12,.12,.07,12,'x'),'#1b1d1f'],[B(x,.27,z,.06,.12,.06),'#33383c']]))]},
 reciclu:{c:3,n:'Punct de reciclare',d:[5.6,1.5],p:[[-2.3],[-1.2],[0],[1.2],[2.3]],r:.7,g:()=>{const L=[[B(0,1.0,-.62,5.5,2.0,.06),'#4a4f53'],[B(0,2.08,0,5.7,.18,1.5),'#26292c'],[B(0,.06,0,5.5,.12,1.4),'#3a3e41']],K=['#23262a','#23262a','#d9a514','#2a5fb0','#2f8f4a'];for(let i=0;i<=5;i++)L.push([B(-2.7+i*1.08,1.02,0,.07,2.0,1.36),'#3b4044']);for(const s of[1,-1])L.push([B(s*2.745,1.05,0,.03,1.7,1.2),'#e6e8e8']);K.forEach((c,i)=>{const x=-2.16+i*1.08;L.push([B(x,.78,.63,.96,1.32,.05),'#e9ebea'],[B(x,1.66,.60,.96,.44,.05),c],[B(x,1.66,.635,.56,.24,.02),'#0c0e10'],[B(x,1.93,.64,.96,.10,.05),'#2b2f33'],[B(x,1.02,.66,.34,.34,.01),c],[B(x+.38,.8,.67,.04,.16,.03),'#6d7276']);});return L}},
 ecran:{c:3,n:'Panou electronic',d:[3.8,.4],p:[[-1.25],[1.25]],r:.16,g:()=>[[B(-1.25,.95,0,.14,1.9,.14),'#7f868b'],[B(1.25,.95,0,.14,1.9,.14),'#7f868b'],[B(0,3.15,0,3.8,2.75,.26),'#c9cdd0'],[B(0,3.2,.135,3.62,2.5,.02),'#15171a']]},
 pubele:{c:3,n:'Pubele pe culori',d:[2,.7],p:[[-.7],[0],[.7]],r:.3,g:()=>['#c8a21a','#2a5c9a','#2f5b3a'].flatMap((c,i)=>{const x=-.7+i*.7,g=new THREE.CylinderGeometry(.40,.29,.86,4,1);g.rotateY(Math.PI/4);g.translate(x,.53,0);return[[g,c],[B(x,.985,.02,.60,.07,.66),c],[B(x,.95,-.34,.5,.05,.07),'#1c1e20'],[Y(x,.11,-.24,.11,.11,.5,10,'x'),'#151617']]})},
 lampa:{c:3,n:'Stâlp de iluminat',d:[.4,1.6],p:[[0]],r:.14,g:()=>[[Y(0,3.6,0,.055,.09,7.2,10),fier],[B(0,7.15,.7,.07,.07,1.5),fier],[B(0,7.1,1.4,.22,.07,.6),'#d9d6c8'],[Y(0,.2,0,.13,.15,.4,10),fier]]},
 lampap:{c:3,n:'Lampă de parc',d:[.5,.5],p:[[0]],r:.12,g:()=>[[Y(0,1.6,0,.04,.06,3.2,10),fier],[S(.28,3.2,0,.17,.17,.17),'#f3efe2'],[S(-.28,3.2,0,.17,.17,.17),'#f3efe2'],[B(0,3.05,0,.6,.04,.04),fier],[Y(0,.12,0,.1,.13,.24,10),fier]]},
 stalpb:{c:3,n:'Stâlp de beton',d:[.4,.4],p:[[0]],r:.2,g:()=>[[Y(0,4.2,0,.10,.18,8.4,10),'#aeaba2'],[B(0,8.1,0,.9,.08,.08),'#4a4d50'],[B(0,7.2,0,.4,.1,.07),'#4a4d50']]},
 cutie:{c:3,n:'Cutie electrică',d:[.8,.4],p:[[0]],r:.35,g:()=>[[B(0,.62,0,.78,1.1,.36),'#a9aca6'],[B(0,1.19,0,.84,.05,.42),'#8f928d'],[B(0,.62,.185,.02,1.0,.005),'#5b5e5a'],[B(.12,.95,.186,.12,.12,.004),'#e0b41c'],[B(0,.04,0,.8,.1,.4),beton]]},
 gaz:{c:3,n:'Cutie de gaze',d:[.5,.3],p:[[0]],r:.25,g:()=>[[B(0,.45,0,.5,.6,.26),'#d9b21e'],[Y(-.15,.12,0,.02,.02,.24,8),'#d9b21e'],[Y(.15,.12,0,.02,.02,.24,8),'#d9b21e']]},
 panou:{c:3,n:'Panou publicitar',d:[4.2,.5],p:[[-1.4],[1.4]],r:.16,g:()=>[[B(-1.4,1.6,0,.16,3.2,.16),fier],[B(1.4,1.6,0,.16,3.2,.16),fier],[B(0,4.0,0,4.2,2.2,.18),'#3b4046'],[B(0,4.0,.10,4.0,2.0,.01),'#e9e4d6'],[B(0,4.45,.108,2.9,.36,.005),'#a3352c'],[B(0,3.75,.108,3.3,.16,.005),'#6d7277'],[B(0,3.45,.108,2.6,.16,.005),'#6d7277']]},
 afis:{c:3,n:'Panou de afișaj',d:[1.4,.3],p:[[-.6],[.6]],r:.12,g:()=>[[B(-.62,1,0,.07,2,.07),fier],[B(.62,1,0,.07,2,.07),fier],[B(0,1.35,0,1.3,1.1,.05),lemn],...[[-.4,1.55,'#f3f0ea'],[.05,1.5,'#e9d38a'],[.42,1.6,'#cfe0ea'],[-.3,1.1,'#f0c7b8'],[.25,1.12,'#f3f0ea']].map(([x,y,c])=>[B(x,y,.03,.3,.38,.005),c])]},
 steag:{c:3,n:'Catarg cu steag',d:[.3,.3],p:[[0]],r:.1,g:()=>[[Y(0,3.5,0,.03,.05,7,10),'#d8dadb'],[B(.27,6.4,0,.5,.95,.012),'#1a3f93'],[B(.77,6.4,.0,.5,.95,.012),'#f0c419'],[B(1.27,6.4,0,.5,.95,.012),'#c3202b']]},
 tei:{c:4,n:'Copac rotund',d:[4,4],tr:0,p:[[0]],r:.25},cop2:{c:4,n:'Copac înalt',d:[3.4,3.4],tr:8,p:[[0]],r:.22},mest:{c:4,n:'Mesteacăn, plop',d:[2.4,2.4],tr:1,p:[[0]],r:.18},mic:{c:4,n:'Copac mic de stradă',d:[2.6,2.6],tr:9,p:[[0]],r:.18,sm:1},brad:{c:4,n:'Brad',d:[3.6,3.6],tr:3,p:[[0]],r:.25},tuia:{c:4,n:'Tuia',d:[1.2,1.2],tr:2},tufa:{c:4,n:'Tufă',d:[1.6,1.4],tr:4},gardv:{c:4,n:'Gard viu (3 m)',d:[3,.9],tr:6,row:1},
 flori:{c:4,n:'Rond de flori',d:[2,2],g:()=>[[Y(0,.08,0,1,1.05,.16,26),beton],[Y(0,.15,0,.9,.9,.06,26),'#3c2c1f'],...Array.from({length:44},(_,i)=>{const a=i*2.4,r=Math.sqrt((i+.5)/44)*.84;return[S(Math.cos(a)*r,.24+rnd(i,4)*.06,Math.sin(a)*r,.10,.09,.10),['#c22f4e','#3f7a3a','#e9b02d','#f3f0ea','#4a8a40'][i%5]]})]},
 iarba:{c:4,n:'Petic de iarbă',d:[4,4],flat:1,g:()=>[[B(0,.02,0,4,.03,4),'#5d8a45']]},
 coslem:{c:0,n:'Coș din lemn',d:[.5,.5],p:[[0]],r:.28,g:()=>[[B(0,.03,0,.5,.06,.5),'#3a332c'],[B(0,.46,0,.40,.80,.40),'#3b2a20'],...[-.18,-.06,.06,.18].flatMap(k=>[[B(k,.47,.215,.095,.82,.025),'#7b5a41'],[B(k,.47,-.215,.095,.82,.025),'#7b5a41'],[B(.215,.47,k,.025,.82,.095),'#7b5a41'],[B(-.215,.47,k,.025,.82,.095),'#7b5a41']]),[B(0,.91,0,.52,.05,.52),'#c9b48f'],[B(0,.94,0,.26,.012,.26),'#17120e']]},
 garcuri:{c:5,n:'Gărduț cu arcuri (3 m)',d:[3,.12],w:3,h:.5,g:()=>{const o=[],W=k=>{const y=x=>.27+.19*k*Math.sin((x+1.5)/1.5*2*Math.PI),n=48;for(let i=0;i<n;i++){const a=-1.5+3*i/n,b=a+3/n,l=Math.hypot(b-a,y(b)-y(a)),g=new THREE.BoxGeometry(l+.01,.013,.03);g.rotateZ(Math.atan2(y(b)-y(a),b-a));g.translate((a+b)/2,(y(a)+y(b))/2,k*.008);o.push([g,fier])}};W(1);W(-1);
  for(let i=0;i<=4;i++)o.push([B(-1.5+i*.75,.14,0,.024,.28,.03),fier]);
  for(const x of[-.375,1.125]){const c=new THREE.TorusGeometry(.14,.012,6,22);c.rotateX(Math.PI/2);c.translate(x,.47,0);o.push([c,fier],[B(x,.27,0,.014,.38,.014),fier])}return o}},
 gfier:{c:5,n:'Gard de fier (3 m)',d:[3,.15],w:3,h:1.3,g:()=>[[B(0,.3,0,3,.04,.03),fier],[B(0,1.15,0,3,.04,.03),fier],...gardV(3,1.25,20,fier,.02),[B(-1.5,.7,0,.08,1.4,.08),fier],[B(1.5,.7,0,.08,1.4,.08),fier]]},
 gbeton:{c:5,n:'Gard de beton (3 m)',d:[3,.2],w:3,h:1.7,g:()=>[[B(0,.8,0,2.9,1.6,.07),'#bdb7aa'],[B(-1.5,.9,0,.16,1.8,.16),beton],[B(1.5,.9,0,.16,1.8,.16),beton],...[.35,.8,1.25].map(y=>[B(0,y,.04,2.8,.03,.01),'#98938a'])]},
 glemn:{c:5,n:'Gard de lemn (3 m)',d:[3,.15],w:3,h:1.3,g:()=>[[B(0,.35,-.03,3,.07,.04),'#6f4a2c'],[B(0,1.05,-.03,3,.07,.04),'#6f4a2c'],...gardV(3,1.3,22,'#8a5f3a',.11)]},
 gtabla:{c:5,n:'Gard de tablă (3 m)',d:[3,.12],w:3,h:1.7,g:()=>Array.from({length:20},(_,i)=>[B(-1.425+i*.15,.87,i%2?.015:-.015,.15,1.7,.02),i%2?'#5a3527':'#4d2c20'])},
 gplasa:{c:5,n:'Gard de plasă (3 m)',d:[3,.1],w:3,h:1.4,g:()=>[[Y(-1.5,.75,0,.03,.03,1.5,8),'#4b7a45'],[Y(1.5,.75,0,.03,.03,1.5,8),'#4b7a45'],...Array.from({length:21},(_,i)=>[B(-1.5+i*.15,.75,0,.008,1.35,.008),'#7d8a80']),...Array.from({length:8},(_,i)=>[B(0,.12+i*.18,0,3,.008,.008),'#7d8a80'])]},
 poarta:{c:5,n:'Poartă (3,5 m)',d:[3.5,.2],w:3.5,h:1.7,g:()=>[[B(-1.75,1,0,.22,2,.22),beton],[B(1.75,1,0,.22,2,.22),beton],[B(-.82,.95,0,1.6,1.6,.05),'#5a3527'],[B(.82,.95,0,1.6,1.6,.05),'#5a3527'],[B(-.06,1,.05,.03,.2,.05),gri]]},
 parapet:{c:5,n:'Parapet metalic (3 m)',d:[3,.2],w:3,h:.8,g:()=>[[B(0,.62,0,3,.3,.05),'#a9adb1'],[B(-1.2,.35,-.05,.08,.7,.08),'#8b8f93'],[B(1.2,.35,-.05,.08,.7,.08),'#8b8f93']]}};
 for(const[k,n,c]of[['amb','Stația de salvare','#c5161d'],['upu','UPU: ajung pacienții','#1b6d8f'],['pol','Poliția: de aici pleacă','#17317c']])K['p_'+k]={c:6,n,d:[2.4,2.4],loc:k,g:()=>[[Y(0,1.2,0,.05,.05,2.4,8),gri],[B(.55,2,0,1.1,.75,.05),c]]};
 for(const k in K)K[k].k=k;return K})();
/* indicatoarele, desenate într-o singură imagine */
let sgT=null;const sgTex=()=>sgT=sgT||tex(1280,1024,g=>{const c=(i,f)=>{g.save();g.translate((i%5)*256+128,Math.floor(i/5)*256+128);f();g.restore()},disc=(r,f)=>{g.fillStyle=f;g.beginPath();g.arc(0,0,r,0,7);g.fill()},tri=(r,f,s)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<3;i++){const a=i*2.0944+(s>0?-1.5708:1.5708);g.lineTo(Math.cos(a)*r,Math.sin(a)*r+(s>0?r*.2:-r*.2))}g.closePath();g.fill()},T=(t,s,y,f)=>{g.fillStyle=f;g.font='800 '+s+'px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,y)},sq=(f,r)=>{g.fillStyle=f;g.fillRect(-r,-r,2*r,2*r)};g.clearRect(0,0,1280,1024);
 const oct=(r,f)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<8;i++){const a=(i+.5)*.7854;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()},om=()=>{g.strokeStyle=g.fillStyle='#111';g.lineCap='round';g.lineWidth=13;g.beginPath();g.arc(8,-28,12,0,7);g.fill();g.beginPath();g.moveTo(4,-8);g.lineTo(-2,28);g.lineTo(-24,56);g.moveTo(-2,28);g.lineTo(22,56);g.moveTo(4,-4);g.lineTo(26,12);g.moveTo(4,-4);g.lineTo(-22,12);g.stroke()};
 c(0,()=>{oct(122,'#fff');oct(113,'#c4161c');T('STOP',74,4,'#fff')});c(1,()=>{tri(128,'#c4161c',-1);tri(82,'#fff',-1)});c(2,()=>{sq('#fff',116);sq('#1f56a8',109);tri(92,'#fff',1);g.scale(.72,.72);g.translate(0,18);om()});c(3,()=>{sq('#fff',116);sq('#1f56a8',109);T('P',190,8,'#fff')});c(4,()=>{disc(122,'#fff');disc(115,'#c4161c');g.fillStyle='#fff';g.fillRect(-82,-19,164,38)});
 for(const[i,t]of[[5,'30'],[6,'50']])c(i,()=>{disc(122,'#c4161c');disc(92,'#fff');T(t,108,6,'#111')});c(7,()=>{disc(122,'#c4161c');disc(98,'#1f56a8');g.strokeStyle='#c4161c';g.lineWidth=24;for(const s of[1,-1]){g.beginPath();g.moveTo(-70*s,-70);g.lineTo(70*s,70);g.stroke()}});c(8,()=>{disc(122,'#fff');disc(115,'#1f56a8');g.strokeStyle=g.fillStyle='#fff';g.lineWidth=24;g.beginPath();g.moveTo(-60,0);g.lineTo(30,0);g.stroke();g.beginPath();g.moveTo(82,0);g.lineTo(18,-48);g.lineTo(18,48);g.fill()});c(9,()=>{tri(128,'#c4161c',1);tri(88,'#fff',1);g.save();g.translate(-14,16);g.scale(.62,.62);om();g.restore();g.save();g.translate(28,24);g.scale(.5,.5);om();g.restore()});
 // încă zece: parcări speciale, sens unic, prioritate, giratoriu
 const P=(i,f)=>c(i,()=>{sq('#fff',116);sq('#1f56a8',109);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='800 128px Arial,sans-serif';g.fillText('P',0,-42);g.save();g.translate(0,58);g.fillStyle='#fff';g.fillRect(-100,-42,200,86);f();g.restore()});
 P(10,()=>{g.strokeStyle=g.fillStyle='#1f56a8';g.lineWidth=9;g.beginPath();g.arc(-6,-26,9,0,7);g.fill();g.beginPath();g.moveTo(-6,-14);g.lineTo(-4,10);g.lineTo(18,10);g.lineTo(26,32);g.stroke();g.beginPath();g.arc(-4,14,21,.5,4);g.stroke()});
 P(11,()=>{g.strokeStyle=g.fillStyle='#b03a78';g.lineWidth=9;for(const[x,k]of[[-20,1],[24,.68]]){g.beginPath();g.arc(x,-26*k+(1-k)*30,9*k+1,0,7);g.fill();g.beginPath();g.moveTo(x,-12*k+(1-k)*30);g.lineTo(x-17*k,20*k+(1-k)*28);g.lineTo(x+17*k,20*k+(1-k)*28);g.fill();g.fillRect(x-8*k,18*k+(1-k)*28,6*k,16);g.fillRect(x+2*k,18*k+(1-k)*28,6*k,16)}});
 P(12,()=>T('CU PLATĂ',38,2,'#1f56a8'));P(13,()=>{g.fillStyle='#2c8a45';g.beginPath();for(const[x,y]of[[8,-38],[-24,6],[-4,6],[-10,40],[24,-8],[4,-8]])g.lineTo(x,y);g.fill()});P(14,()=>T('TAXI',62,3,'#111'));
 c(15,()=>{sq('#fff',116);sq('#1f56a8',109);g.fillStyle='#fff';g.fillRect(-15,-30,30,115);g.beginPath();g.moveTo(0,-92);g.lineTo(56,-20);g.lineTo(-56,-20);g.fill()});
 c(16,()=>{g.rotate(.7854);sq('#111',90);sq('#fff',86);sq('#f0b90b',62)});
 c(17,()=>{disc(122,'#fff');disc(115,'#1f56a8');g.strokeStyle=g.fillStyle='#fff';g.lineWidth=20;for(let i=0;i<3;i++){g.save();g.rotate(i*2.0944);g.beginPath();g.arc(0,0,58,-.2,1.25);g.stroke();g.translate(58,0);g.rotate(-.25);g.beginPath();g.moveTo(-26,2);g.lineTo(26,2);g.lineTo(0,-36);g.fill();g.restore()}});
 c(18,()=>{disc(122,'#c4161c');disc(94,'#fff');g.strokeStyle=g.fillStyle='#111';g.lineWidth=20;g.beginPath();g.moveTo(30,62);g.lineTo(30,-14);g.lineTo(-24,-14);g.stroke();g.beginPath();g.moveTo(-68,-14);g.lineTo(-22,-46);g.lineTo(-22,18);g.fill();g.save();g.rotate(.7854);g.fillStyle='#c4161c';g.fillRect(-104,-9,208,18);g.restore()});
 c(19,()=>{sq('#fff',116);sq('#1f56a8',109);g.fillStyle='#fff';g.fillRect(-17,-30,34,118);g.fillStyle='#c4161c';g.fillRect(-62,-66,124,36)});
});
/* ---------- păstrarea ---------- */
const hmData=()=>({v:1,jv:HARTA_JOC.jv,la:HM.la,ob:[...HM.ob.values()],st:HM.st,bl:HM.bl,pr:HM.pr,sc:HM.sc,okv:HM.okv});
function hmSet(d){HM.ob=new Map((d.ob||[]).filter(o=>o&&OBK[o.k]&&isFinite(o.lat)&&isFinite(o.lon)).map(o=>[o.id,{id:String(o.id),k:o.k,lat:+o.lat,lon:+o.lon,a:+o.a||0,s:clamp(+o.s||1,.3,3),t:o.t?String(o.t).slice(0,40):undefined}]));HM.st=d.st||{};HM.bl=d.bl||{};HM.pr=d.pr||{};HM.sc=d.sc||[];HM.okv=d.okv||[];HM.la=d.la||'';hmBl()}
const hmLoc=()=>store('readwrite',o=>o.put(hmData(),'harta-mea')).then(()=>true,()=>false);
addEventListener('pagehide',()=>{if(HM.dirty)hmLoc()});addEventListener('beforeunload',e=>{if(HM.dirty||[...ED.pins.values()].some(p=>p.busy)){e.preventDefault();e.returnValue=''}});
let hmT=0;function hmSave(){HM.la=new Date().toISOString();EX.parts=null;$('edExp').textContent='Descarcă harta mea';HM.dirty=1;clearTimeout(hmT);hmLoc();hmT=setTimeout(async()=>{const d=hmData(),ok=await hmLoc();HM.noL=!ok;if(ED.db)try{await ED.db.doc('harta/a-mea').set({d:JSON.stringify(d),la:d.la});HM.on=true;HM.er=''}catch(e){HM.er='Salvarea online nu a mers acum; rămâne în acest browser.'}HM.dirty=0;hmStat()},500);hmStat()}
function hmStat(){const n=HM.ob.size,s=Object.keys(HM.st).length,b=Object.keys(HM.bl).length,pn=Object.keys(HM.pr).length,L=[];if(n)L.push(n===1?'1 obiect':n+(n%100>0&&n%100<20?' obiecte':' de obiecte'));if(s)L.push(s===1?'o stradă':s+' străzi');if(b)L.push(b===1?'o clădire':b+' clădiri');if(pn)L.push(pn===1?'o parcare':pn+' parcări');const e=$('hmS');e.textContent=(L.length?L.join(', ')+'. ':'')+(HM.noL&&!HM.on?'Browserul nu păstrează harta: de descărcat acum!':HM.er||(HM.dirty?'Se salvează…':!L.length?'':HM.on?'Salvat online. Claude le poate pune în joc.':'Salvat în acest browser. Pentru a intra în joc la toți: „Descarcă harta mea”, apoi fișierul se trimite lui Claude.'));if(n+s+b+pn)$('edExp').hidden=false}
/* fișierul adus din altă parte se adună la ce există */
function hmMerge(d){hmUndo();let n=0;const M=new Map(HM.ob);for(const o of d.ob||[])if(o&&o.id&&!M.has(o.id)){M.set(o.id,o);n++}const st={...HM.st},bl={...HM.bl},pr={...HM.pr};for(const k in d.pr||{}){pr[k]=d.pr[k];n++}for(const k in d.st||{}){st[k]=d.st[k];n++;HM.reb=1}for(const k in d.bl||{}){bl[k]=d.bl[k];n++;HM.reb=1}for(const q of d.sc||[])if(!HM.sc.some(h=>h.lat===q.lat&&h.lon===q.lon)){HM.sc.push(q);n++;HM.reb=1}hmSet({ob:[...M.values()],st,bl,pr,sc:HM.sc,okv:HM.okv});hmSave();return n}
/* cocoașa limitatorului */
function hmBump(p){for(const b of HM.bump){const dx=p.x-b.x,dz=p.z-b.z,u=dx*Math.cos(b.a)-dz*Math.sin(b.a),v=dx*Math.sin(b.a)+dz*Math.cos(b.a);if(Math.abs(u)<3*b.s&&Math.abs(v)<.45*b.s)return .075*Math.cos(v/(.45*b.s)*1.57)}return 0}
/* cea mai nouă variantă câștigă: cea din joc, din browser sau de online */
async function hmLoad(){let d=typeof HARTA_JOC==='object'&&HARTA_JOC?HARTA_JOC:null;try{const l=await store('readonly',o=>o.get('harta-mea'));if(l&&(!d||(l.la||'')>=(d.la||'')))d=hmJoc(l)}catch(_){}try{for(const p of(await store('readonly',o=>o.get('editor')))||[])if(!ED.pins.has(p.id))ED.pins.set(p.id,p)}catch(_){}hmSet(d||{})}
function hmOnline(){if(!ED.db||HM.lis)return;HM.lis=1;ED.db.collection('harta').onSnapshot(s=>{for(const q of s.docs){const v=q.data();if(q.id!=='a-mea'||!v||!v.d)continue;HM.on=true;if((v.la||'')>(HM.la||''))try{if(HM.la&&!HM.rez){HM.rez=1;const v0=hmData();store('readwrite',o=>o.put(v0,'harta-mea-inainte')).catch(()=>{})}hmSet(hmJoc(JSON.parse(v.d)));HM.reb=1;store('readwrite',o=>o.put(hmData(),'harta-mea')).catch(()=>{});edDraw();if(!ED.on&&car){hmBuild();statii();vnLocuri()}}catch(_){}else if((v.la||'')<(HM.la||''))hmSave()}if(!s.docs.length&&HM.la)hmSave();hmStat()},()=>{})}
/* ---------- în joc ---------- */
const obPos=o=>{const p=ll(o.lat,o.lon);return{x:p.x,z:p.z,a:o.a,s:o.s||1,o}};
function hmClear(){if(HM.grp){if(HM.grp.parent)HM.grp.parent.remove(HM.grp);const K=new Set(Object.values(OBK).map(k=>k.geo));HM.grp.traverse(o=>{if(!o.isMesh)return;if(o.isInstancedMesh)o.dispose();if(!K.has(o.geometry))o.geometry.dispose();const m=o.material;if(m!==HM.mt&&m!==HM.mf){if(m.map&&m.map!==sgT)m.map.dispose();m.dispose()}})}HM.grp=null;for(const t of HM.tt||[]){scene.remove(t.m);PL.dirty=1;const i=treeTiles.indexOf(t);if(i>=0)treeTiles.splice(i,1)}HM.tt=[];for(const[k,L]of pgrid)if(L.some(p=>p.ed))pgrid.set(k,L.filter(p=>!p.ed));poles=poles.filter(p=>!p.ed);for(let i=parked.length-1;i>=0;i--)if(parked[i].ed)parked.splice(i,1)}
function hmBuild(){if(!scene||!GEO)return;hmClear();Object.assign(LOC,LOC0);HM.bump=[];HM.bay=[];HM.evs=[];const G0=HM.grp=new THREE.Group();scene.add(G0);const by={},T=[],o3=new THREE.Object3D(),pole=(x,z,r,e)=>{const p={x,z,r,ed:1,...e};addPole(p);return p},loc=(p,x,z)=>({x:p.x+(Math.cos(p.a)*x+Math.sin(p.a)*z)*p.s,z:p.z+(-Math.sin(p.a)*x+Math.cos(p.a)*z)*p.s});
 for(const o of HM.ob.values()){const K=OBK[o.k],p=obPos(o);if(K.loc){LOC[K.loc]={x:p.x,z:p.z};continue}if(K.tr!==undefined){if(K.row)for(let i=0;i<5;i++){const q=loc(p,-1.2+i*.6,0);T.push({...q,kd:K.tr,sz:.92*p.s*(.9+rnd(q.x,q.z)*.2)})}else T.push({x:p.x,z:p.z,kd:K.tr,sz:(K.tr===3?1.0:K.tr===2?1.2:1)*p.s*(.92+rnd(p.x,p.z)*.16),small:K.sm,isl:1,y0:surface(p).h})}else(by[o.k]=by[o.k]||[]).push(p);
  if(K.p)for(const q of K.p){const w=loc(p,q[0],q[1]||0),e=pole(w.x,w.z,(K.r||.2)*p.s,K.c===2?{sgn:1,a:p.a,s:p.s}:0);if(K.c===2)p.pl=e}if(K.w){const n=Math.ceil(K.w*p.s/.7);for(let i=0;i<n;i++){const w=loc(p,-K.w/2+(i+.5)*K.w/n,0);pole(w.x,w.z,.36)}}
  if(K.car)parked.push(Object.assign(newVeh(p.x,p.z,p.a+(rnd(p.x,3)>.5?0:Math.PI),undefined),{on:0,ed:1}));if(K.bump)HM.bump.push(p);if(K.zn)HM.bay.push({x:p.x,z:p.z,a:p.a,hw:K.d[0]*p.s/2,hl:K.d[1]*p.s/2,zn:K.zn});if(o.k==='incarc')HM.evs.push(p)}
 const mt=HM.mt&&HM.ms===scene?HM.mt:(HM.ms=scene,HM.mt=atm(new THREE.MeshLambertMaterial({vertexColors:true}),'n')),mf=HM.mf&&HM.mfs===scene?HM.mf:(HM.mfs=scene,HM.mf=atm(new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}),'ground'));
 for(const k in by){const K=OBK[k],L=by[k],g=K.geo=K.geo||mergeGeo(K.g()),m=new THREE.InstancedMesh(g,K.flat?mf:mt,L.length);L.forEach((p,i)=>{o3.position.set(p.x,G(p.x,p.z)+(K.flat&&onRoad(p,0)?0:surface(p).h),p.z);o3.rotation.set(0,p.a,0);o3.scale.setScalar(p.s);o3.updateMatrix();m.setMatrixAt(i,o3.matrix);if(p.pl)Object.assign(p.pl,{lm:m,lamp:i,lms:[m],y0:o3.position.y-G(p.x,p.z)})});m.castShadow=!K.flat;m.receiveShadow=true;m.frustumCulled=false;if(K.flat)m.renderOrder=-3;G0.add(m);
  if(K.sg!==undefined){const q=new THREE.PlaneGeometry(.66,.66),u=q.attributes.uv,cx=K.sg%5,cy=Math.floor(K.sg/5);for(let i=0;i<4;i++)u.setXY(i,(cx+u.getX(i))/5,1-(cy+1-u.getY(i))/4);q.translate(0,2.42,.045);const s=new THREE.InstancedMesh(q,atm(new THREE.MeshLambertMaterial({map:sgTex(),alphaTest:.5}),'veh'),L.length),bk=q.clone();for(let i=0;i<L.length;i++){const M=new THREE.Matrix4();m.getMatrixAt(i,M);s.setMatrixAt(i,M)}s.frustumCulled=false;G0.add(s);const b=new THREE.InstancedMesh(q,atm(new THREE.MeshLambertMaterial({map:sgTex(),alphaTest:.5,color:C('#6f7377'),side:THREE.BackSide}),'veh'),L.length);b.instanceMatrix.copy(s.instanceMatrix);b.frustumCulled=false;G0.add(b);for(const p of L)if(p.pl)p.pl.lms.push(s,b)}
  if(K.nume)for(const p of L){const t=(p.o.t||(roadAt(p)||{s:{}}).s.name||(nearestRoad(p)||{s:{}}).s.name||'Strada').slice(0,34),x=tex(512,140,g=>{g.fillStyle='#fff';g.fillRect(0,0,512,140);g.fillStyle='#1b4b9b';g.fillRect(6,6,500,128);g.fillStyle='#fff';let z=62;g.textAlign='center';g.textBaseline='middle';do g.font='700 '+z+'px Arial,sans-serif';while(g.measureText(t).width>470&&(z-=3)>18);g.fillText(t,256,72)}),pl=new THREE.Mesh(new THREE.PlaneGeometry(.94,.257),atm(new THREE.MeshLambertMaterial({map:x}),'veh'));pl.position.set(p.x+Math.sin(p.a)*.05*p.s,G(p.x,p.z)+surface(p).h+2.5*p.s,p.z+Math.cos(p.a)*.05*p.s);pl.rotation.y=p.a;pl.scale.setScalar(p.s);G0.add(pl)}}
 if(T.length){const n=treeTiles.length;plantGroup(T,p=>p.kd,p=>p.sz,true);HM.tt=treeTiles.slice(n)}PL.dirty=1;G0.updateMatrixWorld(true);G0.userData.st=1}
/* clădirile corectate intră în lista celor făcute după fotografii */
let OVR0=null;function hmBl(){OVR0=OVR0||{...OVR};for(const k in OVR)delete OVR[k];Object.assign(OVR,OVR0);const put=(id,b)=>{const o=OVR[id]={...(OVR[id]||{})};if(b.et)o.t={...(o.t||{}),'building:levels':String(b.et)};if(b.wall){o.wall=b.wall;if(o.w||+b.et>=3)o.w=b.wall}if(b.ac==='terasă'){o.flat=1;delete o.r}else if(b.ac){o.r=b.r||(b.ac==='țiglă'?'#8e4a38':'#7c8388');o.rh=o.rh||2.4;delete o.flat}else if(b.r)o.r=b.r;if(b.nume)o.name=b.nume;if(b.mag)o.t={...(o.t||{}),shop:'yes'};o.hm=1};
 for(const p of ED.pins.values())if(!p.del&&(p.etaje||p.acoperis))for(const id of p.cladiri||[])put(id,{et:p.etaje,ac:/teras/.test(p.acoperis||'')?'terasă':/țigl/.test(p.acoperis||'')?'țiglă':/tabl/.test(p.acoperis||'')?'tablă':''});for(const id in HM.bl)put(id,HM.bl[id])}
/* ================= PENSULA PENTRU PARCĂRI =================
   Toate locurile desenate în joc sunt ținute minte. În editor se alege felul locului și se trece peste ele: fiecare atins primește marcajul lui. */
let BAYS=[];
const PKB={fel:'hand',mod:'pen',dr:null,n:0};
const PKF={hand:['Dizabilități','#2f6fd0',['loch2']],rez:['Locatari','#d99a12',['locr','locrl']],str:['Cu plată','#1f56a8',['locp','locpl']],mama:['Mama și copilul','#c2417f',['locf2']],ev:['Electric','#2c8a45',['loce']],taxi:['Taxi','#c9b100',['loct']],lib:['Obișnuit','#8a939c',[]]};
const bayPune=(x,z,a,l,w)=>{BAYS.push({x,z,a,hl:l/2,hw:w/2})};
/* obiectul de tip „loc” care stă deja peste un loc desenat */
function pkOb(b){for(const o of HM.ob.values()){const K=OBK[o.k];if(!K||!K.zn)continue;const p=obPos(o),l=toLocal(b,p);if(Math.abs(l.x)<b.hw*.7&&Math.abs(l.z)<b.hl*.7)return o}return null}
function pkHarta(){const M=new Map();for(const o of HM.ob.values()){const K=OBK[o.k];if(!K||!K.zn)continue;const p=obPos(o);for(const b of at(PKB.g,p)){const l=toLocal(b,p);if(Math.abs(l.x)<b.hw*.7&&Math.abs(l.z)<b.hl*.7){M.set(b,o);break}}}return M}
function pkFel(b,M){const o=M?M.get(b):pkOb(b);if(o)return OBK[o.k].zn;const h=hard.find(h=>b.x>h.x0&&b.x<h.x1&&b.z>h.z0&&b.z<h.z1&&inside(b,h));if(h){const f=h.wid&&HM.pr[h.wid];if(f)return f;if(h.rez)return'rez';if(h.pay)return'str'}return inPlata(b)?'str':''}
function pkPune(b,fel){const v=pkOb(b);if(fel==='lib'?!v:v&&OBK[v.k].zn===fel)return false;if(v)HM.ob.delete(v.id);if(fel==='lib')return true;const L=PKF[fel][2],lung=b.lung,k=L[lung&&OBK[L[1]]?1:0],K=OBK[k],o={id:obId()+(PKB.n++),k,...toLL(b),a:+(b.a+(lung&&K.d[0]>K.d[1]?Math.PI/2:0)).toFixed(3),s:1};HM.ob.set(o.id,o);return true}
function pkAtins(w,r){let n=0;for(const b of BAYS)if(Math.abs(b.x-w.x)<9&&Math.abs(b.z-w.z)<9){const l=toLocal(b,w);if(Math.abs(l.x)<b.hw+r&&Math.abs(l.z)<b.hl+r&&pkPune(b,PKB.fel))n++}return n}
function pkZona(a,b){const x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),z0=Math.min(a.z,b.z),z1=Math.max(a.z,b.z);let n=0;for(const q of BAYS)if(q.x>x0&&q.x<x1&&q.z>z0&&q.z<z1&&pkPune(q,PKB.fel))n++;return n}
function pkGrila(){if(PKB.src!==BAYS){PKB.src=BAYS;PKB.g=new Map();for(const b of BAYS)put(PKB.g,b.x-4,b.z-4,b.x+4,b.z+4,b)}}
function pkPaint(g){if(HM.tab!=='parc')return;pkGrila();const W=$('edC').clientWidth,Hh=$('edC').clientHeight,k=ED.k,M=pkHarta(),C1={};
 for(const b of BAYS){const[x,y]=edS(b.x,b.z);if(x<-20||y<-20||x>W+20||y>Hh+20)continue;const f=pkFel(b,M)||'lib';C1[f]=(C1[f]||0)+1;const w=Math.max(3,b.hw*2*k-1.5),h=Math.max(4,b.hl*2*k-1.5);g.save();g.translate(x,y);g.rotate(-b.a);g.fillStyle=PKF[f]?PKF[f][1]:'#8a939c';g.globalAlpha=f==='lib'?.45:.9;g.fillRect(-w/2,-h/2,w,h);g.globalAlpha=1;if(k>4){g.strokeStyle='#fff';g.lineWidth=1;g.strokeRect(-w/2,-h/2,w,h)}g.restore()}
 const d=PKB.dr;if(d&&PKB.mod==='zona'&&d.b){const[x,y]=edS(d.a.x,d.a.z),[u,v]=edS(d.b.x,d.b.z);g.fillStyle='rgba(224,162,28,.18)';g.strokeStyle='#d4540e';g.lineWidth=2;g.setLineDash([7,5]);g.fillRect(x,y,u-x,v-y);g.strokeRect(x,y,u-x,v-y);g.setLineDash([])}
 $('pcS').textContent='Pe porțiunea de hartă care se vede: '+(Object.keys(PKF).filter(f=>C1[f]).map(f=>PKF[f][0].toLowerCase()+' '+C1[f]).join(', ')||'niciun loc de parcare')+'.'}
function pkArata(){const E=$('pcF1');E.textContent='';for(const f in PKF){const b=document.createElement('button'),i=document.createElement('i');i.style.background=PKF[f][1];b.append(i,PKF[f][0]);b.className=f===PKB.fel&&PKB.mod!=='mana'?'on':'';b.onclick=()=>{PKB.fel=f;if(PKB.mod==='mana')PKB.mod='pen';pkArata()};E.append(b)}
 document.querySelectorAll('#pcM button').forEach(b=>b.className=b.dataset.m===PKB.mod?'on':'')}
/* mouse sau deget pe hartă; întoarce true dacă pensula a preluat mișcarea */
function pkJos(w){if(PKB.mod==='mana')return false;hmUndo();PKB.dr={a:w,b:null,n:0};if(PKB.mod==='pen')PKB.dr.n+=pkAtins(w,.3);edDraw();return true}
function pkMuta(w){const d=PKB.dr;if(!d)return;if(PKB.mod==='pen'){const u=d.b||d.a,l=Math.hypot(w.x-u.x,w.z-u.z),n=Math.max(1,Math.ceil(l/1.2));for(let i=1;i<=n;i++)d.n+=pkAtins({x:u.x+(w.x-u.x)*i/n,z:u.z+(w.z-u.z)*i/n},.3)}d.b=w;edDraw()}
function pkSus(){const d=PKB.dr;if(!d)return;if(PKB.mod==='zona'&&d.b)d.n+=pkZona(d.a,d.b);PKB.dr=null;if(d.n){hmSave();edSay(d.n===1?'Un loc schimbat':verNr(d.n,'loc schimbat','locuri schimbate'))}else HM.undo.pop();edDraw()}

/* ================= VERIFICAREA HĂRȚII =================
   Caută locurile unde ceva stă greșit: pe carosabil, în clădiri, unul peste altul, pe trotuar în calea oamenilor, treceri care nu duc la un trotuar.
   Rezultatul apare pe harta din editor: roșu = încurcă mersul, portocaliu = de văzut. */
const VER={L:null,i:-1,g:{},src:null};
const VERF={drum:['Pe carosabil',1],cladire:['În clădire',1],masina:['Mașină parcată greșit',1],peste:['Unul peste altul',0],trotuar:['Blochează trotuarul',0],trecere:['Trecere fără trotuar',0]};
/* cât de adânc e un punct în carosabil, în metri; colțurile și insulele nu se pun */
function verDrum(p){const n=roadAt(p);if(!n||n.d>=0)return 0;return -n.d}
function verCauta(){const R=[],G2=VER.g,W=new Map(),adu=(fel,x,z,n,e)=>{const q={fel,x,z,n,...e};if(HM.okv.some(h=>h.f===fel&&(p=>Math.hypot(p.x-x,p.z-z)<.8)(ll(h.lat,h.lon))))return;const k=Math.round(x/1.2)+','+Math.round(z/1.2)+fel;if(W.has(k))return;W.set(k,1);R.push(q)};
 const pod=p=>typeof decks!=='undefined'&&decks.some(d=>d.g.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<8));
 const un=(p,n,e,r)=>{if(pod(p)||p.isl)return;const d=verDrum(p)||(peColt(p)?.2:0);if(d>(r||.05))return adu('drum',p.x,p.z,n,{...e,cat:d});if(inBuilding(p))adu('cladire',p.x,p.z,n,e)};
 for(const p of G2.tr||[])un(p,p.small?'Copac de lângă stradă':'Copac',{g:'tr',o:p});
 for(const p of G2.st||[])un(p,'Stâlp',{g:'st',o:p});
 for(const p of G2.se||[]){if(p.scos)continue;un(p,'Bancă',{g:'se',o:p})}
 for(const p of poles)if(p.sgn&&!p.ed)un(p,'Indicator',{g:'sg',o:p},.6);
 // obiectele puse din editor
 const ob=[];for(const o of HM.ob.values()){const K=OBK[o.k];if(!K||K.loc)continue;const p=obPos(o),solid=!K.flat&&!K.car&&!K.dc;ob.push({p,K,o,solid,r:Math.max(.12,Math.min(K.d[0],K.d[1])*p.s/2)});
  if(solid&&!/bariera|con$|limitator|capac|podea|insula/.test(o.k))un(p,K.n,{ob:o.id});}
 for(let i=0;i<ob.length;i++)for(let j=0;j<i;j++){if(ob[i].K.c===5&&ob[j].K.c===5&&Math.abs(Math.sin(ob[i].o.a-ob[j].o.a))>.5)continue;const a=ob[i],b=ob[j];if(!a.solid||!b.solid||Math.abs(a.p.x-b.p.x)>3||Math.abs(a.p.z-b.p.z)>3)continue;const q=o=>({x:o.p.x,z:o.p.z,a:o.p.a,hw:o.K.d[0]*o.p.s/2,hl:o.K.d[1]*o.p.s/2});if(obbHit(q(a),q(b),.06))adu('peste',(a.p.x+b.p.x)/2,(a.p.z+b.p.z)/2,a.K.n+' și '+b.K.n.toLowerCase(),{ob:a.o.id})}
 for(const a of ob)if(a.solid)for(const p of at(pgrid,a.p))if(!p.ed&&Math.hypot(p.x-a.p.x,p.z-a.p.z)<(p.r||.1)+a.r*.6){adu('peste',a.p.x,a.p.z,a.K.n+' și un stâlp sau copac',{ob:a.o.id});break}
 // trotuarul: rămâne loc de trecut?
 for(const q of[...(G2.se||[]).filter(p=>!p.scos).map(p=>({x:p.x,z:p.z,r:.3,n:'Bancă',e:{g:'se',o:p}})),...ob.filter(a=>a.solid).map(a=>({x:a.p.x,z:a.p.z,r:a.r,n:a.K.n,e:{ob:a.o.id}}))]){const n=roadAt(q);if(!n||n.d<=0||!n.s.walk||!n.s.ww||n.d>n.s.ww)continue;const v=vbAt(n.s,q,n.q);if(v&&n.d<v.g)continue;const st=n.d-(v?v.g:0)-q.r,dr=(v?v.t:n.s.ww)-n.d-q.r;if(Math.max(st,dr)<.7)adu('trotuar',q.x,q.z,q.n,q.e)}
 // mașini parcate
 const pk=parked.filter(o=>!o.mol);for(let i=0;i<pk.length;i++){const o=pk[i],B={x:o.x,z:o.z,a:o.a,hw:o.t.hw,hl:o.t.hl},e={g:'pk',o},c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>toWorld(o,{x:u*(o.t.hw-.12),z:v*(o.t.hl-.12)}));
  if(c.some(p=>inBuilding(p))){adu('cladire',o.x,o.z,'Mașină parcată',e);continue}
  let d=99;for(const l of net.lanes)if(nearBox(l,o,6))for(let i=1;i<l.pts.length;i++){const q=closest(o,l.pts[i-1],l.pts[i]);d=Math.min(d,Math.hypot(q.x-o.x,q.z-o.z))}if(d<1.75){adu('masina',o.x,o.z,'Mașină parcată pe banda de mers',e);continue}
  if(at(pgrid,o).some(p=>{const l=toLocal(o,p);return Math.abs(l.x)<o.t.hw-.05&&Math.abs(l.z)<o.t.hl-.1})){adu('masina',o.x,o.z,'Mașină parcată peste un copac sau stâlp',e);continue}
  for(let j=0;j<i;j++){const m=pk[j];if(Math.abs(m.x-o.x)<6&&Math.abs(m.z-o.z)<6&&obbHit(B,{x:m.x,z:m.z,a:m.a,hw:m.t.hw,hl:m.t.hl},.15)){adu('masina',o.x,o.z,'Mașini parcate una peste alta',e);break}}}
 // trecerile de pietoni
 for(const c of current.cross||[]){const n=roadAt(c);if(!n||n.d>0)continue;const s=n.s,l=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)||1,dx=(s.b.x-s.a.x)/l,dz=(s.b.z-s.a.z)/l;let k=0;for(const u of[1,-1]){let ok=0;for(const m of[.5,1.2,2.2,3.4]){const p={x:n.q.x-dz*u*(s.w/2+m),z:n.q.z+dx*u*(s.w/2+m)},r=roadAt(p);if(r&&r.d>0&&r.s.walk&&r.d<(r.s.ww||0)||walkNear(p)){ok=1;break}}k+=ok}if(k<2)adu('trecere',n.q.x,n.q.z,(s.name||'Stradă fără nume')+(k?': lipsește pe o parte':': lipsește pe ambele părți'),{})}
 return R}
const walkNear=p=>(net.walks||[]).some(w=>nearBox(w,p,3)&&w.pts.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<2.6));

/* ce s-a ascuns din editor nu se mai pune la refacerea orașului */
function verScos(p,g){return HM.sc.some(h=>h.g===g&&(q=>Math.hypot(q.x-p.x,q.z-p.z)<.5)(ll(h.lat,h.lon)))}
function verParcate(){for(let i=parked.length-1;i>=0;i--){const o=parked[i];if(o.mol)continue;const B={x:o.x,z:o.z,a:o.a,hw:o.t.hw,hl:o.t.hl};if(verScos(o,'pk')||parked.some((m,j)=>j<i&&Math.abs(m.x-o.x)<6&&Math.abs(m.z-o.z)<6&&obbHit(B,{x:m.x,z:m.z,a:m.a,hw:m.t.hw,hl:m.t.hl},.15)))parked.splice(i,1)}}
/* cel mai apropiat loc bun pentru un obiect: în afara carosabilului, a clădirilor și a altor obiecte */
function verLoc(o){const p=obPos(o),bun=q=>!onRoad(q,.4)&&!peColt(q)&&!inBuilding(q)&&!at(pgrid,q).some(b=>!b.ed&&Math.hypot(b.x-q.x,b.z-q.z)<.9)&&![...HM.ob.values()].some(m=>m!==o&&!OBK[m.k].flat&&(w=>Math.hypot(w.x-q.x,w.z-q.z)<1)(obPos(m)));for(let r=.2;r<32;r+=r<6?.25:.8)for(let i=0;i<24;i++){const t=i*.2618,q={x:p.x+Math.sin(t)*r,z:p.z+Math.cos(t)*r};if(bun(q))return q}return null}
function verRuleaza(){hmBuild();VER.L=verCauta().sort((a,b)=>VERF[b.fel][1]-VERF[a.fel][1]||a.fel.localeCompare(b.fel));VER.i=-1;verArata();edDraw()}
const verNr=(n,a,b)=>n===1?'1 '+a:n.toLocaleString('ro-RO')+(n%100>0&&n%100<20||!n?' ':' de ')+b;
function verArata(){const E=$('veL'),L=VER.L;E.textContent='';if(!L){$('veS').textContent='Se apasă „Verifică harta”.';return}const g=VER.g,r=L.filter(q=>VERF[q.fel][1]).length;
 $('veS').textContent=(L.length?verNr(L.length,'loc de văzut','locuri de văzut')+(r?', din care '+r+(r===1?' încurcă mersul':' încurcă mersul'):'')+'.':'Nu s-a găsit nimic greșit.')+' Au fost verificate '+verNr((g.tr||[]).length,'copac','copaci')+', '+verNr((g.st||[]).length,'stâlp','stâlpi')+', '+verNr(parked.length,'mașină parcată','mașini parcate')+' și '+verNr(HM.ob.size,'obiect pus din editor','obiecte puse din editor')+'.';
 let f='';L.forEach((q,i)=>{if(q.fel!==f){f=q.fel;const h=document.createElement('h4');h.textContent=VERF[f][0]+' ('+L.filter(w=>w.fel===f).length+')';E.append(h)}const b=document.createElement('button'),n=nearestRoad(q);b.className='veR'+(VERF[q.fel][1]?' r':'')+(i===VER.i?' on':'');b.textContent=q.n+(q.fel!=='trecere'&&n&&n.s.name?', '+n.s.name:'');b.onclick=()=>verAlege(i);E.append(b);
  if(i===VER.i){const d=document.createElement('p');d.className='edR veA';const B=(t,k)=>{const e=document.createElement('button');e.textContent=t;e.onclick=k;d.append(e)};if(q.ob&&HM.ob.has(q.ob)){B('Mută lângă',()=>verMuta(q));B('Șterge',()=>verScoate(q))}else if(q.g&&q.g!=='sg')B('Ascunde',()=>verScoate(q));B('Vezi în joc',()=>{const p={x:q.x,z:q.z};edClose();const r=nearestRoad(p);goHomeNow(r?{x:r.q.x,z:r.q.z}:p);const v={x:p.x-car.x,z:p.z-car.z};orbit.y=wrap(Math.atan2(v.x,v.z)-car.a);orbit.t=6});B('E în regulă',()=>{hmUndo();HM.okv.push({f:q.fel,...toLL(q)});hmSave();verGata(i)});E.append(d)}})}
function verGata(i){VER.L.splice(i,1);VER.i=-1;verArata();edDraw()}
function verAlege(i){VER.i=i;const q=VER.L[i];edGo(q,Math.max(ED.k,9));verArata();const e=$('veL').querySelector('.on');e&&e.scrollIntoView({block:'nearest'});edDraw()}
function verMuta(q){const o=HM.ob.get(q.ob),l=verLoc(o);if(!l)return edSay('Nu este niciun loc liber în apropiere');hmUndo();Object.assign(o,toLL(l));hmSave();verGata(VER.L.indexOf(q));edSay('Mutat')}
function verScoate(q){hmUndo();if(q.ob)HM.ob.delete(q.ob);else{HM.sc.push({g:q.g,...toLL(q.o)});HM.reb=1;edSay('Dispare la întoarcerea în joc')}hmSave();verGata(VER.L.indexOf(q))}
function verPaint(g){if(HM.tab!=='verif'||!VER.L)return;VER.L.forEach((q,i)=>{const[x,y]=edS(q.x,q.z),on=i===VER.i;g.beginPath();g.arc(x,y,on?13:8,0,7);g.fillStyle=VERF[q.fel][1]?'rgba(196,30,24,.85)':'rgba(232,138,16,.9)';g.fill();g.lineWidth=on?4:2;g.strokeStyle='#fff';g.stroke()})}
function verClick(w){if(!VER.L)return;let b=-1,d=16/ED.k;VER.L.forEach((q,i)=>{const e=Math.hypot(q.x-w.x,q.z-w.z);if(e<d){d=e;b=i}});if(b>=0)verAlege(b)}

/* ---------- unelte pe hartă ---------- */
const obId=()=>'o'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),hmUndo=()=>{HM.undo.push(JSON.stringify(hmData()));if(HM.undo.length>60)HM.undo.shift()};
function hmBack(){const u=HM.undo.pop();if(!u)return edSay('Nu mai este nimic de anulat');hmSet(JSON.parse(u));HM.sel=null;hmSave();hmShow();edDraw()}
/* orientarea firească: mobilierul privește strada, parcarea e perpendiculară, semnele privesc spre șoferi */
function obDir(k,p){const K=OBK[k],r=roadAt(p)||nearestRoad(p);if(!r||r.d>25)return 0;const s=r.s,l=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)||1,dx=(s.b.x-s.a.x)/l,dz=(s.b.z-s.a.z)/l,ox=p.x-r.q.x,oz=p.z-r.q.z,sd=ox*-dz+oz*dx>=0?1:-1;if(/^zebra|^limit|sageata/.test(k))return Math.atan2(dx*sd,dz*sd);if(/^loc/.test(k))return Math.atan2(-dz*sd,dx*sd);if(K.sg!==undefined)return Math.atan2(-dx*sd,-dz*sd);return Math.atan2(dz*sd,-dx*sd)}
function obAdd(k,w){hmUndo();const o={id:obId(),k,...toLL(w),a:+obDir(k,w).toFixed(3),s:1};HM.ob.set(o.id,o);HM.sel=o.id;hmSave();hmShow();edDraw();return o}
const obSel=()=>HM.ob.get(HM.sel);
function obAt(sx,sy){let b=null,d=1e9;for(const o of HM.ob.values()){const p=obPos(o),K=OBK[o.k],[x,y]=edS(p.x,p.z),dx=(sx-x)/ED.k,dz=(sy-y)/ED.k,u=dx*Math.cos(p.a)-dz*Math.sin(p.a),v=dx*Math.sin(p.a)+dz*Math.cos(p.a),e=Math.hypot(sx-x,sy-y),inn=Math.abs(u)<K.d[0]*p.s/2&&Math.abs(v)<K.d[1]*p.s/2;if((inn||e<13)&&e<d){d=e;b=o}}return b}
const lotW=()=>current.ways.filter(w=>w.id&&w.t.amenity==='parking'&&w.g.length>3&&w.g[0].x===w.g[w.g.length-1].x&&w.g[0].z===w.g[w.g.length-1].z&&w.t.parking!=='underground'),lotAt=q=>lotW().find(w=>inside(q,w.g));
function wayAt(w){let b=null,d=1e9;for(const q of current.ways){if(!DRIVE[q.t.highway]||!q.id)continue;for(let i=1;i<q.g.length;i++){const c=closest(w,q.g[i-1],q.g[i]),e=Math.hypot(c.x-w.x,c.z-w.z);if(e<d){d=e;b=q}}}return d<14/Math.min(1.5,ED.k)+3?b:null}
const obCol=['#8a5a34','#eef0f2','#c4161c','#33424f','#3f7a3a','#6d5a4a','#8a1fb0','#eef0f2'];
function hmPaint(g,D){const k=ED.k,W=$('edC').clientWidth,Hh=$('edC').clientHeight;g.setTransform(D,0,0,D,0,0);
 const line=(q,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();q.g.forEach((p,i)=>g[i?'lineTo':'moveTo'](...edS(p.x,p.z)));g.stroke()};
 if(HM.tab==='strazi'){for(const q of current.ways)if(q.id&&(HM.st[q.id]&&DRIVE[q.t.highway]))line(q,'rgba(44,138,69,.75)',Math.max(4,6*k));if(HM.w)line(HM.w,'rgba(212,84,14,.9)',Math.max(6,8*k));for(const b of edLayers().bl)if(HM.bl[b.id]||HM.b===b){g.fillStyle=HM.b===b?'rgba(212,84,14,.75)':'rgba(44,138,69,.6)';g.beginPath();b.g.forEach((p,i)=>g[i?'lineTo':'moveTo'](...edS(p.x,p.z)));g.fill()}for(const w of lotW()){const z=HM.pr[w.id],on=HM.p===w;g.fillStyle=z==='str'?'rgba(31,86,168,.5)':z==='rez'?'rgba(224,162,28,.6)':z==='lib'?'rgba(44,138,69,.45)':'rgba(110,120,130,.28)';g.beginPath();w.g.forEach((p,i)=>g[i?'lineTo':'moveTo'](...edS(p.x,p.z)));g.fill();if(on){g.strokeStyle='#d4540e';g.lineWidth=3;g.stroke()}}}
 for(const o of HM.ob.values()){const p=obPos(o),K=OBK[o.k],[x,y]=edS(p.x,p.z);if(x<-60||y<-60||x>W+60||y>Hh+60)continue;const on=o.id===HM.sel,w=Math.max(5,K.d[0]*p.s*k),h=Math.max(5,K.d[1]*p.s*k);g.save();g.translate(x,y);g.rotate(-p.a);
  if(on){g.fillStyle='rgba(240,181,44,.35)';g.fillRect(-w/2-6,-h/2-6,w+12,h+12)}g.fillStyle=K.cl||obCol[K.c];g.strokeStyle=on?'#d4540e':K.flat?'#7a8088':'#222';g.lineWidth=on?2.5:1;if(K.tr!==undefined&&!K.row||/flori|cos|bolard|capac|con$/.test(o.k)){g.globalAlpha=.8;g.beginPath();g.ellipse(0,0,w/2,h/2,0,0,7);g.fill();g.globalAlpha=1;g.stroke()}else{g.globalAlpha=K.flat?.75:1;g.fillRect(-w/2,-h/2,w,h);g.globalAlpha=1;g.strokeRect(-w/2,-h/2,w,h);if(!K.flat||K.car){g.fillStyle='#fff';g.beginPath();g.moveTo(-3,h/2-1);g.lineTo(3,h/2-1);g.lineTo(0,h/2+5);g.fill()}}
  if(on){g.strokeStyle='#d4540e';g.lineWidth=2;g.beginPath();g.moveTo(0,h/2);g.lineTo(0,h/2+30);g.stroke();g.beginPath();g.arc(0,h/2+36,8,0,7);g.fillStyle='#fff';g.fill();g.stroke()}g.restore()}
 if(HM.gh){const K=OBK[HM.gh.k],w=Math.max(8,K.d[0]*k),h=Math.max(8,K.d[1]*k);g.save();g.translate(HM.gh.x,HM.gh.y);g.rotate(-HM.gh.a);g.globalAlpha=.7;g.fillStyle='#f0b52c';g.fillRect(-w/2,-h/2,w,h);g.restore()}}
/* ---------- fereastra editorului ---------- */
function hmTab(t){HM.tab=t;HM.arm=null;HM.w=HM.b=HM.p=null;document.querySelectorAll('#edTabs button').forEach(b=>b.className=b.dataset.t===t?'on':'');$('obPal').hidden=t!=='obiecte';for(const i of['edLink','edGo2','edAdd','edCar'])if($(i))$(i).hidden=t!=='poze';edSelect(null);edMode(null);$('ed').dataset.t=t;hmShow();hmTip();if(t==='obiecte')hmThumbs();edDraw()}
const hmTip=()=>{if(ED.nav||HM.tab==='poze')return;$('edTip').textContent=HM.tab==='obiecte'?(HM.arm?OBK[HM.arm].n+': click pe hartă, de câte ori e nevoie. Esc oprește':'Se trage un obiect pe hartă sau se alege și se dă click. Ctrl+Z anulează'):HM.tab==='strazi'?'Click pe o stradă, pe o clădire sau pe o parcare':HM.tab==='verif'?'Roșu: încurcă mersul. Portocaliu: de văzut':HM.tab==='parc'?'Se trece cu mouse-ul apăsat peste locuri':''};
function hmShow(){const o=HM.tab==='obiecte'&&obSel(),E=$('obP'),w=HM.tab==='strazi'&&HM.w,b=HM.tab==='strazi'&&HM.b,pk=HM.tab==='strazi'&&HM.p;const vf=HM.tab==='verif',pc=HM.tab==='parc';E.hidden=!o&&!w&&!b&&!pk&&!vf&&!pc;$('veF').hidden=!vf;$('pcF').hidden=!pc;$('hmReb').parentNode.hidden=vf||pc;if(pc){$('obH').textContent='Locuri de parcare';pkArata()}if(vf){$('obH').textContent='Verificarea hărții';verArata()}$('pkF').hidden=!pk;if(pk){$('obH').textContent=pk.t.name||'Parcare';$('pkT').value=HM.pr[pk.id]||''}$('obF').hidden=!o;$('stF').hidden=!w;$('blF').hidden=!b;if(o){$('obH').textContent=OBK[o.k].n;$('obA').value=Math.round((o.a*180/Math.PI%360+360)%360);$('obAt').textContent=$('obA').value+'°';$('obS').value=o.s||1;$('obSt').textContent=Math.round((o.s||1)*100)+'%';$('obTx').parentNode.hidden=!OBK[o.k].nume;$('obTx').value=o.t||'';if(document.activeElement!==$('obD'))$('obD').value=(OBK[o.k].d[0]*(o.s||1)).toFixed(1)}
 if(w){const s=HM.st[w.id]||{},r=roads.find(q=>q.wy===w.id);$('obH').textContent=w.t.name||'Stradă fără nume';$('stI').textContent=r?'Acum în joc: carosabil '+r.w.toFixed(1).replace('.',',')+' m, trotuar '+(r.ww||0).toFixed(1).replace('.',',')+' m':'';$('stW').value=s.w||'';$('stT').value=s.ww===undefined?'':s.ww;$('stP').value=s.pk||'';$('stS').value=s.su||'';$('stL').value=s.pl||''}
 if(b){const q=HM.bl[b.id]||{};$('obH').textContent=q.nume||b.t.name||'Clădire';$('blE').value=q.et||b.t['building:levels']||'';$('blA').value=q.ac||'';$('blW').value=q.wall||'#d8cdb6';$('blWk').checked=!!q.wall;$('blR').value=q.r||'#8e4a38';$('blRk').checked=!!q.r;$('blN').value=q.nume||'';$('blM').checked=!!q.mag}hmStat()}
/* pozele mici din paletă sunt randate din aceleași forme ca în joc */
let hmTh=0;function hmThumbs(){if(hmTh)return;hmTh=1;const S=new THREE.Scene(),c=new THREE.PerspectiveCamera(28,1,.05,60),N=84,rt=new THREE.WebGLRenderTarget(N,N),buf=new Uint8Array(N*N*4);S.add(new THREE.HemisphereLight(0xffffff,0x8a8f7a,.95));const l=new THREE.DirectionalLight(0xffffff,.8);l.position.set(3,5,4);S.add(l);const L=Object.values(OBK);let i=0;
 const mt=new THREE.MeshLambertMaterial({vertexColors:true});mt.onBeforeCompile=()=>{};const one=()=>{if(i>=L.length){rt.dispose();return}for(let q=0;q<4&&i<L.length;q++,i++){const K=L[i],g=new THREE.Group();if(K.tr!==undefined){const kd=treeKit().kinds[K.tr],n=K.row?4:1;for(let j=0;j<n;j++){const m=new THREE.Mesh(kd.g[0],new THREE.MeshLambertMaterial({map:kd.t,alphaTest:.4,side:THREE.DoubleSide,vertexColors:true}));m.material.onBeforeCompile=()=>{};m.position.x=(j-(n-1)/2)*.6;g.add(m)}if(!K.row&&![2,3,4].includes(K.tr)){const t=new THREE.Mesh(treeKit().trunk[K.sm?1:0],mt);g.add(t)}}else{K.geo=K.geo||mergeGeo(K.g());g.add(new THREE.Mesh(K.geo,mt));if(K.sg!==undefined){const p=new THREE.PlaneGeometry(.66,.66),u=p.attributes.uv,cx=K.sg%5,cy=Math.floor(K.sg/5);for(let j=0;j<4;j++)u.setXY(j,(cx+u.getX(j))/5,1-(cy+1-u.getY(j))/4);p.translate(0,2.42,.05);const m=new THREE.Mesh(p,new THREE.MeshBasicMaterial({map:sgTex(),alphaTest:.5}));m.material.onBeforeCompile=()=>{};g.add(m)}}
   S.add(g);const bx=new THREE.Box3().setFromObject(g),ct=bx.getCenter(new THREE.Vector3()),sz=bx.getSize(new THREE.Vector3());if(K.sg!==undefined){ct.y=2.35;sz.set(.7,.8,.1)}const R=Math.max(sz.length(),.4)*2.15;c.position.set(ct.x+R*.42,ct.y+R*(K.flat?.85:.38),ct.z+R*.82);c.lookAt(ct);renderer.setRenderTarget(rt);const cc=renderer.getClearColor(new THREE.Color()).clone(),ca=renderer.getClearAlpha();renderer.setClearColor(K.flat?0x55585c:0xf3f0e6,1);renderer.clear();REL.k.w=0;renderer.render(S,c);REL.k.w=REL.on;renderer.readRenderTargetPixels(rt,0,0,N,N,buf);renderer.setRenderTarget(null);renderer.setClearColor(cc,ca);S.remove(g);
   const im=new ImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=(y*N+x)*4,b=((N-1-y)*N+x)*4;for(let e=0;e<3;e++)im.data[a+e]=255*Math.pow(buf[b+e]/255,1/2.2);im.data[a+3]=255}K.btn.querySelector('canvas').getContext('2d').putImageData(im,0,0)}setTimeout(one,10)};one()}
{const P=$('obPal');OBO.forEach(i=>{const n=OBC[i],d=document.createElement('details'),s=document.createElement('summary'),g=document.createElement('div');d.open=i===0||i===7;s.textContent=n;d.append(s,g);for(const K of Object.values(OBK))if(K.c===i){const b=document.createElement('button'),c=document.createElement('canvas'),t=document.createElement('span');c.width=c.height=84;t.textContent=K.n;b.append(c,t);b.dataset.k=K.k;b.title=K.n;K.btn=b;g.append(b);
   let st=null;b.addEventListener('pointerdown',e=>{st=[e.clientX,e.clientY];try{b.setPointerCapture(e.pointerId)}catch(_){}});b.addEventListener('pointermove',e=>{if(!st)return;if(Math.hypot(e.clientX-st[0],e.clientY-st[1])>9||HM.gh){const r=$('edC').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;HM.gh={k:K.k,x,y,a:obDir(K.k,edW(x,y))};edDraw()}});
   const up=e=>{if(!st)return;st=null;const h=HM.gh;HM.gh=null;if(h&&e.type==='pointerup'){const q=document.elementFromPoint(e.clientX,e.clientY);if(q===$('edC'))obAdd(K.k,edW(h.x,h.y));edDraw()}else if(e.type==='pointerup'){HM.arm=HM.arm===K.k?null:K.k;document.querySelectorAll('#obPal button').forEach(q=>q.className=q.dataset.k===HM.arm?'on':'');hmTip()}else edDraw()};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)}P.append(d)});
 document.querySelectorAll('#edTabs button').forEach(b=>b.onclick=()=>hmTab(b.dataset.t));
 const c=$('edC'),at=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};let dr=null,dn=null;
 document.querySelectorAll('#pcM button').forEach(b=>b.onclick=()=>{PKB.mod=b.dataset.m;pkArata()});const deg=new Set();
 c.addEventListener('pointerdown',e=>{if(ED.nav||HM.tab==='poze')return;const s=at(e);if(HM.tab==='parc'){deg.add(e.pointerId);if(deg.size>1){if(PKB.dr){hmBack();PKB.dr=null}return}if(e.button===0&&pkJos(edW(...s))){try{c.setPointerCapture(e.pointerId)}catch(_){}pkP=e}return}dn=s;if(HM.tab!=='obiecte')return;const S=obSel();if(S){const p=obPos(S),K=OBK[S.k],[x,y]=edS(p.x,p.z),h=Math.max(5,K.d[1]*p.s*ED.k)/2+36;if(Math.hypot(s[0]-x-Math.sin(p.a)*h,s[1]-y-Math.cos(p.a)*h)<15){dr={o:S,rot:1};hmUndo()}}if(!dr){const o=obAt(...s);if(o&&!HM.arm){dr={o,mv:0,s0:s,p0:obPos(o)};HM.sel=o.id;hmShow();edDraw()}}if(dr){try{c.setPointerCapture(e.pointerId)}catch(_){}e.stopImmediatePropagation()}},true);
 c.addEventListener('pointermove',e=>{if(PKB.dr){e.stopImmediatePropagation();pkMuta(edW(...at(e)));return}if(!dr)return;e.stopImmediatePropagation();const s=at(e);if(dr.rot){const p=obPos(dr.o),[x,y]=edS(p.x,p.z);let a=Math.atan2(s[0]-x,s[1]-y);if(e.shiftKey)a=Math.round(a/.2618)*.2618;dr.o.a=+a.toFixed(3)}else{if(!dr.mv&&Math.hypot(s[0]-dr.s0[0],s[1]-dr.s0[1])<4)return;if(!dr.mv){dr.mv=1;hmUndo()}Object.assign(dr.o,toLL({x:dr.p0.x+(s[0]-dr.s0[0])/ED.k,z:dr.p0.z+(s[1]-dr.s0[1])/ED.k}))}hmShow();edDraw()},true);
 let pkP=null;const up=e=>{deg.delete(e.pointerId);if(PKB.dr){pkSus();return}if(dr){e.stopImmediatePropagation();if(dr.rot||dr.mv)hmSave();dr=null;return}if(ED.nav||HM.tab==='poze'||!dn||e.type!=='pointerup')return;const s=at(e),mv=Math.hypot(s[0]-dn[0],s[1]-dn[1]);dn=null;if(mv>6)return;const w=edW(...s);if(HM.tab==='verif')verClick(w);else if(HM.tab==='obiecte'){if(HM.arm)obAdd(HM.arm,w);else{HM.sel=null;hmShow();edDraw()}}else if(HM.tab==='strazi'){const b=edAt(w);HM.b=b||null;const pk=b?null:lotAt(w);HM.p=pk||null;HM.w=b||pk?null:wayAt(w);hmShow();edDraw()}};c.addEventListener('pointerup',up,true);c.addEventListener('pointercancel',up,true);
 const ch=(f)=>{const o=obSel();if(!o)return;f(o);hmSave();hmShow();edDraw()};$('obA').oninput=e=>ch(o=>o.a=e.target.value*Math.PI/180);$('obS').oninput=e=>ch(o=>o.s=+e.target.value);$('obTx').onchange=e=>ch(o=>o.t=e.target.value.trim()||undefined);
 const del=()=>{const o=obSel();if(!o)return;hmUndo();HM.ob.delete(o.id);HM.sel=null;hmSave();hmShow();edDraw()},dup=()=>{const o=obSel();if(!o)return;hmUndo();const p=obPos(o),d=OBK[o.k].d[0]*p.s+.05,n={...o,id:obId(),...toLL({x:p.x+Math.cos(p.a)*d,z:p.z-Math.sin(p.a)*d})};HM.ob.set(n.id,n);HM.sel=n.id;hmSave();hmShow();edDraw()};
 $('obX').onclick=del;$('obDup').onclick=dup;$('obN').onclick=()=>{const o=obSel(),n=clamp(Math.round(+$('obC').value||1),1,60),d=clamp(+$('obD').value||2.5,.3,40);if(!o)return;hmUndo();const p=obPos(o);for(let i=1;i<n;i++){const q={...o,id:obId(),...toLL({x:p.x+Math.cos(p.a)*d*i,z:p.z-Math.sin(p.a)*d*i})};HM.ob.set(q.id,q)}hmSave();hmShow();edDraw()};
 $('obV').onclick=()=>{const o=obSel();if(!o)return;const p=obPos(o);edClose();const r=nearestRoad(p);goHomeNow(r?{x:r.q.x,z:r.q.z}:p);const d={x:p.x-car.x,z:p.z-car.z};orbit.y=wrap(Math.atan2(d.x,d.z)-car.a);orbit.t=6};$('veGo').onclick=verRuleaza;$('obCl').onclick=()=>{if(HM.tab==='verif'||HM.tab==='parc')return hmTab('obiecte');HM.sel=null;HM.w=HM.b=HM.p=null;hmShow();edDraw()};$('hmU').onclick=hmBack;
 const st=()=>{const w=HM.w;if(!w)return;hmUndo();const n=(i,a,b)=>{const v=parseFloat(String($(i).value).replace(',','.'));return isFinite(v)?clamp(v,a,b):undefined},s={w:n('stW',2.5,30),ww:n('stT',0,8),pk:$('stP').value||undefined,su:$('stS').value||undefined,pl:$('stL').value||undefined};for(const k in s)if(s[k]===undefined)delete s[k];if(Object.keys(s).length)HM.st[w.id]=s;else delete HM.st[w.id];HM.reb=1;hmSave();edDraw()};$('pkT').onchange=e=>{const w=HM.p;if(!w)return;hmUndo();if(e.target.value)HM.pr[w.id]=e.target.value;else delete HM.pr[w.id];hmSave();edDraw()};for(const i of['stW','stT','stP','stS','stL'])$(i).onchange=st;
 $('stAll').onclick=()=>{const w=HM.w;if(!w||!w.t.name)return;st();const s=HM.st[w.id];let n=0;for(const q of current.ways)if(q.id&&q.t.name===w.t.name&&DRIVE[q.t.highway]&&q.t.junction!=='roundabout'){if(s)HM.st[q.id]={...s};else delete HM.st[q.id];n++}hmSave();edDraw();edSay('Aplicat pe '+n+' bucăți din '+w.t.name)};
 const bl=()=>{const b=HM.b;if(!b)return;hmUndo();const q={et:clamp(parseInt($('blE').value)||0,0,14)||undefined,ac:$('blA').value||undefined,wall:$('blWk').checked?$('blW').value:undefined,r:$('blRk').checked?$('blR').value:undefined,nume:$('blN').value.trim()||undefined,mag:$('blM').checked||undefined};if(String(q.et)===String(b.t['building:levels']))delete q.et;for(const k in q)if(q[k]===undefined)delete q[k];if(Object.keys(q).length)HM.bl[b.id]=q;else delete HM.bl[b.id];hmBl();HM.reb=1;hmSave();edDraw()};for(const i of['blE','blA','blWk','blRk','blN','blM'])$(i).onchange=bl;$('blW').oninput=()=>{$('blWk').checked=true;bl()};$('blR').oninput=()=>{$('blRk').checked=true;bl()};
 $('hmReb').onclick=()=>{HM.reb=1;edClose()};
 addEventListener('keydown',e=>{if(!ED.on||ED.nav||e.target.matches&&e.target.matches('input:not([type=range]):not([type=checkbox]),textarea,select'))return;const k=e.key;if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='z'){hmBack();e.preventDefault()}else if(k==='Escape'&&(HM.arm||HM.sel||HM.w||HM.b)){e.stopImmediatePropagation();if(HM.arm){HM.arm=null;document.querySelectorAll('#obPal button').forEach(q=>q.className='');hmTip()}else{HM.sel=HM.w=HM.b=HM.p=null;hmShow();edDraw()}}else if(HM.tab==='obiecte'&&obSel()){if(k==='Delete'||k==='Backspace'){del();e.preventDefault()}else if(k.toLowerCase()==='d')dup();else if(k.toLowerCase()==='q'||k.toLowerCase()==='e'){hmUndo();ch(o=>o.a+=(k.toLowerCase()==='q'?1:-1)*.2618)}else if(/^Arrow/.test(k)){const o=obSel(),p=obPos(o),d=e.shiftKey?1:.1;hmUndo();ch(o=>Object.assign(o,toLL({x:p.x+(k==='ArrowRight'?d:k==='ArrowLeft'?-d:0),z:p.z+(k==='ArrowDown'?d:k==='ArrowUp'?-d:0)})));e.preventDefault()}}},true)}
/* străzile și clădirile corectate cer refacerea orașului; obiectele apar pe loc */
function hmApply(){HM.reb=0;hmBl();rebuild()}
/* ================= EDITOR: puncte pe hartă cu poze, direcție și detalii =================
   Punctele se păstrează în artifact (colecția „puncte”, pozele în assets), de unde le citește Claude.
   Dacă jocul rulează în altă parte, rămân doar în browser. */
const ED={on:false,pins:new Map(),sel:null,mode:null,x:0,z:0,k:1.2,db:null,as:null,remote:false,L:null};
const edTypes=['Clădire','Parcare','Stradă','Semn sau stâlp','Verdeață','Altceva'],edNew=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),toLL=p=>({lat:GEO.lat-p.z/110540,lon:GEO.lon+p.x/GEO.k}),edPos=p=>ll(p.lat,p.lon);
/* ---------- păstrarea ---------- */
const edClean=p=>{const o={};for(const k of['lat','lon','dir','fov','tip','titlu','nota','cladiri','etaje','acoperis','url','doarprivit','creat','modificat','facut'])o[k]=p[k]===undefined?null:p[k];o.poze=(p.poze||[]).filter(f=>f.a).map(f=>({a:f.a,w:f.w,h:f.h}));return o};
function edStatus(){const L=[...ED.pins.values()].filter(p=>!p.del),d=L.filter(p=>p.dirty).length,n=L.length,N=n===1?'1 punct':n%100>0&&n%100<20||!n?n+' puncte':n+' de puncte';
 $('edSt').textContent=ED.err?ED.err:ED.noLocal?'Atenție: browserul nu păstrează punctele. Se descarcă înainte de închiderea paginii.':d?(ED.db?'Se trimite…':'Salvat doar în acest browser.'):'Salvat. Claude îl poate citi.';
 $('edSum').firstChild.textContent=N+(!n?'':ED.err?'. '+ED.err:ED.noLocal?'. Browserul nu le păstrează: de descărcat acum!':d?(ED.db?', se trimit: '+(n-d)+' din '+n:', doar în acest browser'):', ajunse la Claude');$('edExp').hidden=!n&&!HM.la;hmStat()}
/* punctele cu pozele lor, într-unul sau mai multe fișiere de cel mult 18 MB */
const EX={parts:null,i:0};
async function edParts(){const out=[];for(const p of ED.pins.values()){if(p.del)continue;const q={...edClean(p),id:p.id,poze:[]};for(const f of p.poze||[]){let d=f.d||(/^data:/.test(f.u||'')?f.u:null);if(!d&&f.a)try{const b=await(await fetch('/_blob/'+f.a)).blob();d=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)})}catch(_){}q.poze.push(d?{d,w:f.w,h:f.h}:{a:f.a,w:f.w,h:f.h})}out.push(JSON.stringify(q))}
 const P=[[]];let z=0;for(const t of out){if(z&&z+t.length>18e6){P.push([]);z=0}P[P.length-1].push(t);z+=t.length}return P.map((a,i)=>'{"joc":"prin-targu-neamt",'+(i?'':'"harta":'+JSON.stringify(hmData())+',')+'"puncte":['+a.join(',')+']}')}
async function edExport(){const b=$('edExp');if(!EX.parts){b.textContent='Se pregătește…';EX.parts=await edParts();EX.i=0;if(EX.parts.length>1){b.textContent='Descarcă fișierul 1 din '+EX.parts.length;return}}
 const n=EX.parts.length,name='harta-mea-targu-neamt'+(n>1?'-'+(EX.i+1)+'-din-'+n:'')+'.json',data=EX.parts[EX.i];let ok=true;
 const dl=window.claude&&claude.use?await Promise.race([claude.use('downloads').catch(()=>null),new Promise(r=>setTimeout(()=>r(null),4000))]):null;
 if(dl)try{await dl.save({filename:name,data})}catch(e){ok=false;edSay('Fișierul nu s-a descărcat. Se poate încerca din nou.')}
 else{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
 if(ok)EX.i++;if(EX.i>=n){EX.parts=null;b.textContent='Descarcă harta mea'}else b.textContent='Descarcă fișierul '+(EX.i+1)+' din '+n}
async function edImport(files){let n=0,v=0,bad=0;let nh=0;for(const f of files)try{const J=JSON.parse(await f.text()),L=J.puncte;if(!Array.isArray(L))throw 0;if(J.harta)nh+=hmMerge(J.harta);for(const q of L){if(!q||typeof q.id!=='string'||!/^[\w-]{3,40}$/.test(q.id)||!isFinite(q.lat)||!isFinite(q.lon)||q.del)continue;const o=ED.pins.get(q.id);if(o&&!o.del&&(o.modificat||'')>=(q.modificat||'')){v++;continue}
  const p={...edClean(q),id:q.id,cladiri:(q.cladiri||[]).map(String),poze:(q.poze||[]).filter(f=>/^data:image\/(jpeg|png|webp);base64,/.test(f.d||'')||/^data:image\/(jpeg|png|webp);base64,/.test(f.u||'')||f.a).map(f=>({w:f.w,h:f.h,...(/^data:/.test(f.d||f.u||'')?{d:f.d||f.u}:{a:String(f.a)})})),dirty:1};ED.pins.set(q.id,p);n++}}catch(_){bad++}
 edLocal();edStatus();edDraw();for(const p of ED.pins.values())if(p.dirty)edPush(p);edSay(bad?'Un fișier nu conține puncte din joc':n+' puncte'+(nh?' și '+nh+' modificări pe hartă':'')+' adăugate'+(v?', '+v+' existau deja':''))}
$('edExp').onclick=edExport;$('edImp').onchange=e=>{const f=[...e.target.files];e.target.value='';edImport(f)};
let edLT=0;function edLocal(){clearTimeout(edLT);edLT=setTimeout(async()=>{edLT=0;const L=[...ED.pins.values()].filter(p=>p.dirty||p.del).map(({busy,wait,tm,...p})=>p);try{await store('readwrite',o=>o.put(L,'editor'));if(ED.noLocal){ED.noLocal=false;edStatus()}}catch(_){if(L.length&&!ED.db){ED.noLocal=true;edStatus()}}},250)}
function edTouch(p){EX.parts=null;$('edExp').textContent='Descarcă harta mea';p.modificat=new Date().toISOString();p.dirty=(p.dirty||0)+1;edLocal();edStatus();clearTimeout(p.tm);p.tm=setTimeout(()=>edPush(p),700)}
let edQ=Promise.resolve();function edPush(p){if(p.busy||p.wait||!ED.db||!(p.dirty||p.del))return;p.wait=1;edQ=edQ.then(()=>{p.wait=0;return edPush1(p)})}
async function edPush1(p){if(p.busy||!(p.dirty||p.del))return;p.busy=true;const n=p.dirty;try{
  if(p.del){await ED.db.doc('puncte/'+p.id).delete();if(ED.as)for(const f of p.poze||[])if(f.a)await ED.as.delete(f.a).catch(()=>{});ED.pins.delete(p.id)}
  else{for(const f of p.poze||[])if(!f.a&&f.d&&ED.as){const r=await ED.as.upload(edBlob(f.d));f.a=r.id;f.u=f.d;delete f.d}await ED.db.doc('puncte/'+p.id).set(edClean(p));if(p.dirty===n)p.dirty=0}ED.err=''}
 catch(e){const c=e&&e.code;ED.err=c==='quota_or_state'||c==='quota_exceeded'?'Spațiul pentru poze s-a umplut.':'Nu s-a putut salva online acum; rămâne în acest browser și se încearcă din nou.';setTimeout(()=>edPush(p),8000)}
 p.busy=false;edLocal();edStatus();if(p.dirty&&!ED.err)edPush(p)}
const edBlob=d=>{const[a,b]=d.split(','),q=atob(b),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);return new Blob([u],{type:/image\/\w+/.exec(a)[0]})};
let edInit=null;function edStore(){return edInit=edInit||(async()=>{
 try{for(const p of(await store('readonly',o=>o.get('editor')))||[])ED.pins.set(p.id,p)}catch(_){}edDraw();edStatus();
 if(!window.claude||!claude.use)return;const[db,as]=await Promise.all([claude.use('db').catch(()=>null),claude.use('assets').catch(()=>null)]);if(!db)return;ED.db=db;ED.as=as;edStatus();hmOnline();
 db.collection('puncte').onSnapshot(s=>{const ids=new Set();for(const d of s.docs){ids.add(d.id);const o=ED.pins.get(d.id),v=d.data();if(o&&(o.dirty||o.del||o.busy||o.wait))continue;const p={...v,id:d.id,cladiri:[...(v.cladiri||[])],poze:(v.poze||[]).map(f=>({...f}))};ED.pins.set(d.id,p);if(ED.sel===d.id&&document.activeElement&&!$('edP').contains(document.activeElement))edShow()}
  if(!s.metadata.fromCache)for(const p of[...ED.pins.values()])if(!ids.has(p.id)&&!p.dirty&&!p.busy){ED.pins.delete(p.id);if(ED.sel===p.id)edSelect(null)}edDraw();edStatus()},()=>{ED.err='Legătura cu salvarea online s-a întrerupt. După reîncărcarea paginii merge din nou.';edStatus()});
 for(const p of ED.pins.values())edPush(p)})()}
/* ---------- harta ---------- */
function edLayers(){if(ED.L&&ED.L.src===current)return ED.L;const P=()=>new Path2D(),L={src:current,b:P(),w:P(),pr:P(),riv:P(),g:P(),pk:P(),r:{},names:[],bl:[]},poly=(p,g)=>{g.forEach((q,i)=>i?p.lineTo(q.x,q.z):p.moveTo(q.x,q.z));p.closePath()};
 for(const w of current.ways){const t=w.t,g=w.g;if(t.building){if(g.length>3){poly(L.b,g);const xs=g.map(p=>p.x),zs=g.map(p=>p.z);L.bl.push({id:w.id,g,t,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)});if(t.name)L.names.push({n:t.name,x:(Math.min(...xs)+Math.max(...xs))/2,z:(Math.min(...zs)+Math.max(...zs))/2,b:1,t})}}
  else if(t.highway){const c=DRIVE[t.highway]?CLASS[t.highway]:-1,k=c>=4?3:c>=2?2:c>=0?1:0,p=L.r[k]=L.r[k]||P();g.forEach((q,i)=>i?p.lineTo(q.x,q.z):p.moveTo(q.x,q.z));if(t.name&&c>=1){let l=0;for(let i=1;i<g.length;i++)l+=Math.hypot(g[i].x-g[i-1].x,g[i].z-g[i-1].z);const m=Math.max(1,g.length>>1),a=g[m-1],b=g[m];L.names.push({n:t.name,x:(a.x+b.x)/2,z:(a.z+b.z)/2,a:Math.atan2(b.z-a.z,b.x-a.x),l})}}
  else if(t.waterway==='river')g.forEach((q,i)=>i?L.riv.lineTo(q.x,q.z):L.riv.moveTo(q.x,q.z));else if(g.length>3){if(t.natural==='water'||t.waterway==='riverbank')poly(g.length>150?L.pr:L.w,g);else if(t.amenity==='parking')poly(L.pk,g);else if(/forest|cemetery|grass/.test(t.landuse||'')||t.leisure==='park'||t.natural==='wood')poly(L.g,g)}}
 for(const o of current.pts)if(o.t.name)L.names.push({n:o.t.name,x:o.x,z:o.z,p:1,t:o.t});
 $('edNames').textContent='';for(const n of[...new Set(L.names.map(q=>q.n))].sort((a,b)=>a.localeCompare(b,'ro'))){const o=document.createElement('option');o.value=n;$('edNames').append(o)}return ED.L=L}
const edS=(x,z)=>{const c=$('edC');return[(x-ED.x)*ED.k+c.clientWidth/2,(z-ED.z)*ED.k+c.clientHeight/2]},edW=(sx,sy)=>{const c=$('edC');return{x:(sx-c.clientWidth/2)/ED.k+ED.x,z:(sy-c.clientHeight/2)/ED.k+ED.z}};
let edRaf=0;function edDraw(){if(ED.on&&!edRaf)edRaf=setTimeout(()=>{edRaf=0;edPaint()},12)}
function edPaint(){if(!ED.on)return;const L=edLayers(),c=$('edC'),D=Math.min(2,devicePixelRatio||1),W=c.clientWidth,H0=c.clientHeight;if(c.width!==Math.round(W*D)||c.height!==Math.round(H0*D)){c.width=Math.round(W*D);c.height=Math.round(H0*D)}const g=c.getContext('2d'),k=ED.k;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#ece9e0';g.fillRect(0,0,c.width,c.height);g.setTransform(D*k,0,0,D*k,D*(W/2-ED.x*k),D*(H0/2-ED.z*k));g.lineCap=g.lineJoin='round';
 g.fillStyle='#cfdcb8';g.fill(L.g);g.fillStyle='#ddd5c3';g.fill(L.pr);g.strokeStyle=g.fillStyle='#9cc3da';g.lineWidth=7;g.stroke(L.riv);g.fill(L.w);g.fillStyle='#d5d8dd';g.fill(L.pk);
 for(const[i,w,col]of[[0,1.6,'#c9bfae'],[1,4,'#ffffff'],[2,6.5,'#ffffff'],[3,10,'#f6cf75']])if(L.r[i]){if(i){g.strokeStyle='#a9a396';g.lineWidth=w+1.6;g.stroke(L.r[i])}g.strokeStyle=col;g.lineWidth=w;g.stroke(L.r[i])}
 g.fillStyle='#d9c3a5';g.strokeStyle='#93795a';g.lineWidth=.8/k;g.fill(L.b);g.stroke(L.b);
 const S=ED.pins.get(ED.sel),mark=new Set(S?S.cladiri:[]);g.fillStyle='rgba(224,120,20,.75)';for(const b of L.bl)if(mark.has(b.id)){g.beginPath();b.g.forEach((q,i)=>i?g.lineTo(q.x,q.z):g.moveTo(q.x,q.z));g.fill()}
 g.setTransform(D,0,0,D,0,0);g.textAlign='center';g.textBaseline='middle';const used=[],hit=(x,y,w)=>used.some(u=>Math.abs(u[0]-x)<(u[2]+w)/2&&Math.abs(u[1]-y)<15);
 if(k>.55)for(const n of L.names){if(n.p?k<2.6:n.b?k<2.2:n.l*k<90)continue;const[x,y]=edS(n.x,n.z);if(x<-50||y<-20||x>W+50||y>H0+20)continue;g.font=(n.b||n.p?'12px':'600 13px')+' system-ui,sans-serif';const w=g.measureText(n.n).width;if(hit(x,y,w))continue;used.push([x,y,w]);g.save();g.translate(x,y);if(n.a!==undefined){let a=n.a;if(a>Math.PI/2)a-=Math.PI;if(a<-Math.PI/2)a+=Math.PI;g.rotate(a)}g.lineWidth=3.5;g.strokeStyle='rgba(255,255,255,.9)';g.strokeText(n.n,0,0);g.fillStyle=n.p?'#6a3d8f':'#26313c';g.fillText(n.n,0,0);g.restore()}
 if(car){const[x,y]=edS(car.x,car.z);g.save();g.translate(x,y);g.rotate(Math.PI-car.a);g.fillStyle='#1d5fd0';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(0,-11);g.lineTo(7,8);g.lineTo(0,4);g.lineTo(-7,8);g.closePath();g.stroke();g.fill();g.restore()}
 if(ED.nav){if(ED.r){g.strokeStyle='#1f7bff';g.lineWidth=6;g.lineJoin='round';g.beginPath();for(const p of ED.r.P.pts)g.lineTo(...edS(p.x,p.z));g.stroke();const[x,y]=edS(ED.r.end.x,ED.r.end.z);g.fillStyle='#1f7bff';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,y,10,0,7);g.fill();g.stroke()}return}
 hmPaint(g,D);verPaint(g);pkPaint(g);if(HM.tab!=='poze')return;
 for(const p of ED.pins.values()){if(p.del)continue;const q=edPos(p),[x,y]=edS(q.x,q.z),on=p.id===ED.sel,col=p.facut?'#2c8a45':on?'#d4540e':'#b3271c',dir=on&&ED.mode==='dir'&&ED.tmp!==undefined?ED.tmp:p.dir;
  if(dir!==null&&dir!==undefined){const a=(dir-90)*Math.PI/180,f=(p.fov||75)*Math.PI/360,R=on?Math.max(70,Math.min(170,34*k)):38;g.beginPath();g.moveTo(x,y);g.arc(x,y,R,a-f,a+f);g.closePath();g.globalAlpha=on?.34:.22;g.fillStyle=col;g.fill();g.globalAlpha=1;if(on){g.strokeStyle=col;g.lineWidth=2.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R);g.stroke();g.beginPath();g.arc(x+Math.cos(a)*R,y+Math.sin(a)*R,8,0,7);g.fillStyle='#fff';g.fill();g.stroke()}}
  g.beginPath();g.arc(x,y,on?10:8,0,7);g.fillStyle=col;g.fill();g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke();if((p.poze||[]).length){g.fillStyle='#fff';g.font='700 11px system-ui,sans-serif';g.fillText(p.poze.length,x,y+.5)}}
}
/* ---------- puncte ---------- */
function edAdd(w,dir,fov,url){const p={id:edNew(),...toLL(w),dir:dir===undefined?null:dir,fov:fov||null,tip:'Clădire',titlu:'',nota:'',cladiri:[],etaje:null,acoperis:null,poze:[],url:url||null,creat:new Date().toISOString(),facut:null};ED.pins.set(p.id,p);if(p.dir!==null)edAim(p);edSelect(p.id);edTouch(p);if(p.dir===null)edMode('dir');return p}
/* prima clădire spre care privește poza */
function edAim(p){const o=edPos(p),h=p.dir*Math.PI/180;p.cladiri=[];for(let d=3;d<130;d+=1.5){const q={x:o.x+Math.sin(h)*d,z:o.z-Math.cos(h)*d},b=edAt(q);if(b){p.cladiri=[b.id];return}}}
const edAt=q=>edLayers().bl.find(b=>q.x>b.x0&&q.x<b.x1&&q.z>b.z0&&q.z<b.z1&&inside(q,b.g));
function edMode(m){ED.mode=m;ED.tmp=undefined;$('edTip').textContent=m==='add'?'Click pe hartă, în locul de unde este făcută poza':m==='dir'?'Click spre ce se vede în poză':m==='pick'?'Click pe clădire (încă un click o scoate)':'';$('edPick').textContent=m==='pick'?'Gata':'Alege';if(!m)hmTip();edDraw()}
const edWind=d=>d===null||d===undefined?'lipsește':['nord','nord-est','est','sud-est','sud','sud-vest','vest','nord-vest'][Math.round(d/45)%8]+', '+Math.round(d)%360+'°';
function edSelect(id){ED.sel=id;$('edDel').className='';$('edDel').textContent='Șterge punctul';if(!id&&ED.mode!=='add')edMode(null);edShow();edDraw()}
function edShow(){const p=ED.pins.get(ED.sel);$('edP').hidden=!p;if(!p)return;$('edH').textContent=p.facut?'Punct (făcut în joc)':'Punct';$('edTitlu').value=p.titlu||'';$('edNota').value=p.nota||'';$('edRef').checked=p.doarprivit===undefined||p.doarprivit===null?/google/i.test(p.url||''):!!p.doarprivit;$('edEt').value=p.etaje||'';$('edAc').value=p.acoperis||'';$('edDir').textContent=edWind(p.dir);
 $('edBld').textContent=p.cladiri.length?p.cladiri.map(i=>{const b=edLayers().bl.find(q=>q.id===i);return b&&b.t.name||'fără nume în hartă'}).join(', '):'nealeasă';
 $('edT').textContent='';for(const t of edTypes){const b=document.createElement('button');b.textContent=t;b.className=p.tip===t?'on':'';b.onclick=()=>{p.tip=t;edTouch(p);edShow()};$('edT').append(b)}
 $('edPoze').textContent='';p.poze.forEach((f,i)=>{const F=document.createElement('figure'),m=document.createElement('img'),b=document.createElement('button');m.src=f.d||f.u||'/_blob/'+f.a;m.alt='Poza '+(i+1);b.textContent='✕';b.setAttribute('aria-label','Scoate poza');b.onclick=()=>{p.poze.splice(i,1);if(f.a&&ED.as)ED.as.delete(f.a).catch(()=>{});edTouch(p);edShow();edDraw()};F.append(m,b);$('edPoze').append(F)});edStatus()}
async function edPhotos(files){const p=ED.pins.get(ED.sel);if(!p){edSay('Întâi se alege sau se pune un punct, apoi se adaugă poza');return}
 for(const f of files){if(!/^image\//.test(f.type))continue;const u=URL.createObjectURL(f),im=new Image();im.src=u;try{await im.decode()}catch(_){edSay('O poză nu a putut fi citită');continue}const s=Math.min(1,1920/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);let q=.84,d=c.toDataURL('image/jpeg',q);while(d.length>1250000&&q>.4)d=c.toDataURL('image/jpeg',q-=.1);p.poze.push({d,w:c.width,h:c.height})}
 edTouch(p);if(ED.sel===p.id)edShow();edDraw()}
let edSayT=0;function edSay(t){$('edTip').textContent=t;clearTimeout(edSayT);edSayT=setTimeout(()=>edMode(ED.mode),3200)}
/* linkul din bara de adrese: @lat,lon,3a,75y,123.4h,90t */
function edUrl(t){const m=/@(-?\d+\.\d+),(-?\d+\.\d+)((?:,[-\d.]+[a-z])*)/i.exec(t);if(!m)return false;const q=ll(+m[1],+m[2]),v=k=>{const r=new RegExp(',(-?[\\d.]+)'+k+'(?=,|$)').exec(m[3]);return r?+r[1]:undefined},pano=v('a')===3||v('t')!==undefined;
 if(q.x<BND.x0-300||q.x>BND.x1+300||q.z<BND.z0-300||q.z>BND.z1+300){edSay('Locul din link este în afara hărții');return true}edAdd(q,pano?(((v('h')||0)%360)+360)%360:undefined,v('y'),t.slice(0,500));edGo(q,Math.max(ED.k,3.2));return true}
/* pe telefon panoul ocupă jumătatea de jos, deci punctul se așază mai sus */
function edGo(q,k){ED.k=k;ED.x=q.x;ED.z=q.z+(innerWidth<=700?innerHeight*.18/k:0);edDraw()}
/* ---------- deschidere, mouse, deget ---------- */
function edOpen(nav){nav=nav===true;if(!nav&&!GEO){note('Editorul merge pe harta orașului');return}for(const k in keys)keys[k]=false;ED.nav=nav;ED.r=null;$('ed').className=nav?'nav':'';$('edGo').className='';$('menuP').hidden=true;running=false;ED.on=true;$('ed').hidden=false;ED.x=car.x;ED.z=car.z;ED.k=nav?1.1:2.6;edMode(null);if(!nav){edStore();edStatus();hmTab(HM.tab)}else{$('obP').hidden=true}edSelect(null);if(nav)$('edTip').textContent='Click pe hartă, la destinație';edDraw()}
$('edGo').onclick=()=>{const r=ED.r;if(!r)return;edClose();askLeave(()=>{if(MOD.k!=='plimbare')startMod('plimbare');modClear();NAV=Object.assign(r,{s:0,off:0,t:0});ringMark(r.end.x,r.end.z,'#1f86ff',4.5);navDraw();showMode();render(0,true)},'Da, traseu nou')};
function edClose(){ED.on=false;$('ed').hidden=true;running=true;if(ED.nav||!GEO)return;if(HM.reb){running=false;note('Se reface orașul…');setTimeout(()=>{hmApply();running=true},60)}else{hmBuild();statii();vnLocuri()}}
{const c=$('edC'),P=new Map();let mv=0,grab=null,pd=0;const at=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},ang=(p,s)=>{const q=edPos(p),[x,y]=edS(q.x,q.z);return(Math.atan2(s[0]-x,-(s[1]-y))*180/Math.PI+360)%360},pin=s=>{let b=null,d=17;for(const p of ED.pins.values()){if(p.del)continue;const q=edPos(p),[x,y]=edS(q.x,q.z),e=Math.hypot(x-s[0],y-s[1]);if(e<d){d=e;b=p}}return b};
 const zoom=(f,s)=>{const w=edW(...s);ED.k=clamp(ED.k*f,.12,14);const v=edW(...s);ED.x+=w.x-v.x;ED.z+=w.z-v.z;edDraw()};
 c.addEventListener('pointerdown',e=>{const s=at(e);P.set(e.pointerId,s);try{c.setPointerCapture(e.pointerId)}catch(_){}if(P.size===2){const[a,b]=[...P.values()];pd=Math.hypot(a[0]-b[0],a[1]-b[1]);grab=null;mv=99;return}mv=0;grab=null;const S=ED.pins.get(ED.sel);
  if(S&&!ED.mode){const q=edPos(S),[x,y]=edS(q.x,q.z);if(S.dir!==null){const a=(S.dir-90)*Math.PI/180,R=Math.max(70,Math.min(170,34*ED.k));if(Math.hypot(x+Math.cos(a)*R-s[0],y+Math.sin(a)*R-s[1])<20)grab='dir'}if(!grab&&Math.hypot(x-s[0],y-s[1])<15)grab='pos'}});
 c.addEventListener('pointermove',e=>{const s=at(e),o=P.get(e.pointerId),S=ED.pins.get(ED.sel);if(!o){if(ED.mode==='dir'&&S){ED.tmp=ang(S,s);edDraw()}return}P.set(e.pointerId,s);if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoom(d/(pd||d),[(a[0]+b[0])/2,(a[1]+b[1])/2]);pd=d;return}
  mv+=Math.hypot(s[0]-o[0],s[1]-o[1]);if(mv<5)return;if(grab==='dir'){S.dir=ang(S,s);S.g=1}else if(grab==='pos'){Object.assign(S,toLL(edW(...s)));S.g=1}else{ED.x-=(s[0]-o[0])/ED.k;ED.z-=(s[1]-o[1])/ED.k}edDraw()});
 const up=e=>{const s=P.get(e.pointerId);if(!s)return;P.delete(e.pointerId);const S=ED.pins.get(ED.sel);if(S&&S.g){delete S.g;if(S.dir!==null)edAim(S);edTouch(S);edShow();edDraw();grab=null;return}grab=null;if(mv>5||e.type!=='pointerup')return;const w=edW(...s);if(ED.nav){const b=edAt(w);pickDest(w,b&&b.t.name||'');return}if(HM.tab!=='poze')return;
  if(ED.mode==='dir'&&S){S.dir=ang(S,s);edAim(S);const b=edAt(w);if(b)S.cladiri=[b.id];edMode(null);edTouch(S);edShow();return}
  if(ED.mode==='pick'&&S){const b=edAt(w);if(b){const i=S.cladiri.indexOf(b.id);i<0?S.cladiri.push(b.id):S.cladiri.splice(i,1);edTouch(S);edShow();edDraw()}return}
  if(ED.mode==='add'){edMode(null);edAdd(w);return}const p=pin(s);if(p){edSelect(p.id);return}if(ED.sel)edSelect(null);else edSay('Pentru un punct: „Punct nou” sau linkul din Street View')};
 for(const n of['pointerup','pointercancel'])c.addEventListener(n,up);c.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),at(e))},{passive:false});
 const Z=$('edZoom').children,mid=()=>[c.clientWidth/2,c.clientHeight/2];Z[0].onclick=()=>zoom(1.5,mid());Z[1].onclick=()=>zoom(1/1.5,mid())}
$('edOpen').onclick=()=>edOpen();$('edX').onclick=edClose;$('edClose').onclick=()=>{edMode(null);edSelect(null)};$('edAdd').onclick=()=>edMode('add');$('edCar').onclick=()=>{edAdd({x:car.x,z:car.z},((180-car.a*180/Math.PI)%360+360)%360);edGo(car,ED.k)};
$('edTurn').onclick=()=>edMode('dir');$('edPick').onclick=()=>edMode(ED.mode==='pick'?null:'pick');
$('edRef').onchange=e=>{const p=ED.pins.get(ED.sel);if(p){p.doarprivit=e.target.checked;edTouch(p)}};
for(const[i,k]of[['edTitlu','titlu'],['edNota','nota'],['edEt','etaje'],['edAc','acoperis']])$(i).addEventListener('input',e=>{const p=ED.pins.get(ED.sel);if(p){p[k]=k==='etaje'?(+e.target.value||null):e.target.value;edTouch(p);if(k==='etaje'||k==='acoperis'){hmBl();HM.reb=1}}});
$('edFile').onchange=e=>{const f=[...e.target.files];e.target.value='';edPhotos(f)};
$('edDel').onclick=e=>{const p=ED.pins.get(ED.sel);if(!p)return;if(e.target.className!=='sure'){e.target.className='sure';e.target.textContent='Sigur? Încă o apăsare';return}p.del=true;ED.db?edPush(p):ED.pins.delete(p.id);edLocal();edSelect(null)};
$('edSee').onclick=()=>{const p=ED.pins.get(ED.sel);if(!p)return;const q=edPos(p);edClose();place({x:q.x,z:q.z,a:Math.PI-(p.dir||0)*Math.PI/180});render(0,true)};
$('edLink').addEventListener('input',e=>{const t=e.target.value;if(!t)return;if(edUrl(t))e.target.value='';else if(/goo\.gl/.test(t)){e.target.value='';edSay('E nevoie de linkul lung, din bara de adrese a browserului')}});
$('edFind').addEventListener('change',e=>{const v=norm(e.target.value);if(!v)return;const n=edLayers().names,h=n.find(q=>norm(q.n)===v)||n.find(q=>norm(q.n).includes(v));if(h){edGo(h,ED.nav?2:4);if(ED.nav)pickDest(h,h.n)}else edSay('Nu am găsit acest nume în hartă')});
addEventListener('paste',e=>{if(!ED.on||ED.nav)return;const F=[...(e.clipboardData.files||[])].filter(f=>/^image\//.test(f.type));if(F.length){e.preventDefault();edPhotos(F);return}if(e.target.matches&&e.target.matches('input,textarea')&&e.target.id!=='edLink')return;const t=e.clipboardData.getData('text');if(t&&edUrl(t)){e.preventDefault();$('edLink').value=''}});
addEventListener('drop',e=>{if(!ED.on)return;e.preventDefault();e.stopImmediatePropagation();const F=[...e.dataTransfer.files],J=F.filter(f=>/\.json$/i.test(f.name));if(J.length)edImport(J);if(F.length>J.length)edPhotos(F.filter(f=>!J.includes(f)))},true);
addEventListener('keydown',e=>{if(!ED.on)return;e.stopImmediatePropagation();if(e.code==='KeyM'&&ED.nav&&!e.repeat&&!(e.target.matches&&e.target.matches('input,textarea'))){edClose();return}if(e.code==='Escape'){if(ED.mode)edMode(null);else if(ED.sel)edSelect(null);else edClose()}},true);addEventListener('resize',edDraw);
$('newMap').onclick=()=>{showMenu(false);running=false;$('back').hidden=false;$('alta').open=true;$('start').style.display='flex'};
$('back').onclick=()=>{$('start').style.display='none';running=true};
