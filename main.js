const pad=i=>String(i+1).padStart(2,'0'),counter=n=>' / '+String(n).padStart(2,'0');
by('ncase').textContent=counter(studies.length);
by('nref').textContent=counter(library.length);
const flag=s=>s.measured?'相对轨迹 · 逐帧':'分镜改编 · 练习';
function cards(all=false){
 by('casesGrid').innerHTML=studies.slice(0,all?studies.length:3).map((s,i)=>'<button class="card" data-shot="'+i+'">'+diagram(i)+'<div class="desc"><small>'+s.place+'　/　'+flag(s)+'</small><strong><em>↗</em>'+s.title+'</strong><div>'+s.desc+'</div></div></button>').join('');
 by('all').textContent=all?'收起分镜 ↑':'展开全部分镜 ↓';by('all').setAttribute('aria-expanded',all);
}
by('all').onclick=()=>{const opening=by('all').getAttribute('aria-expanded')==='false';cards(opening);if(!opening)by('cases').scrollIntoView()};
cards();
for(const m of new Set(library.map(x=>x.move)))by('motion').add(new Option(m,m));
const search=by('search'),source=by('source'),motion=by('motion');
function render(){
 let n=0;
 const words=search.value.toLowerCase().trim().split(/\s+/);
 const out=library.map((s,i)=>{
  if((source.value==='video'?s.kind==='电影解析':source.value&&s.kind!==source.value)||(motion.value&&s.move!==motion.value)||!words.every(w=>Object.values(s).join(' ').toLowerCase().includes(w)))return '';
  n++;
  return '<button class="row" data-ref="'+i+'"><small>'+pad(i)+'</small><span><strong>'+s.title+'</strong><div>'+s.en+'</div></span><div>'+s.at+'</div><span><label>'+s.move+'</label><div>'+s.src+' · '+s.kind+'</div></span><em>↗</em></button>'
 }).join('');
 document.querySelector('.stats').textContent=n+' / '+library.length+' 条参考　·　仅链接原站';
 by('refs').innerHTML=out||'<p>没有找到对应镜头。可换一个关键词，或重置筛选。</p>';
}
[search,source,motion].forEach(x=>x.oninput=render);
if(new URLSearchParams(location.search).get('source')==='video')source.value='video';
by('reset').onclick=()=>{search.value=source.value=motion.value='';render();search.focus()};render();
const dlg=by('details');
function detail(i,local){
 const s=(local?studies:library)[i],movie=s.kind==='电影解析',exercise=({'穿越':'推进','俯视':'升起','俯冲':'推进','跟拍':'拉远'})[s.move]||s.move;
 const href=local?'study='+i:'move='+exercise;
 const label=local?s.place+'　/　'+flag(s):s.src+'　/　'+s.kind+'　/　'+s.move;
 by('info').innerHTML='<small>'+label+'</small><h2>'+s.title+'</h2>'+
 (local?diagram(i).replaceAll('diagram'+i,'zoom'+i):'<p>'+s.en+'</p>')+
 '<strong>'+(local?'预演参数':'镜头定位')+'</strong><p>'+(local?s.shot.frames+' 帧 · 24 fps · '+(s.shot.frames/24).toFixed(2)+' 秒 · 垂直视角 '+s.shot.fov+'°':s.at)+'</p><strong>取景与运动</strong><p>'+s.how+'</p><strong>节奏与应用</strong><p>'+s.rhythm+'</p>'+
 '<div class="actions">'+(local?'':'<a class="primary" target="_blank" rel="noopener noreferrer" href="'+s.url+'">'+(movie?'阅读原站解析':'前往原片页')+' ↗</a>')+'<a class="'+(local?'primary':'ghost')+'" href="studio.html?'+href+'">'+(local?'预演此镜':'练习基础动作 · '+exercise)+' ↗</a></div><div class="note">'+
 (local?'以抽象几何预演。'+(s.measured?'使用涌泉相对机位，保留每帧位置和视点。':'时长沿用分镜草案，路径和视角重新设计。'):
 (s.src==='ASC'?'ASC 原站可能要求浏览器验证。':'')+(movie?'仅作研究索引，未获影片转载授权。':'原片、配乐与署名条件以来源页为准，本库不转授使用权。')+'练习只示范一个基础动作，未复刻原片镜头。')+'</div>';
 stopDemo();dlg.showModal();dlg.scrollTop=0;
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-shot],[data-ref]');
 if(t)detail(Number(t.dataset.shot??t.dataset.ref),'shot' in t.dataset);
 if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()}
});
