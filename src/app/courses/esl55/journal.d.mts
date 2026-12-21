export function selectEntries<T extends {id:string;category:string;title:string;dek:string;guide:string;status:string;versions:{source:string;paragraphs:string[]}[]}>(e:T[],opts?:{category?:string;query?:string;savedOnly?:boolean;saved?:string[]}):T[];
export function clampPage(p:number,count:number):number;
export function pageProgress(p:number,count:number):number;
export function wordCount(p:string[]):number;
