/** The browser LCG uses nonzero unsigned 32-bit seeds. Do not coerce or clamp user text. */
export const MAX_BROWSER_SEED=4294967295;
export function parseBrowserSeed(value){
 if(typeof value!=='string'||!/^\d{1,10}$/.test(value))return null;
 const seed=Number(value);
 return Number.isSafeInteger(seed)&&seed>=1&&seed<=MAX_BROWSER_SEED?seed:null;
}
export function rng(seed=123457){let s=(Number(seed)>>>0)||1;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return(s+.5)/4294967296;};}
export function randomSamples(seed=123457,n=1000){if(!Number.isInteger(n)||n<1||n>5000)throw Error('Use 1–5000 samples.');const r=rng(seed),bins=Array(10).fill(0),values=[];for(let i=0;i<n;i++){const x=Math.floor(r()*1000);values.push(x);bins[Math.floor(x/100)]++;}return{bins,values};}
export function fcfs(arrivals,services){if(!arrivals.length||arrivals.length!==services.length||arrivals.length>300)throw Error('Use 1–300 paired jobs.');let last=0;return arrivals.map((a,id)=>{if(!Number.isFinite(a)||a<0||(id&&a<arrivals[id-1])||!Number.isFinite(services[id])||services[id]<=0)throw Error('Invalid job timing.');const start=Math.max(a,last),end=start+services[id];last=end;return{id,arrival:a,start,end,service:services[id],wait:start-a,residence:end-a};});}
export function queueRun(mode='uniform',seed=123457,n=80){if(!['uniform','exponential'].includes(mode)||!Number.isInteger(n)||n<1||n>300)throw Error('Invalid queue configuration.');let t=0;const r=rng(seed),a=[],s=[];for(let i=0;i<n;i++){t+=mode==='uniform'?6+8*r():-10*Math.log(1-r());a.push(t);s.push(6+6*r());}const jobs=fcfs(a,s);return{jobs,meanWait:jobs.reduce((v,j)=>v+j.wait,0)/n,meanResidence:jobs.reduce((v,j)=>v+j.residence,0)/n,horizon:jobs.at(-1).end};}
export function population(jobs,t){return jobs.filter(j=>j.arrival<=t&&j.end>t).length;}
export function stepPoints(records,site,initial,end){const points=[[0,initial]];for(const r of records)if(r.site===site&&r.value!==undefined){points.push([r.t,points.at(-1)[1]],[r.t,r.value]);}if(end!==undefined)points.push([end,points.at(-1)[1]]);return points;}
export function snapshot(records,index,restock=false){const values=Array.from({length:restock?10:5},(_,i)=>restock?([0,9].includes(i)?300:200):(i===4?500:250));for(const r of records.slice(0,index+1)){if(r.value!==undefined){const i=Number(r.site.slice(2))-(restock?1:0);if(i>=0&&i<values.length)values[i]=r.value;}}return values;}
export function poissonBins(lambda,n=60,max=10){if(!(lambda>0&&lambda<=30)||!Number.isInteger(max)||max<1||max>100)throw Error('Invalid Poisson parameters.');let p=Math.exp(-lambda);return Array.from({length:max+1},(_,k)=>{if(k)p*=lambda/k;return p*n;});}
