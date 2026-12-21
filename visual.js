'use strict';
// Real perspective projection of triangulated 3D meshes. CPU depth sorting keeps the game dependency-free.
const V3={
add:(a,b)=>a.map((v,i)=>v+b[i]),sub:(a,b)=>a.map((v,i)=>v-b[i]),mul:(a,s)=>a.map(v=>v*s),
dot:(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)}
};
const COLORS={H:'#e6edf0',O:'#dc5859',C:'#465154',N:'#537cb9',Cl:'#7ca565',Na:'#947bb0',P:'#d98442',Ag:'#a3abb6',electron:'#e1b749',proton:'#d97378',neutron:'#6a9fb7'};
function shade(color,k){const v=color.match(/[\da-f]{2}/gi).map(x=>parseInt(x,16));return 'rgb('+v.map(x=>Math.round(Math.max(0,Math.min(255,x*k)))).join(',')+')'}
function geo(){return {faces:[],lines:[],labels:[]}}
function tri(g,p,c){g.faces.push({p,c})}
function sphere(g,p,r,c,lab='',segments=10,rings=7){
 const pts=[];for(let j=0;j<=rings;j++){let a=Math.PI*j/rings;for(let i=0;i<segments;i++){let b=2*Math.PI*i/segments;pts.push([p[0]+r*Math.sin(a)*Math.cos(b),p[1]+r*Math.cos(a),p[2]+r*Math.sin(a)*Math.sin(b)])}}
 for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){let x=j*segments+i,y=j*segments+(i+1)%segments,z=(j+1)*segments+i,w=(j+1)*segments+(i+1)%segments;if(j>0)tri(g,[pts[x],pts[y],pts[z]],c);if(j<rings-1)tri(g,[pts[y],pts[w],pts[z]],c)}
 if(lab)g.labels.push({p:[p[0],p[1]+r*.04,p[2]],text:lab,color:c});
}
function cylinder(g,a,b,r,c,segments=9){
 const u=V3.norm(V3.sub(b,a)),v=V3.norm(V3.cross(u,Math.abs(u[1])>.95?[1,0,0]:[0,1,0])),w=V3.cross(u,v),ps=[],qs=[];
 for(let i=0;i<segments;i++){let t=2*Math.PI*i/segments,d=V3.add(V3.mul(v,Math.cos(t)*r),V3.mul(w,Math.sin(t)*r));ps.push(V3.add(a,d));qs.push(V3.add(b,d))}
 for(let i=0;i<segments;i++){let j=(i+1)%segments;tri(g,[ps[i],qs[j],qs[i]],c);tri(g,[ps[i],ps[j],qs[j]],c);tri(g,[a,ps[j],ps[i]],c);tri(g,[b,qs[i],qs[j]],c)}
}
function box3(g,p,sz,c){let [x,y,z]=p,[a,b,d]=sz.map(v=>v/2),v=[[-a,-b,-d],[a,-b,-d],[a,b,-d],[-a,b,-d],[-a,-b,d],[a,-b,d],[a,b,d],[-a,b,d]].map(q=>V3.add(q,p));for(let f of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]]){tri(g,[v[f[0]],v[f[1]],v[f[2]]],c);tri(g,[v[f[0]],v[f[2]],v[f[3]]],c)}}
function line3(g,a,b,c='#82917b',width=1){g.lines.push({a,b,c,width})}
function ring(g,p,r,c,plane='xz'){for(let i=0;i<40;i++){let a=i*Math.PI/20,b=(i+1)*Math.PI/20,pt=t=>V3.add(p,plane==='xy'?[r*Math.cos(t),r*Math.sin(t),0]:[r*Math.cos(t),0,r*Math.sin(t)]);line3(g,pt(a),pt(b),c,1.1)}}
function wireBox(g,p,sz,c='#85a997'){let v=[];for(let x of [-1,1])for(let y of [-1,1])for(let z of [-1,1])v.push(V3.add(p,[x*sz[0]/2,y*sz[1]/2,z*sz[2]/2]));for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)if(v[i].filter((n,k)=>Math.abs(n-v[j][k])>.00001).length===1)line3(g,v[i],v[j],c,1.5)}
function atom(g,p,type,r=.29,labels=true){sphere(g,p,r,COLORS[type]||'#ac9c88',labels?type:'')}
function bond(g,a,b,r=.085,col='#a6aaa2'){cylinder(g,a,b,r,col,9)}
function h2(g,p,r=.22){let a=V3.add(p,[-.32,0,0]),b=V3.add(p,[.32,0,0]);bond(g,a,b,.065);atom(g,a,'H',r,false);atom(g,b,'H',r,false)}
function o2(g,p,r=.27){let a=V3.add(p,[-.36,0,0]),b=V3.add(p,[.36,0,0]);bond(g,V3.add(a,[0,.06,0]),V3.add(b,[0,.06,0]),.045);bond(g,V3.add(a,[0,-.06,0]),V3.add(b,[0,-.06,0]),.045);atom(g,a,'O',r,false);atom(g,b,'O',r,false)}
function water(g,p,scale=1,label=true){const a=p,b=V3.add(p,[-.79*scale,-.61*scale,0]),c=V3.add(p,[.79*scale,-.61*scale,0]);bond(g,a,b,.11*scale);bond(g,a,c,.11*scale);atom(g,a,'O',.4*scale,label);atom(g,b,'H',.27*scale,label);atom(g,c,'H',.27*scale,label)}
function beaker(g,x,y,z,w,h,fill,color){const p=[x,y,z];wireBox(g,[x,y+h/2,z],[w,h,w*.75],'#81a6a8');box3(g,[x,y+fill*h/2,z],[w*.91,Math.max(.02,fill*h),w*.67],color);ring(g,[x,y+h,z],w*.5,'#8db4b6');}
function rng(i){let n=Math.sin(i*78.233+4.123)*43758.5453;return n-Math.floor(n)}
function sceneGeometry(stage,s,t=0){
 let g=geo();const type=typeof stage==='string'?stage:stage.scene;
 if(type==='atom'){
   let count=s.p+s.n;for(let i=0;i<count;i++){let a=i*2.399963,b=Math.acos(1-2*(i+.5)/Math.max(count,1)),r=count===1?0:.59*Math.pow((i+1)/count,.33);sphere(g,[r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a)],.22,i<s.p?COLORS.proton:COLORS.neutron)}
   ring(g,[0,0,0],1.23,'#c8b684','xy');ring(g,[0,0,0],2.0,'#c8b684','xy');if(s.e>10)ring(g,[0,0,0],2.55,'#c8b684','xy');
   for(let i=0;i<s.e;i++){let n=i<2?Math.min(s.e,2):i<10?Math.min(8,s.e-2):Math.max(1,s.e-10),a=(i<2?i:i<10?i-2:i-10)*Math.PI*2/n+t*.55,r=i<2?1.23:i<10?2:2.55;atom(g,[r*Math.cos(a),r*Math.sin(a),0],'electron',.13,false)}
 }else if(type==='water'){
   if(s.o>0){atom(g,[0,.4,0],'O',.6);let hs=[[-1.0,-.37,0],[1.0,-.37,0]];for(let i=0;i<Math.min(2,s.h);i++){bond(g,[0,.4,0],hs[i],.13);atom(g,hs[i],'H',.37)}for(let i=1;i<s.o;i++)atom(g,[2.1,(i-1)*.7,.4],'O',.31);for(let i=2;i<s.h;i++)atom(g,[-2.1,(i-2)*.7,.5],'H',.26)}
   else {for(let i=0;i<s.h;i++)atom(g,[(i-(s.h-1)/2)*.75,0,0],'H',.32);if(!s.h){ring(g,[0,0,0],1.12,'#b6b7a0','xy');ring(g,[0,0,0],1.5,'#d1c8aa','xy')}}
 }else if(type==='mole'){
   let n=Math.round(s.mol*6);box3(g,[0,-1.05,0],[3.9,.25,2.7],'#b1af8e');for(let i=0;i<n;i++)water(g,[-1.6+(i%5)*.8,-.65+Math.floor(i/15)*.6,-.9+(Math.floor(i/5)%3)*.85],.38,false);
 }else if(type==='reaction'){
   for(let i=0;i<s.a;i++)h2(g,[-1.68,.8-i*.54,0],.19);
   for(let i=0;i<s.b;i++)o2(g,[-.58,.8-i*.54,0],.19);
   cylinder(g,[.0,-.04,0],[.62,-.04,0],.045,'#9ea681');
   for(let i=0;i<s.c;i++)water(g,[1.45,.8-i*.60,0],.45,false);
   g.labels.push({p:[.3,.2,0],text:'→',color:'#688064'});
 }else if(type==='solution'){
   let h=.65+s.v*1.35;wireBox(g,[0,-1.05+h/2,0],[2.5,h,2.1],'#80b0b0');box3(g,[0,-1.12,0],[2.7,.12,2.2],'#a6c4bd');
   for(let i=0;i<18;i++){let p=[(rng(i+1)*2-1)*1.08,-1+h*(.13+.74*rng(i+50)),(rng(i+80)*2-1)*.9];sphere(g,p,.13,'#ac79bf',false,8,5)}
   for(let i=0;i<Math.round(s.v*24);i++){let p=[(rng(i+100)*2-1)*1.12,-1+h*(.09+.82*rng(i+120)),(rng(i+150)*2-1)*.93];sphere(g,p,.07,'#8ec5c5',false,6,4)}
 }else if(type==='titration'){
   let color=s.b<20?'#e9a4b7':s.b===20?'#a4cba7':'#91acd6';beaker(g,0,-1.15,0,1.9,1.45,.30+s.b/80,color);
   cylinder(g,[0,.60,0],[0,2,0],.09,'#abc7c5');cylinder(g,[0,1.65,0],[0,2,0],.14,'#d9e8dd');box3(g,[.0,.64,0],[.40,.13,.12],'#a6a68a');sphere(g,[0,.5-(t%1)*.48,0],.075,'#92b6d2','',8,5);cylinder(g,[-1.35,-1.15,-.65],[-1.35,2.2,-.65],.06,'#a28e69');cylinder(g,[-1.35,1.9,-.65],[0,1.9,0],.045,'#a28e69')
 }else if(type==='redox'){
   beaker(g,-1.15,-1.1,0,1.55,1.75,.72,'#bacacf');beaker(g,1.15,-1.1,0,1.55,1.75,.72,'#95b9d6');
   box3(g,[-1.15,.25,0],[.38,1.85,.37],s.neg==='Zn'?'#a7b0b4':'#bd8862');box3(g,[1.15,.25,0],[.38,1.85,.37],s.pos==='Cu'?'#bf8359':'#a7b0b4');
   cylinder(g,[-1.15,1.18,0],[-1.15,1.7,0],.045,'#b49a65');cylinder(g,[-1.15,1.7,0],[1.15,1.7,0],.045,'#b49a65');cylinder(g,[1.15,1.7,0],[1.15,1.18,0],.045,'#b49a65');
   let ok=s.neg==='Zn'&&s.pos==='Cu';if(ok)for(let i=0;i<3;i++)sphere(g,[-1.14+2.28*((t*.45+i/3)%1),1.7,0],.09,COLORS.electron,'',7,5);
   cylinder(g,[-1.15,.1,-.53],[-1.15,.89,-.53],.09,'#ddd4b0');cylinder(g,[-1.15,.89,-.53],[1.15,.89,-.53],.09,'#ddd4b0');cylinder(g,[1.15,.89,-.53],[1.15,.1,-.53],.09,'#ddd4b0');
   g.labels.push({p:[-1.15,1.32,0],text:s.neg,color:'#4c6659'},{p:[1.15,1.32,0],text:s.pos,color:'#875831'})
 }else if(type==='gas'){
   let width=1.2+s.v*.85;wireBox(g,[0,0,0],[width,2.1,1.8],'#7da69e');box3(g,[width/2,0,0],[.14,2.1,1.8],'#b8c8b1');
   for(let i=0;i<15;i++){let bounce=(v)=>1-Math.abs((v%2+2)%2-1),p=[(bounce(rng(i)*2+t*(.14+rng(i+3)*.15))*2-1)*(width/2-.16),(bounce(rng(i+40)*2+t*.22)*2-1)*.91,(bounce(rng(i+80)*2+t*.29)*2-1)*.72];sphere(g,p,.115,i%2?'#b694bd':'#8aa8ca','',8,5)}
 }else if(type==='equilibrium'){
   let left=s.p===1?4:2,right=s.p===1?2:4;
   wireBox(g,[-1.2,0,0],[2.05,2.45,1.55],'#b4ac92');wireBox(g,[1.2,0,0],[2.05,2.45,1.55],'#b4ac92');
   for(let i=0;i<left;i++){let p=[-1.2+(i%2-.5)*.9,.6-Math.floor(i/2)*.7,0];if(i===0){let a=V3.add(p,[-.26,0,0]),b=V3.add(p,[.26,0,0]);bond(g,a,b,.05);atom(g,a,'N',.18,false);atom(g,b,'N',.18,false)}else h2(g,p,.14)}
   for(let i=0;i<right;i++){let p=[1.2+(i%2-.5)*.8,.55-Math.floor(i/2)*.85,0];atom(g,p,'N',.22,false);for(let a of [[.28,-.22,0],[-.28,-.22,0],[0,.27,.15]]){let q=V3.add(p,a);bond(g,p,q,.04);atom(g,q,'H',.13,false)}}
   g.labels.push({p:[0,1.45,0],text:'⇄',color:'#5a7662'})
 }else if(type==='crystal'){
   const ok=s.cation==='Ag⁺'&&s.anion==='Cl⁻';
   wireBox(g,[0,0,0],[3.5,2.5,2.5],'#a4b9aa');
   if(ok){for(let x=-1;x<=1;x++)for(let y=0;y<3;y++)for(let z=-1;z<=1;z++){let alt=(x+y+z)%2===0;atom(g,[x*.63,y*.62-.96,z*.63],alt?'Ag':'Cl',.28,false)}}else{for(let i=0;i<15;i++){let a=i%2,p=[(rng(i+20)*2-1)*1.48,(rng(i+45)*2-1)*1.04,(rng(i+70)*2-1)*.98];sphere(g,p,.17,a?'#829faa':'#b393bf','',8,5)}}
 }else if(type==='organic'){
   let c1=[-1.0,0,0],c2=[.1,.35,0],right=[1.15,-.12,0];atom(g,c1,'C',.34);atom(g,c2,s.type==='ジメチルエーテル'?'O':'C',.34);bond(g,c1,c2,.10);
   if(s.type!=='エタン'){atom(g,right,s.type==='ジメチルエーテル'?'C':'O',.32);bond(g,c2,right,.1)}
   if(s.type==='酢酸'){let top=[.17,1.43,0];atom(g,top,'O',.32);bond(g,V3.add(c2,[-.065,0,0]),V3.add(top,[-.065,0,0]),.05);bond(g,V3.add(c2,[.065,0,0]),V3.add(top,[.065,0,0]),.05)}
   let arr=[[-1.68,.7,.08],[-1.47,-.62,.70],[-1.43,-.59,-.7]];for(let p of arr){bond(g,c1,p,.07);atom(g,p,'H',.22)}
   let more=s.type==='エタン'?[[.76,.98,0],[.5,-.39,.7],[.48,-.4,-.7]]:s.type==='エタノール'?[[.28,.9,.72],[.28,.9,-.72]]:[];
   for(let p of more){bond(g,c2,p,.07);atom(g,p,'H',.22)}
   if(s.type==='エタノール'||s.type==='酢酸'){let p=[1.78,.35,0];bond(g,right,p,.07);atom(g,p,'H',.22)}
   if(s.type==='ジメチルエーテル')for(let p of [[1.8,.5,0],[1.48,-.75,.6],[1.48,-.75,-.6]]){bond(g,right,p,.07);atom(g,p,'H',.22)}
 }else if(type==='polymer'){
   let n=s.n*2,spacing=Math.min(.8,4.5/Math.max(1,n-1)),pts=[];for(let i=0;i<n;i++){let p=[(i-(n-1)/2)*spacing,(i%2===0?.32:-.32),Math.sin(i*Math.PI/2)*.18];pts.push(p);atom(g,p,'C',Math.min(.23,spacing*.4),false);if(i>0)bond(g,pts[i-1],p,.065);for(let d of [[0,.43,.42],[0,-.43,-.42]]){let q=V3.add(p,d);bond(g,p,q,.045);atom(g,q,'H',.11,false)}}
   // Repeat-unit model deliberately leaves chain ends open.
 }
 return g;
}
function drawScene(canvas,stage,s,opts={}){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;if(!w||!h)return;let thumb=opts.thumb,angle=opts.angle??-.23,tilt=opts.tilt??.14,t=opts.time||0,zoom=opts.zoom||1;const g=sceneGeometry(stage,s,t);
 let bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#fbf7eb');bg.addColorStop(1,'#e4e9d7');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.fillStyle='#c8c8ac45';ctx.beginPath();ctx.ellipse(w/2,h*.79,w*.33,h*.10,0,0,Math.PI*2);ctx.fill();
 const cs=Math.cos(angle),sn=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt),scale=Math.min(w/6.5,h/5.0)*zoom,center=[w/2,h*.52];const rot=p=>{let x=p[0]*cs+p[2]*sn,z=-p[0]*sn+p[2]*cs;return [x,p[1]*ct-z*st,p[1]*st+z*ct]};
 const project=p=>{let f=9/(9-p[2]);return [center[0]+p[0]*scale*f,center[1]-p[1]*scale*f]};let polys=[];
 for(const f of g.faces){let p=f.p.map(rot),n=V3.norm(V3.cross(V3.sub(p[1],p[0]),V3.sub(p[2],p[0])));if(n[2]<-.01)continue;let light=Math.max(.30,Math.min(1.18,.74+.44*V3.dot(n,V3.norm([-.45,.78,.6]))));polys.push({p:p.map(project),z:(p[0][2]+p[1][2]+p[2][2])/3,c:shade(f.c,light)})}
 const ls=g.lines.map(l=>{let a=rot(l.a),b=rot(l.b);return {p:[project(a),project(b)],z:(a[2]+b[2])/2,c:l.c,line:true,width:l.width}});
 [...polys,...ls].sort((a,b)=>a.z-b.z).forEach(f=>{ctx.beginPath();ctx.moveTo(...f.p[0]);for(let i=1;i<f.p.length;i++)ctx.lineTo(...f.p[i]);if(f.line){ctx.strokeStyle=f.c;ctx.lineWidth=f.width*(thumb?.7:1.4);ctx.stroke()}else{ctx.closePath();ctx.fillStyle=f.c;ctx.fill();ctx.lineWidth=.32;ctx.strokeStyle=f.c;ctx.stroke()}});
 if(!thumb){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+Math.max(12,Math.min(24,scale*.24))+'px system-ui';g.labels.map(l=>({...l,r:rot(l.p)})).sort((a,b)=>a.r[2]-b.r[2]).forEach(l=>{let p=project(l.r);ctx.lineWidth=3;ctx.strokeStyle='#fdf9ed';ctx.strokeText(l.text,p[0],p[1]);ctx.fillStyle='#293b33';ctx.fillText(l.text,p[0],p[1])})}
}
function attachScene(canvas,stage,getState){
 let angle=-.23,tilt=.14,zoom=1,auto=false,drag=null,raf=0,last=0;
 function resize(){let rect=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.6);canvas.width=Math.max(1,Math.round(rect.width*d));canvas.height=Math.max(1,Math.round(rect.height*d))}
 function render(ms=performance.now()){if(!canvas.isConnected)return;if(ms-last>30){if(auto&&!drag)angle+=.012;drawScene(canvas,stage,getState(),{angle,tilt,zoom,time:ms/1000});last=ms}raf=requestAnimationFrame(render)}
 const pointerDown=e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)},pointerMove=e=>{if(!drag)return;angle+=(e.clientX-drag.x)*.012;tilt=Math.max(-1.2,Math.min(1.2,tilt+(e.clientY-drag.y)*.009));drag={x:e.clientX,y:e.clientY}},pointerUp=()=>drag=null;
 canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',pointerUp);canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.65,Math.min(1.6,zoom-e.deltaY*.001))},{passive:false});
 let ro=new ResizeObserver(resize);ro.observe(canvas);resize();raf=requestAnimationFrame(render);
 return {reset(){angle=-.23;tilt=.14;zoom=1},toggle(){auto=!auto;return auto},zoom(v){zoom=Math.max(.65,Math.min(1.6,zoom+v))},dispose(){cancelAnimationFrame(raf);ro.disconnect();canvas.removeEventListener('pointerdown',pointerDown);canvas.removeEventListener('pointermove',pointerMove);canvas.removeEventListener('pointerup',pointerUp);canvas.removeEventListener('pointercancel',pointerUp)}}
}
