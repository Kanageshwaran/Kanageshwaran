export function wordCount(text){return(text.trim().match(/\S+/gu)||[]).length;}
export function estimatedSeconds(text,wpm=140){if(!Number.isFinite(wpm)||wpm<=0)throw Error('Speaking pace must be positive.');return Math.round(wordCount(text)/wpm*60);}
export function formatDuration(seconds){if(!Number.isFinite(seconds)||seconds<0)throw Error('Duration must be nonnegative.');const s=Math.round(seconds);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;}
export function surveyBreakdown(responses){if(responses.some(x=>!Number.isFinite(x.count)||x.count<0||!Number.isInteger(x.count)))throw Error('Counts must be nonnegative integers.');const total=responses.reduce((n,x)=>n+x.count,0);return{total,rows:responses.map(x=>({...x,percent:total?x.count/total*100:0}))};}
export function moveCue(index,delta,count){if(!Number.isInteger(count)||count<0)throw Error('Cue count must be nonnegative.');return count===0?0:Math.min(count-1,Math.max(0,index+delta));}
export function sourceAsset(record){return record?.status==='public-original'&&record.public===true&&typeof record.asset==='string'?record.asset:null;}
