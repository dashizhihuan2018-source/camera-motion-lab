'use strict';
const T=THREE, $=id=>document.getElementById(id), V=(...v)=>new T.Vector3(...v);
const palette=['#ffa357','#ffbe78','#99baff','#f592aa','#c7a6fc'];
const put=(id,s)=>$(id).textContent=s, wrap=(n,a,b)=>Math.max(a,Math.min(b,n));
const error=e=>{put('status','未应用更改 · '+e.message);console.warn(e)};
const scene=new T.Scene(), film=new T.PerspectiveCamera(45,16/9,.01,2000),orbit=new T.PerspectiveCamera(43,1,.01,2000);
const make=id=>new T.WebGLRenderer({canvas:$(id),antialias:true,preserveDrawingBuffer:true});
const camR=make('view'),mapR=make('world');camR.setSize(960,540,false);
scene.background=new T.Color(0x17191b);
const nav=new T.OrbitControls(orbit,$('world'));
const sun=new T.DirectionalLight(0xffe9d2,2.6);sun.position.set(-5,11,7);
scene.add(sun,new T.HemisphereLight(0xe3f3ff,0xa5b5b9,2.05));
const helper=new T.Group();scene.add(helper);
let plan=inputPlan,shots=plan.shots,fps=plan.fps,frames=0,frame=0,idx=0,playing=false,loop=false,origin=V(),radius=6,model=null,mixer=null,loaded='',sha='',undo=[],guide=null,raf=0,ref=0,base=0;
const plain=c=>new T.MeshBasicMaterial({color:c}),mat=c=>new T.MeshStandardMaterial({color:c,roughness:.64});
function mesh(parent,g,m,p=V(),name=''){
 const o=new T.Mesh(g,m);o.position.copy(p);o.name=name;parent.add(o);return o
}
function rod(o,a,b,r,m){
 const dir=b.clone().sub(a);if(dir.length()<1e-8)return;
 const x=mesh(o,new T.CylinderGeometry(r,r,dir.length(),6),m,a.clone().lerp(b,.5));
 x.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());
}
function clear(o){o.traverse(c=>{c.geometry?.dispose();[c.material].flat().forEach(m=>{if(m){for(let d of Object.values(m))if(d?.isTexture)d.dispose();m.dispose()}})});o.removeFromParent()}
function marker(kind=plan.diagram){
 const g=new T.Group();g.name='Blocking_guides';
 const stone=mat(0x82919e),dark=mat(0x323f4d),lit=plain(0xffb468),aqua=plain(0x83cfc6);
 const block=(x,y,z,w,h,d,m=stone)=>mesh(g,new T.BoxGeometry(w,h,d),m,V(x,y,z));
 const disc=(r,y,height,m,x=0,z=0)=>mesh(g,new T.CylinderGeometry(r,r,height,96),m,V(x,y,z));
 const ring=(r,y,m,w=.035)=>mesh(g,new T.TorusGeometry(r,w,6,96),m,V(0,y,0)).rotation.x=-Math.PI/2;
 block(0,-.13,0,kind===3?150:54,.2,kind===3?150:54,mat(0x212933));
 for(let i=-12;i<=12;i++){
  block(i*2,-.022,0,.014,.01,50,dark);
  block(0,-.022,i*2,50,.01,.014,dark)
 }
 if(kind===0||kind===3||kind===-1){
  for(let j=0;j<4;j++)disc(12-j*.38,.03+j*.08,.09,stone);
  disc(10.5,.31,.06,mat(0x1b5362));ring(10.5,.37,lit);
  for(let i=0;i<9;i++)ring(1+i,.35,i%3?dark:aqua,.013);
  for(let i=0;i<28;i++){
   const a=i*Math.PI/14;
   const p=t=>V(Math.sin(a)*(5-3*t),.35+8*t*(1-t),Math.cos(a)*(5-3*t));
   const curve=new T.CatmullRomCurve3(Array.from({length:11},(_,j)=>p(j/10)));
   mesh(g,new T.TubeGeometry(curve,20,.027,5,false),aqua)
  }
  for(let i=0;i<7;i++)ring(.6-i*.04,.6+i*.94,i===6?lit:aqua);
  rod(g,V(),V(0,6.3,0),.034,lit);mesh(g,new T.OctahedronGeometry(.38),lit,V(0,3,0))
 }else if(kind===1||kind===4||kind===7){
  const width=kind===4?3.7:2.8;
  for(let i=-5;i<=5;i++){
   const z=i*3;
   if(kind===1&&Math.abs(i)>1)continue;
   for(let side of [-1,1]){
    if(kind===7)continue;
    const x=side*width;
    block(x,3,z,.5,6,.65,stone);
    block(x,.5,z,.52,.15,.67,lit);
    if(kind===4)mesh(g,new T.IcosahedronGeometry(1.65,0),mat(0x48625f),V(x,6,z));
   }
   if(kind===1)block(0,5.8,z,width*2,.4,.65,dark)
  }
  if(kind===7){
   for(let j=-4;j<=4;j++)block(j*3+1.5,3,2,.48,6,.55);
   block(0,6,2,28,.4,.6,dark)
  }
  for(let i of [-1,1])block(i*width,.01,0,.052,.016,48,aqua);
  for(let i=0;i<6;i++)block(0,.65+i,-17,7-i,.64,3,i===3?lit:stone)
 }else{
  const radius=kind===5?2.6:4.4;
  for(let i=0;i<10;i++){
   disc(radius-.07*i,.25+i*.5,.45,i===5?lit:stone);
   ring(radius-.07*i,.5+i*.5,dark);
  }
  disc(radius*.5,4.98,.06,dark);
  for(let j=0;j<48;j++){
   let a=Math.PI*j/24;
   block(radius*Math.sin(a),2.4,radius*Math.cos(a),.11,4.8,.13,j%6===0?lit:dark)
  }
  for(let j=0;j<5;j++)ring(5+j*1.6,.02,j%2?dark:aqua,.023);
  for(let i of [-1,1])for(let j=0;j<4;j++)block(i*(7+j*2),1,-6-j,1.6,2,2.3,dark)
 }
 return g
}
function lab(){
 const g=new T.Group();g.name='Studio_example';
 mesh(g,new T.CylinderGeometry(6,6,.2,80),mat(0x303a43),V(0,-.1,0));
 for(let i=0;i<3;i++)mesh(g,new T.CylinderGeometry(2.4-.28*i,2.4-.28*i,.22,96),mat(i===1?0xbf8954:0x728789),V(0,.11+.22*i,0));
 for(let i=0;i<15;i++){
  let a=(i-7)*.135;
  let o=mesh(g,new T.TorusGeometry(1.28,.085,10,80),mat(i%4===0?0xeab373:0xdba271),V(a,2.11,0));o.rotation.y=a;
 }
 for(let i=0;i<32;i++){
  let a=i*.094+3.25;
  mesh(g,new T.BoxGeometry(.14,4.6,.35),mat(0x81929d),V(5.4*Math.cos(a),2.3,5.4*Math.sin(a))).rotation.y=-a;
 }
 return g
}
function check(p){
 if(!Number.isInteger(p.fps)||p.fps<1||p.fps>120||!Array.isArray(p.shots)||!p.shots.length)throw Error('分镜或帧率无效');
 for(let s of p.shots){
  if(!Number.isInteger(s.frames)||s.frames<2||s.frames>p.fps*300||!(typeof s.name==='string'&&s.name.length)||!Number.isFinite(s.fov)||s.fov<10||s.fov>120||!Array.isArray(s.keys)||s.keys.length<2)throw Error('请检查时长、视角、机位与目标点');
  for(let k of s.keys)if(k.length!==6||!k.every(Number.isFinite)||Math.hypot(k[0]-k[3],k[1]-k[4],k[2]-k[5])<1e-7)throw Error('机位与目标重合或坐标不完整')
 }
 if(p.shots.reduce((a,b)=>a+b.frames,0)>216000)throw Error('请按章节拆分长片');
}
function preset(name){
 let keys=[];
 for(let i=0;i<=60;i++){
  const u=(1-Math.cos(i*Math.PI/60))/2,a=u*1.68-.84;
  let off={'推进':[.42-.44*u,.34-.18*u,3.85-1.5*u],'拉远':[0,.14+u,2.35+1.63*u],'环绕':[Math.sin(a)*2.72,.46,Math.cos(a)*2.72],'横移':[-1.65+3.3*u,.22,2.62],'升起':[.38,.08+2.3*u,2.65-.64*u]}[name];
  keys.push([...V(...off).multiplyScalar(radius).add(origin).toArray(),...origin.toArray()])
 }
 return {name,fov:45,frames:4*fps,keys}
}
function pose(s,i){
 let x=wrap(i/(s.frames-1),0,1)*(s.keys.length-1),j=Math.min(s.keys.length-2,Math.floor(x));
 let k=s.keys[j].map((v,m)=>T.MathUtils.lerp(v,s.keys[j+1][m],x-j));
 const p=V(...k.slice(0,3)),a=V(...k.slice(3));
 if(p.distanceTo(a)<1e-7)throw Error('路径中机位与目标重合');
 let q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(p,a,V(0,1,0)));
 return {p,a,q}
}
function span(list=shots){const b=new T.Box3();for(const s of list)for(const k of s.keys){b.expandByPoint(V(...k.slice(0,3)));b.expandByPoint(V(...k.slice(3)))}return b.getBoundingSphere(new T.Sphere())}
function cameraIcon(size,color,fov){
 const g=new T.Group(),m=plain(color),z=-size*1.6,y=-z*Math.tan(fov*Math.PI/360),x=y*16/9;
 let corners=[V(x,y,z),V(-x,y,z),V(-x,-y,z),V(x,-y,z)];
 for(let j=0;j<4;j++){rod(g,V(),corners[j],size*.023,m);rod(g,corners[j],corners[(j+1)%4],size*.023,m)}
 mesh(g,new T.BoxGeometry(size*.75,size*.48,size*.54),m,V(0,0,size*.18));
 rod(g,V(-.2*size,.25*size,0),V(0,.47*size,0),size*.04,m);
 rod(g,V(0,.47*size,0),V(.2*size,.25*size,0),size*.04,m);
 return g
}
function rails(s,j,r){
 const g=new T.Group(),m=plain(palette[j%5]);g.name='Path_'+(j+1);
 const pts=s.keys.map(k=>V(...k.slice(0,3))).filter((v,i,a)=>!i||v.distanceTo(a[i-1])>1e-7);
 if(pts.length>1){
  const curve=new T.CatmullRomCurve3(pts);
  mesh(g,new T.TubeGeometry(curve,Math.min(500,Math.max(48,pts.length*2)),.0045*r,6,false),m);
 }
 mesh(g,new T.SphereGeometry(.016*r,12,8),m,pts[0]);
 mesh(g,new T.OctahedronGeometry(.021*r),m,pts.at(-1));
 return g
}
function home(single=false){
 const {center,radius:r0}=span(single?[shots[idx]]:shots);const r=r0||radius;nav.target.copy(center);orbit.position.copy(center).addScaledVector(V(1,.51,.94).normalize(),r*3.15);nav.update();draw()
}
function updateRig(){
 if(guide)clear(guide);
 const r=span().radius||radius;guide=new T.Group();helper.add(guide);
 shots.forEach((s,j)=>guide.add(rails(s,j,r)));
 const grid=new T.GridHelper(3*r,30,0x46737a,0x243e49);
 grid.position.copy(span().center);grid.position.y=loaded?origin.y-radius:0;guide.add(grid);
 const icon=cameraIcon(r*.058,palette[idx%5],shots[idx].fov);
 icon.name='Live';guide.add(icon);
 const line=new T.Line(new T.BufferGeometry().setFromPoints([V(),V()]),new T.LineDashedMaterial({color:0xe4cb94,dashSize:.04*r,gapSize:.02*r}));line.name='Aim';line.frustumCulled=false;guide.add(line);
}
function draw(){
 if(!guide)return;
 const s=shots[idx],local=frame-offset(idx),{p,a,q}=pose(s,local);
 film.position.copy(p);film.quaternion.copy(q);film.fov=s.fov;film.updateProjectionMatrix();
 mixer?.setTime(frame/fps);
 helper.visible=false;camR.render(scene,film);helper.visible=true;
 if(!document.body.classList.contains('cinema')){
  const o=guide.getObjectByName('Live');o.position.copy(p);o.quaternion.copy(q);
  const l=guide.getObjectByName('Aim');l.geometry.setFromPoints([p,a]);l.computeLineDistances();
  mapR.render(scene,orbit)
 }
 $('time').value=frame;put('caption',String(idx+1).padStart(2,'0')+'　'+s.name);put('meta',s.fov+'° VFOV  ·  '+(20.25/(2*Math.tan(s.fov*Math.PI/360))).toFixed(1)+' mm  ·  '+fps+' fps');
 put('tc',timecode(frame)+' / '+timecode(frames))
}
const offset=i=>shots.slice(0,i).reduce((a,b)=>a+b.frames,0);
function timecode(i){return [Math.floor(i/fps/60),Math.floor(i/fps)%60,i%fps].map(x=>String(x).padStart(2,'0')).join(':')}
function fields(){
 const s=shots[idx];$('name').value=s.name;$('duration').value=+(s.frames/fps).toFixed(4);$('fov').value=s.fov;
 $('left').disabled=idx===0;$('right').disabled=idx===shots.length-1;$('remove').disabled=shots.length===1;$('undo').disabled=!undo.length;
 [...$('cuts').children].forEach((e,i)=>e.classList.toggle('active',i===idx))
}
function jump(i){
 frame=wrap(Math.round(i),0,frames-1);let j=0,n=frame;
 while(j<shots.length-1&&n>=shots[j].frames)n-=shots[j++].frames;
 if(j!==idx){idx=j;fields();updateRig()}
 draw()
}
function rebuild(j=0,fit=false){
 check({shots,fps});frames=offset(shots.length);idx=wrap(j,0,shots.length-1);frame=offset(idx);
 $('time').max=frames-1;$('cuts').replaceChildren();
 shots.forEach((s,i)=>{
  let b=document.createElement('button'),d=document.createElement('small');b.style.flex=s.frames+' 0 0px';b.style.setProperty('--c',palette[i%5]);d.textContent=String(i+1).padStart(2,'0')+'   /   '+ +(s.frames/fps).toFixed(2)+' s';
  b.append(d,document.createTextNode(s.name));b.onclick=()=>{stop();jump(offset(i))};$('cuts').append(b)
 });
 put('title',plan.title||'运镜模拟器');put('asset',(loaded||'无场景模型')+'　·　'+shots.length+' 镜　·　'+ +(frames/fps).toFixed(2)+' 秒'+(sha?'　·　SHA-256 '+sha.slice(0,12):''));
 const r=Math.max(radius,span().radius,.001);
 for(let c of [film,orbit]){c.near=Math.max(.0001,r/5000);c.far=Math.max(100,50*r);c.updateProjectionMatrix()}
 fields();updateRig();if(fit)home();else draw()
}
function resize(){
 const box=$('world').parentNode.getBoundingClientRect();if(box.width>2){mapR.setSize(Math.round(box.width*1.5),Math.round(box.height*1.5),false);orbit.aspect=box.width/box.height;orbit.updateProjectionMatrix()}draw()
}
function stop(){playing=false;cancelAnimationFrame(raf);put('play','▶ 播放')}
function tick(){
 if(!playing)return;
 let i=base+Math.floor((performance.now()-ref)*fps*Number($('speed').value)/1000);
 if(loop)i=offset(idx)+(i-offset(idx))%shots[idx].frames;
 if(i>=frames){jump(frames-1);stop();return}
 if(i!==frame)jump(i);raf=requestAnimationFrame(tick)
}
function toggle(){if(playing)return stop();if(frame===frames-1)jump(loop?offset(idx):0);playing=true;put('play','Ⅱ 暂停');ref=performance.now();base=frame;tick()}
function saveFile(data,name,type){
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type}));link.download=name;link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function snapshot(){return {diagram:plan.diagram,stage:plan.stage,title:plan.title||'运镜预演',fps,model:sha?loaded:null,sha256:sha||null,space:'GLB metres +Y up -Z forward',shots}}
function edit(action){
 stop();const old=JSON.stringify({shots,idx});
 try{
  let dest=action();check({shots,fps});for(let s of shots)for(let i=0;i<s.frames;i++)pose(s,i);
  undo.push(old);if(undo.length>25)undo.shift();rebuild(dest??idx)
 }catch(e){const prev=JSON.parse(old);shots=prev.shots;rebuild(prev.idx);error(e)}
}
function setModel(obj,clips,name,digest){
 if(model)clear(model);model=obj;scene.add(model);loaded=name;sha=digest;
 mixer=clips.length?new T.AnimationMixer(model):null;if(mixer)mixer.clipAction(clips[0]).play();
 const box=new T.Box3().setFromObject(obj);if(!box.isEmpty()){origin=box.getCenter(V());radius=Math.max(.01,box.getSize(V()).length()/2)}
}
async function loadGLB(bytes,name,retain){
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(retain&&plan.sha256&&plan.sha256!==digest)throw Error('场景摘要与方案不一致');
 const man=new T.LoadingManager();man.setURLModifier(url=>{if(!/^(blob:|data:)/.test(url))throw Error('请先打包外部纹理与缓冲区');return url});
 const gltf=await new T.GLTFLoader(man).setMeshoptDecoder(T.MeshoptDecoder).parseAsync(bytes,'');
 if(new T.Box3().setFromObject(gltf.scene).isEmpty())throw Error('此文件没有可见几何');
 setModel(gltf.scene,gltf.animations,name,digest);
 if(!retain||!shots.length)shots=['推进','环绕','拉远'].map(preset);
 put('status','本机预演 · '+(retain?'保留分镜坐标，请核对配准':'按模型包围盒生成初始机位，请检查遮挡')+(mixer?' · 播放首条内置动画':''));
 undo=[];rebuild(0,true)
}
async function exportGLB(){
 stop();const target=new T.Scene(),r=span().radius||radius,tracks=[];
 target.name='PREVIS';target.userData={status:'previs_only',fps,frames,sourceSHA256:sha||null,shots:shots.map((s,i)=>({name:s.name,inFrame:offset(i),outExclusive:offset(i+1),camera:'Camera_'+(i+1)}))};
 target.userData.previsPlan=snapshot();
 if(!sha&&plan.stage==='markers')target.add(marker());
 if(!sha&&plan.stage==='demo')target.add(lab());
 for(const [j,s] of shots.entries()){
  target.add(rails(s,j,r));
  const cam=new T.PerspectiveCamera(s.fov,16/9,film.near,film.far);cam.name='Camera_'+(j+1);
  const icon=cameraIcon(r*.055,palette[j%5],s.fov);icon.name='Rig_'+(j+1);
  target.add(cam,icon);
  const times=[],pos=[],quat=[],start=offset(j),end=start+s.frames;let last;
  for(let i=0;i<=s.frames;i++){
   let {p,q}=pose(s,Math.min(i,s.frames-1));
   if(last&&q.dot(last)<0)q.set(-q.x,-q.y,-q.z,-q.w);
   last=q;times.push((i+start)/fps);pos.push(...p.toArray());quat.push(...q.toArray())
  }
  for(const o of [cam,icon]){
   o.position.fromArray(pos);o.quaternion.fromArray(quat);
   tracks.push(new T.VectorKeyframeTrack(o.name+'.position',times,pos),new T.QuaternionKeyframeTrack(o.name+'.quaternion',times,quat))
  }
  const t=start?[0,start/fps,end/fps]:[0,end/fps];
  const scales=t.flatMap((_,k)=>Array(3).fill(k===t.length-2||k===t.length-1&&end===frames?1:0));
  icon.scale.fromArray(scales);tracks.push(new T.VectorKeyframeTrack(icon.name+'.scale',t,scales,T.InterpolateDiscrete))
 }
 const clip=new T.AnimationClip('Previs_Timeline',frames/fps,tracks);
 const result=await new T.GLTFExporter().parseAsync(target,{binary:true,animations:[clip],trs:true,onlyVisible:false});
 clear(target);saveFile(result,'运镜轨迹.glb','model/gltf-binary')
}
$('model').onclick=()=>{stop();$('file').click()};
$('file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  const mode=$('mode').value;
  await loadGLB(await f.arrayBuffer(),f.name,mode==='keep');
  if(mode!=='keep'){plan={title:f.name.replace(/\.glb$/i,''),fps,stage:'file'};put('title',plan.title)}
  plan.sha256=sha;plan.stage='file'
 }catch(err){error(err)}
};
$('open').onclick=()=>{stop();$('json').click()};
$('json').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{let p;
  if(f.name.toLowerCase().endsWith('.glb')){
   const b=await f.arrayBuffer(),dv=new DataView(b);
   if(dv.getUint32(0,true)!==0x46546c67)throw Error('GLB 格式无效');
   const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,dv.getUint32(12,true))));
   p=doc.scenes[doc.scene||0]?.extras?.previsPlan;
   if(!p)throw Error('该模型没有内置的预演方案，请用载入 GLB')
  }else p=JSON.parse(await f.text());
  check(p);
  if(p.sha256&&p.sha256!==sha)throw Error('请先加载与分镜摘要匹配的 GLB');
  for(const s of p.shots)for(let i=0;i<s.frames;i++)pose(s,i);
  if(!sha&&p.stage==='markers')setModel(marker(p.diagram??-1),[],'','');
  if(!sha&&p.stage==='demo'){setModel(lab(),[],'','');origin.set(0,1.9,0);radius=2.85}
  plan=p;fps=p.fps;shots=p.shots;undo=[];rebuild(0,true);put('status','已打开分镜 · 请检查坐标与场景是否对齐')
 }catch(err){error(err)}
};
$('rig').onclick=()=>exportGLB().catch(error);
$('save').onclick=()=>saveFile(JSON.stringify(snapshot(),null,1),'分镜.json','application/json');
$('name').onchange=e=>edit(()=>{shots[idx].name=e.target.value.trim()});
$('duration').onchange=e=>edit(()=>{shots[idx].frames=Math.round(Number(e.target.value)*fps)});
$('fov').onchange=e=>edit(()=>{shots[idx].fov=Number(e.target.value)});
$('left').onclick=()=>edit(()=>{shots.splice(idx-1,0,shots.splice(idx,1)[0]);return idx-1});
$('right').onclick=()=>edit(()=>{shots.splice(idx+1,0,shots.splice(idx,1)[0]);return idx+1});
$('add').onclick=()=>edit(()=>{shots.splice(idx+1,0,preset($('kind').value));return idx+1});
$('remove').onclick=()=>edit(()=>{shots.splice(idx,1)});
$('copy').onclick=()=>edit(()=>{shots.splice(idx+1,0,structuredClone(shots[idx]));return idx+1});
$('undo').onclick=()=>{stop();if(undo.length){let x=JSON.parse(undo.pop());shots=x.shots;rebuild(x.idx)}};
for(let which of ['start','end'])$(which).onclick=()=>edit(()=>{
 const s=shots[idx],k=[...orbit.position.toArray(),...nav.target.toArray()];
 let a=which==='start'?k:s.keys[0],b=which==='end'?k:s.keys.at(-1);
 s.keys=Array.from({length:61},(_,i)=>a.map((v,j)=>T.MathUtils.lerp(v,b[j],(1-Math.cos(i*Math.PI/60))/2)));
 put('status','已取机位 · 使用右窗相机位置和环视中心，视角沿用本镜头设定')
});
$('home').onclick=()=>home();$('focus').onclick=()=>home(true);
$('follow').onclick=()=>{
 stop();const s=shots[idx],{p,a}=pose(s,frame-offset(idx));orbit.position.copy(p);nav.target.copy(a);nav.update();draw()
};
$('play').onclick=toggle;
$('time').oninput=e=>{stop();jump(+e.target.value)};
$('prev').onclick=()=>{stop();jump(frame-1)};$('next').onclick=()=>{stop();jump(frame+1)};
$('speed').onchange=()=>{ref=performance.now();base=frame};
$('loop').onclick=()=>{loop=!loop;$('loop').setAttribute('aria-pressed',loop);ref=performance.now();base=frame};
$('grid').onclick=()=>{const state=$('safe').style.display!=='block';$('safe').style.display=state?'block':'none';$('grid').setAttribute('aria-pressed',state)};
$('cinema').onclick=()=>{stop();const on=document.body.classList.toggle('cinema');put('cinema',on?'返回双窗':'整片预演');if(on){loop=false;$('loop').setAttribute('aria-pressed','false');jump(0);toggle()}resize()};
document.addEventListener('keydown',e=>{
 if(['INPUT','SELECT'].includes(e.target.tagName))return;
 if(['Space','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();if(e.code==='Space')toggle();else{stop();jump(frame+(e.code==='ArrowLeft'?-1:1))}}
 if(e.code==='Escape'&&document.body.classList.contains('cinema'))$('cinema').click()
});
nav.addEventListener('change',()=>{if(guide)mapR.render(scene,orbit)});
new ResizeObserver(resize).observe($('world').parentNode);
const raster=document.createElement('canvas');raster.width=960;raster.height=540;
window.api={plan:snapshot,seek:i=>{stop();jump(i)},jpg:i=>{
 stop();jump(i);const ctx=raster.getContext('2d');ctx.drawImage($('view'),0,0);ctx.fillStyle='#0e171edb';ctx.fillRect(20,18,185,31);ctx.fillStyle='#b0f5df';ctx.font='15px sans-serif';ctx.fillText('仅预演  /  '+timecode(i),33,39);
 return raster.toDataURL('image/jpeg',.94)
}};
(async()=>{
 if(!Array.isArray(shots))throw Error('缺少分镜列表');
 if(shots.length)check(plan);
 if(embedded)await loadGLB(Uint8Array.from(atob(embedded),c=>c.charCodeAt(0)).buffer,plan.model,!!shots.length);
 else{
  if(shots.length&&plan.stage!=='demo'){
   plan.stage='markers';setModel(marker(),[],'','');put('status','仅运镜示意 · 抽象几何仅供观察视差，不代表真实建筑或场地')
  }else{
   plan.stage='demo';setModel(lab(),[],'','');origin.set(0,1.9,0);radius=2.85;if(!shots.length)shots=(exercise?[exercise]:['推进','环绕','升起','拉远']).map(preset);
   put('status','练习场景 · 载入本地 GLB 后可自动生成首轮分镜，也可以保留已有机位')
  }
  rebuild(0,true)
 }
 resize();window.ready=true
})().catch(e=>{window.failure=e.message;error(e)})
