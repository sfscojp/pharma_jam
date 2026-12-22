const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..');let checks=0;function check(x,m){assert.ok(x,m);checks++}
class Element{
 constructor(){this.events={};this.hidden=false;this.textContent='';this.value=0;this.isConnected=true;this.children=[]}
 addEventListener(n,f){this.events[n]=f}click(){this.events.click?.()}emit(n){this.events[n]?.()}appendChild(v){this.children.push(v);v.parent=this}remove(){this.parent.children=this.parent.children.filter(x=>x!==this)}pause(){}load(){}setAttribute(){}removeAttribute(){}play(){return Promise.resolve()}
}
(async()=>{
 const art={};for(const f of fs.readdirSync(path.join(root,'assets','cinema'))){art[f.replace(/\.(png|jpg)$/,'')]=await loadImage(path.join(root,'assets','cinema',f))}
 const elements={};for(const k of ['movieCaption','movieProgress','moviePlay','nativeMovie','nativeArea','movieStatus','moviePoster'])elements[k]=new Element();
 elements.movieCanvas=createCanvas(640,360);elements.movieCanvas.isConnected=true;elements.movieCanvas.hidden=true;
 let frames=[],now=0;
 const ctx=vm.createContext({console,Math,document:{getElementById:k=>elements[k],createElement:k=>k==='canvas'?createCanvas(960,450):new Element()},window:{matchMedia:()=>({matches:false})},performance:{now:()=>now},requestAnimationFrame:f=>{frames.push(f);return frames.length},cancelAnimationFrame(){},setTimeout,clearTimeout});
 for(const f of ['data.js','visual.js','art.js','cinema-core.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
 ctx.art=art;ctx.sc=createCanvas(640,360);ctx.mini=createCanvas(960,450);
 const run=s=>vm.runInContext(s,ctx);
 for(let i=1;i<=12;i++){
  for(let mode of ['story','discovery','chem']){
   let prev=null;
   for(let p of [.12,.48,.86]){run(mode==='chem'?'drawMovieChem(sc,'+i+','+p+',mini)':'drawMovieStory(sc,art,'+i+','+p+',"'+mode+'",mini)');let data=ctx.sc.toBuffer('image/png');check(data.length>3000,'frame visible '+i+' '+mode+' '+p);if(prev)check(!data.equals(prev),'motion '+i+' '+mode);prev=data}
  }
  check(fs.statSync(path.join(root,'assets','movies','story-'+String(i).padStart(2,'0')+'.mp4')).size>10000,'story MP4 '+i);
  check(fs.statSync(path.join(root,'assets','movies','chem-'+String(i).padStart(2,'0')+'.mp4')).size>10000,'chem MP4 '+i);
 }
 run('movieArtPromise=Promise.resolve(art);attachMoviePlayer(1,"story")');await Promise.resolve();await Promise.resolve();
 // Advance mock requestAnimationFrame manually after image loading.
 const tick=ms=>{now=ms;const callbacks=frames.splice(0);callbacks.forEach(cb=>cb(now))};
 tick(1000);check(elements.moviePoster.hidden,'poster replaced by canvas');check(!elements.movieCanvas.hidden,'canvas visible');
 tick(4500);check(elements.movieCaption.textContent.includes('ジュゼフィーヌ'),'next dialogue');elements.moviePlay.click();let progress=elements.movieProgress.value;tick(6000);check(elements.movieProgress.value===progress,'pause works');elements.moviePlay.click();tick(7200);check(elements.movieProgress.value>progress,'resume works');elements.movieProgress.value=80;elements.movieProgress.emit('input');tick(7300);check(Math.abs(elements.movieProgress.value-80)<0.001,'seek works');
 elements.nativeMovie.click();let v=elements.nativeArea.children[0];check(v.src.endsWith('story-01.mp4'),'correct MP4 path');v.emit('error');check(elements.nativeArea.hidden&&!elements.movieCanvas.hidden,'MP4 error falls back to live canvas');check(elements.movieStatus.textContent.includes('切り替えました'),'fallback visible status');
 run('stopCinema()');console.log('PASS '+checks+' cinema checks (real rendered frames/motion, 24 MP4 files, mocked playback/seek/fallback).');
})().catch(e=>{console.error(e);process.exit(1)})
