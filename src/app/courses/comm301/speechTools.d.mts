export function wordCount(text:string):number;
export function estimatedSeconds(text:string,wpm?:number):number;
export function formatDuration(seconds:number):string;
export function surveyBreakdown<T extends {count:number}>(responses:T[]):{total:number;rows:(T&{percent:number})[]};
export function moveCue(index:number,delta:number,count:number):number;
export function sourceAsset(record:{status:string;public:boolean;asset?:string}|undefined):string|null;
