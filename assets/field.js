/* Analytic surface, rendered locally. The illustration is independent of the measured intervals. */
(function (scope) {
  "use strict";
  const { exp, cos, sin, PI, max, min, abs, pow }=Math;
  const clamp = x=>Math.max(0,Math.min(1,x));
  function renderField(ctx, width, height, options={}) {
    const { time=0, angle=-.55, lift=0, mode="surface", variant=0, density=1 }=options;
    const W=780, H=585, R=width/W;
    const c = cos(angle), s = sin(angle);
    const nx=Math.round(161*density), ny=Math.round(108*density);
    const fx=width/W, fy=height/H;
    const pathX=new Float32Array((nx+1)*(ny+1)),pathY=new Float32Array(pathX.length),zz=new Float32Array(pathX.length);
    const p=time;
    const h= (x,y)=>{
      const a= x+0.22*sin(p+.7*y), b=y+.16*cos(p*.9+.5*x);
      switch(variant){
        case 1: return (.92*cos(a*3.26+b*.73-.1)*cos(b*2.3-.6) + .27*sin(b*4.7-a*1.2)+.20*a);
        case 2: return (.64*sin(a*3.05+.4)*cos(2.03*b-.34)+.48*cos(2.85*b-1.52*a)-.12*b);
        case 3: return .79*sin(3.36*a-1.68*b+1) * (.74+.26*cos(4.9*b)) + .47*cos(3.28*b+1.13*a);
        default: return (1.29*exp(-((a-.22)**2*4+(b+.23)**2*6))-.95*exp(-((a+.46)**2*6+(b-.11)**2*6)) +.36*sin(3.4*a-3.6*b+1.2)-.07);
      }
    };
    const stride=nx+1;
    let k=0,extent=0;
    for (let j=0;j<=ny;j++){
      const v=j/ny*2-1;
      for(let i=0;i<=nx;i++){
        const u=i/nx*2-1;
        const x=u*c-v*s, y=v*c+u*s;
        const z=h(u,v),pers=1+y*.028;
        pathX[k]=390+(264*x)*pers;
        pathY[k]=293+((99+lift)*y-153*z)*pers;
        extent=max(extent,abs(pathY[k]-293));
        zz[k++]=z;
      }
    }
    ctx.save();ctx.scale(fx,fy);
    if(extent>282){const fit=282/extent;ctx.translate(390,293);ctx.scale(fit,fit);ctx.translate(-390,-293)}
    ctx.lineJoin="round";ctx.lineCap="round";
    function strokeRow(row,offset=0,back=false){
      const j=row*stride;
      for(let m=0;m<=nx;m++) {
        const n=back?j+nx-m:j+m;
        if(m===0&&!back) ctx.moveTo(pathX[n],pathY[n]+offset);
        else ctx.lineTo(pathX[n],pathY[n]+offset);
      }
    }
    const solid=mode==='surface';
    const line=mode!=='points';
    const pigment=ctx.createLinearGradient(64,150,665,380);
    for(const [t,col] of [[0,"#62a9ff"],[.24,"#3767fe"],[.49,"#1539eb"],[.72,"#2c5dfa"],[1,"#1884f9"]])pigment.addColorStop(t,col);
    if (line){
      for (let j=0;j<=ny;j++){
        const v=j/ny;
        if(solid&&j>0) {
          ctx.beginPath();strokeRow(j-1);strokeRow(j,0,true);ctx.closePath();
          ctx.fillStyle='rgba(186,212,255,0.38)';
          ctx.fill();
        }
        ctx.beginPath();strokeRow(j);
        ctx.strokeStyle=pigment;ctx.globalAlpha=.33+.56*v;
        ctx.lineWidth=(.96+.29*v)/density;
        ctx.stroke();
      }
      for (let i=0;i<=nx;i++){
        ctx.beginPath();
        for(let j=0;j<=ny;j++){
          const v=i+j*stride;
          if(j===0)ctx.moveTo(pathX[v],pathY[v]);else ctx.lineTo(pathX[v],pathY[v]);
        }
        ctx.strokeStyle=pigment;ctx.globalAlpha=.34;ctx.lineWidth=.8/density;ctx.stroke();
      }
    }
    ctx.fillStyle=pigment;
    for(let j=0;j<=ny;j++){
      const v=j/ny;
      ctx.globalAlpha=.4+v*.59;
      for(let i=0;i<=nx;i++){
        const n=i+j*stride;
        const r=(solid?.95:1.25)*(1+.23*zz[n]+.12*v)/density;
        ctx.fillRect(pathX[n]-r,pathY[n]-r,2*r,2*r);
      }
    }
    ctx.restore();
  }
  scope.renderField=renderField;
})(typeof module==="object"?module.exports:window);
