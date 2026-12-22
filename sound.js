'use strict';
// v3.1: persistent HTML media elements, real MP3 files, data-URI fallback.
// Sound is activated only by a real user gesture, including on Safari/iOS.
let soundSettings={enabled:false,bgm:true,sfx:true,voice:true,volume:.8,voiceURI:''};
try{
 const old=JSON.parse(localStorage.getItem('pharma-sound-v3.1')||'null');
 const legacy=JSON.parse(localStorage.getItem('pharma-sound-v3')||'null');
 if(old)soundSettings={...soundSettings,...old};
 else if(legacy)soundSettings={...soundSettings,...legacy,volume:Math.max(.7,Number(legacy.volume)||0)};
}catch{}
soundSettings.volume=Math.max(0,Math.min(1,Number(soundSettings.volume)||0));
let bgmAudio=null,sfxAudio=null,musicMood='garden',loadedMood='',nativeSound=null;
let soundUnlocked=false,bgmState='idle',bgmError='',bgmAttempt=0,bgmUsingEmbedded=false,sfxState='idle';
let voiceToken=0,activeUtterance=null,voiceTimer=null,voiceState='idle',voiceMessage='',voiceStarted=false,voiceDucking=false;
const AUDIO_MOODS=['garden','study','night','victory'];
const AUDIO_EFFECTS=['tap','correct','wrong','clear','test'];
const moodLabel={garden:'薬草庭園',study:'化学研究',night:'夜の庭園',victory:'祝福'};
function soundStore(){try{localStorage.setItem('pharma-sound-v3.1',JSON.stringify(soundSettings))}catch{}}
function byIdAudio(id){return document.getElementById?.(id)||null}
function soundButtonText(){
 if(!soundSettings.enabled||!soundUnlocked)return '🔊 音を開始';
 if(soundSettings.bgm&&(bgmState==='blocked'||bgmState==='error'))return '🔊 音を再試行';
 if(soundSettings.bgm&&bgmState==='loading')return '♪ 読込中';
 return '♪ 音 ON';
}
function bgmText(){
 if(!soundSettings.enabled)return '音はOFFです。「音を開始」を押してください。';
 if(!soundUnlocked)return '音の開始操作を待っています。';
 if(!soundSettings.bgm)return 'BGM：OFF';
 if(nativeSound)return '動画の音楽を使用中';
 const labels={playing:'BGM再生中：'+moodLabel[musicMood],loading:'BGM読み込み中：'+moodLabel[musicMood],paused:'BGM一時停止',blocked:'再生が許可されません。「音を再試行」を押してください。',error:'BGM再生エラー。内蔵音源で再試行できます。',idle:'BGM開始待ち'};
 return labels[bgmState]||labels.idle;
}
function voiceText(){
 if(!soundSettings.voice)return '読み上げ：OFF';
 if(!speechAvailable())return 'このブラウザは読み上げ非対応です。字幕を使用してください。';
 if(voiceState==='speaking')return '日本語読み上げ中';
 if(voiceState==='request')return '日本語音声の開始待ち…';
 if(voiceState==='error'||voiceState==='timeout')return voiceMessage||'読み上げが開始されませんでした。声を試すボタンを押してください。';
 if(voiceStarted)return '日本語読み上げが開始できました。';
 return japaneseVoices().length?'日本語の端末音声を検出しました。':'音声一覧の読み込み待ち。既定の日本語音声で試行できます。';
}
function refreshSoundUI(){
 let b=byIdAudio('audioBtn');if(b){b.textContent=soundButtonText();b.setAttribute?.('aria-pressed',String(soundSettings.enabled&&soundUnlocked));}
 let s=byIdAudio('bgmStatus');if(s)s.textContent=bgmText();
 let v=byIdAudio('voiceStatus');if(v)v.textContent=voiceText();
 let f=byIdAudio('sfxStatus');if(f)f.textContent=sfxState==='playing'?'効果音の再生を開始しました。':sfxState==='error'?'効果音が再生できません。音源確認の再生ボタンをお試しください。':'効果音の確認';
 let h=byIdAudio('soundStartHome');if(h){h.hidden=!!(soundSettings.enabled&&soundUnlocked&&bgmState!=='blocked'&&bgmState!=='error')}
 let notice=byIdAudio('audioNotice');if(notice){const badBgm=soundSettings.bgm&&(bgmState==='blocked'||bgmState==='error'),badVoice=soundSettings.voice&&(voiceState==='error'||voiceState==='timeout');notice.hidden=!(soundSettings.enabled&&(badBgm||badVoice));notice.textContent=badBgm?'音楽が開始できません。「音を再試行」を押してください。':badVoice?'日本語の声を開始できません。音・声の設定で声を試してください。':''}
}
function audioSessionPlayback(){try{if(navigator.audioSession&&'type' in navigator.audioSession)navigator.audioSession.type='playback'}catch{}}
function newMedia(loop=false){
 let a=document.createElement('audio');a.preload='auto';a.loop=loop;a.muted=false;a.playsInline=true;a.setAttribute?.('playsinline','');a.setAttribute?.('webkit-playsinline','');a.hidden=true;a.setAttribute?.('aria-hidden','true');
 document.body?.appendChild?.(a);return a;
}
function audioPath(key,embedded=false){
 const inline=typeof SOUND_MEDIA!=='undefined'&&SOUND_MEDIA[key];
 return ((embedded||typeof PHARMA_STANDALONE!=='undefined')&&inline)||('./assets/audio/'+key+'.mp3');
}
function ensureBgm(){
 if(bgmAudio)return bgmAudio;
 const a=bgmAudio=newMedia(true);
 a.addEventListener('playing',()=>{if(soundSettings.enabled&&soundSettings.bgm&&!nativeSound){bgmState='playing';bgmError='';refreshSoundUI()}});
 a.addEventListener('pause',()=>{if(bgmState==='playing')bgmState='paused';refreshSoundUI()});
 a.addEventListener('error',()=>{if(!soundSettings.enabled||!soundSettings.bgm||nativeSound)return;
  if(!bgmUsingEmbedded&&typeof SOUND_MEDIA!=='undefined'){bgmUsingEmbedded=true;loadedMood='';startBgm(true,true)}
  else{bgmState='error';bgmError='MediaError '+(a.error?.code||'');refreshSoundUI()}
 });
 return a;
}
function updateSoundGain(duck=voiceDucking){
 voiceDucking=!!duck;
 const gain=Math.max(0,Math.min(1,soundSettings.volume));
 // iOS may use hardware volume rather than the element volume.
 if(bgmAudio)try{bgmAudio.volume=gain*(duck?.25:1)}catch{}
 if(sfxAudio)try{sfxAudio.volume=gain}catch{}
 if(nativeSound)try{nativeSound.muted=!soundSettings.enabled||!soundSettings.bgm;nativeSound.volume=gain*(duck?.38:1)}catch{}
}
function pauseBgm(){
 ++bgmAttempt;
 if(bgmAudio)try{bgmAudio.pause()}catch{}
 if(bgmState==='playing'||bgmState==='loading')bgmState='paused';
 refreshSoundUI();
}
function startBgm(force=false,embedded=false){
 if(!soundSettings.enabled||!soundUnlocked||!soundSettings.bgm||nativeSound||document.hidden){pauseBgm();return false}
 if(!force&&loadedMood===musicMood&&(bgmState==='loading'||(bgmState==='playing'&&!bgmAudio?.paused)))return true;
 try{
  const a=ensureBgm();audioSessionPlayback();updateSoundGain();
  if(loadedMood!==musicMood||embedded){
   bgmUsingEmbedded=embedded||typeof PHARMA_STANDALONE!=='undefined';loadedMood=musicMood;
   a.src=audioPath(musicMood,bgmUsingEmbedded);a.loop=true;a.muted=false;
  }
  const token=++bgmAttempt;bgmState='loading';bgmError='';refreshSoundUI();
  const p=a.play(); // do not await or delay: preserve the click's user activation
  if(p&&typeof p.then==='function')p.then(()=>{if(token===bgmAttempt&&soundSettings.enabled&&soundSettings.bgm&&!nativeSound){bgmState='playing';refreshSoundUI()}}).catch(e=>{
   if(token!==bgmAttempt)return;
   if(e?.name==='AbortError'){bgmState='paused';refreshSoundUI();return}
   bgmError=e?.name||'play error';
   if(!bgmUsingEmbedded&&e?.name!=='NotAllowedError'&&typeof SOUND_MEDIA!=='undefined'){bgmUsingEmbedded=true;startBgm(true,true);return}
   bgmState=e?.name==='NotAllowedError'?'blocked':'error';refreshSoundUI()
  });
  else if(a.paused===false){bgmState='playing';refreshSoundUI()}
  return true;
 }catch(e){bgmState='error';bgmError=e?.name||'play error';refreshSoundUI();return false}
}
// Called in capture phase of actual learner button presses, not automatically on page load.
function setupAudio(force=false){
 if(!soundSettings.enabled)return false;
 soundUnlocked=true;audioSessionPlayback();
 if(soundSettings.bgm&&!nativeSound)startBgm(force);
 else pauseBgm();
 updateSoundGain();refreshSoundUI();return true;
}
function changeMood(m){
 if(!AUDIO_MOODS.includes(m)||m===musicMood)return;
 musicMood=m;
 if(soundSettings.enabled&&soundUnlocked&&soundSettings.bgm&&!nativeSound)startBgm(true);
 refreshSoundUI();
}
function sfx(kind='tap'){
 if(!soundSettings.enabled||!soundSettings.sfx||!soundUnlocked)return false;
 if(!AUDIO_EFFECTS.includes(kind))kind='tap';
 try{
  let a=sfxAudio;
  if(!a){a=sfxAudio=newMedia(false);a.addEventListener('playing',()=>{sfxState='playing';refreshSoundUI()});a.addEventListener('error',()=>{sfxState='error';refreshSoundUI()})}
  a.pause(); // restart one dedicated effect channel (never the music)
  a.src=audioPath(kind,true);a.muted=false;updateSoundGain();
  const p=a.play();if(p?.then)p.then(()=>{sfxState='playing';refreshSoundUI()}).catch(()=>{sfxState='error';refreshSoundUI()});
  return true
 }catch{sfxState='error';refreshSoundUI();return false}
}
function speechAvailable(){return !!window.speechSynthesis&&typeof SpeechSynthesisUtterance!=='undefined'}
function japaneseVoices(){
 if(!speechAvailable())return [];
 try{return (window.speechSynthesis.getVoices()||[]).filter(v=>/^ja(?:[-_]|$)/i.test(v.lang||''))}catch{return []}
}
function stopSpeech(){
 const previous=activeUtterance;voiceToken++;activeUtterance=null;
 if(voiceTimer){clearTimeout(voiceTimer);voiceTimer=null}
 // Cancel only when needed. Repeated cancel() before every first utterance
 // can stop a queued utterance on some Safari versions.
 if(speechAvailable())try{const s=window.speechSynthesis;if(previous||s.speaking||s.pending)s.cancel()}catch{}
 if(voiceState==='speaking'||voiceState==='request')voiceState='idle';updateSoundGain(false);refreshSoundUI()
}
function speakLine(who,line){
 if(!soundSettings.enabled||!soundSettings.voice||!soundUnlocked||!speechAvailable()||!String(line||'').trim())return false;
 const engine=window.speechSynthesis;
 try{
  stopSpeech();
  const token=++voiceToken,u=new SpeechSynthesisUtterance(String(line));activeUtterance=u;u.lang='ja-JP';
  const voices=japaneseVoices(),local=voices.filter(v=>v.localService),pool=local.length?local:voices;
  // IMPORTANT: an empty asynchronous voice list is NOT an error. Use language
  // ja-JP and let the operating system choose its default Japanese voice.
  const selected=voices.find(v=>v.voiceURI&&v.voiceURI===soundSettings.voiceURI);
  if(selected)u.voice=selected;
  else if(pool.length)u.voice=pool[(who==='冴月'?1:who==='ジョビーナ'?2:0)%pool.length];
  u.pitch=who==='冴月'?1.42:who==='ジョビーナ'?1.68:1.03;
  u.rate=who==='冴月'?.94:who==='ジョビーナ'?.88:1.0;u.volume=1;
  voiceState='request';voiceMessage='';refreshSoundUI();
  u.onstart=()=>{if(token!==voiceToken)return;voiceStarted=true;voiceState='speaking';if(voiceTimer)clearTimeout(voiceTimer);voiceTimer=null;updateSoundGain(true);refreshSoundUI()};
  u.onend=()=>{if(token!==voiceToken)return;activeUtterance=null;if(voiceTimer)clearTimeout(voiceTimer);voiceTimer=null;voiceState='idle';updateSoundGain(false);refreshSoundUI()};
  u.onerror=e=>{if(token!==voiceToken)return;activeUtterance=null;if(voiceTimer)clearTimeout(voiceTimer);voiceTimer=null;voiceState='error';voiceMessage='読み上げエラー（'+(e?.error||'端末音声')+'）。日本語音声の設定を確認し、声を試すボタンで再試行してください。';updateSoundGain(false);refreshSoundUI()};
  if(engine.paused)engine.resume?.();
  engine.speak(u); // call synchronously for the first utterance on iOS
  if(voiceState==='request')voiceTimer=setTimeout(()=>{if(token===voiceToken&&voiceState==='request'){voiceState='timeout';voiceMessage='読み上げ開始を確認できません。声を試すボタンで再試行してください。';refreshSoundUI()}},4500);
  return true
 }catch(e){voiceState='error';voiceMessage='読み上げを開始できません。';activeUtterance=null;updateSoundGain(false);refreshSoundUI();return false}
}
function refreshVoiceChoices(){
 const select=byIdAudio('voiceChoice');if(!select)return;
 const options=japaneseVoices().map(v=>'<option value="'+audioEscape(v.voiceURI||'')+'" '+(soundSettings.voiceURI===v.voiceURI?'selected':'')+'>'+audioEscape(v.name||v.lang)+'</option>').join('');
 select.innerHTML='<option value="">端末の既定の日本語音声</option>'+options;
 if(soundSettings.voiceURI)select.value=soundSettings.voiceURI;
}
function audioEscape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function startSound(greet=false,all=false){
 soundSettings.enabled=true;if(all){soundSettings.bgm=true;soundSettings.sfx=true;soundSettings.voice=true;if(soundSettings.volume===0)soundSettings.volume=.8}soundStore();setupAudio(true);
 if(greet){sfx('test');if(soundSettings.voice)speakLine('冴月','ママ、今日はどんな研究をするの？')}
 refreshSoundUI()
}
function toggleSound(){
 if(!soundSettings.enabled||!soundUnlocked||bgmState==='blocked'||bgmState==='error'){startSound(true,!soundSettings.bgm&&!soundSettings.sfx&&!soundSettings.voice);return}
 soundSettings.enabled=false;soundStore();pauseBgm();if(sfxAudio)try{sfxAudio.pause()}catch{}stopSpeech();updateSoundGain(false);refreshSoundUI()
}
function soundPanel(){
 openModal('<h2>音・読み上げ</h2><p class="sub">iPhoneで初めて音を出すときは、下の開始ボタンを押してください。本体のメディア音量を上げてお試しください。</p><button class="primary big" data-course-action="soundStart">🔊 音楽と声を開始・再試行</button><div class="sound-options">'+['enabled','bgm','sfx','voice'].map((k,i)=>'<label><input type="checkbox" data-sound="'+k+'" '+(soundSettings[k]?'checked':'')+'> '+['ゲーム音を有効にする','場面別BGM','効果音','キャラクター読み上げ'][i]+'</label>').join('')+'<label>音量 <input type="range" min="0" max="1" step=".05" data-sound="volume" value="'+soundSettings.volume+'"></label></div><div class="sound-diagnostics"><p id="bgmStatus" class="note" aria-live="polite">'+audioEscape(bgmText())+'</p><button class="secondary" data-course-action="sfxTest">🔔 効果音を試す</button><p id="sfxStatus" class="small"></p><label>日本語の声 <select id="voiceChoice"></select></label><p id="voiceStatus" class="note" aria-live="polite">'+audioEscape(voiceText())+'</p><div class="hero-actions"><button class="secondary" data-course-action="voiceTest" data-person="1">冴月の声を試す</button><button class="secondary" data-course-action="voiceTest" data-person="2">ジョビーナの声を試す</button></div><details><summary>音が出ない場合の音源確認</summary><p class="sub">下の音源の▶を直接押してください。Safariでのメディア再生とゲーム音の問題を切り分けられます。</p><audio controls playsinline preload="none" src="'+audioEscape(audioPath('garden',true))+'" style="width:100%"></audio></details></div><button class="primary big" data-action="cancelModal">閉じる</button>');
 refreshVoiceChoices();refreshSoundUI()
}
function setNativeSound(v){
 const wasNative=!!nativeSound;nativeSound=v||null;
 if(v){pauseBgm();updateSoundGain(false)}
 else if(wasNative&&soundUnlocked&&soundSettings.enabled&&soundSettings.bgm&&bgmState!=='blocked'&&bgmState!=='error')startBgm(true);
 refreshSoundUI()
}
function onAudioVisibility(){
 if(document.hidden){stopSpeech();pauseBgm();if(sfxAudio)try{sfxAudio.pause()}catch{}}
 else if(soundUnlocked&&soundSettings.enabled&&soundSettings.bgm)startBgm(true);
 refreshSoundUI()
}
if(speechAvailable()){
 try{window.speechSynthesis.getVoices();window.speechSynthesis.addEventListener?.('voiceschanged',()=>{refreshVoiceChoices();refreshSoundUI()})}catch{}
}

// Narration for the native MP4 while keeping its recorded soundtrack.
// The voice itself comes from the device, not the MP4 audio track.
function bindNativeNarration(video,beatAt,onBeat){
 let lastLine='';
 function sync(force=false){if(video.paused||video.ended)return;let [who,line]=beatAt(video.currentTime||0);if(!line)return;const key=who+'：'+line;if(force||key!==lastLine){lastLine=key;onBeat?.(who,line);speakLine(who,line)}}
 video.addEventListener('playing',()=>sync(true));
 video.addEventListener('timeupdate',()=>sync(false));
 video.addEventListener('seeking',()=>{lastLine='';stopSpeech()});
 video.addEventListener('pause',stopSpeech);
 video.addEventListener('ended',stopSpeech);
}
