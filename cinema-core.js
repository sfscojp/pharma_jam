'use strict';
// PHARMA JAM cinematic director: scripted story, 2.5D sprite acting, camera moves and science models.
// The same frame renderer is used for local MP4 generation and live, codec-independent playback.
const STORIES=[
{title:'花薬堂の扉が開く',bg:'garden',fx:'petal',discover:'花も原子からできているんだね！',beats:[['冴月','ママ、花びらの中にも原子がいるんだね！'],['ジュゼフィーヌ','そう。陽子の数が、元素の名前を決めるのよ。'],['ジョビーナ','じゃあ、明日は雨のしずくを探そう！']]},
{title:'雨上がりの宝物',bg:'greenhouse',fx:'rain',discover:'酸素1つと水素2つ。水分子、完成！',beats:[['ジョビーナ','見て！ 透明な水の中に、こんな形があるんだ！'],['ジュゼフィーヌ','水分子は折れ線形。形が性質につながるのね。'],['冴月','噴水ができたら、みんなで庭を巡ろう！']]},
{title:'ちいさな天秤、大きな夢',bg:'workshop',fx:'gold',discover:'質量から、見えない粒の数を考えられた！',beats:[['ジュゼフィーヌ','精密天秤が届いたわ。物質量は質量÷モル質量。'],['冴月','小さすぎて見えない粒を、数えられるんだね。'],['ジョビーナ','次は分子を組み替えて、星を作ろう！']]},
{title:'星のかけらを集めて',bg:'workshop',fx:'star',discover:'反応前後、HとOの原子数がぴったり一致！',beats:[['冴月','原子の色玉、反応しても同じ数だね！'],['ジュゼフィーヌ','反応式の係数をそろえれば、物質量の比も分かるわ。'],['ジョビーナ','研究のランタンが、ひとつ増えたよ！']]},
{title:'紫陽花の庭の新しい道',bg:'garden',fx:'flower',discover:'同じ溶質を広い溶液に入れると、濃度が低くなるね。',beats:[['ジョビーナ','紫の花、きれい！ 今日の研究を覚えたいな。'],['ジュゼフィーヌ','溶質の量は同じでも、体積が増えると濃度は下がるの。'],['冴月','次は滴を数えて、研究会に結果を届けよう！']]},
{title:'研究会への小さな招待状',bg:'greenhouse',fx:'rain',discover:'酸と塩基がちょうど中和した！',beats:[['ジュゼフィーヌ','滴定で当量点を見つけたわ。結果を研究会に届けましょう。'],['冴月','濃度と体積を使えば、物質量が分かるんだね。'],['ジョビーナ','研究会の帰りに夜の庭を見たいな。']]},
{title:'はじめて光る夜庭',bg:'night',fx:'light',discover:'電子は亜鉛から銅へ。庭に灯りがともった！',beats:[['冴月','わあ、庭のランタンが光った！'],['ジュゼフィーヌ','電子の移動が電流につながる。酸化と還元の組合せね。'],['ジョビーナ','明日の風船も、きっと何か秘密があるよ。']]},
{title:'風の旅人たち',bg:'greenhouse',fx:'wind',discover:'体積が半分なら、圧力は2倍！',beats:[['ジョビーナ','風船の中の粒、飛び回っているみたい！'],['ジュゼフィーヌ','温度と量が一定なら、圧力と体積は反比例するの。'],['冴月','次は、変わらないように見える反応の謎だね。']]},
{title:'動き続ける平衡の時計',bg:'workshop',fx:'clock',discover:'圧力を変えると、平衡組成が移動する。',beats:[['ジュゼフィーヌ','正反応と逆反応は、平衡でも進んでいるの。'],['冴月','見かけは同じでも、ずっと動いているんだ！'],['ジョビーナ','平衡時計が完成！ 次は白い結晶を探そう。']]},
{title:'雪の結晶の展示会',bg:'garden',fx:'snow',discover:'Ag⁺とCl⁻が組み合わさり、白い沈殿ができた。',beats:[['冴月','結晶の図鑑に、新しいページが増えたよ！'],['ジュゼフィーヌ','難溶性の塩は沈殿する。イオンの組合せを調べられるわ。'],['ジョビーナ','花の香りには、どんな分子がいるのかな？']]},
{title:'香りを届ける手紙',bg:'workshop',fx:'flower',discover:'同じ分子式でも、構造によって性質が変わる！',beats:[['ジョビーナ','花香図鑑、できた！ ママの研究はすてきね。'],['ジュゼフィーヌ','官能基が違えば、性質も変わる。有機化学が見えてきたわ。'],['冴月','あと一つ。長い分子の鎖を調べよう！']]},
{title:'三人で歩く、薬学への道',bg:'night',fx:'final',discover:'繰り返し単位がつながり、高分子の鎖ができた！',beats:[['ジュゼフィーヌ','原子から高分子まで、少しずつ理解してきたわ。'],['冴月','ママが頑張った研究、ぜんぶ図鑑に残っているよ！'],['ジョビーナ','次は大学入試。ずっと、応援しているからね！']]}
];
const STORY_TARGETS=[{p:8,n:8,e:8},{h:2,o:1},{mol:2},{a:2,b:1,c:2},{v:.5},{b:20},{neg:'Zn',pos:'Cu'},{v:1},{p:2},{cation:'Ag⁺',anion:'Cl⁻'},{type:'エタノール'},{n:4}];
const CHEM_CAPTIONS=[
['原子核を作る。陽子数が原子番号。','中性子を加える。質量数＝陽子＋中性子。','電子数＝陽子数のとき、中性の原子。'],
['酸素原子と水素原子を用意。','共有結合で2個のHをつなぐ。','水分子は折れ線形：約104.5°。'],
['1 molは約6.02×10²³個の粒子。','水1 molの質量は18 g。','36 g ÷ 18 g/mol ＝ 2 mol。'],
['反応式の係数で原子の数を比較。','まず酸素数をそろえ、H₂Oを2に。','水素数もそろう：2H₂＋O₂→2H₂O。'],
['溶質の量は0.05 molで一定。','溶液体積0.50 Lでは0.10 mol/L。','体積1.00 Lでは0.05 mol/L。'],
['強酸の水溶液に強塩基を加える。','酸2.0 mmolと塩基2.0 mmolで当量点。','さらに塩基を加えると塩基性になる。'],
['Zn電極とCu電極を仮想的に観察。','亜鉛が酸化され電子を放出。','電子は外部回路をZnからCuへ移動する。'],
['温度と物質量は一定、体積2 L。','ピストンを押すと体積が小さくなる。','体積1 Lでは圧力は2 atm。'],
['正逆反応はどちらも進む。','圧力を高くする（温度一定）。','気体分子数の少ない生成物側へ移動。'],
['イオンが水溶液中に分散。','陽イオンAg⁺と陰イオンCl⁻を選ぶ。','難溶性AgClが白色沈殿となる。'],
['エタン：炭素の骨格を観察。','エタノール：ヒドロキシ基を確認。','同じ分子式でも結合関係が変われば異性体。'],
['エチレンの繰り返し単位を観察。','単量体がつながり鎖が伸びていく。','繰り返し単位から高分子の構造を考える。']
];
const movieClamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
function movieState(id,p){
 p=movieClamp(p);const k=Math.min(2,Math.floor(p*3));
 switch(id){
 case 1:return {p:k===0?Math.max(1,Math.round(1+p*21)):8,n:k===0?0:k===1?Math.round((p-1/3)*24):8,e:k<2?1:Math.min(8,1+Math.round((p-2/3)*21))};
 case 2:return {o:p<.12?0:1,h:p<.35?0:p<.57?1:2};
 case 3:return {mol:p<.17?.5:p<.45?1:p<.7?1.5:2};
 case 4:return p<.34?{a:1,b:1,c:1}:p<.67?{a:1,b:1,c:2}:{a:2,b:1,c:2};
 case 5:return {v:p<.34?.25:p<.67?.5:1};
 case 6:return {b:Math.round(p*20)*2};
 case 7:return p<.25?{neg:'Cu',pos:'Zn'}:{neg:'Zn',pos:'Cu'};
 case 8:return {v:2-p};
 case 9:return {p:p<.44?1:2};
 case 10:return p<.4?{cation:'Na⁺',anion:'NO₃⁻'}:p<.67?{cation:'Ag⁺',anion:'NO₃⁻'}:{cation:'Ag⁺',anion:'Cl⁻'};
 case 11:return {type:p<.33?'エタン':p<.67?'エタノール':'ジメチルエーテル'};
 case 12:return {n:Math.min(4,1+Math.floor(p*4))};
 default:return STORY_TARGETS[id-1];
 }
}
function movieBeat(id,mode,p){const s=STORIES[id-1];if(mode==='discovery')return [STAGES[id-1].character,s.discover];if(mode==='chem')return ['化学ノート',CHEM_CAPTIONS[id-1][Math.min(2,Math.floor(movieClamp(p)*3))]];return s.beats[Math.min(2,Math.floor(movieClamp(p)*3))]}
const MOVIE_NAMES=['ジュゼフィーヌ','冴月','ジョビーナ'];
function movieFont(size,weight='normal'){return weight+' '+size+'px "Noto Sans CJK JP","Hiragino Sans","Yu Gothic",sans-serif'}
function movieWrap(ctx,str,x,y,maxWidth,lineHeight,maxLines=3){let line='',lines=[];for(let ch of String(str)){if(ctx.measureText(line+ch).width>maxWidth&&line){lines.push(line);line=ch}else line+=ch}if(line)lines.push(line);lines.slice(0,maxLines).forEach((l,i)=>ctx.fillText(l,x,y+i*lineHeight));return lines.length}
function movieRect(g,x,y,w,h,r,fill){g.fillStyle=fill;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()}
function movieCover(g,img,x,y,w,h,zoom=1,pan=0){if(!img)return;let f=Math.max(w/img.width,h/img.height)*zoom,iw=img.width*f,ih=img.height*f;g.drawImage(img,x+(w-iw)*(.5+pan),y+(h-ih)/2,iw,ih)}
function drawMovieStory(canvas,art,id,p,mode='story',mini=null){
 const W=canvas.width,H=canvas.height,g=canvas.getContext('2d'),s=STORIES[id-1],duration=mode==='home'?10:mode==='discovery'?5:12,t=p*duration;
 p=mode==='home'?(p%1+1)%1:movieClamp(p);
 g.save();g.setTransform(W/960,0,0,H/540,0,0);g.clearRect(0,0,960,540);
 let bg=art[s.bg]||art.workshop||art.garden;
 g.fillStyle='#d9ead5';g.fillRect(0,0,960,540);
 if(bg)movieCover(g,bg,0,0,960,540,1.06+.025*Math.sin(t*.45),.28*Math.sin(t*.26));
 let grd=g.createLinearGradient(0,0,0,540);grd.addColorStop(0,'#17282033');grd.addColorStop(.43,'#ffffff00');grd.addColorStop(1,'#27332e66');g.fillStyle=grd;g.fillRect(0,0,960,540);
 const [speaker,line]=movieBeat(id,mode,p),talker=MOVIE_NAMES.indexOf(speaker);
 let enter=mode==='home'?1:Math.min(1,t/.9),eased=1-Math.pow(1-enter,3);
 for(let i=0;i<3;i++){
  const focus=talker===i,home=mode==='home',jump=home?2.3:focus?13:3.5,angle=Math.sin(t*2.3+i*.9)*(focus?.035:.012);
  const pose=home?Math.floor(t/3+i)%2:mode==='discovery'?1:Math.floor(t/2.2+i*.7)%2;
  const img=art['p'+i+'_'+pose]||art['p'+i+'_1']||art['p'+i+'_0'];if(!img)continue;
  const baseH=[354,268,247][i]*(focus&&!home?1.035:1),h=baseH*(1+.01*Math.sin(t*3+i)),w=h*img.width/img.height;
  const x=[185,470,752][i]+(1-eased)*[-140,0,140][i]+Math.sin(t*.95+i)*9+(focus&&!home?8:0),foot=mode==='home'?489:448,y=foot-Math.abs(Math.sin(t*(focus?2.6:1.9)+i))*jump;
  g.fillStyle='#22332842';g.beginPath();g.ellipse(x,foot-3,w*.32,10,0,0,Math.PI*2);g.fill();
  g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha=eased;g.drawImage(img,-w/2,-h,w,h);g.restore();
  if(focus&&!home){g.font=movieFont(28,'bold');g.textAlign='center';g.fillStyle='#fff4a8';g.fillText('✦',x+w*.35,y-h+20)}
 }
 // A small stream of moving petals, fireflies, stars or water drops.
 for(let i=0;i<28;i++){
  let x=((i*107.35+t*(17+i%5*7))%1060+1060)%1060-50,y=((i*47.7+t*(s.fx==='rain'?67:22+i%3*6))%600+600)%600-30;
  let r=2.5+(i%4)*1.2,a=.35+.25*Math.sin(t*3+i);
  g.save();g.globalAlpha=movieClamp(a);g.translate(x,y);g.rotate(t*.8+i);
  if(['petal','flower','final'].includes(s.fx)){g.fillStyle=i%2?'#fad1db':'#fff0c4';g.beginPath();g.ellipse(0,0,r*1.5,r*.7,0,0,Math.PI*2);g.fill()}
  else if(s.fx==='rain'){g.fillStyle='#d8f6ff';g.fillRect(-1,-r*2,2,r*5)}
  else if(s.fx==='snow'){g.fillStyle='#ffffff';g.beginPath();g.arc(0,0,r*.8,0,Math.PI*2);g.fill()}
  else {g.fillStyle=['light','star','gold','clock','final'].includes(s.fx)?'#ffe99c':'#f6fff3';g.beginPath();g.moveTo(0,-r*1.5);g.lineTo(r*.45,-r*.45);g.lineTo(r*1.5,0);g.lineTo(r*.45,r*.45);g.lineTo(0,r*1.5);g.lineTo(-r*.45,r*.45);g.lineTo(-r*1.5,0);g.lineTo(-r*.45,-r*.45);g.closePath();g.fill()}
  g.restore()
 }
 if(mode!=='home'){
  // Visual science token previews the actual lab model, not a decorative mystery icon.
  if(mini){mini.width=210;mini.height=150;drawScene(mini,STAGES[id-1],STORY_TARGETS[id-1],{angle:t*.3,tilt:.13,time:t,zoom:1.0,thumb:true});movieRect(g,742,12,202,134,13,'#fff8efec');g.save();g.beginPath();if(g.roundRect)g.roundRect(747,17,192,124,9);else g.rect(747,17,192,124);g.clip();g.drawImage(mini,747,17,192,124);g.restore()}
  movieRect(g,20,15,mode==='discovery'?250:255,39,11,'#263a32c7');g.textAlign='left';g.textBaseline='alphabetic';g.font=movieFont(20,'bold');g.fillStyle='#fff9ed';g.fillText(mode==='discovery'?'実験成功！':'第'+id+'章　ストーリー',34,42);
  movieRect(g,16,451,928,76,15,'#182c26e6');g.font=movieFont(18,'bold');g.fillStyle='#e9dda4';g.fillText(speaker,34,475);
  g.font=movieFont(21,'bold');g.fillStyle='#fffdf4';movieWrap(g,line,34,498,894,23,2)
 }else{
  movieRect(g,17,16,222,34,10,'#22382fba');g.font=movieFont(17,'bold');g.textAlign='left';g.fillStyle='#fff9e9';g.fillText('花薬堂の庭',30,39);
 }
 g.restore();
}
function drawMovieChem(canvas,id,p,mini){
 p=movieClamp(p);const W=canvas.width,H=canvas.height,g=canvas.getContext('2d'),stage=STAGES[id-1],state=movieState(id,p);
 mini.width=960;mini.height=450;drawScene(mini,stage,state,{angle:-.28+Math.sin(p*Math.PI)*.55,tilt:.13,time:p*9,zoom:1.13});
 g.save();g.setTransform(W/960,0,0,H/540,0,0);g.fillStyle='#f2f2e6';g.fillRect(0,0,960,540);g.drawImage(mini,0,45,960,410);
 movieRect(g,18,14,924,47,11,'#fefaf0');g.fillStyle='#345441';g.textAlign='left';g.font=movieFont(24,'bold');g.fillText('第'+id+'章　'+stage.topic,32,45);
 const read=stage.read(state).join(' / ').replace(/[₀₁₂₃₄₅₆₇₈₉]/g,c=>String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c))).replace(/⁻/g,'-').replace(/⁺/g,'+');
 movieRect(g,18,417,924,105,13,'#203d32eb');g.font=movieFont(20,'bold');g.fillStyle='#e7db9e';movieWrap(g,read,32,447,890,24,1);g.font=movieFont(22,'bold');g.fillStyle='#fffaf2';movieWrap(g,movieBeat(id,'chem',p)[1],32,482,890,25,2);g.restore();
}
// Browser implementation: all three animation formats are rendered live even if MP4 fails.
let movieArtPromise=null;
function getMovieArt(){
 if(!movieArtPromise)movieArtPromise=Promise.all(Object.entries(CINEMA_ART).map(([key,src])=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve([key,im]);im.onerror=()=>resolve([key,null]);im.src=src}))).then(entries=>Object.fromEntries(entries));
 return movieArtPromise;
}
let homeMovieCancel=null;
function mountHomeMovie(id){
 const canvas=document.getElementById('homeMovie');if(!canvas)return;let stopped=false,raf=0,art=null,start=performance.now();
 const poster=document.getElementById('homePoster');
 getMovieArt().then(a=>{if(stopped||!canvas.isConnected)return;art=a;if(!a.p0_1&&!a.p0_0)return;
 canvas.hidden=false;if(poster)poster.hidden=true;
 let last=-Infinity;const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;function frame(now){if(stopped||!canvas.isConnected)return;if(now-last>30){drawMovieStory(canvas,art,id,((now-start)/1000%10)/10,'home');last=now}if(!reduce)raf=requestAnimationFrame(frame)}raf=requestAnimationFrame(frame)});
 homeMovieCancel=()=>{stopped=true;cancelAnimationFrame(raf)};
}
let cinemaController=null;
function stopCinema(){if(cinemaController){cinemaController.stop();cinemaController=null}}
function attachMoviePlayer(id,mode){
 stopCinema();
 const canvas=document.getElementById('movieCanvas'),poster=document.getElementById('moviePoster'),caption=document.getElementById('movieCaption'),bar=document.getElementById('movieProgress'),play=document.getElementById('moviePlay'),nativeBtn=document.getElementById('nativeMovie'),nativeArea=document.getElementById('nativeArea'),status=document.getElementById('movieStatus');if(!canvas||!caption||!bar||!play)return;
 const dur=mode==='story'?15:mode==='discovery'?5:9,mini=document.createElement('canvas');let alive=true,paused=false,elapsed=0,last=performance.now(),raf=0,videoEl=null,timer=null,art=null;
 const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let lastP=-1,lastBeat='',lastRender=-Infinity;function draw(now){if(!alive||!canvas.isConnected)return;if(!paused&&!reduced)elapsed=Math.min(dur,elapsed+(now-last)/1000);last=now;let p=videoEl?Math.min(1,(videoEl.currentTime||0)/dur):elapsed/dur;
  if(p!==lastP&&(lastP<0||paused||now-lastRender>=30||p===1)){if(mode==='chem')drawMovieChem(canvas,id,p,mini);else if(art)drawMovieStory(canvas,art,id,p,mode,mini);lastP=p;lastRender=now}
  let [who,line]=movieBeat(id,mode,p);if(lastBeat!==who+'：'+line){lastBeat=who+'：'+line;caption.textContent=lastBeat;if(typeof speakLine==='function'&&!paused&&!videoEl&&mode!=='chem')speakLine(who,line)}bar.value=p*100;play.textContent=videoEl?'↩ ゲーム内映像に戻る':elapsed>=dur?'↻ もう一度':paused||reduced?'▶ 再生':'Ⅱ 一時停止';if(elapsed>=dur&&!videoEl){paused=true;status.textContent='映像終了。次へ進めます。'}
  raf=requestAnimationFrame(draw)
 }
 function fallback(message){if(typeof stopSpeech==='function')stopSpeech();if(typeof setNativeSound==='function')setNativeSound(null);if(timer)clearTimeout(timer);if(videoEl){videoEl.pause();videoEl.remove();videoEl=null}nativeArea.hidden=true;canvas.hidden=false;lastP=-1;lastBeat='';elapsed=0;paused=false;last=performance.now();status.textContent=message||'ゲーム内アニメーションを再生中。動画形式に依存しません。'}
 getMovieArt().then(a=>{if(!alive)return;art=a;lastP=-1;last=performance.now();if(poster)poster.hidden=true;if(!videoEl)canvas.hidden=false;if(!raf)raf=requestAnimationFrame(draw)});
 // Chemistry playback must not wait for artwork, which is unrelated to the 3D models.
 if(mode==='chem'){art={};if(poster)poster.hidden=true;canvas.hidden=false;drawMovieChem(canvas,id,0,mini);last=performance.now();if(!raf)raf=requestAnimationFrame(draw)}
 play.addEventListener('click',()=>{if(videoEl){fallback();return}if(elapsed>=dur){elapsed=0;paused=false;last=performance.now()}else if(reduced){elapsed=Math.min(dur,elapsed+dur/3);paused=true;last=performance.now()}else paused=!paused;if(paused){if(typeof stopSpeech==='function')stopSpeech()}else{lastBeat='';if(mode!=='chem'&&typeof speakLine==='function'){let b=movieBeat(id,mode,elapsed/dur);speakLine(b[0],b[1]);lastBeat=b.join('：')}}});
 bar.addEventListener('input',()=>{if(videoEl)fallback();elapsed=Number(bar.value)/100*dur;paused=true;if(typeof stopSpeech==='function')stopSpeech()});
 if(nativeBtn){nativeBtn.addEventListener('click',()=>{
  if(mode==='discovery')return;
  let filename=(mode==='chem'?'chem-':'story-')+String(id).padStart(2,'0')+'.mp4';if(videoEl)return;
  paused=true;let v=document.createElement('video');v.controls=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.preload='auto';v.src='./assets/movies/'+filename;videoEl=v;if(typeof setNativeSound==='function')setNativeSound(v);nativeArea.hidden=false;nativeArea.appendChild(v);status.textContent='MP4を読み込み中…';
  let ready=false;const fail=()=>fallback('MP4を再生できなかったため、同じ内容のゲーム内アニメーションに切り替えました。');
  v.addEventListener('loadeddata',()=>{if(!alive||v!==videoEl)return;ready=true;clearTimeout(timer);canvas.hidden=true;status.textContent='MP4動画。再生を押して視聴できます。'});
  if(mode==='story'&&typeof bindNativeNarration==='function')bindNativeNarration(v,t=>movieBeat(id,mode,Math.min(1,t/dur)));v.addEventListener('error',fail);v.addEventListener('stalled',()=>{if(!ready)fail()});v.addEventListener('ended',()=>{status.textContent='映像終了。次へ進めます。'});
  timer=setTimeout(()=>{if(!ready)fail()},5500);v.load();let promise=v.play();if(promise)promise.catch(()=>{status.textContent='動画の▶再生ボタンを押してください。'});
 })}
 cinemaController={stop(){alive=false;cancelAnimationFrame(raf);clearTimeout(timer);if(videoEl){videoEl.pause();videoEl.removeAttribute('src');videoEl.load();videoEl=null}if(typeof setNativeSound==='function')setNativeSound(null)}};
}
