// The estate, built from the approved architectural model (plan units: feet).
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makePeople} from './people.js';
import {dressWorld} from './decor.js';

export function buildWorld(scene,opt={}){
const W=36.5,D=41.5,P=1.5,C1=12,F2=12.75,C2=23.25,R=24,PAR=27,T=0.75,IT=0.4;
const GN=D*0.6;          // north glazing starts here (front 40% of depth)
const EN=D*0.8;          // main entrance: front 20% of depth on the north side
const SC=20.5;           // stair core x30–36.5, z SC–EN ; store z14–SC ; foyer z EN–D
const HX0=-3.5,HX1=36.5,HZ0=-60,HH=15;    // marriage hall 40' × 60' behind (z −60 → 0), east wall flush with the block
const PX0=-38.5,PX1=61.5,PZ0=-179.25,PZ1=120.75; // plot 100' × 300'; the hall + complex block is placed BX feet west (see below)
const OX=W/2,OZ=D/2;
// The hall + complex block sits BX feet off its drawn plan position inside the plot (west margin 25', east margin 35').
// While V.bx is set, everything placed lands shifted by it; site features are placed with V.bx = 0.
const BX=-10;
const V=(x,y,z)=>new THREE.Vector3(x-OX+V.bx,y,z-OZ);
V.ox=OX;V.oz=OZ;V.bx=0;
// ---- materials
const S=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...o});
function tiles(base,line,px,rx,ry){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);x.strokeStyle=line;x.lineWidth=px;x.strokeRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.repeat.set(rx,ry);return t}
const mat={
  white:S(0xf4f3ef),inner:S(0xfbfaf6),cornice:S(0xdcdad4),plinth:S(0xc9c4ba),
  roof:S(0xbdb9b0,{roughness:.95}),soffit:S(0xf2f0ea),
  glass:new THREE.MeshPhysicalMaterial({color:0x7fa6bd,metalness:.15,roughness:.04,transparent:true,opacity:.32,envMapIntensity:1.6,side:THREE.DoubleSide,depthWrite:false}),
  rail:new THREE.MeshPhysicalMaterial({color:0xb8d3e0,roughness:.05,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}),
  span:S(0x1f2e38,{metalness:.55,roughness:.18}),alum:S(0x474e57,{metalness:.7,roughness:.35}),
  portal:S(0x3a3f46,{roughness:.55,metalness:.2}),win:S(0x2a3a46,{metalness:.5,roughness:.12}),
  door:S(0x6b4a32,{roughness:.6}),stair:S(0xe3ddd0),
  grass:S(0x8fad6b),earth:S(0xcfcab8),pave:S(0xb9b5ac),road:S(0x4f5257),stripe:S(0xf2f2f2),
  trunk:S(0x6b4f39),leaf:S(0x5f8f48,{flatShading:true}),
  floorIn:S(0xffffff,{roughness:.35,map:tiles('#ede6d8','#d3c9b6',3,W/2,D/2)}),
  floorOut:S(0xffffff,{roughness:.7,map:tiles('#d8d1c4','#a89f90',4,15,10)}),
  hallFloor:S(0xffffff,{roughness:.3,map:tiles('#efe9de','#d8cdb8',3,25,50)}),
  maroon:S(0x7a1f2b,{roughness:.7}),gold:S(0xd4a53c,{metalness:.8,roughness:.3}),
  carpet:S(0xa3222f,{roughness:.95}),cloth:S(0xfaf7f0),marigold:S(0xf29a1f,{flatShading:true}),
  stageTop:S(0x8a5a3b,{roughness:.5}),truss:S(0x5b616a,{metalness:.6,roughness:.4}),
  bulb:new THREE.MeshBasicMaterial({color:0x8a7a5a}),
  pipeW:S(0x2f7fd6,{roughness:.4,metalness:.2}),pipeD:S(0x7a5230,{roughness:.6}),rain:S(0x3aa35a,{roughness:.5}),
  elec:S(0xf2c230,{roughness:.5}),duct:S(0xa9bcc8,{metalness:.6,roughness:.35}),fire:S(0xd62f2f,{roughness:.45}),
  conc:S(0x8f8f8a,{roughness:.9}),steel:S(0x5b616a,{metalness:.6,roughness:.4}),copper:S(0xb87333,{metalness:.8,roughness:.3}),
  pv:S(0x1f3557,{metalness:.6,roughness:.25}),tankM:S(0x2b2b2b,{roughness:.6}),panelM:S(0x6b7280,{metalness:.4,roughness:.5}),dg:S(0x2f5d3a,{roughness:.5}),
  exitM:new THREE.MeshBasicMaterial({color:0x22c55e}),lightM:new THREE.MeshBasicMaterial({color:0xfff3c4}),
  waterT:new THREE.MeshStandardMaterial({color:0x2f7fd6,transparent:true,opacity:.45,depthWrite:false}),
  fireT:new THREE.MeshStandardMaterial({color:0xd62f2f,transparent:true,opacity:.45,depthWrite:false}),
  sewT:new THREE.MeshStandardMaterial({color:0x7a5230,transparent:true,opacity:.5,depthWrite:false}),
  water:S(0x3f86b8,{roughness:.08,metalness:.3}),tentM:S(0xfbf7ee,{roughness:.9}),
  deck:S(0xa0785a,{roughness:.8}),pool:S(0x37a9d8,{roughness:.05,metalness:.15}),sofa:S(0xd9d2c4,{roughness:.95}),wood:S(0x5a3d2b,{roughness:.6}),
  rainT:new THREE.MeshStandardMaterial({color:0x3aa35a,transparent:true,opacity:.5,depthWrite:false})
};

const gG=new THREE.Group(),gF=new THREE.Group(),gR=new THREE.Group(),gH=new THREE.Group(),gHR=new THREE.Group(),site=new THREE.Group(),deco=new THREE.Group();
scene.add(gG,gF,gR,gH,gHR,site,deco);

function box(g,x0,x1,y0,y1,z0,z1,m,cast=true){
  const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);
  o.position.set((x0+x1)/2-OX+V.bx,(y0+y1)/2,(z0+z1)/2-OZ);o.castShadow=cast;o.receiveShadow=true;g.add(o);return o;
}
function piece(g,ax,f,p,q,b,c,m,th,cast=true){if(q-p<.01||c-b<.01)return;return ax==='x'?box(g,p,q,b,c,f-th/2,f+th/2,m,cast):box(g,f-th/2,f+th/2,b,c,p,q,m,cast)}
// wall along an axis ('x' runs along x at z=f; 'z' runs along z at x=f). Gaps are door openings with a lintel at `head`.
function wall(g,ax,f,a0,a1,y0,y1,t,m,gaps=[],head=7.5,leaf){
  let s=a0;
  for(const[p,q]of gaps){piece(g,ax,f,s,p,y0,y1,m,t);piece(g,ax,f,p,q,y0+head,y1,m,t);if(leaf)piece(g,ax,f,p,q,y0,y0+head,leaf,.25);s=q}
  piece(g,ax,f,s,a1,y0,y1,m,t);
}
// corporate curtain wall: glass ('v') or opaque spandrel ('s') with an aluminium grid
function curtain(g,ax,f,a0,a1,y0,y1,type='v',door){
  const len=a1-a0;
  piece(g,ax,f,a0,a1,y0,y1,type==='v'?mat.glass:mat.span,type==='v'?.08:.3,false);
  const n=Math.max(1,Math.round(len/4.6)),st=len/n;
  for(let i=0;i<=n;i++){const p=a0+i*st;piece(g,ax,f,p-.11,p+.11,y0,y1,mat.alum,.45)}
  const hs=[y0,y1];if(type==='v'&&y1-y0>8)hs.push(y0+(door?8.5:7.5));
  for(const h of hs)piece(g,ax,f,a0,a1,h-.1,h+.1,mat.alum,.45);
  if(door){const[p,q]=door,m=(p+q)/2;
    for(const e of[p,q])piece(g,ax,f,e-.18,e+.18,y0,y0+8.5,mat.alum,.6);
    piece(g,ax,f,m-.05,m+.05,y0,y0+8.5,mat.alum,.5);
    for(const e of[m-.6,m+.4])piece(g,ax,f,e,e+.2,y0+2.6,y0+5.6,mat.gold,.8);
  }
}
// punched window in a white wall
function win(g,ax,f,c,w,y0,h){piece(g,ax,f,c-w/2-.25,c+w/2+.25,y0-.25,y0+h+.25,mat.alum,T+.1,false);piece(g,ax,f,c-w/2,c+w/2,y0,y0+h,mat.win,T+.2,false);piece(g,ax,f,c-.06,c+.06,y0,y0+h,mat.alum,T+.24,false)}
// dog-leg stair in the core x30–36.5, z SC–EN: first flight rises from the foyer towards the back
function stair(g,y0,y1){
  const hr=(y1-y0)/18,a=EN-.2,b=SC+3.4,run=(a-b)/9;
  for(let k=0;k<9;k++){const top=y0+(k+1)*hr,z1=a-k*run;box(g,33.3,36.1,Math.max(y0,top-1.2),top,z1-run,z1,mat.stair)}
  box(g,30.4,36.1,y0+9*hr-1,y0+9*hr,SC+.2,b,mat.stair);
  for(let k=0;k<9;k++){const top=y0+(10+k)*hr,z0=b+k*run;box(g,30.4,33.2,Math.max(y0,top-1.2),top,z0,z0+run,mat.stair)}
  box(g,33.15,33.35,y0,y1-1,b,a,mat.cornice);
}
function slab(g,y0,y1,m,top){ // full floor plate minus the stair core
  for(const[a,b,c,d]of[[0,W,0,SC],[0,30,SC,D],[30,W,EN,D]]){box(g,a,b,y0,y1,c,d,m);if(top)box(g,a,b,y1,y1+.02,c,d,top,false)}
}
const UP=new THREE.Vector3(0,1,0);
function seg(g,a,b,r,m){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length();if(L<.01)return;
  const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,8),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(UP,d.normalize());g.add(o);return o}
function run(g,pts,r,m){for(let i=1;i<pts.length;i++)seg(g,pts[i-1],pts[i],r,m)}
function cyl(g,x,y0,y1,z,r,m,n=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,y1-y0,n),m);o.position.copy(V(x,(y0+y1)/2,z));g.add(o);return o}
// accessible ramp, sloping from yt at zt down to ground at zb (1:12), with handrails
function ramp(g,x0,x1,zt,zb,yt){const L=Math.hypot(zt-zb,yt),a=Math.atan2(yt,zt-zb);
  const sl=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,.35,L),mat.plinth);sl.position.copy(V((x0+x1)/2,yt/2,(zt+zb)/2));sl.rotation.x=-a;sl.castShadow=sl.receiveShadow=true;g.add(sl);
  for(const x of[x0+.1,x1-.1]){const r=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,L),mat.alum);r.position.copy(V(x,yt/2+3,(zt+zb)/2));r.rotation.x=-a;g.add(r);
    for(const[z,y]of[[zt,yt],[(zt+zb)/2,yt/2],[zb,0]])seg(g,[x,y,z],[x,y+3,z],.07,mat.alum)}}
function sign(g,text,w,h,x,y,z,ry,bg,fg){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const k=c.getContext('2d');k.fillStyle=bg;k.fillRect(0,0,c.width,c.height);
  k.fillStyle=fg;k.font='600 '+Math.round(c.height*.58)+'px "Inter Tight", Inter, sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(text,256,c.height*.53);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.6}));m.position.copy(V(x,y,z));m.rotation.y=ry;g.add(m);return m}
function bulbs(grp,pts){const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,8,6),mat.bulb,pts.length),m=new THREE.Matrix4();
  pts.forEach((p,i)=>{m.makeTranslation(p[0]-OX+V.bx,p[1],p[2]-OZ);im.setMatrixAt(i,m)});grp.add(im)}

V.bx=BX;   // ---- the building block (complex + marriage hall)
// ================= GROUND FLOOR =================
box(gG,0,W,0,P,0,D,mat.plinth);
box(gG,0,W,P,P+.02,0,D,mat.floorIn,false);
wall(gG,'x',0,0,W,P,C1,T,mat.white);           // back wall, shared with the marriage hall
wall(gG,'z',0,0,D,P,C1,T,mat.white);           // south wall, full depth
wall(gG,'x',25,0,10,P,C1,IT,mat.inner,[[3.5,6.3]]); // door from the L.T. passage into the front room
wall(gG,'z',10,25,D,P,C1,IT,mat.inner);         // front room | hall
curtain(gG,'x',D,0,W,P,11.5);                   // one flush glass plane across the whole front; columns stand behind it
wall(gG,'z',W,0,EN,P,C1,T,mat.white);          // north: plain wall over store + stair
for(const x of[.1,9.4,19.4])box(gG,x,x+1.2,P,C1,D-1.3,D-.1,mat.white);
// MAIN ENTRANCE — north side, front 20% of the depth: chunky portal, glass doors, steps
curtain(gG,'z',W,EN,D,P,11.5,'v',[EN+1.4,D-1.4]);
box(gG,W,W+5.5,P,P+.05,EN-1.2,D+1,mat.floorOut,false);
box(gG,W,W+5.5,0,P,EN-1.2,D+1,mat.plinth);
box(gG,W+5.5,W+6.5,0,1,EN+1.3,D+1,mat.plinth);box(gG,W+6.5,W+7.5,0,.5,EN+1.3,D+1,mat.plinth);
box(gG,W+5.5,W+9.9,0,P,EN-1.2,EN+1.3,mat.plinth);ramp(gG,W+5.9,W+9.9,EN-1.2,EN-1.2-12*P,P); // accessible ramp 1:12
box(gG,W+.05,W+5.8,0,16.5,EN-2.6,EN-1,mat.portal);
box(gG,W+.05,W+5.8,0,16.5,D+.2,D+1.8,mat.portal);
box(gG,W+.05,W+6.2,14,16.5,EN-2.6,D+1.8,mat.portal);
{const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');x.fillStyle='#3a3f46';x.fillRect(0,0,512,96);x.fillStyle='#e7c46a';x.font='600 56px "Inter Tight", Inter, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('Entrance',256,50);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(8.5,1.6),new THREE.MeshStandardMaterial({map:t,roughness:.6}));
 m.position.copy(V(W+6.22,15.25,(EN+D)/2));m.rotation.y=Math.PI/2;gG.add(m)}
// interior partitions
wall(gG,'x',14,0,W,P,C1,IT,mat.inner,[[6,8.8],[19.5,22.5],[24.5,27.5]]);
wall(gG,'z',10.5,0,14,P,C1,IT,mat.inner);wall(gG,'z',23.5,0,14,P,C1,IT,mat.inner);
wall(gG,'x',4,0,5.5,P,C1,IT,mat.inner,[[1.5,4]]);wall(gG,'z',5.5,0,4,P,C1,IT,mat.inner); // guest room's attached toilet
wall(gG,'x',17,0,10,P,C1,IT,mat.inner,[[6,8.8]]); // L.T. is a passage open to the hall, leading to the front room
wall(gG,'z',30,14,EN,P,C1,IT,mat.inner,[[16,19]]);wall(gG,'x',SC,30,W,P,C1,IT,mat.inner);  // store + stair
stair(gG,P,F2);
win(gG,'z',0,9,4,P+3,4.5);win(gG,'z',0,21,2,P+5.5,2);
win(gG,'z',W,7,5,P+3,4.5);win(gG,'z',W,17.2,2,P+5.5,2);
box(gG,-.45,0,C1,F2,0,D,mat.cornice);box(gG,W,W+.45,C1,F2,0,GN,mat.cornice);

// ================= FIRST FLOOR =================
slab(gF,C1,F2,mat.soffit,mat.floorIn);
wall(gF,'x',0,0,W,F2,C2,T,mat.white);wall(gF,'z',0,0,D,F2,C2,T,mat.white);wall(gF,'z',W,0,GN,F2,C2,T,mat.white);
curtain(gF,'x',D,0,W,11.5,13.25,'s');curtain(gF,'z',W,GN,D,11.5,13.25,'s');
curtain(gF,'x',D,0,W,13.25,C2);curtain(gF,'z',W,GN,D,13.25,C2);
// left column: T+B / room 10×10 / corridor / room 10×10 / T+B / lounge
wall(gF,'x',5,0,10.5,F2,C2,IT,mat.inner,[[1.4,3.8],[6.7,9.1]]);wall(gF,'z',5.25,0,5,F2,C2,IT,mat.inner);
wall(gF,'x',15,0,10.5,F2,C2,IT,mat.inner,[[3,5.8]]);
wall(gF,'x',18,0,10.5,F2,C2,IT,mat.inner,[[3,5.8]]);
wall(gF,'x',28,0,10.5,F2,C2,IT,mat.inner,[[1.4,3.8],[6.7,9.1]]);wall(gF,'z',5.25,28,33,F2,C2,IT,mat.inner);
wall(gF,'x',33,0,10.5,F2,C2,IT,mat.inner);
wall(gF,'z',10.5,0,15,F2,C2,IT,mat.inner);wall(gF,'z',10.5,18,33,F2,C2,IT,mat.inner);
// open area between the left rooms and the store, with a toilet at the back
wall(gF,'x',14,30,W,F2,C2,IT,mat.inner); // back strip x10.5–30 is open, continuing the hall
wall(gF,'z',16,0,5,F2,C2,IT,mat.inner);wall(gF,'z',21.5,0,5,F2,C2,IT,mat.inner);wall(gF,'x',5,16,21.5,F2,C2,IT,mat.inner,[[17.4,19.8]]);
wall(gF,'z',30,14,SC,F2,C2,IT,mat.inner,[[16,19]]);wall(gF,'x',SC,30,W,F2,C2,IT,mat.inner);
box(gF,29.95,30.05,F2,F2+3.5,SC,EN,mat.rail,false);box(gF,29.9,30.1,F2+3.4,F2+3.6,SC,EN,mat.alum);
box(gF,33.3,36.2,F2,F2+3.5,EN-.05,EN+.05,mat.rail,false);box(gF,33.3,36.2,F2+3.4,F2+3.6,EN-.1,EN+.1,mat.alum);
stair(gF,F2,R);
// back windows sit above the marriage-hall roof
for(const[x,w]of[[2.6,2],[7.9,2],[13.2,3.5],[18.75,2],[30,5]])win(gF,'x',0,x,w,F2+5.2,w>2?3.6:2);
win(gF,'z',0,10,5,F2+3,4.5);win(gF,'z',0,23,5,F2+3,4.5);win(gF,'z',0,30.5,2,F2+5.5,2);win(gF,'z',0,37.2,6,F2+1.5,7);
win(gF,'z',W,7,5,F2+3,4.5);win(gF,'z',W,17.2,2,F2+5.5,2);
box(gF,-.45,0,C2,R,0,D,mat.cornice);box(gF,W,W+.45,C2,R,0,GN,mat.cornice);box(gF,-.45,W+.45,C2,R,-.45,0,mat.cornice);

// ================= ROOF / TERRACE =================
slab(gR,C2,R,mat.soffit,mat.roof);
wall(gR,'x',0,0,W,C2,PAR,T,mat.white);wall(gR,'z',0,0,D,C2,PAR,T,mat.white);wall(gR,'z',W,0,GN,C2,PAR,T,mat.white);
box(gR,-.5,W+.5,PAR,PAR+.3,-.5,.4,mat.cornice);box(gR,-.5,.4,PAR,PAR+.3,0,D,mat.cornice);box(gR,W-.4,W+.5,PAR,PAR+.3,0,GN,mat.cornice);
curtain(gR,'x',D,0,W,C2,PAR,'s');curtain(gR,'z',W,GN,D,C2,PAR,'s');
// stair room on the terrace
wall(gR,'z',30,SC,EN,R,32,T,mat.white);wall(gR,'x',SC,30,35.6,R,32,T,mat.white);wall(gR,'z',35.6,SC,EN,R,32,T,mat.white);
wall(gR,'x',EN,30,35.6,R,32,T,mat.white,[[30.6,34]],7.5,mat.door);
box(gR,29.2,36.4,32,32.6,SC-.8,EN+1.2,mat.white);
for(const z of[24.5,29]){const t=cyl(gR,33.25,32.6,36.6,z,2,mat.tankM);t.userData.keep=1}
for(const x of[3,7,11,15,19,23]){const u=box(gR,x-1.2,x+1.2,R,R+2.2,1.2,2.4,mat.cloth);u.userData.keep=1}
{const top=[],low=[];
 for(let x=0;x<=W;x+=.9)top.push([x,PAR+.45,D+.3]);for(let z=GN;z<=D;z+=.9)top.push([W+.3,PAR+.45,z]);
 for(let x=0;x<=30;x+=.9)low.push([x,11.85,D+.3]);for(let z=EN-2.4;z<=D+1.6;z+=.9)low.push([W+6.35,13.8,z]);
 bulbs(gR,top);bulbs(gG,low);}

// ================= MARRIAGE HALL (behind, shared wall) =================
// Its east wall (x = 36.5) runs in line with the block's east wall. Stage on the west long wall.
const HC=(HX0+HX1)/2,SZ0=-46,SZ1=-16,SZM=(SZ0+SZ1)/2,sx=HX0+.5,sd=13;
box(gH,HX0,HX1,0,P,HZ0,0,mat.plinth);box(gH,HX0,HX1,P,P+.02,HZ0,-.4,mat.hallFloor,false);
wall(gH,'z',HX0,HZ0,0,P,HH,1,mat.white);                                   // west wall, stage side
wall(gH,'z',HX1,HZ0,0,P,HH,1,mat.white,[[-48,-40],[-10,-2]],9);   // east wall: entrances, first one right where the hall starts
wall(gH,'x',HZ0,HX0,HX1,P,HH,1,mat.white);                                 // north end
wall(gH,'x',0,HX0,0,P,HH,1,mat.white);            // short south stretch beside the block
box(gH,0,W,C1,HH,-.5,0,mat.white);
for(const z of[-55,-9])win(gH,'z',HX0,z,4,P+4,7);
for(const z of[-34,-26,-18])win(gH,'z',HX1,z,4,P+4,7);
for(const x of[1,7])win(gH,'x',HZ0,x,4,P+4,7);
for(const z of[-6,-44])box(gH,HX1,HX1+4.5,P+9.5,P+10,z-6,z+6,mat.white); // door canopies
// entrance landings, steps and ramps on the east side
box(gH,HX1,HX1+4.5,0,P,-11,-1,mat.plinth);box(gH,HX1+4.5,HX1+5.5,0,1,-11,-1,mat.plinth);box(gH,HX1+5.5,HX1+6.5,0,.5,-11,-1,mat.plinth);ramp(gH,HX1+.5,HX1+4.5,-11,-11-12*P,P);
box(gH,HX1,HX1+4,0,P,-49,-39,mat.plinth);box(gH,HX1+4,HX1+5,0,1,-49,-39,mat.plinth);box(gH,HX1+5,HX1+6,0,.5,-49,-39,mat.plinth);
sign(gH,'Marriage hall',12,1.8,HX1+.56,P+11.6,-6,Math.PI/2,'#7a1f2b','#e7c46a');
// toilet block at the north end: gents, ladies, accessible
wall(gH,'x',-50,12,HX1,P,10,IT,mat.inner,[[14.5,17.5],[22.5,25.5],[30.5,34]]);
for(const x of[12,20.5,28.5])wall(gH,'z',x,HZ0,-50,P,10,IT,mat.inner);
// stage along the west wall, spanning the stretch between the old door positions
box(gH,sx,sx+sd,P,P+3.5,SZ0,SZ1,mat.white);box(gH,sx,sx+sd,P+3.5,P+3.6,SZ0,SZ1,mat.stageTop,false);
box(gH,sx+sd,sx+sd+.3,P+3.2,P+3.6,SZ0,SZ1,mat.gold);
for(let k=0;k<4;k++)box(gH,sx+sd+k*1.1,sx+sd+1.1+k*1.1,P,P+3.5-k*.875,SZM-5,SZM+5,mat.white);
box(gH,sx,sx+.7,P+3.6,HH-.5,SZ0+1,SZ1-1,mat.maroon);box(gH,sx+.7,sx+.85,P+4,HH-1.2,SZ0+4,SZ1-4,mat.gold);box(gH,sx+.85,sx+.95,P+4.4,HH-1.6,SZ0+4.4,SZ1-4.4,mat.maroon);
{const a=new THREE.Mesh(new THREE.TorusGeometry(8,.45,10,48,Math.PI),mat.gold);a.rotation.y=Math.PI/2;a.position.copy(V(sx+5.5,P+3.6,SZM));a.castShadow=true;gH.add(a);
}
// aisle carpet, guest tables, chandeliers
box(gH,sx+sd+4.4,HX1-2,P+.02,P+.08,SZM-2,SZM+2,mat.carpet,false);
{const tg=new THREE.CylinderGeometry(2.6,2.6,2.6,28);for(const x of[19,30])for(const z of[-46,-37.6,-24.4,-15.8,-7.2]){const t=new THREE.Mesh(tg,mat.cloth);t.position.copy(V(x,P+1.3,z));t.castShadow=true;gH.add(t)}}
const chand=new THREE.IcosahedronGeometry(1.1,1);
for(const z of[-12,-31,-46]){const c=new THREE.Mesh(chand,mat.bulb);c.position.copy(V(24.5,HH-2.5,z));gH.add(c);box(gH,24.45,24.55,HH-1.5,HH,z-.05,z+.05,mat.gold,false)}
// roof (hidden in the ground-floor cut so the column-free span shows)
box(gHR,HX0-.5,HX1+.5,HH,HH+.7,HZ0-.5,-.2,mat.soffit);box(gHR,HX0,HX1,HH+.7,HH+.75,HZ0,-.5,mat.roof,false);
wall(gHR,'z',HX0,HZ0,0,HH+.7,HH+2.5,.8,mat.white);wall(gHR,'z',HX1,HZ0,0,HH+.7,HH+2.5,.8,mat.white);wall(gHR,'x',HZ0,HX0,HX1,HH+.7,HH+2.5,.8,mat.white);
box(gHR,HX0-.6,HX1+.6,HH+2.5,HH+2.8,HZ0-.6,HZ0+.4,mat.cornice);box(gHR,HX0-.6,HX0+.4,HH+2.5,HH+2.8,HZ0,0,mat.cornice);box(gHR,HX1-.4,HX1+.6,HH+2.5,HH+2.8,HZ0,0,mat.cornice);
// rooftop solar PV and package AC units (kept solid in the interior view)
for(let k=0;k<4;k++){const p=new THREE.Mesh(new THREE.BoxGeometry(22,.15,6),mat.pv);p.position.copy(V(9,HH+2,-54+k*12.5));p.rotation.x=.26;p.castShadow=true;p.userData.keep=1;gHR.add(p)}
for(const z of[-14,-30,-46]){const u=box(gHR,26,32,HH+.75,HH+4.5,z-2.5,z+2.5,mat.cloth);u.userData.keep=1;const f=cyl(gHR,29,HH+4.5,HH+4.6,z,1.6,mat.alum);f.userData.keep=1}
{const t=cyl(gHR,30,HH+.75,HH+4.75,-55,2,mat.tankM);t.userData.keep=1}

V.bx=0;
// ================= SITE: 100' × 300' plot =================
const plane=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),mat.earth);plane.rotation.x=-Math.PI/2;plane.position.y=-.05;plane.receiveShadow=true;site.add(plane);
box(site,PX0,PX1,0,.02,PZ0,PZ1,mat.grass,false);
box(site,28.5,48.5,0,.06,62,PZ1,mat.pave,false);             // road in from the main gate (east end of the front wall)
box(site,-6,28.5,0,.06,100,112,mat.pave,false);              // branch west to the reception
box(site,-6,8,0,.07,94,118,mat.pave,false);for(const z of[94.2,106,117.8])box(site,-6,8,.07,.1,z-.2,z+.2,mat.stripe,false); // 2-car reception parking
box(site,-16,58,0,.06,44.5,62,mat.pave,false);                // forecourt, across the front of the block and over to the gate road
V.bx=BX;box(site,43.5,58,0,.06,-92,44.5,mat.pave,false);V.bx=0; // east drive past the entrance and hall doors to the tent ground (keeps to the block)
// open car parking on the 30' strip between the compound wall and the road:
// 2 rows of 90° stalls, 8'2" × 14'9" each (tandem, so the back row is valet / event-marshalled), gate mouth and walk-in path kept clear
const PK=PZ1+.7,PKD=29.5,SW=8.2,PKA=[...Array(8)].map((_,i)=>PX0+i*SW),PKB=[53.3];
box(site,PX0-.7,PX1+.7,0,.05,PK,PK+30,mat.pave,false);box(site,-300,400,0,.04,PK+30,PK+62,mat.road,false);
for(const x0 of[...PKA,...PKB]){for(const x of[x0,x0+SW])box(site,x-.12,x+.12,.05,.08,PK,PK+PKD,mat.stripe,false);box(site,x0,x0+SW,.05,.08,PK+PKD/2-.12,PK+PKD/2+.12,mat.stripe,false)}
const cw=(x0,x1,z0,z1)=>{box(site,x0,x1,0,6,z0,z1,mat.white);box(site,x0-.15,x1+.15,6,6.35,z0-.15,z1+.15,mat.cornice)};
cw(PX0-.7,PX0,PZ0-.7,PZ1+.7);cw(PX1,PX1+.7,PZ0-.7,PZ1+.7);cw(PX0-.7,PX1+.7,PZ0-.7,PZ0);cw(PX0-.7,27,PZ1,PZ1+.7);cw(53,PX1+.7,PZ1,PZ1+.7);
// main gate at the east end: big vehicle gate (20') + walk-in wicket (3'6"), then the guard room
for(const[a,b]of[[27,28.5],[48.5,49.5],[53,53.5]])box(site,a,b,0,10,PZ1-.6,PZ1+1.3,mat.portal);
box(site,27,53.5,9.4,11,PZ1-.6,PZ1+1.3,mat.portal);
sign(site,'Welcome',10,1.3,38.5,10.2,PZ1+1.32,0,'#3a3f46','#e7c46a');
function leaf(hx,dir,w,ang){const g=new THREE.Group();g.position.copy(V(hx,0,PZ1));g.rotation.y=ang;
  for(const[y,h]of[[.4,.35],[3.4,.3],[6.4,.35]]){const r=new THREE.Mesh(new THREE.BoxGeometry(w,h,.25),mat.alum);r.position.set(dir*w/2,y,0);r.castShadow=true;g.add(r)}
  for(let i=.4;i<w;i+=.8){const b=new THREE.Mesh(new THREE.BoxGeometry(.12,6.2,.12),mat.alum);b.position.set(dir*i,3.5,0);g.add(b)}site.add(g)}
leaf(28.5,1,10,1.15);leaf(48.5,-1,10,-1.15);leaf(49.5,1,3.5,0);

// cars in the parking bays
function car(x,z,c,ry=0){const g=new THREE.Group(),m=S(c,{metalness:.5,roughness:.35});
  const b=new THREE.Mesh(new THREE.BoxGeometry(14,2.4,6),m);b.position.y=2;const t=new THREE.Mesh(new THREE.BoxGeometry(7.5,1.9,5.4),mat.win);t.position.set(-.8,4.1,0);
  g.add(b,t);const wg=new THREE.CylinderGeometry(1.1,1.1,.6,14);for(const[a,d]of[[-4.5,3],[4.5,3],[-4.5,-3],[4.5,-3]]){const w=new THREE.Mesh(wg,mat.road);w.rotation.x=Math.PI/2;w.position.set(a,1.1,d);g.add(w)}
  g.traverse(o=>{o.castShadow=true});g.position.copy(V(x,0,z));g.rotation.y=ry;deco.add(g)}
[[1,100,0xb22d2d],[1,112,0xe8e8e8]].forEach(a=>car(...a));
{const cc=[0xb22d2d,0xe8e8e8,0x2b3f63,0x333333,0xc9c3b6,0x6b7c8f,0x8a1c1c,0xf2f2f2];let k=0;
 for(const[i,r]of[[0,0],[1,0],[3,0],[4,0],[6,0],[0,1],[2,1],[3,1],[5,1],[7,1]])car(PKA[i]+SW/2,PK+PKD*(r?.75:.25),cc[k++%cc.length],Math.PI/2);
 car(PKB[0]+SW/2,PK+PKD*.25,0x2b3f63,Math.PI/2);}

// ================= GATEHOUSE, OFFICE, POND, TENT GROUND =================
// along the east boundary wall, right of the gate as you enter: guard room (5'), power room, surveillance room
{const x0=53.5,x1=PX1,h=10;
 box(gH,x0,x1,0,.6,95.75,PZ1,mat.plinth);
 wall(gH,'z',x0,95.75,PZ1,.6,h,.6,mat.white,[[98.5,101.5],[108.5,111.5],[116.6,119.6]],7);
 wall(gH,'x',95.75,x0,x1,.6,h,.6,mat.white);for(const z of[105.75,115.75])wall(gH,'x',z,x0,x1,.6,h,IT,mat.inner);
 win(gH,'x',PZ1,57.5,3,3.5,3);win(gH,'z',x0,103.5,2.5,4,3);
 box(gHR,x0-.5,x1,h,h+.5,95.25,PZ1,mat.white);
 const dg=box(gH,53.5,61.5,0,5.5,86,94,mat.dg);dg.userData.keep=1;}
// office + reception + owner's suite in the front-left (south-west) corner, glass entrance facing the parking
{const x0=-36,x1=-8,z0=92,z1=118,h=12,p=.6;
 box(gH,x0,x1,0,p,z0,z1,mat.plinth);box(gH,x0,x1,p,p+.02,z0,z1,mat.floorIn,false);
 wall(gH,'x',z0,x0,x1,p,h,T,mat.white);wall(gH,'x',z1,x0,x1,p,h,T,mat.white);wall(gH,'z',x0,z0,z1,p,h,T,mat.white);
 curtain(gH,'z',x1,z0,z1,p,h-.6,'v',[102.4,107.6]);box(gH,x1-.4,x1+.4,h-.6,h,z0,z1,mat.span);
 wall(gH,'z',-18,z0,z1,p,h,IT,mat.inner,[[103.5,106.5]]);wall(gH,'z',-27,z0,z1,p,h,IT,mat.inner,[[103.5,106.5]]);wall(gH,'x',110,x0,-27,p,h,IT,mat.inner,[[-33,-30.5]]);
 for(const x of[-31.5,-22.5,-13])win(gH,'x',z0,x,4,p+3,4.5);win(gH,'x',z1,-31.5,2,p+6,2);
 box(gH,x1,x1+1.4,0,.3,101,109,mat.plinth);box(gH,x1,x1+5,h-1.6,h-1.2,100,110,mat.white);
 box(gHR,x0-.5,x1+.5,h,h+.6,z0-.5,z1+.5,mat.white);box(gHR,x0-.6,x1+.6,h+.6,h+.9,z0-.6,z1+.6,mat.cornice);}
// pond on the front lawn, between the office and the complex's glass front
{const cx=11,cz=81;const e=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.5,64),mat.plinth);e.scale.set(14,1,10.2);e.position.copy(V(cx,.2,cz));e.receiveShadow=true;site.add(e);
 const w=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.5,64),mat.water);w.scale.set(13,1,9.2);w.position.copy(V(cx,.28,cz));site.add(w);
 const rg=new THREE.IcosahedronGeometry(1,0);for(const[x,z,r]of[[-2.5,76,1.1],[-2,86.5,.9],[24.5,76,1],[24,87,1.2],[11,91.6,.8],[3,71.4,.7]]){const k=new THREE.Mesh(rg,mat.plinth);k.scale.setScalar(r);k.position.copy(V(x,.4,z));k.castShadow=true;site.add(k)}}
// small garden where the pond used to be: a hedged parterre with four flower beds, a fountain and benches
{const hedge=S(0x48703a,{roughness:.95}),soil=S(0x5a4330,{roughness:1}),fc=[0xd9467a,0xf2b632,0xf4efe6,0xc8302f].map(c=>S(c,{roughness:.8}));
 const gx0=-30,gx1=-5,gz0=52,gz1=82,cx=-17.5,cz=67,G=deco;
 box(G,gx0+1,gx1-1,0,.07,cz-1.6,cz+1.6,mat.pave,false);box(G,cx-1.6,cx+1.6,0,.07,gz0+1,gz1-1,mat.pave,false);box(G,gx1-1,-6,0,.07,cz-1.6,cz+1.6,mat.pave,false);
 for(const[a,b]of[[gx0,cx-2.2],[cx+2.2,gx1]]){box(G,a,b,0,1.4,gz0,gz0+1,hedge);box(G,a,b,0,1.4,gz1-1,gz1,hedge)}
 for(const[a,b]of[[gz0,cz-2.2],[cz+2.2,gz1]]){box(G,gx0,gx0+1,0,1.4,a,b,hedge);box(G,gx1-1,gx1,0,1.4,a,b,hedge)}
 let i=0;for(const[x0,x1]of[[gx0+2,cx-2.6],[cx+2.6,gx1-2]])for(const[z0,z1]of[[gz0+2,cz-2.6],[cz+2.6,gz1-2]]){box(G,x0,x1,0,.45,z0,z1,soil);let k=i++;
   box(G,x0+.3,x1-.3,.45,.62,z0+.3,z1-.3,S(0x3f6b2c,{roughness:.95}))}
 cyl(G,cx,0,.8,cz,2.6,mat.plinth,40);cyl(G,cx,.8,.86,cz,2.3,mat.water,40);cyl(G,cx,.8,2.6,cz,.35,mat.plinth,14);cyl(G,cx,2.6,2.85,cz,1.1,mat.plinth,24);
 for(const s of[-1,1]){box(G,cx+s*5.5-1.8,cx+s*5.5+1.8,1,1.25,cz+2.1,cz+2.9,mat.trunk);box(G,cx+s*5.5-1.6,cx+s*5.5+1.6,0,1,cz+2.3,cz+2.7,mat.plinth);
   box(G,cx+s*5.5-1.8,cx+s*5.5+1.8,1,1.25,cz-2.9,cz-2.1,mat.trunk);box(G,cx+s*5.5-1.6,cx+s*5.5+1.6,0,1,cz-2.7,cz-2.3,mat.plinth)}}
// tent ground beyond the marriage hall, reached by the east drive

// kitchen: single storey, 12' × 14', in the north-west corner, its glass front facing the pool
{const x0=-37.8,x1=-23.8,z0=-178.5,z1=-166.5,h=11,p=.6;
 box(gH,x0,x1,0,p,z0,z1,mat.plinth);box(gH,x0,x1,p,p+.02,z0,z1,mat.floorIn,false);
 wall(gH,'x',z0,x0,x1,p,h,T,mat.white);wall(gH,'z',x0,z0,z1,p,h,T,mat.white);
 wall(gH,'x',z1,x0,x1,p,h,T,mat.white,[[-33,-29.5]],7.5,mat.door);           // service door towards the tent ground
 curtain(gH,'z',x1,z0,z1,p,h-.6,'v',[-174,-170.5]);box(gH,x1-.4,x1+.4,h-.6,h,z0,z1,mat.span);
 box(gH,-37.4,-24.6,p,p+3,-178.1,-176.1,mat.cornice);box(gH,-37.4,-35.4,p,p+3,-176.1,-167.6,mat.cornice);box(gH,-32,-28.5,p,p+3,-173.2,-170.2,mat.steel); // counters + prep island
 win(gH,'x',z0,-31,3,p+4,3);win(gH,'z',x0,-172,3,p+3.5,4);
 box(gH,x1,x1+4,h-1.6,h-1.2,z0+1,z1-1,mat.white);
 box(site,x1,-6,0,.07,-174.5,-170.5,mat.pave,false);   // path across the lawn to the pool deck
 box(gHR,x0-.5,x1+.5,h,h+.6,z0-.3,z1+.5,mat.white);box(gHR,x0-.6,x1+.6,h+.6,h+.9,z0-.4,z1+.6,mat.cornice);
 const ch=box(gHR,-34,-31.5,h+.6,h+6,-178,-175.5,mat.steel);ch.userData.keep=1;}
// pool + deck in front of the kitchen: barbecue, showers, chill zone, bar
{const DX0=-6,DX1=42,DZ0=-177,DZ1=-130,X0=2,X1=32,Z0=-170,Z1=-150;
 box(site,DX0,DX1,0,.6,DZ0,Z0,mat.deck);box(site,DX0,DX1,0,.6,Z1,DZ1,mat.deck);box(site,DX0,X0,0,.6,Z0,Z1,mat.deck);box(site,X1,DX1,0,.6,Z0,Z1,mat.deck);
 box(site,X0,X1,-.4,.4,Z0,Z1,mat.pool,false);
 box(site,X0-.9,X1+.9,.6,.72,Z0-.9,Z0,mat.cloth);box(site,X0-.9,X1+.9,.6,.72,Z1,Z1+.9,mat.cloth);box(site,X0-.9,X0,.6,.72,Z0,Z1,mat.cloth);box(site,X1,X1+.9,.6,.72,Z0,Z1,mat.cloth);
 // loungers + umbrellas on the east side
 for(const z of[-167,-162.5,-157.5,-153]){box(deco,34,39.5,.6,1.5,z-1.1,z+1.1,mat.cloth);const b=box(deco,39.2,40.8,1.2,3.4,z-1.1,z+1.1,mat.cloth);b.rotation.z=.5}
 for(const z of[-160,-150.8]){cyl(deco,37,.6,8.5,z,.1,mat.alum);const u=new THREE.Mesh(new THREE.ConeGeometry(4,1.6,10),mat.tentM);u.position.copy(V(37,8.6,z));u.castShadow=true;deco.add(u)}
 // barbecue by the kitchen
 box(deco,-5.5,-.5,.6,3.6,-147.5,-145,mat.cornice);box(deco,-4.8,-1.2,3.6,4.6,-147.2,-145.3,mat.tankM);cyl(deco,-3,4.6,9,-146.3,.3,mat.steel);
 // outdoor showers in the north-west corner of the deck
 box(deco,-5.5,-.5,.6,.75,-176.5,-171,mat.cornice);for(const z of[-175,-172.5]){cyl(deco,-3,.75,8,z,.1,mat.steel);box(deco,-3.6,-2.4,7.6,8,z-.4,z+.4,mat.steel)}
 box(deco,-.6,-.4,.75,7,-176.5,-171,mat.rail,false);
 // pergola over the chill zone and bar
 for(const x of[4,23,42])for(const z of[-146,-131])cyl(site,x-.2,.6,9.5,z,.25,mat.wood);
 for(let z=-146;z<=-131;z+=1.5)box(site,3.6,42.4,9.5,9.8,z-.12,z+.12,mat.wood);box(site,3.6,42.4,9.2,9.5,-146.3,-145.7,mat.wood);box(site,3.6,42.4,9.2,9.5,-131.3,-130.7,mat.wood);
 // chill zone: L-sofas, coffee table, fire pit
 box(deco,6,20,.6,2.2,-144.5,-141.5,mat.sofa);box(deco,6,9,.6,2.2,-141.5,-133,mat.sofa);box(deco,6,20,2.2,3.6,-145,-144,mat.sofa);
 box(deco,11,17,.6,1.8,-139,-135,mat.wood);cyl(deco,24,.6,1.8,-138.5,1.8,mat.conc);cyl(deco,24,1.8,1.9,-138.5,1.3,mat.marigold);
 // bar: counter, back bar and stools
 box(deco,30,41,.6,4.1,-140.5,-138.8,mat.wood);box(deco,29.8,41.2,4.1,4.35,-140.7,-138.6,mat.cornice);box(deco,30,41,.6,7.5,-133.5,-132.2,mat.wood);
 for(const x of[31.5,34,36.5,39])cyl(deco,x,.6,3,-142.3,.6,mat.steel);}
const ctx={THREE,scene,V,mat,S,box,piece,wall,cyl,seg,run,sign,bulbs,gG,gF,gR,gH,gHR,site,deco,
  W,D,P,C1,F2,C2,R,PAR,T,IT,GN,EN,SC,HX0,HX1,HZ0,HH,PX0,PX1,PZ0,PZ1,OX,OZ,BX,HC,SZ0,SZ1,SZM,sx,sd,PK,PKD,mobile:!!opt.mobile};
ctx.people=makePeople(V);
let _d0=performance.now();const dressed=dressWorld(ctx);console.log('[load] dress',Math.round(performance.now()-_d0)+'ms');
let _t0=performance.now();mergeStatic([gG,gF,gR,gH,gHR,site,deco]);console.log('[load] merge',Math.round(performance.now()-_t0)+'ms');
const live=new THREE.Group();scene.add(live);
ctx.people.build(live,!!opt.mobile);
for(const o of dressed.live)live.add(o);
return {V,ctx,people:ctx.people,anim:dressed.anim,lights:dressed.lights,count:ctx.people.list.length};

// Bake every static mesh into one mesh per material: thousands of draw calls become a few dozen.
// Materials that carry userData.wuv get world-space UVs, so textures keep a true scale on every surface.
function mergeStatic(groups){
  const buckets=new Map(),drop=[];
  for(const g of groups){g.updateMatrixWorld(true);
    g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.live)return;
      const key=o.material.uuid+(o.castShadow?'s':'');let b=buckets.get(key);if(!b)buckets.set(key,b={m:o.material,cast:o.castShadow,geos:[]});
      let gm=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
      for(const k of Object.keys(gm.attributes))if(!['position','normal','uv'].includes(k))gm.deleteAttribute(k);
      if(!gm.attributes.uv)gm.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(gm.attributes.position.count*2),2));
      gm.applyMatrix4(o.matrixWorld);
      const w=o.material.userData.wuv;
      if(w){const p=gm.attributes.position,n=gm.attributes.normal,uv=gm.attributes.uv;
        for(let i=0;i<p.count;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
          if(ny>.6)uv.setXY(i,p.getX(i)/w,p.getZ(i)/w);else uv.setXY(i,(p.getX(i)*nz+p.getZ(i)*nx)/w,p.getY(i)/w)}}
      b.geos.push(gm);drop.push(o)})}
  for(const o of drop)o.parent.remove(o);
  const root=new THREE.Group();scene.add(root);
  for(const b of buckets.values()){
    for(let i=0;i<b.geos.length;i+=4000){const m=new THREE.Mesh(mergeGeometries(b.geos.slice(i,i+4000)),b.m);m.castShadow=b.cast;m.receiveShadow=true;root.add(m)}}
}
}
