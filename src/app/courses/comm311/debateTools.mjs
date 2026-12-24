export const stages = ['claim','evidence','challenge','response'];
export function stepStage(index,delta){if(!Number.isInteger(index)||!Number.isInteger(delta))throw new TypeError('Integer stage required');return Math.max(0,Math.min(stages.length-1,index+delta));}
export function sourceAsset(record){return record?.public===true && record.status==='public-original' && typeof record.asset==='string' ? record.asset : null;}
export function impliedCount(population,percent){if(!Number.isFinite(population)||population<0||!Number.isFinite(percent)||percent<0||percent>100)throw new RangeError('Invalid population or percentage');return population*percent/100;}
export function filterRecords(records,query='',status='all'){return records.filter(x=>(status==='all'||x.status===status)&&[x.path,x.kind].join(' ').toLowerCase().includes(query.trim().toLowerCase()));}
