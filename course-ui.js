'use strict';
save.course=save.course||{};save.soundIntro=save.soundIntro||false;save.examSeen=save.examSeen||{};
let worldView=1,lessonView=null,lessonStep=0,courseQuiz=null;
const byWorld=w=>LESSONS.filter(l=>l.world===w);
const courseDone=()=>LESSONS.filter(l=>save.course[l.id]?.cleared).length;
const worldDone=w=>byWorld(w).filter(l=>save.course[l.id]?.cleared).length;
const nextLesson=()=>LESSONS.find(l=>!save.course[l.id]?.cleared)||LESSONS.at(-1);
const courseCount=()=>QUESTIONS.length;
function actorPortrait(w,pose=0,extra=''){return '<span class="actor-small '+extra+'" aria-hidden="true"><img class="actor-a" src="'+CINEMA_ART['p'+w+'_'+pose]+'" alt=""><img class="actor-b" src="'+CINEMA_ART['p'+w+'_'+(1-pose)]+'" alt=""></span>'}
const oldGo=go,oldOpenModal=openModal,oldCloseModal=closeModal,oldCheckQuiz=checkQuiz,oldCheckLab=checkLab,oldStartExam=startExam,oldFinishExam=finishExam,oldOpenCinema=openCinema;
go=function(view,focus=true){stopEpisode();stopSpeech();if(modal.open)oldCloseModal();oldGo(view,focus);changeMood(view==='home'||view==='map'||view==='world'?'garden':view==='cinema'?'night':'study')};
openModal=function(html){stopEpisode();oldOpenModal(html)};
closeModal=function(){stopEpisode();oldCloseModal();stopSpeech();setNativeSound(null);changeMood(current==='home'||current==='map'||current==='world'?'garden':'study')};
openCinema=function(id,mode,from='gallery'){oldOpenCinema(id,mode,from);changeMood(mode==='story'?'victory':mode==='chem'?'study':'garden')};
function statusPill(l){let s=save.course[l.id];return s?.cleared?'<span class="tag good">✓ 習得</span>':s?.attempts?'<span class="tag rose">復習</span>':'<span class="tag">未学習</span>'}
function refreshAudioBtn(){refreshSoundUI()}
function learnHero(){
 let l=nextLesson(),s=STAGES[l.world-1],pct=Math.round(courseDone()/LESSONS.length*100);
 app.innerHTML='<section class="hero course-hero"><div class="hero-left"><span class="eyebrow">ジュゼフィーヌの花薬堂</span><h1>花咲く庭から、<br>薬学への道。</h1><p>冴月とジョビーナと一緒に、一つずつ「なぜ？」を解き明かそう。</p><div class="speech study-bubble"><b>'+MOVIE_NAMES[l.child]+'</b>'+E(l.ask)+'</div><div id="soundStartHome" class="sound-welcome"><button class="primary" data-course-action="soundStart">🔊 音楽・キャラクターの声を開始</button><p class="small">最初に一度押してください。</p></div><div class="hero-actions"><button class="primary" data-course-action="lesson" data-lesson="'+l.id+'">学習をつづける →</button><button class="secondary" data-nav="map">研究地図</button></div><p class="small">'+E(s.title)+' · '+E(l.title)+'</p></div><div class="hero-right"><div class="home-movie-wrap"><img id="homePoster" class="family-art" src="'+FAMILY_IMAGE+'" alt="ジュゼフィーヌと二人の子供"><canvas id="homeMovie" width="960" height="540" hidden aria-label="三人が動く薬草庭園"></canvas><button class="motion-toggle" data-action="homeMotion">Ⅱ</button></div><div class="family-label"><span>ジュゼフィーヌ</span><span>冴月 5歳</span><span>ジョビーナ 4歳</span></div></div></section><div class="section-head"><h2>花薬堂の研究記録</h2><button class="mini" data-course-action="sound">♪ 音・声</button></div><div class="cards">'+stat('❧','レッスン習得',courseDone()+' / '+LESSONS.length)+stat('▤','今日の復習',countDue()+'問')+stat('✎','最新模試',save.exams.at(-1)?.score!==undefined?save.exams.at(-1).score+'点':'未受験')+'</div><div class="card course-road"><div><h2>基礎から入試まで</h2><p class="sub">12の世界・84のレッスン・'+courseCount()+'問（数値違いを含む）</p>'+progressBar(pct)+'<p class="small">進捗 '+pct+'%　習得済みのレッスンも繰り返し遊べます。</p></div><button class="secondary" data-nav="cinema">▶ 思い出の映像</button></div><div class="note">本作は非公式の高校化学学習教材です。入試の合格を保証するものではありません。研究は仮想実験で、実際の処方・治療は扱いません。</div>';
 mountHomeMovie(s.id);refreshAudioBtn()
}
home=learnHero;
map=function(){
 app.innerHTML=heading('12の研究世界','学習の地図','各世界で7つの原理を学び、練習をクリアしてから3D実験で総仕上げ。','home')+'<div class="map-grid">'+STAGES.map(s=>'<button class="stage-card" data-course-action="world" data-world="'+s.id+'"><div class="stage-visual"><span class="stage-badge">'+s.level+' · 第'+s.id+'章</span><canvas data-world-thumb="'+s.id+'" aria-hidden="true"></canvas></div><div class="stage-content"><h3>'+E(s.title)+'</h3><p class="sub">'+E(s.topic)+'</p>'+progressBar(worldDone(s.id)/7*100)+'<div class="tags"><span class="tag">'+worldDone(s.id)+' / 7 レッスン</span>'+(save.passed[s.id]&&worldDone(s.id)===7?'<span class="tag good">章クリア</span>':'')+'</div></div></button>').join('')+'</div>';
 document.querySelectorAll('[data-world-thumb]').forEach(c=>{let s=STAGES[Number(c.dataset.worldThumb)-1];c.width=400;c.height=180;drawScene(c,s,previewState(s),{thumb:true,angle:-.3,tilt:.2,time:.5})});
};
function openWorld(w){
 worldView=Number(w);const s=STAGES[worldView-1];if(!s)return;go('world');let ls=byWorld(w);
 app.innerHTML=heading('第'+w+'章 · '+s.level,s.title,s.topic,'map')+'<div class="world-banner" style="background-image:linear-gradient(90deg,#1a312ce6,#36534422),url('+CINEMA_ART[STORIES[w-1].bg]+')"><div><h2>'+E(s.place)+'</h2><p>'+E(s.story)+'</p>'+progressBar(worldDone(w)/7*100)+'<span>'+worldDone(w)+' / 7 レッスン</span></div><img src="'+CINEMA_ART['p'+((w-1)%3)+'_1']+'" alt=""></div><div class="lesson-list">'+ls.map((l,i)=>'<button class="lesson-tile" data-course-action="lesson" data-lesson="'+l.id+'"><span class="lesson-ordinal">'+(i+1)+'</span><div><h3>'+E(l.title)+'</h3><span class="small">'+QUESTIONS.filter(q=>q.lesson===l.id).length+'問の問題プール</span></div>'+statusPill(l)+'<span class="tile-arrow">›</span></button>').join('')+'</div><div class="card"><h2>章の3D実験・総合確認</h2><p class="sub">粒子模型を触って現象を確認する。章クリアには7レッスンの習得、3D実験、章確認問題5/6を目指します。</p><button class="primary big" data-stage="'+w+'">3D実験・章チェックへ →</button></div>';
}
function lessonIllustration(l){
 // Concrete formula flow, with animated step cards. The adjacent 3D display is explicitly the chapter model.
 const lstep=l.steps[lessonStep],prev=lessonStep>0;lstep;
 return '<div class="why-flow">'+l.steps.map((step,i)=>'<button class="why-step '+(i===lessonStep?'chosen':'')+' '+(i<lessonStep?'seen':'')+'" data-course-action="step" data-index="'+i+'"><span class="step-num">'+(i+1)+'</span><span>'+E(step)+'</span>'+(i<l.steps.length-1?'<span class="why-arrow">↓</span>':'')+'</button>').join('')+'</div><div class="step-actions"><button class="mini" data-course-action="step" data-index="'+Math.max(0,lessonStep-1)+'" '+(!prev?'disabled':'')+'>← 前</button><button class="secondary" data-course-action="step" data-index="'+Math.min(l.steps.length-1,lessonStep+1)+'" '+(lessonStep===l.steps.length-1?'disabled':'')+'>次の考え方 →</button></div>';
}
function renderLesson(){
 let l=lessonView,s=STAGES[l.world-1],bank=COURSE_QUESTIONS.filter(q=>q.lesson===l.id);
 app.innerHTML=heading('第'+l.world+'章 · レッスン '+((l.id-1)%7+1)+'/7',l.title,s.title,'map')+'<button class="mini world-return" data-course-action="world" data-world="'+l.world+'">← '+E(s.title)+'の研究一覧</button><div class="lesson-layout"><div><article class="card child-ask"><div>'+actorPortrait(l.child,1,'talking')+'</div><div><span class="eyebrow">'+MOVIE_NAMES[l.child]+'の質問</span><h2>'+E(l.ask)+'</h2><button class="mini" data-course-action="askVoice">🔊 聞く</button></div></article><article class="card why-card"><div class="why-title">'+actorPortrait(0,0,'teacher')+'<div><span class="eyebrow">ジュゼフィーヌの解説</span><h2>なぜ、そうなるの？</h2></div></div><p class="explain-main">'+E(l.why)+'</p><button class="mini" data-course-action="whyVoice">🔊 解説を聞く</button></article><article class="card example-card"><h2>具体例を一歩ずつ</h2><p class="sub">上から順に選んで、式・単位・理由を確認しよう。</p><div id="lessonFlow">'+lessonIllustration(l)+'</div></article>'+demoHTML(l)+'</div><aside><div class="card lesson-check"><h2>自分の言葉で説明してみよう</h2><p>'+E(l.ask)+'</p><textarea id="selfAnswer" placeholder="例：最初に…だから…（自分用メモ。自動採点はしません）" rows="4"></textarea><details><summary>説明のポイント</summary><p>'+E(l.why)+'</p></details></div><div class="card model-preview"><h3>関連する章の3Dモデル</h3><canvas id="lessonMini" width="600" height="320" aria-label="章の模式3Dモデル"></canvas><p class="small">この章で扱う共通模型です。各レッスンの具体例は上の手順で確認。</p><button class="secondary big" data-stage="'+l.world+'">模型を操作する →</button></div><div class="card"><h2>研究ミッション</h2><p class="sub">3つの原理問題＋対応する計算パターン。概念3問に正解、全体80%以上で短編エピソードを解放。</p><div class="tags"><span class="tag">'+bank.length+'問プール</span>'+statusPill(l)+'</div><button class="primary big" data-course-action="startLessonQuiz">練習問題をはじめる →</button>'+(save.course[l.id]?.cleared?'<button class="secondary big" data-course-action="episode" data-lesson="'+l.id+'">▶ '+E(l.episode)+'</button>':'')+'</div></aside></div>';
 const c=$('#lessonMini');if(c)drawScene(c,s,previewState(s),{angle:-.33,tilt:.18,time:lessonStep*.7,thumb:true});mountDemo(l);window.scrollTo(0,0)
}
function openLesson(id){
 const l=LESSONS[Number(id)-1];if(!l)return;go('lesson');lessonView=l;lessonStep=0;worldView=l.world;renderLesson();speakLine(MOVIE_NAMES[l.child],l.ask)
}
function selectLessonQuestions(l){
 let bank=COURSE_QUESTIONS.filter(q=>q.lesson===l.id),concepts=bank.filter(q=>q.pattern==='concept'),patterns=[...new Set(bank.filter(q=>q.pattern!=='concept').map(q=>q.pattern))];
 const selected=patterns.flatMap(p=>{let all=bank.filter(q=>q.pattern===p);let fresh=all.filter(q=>!save.review[q.id]);let due=all.filter(q=>save.review[q.id]?.due<=Date.now());let pool=fresh.length?fresh:due.length?due:all;return [shuffled(pool)[0]]});
 return [...shuffled(concepts),...shuffled(selected)]
}
function startLessonQuiz(){
 if(!lessonView)return;let l=lessonView,qs=selectLessonQuestions(l);go('courseQuiz');courseQuiz={lesson:l,questions:qs,i:0,checked:false,chosen:null,answers:[]};showCourseQuiz(true)
}
function showCourseQuiz(voice=false){
 let cq=courseQuiz,l=cq.lesson,q=cq.questions[cq.i],checked=cq.checked,ok=checked&&cq.chosen===q.correct,child=(l.child+cq.i)%2+1;
 app.innerHTML='<section class="quiz course-quiz">'+heading('第'+l.world+'章 · 原理と演習',l.title,'問題 '+(cq.i+1)+' / '+cq.questions.length,'map')+'<div class="card"><div class="quiz-head"><span class="tag">'+(q.pattern==='concept'?'原理・理解':q.advanced?'応用計算':'基礎計算')+'</span><span class="small">正解 '+cq.answers.filter(a=>a.ok).length+'問</span></div>'+progressBar((cq.i+1)/cq.questions.length*100)+'<div class="question child-question">'+actorPortrait(child,checked?(ok?1:0):0,checked?'reaction':'talking')+'<div><small>'+MOVIE_NAMES[child]+'</small><div>'+E(q.question)+'</div><button class="mini" data-course-action="quizVoice">🔊 問題を聞く</button></div></div><div class="choices">'+q.options.map((v,i)=>'<button class="choice '+(checked?(i===q.correct?'correct':i===cq.chosen?'wrong':''):(i===cq.chosen?'selected':''))+'" data-course-choice="'+i+'" '+(checked?'disabled':'')+'><span class="letter">'+(i+1)+'</span>'+E(v)+'</button>').join('')+'</div>'+(checked?'<div class="feedback quiz-reactio '+(ok?'good':'bad')+'">'+actorPortrait(ok?child:0,ok?1:0,ok?'jump':'teacher')+'<div><b>'+(ok?'正解！':'正解：'+E(q.options[q.correct]))+'</b><p class="why-detail">'+E(q.explain)+'</p>'+(!ok?'<p>あなたの解答：'+E(q.options[cq.chosen])+'。もう一度、どの条件・式が必要か確かめよう。</p>':'')+'<details><summary>具体例を見直す</summary><ol>'+l.steps.map(s=>'<li>'+E(s)+'</li>').join('')+'</ol></details></div></div>':'<details class="hint"><summary>考え方のヒント</summary><p>'+E(l.why)+'</p></details>')+'<div class="quizfoot"><span class="small">'+(checked?'理由を読んで次へ':'解答を選んで確定')+'</span><button class="primary" data-course-action="'+(checked?'nextQuestion':'checkQuestion')+'" '+(cq.chosen===null?'disabled':'')+'>'+(checked?(cq.i===cq.questions.length-1?'結果へ':'次の問題 →'):'解答を確定')+'</button></div></div></section>';
 if(voice)speakLine(MOVIE_NAMES[child],q.question)
}
function checkCourseQuestion(){
 let cq=courseQuiz;if(!cq||cq.checked||cq.chosen===null)return;let q=cq.questions[cq.i],ok=cq.chosen===q.correct;cq.checked=true;cq.answers.push({q,chosen:cq.chosen,ok});record(q,ok);sfx(ok?'correct':'wrong');showCourseQuiz();if(ok)speakLine(MOVIE_NAMES[(cq.lesson.child+cq.i)%2+1],'やったね！');else speakLine('ジュゼフィーヌ','大丈夫。理由を一緒に見直しましょう。')
}
function nextCourseQuestion(){
 let cq=courseQuiz;if(!cq?.checked)return;stopSpeech();if(++cq.i>=cq.questions.length){finishCourseQuiz();return}cq.chosen=null;cq.checked=false;showCourseQuiz(true)
}
function finishCourseQuiz(){
 let cq=courseQuiz,l=cq.lesson,correct=cq.answers.filter(a=>a.ok).length,pct=Math.round(correct/cq.questions.length*100),concepts=cq.answers.filter(a=>a.q.pattern==='concept'),pass=pct>=80&&concepts.every(a=>a.ok),s=save.course[l.id]||{attempts:0,best:0,cleared:false};
 const first=pass&&!s.cleared;s.attempts++;s.best=Math.max(s.best,pct);s.lastScore=pct;s.cleared=s.cleared||pass;s.last=Date.now();save.course[l.id]=s;if(first)addXP(35);else persist();
 app.innerHTML='<section class="quiz"><div class="card center"><div class="eyebrow">研究結果</div><h1>'+(pass?'レッスン達成！':'もう一度「なぜ」を確認しよう')+'</h1>'+actorPortrait(pass?l.child:0,1,'large jump')+'<div class="result-ring" style="--score:'+pct+'%"><div><b>'+correct+' / '+cq.questions.length+'</b></div></div><p>'+(pass?'エピソード「'+E(l.episode)+'」を'+(first?'解放しました。':'再び楽しめます。'):'80%以上、原理3問すべて正解が達成条件です。解説を復習しましょう。')+'</p><div class="hero-actions">'+(pass?'<button class="primary" data-course-action="episode" data-lesson="'+l.id+'">▶ 物語を見る</button><button class="secondary" data-course-action="nextLesson" data-lesson="'+l.id+'">次へ →</button>':'<button class="primary" data-course-action="lesson" data-lesson="'+l.id+'">原理を復習する</button>')+'<button class="secondary" data-course-action="world" data-world="'+l.world+'">章の一覧へ</button></div></div><div class="card result-review"><h2>答え合わせ・なぜ？</h2>'+cq.answers.map(a=>'<div class="chapter-line"><div><b>'+E(a.q.question)+'</b><p class="small">解答：'+E(a.q.options[a.chosen])+' ／ 正解：'+E(a.q.options[a.q.correct])+'</p><p class="why-detail">'+E(a.q.explain)+'</p></div><span class="tag '+(a.ok?'good':'rose')+'">'+(a.ok?'正解':'要復習')+'</span></div>').join('')+'</div></section>';
 if(pass){sfx('clear');openLessonEpisode(l.id,'lesson')}
}
function advanceLesson(id){closeModal();if(id%7===0)openStage(Math.ceil(id/7));else openLesson(id+1)}
cinemaGallery=function(){
 let done=courseDone();app.innerHTML=heading('物語アルバム','三人の研究の思い出',done+' / 84 のレッスン短編を解放。章の物語もここから。','home')+STAGES.map(s=>'<details class="card album-world" '+(s.id===nextLesson().world?'open':'')+'><summary><b>'+E(s.title)+'</b> <span class="tag">'+worldDone(s.id)+'/7</span></summary><div class="cinema-grid">'+byWorld(s.id).map(l=>'<article class="card reel-card"><div class="reel-image"><img loading="lazy" decoding="async" src="'+CINEMA_ART[STORIES[s.id-1].bg]+'" alt=""><img loading="lazy" decoding="async" class="reel-character" src="'+CINEMA_ART['p'+l.child+'_1']+'" alt=""></div><div class="reel-body"><h3>'+E(l.episode)+'</h3><p class="small">'+E(l.title)+'</p><button class="primary big" data-course-action="episode" data-lesson="'+l.id+'" '+(!save.course[l.id]?.cleared?'disabled':'')+'>'+(save.course[l.id]?.cleared?'▶ 15秒の物語':'レッスン達成で解放')+'</button></div></article>').join('')+'</div><div class="hero-actions"><button class="secondary" data-reel="'+s.id+'" data-mode="chem">▶ 章の化学映像</button><button class="primary" data-reel="'+s.id+'" data-mode="story" '+(!(save.passed[s.id]&&worldDone(s.id)===7)?'disabled':'')+'>▶ 章の達成物語</button></div></details>').join('');
};
const v2Book=book;
book=function(){
 v2Book();let total=QUESTIONS.filter(q=>save.review[q.id]).length;let weak=LESSONS.filter(l=>!save.course[l.id]?.cleared||COURSE_QUESTIONS.some(q=>q.lesson===l.id&&save.review[q.id]?.wrong>0&&save.review[q.id]?.streak<2));
 app.insertAdjacentHTML('afterbegin','<div class="card course-review"><h2>習熟ダッシュボード</h2><div class="cards">'+stat('✿','習得レッスン',courseDone()+'/84')+stat('▤','解いた問題',total+'/'+QUESTIONS.length)+stat('↻','復習候補',weak.length+'レッスン')+'</div><p class="sub">問題の誤答は即復習、正解は1・3・7・14日後に再確認。章のクリアと、レッスン習得、模試成績は別々に記録します。</p><div class="hero-actions"><button class="primary" data-course-action="lesson" data-lesson="'+(weak[0]?.id||1)+'">次の未習得・弱点レッスン</button></div></div>');
};
const v2ExamHome=examHome;
examHome=function(){
 if(exam&&!exam.finished){showExam();return}v2ExamHome();let last=save.exams.slice(-3),ok=last.length===3&&last.every(x=>x.score>=80);
 app.insertAdjacentHTML('afterbegin','<div class="card exam-readiness"><h2>合格に向けた学習指標</h2><p>レッスン '+courseDone()+'/84、12章、模擬試験60分。学習上の目標は模試3回連続80点以上＋全レッスン習得＋弱点復習です。</p><p class="note">'+(ok&&courseDone()===84?'目標指標に到達。次は実際の過去問と他科目で確認しましょう。':'独自教材の目安です。実際の合否や公式合格点とは異なります。')+'</p></div>');
};
startExam=function(){
 let qs=[];for(const s of STAGES){let pool=QUESTIONS.filter(q=>q.stage===s.id);let take=(a)=>{let fresh=a.filter(q=>!save.examSeen[q.id]);return shuffled(fresh.length?fresh:a)[0]};let one=take(pool.filter(q=>!q.advanced));let two=take(pool.filter(q=>q.pattern==='integrated'));qs.push(one,two)}
 qs.forEach(q=>save.examSeen[q.id]=true);persist();exam={questions:shuffled(qs),answers:{},i:0,end:Date.now()+3600000,finished:false};showExam();
};
checkQuiz=function(){if(quiz&&!quiz.checked&&quiz.chosen!==null)sfx(quiz.chosen===quiz.questions[quiz.i].correct?'correct':'wrong');oldCheckQuiz()};
checkLab=function(){if(labStage&&labStage.target(labState))sfx('clear');else sfx('wrong');oldCheckLab()};
finishExam=function(){oldFinishExam();sfx('clear')};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;
 if(soundSettings.enabled&&!['toggleAudio','soundStart','voiceTest','askVoice','whyVoice','quizVoice','episodeRead','sfxTest'].includes(d.courseAction))setupAudio();
 // The original app handles legacy controls separately.
 if(d.courseChoice!==undefined&&courseQuiz&&!courseQuiz.checked){courseQuiz.chosen=Number(d.courseChoice);sfx();showCourseQuiz();return}
 if(d.nav||d.stage||d.action==='cancelModal')stopSpeech();
 if(!d.courseAction)return;
 switch(d.courseAction){
  case 'world':openWorld(Number(d.world));break;
  case 'lesson':openLesson(Number(d.lesson));break;
  case 'step':lessonStep=Number(d.index);$('#lessonFlow').innerHTML=lessonIllustration(lessonView);sfx();break;
  case 'askVoice':case 'whyVoice':case 'quizVoice':case 'voiceTest':case 'episodeRead':{
   soundSettings.enabled=true;soundSettings.voice=true;soundStore();setupAudio();refreshAudioBtn();
   let who,line;
   if(d.courseAction==='askVoice'){who=MOVIE_NAMES[lessonView.child];line=lessonView.ask}
   if(d.courseAction==='whyVoice'){who='ジュゼフィーヌ';line=lessonView.why}
   if(d.courseAction==='quizVoice'){who=MOVIE_NAMES[(courseQuiz.lesson.child+courseQuiz.i)%2+1];line=courseQuiz.questions[courseQuiz.i].question}
   if(d.courseAction==='voiceTest'){who=MOVIE_NAMES[Number(d.person)];line=who==='冴月'?'ママ、今日はどんな研究をするの？':'ママ、お花の中の分子を見てみたいな！'}
   if(d.courseAction==='episodeRead'){[who,line]=window.currentEpisode?.()||episodeBeat(LESSONS[Number(d.lesson)-1],0)}
   if(!speakLine(who,line)){let status=$('#voiceStatus')||$('#episodeStatus');if(status)status.textContent=voiceText();else{b.textContent='🔊 読み上げを再試行';b.setAttribute('aria-label','日本語読み上げを再試行')}}
   break;
  }
  case 'startLessonQuiz':startLessonQuiz();break;
  case 'checkQuestion':checkCourseQuestion();break;
  case 'nextQuestion':nextCourseQuestion();break;
  case 'episode':openLessonEpisode(Number(d.lesson),'gallery');break;
  case 'nextLesson':advanceLesson(Number(d.lesson));break;
  case 'sound':soundPanel();break;
  case 'toggleAudio':toggleSound();break;
  case 'soundStart':startSound(true,true);break;
  case 'sfxTest':soundSettings.enabled=true;soundSettings.sfx=true;soundStore();setupAudio();sfx('test');break;
 }
},true);
document.addEventListener('change',e=>{if(e.target.id==='voiceChoice'){soundSettings.voiceURI=e.target.value;soundStore();stopSpeech();return}let k=e.target.dataset.sound;if(!k)return;soundSettings[k]=k==='volume'?Number(e.target.value):e.target.checked;soundStore();if(soundSettings.enabled)setupAudio();else{pauseBgm();if(sfxAudio)sfxAudio.pause()}if(!soundSettings.enabled||!soundSettings.voice)stopSpeech();updateSoundGain();refreshAudioBtn()});
modal.addEventListener('close',()=>{stopEpisode();stopSpeech()});
document.addEventListener('visibilitychange',onAudioVisibility);
if('speechSynthesis' in window)window.speechSynthesis.getVoices();
go('home',false);

pickStage=function(w){
 const old=QUESTIONS.filter(q=>q.stage===w&&!q.lesson&&q.pattern!=='integrated');
 let ls=shuffled(byWorld(w)).slice(0,5),qs=ls.map((l,i)=>{let b=COURSE_QUESTIONS.filter(q=>q.lesson===l.id),pool=i%2?b.filter(q=>q.pattern!=='concept'):b.filter(q=>q.pattern==='concept');if(!pool.length)pool=b;let fresh=pool.filter(q=>!save.review[q.id]);return shuffled(fresh.length?fresh:pool)[0]});
 return shuffled([shuffled(old)[0],...qs]);
};
