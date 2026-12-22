export const wordCount=paragraphs=>paragraphs.join(' ').trim().split(/\s+/).filter(Boolean).length;
export const readingMinutes=paragraphs=>Math.max(1,Math.ceil(wordCount(paragraphs)/200));
export function selectEntries(entries,{category='All',query='',savedOnly=false,saved=[]}={}){const q=query.trim().toLowerCase();return entries.filter(e=>(category==='All'||e.category===category)&&(!savedOnly||saved.includes(e.id))&&(!q||[e.title,e.dek,e.context,...e.versions.flatMap(v=>v.paragraphs),...e.versions.flatMap(v=>v.tables?.flat(2)??[])].join(' ').toLowerCase().includes(q)));}
export const dateLabel=date=>date?new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):'Date not stated';
export const compareStats=(a,b)=>({before:wordCount(a),after:wordCount(b),changed:a.join('\n')!==b.join('\n')});
export function readingSlice(p,focus){if(focus==='Complete piece')return p;const s=p.indexOf('Summary'),r=p.indexOf('Response');if(s<0||r<=s)return p;return focus==='Summary'?p.slice(s,r):p.slice(r);}
