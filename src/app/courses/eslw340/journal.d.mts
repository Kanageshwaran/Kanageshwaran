export function wordCount(p:string[]):number;
export function readingMinutes(p:string[]):number;
export function dateLabel(date:string|null):string;
export function selectEntries<T>(entries:T[],filters?:{category?:string;query?:string;savedOnly?:boolean;saved?:string[]}):T[];
export function compareStats(a:string[],b:string[]):{before:number;after:number;changed:boolean};
export function researchRanges(p:string[]):Record<string,[number,number]>;
export function readingSlice(p:string[],focus:string,id:string,label:string):string[];
