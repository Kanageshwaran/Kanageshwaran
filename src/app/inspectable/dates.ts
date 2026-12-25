const formatter=new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric",timeZone:"UTC"});
const date=(v:string)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return v;const d=new Date(v+"T00:00:00Z");return Number.isNaN(d.getTime())?v:formatter.format(d)};
export function formatDateRange(start:string|null,end:string|null){return start&&end?date(start)+" – "+date(end):start?"From "+date(start):end?"Until "+date(end):null}
