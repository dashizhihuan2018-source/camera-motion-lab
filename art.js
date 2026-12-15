// Orthographic motion diagrams. All structures are procedural drafting aids.
const seq=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('');
function diagram(type=0,hero=true){
 const c=hero?'#ffa357':['#71ddcf','#ffad66','#a8b4ff'][type%3],id=hero?'main':'diagram'+type;
 const line=(d,color,w=1,more='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" fill="none" '+more+'/>';
 const oval=(x,y,r,h,fill,stroke='none',attr='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+fill+'" stroke="'+stroke+'" '+attr+'/>';
 const polar=(a,r=160,y=267)=>[400+r*Math.sin(a),y+.36*r*Math.cos(a)];
 const base=(r,y,h)=>'<path fill="url(#'+id+')" d="M'+(400-r)+' '+y+'v'+h+'a'+r+' '+r*.36+' 0 0 0 '+2*r+' 0v-'+h+'Z"/>'+oval(400,y,r,r*.36,'#414952','#7b838b');
 let structure='',track='',back='';
 const pi=Math.PI;
 if(hero){
  structure=base(183,273,9)+seq(4,i=>base(135-i*8,265-i*5,5));
  structure+=seq(37,i=>{
   let a=(i-18)*.119+pi+.18,[x,y]=polar(a,151,264);
   let h=82+48*Math.sin(pi*i/36),l=180+64*Math.cos(a-2);
   return '<g transform="translate('+x+' '+y+')"><path d="M-5 0v-'+h+'l9 -3v'+h+'Z" fill="rgb('+l+','+l+','+(l+3)+')"/><path d="M4 -3l7 2v-'+h+'l-7 -2Z" fill="#636a72"/>'+line('M-5 -'+h+'l9 -3 7 2','#f5f3f2',1.6)+'</g>'
  });
  structure+=base(87,240,6)+base(73,233,7)+oval(400,231,61,19,'#12171b');
  structure+=seq(22,i=>{
   let a=i*.12-1.25;
   return '<g transform="translate('+(400+47*a)+' 187) rotate('+(a*13)+')">'+oval(0,0,14+30*Math.cos(a),58,'none','#422d25','stroke-width="6"')+oval(-1,-1,14+30*Math.cos(a),58,'none',i%4?'#e49b62':'#ffe5bb','stroke-width="3"')+'</g>'
  });
  track='M115 179 C63 269 283 396 520 354 S746 197 648 136';
  back=line('M648 136 Q416 -16 115 179',c,1.5,'stroke-dasharray="6 7" opacity=".55"');
 }
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420" aria-hidden="true"><defs><linearGradient id="'+id+'"><stop stop-color="#566370"/><stop offset=".35" stop-color="#c5cdd2"/><stop offset=".77" stop-color="#636972"/><stop offset="1" stop-color="#30373e"/></linearGradient><radialGradient id="'+id+'fade"><stop stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient><mask id="'+id+'mask"><ellipse cx="400" cy="231" rx="410" ry="205" fill="url(#'+id+'fade)"/></mask></defs>'+
 (hero?'':'<rect width="800" height="420" fill="#161a1e"/>')+
 '<g mask="url(#'+id+'mask)">'+seq(46,i=>line('M-80 '+(i*24-480)+'l960 360M-80 '+(i*24-120)+'l960 -360','#8d9aaa',1))+
 seq(5,i=>oval(400,253,200+i*54,72+i*19,'none','#afbecc','stroke-dasharray="4 7"'))+'</g>'+
 line('M400 40V372M30 260H760','#a8b4bf',1,'opacity=".3" stroke-dasharray="4 8"')+back+structure+
 line(track,c,hero?3:5,hero?'id="orbit"':'')+
 (hero?'<g id="pins"/><g id="moving"></g><g font-family="monospace" letter-spacing="1.6" font-size="13" fill="#bcbcbc"><text x="80" y="115">A / 00</text><text x="630" y="112">B / 95</text><path d="M112 124v42M653 119v11" stroke="#74777c"/></g>':'')+'</svg>';
 return svg;
}
const by=id=>document.getElementById(id);
by('art').innerHTML=diagram(0,true);
const path=by('orbit'),distance=path.getTotalLength(),point=t=>path.getPointAtLength(t*distance);
by('pins').innerHTML=seq(17,i=>{const p=point(i/16);return '<circle cx="'+p.x+'" cy="'+p.y+'" r="'+(i%4?3:6)+'" stroke="#ffaf70" stroke-width="2" fill="#262426"/>'});
let timer=0;
function show(frame){
 const {x,y}=point(frame/95),a=Math.atan2(189-y,400-x)*180/Math.PI;
 by('moving').innerHTML='<g transform="translate('+x+' '+y+') rotate('+a+')"><path d="M0 0L110 -31V31Z" fill="#ffad6e22" stroke="#ffc487" stroke-width="1.5" stroke-dasharray="4 5"/><rect x="-24" y="-15" rx="3" width="38" height="30" fill="#ffa357" stroke="#ffdbbd" stroke-width="2"/><path d="M13 0L32 -14V14Z" fill="#ffa357" stroke="#ffdbbd" stroke-width="2"/><circle r="7" cx="-6" fill="#493023"/></g>';
 by('time').value='0'+Math.floor(frame/24)+':'+String(frame%24).padStart(2,'0')+' / 04:00';by('scrub').value=frame;
}
function stopDemo(){cancelAnimationFrame(timer);timer=0;by('play').textContent='▶';by('play').setAttribute('aria-label','播放示意轨迹')}
by('scrub').oninput=e=>{stopDemo();show(+e.target.value)};
by('play').onclick=()=>{
 if(timer)return stopDemo();
 const initial=+by('scrub').value,begin=performance.now();
 by('play').textContent='Ⅱ';by('play').setAttribute('aria-label','暂停示意轨迹');
 function tick(t){show(((initial===95?0:initial)+Math.floor((t-begin)*.024))%96);timer=requestAnimationFrame(tick)}
 timer=requestAnimationFrame(tick)
};
show(31);
