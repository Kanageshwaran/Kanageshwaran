export const stages: readonly string[];
export function stepStage(index:number,delta:number):number;
export function sourceAsset(record:unknown):string|null;
export function impliedCount(population:number,percent:number):number;
export function filterRecords<T extends {path:string;kind:string;status:string}>(records:T[],query?:string,status?:string):T[];
