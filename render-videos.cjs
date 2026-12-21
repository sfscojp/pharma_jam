const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const {spawn}=require('node:child_process');
const path=require('node:path'), fs=require('node:fs'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const sandbox=vm.createContext({console,Math});vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'visual.js'),'utf8')+'\nthis.stages=STAGES;this.draw=drawScene;',sandbox);
const readable=s=>s.replace(/[₀₁₂₃₄₅₆₇₈₉]/g,c=>String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c))).replace(/⁻/g,'-').replace(/⁺/g,'+');
const specs=[
 ['water',2,'水分子の形','酸素と水素が結合 → 折れ線形 H₂O'],
 ['reaction',4,'原子数は保存される','2H₂ ＋ O₂ → 2H₂O　左右の原子数を比較'],
 ['solution',5,'希釈のしくみ','溶質の量は一定・体積が増えると濃度が下がる'],
 ['titration',6,'中和とpH','強酸・強塩基の当量点を観察（25℃）'],
 ['redox',7,'ダニエル電池','外部回路を電子が Zn → Cu へ移動'],
 ['gas',8,'ボイルの法則','温度・物質量一定：体積が半分 → 圧力2倍']
];
(async()=>{for(const [name,id,title,note] of specs){
 const filename=path.join(root,'assets',name+'.mp4'),ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','png','-r','12','-i','pipe:0','-c:v','libx264','-preset','fast','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart',filename],{stdio:['pipe','inherit','inherit']});const complete=new Promise((r,j)=>ff.on('close',code=>code===0?r():j(Error('ffmpeg '+code))));
 for(let frame=0;frame<84;frame++){let c=createCanvas(640,360),q=sandbox.stages[id-1],p=frame/83,s={...q.initial},time=frame/12;
  if(id===2){s.o=p<.15?0:1;s.h=p<.3?0:p<.48?1:2}
  if(id===4)s={a:p<.36?1:2,b:1,c:p<.65?1:2};
  if(id===5)s.v=.25+Math.min(4,Math.floor(p*5))*.25;
  if(id===6)s.b=Math.min(40,Math.round(p*20)*2);
  if(id===7){s.neg='Zn';s.pos='Cu'}
  if(id===8)s.v=2-p;
  sandbox.draw(c,q,s,{angle:-.28+Math.sin(p*3.14)*.36,tilt:.12,time});
  let ctx=c.getContext('2d');ctx.fillStyle='#fdf8eadf';ctx.fillRect(0,0,640,55);ctx.fillRect(0,302,640,58);ctx.fillStyle='#324a3a';ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.font='bold 20px "Noto Sans CJK JP", sans-serif';ctx.fillText(title,18,26);ctx.font='13px "Noto Sans CJK JP", sans-serif';ctx.fillText('PHARMA JAM ｜ 3D模式アニメーション',18,44);ctx.font='bold 15px "Noto Sans CJK JP", sans-serif';ctx.fillText(readable(note),18,326);ctx.font='14px "Noto Sans CJK JP", sans-serif';ctx.fillText(readable(q.read(s).join('  /  ')),18,347);
  if(name==='water'&&frame===65)fs.writeFileSync(path.join(root,'tests','water-frame.png'),c.toBuffer('image/png'));
  if(!ff.stdin.write(c.toBuffer('image/png')))await new Promise(r=>ff.stdin.once('drain',r));
 }
 ff.stdin.end();await complete;console.log(name,fs.statSync(filename).size);
}})().catch(e=>{console.error(e);process.exit(1)})
