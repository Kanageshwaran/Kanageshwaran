export function wordCount(p:string[]):number;
export function readingMinutes(p:string[]):number;
export function selectEntries<T extends {id:string;category:string;title:string;dek:string;context:string;versions:{paragraphs:string[]}[]}>(e:T[],opts?:{category?:string;query?:string;savedOnly?:boolean;saved?:string[]}):T[];
export function dateLabel(d:string|null):string;
export function compareStats(a:string[],b:string[]):{before:number;after:number;changed:boolean};
export function readingSlice(p:string[],focus:string):string[];
