const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('fs'),path=require('path'),vm=require('vm'),{spawn}=require('child_process');
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({console,Math});for(const f of ['data.js','course-data.js','visual.js','cinema-core.js','episodes.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});vm.runInContext('this.render=drawRewardScene;this.lessons=LESSONS;this.chapters=CHAPTER_EPISODES;',ctx);
const FPS=8,W=480,H=270,part=Number(process.argv[2]||0),parts=Number(process.argv[3]||1);
(async()=>{const art={};for(const f of fs.readdirSync(path.join(root,'assets','cinema'))){art[f.replace(/\.(png|jpg)$/,'')]=await loadImage(path.join(root,'assets','cinema',f))}
 const tasks=[...ctx.lessons,...ctx.chapters];
 for(const [i,l] of tasks.entries()){if(i%parts!==part)continue;
 const out=l.chapter?'assets/movies/story-'+String(l.world).padStart(2,'0')+'.mp4':'assets/episodes/ep-'+String(l.id).padStart(2,'0')+'.mp4',canvas=createCanvas(W,H),frames=FPS*15;
 const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-framerate',String(FPS),'-i','pipe:0','-i',path.join(root,'assets/audio',l.world===7||l.world===12?'night.wav':'victory.wav'),'-c:v','libx264','-threads','1','-preset','ultrafast','-crf','29','-profile:v','baseline','-pix_fmt','yuv420p','-c:a','aac','-b:a','48k','-shortest','-movflags','+faststart',path.join(root,out)],{stdio:['pipe','inherit','inherit']});
 const done=new Promise((r,j)=>ff.on('close',c=>c===0?r():j(Error('ffmpeg '+c))));ff.stdin.on('error',()=>{});
 for(let j=0;j<frames;j++){ctx.render(canvas,art,l,j/(frames-1));if(!ff.stdin.write(canvas.data()))await new Promise(r=>ff.stdin.once('drain',r))}
 ff.stdin.end();await done;console.log(out,fs.statSync(path.join(root,out)).size);
 }
})().catch(e=>{console.error(e);process.exit(1)})
