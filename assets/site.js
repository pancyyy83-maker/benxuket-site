(()=> {
'use strict';
const el=id=>document.getElementById(id),q=(s,root=document)=>root.querySelector(s);
const zh=document.documentElement.lang.startsWith('zh'),tr=(en,cn)=>zh?cn:en;
const nav=el('nav'),menu=el('menu');
const mobileContact=q('.utilities .contact-trigger').cloneNode(true);mobileContact.classList.add('mobile-contact');nav.append(mobileContact);
function toggleMenu(value){
  menu.setAttribute('aria-expanded',String(value)); nav.classList.toggle('open',value);
}
menu.addEventListener('click',()=>toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}});
function keepLocation(){
 const to=el('language');to.href=to.href.split('#')[0].split('?')[0]+location.search+location.hash;
}
keepLocation(); window.addEventListener('hashchange',keepLocation);
const dialog=el('contact');
document.querySelectorAll('.contact-trigger').forEach(a=>a.addEventListener('click',e=>{
  if(!dialog.showModal||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey) return;
  e.preventDefault();el('feedback').textContent='';el('copy').classList.remove('copied');dialog.showModal();
}));
q('[data-close]',dialog).onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
el('copy').addEventListener('click',async()=>{
 const address=q('.email',dialog);
 let copied=false;
 try{await navigator.clipboard.writeText(address.textContent);copied=true}catch{
  const select=window.getSelection(),r=document.createRange();r.selectNodeContents(address);select.removeAllRanges();select.addRange(r);
  try{copied=document.execCommand('copy')}catch{}
 }
 el('copy').classList.toggle('copied',copied);
 el('feedback').textContent=copied?tr('Email address copied.','已复制邮箱地址。'):tr('Address selected. Use your device’s Copy command.','已选中邮箱，请手动复制。');
});
const money=el('budget');
if(money){
 const showBudget=()=>{
   const row=COSTS.find(d=>d.delta===money.value);
   el('count').textContent=Number(row.modes).toLocaleString('en-US');
   const bytes=Number(row.dense_f64_bytes);
   el('memory').textContent=bytes<2**30?(bytes/2**20).toFixed(2)+' MiB':(bytes/2**30).toFixed(3)+' GiB';
 };
 money.addEventListener('change',showBudget);showBudget();
}
if(!el('cases'))return;
const csel=el('cases'),all=el('all-panel'),panel=el('case-panel');
const digits='⁰¹²³⁴⁵⁶⁷⁸⁹',exp=n=>'10'+(n<0?'⁻':'')+String(Math.abs(n)).split('').map(x=>digits[x]).join('');
const sayUnknown=tr('Inconclusive','无有效界');
function clip(v,n=6,up=false) {
  const [a,b='']=v.split('.');let i=BigInt((a+b.padEnd(n,'0').slice(0,n))||'0');
  if(up&&/[1-9]/.test(b.slice(n)))i++;
  const s=String(i).padStart(n+1,'0');
  return s.slice(0,-n)+'.'+s.slice(-n);
}
function span(d,short=false){
  if(!d.full_lo)return sayUnknown;
  const decimals=short?6:Math.max(6,Math.min(15,1-Math.floor(Math.log10(+d.full_width))));
  return '['+clip(d.full_lo,decimals)+', '+clip(d.full_hi,decimals,true)+']';
}
function approximateWidth(w){
 if(!w)return '—';
 const v=+w;
 if(v<1e-4)return +(v/(10**Math.floor(Math.log10(v)))).toPrecision(4)+' × '+exp(Math.floor(Math.log10(v)));
 return String(Number(v.toPrecision(5)));
}
function fmtBeta(d){return d.space_coupling=='0'?'2 / 0':d.time_coupling}
function cutoff(d){return exp(Number(d.delta.split('e')[1]))}
function drawing(w,h){
 const r=Math.min(70,314/(w+.77*h),164/(.31*w+.47*h));
 const p=(i,j)=>[205+r*((i-w/2)*.91-(j-h/2)*.77),95+r*((i-w/2)*.31+(j-h/2)*.47)];
 let nodes='',cells='',links='',base='',grid='';
 for(let i=-4;i<w+5;i++)for(let j=-4;j<h+5;j++){
  const [x,y]=p(i,j);
  grid+='<circle cx="'+x+'" cy="'+y+'" r="1.55" fill="#dce7ff"/>';
 }
 for(let i=0;i<=w;i++)for(let j=0;j<=h;j++){
  const [x,y]=p(i,j);
  if(i<w&&j<h){
   const pts=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)].join(' ');
   const emph=i===Math.floor((w-1)/2)&&j===Math.floor((h-1)/2);
   cells+='<polygon points="'+pts+'" fill="'+(emph?'#4079ff':'url(#face)')+'" fill-opacity="'+(emph?.94:.73)+'"/>';
  }
  const lines='M'+x+','+y+(i<w?'L'+p(i+1,j):'')+'M'+x+','+y+(j<h?'L'+p(i,j+1):'');
  base+='<path d="'+lines+'" transform="translate(0 33)" stroke="#a6c3ff" stroke-width="1.15" stroke-dasharray="4 4"/><path d="M'+x+' '+y+'v33" stroke="#b5cbfa" stroke-dasharray="2.4 3"/>';
  links+='<path d="'+lines+'" stroke="#2259e7" stroke-width="1.9" fill="none"/>';
  nodes+='<circle cx="'+x+'" cy="'+y+'" r="5.2" fill="url(#bead)" stroke="white" stroke-width="1.25"/>';
 }
 const desc=tr('Schematic of an open '+h+' by '+w+' lattice. One face is highlighted.',h+' 行 '+w+' 列开放方格示意图，高亮一个面。');
 el('lattice').innerHTML='<svg viewBox="0 0 410 228" role="img" aria-label="'+desc+'"><defs><linearGradient id="face" x1="0%" x2="100%" y1="30%" y2="70%"><stop stop-color="#eff4ff"/><stop offset="1" stop-color="#a1c4ff"/></linearGradient><radialGradient id="bead" cx=".3" cy=".2" r=".86"><stop stop-color="#74b1ff"/><stop offset=".6" stop-color="#2c62ef"/><stop offset="1" stop-color="#1238a7"/></radialGradient></defs>'+grid+base+cells+links+nodes+'</svg>';
}
function drawWidths(d){
 const series=[[tr('Uniform bound','全局范数估计'),d.norm_width],[tr('Refined bound','改进估计'),d.full_width]];
 const l=Math.min(-5,...series.filter(s=>s[1]).map(s=>Math.floor(Math.log10(s[1]))-1));
 const high=l+4*Math.ceil((1-l)/4);
 const x=n=>100*(n-l)/(high-l);
 const bar=(name,w,b)=>'<div class="plot-item '+(b?'blue':'')+'"><div class="plot-name"><span>'+name+'</span><b>'+(w?approximateWidth(w):sayUnknown)+'</b></div><div class="track"><span style="--fraction:'+(w?x(Math.log10(w)):0)+'%"></span></div></div>';
 el('plot').innerHTML=series.map((s,i)=>bar(...s,i)).join('')+'<div class="ticks">'+[0,1,2,3,4].map(i=>'<span class="tick">'+exp(l+(high-l)*i/4)+'</span>').join('')+'</div>';
}
function writeConclusion(d){
 const insight=el('insight');
 insight.classList.toggle('warn',d['meets_1e-3']!=='yes');
 if(!d.full_lo){
  insight.textContent=tr('The finite calculation is precise. The omitted states still prevent a useful positive lower bound on the full gap.','截断结果很精确，但遗漏状态使我们无法给出完整谱隙的有效正下界。');
 }else if(d.case==='grid3_stress'){
  insight.textContent=tr('With 3,868 states the interval is still about 3,437 times wider than the 0.001 target.','保留 3,868 个状态，区间宽度仍是目标 0.001 的约 3,437 倍。');
 }else if(d.case==='spatial_zero'){
  insight.textContent=tr('Analytic control. Spatial coupling is zero. The interval contains the exact solution.','解析对照。空间耦合为零，计算区间包含解析解。');
 }else{
  const ratio=Number(d.width_ratio).toLocaleString('en-US',{maximumFractionDigits:1});
  insight.textContent=tr('The uniform interval is '+ratio+' times as wide as the refined one. '+(d['meets_1e-3']==='yes'?'The refined width meets the 0.001 target.':'The refined width still exceeds 0.001.'),'全局估计的区间宽度是改进后宽度的 '+ratio+' 倍。'+(d['meets_1e-3']==='yes'?'改进后达到 0.001 的目标。':'改进后宽度仍超过 0.001。'));
 }
}
function setMode(table){
  panel.hidden=table;all.hidden=!table;
  el('chartmode').setAttribute('aria-pressed',String(!table));el('tablemode').setAttribute('aria-pressed',String(table));
}
function choose(id){
 const d=RUNS[id];if(!d)return;
 csel.value=id;setMode(false);
 el('patch').textContent=d.height+' × '+d.width;el('beta').textContent=fmtBeta(d);
 el('cutoff').textContent=cutoff(d);el('trunc').textContent='≈ '+Number(d.truncated_lo).toFixed(6);
 el('full').textContent=span(d);el('full').title=d.full_lo?'['+d.full_lo+', '+d.full_hi+']':sayUnknown;
 drawing(+d.width,+d.height);drawWidths(d);writeConclusion(d);
 for(const r of document.querySelectorAll('#runs tr'))r.dataset.sel=String(r.dataset.id===id);
}
el('runs').innerHTML=Array.from(csel.options,option=>{
 const d=RUNS[option.value];
 return '<tr data-id="'+d.case+'"><td><button type="button" aria-label="'+tr('Inspect ','查看算例 ')+option.textContent+'" data-id="'+d.case+'">'+d.height+' × '+d.width+(d.case==='square_flip'?tr(' (alt.)','（另一基）'):'')+'</button></td><td>'+fmtBeta(d)+'</td><td>'+cutoff(d)+'</td><td>'+Number(d.modes).toLocaleString('en-US')+'</td><td>'+Number(d.truncated_lo).toFixed(6)+'</td><td>'+(d.full_lo?span(d):'<i>'+sayUnknown+'</i>')+'</td><td>'+approximateWidth(d.full_width)+'</td></tr>';
}).join('');
el('runs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){choose(b.dataset.id);csel.focus({preventScroll:true});el('explorer').scrollIntoView({block:'start'})}});
el('chartmode').onclick=()=>setMode(false);
el('tablemode').onclick=()=>setMode(true);
csel.onchange=()=>choose(csel.value);
choose(csel.value);

const canvas=el('field'),ctx=canvas.getContext('2d');
const motion=el('motion'),mode=el('mode'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let phi=0,rot=0,lift=0,dots=false,playing=!reduce.matches,inFrame=false,drag=null,request=0,last=0,drawAt=0;
function render(){
 const ratio=Math.min(2.2,Math.max(1.6,window.devicePixelRatio||1));
 const width=Math.min(1650,Math.round(canvas.clientWidth*ratio));
 if(width<4)return;
 if(width!==canvas.width){canvas.width=width;canvas.height=Math.round(width*.75)}
 ctx.clearRect(0,0,canvas.width,canvas.height);
 renderField(ctx,canvas.width,canvas.height,{time:1.25+1.18*Math.sin(phi),angle:.595+rot+.19*Math.sin(phi*.91),lift,mode:dots?'points':'surface',density:width>1050?1:.83});
}
function display(){
 motion.classList.toggle('paused',!playing);
 motion.title=playing?tr('Pause motion','暂停动画'):tr('Play motion','播放动画');motion.setAttribute('aria-label',motion.title);
 mode.setAttribute('aria-pressed',String(dots));
}
function step(now){
 request=0;if(!playing||!inFrame||document.hidden||drag)return;
 if(now-drawAt>=48){
   if(last)phi+=Math.min(96,now-last)*.000245;
   last=now;drawAt=now;render();
 }
 request=requestAnimationFrame(step);
}
function update(){
 display();last=0;
 if(request)cancelAnimationFrame(request);request=0;
 if(inFrame&&playing&&!drag&&!document.hidden)request=requestAnimationFrame(step);
}
function toggle(){playing=!playing;update()}
function reset(){rot=0;phi=0;lift=0;dots=false;update();render()}
const limit=(n,max=40)=>Math.max(-max,Math.min(max,n));
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||drag)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,rot,lift};canvas.setPointerCapture(e.pointerId);update();
});
let redraw=0;
function paint(){if(!redraw)redraw=requestAnimationFrame(()=>{redraw=0;render()})}
canvas.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 rot=drag.rot+(e.clientX-drag.x)/canvas.clientWidth*Math.PI*1.32;
 lift=limit(drag.lift+(e.clientY-drag.y)*.45,24);
 paint();
});
canvas.addEventListener('lostpointercapture',e=>{if(drag&&drag.id===e.pointerId){drag=null;update()}});
canvas.addEventListener('keydown',e=>{
 if(e.key===' ')toggle();
 else if(e.key==='ArrowRight'||e.key==='ArrowLeft')rot+=e.key==='ArrowRight'?.14:-.14;
 else if(e.key==='ArrowUp'||e.key==='ArrowDown')lift=limit(lift+(e.key==='ArrowDown'?5:-5),24);
 else if(e.key==='Home')reset();
 else return;
 e.preventDefault();paint();
});
el('reset').onclick=reset;
motion.onclick=toggle;
mode.onclick=()=>{dots=!dots;display();paint()};
reduce.addEventListener('change',()=>{playing=!reduce.matches;update()});
document.addEventListener('visibilitychange',update);
new ResizeObserver(paint).observe(canvas);
new IntersectionObserver(v=>{inFrame=v[0].isIntersecting;update()}).observe(canvas);
document.querySelectorAll('.mobile-contact').forEach(a=>{a.addEventListener('click',()=>toggleMenu(false))});
display();render();
})();
