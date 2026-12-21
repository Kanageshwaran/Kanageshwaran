export function selectEntries(entries,{category='All',query='',savedOnly=false,saved=[]}={}){const q=query.trim().toLowerCase();return entries.filter(e=>(category==='All'||e.category===category)&&(!savedOnly||saved.includes(e.id))&&(!q||[e.title,e.dek,e.guide,e.status,...e.versions.map(v=>v.source),...e.versions.flatMap(v=>v.paragraphs)].join(' ').toLowerCase().includes(q)));}
export const clampPage=(page,count)=>Math.max(0,Math.min(Math.max(0,count-1),page));
export const pageProgress=(page,count)=>count?Math.round((clampPage(page,count)+1)/count*100):0;
export const wordCount=p=>p.join(' ').trim().split(/\s+/).filter(Boolean).length;
