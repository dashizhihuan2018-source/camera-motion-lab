// Camera exercises for the technique index. Coordinates are designed for this practice set only.
const practice = {
 2:[1,56,[0,.43,14,0,1,0],[0,.46,-6,0,1,-16]],
 11:[1,48,[.2,1,10,0,2,2],[6,10,7,0,3,0],[8,8,-2,0,3,-6]],
 12:[0,53,[8,19,13,0,2,0],[8,6,10,0,2,0],[3,1,8,0,2,0]],
 15:[7,50,[-6,1.5,9,0,2,-2],[-1.6,2.2,4,0,2,-5],[-1.5,2.2,-5,1,2,-11]],
 18:[7,46,[9,4,-5,4,3,0],[0,3.5,-5,-4,3,1],[-10,4,-5,-9,4,0]],
 20:[1,52,[0,2,10,0,2,0],[0,2,-5,0,2,-11],[4,2,-8,0,2,-7],[6,3,-6,0,2,0]],
 21:[3,43,[.4,4,1,0,0,0],[.4,24,1,0,0,0]],
 24:[1,47,[1,2,15,0,2.6,0],[0,2.8,-7,0,2.6,-13]],
};
function exercisePlan(n) {
 if (!Object.hasOwn(practice,n))return null;
 const [diagram,fov,...points]=practice[n];
 const keys=Array.from({length:120},(_,frame)=>{
  const u=frame/119,t=u*.46+.54*(1-Math.cos(Math.PI*u))/2;
  if(points[0]==='arc'){
   const [,r,h,a,b]=points,q=a+t*(b-a);
   return [Math.sin(q)*r,h*r+2,Math.cos(q)*r,0,diagram===3?0:2,0];
  }
  const x=t*(points.length-1),j=Math.min(points.length-2,Math.floor(x)),k=x-j;
  return points[j].map((v,m)=>{
   const a=points[Math.max(j-1,0)][m],b=points[j+1][m],c=points[Math.min(points.length-1,j+2)][m];
   return v+.5*k*(b-a+k*(2*a-5*v+4*b-c+k*(3*(v-b)+c-a)))
  });
 }).map(p=>p.map(x=>+x.toFixed(5)));
 return {stage:'markers',title:'运镜原理 · 独立练习 '+n,diagram,fps:24,shots:[{frames:120,fov,keys,name:'基础运镜示意'}]};
}
