import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const PX=240, N=96;
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,alpha:true,premultipliedAlpha:false});
R.shadowMap.enabled=true; R.shadowMap.type=T.PCFShadowMap; R.autoClear=false; R.setClearColor(0,0);
const load=n=>new GLTFLoader().loadAsync('/m/'+n+'.glb').then(g=>g.scene);
const PAL={wood:'#e2b388',woodDark:'#c4926a',carpet:'#f3b596',carpetDarker:'#dd9a7c',carpetWhite:'#fbf1df',carpetBlue:'#b3cfe0',metal:'#ece6da',metalMedium:'#b3aca2',metalDark:'#666a66',plant:'#8fb37a',lamp:'#ffeec2',fur:'#c49a72',_defaultMat:'#ffffff'};
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,side:T.DoubleSide,...o});
function paint(g,over={}){g.traverse(m=>{if(!m.isMesh)return;const f=x=>{const c=over[x.name]||PAL[x.name];return mat(c||x.color,x.name==='lamp'?{emissive:'#ffcf6b',emissiveIntensity:.45}:{})};m.material=Array.isArray(m.material)?m.material.map(f):f(m.material)});return g}
// 모델을 바닥 한가운데로 옮긴다
function center(g){const b=new T.Box3().setFromObject(g),c=b.getCenter(new T.Vector3());g.position.x-=c.x;g.position.z-=c.z;g.position.y-=b.min.y;const w=new T.Group();w.add(g);return w}
const get=async(n,o)=>center(paint(await load(n),o));
const at=(g,x,y,z,ry=0,s=1)=>{g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);return g};
const grp=(...a)=>{const g=new T.Group();a.forEach(x=>g.add(x));return g};
const ITEMS={
 plant:async()=>get('pottedPlant',{wood:'#fbf1df',woodDark:'#8a6a50'}),
 lamp:async()=>get('lampRoundFloor'),
 tv:async()=>{const c=await get('cabinetTelevision'),h=new T.Box3().setFromObject(c).max.y;return grp(c,at(await get('televisionVintage',{wood:'#f0a88c'}),-.08,h,0),at(await get('plantSmall2',{wood:'#fdf6ea'}),.27,h,0,0,.8))},
 table:async()=>{const c=await get('tableCoffee'),h=new T.Box3().setFromObject(c).max.y;return grp(c,at(await get('laptop'),-.1,h,0,0,.45),at(await get('books'),.2,h,.02,.4,1.1))},
 armchair:async()=>get('loungeChair',{carpet:'#f0c987'}),
 fridge:async()=>get('kitchenFridgeSmall',{metal:'#f0a88c'}),
 speaker:async()=>get('speaker'),
 guitar:async()=>guitar(),
 tree:async()=>tree(),
 rug:async()=>get('rugRound',{carpet:'#fbeacd',carpetDarker:'#f3bd9b'}),
};
const mesh=(geo,c,x=0,y=0,z=0,o={})=>{const m=new T.Mesh(geo,mat(c,o));m.position.set(x,y,z);return m};
const box=(w,h,d,c,x,y,z,o)=>mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(w,h,d)*.2),c,x,y,z,o);
function guitar(){const g=new T.Group(),b=new T.Group();const cyl=(r,h)=>new T.CylinderGeometry(r,r,h,40).rotateX(Math.PI/2);
 b.add(mesh(cyl(.125,.06),'#e6ae78',0,.14,0),mesh(cyl(.095,.06),'#e6ae78',0,.29,0),box(.13,.12,.058,'#e6ae78',0,.225,0),mesh(cyl(.036,.066),'#8a6048',0,.25,0),box(.09,.02,.075,'#a87a5a',0,.12,0),box(.034,.4,.03,'#a87a5a',0,.52,.018),box(.058,.1,.03,'#8a6048',0,.75,.012));
 for(const s of[-1,1])for(let i=0;i<3;i++)b.add(mesh(new T.SphereGeometry(.009,10,8),'#fdf6ea',s*.035,.72+i*.028,.012));
 for(let i=-1;i<=1;i++)b.add(mesh(new T.BoxGeometry(.003,.6,.003),'#fff6e0',i*.009,.42,.037));
 b.rotation.x=-.16;b.position.set(0,.05,.0);g.add(b);
 const leg=(x,z)=>{const m=mesh(new T.CapsuleGeometry(.009,.3,4,10),'#3d4654',x/2,.12,-.05+z/2);m.lookAt(x,0,z);m.rotateX(Math.PI/2);return m};
 g.add(leg(-.11,.09),leg(.11,.09),leg(0,-.17),box(.17,.018,.05,'#3d4654',0,.05,.045));return center(g)}
function tree(){const g=new T.Group();g.add(mesh(new T.CylinderGeometry(.11,.085,.15,24),'#f0a88c',0,.075,0),mesh(new T.CylinderGeometry(.03,.035,.16,14),'#8a5f3f',0,.2,0));
 [[.29,.36,.4],[.235,.32,.6],[.17,.28,.78]].forEach(([r,h,y],i)=>{const c=new T.ConeGeometry(r,h,9,1);g.add(mesh(c,['#7ba676','#88b381','#97bf8d'][i],0,y,0,{flatShading:true}))});
 const cols=['#ee8f78','#f7d27a','#a9cfe4','#ffffff'];for(let i=0;i<20;i++){const l=i%3,[r,h,y]=[[.29,.36,.4],[.235,.32,.6],[.17,.28,.78]][l],t=.12+.28*((i*.37)%1),a=i*2.4;const rr=r*(1-t)*.97;g.add(mesh(new T.SphereGeometry(.02,16,12),cols[i%4],Math.cos(a)*rr,y-h/2+h*t,Math.sin(a)*rr,{emissive:cols[i%4],emissiveIntensity:.15}))}
 const st=new T.Shape();for(let i=0;i<10;i++){const q=i%2?.03:.07,a=i*Math.PI/5;st[i?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q)}const e=mesh(new T.ExtrudeGeometry(st,{depth:.018,bevelEnabled:false}),'#ffd34d',0,.965,0,{emissive:'#ffb52e',emissiveIntensity:.4});e.rotation.y=Math.PI/4;g.add(e);return center(g)}
// 벽걸이: 벽(z=0)에 붙고 +z를 본다
const WALLS={
 trophy:async()=>{const g=paint(await load('bear')),b=new T.Box3().setFromObject(g),c=b.getCenter(new T.Vector3());g.position.sub(new T.Vector3(c.x,c.y,b.min.z));const w=new T.Group();w.add(g);w.scale.setScalar(.85);return w},
};
// 여러 방향의 빛을 겹쳐 부드러운 그림자를 만든다
const rnd=(i,b)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
let lights=[];const SUN=new T.Vector3(-.42,1.35,.78).normalize();
function setLights(N){lights=[];const nSky=N*.6|0,nSun=N-nSky;
for(let i=0;i<nSky;i++){const z=Math.sqrt(1-rnd(i+1,2)*.97),a=2*Math.PI*rnd(i+1,3),r=Math.sqrt(1-z*z);lights.push({d:new T.Vector3(r*Math.cos(a),z,r*Math.sin(a)),e:.52/nSky/z*N,c:'#eaf1ff'})}
for(let i=0;i<nSun;i++){const a=2*Math.PI*rnd(i+1,3),r=.13*Math.sqrt(rnd(i+1,2));const u=new T.Vector3(0,1,0).cross(SUN).normalize(),v=SUN.clone().cross(u);const d=SUN.clone().addScaledVector(u,r*Math.cos(a)).addScaledVector(v,r*Math.sin(a)).normalize();lights.push({d,e:.42/nSun/SUN.y*N,c:'#ffeed2'})}}
setLights(N);
const quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1),V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const qs=f=>{const m=new T.ShaderMaterial({vertexShader:V,...f,depthTest:false,depthWrite:false});const s=new T.Scene();s.add(new T.Mesh(new T.PlaneGeometry(2,2),m));return[s,m]};
const [sumS,sumM]=qs({uniforms:{t:{value:null},k:{value:1}},fragmentShader:'uniform sampler2D t;uniform float k;varying vec2 u;void main(){gl_FragColor=texture2D(t,u)*k;}',transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor});
const [outS,outM]=qs({uniforms:{o:{value:null},f:{value:null},lit:{value:1},mode:{value:0}},fragmentShader:`uniform sampler2D o,f;uniform float lit;uniform int mode;varying vec2 u;
vec3 s(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec4 c=texture2D(o,u);if(mode==1){gl_FragColor=vec4(s(c.rgb/max(c.a,1e-4)),c.a);return;}
if(mode==2)c=vec4(0.);float l=texture2D(f,u).g;float sh=clamp(1.-l/lit,0.,1.);sh=smoothstep(.015,1.,sh)*.62;vec3 sc=vec3(.045,.02,.035);float a=c.a+(1.-c.a)*sh;vec3 p=c.rgb+(1.-c.a)*sh*sc;gl_FragColor=vec4(s(p/max(a,1e-4)),a);}`});
async function shoot(obj,box,mode,catcher,reach,only='both'){ // box: 화면 범위(단위) l,r,b,t
 const w=Math.round((box.r-box.l)*PX),h=Math.round((box.t-box.b)*PX);R.setPixelRatio(1);R.setSize(w,h,false);
 const cam=new T.OrthographicCamera(box.l,box.r,box.t,box.b,.1,60);const e=Math.PI/6;cam.position.set(20*Math.cos(e)*Math.SQRT1_2,20*Math.sin(e),20*Math.cos(e)*Math.SQRT1_2);cam.lookAt(0,0,0);
 const sc=new T.Scene();sc.add(obj);const amb=new T.AmbientLight('#fff4ea',.2*Math.PI);sc.add(amb);const fill=new T.DirectionalLight('#fff6ee',.3*Math.PI);fill.position.set(6,4,6);sc.add(fill);
 const L=new T.DirectionalLight();L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:.1,far:30});L.shadow.bias=-.0006;L.shadow.normalBias=.006;sc.add(L,L.target);
 const fl=new T.Mesh(new T.PlaneGeometry(20,20).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:'#fff'}));fl.position.y=-.001;if(catcher==='z'){fl.rotation.x=Math.PI/2;fl.position.set(0,0,-.001)}if(catcher==='x'){fl.rotation.z=-Math.PI/2;fl.position.set(-.001,0,0)}fl.receiveShadow=true;
 obj.traverse(m=>{if(m.isMesh){m.castShadow=!m.userData.nocast;m.receiveShadow=true}});
 const tmp=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4}),mk=()=>new T.WebGLRenderTarget(w,h,{type:T.FloatType}),A=mk(),B=mk();
 for(const t of[A,B]){R.setRenderTarget(t);R.clear()}
 const run=(acc)=>lights.forEach((l,i)=>{L.position.copy(l.d).multiplyScalar(12);if(reach>2)L.position.add(new T.Vector3(1.5,0,1.5)),L.target.position.set(1.5,0,1.5);L.intensity=l.e*Math.PI;L.color.set(l.c);
  cam.setViewOffset(w,h,rnd(i+1,2)-.5,rnd(i+1,3)-.5,w,h);R.setRenderTarget(tmp);R.clear();R.render(sc,cam);sumM.uniforms.t.value=tmp.texture;sumM.uniforms.k.value=1/lights.length;R.setRenderTarget(acc);R.render(sumS,quadCam)});
 run(A);
 if(catcher){const keep=[];const hid=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide});obj.traverse(m=>{if(m.isMesh){keep.push([m,m.material]);m.material=hid}});sc.add(fl);run(B);keep.forEach(([m,x])=>m.material=x);sc.remove(fl)}
 outM.uniforms.o.value=A.texture;outM.uniforms.f.value=B.texture;outM.uniforms.lit.value=LIT;outM.blending=T.NoBlending;for(const[md,nm]of(only==='shadow'?[[2,mode]]:catcher?[[1,mode],[2,mode+'-s']]:[[1,mode]])){if(!mode)break;outM.uniforms.mode.value=md;R.setRenderTarget(null);R.clear();R.render(outS,quadCam);await send(nm)}
 let corner;if(catcher){const b=new Float32Array(4);R.readRenderTargetPixels(B,1,1,1,1,b);corner=b[1]}
 [tmp,A,B].forEach(t=>t.dispose());return corner}
let LIT=1.1;
const send=async n=>{const b=await new Promise(r=>R.domElement.toBlob(r,'image/png'));await fetch('/save/'+n,{method:'POST',body:b})};
const c45=Math.SQRT1_2,ce=Math.cos(Math.PI/6);
function frame(o){o.updateMatrixWorld(true);let l=9,r=-9,b=9,t=-9;const v=new T.Vector3();o.traverse(m=>{if(!m.isMesh)return;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);const x=(v.x-v.z)*c45,y=-(v.x+v.z)*c45*.5+v.y*ce;l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,y);t=Math.max(t,y)}});return{l:l-.3,r:r+.62,b:b-.3,t:t+.3}}
// 빈 방의 명암. 벽지·바닥 색 위에 곱한다. 방은 0~SZ, 왼쪽 벽에 창문 구멍
const SZ=3,WH=1.55,TH=.09;
function shell(){const g=new T.Group(),m=mat('#ffffff',{roughness:1});const bx=(x0,x1,y0,y1,z0,z1)=>{const k=new T.Mesh(new T.BoxGeometry(x1-x0,y1-y0,z1-z0),m);k.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);g.add(k)};
 bx(-TH,SZ,-.12,0,-TH,SZ);bx(-TH,SZ,0,WH,-TH,0);
 bx(-TH,0,0,WH,0,SZ);
 bx(0,SZ,0,.09,0,.025);bx(0,.025,0,.09,0,SZ);return g}
(async()=>{try{
 const log={};
 LIT=await shoot(new T.Group(),{l:-.1,r:.1,b:-.1,t:.1},'',true,1);log.lit=LIT;
 const note=(n,k,q)=>{(log[n]??={size:[],frames:[]}).frames[k]=[q.l,q.r,q.b,q.t]};
 const sizeOf=o=>new T.Box3().setFromObject(o).getSize(new T.Vector3()).toArray().map(x=>+x.toFixed(3));
 for(const[n,f]of Object.entries(ITEMS)){const src=await f();src.updateMatrixWorld(true);const sz=sizeOf(src);
  for(let k=0;k<4;k++){const o=new T.Group();o.add(src);src.rotation.y=k*Math.PI/2;const q=frame(o);await shoot(o,q,n+'-'+k,true,1.9);note(n,k,q)}log[n].size=sz}
 const floorLit=LIT,tiny={l:-.1,r:.1,b:-.1,t:.1};
 for(const[k,ax]of[[0,'z'],[1,'x']]){LIT=1;LIT=await shoot(new T.Group(),tiny,'',ax,1);for(const[n,f]of Object.entries(WALLS)){const src=await f(),sz=sizeOf(src);const o=new T.Group();o.add(src);src.rotation.y=k*Math.PI/2;const q=frame(o);await shoot(o,q,n+'-'+k,ax,1.9);note(n,k,q);log[n].size=sz;log[n].wall=true}}
 LIT=floorLit;
 const rb={l:-(SZ+TH)*c45-.03,r:(SZ+TH)*c45+.03,b:-SZ*2*c45*.5-.12*ce-.04,t:WH*ce+TH*c45+.04};setLights(420);await shoot(shell(),rb,'room',false,4.2);log.room=rb;
 await fetch('/done',{method:'POST',body:JSON.stringify(log)});
}catch(e){await fetch('/done',{method:'POST',body:'ERR '+e.stack})}})();
