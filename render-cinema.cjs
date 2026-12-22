const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('fs'),path=require('path'),vm=require('vm'),{spawn}=require('child_process');
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({console,Math});for(const f of ['data.js','visual.js','cinema-core.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});vm.runInContext('this.story=drawMovieStory;this.chem=drawMovieChem;',ctx);
const FPS=12,W=640,H=360;const only=(process.argv[2]||'all');const part=Number(process.argv[3]||0),parts=Number(process.argv[4]||1);
(async()=>{
 const art={};for(const f of fs.readdirSync(path.join(root,'assets','cinema'))){art[f.replace(/\.(png|jpg)$/,'')]=await loadImage(path.join(root,'assets','cinema',f))}
 const tasks=[];for(let id=1;id<=12;id++)for(let mode of ['story','chem'])if(only==='all'||mode===only)tasks.push({id,mode});
 for(const [i,{id,mode}] of tasks.entries()){
  if(i%parts!==part)continue;
  const canvas=createCanvas(W,H),mini=createCanvas(960,450),frames=(mode==='story'?12:9)*FPS;
  const name=mode+'-'+String(id).padStart(2,'0')+'.mp4',out=path.join(root,'assets','movies',name);
  const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-framerate',String(FPS),'-i','pipe:0','-c:v','libx264','-threads','1','-preset','veryfast','-crf','23','-profile:v','baseline','-level','3.0','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
  const done=new Promise((resolve,reject)=>ff.on('close',code=>code===0?resolve():reject(Error('ffmpeg exit '+code))));ff.stdin.on('error',()=>{});
  for(let j=0;j<frames;j++){let p=j/(frames-1);if(mode==='story')ctx.story(canvas,art,id,p,'story',mini);else ctx.chem(canvas,id,p,mini);
   if(id===1&&mode==='story'&&j===55)fs.writeFileSync(path.join(root,'tests','cinema-frame.png'),canvas.toBuffer('image/png'));
   if(id===6&&mode==='chem'&&j===55)fs.writeFileSync(path.join(root,'tests','chem-frame.png'),canvas.toBuffer('image/png'));
   let data=canvas.data();if(!ff.stdin.write(data))await new Promise(resolve=>ff.stdin.once('drain',resolve));
  }
  ff.stdin.end();await done;console.log(name,fs.statSync(out).size);
 }
})().catch(e=>{console.error(e);process.exit(1)})
