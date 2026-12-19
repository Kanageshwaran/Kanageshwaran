export const linear=(x,y0)=>(y0+7/4)*Math.exp(2*x)-x*x/2-x/2-7/4;
export const linearDerivative=(x,y0)=>2*(y0+7/4)*Math.exp(2*x)-x-1/2;
export function implicit(x,y0){const constant=Math.exp(y0)*(y0-1)+8/7,target=constant-Math.exp(-x)-Math.exp(-7*x)/7;let lo=0,hi=6;for(let i=0;i<70;i++){const m=(lo+hi)/2;if(Math.exp(m)*(m-1)<target)lo=m;else hi=m;}const y=(lo+hi)/2;return {y,constant,residual:Math.exp(y)*(y-1)+Math.exp(-x)+Math.exp(-7*x)/7-constant};}
export const potential=(x,y)=>x*x-x+2.5*y*y+3*y;
export function ellipse(c,theta){const r=Math.sqrt(c+23/20);return {x:.5+r*Math.cos(theta),y:-.6+r/Math.sqrt(2.5)*Math.sin(theta)};}
export function interest(t){return {continuous:7000*Math.exp(.0575*t),quarterly:7000*(1+.0575/4)**(4*t),doubling:Math.log(2)/.0575};}
export const growthRate=Math.log(12.5)/7;
export const population=t=>400*Math.exp(growthRate*(t-3));
export const tanks=[{label:'Case A',h0:20,c:5/6},{label:'Case B',h0:12,c:8/5}];
export function drain(index,fraction){const{h0,c}=tanks[index],emptyTime=2*h0**2.5/(5*c),time=fraction*emptyTime,height=fraction>=1?0:Math.max(0,h0**2.5-2.5*c*time)**.4;return {height,time,emptyTime,rate:height>0?-c/height**1.5:null};}
export function logSeries(x,n){let sum=0;for(let k=1;k<=n;k++)sum-=x**k/k;return sum;}
export function coefficients(n,basis){const a=Array(n+1).fill(0);a[0]=basis==='even'?1:0;a[1]=basis==='odd'?1:0;for(let k=0;k+2<=n;k++)a[k+2]=(6-k*(k-1))*a[k]/((k+2)*(k+1));return a;}
export function seriesSolution(x,n,basis){const a=coefficients(n,basis),value=a.reduce((s,v,k)=>s+v*x**k,0),second=a.reduce((s,v,k)=>k<2?s:s+k*(k-1)*v*x**(k-2),0),exact=basis==='odd'?x+x**3:1+1.5*x*x+1.5*x*(1+x*x)*Math.atan(x);return {a,value,exact,residual:(1+x*x)*second-6*value};}
export const laplaceTime=(t,a)=>t**3*Math.exp(a*t);
export function laplace(s,a){return s>a?6/(s-a)**4:null;}
