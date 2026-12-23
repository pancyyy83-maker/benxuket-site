(()=>{
'use strict';
document.documentElement.classList.replace('no-js','js');
const $=id=>document.getElementById(id);
const zh=document.documentElement.lang.startsWith('zh');
const t=(en,cn)=>zh?cn:en;
const text=(id,s)=>{$(id).textContent=s};
const pressed=(id,v)=>$(id).setAttribute('aria-pressed',String(v));
const label=(el,s)=>{el.title=s;el.setAttribute('aria-label',s)};
const media=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width: 760px)');
const stacked=matchMedia('(max-width: 760px), (max-aspect-ratio: 9/10)');
const number=(n,digits=0)=>Number(n).toLocaleString('en-US',{maximumFractionDigits:digits});
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const menu=$('menu'),nav=$('nav'),dialog=$('contact'),language=$('language');
const openMenu=value=>{
  nav.classList.toggle('open',value);
  menu.setAttribute('aria-expanded',String(value));
};
menu.onclick=()=>openMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))openMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){openMenu(false);menu.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('.mast'))openMenu(false)});
mobile.addEventListener('change',()=>openMenu(false));
const preserveLocation=()=>{language.href=language.href.split(/[?#]/)[0]+location.search+location.hash};
preserveLocation();
window.addEventListener('hashchange',preserveLocation);
for(const link of document.querySelectorAll('.contact-trigger'))link.addEventListener('click',e=>{
  if(!dialog.showModal||e.shiftKey||e.altKey||e.metaKey||e.ctrlKey)return;
  e.preventDefault();openMenu(false);
  dialog.querySelector('.dialog-status').textContent='';
  dialog.showModal();
});
dialog.querySelector('[data-dismiss]').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
let noticeTimer;
document.querySelectorAll('[data-copy]').forEach(btn=>btn.addEventListener('click',async()=>{
 const target=$(btn.dataset.copy),status=dialog.open?dialog.querySelector('.dialog-status'):document.querySelector('.toast');
 let copied=false;
 try{await navigator.clipboard.writeText(target.textContent);copied=true}catch{
   const sel=window.getSelection(),range=document.createRange();range.selectNodeContents(target);
   sel.removeAllRanges();sel.addRange(range);
   try{copied=document.execCommand('copy')}catch{}
   if(copied)sel.removeAllRanges();
 }
 btn.classList.toggle('done',copied);
 document.querySelector('.toast').textContent='';
 status.textContent=copied?t('Copied to clipboard','已复制到剪贴板'):t('Select the text and copy it manually.','请选中文字并手动复制。');
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{status.textContent=''},2300);
 setTimeout(()=>btn.classList.remove('done'),2300);
}));

// Independent layers of drifting dust and glints. The art never encodes measured values.
function lightStudies(){
 const canvas=$('motes'),root=$('opening'),ctx=canvas.getContext('2d');
 const shots=Array.from(root.querySelectorAll('.sculpture'));
 const names=t(['Spectral fold','Open lattice','Separation'],['谱线折叠','开放格点','能级分离']);
 let slide=0,wanted=0,running=!media.matches,visible=false,raf=0,then=0,elapsed=0;
 let nx=0,ny=0,px=0,py=0,width=0,height=0,glints=[];
 const rand=(n)=>{const a=Math.sin(n*317.72+8.813)*32123.474;return a-Math.floor(a)};
 const dust=Array.from({length:182},(_,i)=>({s:rand(i+1),y:rand(i+12),z:rand(i+6),phase:rand(i+32)*6.283,yaw:rand(i+265)*1.58}));
 const spot=document.createElement('canvas');spot.width=spot.height=64;
 const glow=spot.getContext('2d'),grad=glow.createRadialGradient(32,32,0,32,32,32);
 grad.addColorStop(0,'rgba(255,255,244,1)');grad.addColorStop(.09,'rgba(255,247,211,.98)');
 grad.addColorStop(.23,'rgba(255,210,145,.42)');grad.addColorStop(.58,'rgba(255,203,139,.085)');grad.addColorStop(1,'rgba(255,194,120,0)');
 glow.fillStyle=grad;glow.fillRect(0,0,64,64);
 function highlights(){
   glints=[];const photo=shots[slide];if(!photo.naturalWidth)return;
   const sampler=document.createElement('canvas'),mini=sampler.getContext('2d',{willReadFrequently:true});
   const a=canvas.getBoundingClientRect(),b=photo.getBoundingClientRect();if(!b.width||!b.height)return;
   const style=getComputedStyle(photo),scale=Math[style.objectFit==='contain'?'min':'max'](b.width/photo.naturalWidth,b.height/photo.naturalHeight);
   const w=photo.naturalWidth*scale,h=photo.naturalHeight*scale;
   const [ax,ay]=style.objectPosition.split(' ').map(v=>parseFloat(v)/100);
   const sx=b.left-a.left+(b.width-w)*ax,sy=b.top-a.top+(b.height-h)*ay;
   sampler.width=450;sampler.height=Math.ceil(450*height/width);
   mini.scale(450/width,450/width);mini.drawImage(photo,sx,sy,w,h);
   let map;
   try{map=mini.getImageData(0,0,sampler.width,sampler.height).data}catch{return}
   const yMin=stacked.matches ? .1 : .13,yMax=stacked.matches ? .44 : .87;
   for(let i=1;i<6200 && glints.length<56;i++){
     const x=rand(i+187),y=rand(i+62),k=4*(Math.floor(y*sampler.height)*450+Math.floor(x*450));
     if((!stacked.matches&&x<.46)||y<yMin||y>yMax||map[k]<155||map[k+1]<97)continue;
     glints.push([x*width,y*height,i*.77,.47+rand(i+5)*.91]);
   }
 }
 function fleck(x,y,r,alpha,sharp=false){
   ctx.globalAlpha=alpha;ctx.drawImage(spot,x-r,y-r,r*2,r*2);
   if(sharp){ctx.globalAlpha=alpha*.3;ctx.drawImage(spot,x-r*1.9,y-1,3.8*r,2)}
 }
 function paint(){
   ctx.clearRect(0,0,width,height);
   const time=elapsed*.001;
   px+=(nx-px)*.043;py+=(ny-py)*.043;
   for(const p of dust){
     const v=.4+1.5*p.z,pulse=.55+.4*Math.sin(p.phase+time*p.yaw);
     const x=p.s*width+Math.sin(p.phase+time*.124)*v*11+px*14*v;
     const y=(p.y*height-time*3.3*v%height+height)%height+py*10*v;
     const mask=stacked.matches?clamp((.54-y/height)*8,0,1):clamp((x/width-.28)*3,0,1);
     if(!mask)continue;
     fleck(x,y,p.z>.974?11:1.5+v*2,mask*pulse*(p.z>.974?.24:.72));
   }
   for(const [x,y,phase,s] of glints){
     const pulse=Math.max(0,Math.sin(time*s+phase))**15;
     if(pulse>.014)fleck(x,y,s*8+9,.85*pulse,true);
   }
   ctx.globalAlpha=1;
 }
 function tick(now){
   if(!then||now-then>=32){elapsed+=then?Math.min(65,now-then):0;then=now;paint()}
   raf=requestAnimationFrame(tick);
 }
 function update(){
   cancelAnimationFrame(raf);then=0;
   const btn=$('motion');
   btn.toggleAttribute('data-stop',!running);label(btn,running?t('Pause motion','暂停动态效果'):t('Play motion','播放动态效果'));
   if(running&&visible&&!document.hidden)raf=requestAnimationFrame(tick);
 }
 function resize(){
   width=root.clientWidth;height=root.clientHeight;
   const ratio=Math.min(window.devicePixelRatio||1,1.6,1900/width);
   canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
   highlights();paint();
 }
 const load=async img=>{
   if(!img.hasAttribute('src'))img.src=img.dataset.src;
   try{await img.decode()}catch{}
   return !!img.naturalWidth;
 };
 async function change(direction){
   wanted=(wanted+direction+shots.length)%shots.length;
   const i=wanted,img=shots[i];
   if(!await load(img)||i!==wanted)return;
   shots[slide].classList.remove('current');img.classList.add('current');slide=i;
   text('frame','0'+(i+1));text('frame-title',names[i]);highlights();paint();
 }
 $('prev-art').onclick=()=>change(-1);$('next-art').onclick=()=>change(1);
 $('motion').onclick=()=>{running=!running;update()};
 root.querySelector('.gallery').addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();change(e.key==='ArrowLeft'?-1:1)}
 });
 let touch=null;
 root.addEventListener('touchstart',e=>{touch=e.touches.length===1&&!e.target.closest('a,button')?e.touches[0]:null},{passive:true});
 root.addEventListener('touchend',e=>{
   if(!touch)return;
   const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;touch=null;
   if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))change(dx<0?1:-1);
 },{passive:true});
 root.addEventListener('pointermove',e=>{
   if(!running||e.pointerType==='touch')return;
   nx=e.clientX/width-.5;ny=e.clientY/height-.5;
 });
 root.addEventListener('pointerleave',()=>{nx=ny=0});
 media.addEventListener('change',()=>{running=!media.matches;update()});
 document.addEventListener('visibilitychange',update);
 new ResizeObserver(resize).observe(root);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(root);
 load(shots[0]).then(()=>{resize();if(!navigator.connection?.saveData)shots.slice(1).forEach(load)});
 update();
}
if($('motes'))lightStudies();
function research(){
 const budget=$('budget'),options=document.querySelectorAll('[data-delta]');
 const show=()=>{
  const row=COSTS.find(d=>d.delta===budget.value),bytes=Number(row.dense_f64_bytes);
  text('count',number(row.modes));text('memory',bytes<2**30?(bytes/2**20).toFixed(2)+' MiB':(bytes/2**30).toFixed(3)+' GiB');
  options.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.delta===budget.value)));
 };
 options.forEach(b=>b.onclick=()=>{budget.value=b.dataset.delta;show()});budget.onchange=show;show();
 const toc=Array.from(document.querySelectorAll('.toc nav a'));
 const sections=toc.map(el=>$(el.hash.slice(1)));
 const position=()=>{
  let index=0;
  sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<innerHeight*.32)index=i});
  toc.forEach((link,i)=>{if(i===index)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
 };
 window.addEventListener('scroll',position,{passive:true});position();
}
if($('budget'))research();
// Orthographic drawing of the selected 2D open patch. Its orientation only changes the view.
function makeLattice(){
 const root=$('lattice');
 let width=3,height=2,angle=.61,tilt=.57,dots=false,drag=null,frame=0;
 function draw(){
   frame=0;
   const sn=Math.sin(angle),cs=Math.cos(angle),u=Math.sin(tilt);
   const scale=Math.min(138,398/(width*Math.abs(cs)+height*Math.abs(sn)),242/(u*(width*Math.abs(sn)+height*Math.abs(cs))));
   const point=(i,j)=>{
    const x=i-width/2,y=j-height/2;
    return [226+scale*(cs*x-sn*y),151+scale*(x*sn+cs*y)*u];
   };
   const nodes=[],links=[],faces=[];
   const r=clamp(scale*.058,4,8);
   const drawPoint=(pos)=>`<circle cx="${pos[0]}" cy="${pos[1]}" r="${r*3.6}" fill="url(#glow)"/><circle cx="${pos[0]}" cy="${pos[1]}" r="${r}" fill="url(#metal)" stroke="#ffdeb0" stroke-width=".6"/>`;
   for(let i=0;i<=width;i++)for(let j=0;j<=height;j++){
    const a=point(i,j);
    nodes.push(drawPoint(a));
    if(i<width&&j<height)faces.push(`<polygon points="${[a,point(i+1,j),point(i+1,j+1),point(i,j+1)].join(' ')}" fill="url(#glass)" opacity="${(i+j)%2?.52:.77}"/>`);
    if(i<width)links.push(`M${a}L${point(i+1,j)}`);
    if(j<height)links.push(`M${a}L${point(i,j+1)}`);
   }
   const edges=links.join('');
   root.innerHTML=`<svg role="img" aria-label="${t('Open lattice, ','开放格点，')}${height} × ${width}" viewBox="0 0 452 302">
     <defs>
      <radialGradient id="metal" cx=".34" cy=".26" r=".84"><stop stop-color="#fff"/><stop offset=".23" stop-color="#fff1d7"/><stop offset=".5" stop-color="#e3bd81"/><stop offset=".85" stop-color="#67441d"/><stop offset="1" stop-color="#ffdc9a"/></radialGradient>
      <radialGradient id="glow"><stop stop-color="#ffe6b2" stop-opacity=".44"/><stop offset="1" stop-color="#ffca80" stop-opacity="0"/></radialGradient>
      <linearGradient id="glass" x1="0%" x2="50%" y1="0%" y2="100%"><stop stop-color="#a4bdca" stop-opacity=".46"/><stop offset=".84" stop-color="#617785" stop-opacity=".12"/><stop offset="1" stop-color="#b3c3c9" stop-opacity=".33"/></linearGradient>
     </defs>
     ${dots?'':`${faces.join('')}<path d="${edges}" stroke="#ebc987" stroke-width="6" opacity=".06" fill="none"/><path d="${edges}" stroke="#f7dfb4" stroke-width="1.35" fill="none"/>`}
     ${nodes.join('')}</svg>`;
 }
 const paint=()=>{if(!frame)frame=requestAnimationFrame(draw)};
 function reset(){angle=.61;tilt=.57;dots=false;pressed('mode',dots);paint()}
 root.onpointerdown=e=>{
  if(e.button!==0||drag)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:angle,v:tilt};
  root.setPointerCapture(e.pointerId);
 };
 root.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  angle=drag.a+(e.clientX-drag.x)*4/root.clientWidth;
  tilt=clamp(drag.v+(e.clientY-drag.y)*2/root.clientHeight,.21,1.57);
  paint();
 };
 root.onlostpointercapture=()=>{drag=null};
 root.onkeydown=e=>{
  switch(e.key){
   case 'Home':reset();break;
   case 'ArrowLeft':angle-=.14;break;
   case 'ArrowRight':angle+=.14;break;
   case 'ArrowUp':tilt=clamp(tilt+.1,.21,1.57);break;
   case 'ArrowDown':tilt=clamp(tilt-.1,.21,1.57);break;
   default:return;
  }
  e.preventDefault();paint();
 };
 $('reset').onclick=reset;
 $('mode').onclick=()=>{dots=!dots;pressed('mode',dots);paint()};
 return d=>{width=+d.width;height=+d.height;paint()};
}
function explorer(){
 const lattice=makeLattice(),select=$('cases'),rows=$('runs');
 const ids=Array.from(select.options,o=>o.value);
 const unknown=t('Inconclusive','未得到正下界');
 const power=n=>'10'+(n<0?'⁻':'')+String(Math.abs(n)).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
 const delta=d=>power(Number(d.delta.split('e')[1]));
 const beta=d=>d.space_coupling==='0'?'2 / 0':d.time_coupling;
 const patch=d=>d.height+' × '+d.width;
 // Work with decimal strings so the two displayed endpoints always round outwards.
 function roundOut(s,n,upper){
   const [whole,tail]=s.split('.');
   let digits=BigInt(whole+tail.slice(0,n).padEnd(n,'0'));
   if(upper&&/[1-9]/.test(tail.slice(n)))digits++;
   const v=digits.toString().padStart(n+1,'0');
   return v.slice(0,-n)+'.'+v.slice(-n);
 }
 function range(d,short=false){
   if(!d.full_lo)return unknown;
   const n=short?6:clamp(1-Math.floor(Math.log10(+d.full_width)),6,15);
   return `[${roundOut(d.full_lo,n,false)}, ${roundOut(d.full_hi,n,true)}]`;
 }
 function widthText(s){
   if(!s)return '—';
   const v=Number(s),p=Math.floor(Math.log10(v));
   return v<.0001?Number((v/10**p).toPrecision(4))+' × '+power(p):String(+v.toPrecision(5));
 }
 function showPlot(d){
   const data=[[t('Uniform bound','全局范数估计'),d.norm_width],[t('Refined bound','改进估计'),d.full_width]];
   const min=Math.min(-5,...data.filter(a=>a[1]).map(a=>Math.floor(Math.log10(+a[1]))-1));
   const interval=Math.ceil((1-min)/4);
   const length=v=>100*(Math.log10(+v)-min)/(4*interval);
   $('plot').innerHTML=data.map(([label,value],i)=>`<div class="plot-item ${i?'refined':''}"><div class="plot-name"><span>${label}</span><b>${value?widthText(value):unknown}</b></div>${value?`<div class="barline"><span style="--width:${length(value)}%"></span></div>`:''}</div>`).join('')+(d.full_width?`<div class="ticks-row">${Array.from({length:5},(_,i)=>'<span>'+power(min+i*interval)+'</span>').join('')}</div>`:'');
   $('exact').innerHTML=[['truncated',t('Truncated','截断')],['norm',t('Uniform','全局估计')],['full',t('Refined','改进估计')]].map(([key,name])=>{
     const lo=d[key+'_lo'],hi=d[key+'_hi'];
     return `<div><b>${name}</b><br>${lo?'['+lo+', '+hi+']':unknown}</div>`;
   }).join('');
 }
 function insight(d){
   if(!d.full_lo)return t('The finite estimate is precise, but we cannot establish a positive lower bound once omitted states are included. This does not imply a zero gap.','截断结果很精确，但计入遗漏状态后，尚无法给出正下界。这也不能说明谱隙为零。');
   if(d.case==='spatial_zero')return t('Control case with zero spatial coupling. The refined interval contains the analytic solution.','空间耦合为零的对照算例。改进区间包含解析解。');
   if(d.case==='grid3_stress')return t('Even at 3,868 states, the interval is about 3,437 times as wide as the 0.001 target.','即使保留了 3,868 个状态，区间宽度仍是目标 0.001 的约 3,437 倍。');
   const ratio=number(d.width_ratio,1),hit=d['meets_1e-3']==='yes';
   return t(`The uniform interval is ${ratio} times as wide as the refined one. The refined width ${hit?'meets':'exceeds'} the 0.001 target.`,`全局估计的区间宽度是改进后的 ${ratio} 倍。改进后的宽度${hit?'达到 0.001 以内的目标。':'仍超过目标值 0.001。'}`);
 }
 function setTable(show){
   $('case-panel').hidden=show;$('all-panel').hidden=!show;
   pressed('chartmode',!show);pressed('tablemode',show);
 }
 function choose(id){
   const d=RUNS[id];select.value=id;
   text('patch',patch(d));text('beta',beta(d));text('states',number(d.modes));text('cutoff',delta(d));text('caseid',`N = ${number(d.modes)}`);
   text('trunc','≈ '+(+d.truncated_lo).toFixed(6));text('full',range(d));text('insight',insight(d));
   $('insight').classList.toggle('warn',d['meets_1e-3']!=='yes');
   lattice(d);showPlot(d);setTable(false);
   for(const row of rows.rows)row.dataset.sel=String(row.dataset.id===id);
 }
 rows.innerHTML=ids.map((id,i)=>{
   const d=RUNS[id];
   return `<tr data-id="${id}"><td><button type="button" aria-label="${t('Inspect','查看')} ${select.options[i].textContent}">${patch(d)}${id==='square_flip'?t(' (alt.)','（另一基）'):''}</button></td><td>${beta(d)}</td><td>${delta(d)}</td><td>${number(d.modes)}</td><td>${(+d.truncated_lo).toFixed(6)}</td><td>${range(d,true)}</td><td>${widthText(d.full_width)}</td></tr>`;
 }).join('');
 const read=()=>{const id=new URLSearchParams(location.search).get('case');choose(ids.includes(id)?id:ids[0])};
 const pick=id=>{
   choose(id);
   const url=new URL(location.href);url.searchParams.set('case',id);
   if(location.protocol==='file:'){
     language.href=language.href.split(/[?#]/)[0]+url.search+url.hash;
   }else{
     history.replaceState(null,'',url);
     preserveLocation();
   }
 };
 rows.onclick=e=>{const row=e.target.closest('tr');if(!row)return;pick(row.dataset.id);select.focus({preventScroll:true});$('explorer').scrollIntoView({block:'start'})};
 $('chartmode').onclick=()=>setTable(false);$('tablemode').onclick=()=>setTable(true);
 select.onchange=()=>pick(select.value);
 window.addEventListener('popstate',read);
 read();
}
if($('cases'))explorer();
})();
