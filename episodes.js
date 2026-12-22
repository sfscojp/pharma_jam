'use strict';
const CHAPTER_EPISODES=STORIES.map((s,i)=>({id:85+i,world:i+1,title:STAGES[i].topic,episode:s.title,prop:['花の看板','噴水','注文帳','星のランタン','花冠','招待状','光の庭','紙風船','平衡時計','鉱石標本','香りの手紙','合格への花束'][i],action:['unlock','sail','deliver','build','plant','read','festival','walk','clock','reveal','mirror','final'][i],ending:s.beats[2][1],chapter:true,beats:s.beats,child:i%2+1}));
const EPISODE_SECONDS=15;
function episodeBeat(l,p){
 if(l.chapter)return l.beats[Math.min(2,Math.floor(Math.min(.99999,p)*3))];
 const other=l.child===1?'ジョビーナ':'冴月',child=MOVIE_NAMES[l.child];
 return [[child,l.ask],['ジュゼフィーヌ',l.steps.at(-1)+'。'],[other,l.ending]][Math.min(2,Math.floor(Math.min(.99999,p)*3))];
}
const ease=x=>1-Math.pow(1-movieClamp(x),3);
const wave=x=>Math.sin(Math.PI*movieClamp(x));
function episodePositions(l,p,beat){
 const action=l.action,t=p*EPISODE_SECONDS,u=(p*3)%1,step=ease(u),b=wave(u);
 let x=[480,195,765],y=[430,430,430],a=[0,0,0],s=[1,1,1],pose=[0,0,0],f=l.child||1;
 // Each action has its own blocking and camera sequence, then unique timing for individual lesson.
 switch(action){
 case 'collect':case 'search': x=[500,180+130*step,760-140*b];y=[438,438-15*b,438];a=[0,-.10*b,.12*b];pose=[0,1,beat===2?1:0];break;
 case 'pour': x=[430,110,815-170*step];a=[-.10*b,0,.13*b];y[2]-=13*b;pose=[1,0,1];break;
 case 'sort': x=[480,175+80*step,780-80*step];a=[0,.08*b,-.08*b];pose=[0,beat%2,1];break;
 case 'plant': x=[555,165+85*step,710];y=[440,440+14*b,440-22*b];a=[-.035,.15*b,-.09*b];pose=[0,1,1];break;
 case 'weigh':case 'balance': x=[470,220,735];y=[436,436-25*b,436+12*b];a=[-.025,-.14*b,.12*b];pose=[1,0,1];break;
 case 'unlock': x=[305+100*step,105+80*step,750];y=[440,440,440-30*b];a=[.10*b,0,-.05*b];pose=[1,0,1];break;
 case 'reveal': x=[480,120+50*b,840-50*b];s=[1,.95,.95];y=[440,440-26*b,440-22*b];pose=[1,1,1];break;
 case 'weave': x=[480,210+65*b,750-65*b];a=[0,-.12*b,.12*b];pose=[0,1,1];break;
 case 'float': x=[490,170,760];y=[440,440-48*b,440-18*wave(Math.min(1,u*1.4))];a=[0,-.08*b,.08*b];pose=[0,1,1];break;
 case 'sail': x=[610-110*step,130+170*step,780-80*step];a=[0,-.1*b,.07*b];pose=[0,1,1];break;
 case 'ring': x=[430,230,760];y=[440,440-37*b,440];a=[0,.15*Math.sin(2*Math.PI*u),-.04];pose=[0,1,0];break;
 case 'build': x=[470,190+65*b,770-65*b];y=[440,440+10*b,440-10*b];a=[0,.07*b,-.09*b];pose=[1,1,1];break;
 case 'deliver': x=[540,95+320*step,885-180*step];s=[.97,.92+.08*step,.96];y=[440,440-12*b,440-12*b];pose=[1,1,0];break;
 case 'relay': x=[465,150+105*step,795-105*step];y=[440,440-31*b,440-31*wave(1-u)];a=[0,.06,-.10*b];pose=[0,1,1];break;
 case 'light': x=[500,175,770];y=[440,440-20*b,440-30*b];pose=[1,1,1];s=[1,1+.04*b,1+.05*b];break;
 case 'shelter': x=[470,265+65*step,690-65*step];s=[1.05,.84,.85];a=[0,-.09*b,.09*b];pose=[0,0,1];break;
 case 'clock': x=[550,210,800];a=[0,.12*Math.sin(u*6.28),-.12*Math.sin(u*6.28)];pose=[0,beat%2,(beat+1)%2];break;
 case 'festival':case 'final': x=[480,180+55*b,780-55*b];y=[440-12*b,440-46*b,440-53*b];a=[0,-.16*b,.17*b];pose=[1,1,1];break;
 case 'walk': x=[350+150*step,120+150*step,650+105*step];y=[440,440-12*Math.abs(Math.sin(u*11)),440-12*Math.abs(Math.sin(u*11+1))];pose=[beat%2,Math.floor(u*6)%2,Math.floor(u*6+1)%2];break;
 case 'mirror': x=[500,180+80*b,780-80*b];a=[0,.14*b,-.14*b];s=[1,.95,.95];pose=[0,1,1];break;
 case 'read': x=[470,245,690];y=[440,440+6*b,440+6*b];a=[0,.07*b,-.07*b];pose=[1,0,0];break;
 case 'measure': x=[430,190,800-90*step];a=[0,0,-.12*b];pose=[0,1,1];break;
 }
 const phase=(l.id%9)*.23,who=episodeBeat(l,p)[0],actor=MOVIE_NAMES.indexOf(who);
 for(let i=0;i<3;i++){x[i]+=Math.sin(t*.75+i+phase)*(3+l.id%8);y[i]-=2.8*Math.sin(t*2.05+i+phase);a[i]+=.013*Math.sin(t*2+i+phase);if(actor===i){s[i]*=1.035;pose[i]=1}}
 return {x,y,a,s,pose,actor};
}
function propDraw(g,l,x,y,p){
 const a=l.action,b=wave(p),size=58+20*b;g.save();g.translate(x,y);g.shadowColor='#38443445';g.shadowBlur=12;g.shadowOffsetY=5;
 const color=['#b46b88','#6b9d8c','#dbb875','#8c94bc','#c48b68','#91aa60'][l.id%6];
 g.fillStyle='#fff6df';g.beginPath();g.ellipse(0,40,73,13,0,0,Math.PI*2);g.fill();g.shadowBlur=0;
 g.strokeStyle=color;g.lineWidth=6;g.fillStyle=color;
 if(['weigh','balance'].includes(a)){g.beginPath();g.moveTo(0,31);g.lineTo(0,-49);g.moveTo(-55,-31);g.lineTo(55,-31);g.stroke();for(let i of [-1,1]){g.beginPath();g.moveTo(55*i,-31);g.lineTo(55*i-25,8);g.lineTo(55*i+25,8);g.closePath();g.fill()}}
 else if(['clock','ring'].includes(a)){g.beginPath();g.arc(0,-12,50,0,7);g.fill();g.fillStyle='#fff3d1';g.beginPath();g.arc(0,-12,42,0,7);g.fill();g.strokeStyle='#705341';g.lineWidth=4;for(let r of [p*Math.PI*4,p*Math.PI*1.6]){g.beginPath();g.moveTo(0,-12);g.lineTo(Math.sin(r)*32,-12-Math.cos(r)*32);g.stroke()}}
 else if(['float','sail','relay','light','festival','final'].includes(a)){for(let j=0;j<3+(l.id%3);j++){let angle=j*2.4+p*3,r=25+j*7;g.fillStyle=j%2?color:'#f5d275';g.beginPath();g.arc(Math.cos(angle)*r,-15+Math.sin(angle)*r-18*b,14+(j%3)*3,0,7);g.fill()}}
 else if(['build','sort','measure','weave'].includes(a)){for(let j=0;j<7;j++){let xx=(j-3)*17,yy=Math.sin(j*.9+p*5)*14-10;g.fillStyle=j%2?color:'#d1a75c';g.beginPath();g.arc(xx,yy,13,0,7);g.fill();if(j){g.beginPath();g.moveTo(xx-14,yy);g.lineTo(xx,yy);g.stroke()}}}
 else if(['plant'].includes(a)){g.strokeStyle='#527b54';g.beginPath();g.moveTo(0,35);g.lineTo(0,-38);g.stroke();for(let j=0;j<5;j++){g.fillStyle=color;g.beginPath();g.ellipse(Math.sin(j*1.26)*21,-38+Math.cos(j*1.26)*21,15,23,j*1.26,0,7);g.fill()}g.fillStyle='#f6d27f';g.beginPath();g.arc(0,-38,13,0,7);g.fill()}
 else if(['read','deliver','unlock','reveal','mirror'].includes(a)){g.rotate(-.12+.24*p);movieRect(g,-59,-57,118,91,10,color);movieRect(g,-52,-50,104,76,7,'#fff2d6');g.strokeStyle=color;g.lineWidth=3;for(let j=0;j<4;j++){g.beginPath();g.moveTo(-36,-33+j*16);g.lineTo(36-j*5,-33+j*16);g.stroke()}}
 else {g.strokeStyle=color;g.lineWidth=6;g.beginPath();g.moveTo(-27,-48);g.lineTo(-26,22);g.quadraticCurveTo(0,52,26,22);g.lineTo(27,-48);g.stroke();g.fillStyle=color+'bb';g.fillRect(-23,-12,46,37);if(a==='pour'){g.beginPath();g.arc(36,-42+60*p,8,0,7);g.fill()}}
 g.fillStyle='#fff9ec';movieRect(g,-81,49,162,33,7,'#fff9ecf4');g.textAlign='center';g.font=movieFont(17,'bold');g.fillStyle='#334d40';g.fillText(l.prop,0,71,153);g.restore();
}
function drawRewardScene(canvas,art,l,p){
 p=movieClamp(p);const W=canvas.width,H=canvas.height,g=canvas.getContext('2d'),beat=Math.min(2,Math.floor(p*3)),u=p*3-beat;
 const backgrounds=['garden','greenhouse','workshop','night'],bg=backgrounds[(l.world-1+Math.floor((l.id-1)%7/3)+(beat===2&&l.action==='deliver'?1:0))%4];
 const img=art[l.chapter?STORIES[l.world-1].bg:bg]||art.garden;
 g.save();g.setTransform(W/960,0,0,H/540,0,0);g.clearRect(0,0,960,540);g.fillStyle='#dce9d6';g.fillRect(0,0,960,540);
 const zoom=(beat===1?1.13:1.04)+.025*Math.sin(p*5+l.id);
 if(img)movieCover(g,img,0,0,960,540,zoom,.20*Math.sin(l.id*.8+p*5));
 let fog=g.createLinearGradient(0,0,0,540);fog.addColorStop(0,'#172a2550');fog.addColorStop(.60,'#22332200');fog.addColorStop(1,'#26352d90');g.fillStyle=fog;g.fillRect(0,0,960,540);
 const o=episodePositions(l,p,beat);let order=[0,1,2].sort((a,b)=>o.y[a]-o.y[b]);
 for(let i of order){let im=art['p'+i+'_'+o.pose[i]]||art['p'+i+'_0'];if(!im)continue;const h=[340,252,232][i]*o.s[i],w=h*im.width/im.height;
  g.fillStyle='#1728204d';g.beginPath();g.ellipse(o.x[i],o.y[i],w*.35,11,0,7);g.fill();
  g.save();g.translate(o.x[i],o.y[i]);g.rotate(o.a[i]);g.drawImage(im,-w/2,-h,w,h);g.restore();
 }
 // Scene-specific animated prop, unique object label and timing for all episodes.
 let px=l.action==='deliver'?180+570*ease(u):l.action==='relay'?200+560*ease(u):480+60*Math.sin(p*5+l.id),py=307-54*wave(u);
 if(['light','festival','final'].includes(l.action))py=130+70*wave(u);
 propDraw(g,l,px,py,u);
 if(['festival','final','light','reveal','plant','float'].includes(l.action))for(let j=0;j<19;j++){let x=(j*89+p*170*(1+j%3)+l.id*19)%980,y=(j*43+500-p*220*(1+j%2))%500;g.fillStyle=j%2?'#fff1b7b8':'#f6c1d3b5';g.beginPath();g.ellipse(x,y,3+j%4,2+j%3,p*5,0,7);g.fill()}
 movieRect(g,16,14,928,50,13,'#23372bcc');g.textAlign='left';g.fillStyle='#fff9ed';g.font=movieFont(23,'bold');g.fillText(l.episode,32,46,890);
 const [who,line]=episodeBeat(l,p);movieRect(g,16,445,928,82,14,'#26382be9');g.fillStyle='#e9d19e';g.font=movieFont(17,'bold');g.fillText(who,33,470);g.fillStyle='#fffdf5';g.font=movieFont(20,'bold');movieWrap(g,line,33,494,891,23,2);
 if(beat<2&&u>.96){g.fillStyle='rgba(250,243,224,'+((u-.96)*8)+')';g.fillRect(0,0,960,540)}
 g.restore();
}
// Chapter clips use independently directed reward episodes rather than old identical staging.
const v2StoryRenderer=drawMovieStory;
drawMovieStory=function(canvas,art,id,p,mode='story',mini=null){
 if(mode==='story')return drawRewardScene(canvas,art,CHAPTER_EPISODES[id-1],p);
 return v2StoryRenderer(canvas,art,id,p,mode,mini);
};
let episodeCancel=null;
function stopEpisode(){if(episodeCancel){episodeCancel();episodeCancel=null}stopSpeech()}
function openLessonEpisode(id,from='gallery'){
 const l=LESSONS[id-1];if(!l||!save.course[l.id]?.cleared)return;
 openModal('<section class="movie-panel"><div class="eyebrow">研究エピソード '+l.id+' / '+LESSONS.length+'</div><h2>'+E(l.episode)+'</h2><div class="movie-stage"><img id="episodePoster" src="'+FAMILY_IMAGE+'" alt="三人のキャラクター"><canvas id="episodeCanvas" width="960" height="540" hidden aria-label="'+E(l.episode)+'"></canvas><div id="episodeNative" hidden></div></div><div class="movie-caption" id="episodeCaption" aria-live="polite">'+E(episodeBeat(l,0).join('：'))+'</div><input type="range" id="episodeTimeline" min="0" max="100" value="0" step=".1" aria-label="再生位置"><div class="movie-controls"><button class="mini" id="episodePlay">Ⅱ 一時停止</button><button class="mini" data-course-action="episodeRead" data-lesson="'+l.id+'">🔊 セリフ</button>'+(typeof PHARMA_STANDALONE==='undefined'?'<button class="mini" id="episodeMP4">MP4で見る</button>':'')+'<button class="mini" data-action="cancelModal">閉じる</button></div><p id="episodeStatus" class="small">15秒のオリジナル短編。字幕つき。</p>'+(from==='lesson'?'<button class="primary big" data-course-action="nextLesson" data-lesson="'+l.id+'">'+(l.id%7===0?'章の3D実験へ':'次の研究へ')+' →</button>':'')+'</section>');
 changeMood('victory');
 const canvas=$('#episodeCanvas'),poster=$('#episodePoster'),caption=$('#episodeCaption'),bar=$('#episodeTimeline'),play=$('#episodePlay'),status=$('#episodeStatus'),nativeArea=$('#episodeNative');let raf=0,stopped=false,paused=false,elapsed=0,last=performance.now(),prev='',art=null,video=null,timer=null;
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;if(reduce)paused=true;
 function frame(now){if(stopped||!canvas.isConnected)return;const dt=now-last;last=now;if(!paused&&!video)elapsed=Math.min(EPISODE_SECONDS,elapsed+dt/1000);
  let p=video?Math.min(1,(video.currentTime||0)/EPISODE_SECONDS):elapsed/EPISODE_SECONDS;if(art&&!video)drawRewardScene(canvas,art,l,p);let beat=episodeBeat(l,p),str=beat.join('：');if(str!==prev){prev=str;caption.textContent=str;if(!paused&&!video)speakLine(beat[0],beat[1])}bar.value=p*100;play.textContent=video?'↩ アニメーションに戻る':elapsed===EPISODE_SECONDS?'↻ 再生':paused?'▶ 再生':'Ⅱ 一時停止';if(elapsed===EPISODE_SECONDS&&!video){paused=true;status.textContent='物語を達成しました。次の研究へ進めます。'}raf=requestAnimationFrame(frame);
 }
 function fallback(){stopSpeech();setNativeSound(null);clearTimeout(timer);if(video){video.pause();video.remove();video=null}nativeArea.hidden=true;canvas.hidden=false;elapsed=0;prev='';paused=false;last=performance.now();status.textContent='ゲーム内アニメーションに切り替えました。'}
 getMovieArt().then(a=>{if(stopped)return;art=a;if(a.p0_1||a.p0_0){poster.hidden=true;canvas.hidden=false}last=performance.now();raf=requestAnimationFrame(frame)});
 play.onclick=()=>{if(video){fallback();return}if(elapsed===EPISODE_SECONDS){elapsed=0;prev=''}paused=!paused;if(paused)stopSpeech();last=performance.now();if(!paused&&!reduce){prev='';let beat=episodeBeat(l,elapsed/EPISODE_SECONDS);speakLine(beat[0],beat[1]);prev=beat.join('：')}if(!paused&&reduce){elapsed=Math.min(EPISODE_SECONDS,elapsed+EPISODE_SECONDS/3);paused=true}};
 bar.oninput=()=>{if(video)fallback();paused=true;elapsed=Number(bar.value)/100*EPISODE_SECONDS;stopSpeech()};
 const mp4=$('#episodeMP4');if(mp4)mp4.onclick=()=>{if(video)return;paused=true;stopSpeech();const v=document.createElement('video');video=v;setNativeSound(v);v.controls=true;v.playsInline=true;v.preload='auto';v.src='./assets/episodes/ep-'+String(l.id).padStart(2,'0')+'.mp4';nativeArea.hidden=false;nativeArea.appendChild(v);status.textContent='MP4読み込み中…';let ready=false;v.onloadeddata=()=>{if(stopped||video!==v)return;ready=true;clearTimeout(timer);canvas.hidden=true;status.textContent='MP4再生。字幕入り。'};v.onerror=fallback;bindNativeNarration(v,t=>episodeBeat(l,Math.min(1,t/EPISODE_SECONDS)));timer=setTimeout(()=>{if(!ready)fallback()},4500);v.play().catch(()=>{status.textContent='動画の▶再生ボタンを押してください。'})};
 episodeCancel=()=>{stopped=true;cancelAnimationFrame(raf);clearTimeout(timer);if(video){video.pause();video.removeAttribute('src');video.load()}setNativeSound(null);changeMood('study')};
 window.currentEpisode=()=>episodeBeat(l,video?Math.min(1,(video.currentTime||0)/EPISODE_SECONDS):elapsed/EPISODE_SECONDS);
}
