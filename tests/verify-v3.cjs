const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),store=new Map(),nodes=new Map();let checks=0,spoken=[];
const check=(cond,msg)=>{assert.ok(cond,msg);checks++};
function el(k){if(!nodes.has(k)){let x={innerHTML:'',textContent:'',className:'',disabled:false,open:false,hidden:false,isConnected:true,dataset:{},style:{},classList:{toggle(){}},focus(){},addEventListener(){},removeEventListener(){},querySelector(){return null},showModal(){this.open=true},close(){this.open=false},insertAdjacentHTML(where,s){this.innerHTML=s+this.innerHTML},getBoundingClientRect(){return {width:640,height:360}},setAttribute(){},scrollIntoView(){},appendChild(){}};if(/Canvas|Mini|Movie$/.test(k))Object.assign(x,{getContext:()=>createCanvas(640,360).getContext('2d'),width:640,height:360});nodes.set(k,x)}return nodes.get(k)}
const doc={querySelector:el,querySelectorAll:()=>[],getElementById:k=>el('#'+k),addEventListener(){},createElement:t=>t==='canvas'?createCanvas(640,360):{click(){},addEventListener(){},setAttribute(){},remove(){},play(){return Promise.resolve()},pause(){},load(){}}};
class MockImage{set src(s){this._src=s;this.onload?.()} get width(){return 100} get height(){return 100}}
class AudioMock{constructor(){this.state='running';this.currentTime=1;this.destination={}}createGain(){return {gain:{value:0,setTargetAtTime(){},setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}}}createOscillator(){return {frequency:{value:0},connect(){},start(){},stop(){}}}resume(){return Promise.resolve()}suspend(){return Promise.resolve()}}
const context=vm.createContext({console,document:doc,window:{scrollTo(){},devicePixelRatio:1,addEventListener(){},matchMedia(){return {matches:false}},AudioContext:AudioMock,speechSynthesis:{getVoices(){return [{lang:'ja-JP',localService:true,name:'mock-ja'}]},cancel(){},speak(u){spoken.push({pitch:u.pitch,lang:u.lang,text:u.text})}}},SpeechSynthesisUtterance:class{constructor(s){this.text=s}},Image:MockImage,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},navigator:{},location:{protocol:'file:'},ResizeObserver:class{observe(){}disconnect(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){},performance:{now:()=>0},Date,Math,Blob,URL});
for(let f of ['data.js','course-data.js','exam-cases.js','visual.js','art.js','cinema-core.js','sound.js','episodes.js','app.js','lesson-lab.js','course-ui.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),context,{filename:f});
const run=s=>vm.runInContext(s,context);
check(run('LESSONS.length===84&&STAGES.length===12&&STAGES.every(s=>LESSONS.filter(l=>l.world===s.id).length===7)'),'84 lessons worlds');
check(run('QUESTIONS.length===1627&&COURSE_QUESTIONS.length===1386&&NUM_PATTERNS.length===48'),'bank counts');
check(run('new Set(QUESTIONS.map(q=>q.id)).size===QUESTIONS.length'),'unique ids');
check(run('new Set(QUESTIONS.map(q=>q.question)).size===QUESTIONS.length'),'unique question strings');
check(run('QUESTIONS.every(q=>q.options.length===4&&new Set(q.options).size===4&&q.options[q.correct]!==undefined&&q.explain.length>0)'),'all question options');
check(run('LESSONS.every(l=>l.questions.length===3&&l.why.length>25&&l.steps.length===3&&COURSE_QUESTIONS.filter(q=>q.lesson===l.id&&q.pattern==="concept").length===3)'),'concepts and examples');
check(run('new Set(LESSONS.map(l=>l.episode)).size===84&&new Set(LESSONS.map(l=>l.ending)).size===84'),'unique stories');
check(el('#app').innerHTML.includes('薬学への道')&&el('#app').innerHTML.includes('data:image/jpeg;base64,'),'home');
run("soundSettings.enabled=true;setupAudio();speakLine('冴月','ママ');speakLine('ジョビーナ','お花');sfx('correct')");check(spoken.length===2&&spoken[0].pitch!==spoken[1].pitch,'voice pitch distinct (mock)');
run("go('map')");check(el('#app').innerHTML.includes('12の研究世界'),'map');
for(let id=1;id<=84;id++){
 run('openLesson('+id+')');check(el('#app').innerHTML.includes('なぜ、そうなるの？')&&el('#app').innerHTML.includes('具体例を一歩ずつ'),'lesson '+id);
 run('startLessonQuiz()');check(run('courseQuiz.questions.length>=3&&courseQuiz.questions.every(q=>q.lesson==='+id+')'),'lesson pool '+id);
 if(id===1){run('courseQuiz.chosen=(courseQuiz.questions[0].correct+1)%4;checkCourseQuestion();nextCourseQuestion()');while(run('courseQuiz.i<courseQuiz.questions.length'))run('courseQuiz.chosen=courseQuiz.questions[courseQuiz.i].correct;checkCourseQuestion();nextCourseQuestion()');check(!run('save.course[1].cleared'),'wrong concept blocks mastery');check(run('countDue()')>0,'wrong immediately due');run('openLesson(1);startLessonQuiz()')}
 let n=run('courseQuiz.questions.length');for(let j=0;j<n;j++)run('courseQuiz.chosen=courseQuiz.questions[courseQuiz.i].correct;checkCourseQuestion();nextCourseQuestion()');
 check(run('save.course['+id+'].cleared'),'mastery '+id);check(el('#modalBody').innerHTML.includes('episodeCanvas')&&el('#modalBody').innerHTML.includes('episodeMP4'),'reward '+id);run('closeModal()');
}
check(run('courseDone()===84'),'all mastered');check(run('save.xp')===84*35,'lesson XP');
for(let i=1;i<=12;i++){
 run('openWorld('+i+')');check((el('#app').innerHTML.match(/class="lesson-tile"/g)||[]).length===7,'world '+i);
 run('openStage('+i+');labState=previewState(labStage);updateLab();checkLab();closeModal();startQuiz('+i+')');check(run('quiz.questions.length===6'),'chapter quiz '+i);
 for(let j=0;j<6;j++)run('quiz.chosen=quiz.questions[quiz.i].correct;checkQuiz();nextQuiz()');
 check(run('save.passed['+i+']&&save.reels['+i+']'),'chapter mastery '+i);run('closeModal()');
}
run("go('cinema')");check((el('#app').innerHTML.match(/data-course-action="episode"/g)||[]).length===84,'album rewards');
run("go('book')");check(el('#app').innerHTML.includes('習熟ダッシュボード'),'review');
run("go('exam');startExam()");check(run('exam.questions.length===24&&new Set(exam.questions.map(q=>q.stage)).size===12&&exam.questions.filter(q=>q.advanced).length===12'),'exam composition');
run('exam.questions.forEach((q,i)=>exam.answers[i]=q.correct);finishExam()');check(run('save.exams.at(-1).score===100'),'exam score');
check(store.has('pharma-jam-v1'),'saved progress');
(async()=>{
 const art={};for(const f of fs.readdirSync(path.join(root,'assets/cinema')))art[f.replace(/\.(png|jpg)$/,'')]=await loadImage(path.join(root,'assets/cinema',f));
 context.artActual=art;const hashes=new Set();for(let id=1;id<=96;id++){let c=createCanvas(480,270);context.canvasActual=c;let hash=[];for(let p of [.05,.48,.89]){run('drawRewardScene(canvasActual,artActual,'+(id<=84?'LESSONS['+(id-1)+']':'CHAPTER_EPISODES['+(id-85)+']')+','+p+')');let b=c.toBuffer('image/png');check(b.length>5000,'render '+id+' '+p);hash.push(crypto.createHash('sha256').update(b).digest('hex'));if(id===1&&p===.48)fs.writeFileSync(path.join(root,'tests','v3-episode-preview.png'),b)}check(new Set(hash).size===3,'three distinct frames '+id);hashes.add(hash.join(''))}
 check(hashes.size===96,'96 distinct frame sequences');
 check(run('Object.keys(DEMOS).length===31'),'31 targeted demos');for(const id of run('Object.keys(DEMOS).map(Number)')){const c=createCanvas(640,340);context.canvasActual=c;let ds=new Set();for(const val of run('[DEMOS['+id+'].min,DEMOS['+id+'].val,DEMOS['+id+'].max]')){run('drawDemo(canvasActual,DEMOS['+id+'],'+val+')');let b=c.toBuffer('image/png');check(b.length>2000,'demo '+id);ds.add(crypto.createHash('sha256').update(b).digest('hex'));if(id===39&&val===20)fs.writeFileSync(path.join(root,'tests','v3-demo-preview.png'),b)}check(ds.size>=2,'demo changes '+id)}
 for(let i=1;i<=12;i++){let c=createCanvas(480,280);context.canvasActual=c;run('drawScene(canvasActual,STAGES['+(i-1)+'],previewState(STAGES['+(i-1)+']),{time:1.4})');check(c.toBuffer('image/png').length>5000,'model '+i)}
 console.log('PASS '+checks+' assertions (data, mocked-DOM all lessons and chapters, all 96 scenes natively rendered, exam, voice routing and persistence)');
})().catch(e=>{console.error(e);process.exit(1)});
