'use strict';
// Original synthesized music, no audio network requests. iOS requires a user gesture.
let soundSettings={enabled:false,bgm:true,sfx:true,voice:true,volume:.45};
try{soundSettings={...soundSettings,...JSON.parse(localStorage.getItem('pharma-sound-v3')||'{}')}}catch{}
let ac=null,musicGain=null,musicTimer=null,musicNext=0,musicIndex=0,musicMood='garden',voiceToken=0,nativeSound=false;
const SCORES={
 garden:{bpm:80,scale:[0,2,4,7,9,12],root:60,notes:[0,2,4,2,1,3,4,3,2,4,5,4,3,1,2,0,4,3,2,1,0,2,3,4,5,4,2,3,1,2,1,0],bass:[0,3,2,1]},
 study:{bpm:89,scale:[0,2,5,7,9,12],root:57,notes:[0,1,3,4,3,2,1,0,2,3,5,4,3,2,0,1,2,4,3,1,0,2,3,5,4,2,3,1,2,0,1,0],bass:[0,2,3,1]},
 night:{bpm:63,scale:[0,2,3,7,10,12],root:55,notes:[0,2,3,2,4,3,1,2,0,1,2,5,4,3,2,1,2,4,3,2,1,0,1,3,4,5,3,2,1,2,1,0],bass:[0,2,4,3]},
 victory:{bpm:104,scale:[0,2,4,7,9,12],root:62,notes:[0,2,3,5,4,3,4,5,1,2,4,3,2,4,5,5,0,3,4,5,4,3,2,4,0,2,4,5,3,4,2,0],bass:[0,3,4,2]}
};
function soundStore(){try{localStorage.setItem('pharma-sound-v3',JSON.stringify(soundSettings))}catch{}}
function setupAudio(){
 if(!soundSettings.enabled)return false;
 try{
  if(!ac){let C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ac=new C();musicGain=ac.createGain();musicGain.gain.value=0;musicGain.connect(ac.destination)}
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  updateSoundGain();
  if(!musicTimer){musicNext=ac.currentTime+.08;musicTimer=setInterval(scheduleScore,100);scheduleScore()}
  return true;
 }catch{return false}
}
function updateSoundGain(duck=false){if(!musicGain||!ac)return;musicGain.gain.setTargetAtTime(soundSettings.enabled&&soundSettings.bgm&&!nativeSound?soundSettings.volume*(duck?.11:.34):0,ac.currentTime,.13)}
function hz(n){return 440*2**((n-69)/12)}
function tone(midi,at,duration,amp,bus=musicGain,type='sine'){
 if(!ac||!bus)return;
 const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=hz(midi);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),at+.025);g.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(g);g.connect(bus);o.start(at);o.stop(at+duration+.03);
}
function scheduleScore(){
 if(!ac||ac.state!=='running'){if(ac)musicNext=ac.currentTime+.08;return}
 if(!soundSettings.enabled||!soundSettings.bgm){musicNext=ac.currentTime+.08;return}
 if(musicNext<ac.currentTime)musicNext=ac.currentTime+.05;
 let s=SCORES[musicMood]||SCORES.garden,beat=60/s.bpm/2;
 while(musicNext<ac.currentTime+.35){
  let i=musicIndex++%s.notes.length,n=s.root+s.scale[s.notes[i]];
  tone(n,musicNext,beat*2.5,.13,musicGain,'sine');tone(n+12,musicNext,beat*1.4,.018,musicGain,'triangle');
  if(i%4===0){let root=s.root-12+s.scale[s.bass[Math.floor(i/8)%4]];tone(root,musicNext,beat*4.6,.095);tone(root+7,musicNext+.09,beat*3.5,.035,musicGain,'triangle')}
  musicNext+=beat;
 }
}
function changeMood(m){if(m===musicMood)return;musicMood=m;musicIndex=0;if(ac)musicNext=ac.currentTime+.03}
function sfx(kind='tap'){
 if(!soundSettings.enabled||!soundSettings.sfx||!setupAudio())return;
 let n=ac.currentTime+.015,g=ac.createGain();g.gain.value=soundSettings.volume*.38;g.connect(ac.destination);
 const seq=kind==='correct'?[72,76,79,84]:kind==='wrong'?[67,64]:kind==='clear'?[60,64,67,72,76,84]:[69];
 seq.forEach((m,i)=>tone(m,n+i*(kind==='tap'?.03:.085),kind==='tap'?.09:.37,.25,g,'sine'));
 setTimeout(()=>{try{g.disconnect()}catch{}},1300);
}
function speechAvailable(){return 'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined'&&(window.speechSynthesis.getVoices().some(v=>v.lang.toLowerCase().startsWith('ja')))}
function stopSpeech(){voiceToken++;if('speechSynthesis' in window)try{window.speechSynthesis.cancel()}catch{}updateSoundGain()}
function speakLine(who,line){
 if(!soundSettings.enabled||!soundSettings.voice||!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined')return false;
 const voices=window.speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('ja'));
 if(!voices.length)return false;
 stopSpeech();let token=++voiceToken;const u=new SpeechSynthesisUtterance(line);u.lang='ja-JP';
 const local=voices.filter(v=>v.localService);const pool=local.length?local:voices;
 const child=who==='冴月'||who==='ジョビーナ';u.voice=pool[who==='冴月'?1%pool.length:who==='ジョビーナ'?2%pool.length:0];
 u.pitch=who==='冴月'?1.42:who==='ジョビーナ'?1.68:1.03;u.rate=who==='冴月'?.94:who==='ジョビーナ'?.88:1.0;u.volume=.94;
 u.onstart=()=>{if(token===voiceToken)updateSoundGain(true)};const end=()=>{if(token===voiceToken)updateSoundGain(false)};u.onend=end;u.onerror=end;
 try{window.speechSynthesis.speak(u);return true}catch{return false}
}
function soundButtonText(){return soundSettings.enabled?'♪ 音 ON':'♪ 音 OFF'}
function soundPanel(){
 openModal('<h2>音・読み上げ</h2><p class="sub">最初のタップでサウンドが有効になります。端末の日本語音声を使い、二人は高めの声で読み上げます。</p><div class="sound-options">'+['enabled','bgm','sfx','voice'].map((k,i)=>'<label><input type="checkbox" data-sound="'+k+'" '+(soundSettings[k]?'checked':'')+'> '+['ゲーム音を有効にする','場面別BGM','効果音','キャラクターの読み上げ'][i]+'</label>').join('')+'<label>音量 <input type="range" min="0" max="1" step=".05" data-sound="volume" value="'+soundSettings.volume+'"></label></div><p id="voiceStatus" class="note">'+(speechAvailable()?'日本語音声を検出しました。':'端末の日本語読み上げ音声が未検出です。設定の音声を追加してください。字幕は常時利用できます。')+'</p><div class="hero-actions"><button class="secondary" data-course-action="voiceTest" data-person="1">冴月の声を試す</button><button class="secondary" data-course-action="voiceTest" data-person="2">ジョビーナの声を試す</button></div><button class="primary big" data-action="cancelModal">閉じる</button>');
}

function setNativeSound(v){
 nativeSound=!!v;
 if(v){v.muted=!soundSettings.enabled||!soundSettings.bgm;v.volume=soundSettings.volume}
 updateSoundGain();
}
