const params=new URLSearchParams(location.search);
const study=studies.find(x=>x.diagram===Number(params.get('study')??-1));
const move=params.get('move');
const exercise=['环绕','推进','横移','拉远','升起'].includes(move)?move:null;
const pattern=exercisePlan(Number(params.get('pattern')));
const inputPlan=pattern||(study?{title:study.title+' · 相对机位',stage:'markers',diagram:study.diagram,fps:24,shots:[structuredClone(study.shot)]}:
 {title:exercise?exercise+' · 通用练习':'GLB 运镜预演',fps:24,shots:[]}),embedded='';
window.addEventListener('error',()=>{
 const status=document.querySelector('#status');
 if(!window.ready)status.textContent='三维初始化失败，请使用支持 WebGL 2 的浏览器并开启硬件加速。';
});
