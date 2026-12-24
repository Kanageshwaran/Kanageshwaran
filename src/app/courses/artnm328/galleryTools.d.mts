export function movePhoto(index:number,delta:number,count:number):number;
export function resolveGallery(slug:string|undefined):'gallery'|'missing';
export function startCourseLoad<T>(load:()=>Promise<T>,onSuccess:(value:T)=>void,onError:(error:unknown)=>void):()=>void;
export const assignmentId:string;
export function hasVisibleAssignment(rows:{id:string;is_visible?:boolean}[]):boolean;
export function galleryGroup(images:{group:string}[],index:number):number[];
