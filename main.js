'use strict';
const items=library.items,all=items.filter(x=>x.collection==='global'),local=items.filter(x=>x.collection==='seu');
const get=id=>items.find(x=>x.id===id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const dlg=by('details'),player=by('player'),search=by('search'),source=by('source'),motion=by('motion'),space=by('space');
let list=[],queue=[],current,expanded=false,toastTimer,auto=false,comingFromGrid=false;
const btns=s=>'<button data-copy="call" data-id="'+s.id+'">复制调用</button><button data-copy="url" data-id="'+s.id+'">复制直链</button>';
function card(s){
 return '<article class="card"><button class="openclip" data-id="'+s.id+'" aria-label="播放 '+esc(s.title)+'"><div class="still"><img loading="lazy" width="640" height="360" src="'+s.poster_path+'" alt=""><span class="tag">'+esc(s.preview_type)+'</span><span class="triangle">▶</span><time>'+s.duration_s.toFixed(1)+' s</time></div><div class="desc"><small>'+esc(s.space+'　/　'+s.move)+'</small><strong>'+esc(s.title)+'</strong><div>'+esc(s.place)+'</div></div></button><div class="quick">'+btns(s)+'</div></article>'
}
function cases(){
 by('casesGrid').innerHTML=local.slice(0,expanded?local.length:3).map(card).join('');
 by('all').textContent=expanded?'收起分镜 ↑':'展开全部建筑分镜 ↓';by('all').setAttribute('aria-expanded',expanded)
}
by('ncase').textContent=' / '+local.length;by('nref').textContent=' / '+all.length;
by('all').onclick=()=>{expanded=!expanded;cases();if(!expanded)by('cases').scrollIntoView()};cases();
for(const [key,box] of [['move',motion],['space',space]])for(const v of new Set(all.map(x=>x[key])))box.add(new Option(v,v));
function render(){
 const tokens=search.value.toLowerCase().trim().split(/\s+/);
 list=all.filter(s=>(!source.value||(source.value==='video')===s.is_source_excerpt)&&(!motion.value||s.move===motion.value)&&(!space.value||s.space===space.value)&&tokens.every(w=>[s.title,s.place,s.en,s.at,s.how,s.rhythm,s.move,s.space,s.credit,s.id].join(' ').toLowerCase().includes(w)));
 const n=list.filter(x=>x.is_source_excerpt).length;
 document.querySelector('.stats').textContent=list.length+' 镜　/　'+n+' 条原片节选　/　'+(list.length-n)+' 条原创示意';
 by('refs').innerHTML=list.map(card).join('')||'<p>未找到匹配的建筑镜头，请调整筛选条件。</p>'
}
[search,source,motion,space].forEach(el=>el.oninput=render);
if(new URLSearchParams(location.search).get('source')==='video')source.value='video';
by('reset').onclick=()=>{search.value=source.value=motion.value=space.value='';render();search.focus()};render();
function message(t){clearTimeout(toastTimer);const box=by(dlg.open?'hint':'toast');box.textContent=t;toastTimer=setTimeout(()=>box.textContent='',2700)}
const api=library.index_url;
function copyText(kind,s){
 if(kind==='index')return api;
 if(kind==='all')return '请读取建筑运镜素材库 '+api+' ，按 space、move 和 preview_type 选镜。直接 GET 所选条目的 mp4_url 看片，按 sha256 核验。区分原片节选与原创练习，按 credit、license 和 license_url 保留署名及许可。plan_url 如有值可下载为 GLB 运镜工作台分镜。';
 if(kind==='url')return s.mp4_url;
 if(kind==='page')return s.page_url;
 if(kind==='json')return s.api_url;
 return '请分析建筑运镜「'+s.title+'」('+s.id+'，'+s.preview_type+') 的取景、机位和节奏。直接 GET 1080p MP4 '+s.mp4_url+' ，读取元数据 '+s.api_url+' ，按 sha256 校验并保留署名、授权限制。'+(s.plan_url?'可直接读取这份练习分镜 '+s.plan_url+' 。':'')+(s.is_source_excerpt?'':'这是原创示意，不能当作原片。')
}
async function copy(kind,s){
 const text=copyText(kind,s);
 try{await navigator.clipboard.writeText(text)}
 catch{
  const el=document.createElement('textarea');el.value=text;el.setAttribute('readonly','');(dlg.open?dlg:document.body).append(el);el.focus();el.select();
  if(!document.execCommand('copy')){el.remove();prompt('请复制以下内容',text);return}
  el.remove()
 }
 message(({call:'智能体调用指令',url:'MP4 直链',all:'全库调用指令',index:'索引链接',json:'JSON 链接',page:'播放页链接'})[kind]+'已复制')
}
function show(s){
 current=s;stopDemo();player.pause();
 if(!dlg.open)dlg.showModal();
 by('playerLabel').textContent=s.preview_type+'　/　1080p　/　'+(queue.indexOf(s)+1)+' OF '+queue.length;
 const info=by('info'),attr=s.credit_links.map(a=>' <a href="'+esc(a.url)+'" target="_blank" rel="noreferrer">'+esc(a.text)+' ↗</a>').join('');
 by('playerr').textContent='';
 info.innerHTML='<h2 id="clipTitle">'+esc(s.title)+'</h2><div class="metas">'+esc(s.place+' · '+s.move+' · '+s.duration_s.toFixed(2)+' s · '+s.fps+' fps')+'</div>'+
 '<div class="quick">'+btns(s)+'<button data-copy="json" data-id="'+s.id+'">复制 JSON 链接</button><button data-copy="page" data-id="'+s.id+'">复制播放页</button></div>'+
 '<div class="credit">'+esc(s.credit)+attr+'　'+(s.license_url?'<a href="'+esc(s.license_url)+'" target="_blank" rel="noreferrer">'+esc(s.license)+' ↗</a>':esc(s.license))+'<br>'+esc(s.changes)+'</div>'+
 '<strong>镜头定位</strong><p>'+esc(s.at)+'</p><strong>取景与运动</strong><p>'+esc(s.how)+'</p><strong>节奏与应用</strong><p>'+esc(s.rhythm)+'</p>'+
 '<div class="actions"><a class="primary" href="'+s.studio_path+'">'+(s.plan_url?'打开分镜':'练习基础动作')+' ↗</a><a class="ghost" href="'+s.mp4_path+'" download>保存 MP4 ↓</a>'+(s.source_url?'<a class="ghost" href="'+esc(s.source_url)+'" rel="noreferrer" target="_blank">查看出处 ↗</a>':'')+'</div>';
 by('prev').disabled=by('next').disabled=queue.length<=1;
 player.poster=s.poster_path;player.src=s.mp4_path;player.playbackRate=Number(by('rate').value);player.play().catch(e=>{if(e.name==='NotAllowedError')by('playerr').textContent='请点播放键继续'});dlg.scrollTop=0
}
player.onerror=()=>{if(player.hasAttribute('src'))by('playerr').textContent='片源未载入。请确认网络正常，或离线版已完整解压。'};
function openClip(s,push=true){
 queue=s.collection==='seu'?local:(list.includes(s)?list:all);
 if(push){comingFromGrid=true;history.pushState(null,'','#play/'+s.id)}
 show(s)
}
function step(delta){
 if(queue.length<2)return;
 const s=queue[(queue.indexOf(current)+delta+queue.length)%queue.length];
 history.replaceState(null,'','#play/'+s.id);show(s)
}
function route(){
 const s=get(location.hash.replace(/^#play\//,''));
 if(s)openClip(s,false);else if(dlg.open)dlg.close()
}
by('prev').onclick=()=>step(-1);by('next').onclick=()=>step(1);
by('rate').onchange=e=>player.playbackRate=+e.target.value;
function modes(loop,chain){
 player.loop=loop;auto=chain;by('loop').setAttribute('aria-pressed',loop);by('auto').setAttribute('aria-pressed',auto)
}
by('loop').onclick=()=>modes(!player.loop,false);by('auto').onclick=()=>modes(false,!auto);
player.onended=()=>{if(auto&&queue.indexOf(current)<queue.length-1)step(1)};
by('close').onclick=()=>dlg.close();
dlg.onclose=()=>{
 player.pause();player.removeAttribute('src');player.load();
 if(location.hash.startsWith('#play/')){
  if(comingFromGrid)history.back();
  else history.replaceState(null,'',current.collection==='seu'?'#cases':'#library')
 }
 comingFromGrid=false
};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-copy],.openclip');
 if(b){const s=get(b.dataset.id);if(b.dataset.copy)copy(b.dataset.copy,s);else openClip(s)}
 if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}
});
window.addEventListener('hashchange',route);route();
