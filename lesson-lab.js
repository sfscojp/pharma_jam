'use strict';
// Targeted quantitative visualizations, each explicitly labelled as a simplified model.
const DEMOS={
4:{input:'中性子の数',min:0,max:12,step:1,val:8,kind:'atom',title:'陽子8個の原子核',hint:'陽子数は固定。中性子が増えると質量数だけが変わります。',read:x=>['原子番号 8 / 質量数 '+(8+x),'陽子8、中性子'+x+'、電子8'],data:x=>({p:8,n:x,e:8})},
5:{input:'³⁷Clの割合 (%)',min:0,max:100,step:5,val:25,kind:'bars',title:'同位体の重み付き平均',hint:'35と37の平均は、存在比の大きい側へ近づきます。',read:x=>['平均相対質量 '+num(35*(1-x/100)+37*x/100), '35×'+num(1-x/100)+'＋37×'+num(x/100)],data:x=>({labels:['³⁵Cl','³⁷Cl'],values:[100-x,x],max:100,unit:'%'})},
6:{input:'電子の数',min:8,max:13,step:1,val:11,kind:'atom',title:'Naの電荷',hint:'陽子11個は変わらず、電子数との差が電荷。仮想比較であり全状態が安定なイオンではありません。',read:x=>['電荷 '+(11-x>0?'+':'')+(11-x),'11−'+x+'＝'+(11-x)],data:x=>({p:11,n:12,e:x})},
13:{input:'結晶格子の原子配置',min:1,max:3,step:1,val:3,kind:'lattice',title:'単位格子と分担',hint:'頂点は1/8、面心は1/2、体心は1個として数えます。',read:x=>[['','単純立方格子：1個','体心立方格子：2個','面心立方格子：4個'][x],['','8×1/8','8×1/8＋1','8×1/8＋6×1/2'][x]],data:x=>({grid:x})},
16:{input:'水分子の物質量 (mol)',min:1,max:6,step:1,val:2,kind:'molecules',title:'1分子にH原子2個',hint:'画面上は1模型＝1 molの模式表示。実際の粒子数はN_A倍です。',read:x=>['H原子 '+2*x+' mol / O原子 '+x+' mol','H₂Oの物質量×2、×1'],data:x=>({n:x})},
17:{input:'水の質量 (g)',min:0,max:108,step:18,val:36,kind:'bars',title:'水18gが1mol',hint:'各18gが1セット分の粒子数。質量と物質量は比例します。',read:x=>[num(x/18)+' mol',x+' ÷ 18 g/mol'],data:x=>({labels:['質量(g)','1mol分の質量(g)'],values:[x,18],max:108,unit:'g'})},
18:{input:'気体の物質量 (mol)',min:.25,max:2,step:.25,val:1,kind:'gas',title:'標準状態のモル体積',hint:'0℃・1atm。粒子数と体積が比例する様子を模式化しています。',read:x=>[num(22.4*x)+' L','V=22.4×'+x],data:x=>({volume:x/2,dots:Math.round(x*24)})},
19:{input:'鎖式アルカンの炭素数',min:1,max:12,step:1,val:3,kind:'bars',title:'炭素と水素の質量比',hint:'原子の個数比と質量比は別。原子量を掛けた棒を比較します。',read:x=>['Cの質量割合 '+num(1200*x/(14*x+2))+'%','C='+12*x+' g/mol、H='+(2*x+2)+' g/mol'],data:x=>({labels:['Cの質量','Hの質量'],values:[12*x,2*x+2],max:150,unit:'g/mol'})},
24:{input:'N₂の物質量 (mol)',min:1,max:6,step:1,val:2,kind:'bars',title:'反応式の係数比 1:3:2',hint:'棒の高さは物質量。質量の比ではありません。',read:x=>['N₂ '+x+' / H₂ '+3*x+' / NH₃ '+2*x+' mol','N₂＋3H₂→2NH₃'],data:x=>({labels:['N₂','H₂','NH₃'],values:[x,3*x,2*x],max:18,unit:'mol'})},
25:{input:'O₂の量 (mol)',min:0,max:6,step:1,val:2,kind:'bars',title:'水生成の限量反応物',hint:'H₂は4mol固定。O₂を増やしてもH₂が尽きれば水は増えません。',read:x=>['生成H₂O '+2*Math.min(2,x)+' mol','O₂余り '+Math.max(0,x-2)+' mol、H₂余り '+Math.max(0,4-2*x)+' mol'],data:x=>({labels:['H₂初期','O₂初期','H₂O生成','O₂余り'],values:[4,x,2*Math.min(2,x),Math.max(0,x-2)],max:6,unit:'mol'})},
30:{input:'溶質質量 (g)（全体100g）',min:0,max:40,step:5,val:10,kind:'bars',title:'溶液全体と溶質',hint:'分母は溶液全体100g。溶媒だけを分母にしないこと。',read:x=>[x+' 質量%','溶質'+x+'g ÷ 溶液100g ×100'],data:x=>({labels:['溶質','溶媒'],values:[x,100-x],max:100,unit:'g'})},
31:{input:'溶質の物質量 (mol)',min:.05,max:.5,step:.05,val:.2,kind:'solution',title:'モル濃度 c=n/V',hint:'体積0.5L固定。粒子を増やすと濃くなる模式表示です。',read:x=>[num(x/.5)+' mol/L','n='+num(x)+'mol、V=0.50L'],data:x=>({volume:.5,dots:Math.round(x*70)})},
32:{input:'希釈後の体積 (L)',min:.25,max:1,step:.05,val:.5,kind:'solution',title:'希釈で粒子数は一定',hint:'溶質0.05molを固定。容器の水位を変えると密度だけ変化。',read:x=>[num(.05/x)+' mol/L','c=0.05÷'+num(x)],data:x=>({volume:x,dots:18})},
33:{input:'低温での溶解度 (g/水100g)',min:10,max:60,step:5,val:25,kind:'bars',title:'析出した結晶の質量',hint:'水100g、高温で溶質60g。溶解度が下がった分だけ結晶になります。',read:x=>['析出 '+(60-x)+' g','60−'+x+'＝'+(60-x)],data:x=>({labels:['溶けて残る','析出する'],values:[x,60-x],max:60,unit:'g'})},
34:{input:'質量モル濃度 (mol/kg)',min:0,max:2,step:.1,val:1,kind:'graph',title:'凝固点降下の直線関係',hint:'非電解質の希薄水溶液の近似。ΔTf=1.86m。',read:x=>['凝固点 '+num(-1.86*x)+' ℃','降下量 1.86×'+num(x)+' K'],data:x=>({min:0,max:2,ymin:0,ymax:4,fn:t=>1.86*t,point:x,xLabel:'m (mol/kg)',yLabel:'ΔTf (K)'})},
37:{input:'pH (25℃)',min:0,max:14,step:1,val:5,kind:'ph',title:'対数のものさし',hint:'pHが1下がるとH⁺濃度が10倍になります。中性は25℃でpH7。',read:x=>['[H⁺] = 10^'+(-x)+' mol/L','pOH='+ (14-x)],data:x=>({ph:x})},
38:{input:'NaOHを加えた体積 (mL)',min:0,max:40,step:2,val:20,kind:'bars',title:'酸と塩基の当量',hint:'0.1M HCl 20mLに0.1M NaOHを添加。H⁺とOH⁻は1:1で中和します。',read:x=>['酸当量 2.0mmol / 塩基 '+num(.1*x)+'mmol',x===20?'当量点':x<20?'酸が余る':'塩基が余る'],data:x=>({labels:['初期H⁺','添加OH⁻','余剰H⁺','余剰OH⁻'],values:[2,.1*x,Math.max(0,2-.1*x),Math.max(0,.1*x-2)],max:4,unit:'mmol'})},
39:{input:'NaOH滴下量 (mL)',min:0,max:40,step:1,val:20,kind:'graph',title:'強酸・強塩基の滴定曲線',hint:'25℃、0.1M HCl 20mL、0.1M NaOH、体積加成。水の電離は当量点以外で無視した近似。',read:x=>['pH ≈ '+num(x===20?7:x<20?-Math.log10((2-.1*x)/(20+x)):14+Math.log10((.1*x-2)/(20+x))),'当量点は20mL'],data:x=>({min:0,max:40,ymin:0,ymax:14,fn:t=>Math.abs(t-20)<.0001?7:t<20?-Math.log10((2-.1*t)/(20+t)):14+Math.log10((.1*t-2)/(20+t)),point:x,xLabel:'NaOH (mL)',yLabel:'pH'})},
40:{input:'電離度 (%)',min:1,max:10,step:1,val:1,kind:'bars',title:'弱酸の電離した割合',hint:'初濃度0.10mol/L。電離度の変化とH⁺濃度の関係（任意条件の模式比較）。',read:x=>['[H⁺] '+num(.1*x/100)+' mol/L','未電離 '+(100-x)+'%'],data:x=>({labels:['未電離HA','電離A⁻'],values:[100-x,x],max:100,unit:'%'})},
45:{input:'MnO₄⁻の物質量 (mol)',min:1,max:6,step:1,val:1,kind:'bars',title:'酸化還元の電子係数',hint:'酸性条件でMnO₄⁻からMn²⁺、1molあたり5molの電子。',read:x=>['電子 '+5*x+' mol','酸化数 +7→+2：5電子受容'],data:x=>({labels:['MnO₄⁻','e⁻'],values:[x,5*x],max:30,unit:'mol'})},
48:{input:'電流 (A)',min:.5,max:3,step:.5,val:2,kind:'graph',title:'電流と電気量',hint:'時間965秒固定。電流が倍なら電気量も倍。',read:x=>['Q = '+num(x*965)+' C','電子 '+num(x*965/96500)+' mol'],data:x=>({min:0,max:3,ymin:0,ymax:3000,fn:t=>t*965,point:x,xLabel:'電流 (A)',yLabel:'Q (C)'})},
51:{input:'気体体積 (L)',min:1,max:4,step:.25,val:2,kind:'gas',title:'ボイルの法則',hint:'温度・物質量一定、pV=4 atm·L。粒子数を固定し体積を変える。',read:x=>['圧力 '+num(4/x)+' atm','pV=4 atm·L'],data:x=>({volume:x/4,dots:30})},
53:{input:'Aのモル分率',min:0,max:1,step:.05,val:.25,kind:'bars',title:'混合気体の分圧',hint:'理想気体の全圧200kPa固定。分圧の和は全圧。',read:x=>['A '+num(200*x)+' kPa / B '+num(200*(1-x))+' kPa','p_A=x_A P'],data:x=>({labels:['Aの分圧','Bの分圧'],values:[200*x,200*(1-x)],max:200,unit:'kPa'})},
55:{input:'B→CのΔH (kJ)',min:-80,max:80,step:10,val:40,kind:'bars',title:'ヘスの法則・経路によらない',hint:'A→B=-100kJ固定。A→Cは両変化の和。',read:x=>['A→C = '+(-100+x)+' kJ','−100 ＋ ('+x+')'],data:x=>({labels:['A→B','B→C','A→C'],values:[-100,x,-100+x],max:200,unit:'kJ',signed:true})},
57:{input:'反応物濃度 [A] (mol/L)',min:.5,max:3,step:.25,val:1,kind:'graph',title:'速度式 v=k[A]²',hint:'例としてk=1の二次反応。濃度を2倍にすると速度が4倍。',read:x=>['v = '+num(x*x)+'（k=1の例）','v ∝ [A]²'],data:x=>({min:0,max:3,ymin:0,ymax:9,fn:t=>t*t,point:x,xLabel:'[A] (mol/L)',yLabel:'相対速度'})},
58:{input:'触媒による障壁低下 (模式値)',min:0,max:40,step:5,val:30,kind:'graph',title:'エネルギーの山の高さ',hint:'始点・終点は同じ。触媒経路は山が低く、ΔHは変わりません。',read:x=>['障壁 '+(80-x)+'（相対値）','始点=20、終点=0、ΔH=−20'],data:x=>({min:0,max:1,ymin:0,ymax:110,fn:t=>20*(1-t)+(90-x)*Math.sin(Math.PI*t)**2,other:t=>20*(1-t)+90*Math.sin(Math.PI*t)**2,point:.5,xLabel:'反応進行',yLabel:'相対エネルギー'})},
61:{input:'平衡定数 Kc',min:1,max:10,step:1,val:4,kind:'bars',title:'A ⇄ B の平衡組成',hint:'初期A=1mol/L、B=0。Kが大きいほどB側へ。',read:x=>['[A] '+num(1/(1+x))+' / [B] '+num(x/(1+x))+' mol/L','K=[B]/[A]'],data:x=>({labels:['A','B'],values:[1/(1+x),x/(1+x)],max:1,unit:'mol/L'})},
71:{input:'炭素数 n',min:1,max:8,step:1,val:3,kind:'chain',title:'鎖式アルカン CₙH₂ₙ₊₂',hint:'炭素は4結合。両端と内部でHの数が異なります。模式平面構造。',read:x=>['C'+x+'H'+(2*x+2),'H=2n+2'],data:x=>({n:x})},
79:{input:'直鎖ペプチドのアミノ酸残基数',min:2,max:10,step:1,val:4,kind:'chain',title:'隣接する残基の結合数',hint:'残基n個の直鎖には結合がn−1個。アミノ酸の立体形ではなく連結数を示します。',read:x=>['ペプチド結合 '+(x-1)+'個',x+'−1'],data:x=>({n:x,polymer:true,label:'残基'})},
81:{input:'つなげる単量体の個数',min:1,max:8,step:1,val:4,kind:'chain',title:'付加重合の鎖長',hint:'―CH₂―CH₂―の繰返しを模式化。二重結合が開いて連結します。',read:x=>['繰り返し単位 '+x+'個','炭素原子 '+2*x+'個'],data:x=>({n:x,polymer:true,label:'C₂H₄'})},
83:{input:'平均重合度',min:100,max:1000,step:100,val:500,kind:'graph',title:'平均分子量と重合度',hint:'ポリエチレンの単位式量28。末端の質量を無視。',read:x=>['平均分子量 ≈ '+28*x,'28×'+x],data:x=>({min:0,max:1000,ymin:0,ymax:28000,fn:t=>28*t,point:x,xLabel:'平均重合度',yLabel:'平均分子量'})}
};
let demoValue=0,demoFrame=0;
function demoHTML(l){let d=DEMOS[l.id];if(!d)return '';demoValue=d.val;return '<article class="card visual-demo"><div class="eyebrow">動かして理解する</div><h2>'+E(d.title)+'</h2><canvas id="demoCanvas" width="640" height="340" aria-label="'+E(d.title)+'"></canvas><div id="demoReadout" class="demo-readout"></div><label for="demoRange">'+E(d.input)+'</label><input id="demoRange" type="range" min="'+d.min+'" max="'+d.max+'" step="'+d.step+'" value="'+d.val+'"><p class="small">'+E(d.hint)+'</p></article>'}
function updateDemo(l){
 const d=DEMOS[l.id],canvas=$('#demoCanvas');if(!d||!canvas)return;
 let values=d.read(demoValue);$('#demoReadout').innerHTML='<strong>'+E(values[0])+'</strong><span>'+E(values[1])+'</span>';drawDemo(canvas,d,demoValue,0)
}
function mountDemo(l){let d=DEMOS[l.id],r=$('#demoRange');if(!d||!r)return;updateDemo(l);r.addEventListener('input',()=>{demoValue=Number(r.value);updateDemo(l)})}
function drawDemo(canvas,d,x,t=0){
 let g=canvas.getContext('2d'),W=canvas.width,H=canvas.height,data=d.data(x);g.save();g.setTransform(W/640,0,0,H/340,0,0);g.fillStyle='#f3f5e8';g.fillRect(0,0,640,340);g.font=movieFont(17);g.textAlign='center';g.fillStyle='#345445';
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.strokeStyle='#294b3d33';g.lineWidth=1;g.stroke()};
 const line=(x,y,a,b,c='#6f8c6a',w=3)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()};
 if(d.kind==='bars'){
  const w=510/data.values.length,base=data.signed?170:270,hh=data.signed?105:210;
  line(52,base,614,base,'#8da18a',1);data.values.forEach((v,i)=>{let bx=70+i*w,bh=Math.abs(v)/data.max*hh;g.fillStyle=['#789c76','#e1b497','#9d8cb9','#dbbd75'][i%4];g.fillRect(bx, v>=0?base-bh:base,w*.62,bh);g.fillStyle='#304b36';g.fillText(num(v)+' '+data.unit,bx+w*.31,v>=0?base-bh-9:base+bh+18);g.fillText(data.labels[i],bx+w*.31,306,w-8)})
 }else if(d.kind==='atom'){
  const cx=320,cy=160;for(let r of [100,141]){g.strokeStyle='#a8beb1';g.lineWidth=1.4;g.beginPath();g.ellipse(cx,cy,r,r*.75,0,0,7);g.stroke()}
  let n=data.p+data.n;for(let i=0;i<n;i++){let a=i*2.39996,r=9*Math.sqrt(i);dot(cx+r*Math.cos(a),cy+r*Math.sin(a),10,i<data.p?'#b37483':'#83aa7d')}
  for(let i=0;i<data.e;i++){let r=i<2?100:141,a=i*2.4;dot(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.75,7,'#e5b45f')}
  g.textAlign='left';g.fillStyle='#b37483';g.fillText('● 陽子',30,306);g.fillStyle='#6b9c69';g.fillText('● 中性子',150,306);g.fillStyle='#ad7c31';g.fillText('● 電子',300,306)
 }else if(d.kind==='molecules'){
  for(let i=0;i<data.n;i++){let cx=110+(i%3)*190,cy=95+Math.floor(i/3)*154;line(cx,cy,cx-33,cy+32,'#a5a79a',6);line(cx,cy,cx+33,cy+32,'#a5a79a',6);dot(cx,cy,24,'#ca7b84');dot(cx-33,cy+32,14,'#fffdf7');dot(cx+33,cy+32,14,'#fffdf7');g.fillStyle='#fff';g.fillText('O',cx,cy+6);g.fillStyle='#3c5040';g.fillText('H',cx-33,cy+38);g.fillText('H',cx+33,cy+38)}
 }else if(d.kind==='solution'||d.kind==='gas'){
  let vol=data.volume,top=d.kind==='solution'?290-250*vol:34,bottom=295,right=d.kind==='gas'?60+550*vol:580,left=60;
  g.strokeStyle='#7b9b8e';g.lineWidth=5;g.strokeRect(left,30,right-left,265);
  g.fillStyle=d.kind==='solution'?'#a6d8d17a':'#dce6c970';g.fillRect(left+3,top,right-left-6,bottom-top);
  for(let i=0;i<data.dots;i++){let dx=left+12+((i*.61803398875)%1)*(right-left-24),dy=top+10+((i*.41421356237)%1)*(bottom-top-20);dot(dx,dy,6,'#b98091')}
  g.fillStyle='#375544';g.fillText(d.kind==='solution'?'溶質粒子の模式図':'粒子が壁面に衝突する空間',320,325)
 }else if(d.kind==='ph'){
  const colors=['#ae4c6c','#c65e6d','#d87875','#e09c73','#e6b775','#e8d08a','#c2cf78','#8eae7c','#73a996','#679eaa','#748abd','#8b78b5','#9875ae','#9165a4','#83568e'];
  colors.forEach((c,i)=>{g.fillStyle=c;g.fillRect(18+i*40,115,40,80);g.fillStyle='#304b36';g.fillText(i,38+i*40,221)});
  let px=38+data.ph*40;line(px,60,px,110,'#2b4735',5);g.fillStyle='#2b4735';g.fillText('pH '+data.ph,px,49);g.fillText('酸性 ←　　　　　　中性　　　　　　→ 塩基性',320,280)
 }else if(d.kind==='graph'){
  const L=82,R=610,T=27,B=280,X=t=>L+(t-data.min)/(data.max-data.min)*(R-L),Y=v=>B-(v-data.ymin)/(data.ymax-data.ymin)*(B-T);
  g.strokeStyle='#ccd6c2';g.lineWidth=1;for(let i=0;i<=4;i++){let yy=T+i*(B-T)/4;line(L,yy,R,yy,'#ccd6c2',1);g.textAlign='right';g.fillStyle='#476347';g.fillText(num(data.ymax-i*(data.ymax-data.ymin)/4),L-8,yy+5)}
  line(L,T,L,B,'#526b50',2);line(L,B,R,B,'#526b50',2);g.textAlign='center';g.fillStyle='#365541';g.fillText(data.xLabel,350,328);g.fillText(data.yLabel,80,17,150);g.fillText(num(data.min),L,302);g.fillText(num(data.max),R,302);
  const plot=(fn,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<=200;i++){let v=data.min+(data.max-data.min)*i/200, yy=movieClamp(Y(fn(v)),T,B);if(i===0)g.moveTo(X(v),yy);else g.lineTo(X(v),yy)}g.stroke()};
  if(data.other)plot(data.other,'#bcb9a8',2);plot(data.fn,'#608d65',5);let px=X(data.point),py=movieClamp(Y(data.fn(data.point)),T,B);line(px,B,px,py,'#ba8c7a',2);dot(px,py,8,'#be8090');
 }else if(d.kind==='chain'){
  let n=data.n,sp=Math.min(62,528/Math.max(1,n-1)),left=320-(n-1)*sp/2;
  for(let i=0;i<n;i++){let cx=left+i*sp,cy=165+Math.sin(i*1.2)*28;if(i)line(left+(i-1)*sp,165+Math.sin((i-1)*1.2)*28,cx,cy,'#607c62',6);dot(cx,cy,data.polymer?22:17,'#789a79');g.fillStyle='#fff';g.fillText(data.polymer?data.label:'C',cx,cy+5,40);if(!data.polymer){let hy=cy-49,hy2=cy+49;line(cx,cy,cx,hy,'#99a594',4);line(cx,cy,cx,hy2,'#99a594',4);dot(cx,hy,12,'#fffdf6');dot(cx,hy2,12,'#fffdf6');g.fillStyle='#53634f';g.fillText('H',cx,hy+6);g.fillText('H',cx,hy2+6);if(i===0||i===n-1){let hx=cx+(i===0?-28:28);line(cx,cy,hx,cy,'#99a594',3);dot(hx,cy,11,'#fffdf6');g.fillText('H',hx,cy+5);if(n===1){hx=cx+28;line(cx,cy,hx,cy,'#99a594',3);dot(hx,cy,11,'#fffdf6');g.fillText('H',hx,cy+5)}}}}
 }else if(d.kind==='lattice'){
  const v=[[220,95],[380,95],[380,255],[220,255],[280,45],[440,45],[440,205],[280,205]];for(let [a,b] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])line(...v[a],...v[b],'#779284',3);
  v.forEach(([x,y])=>dot(x,y,15,'#84aa80'));if(data.grid===2)dot(330,150,18,'#c78595');if(data.grid===3){for(let [x,y] of [[300,175],[360,125],[330,70],[330,230],[250,150],[410,150]])dot(x,y,16,'#d2aa6c')}
 }
 g.restore()
}
