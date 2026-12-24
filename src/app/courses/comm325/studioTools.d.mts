export const coursePath:string;
export function resolveStudio<T extends {id:string}>(slug:string|undefined,items:T[]):{kind:'home'}|{kind:'missing'}|{kind:'practice';work:T};
export function choiceAt<T extends {choices:unknown[]}>(work:T,index:number):T['choices'][number]|null;
export function filterInventory<T extends {format:string}>(records:T[],format?:string):T[];
export function publicAsset():null;
export function startCourseLoad<T>(load:()=>Promise<T>,onSuccess:(value:T)=>void,onError:(error:unknown)=>void):()=>void;
