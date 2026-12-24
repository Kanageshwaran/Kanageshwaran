export function movePhoto(index,delta,count){if(!Number.isInteger(index)||!Number.isInteger(delta)||!Number.isInteger(count)||count<0)throw new TypeError('Integer gallery values required');return count===0?0:Math.max(0,Math.min(count-1,index+delta));}
export function resolveGallery(slug){return !slug||slug==='explore'||slug==='gallery'?'gallery':'missing';}
export function startCourseLoad(load,onSuccess,onError){let active=true;Promise.resolve().then(load).then(value=>{if(active)onSuccess(value);},error=>{if(active)onError(error);});return ()=>{active=false;};}
export const assignmentId='5454e8a1-cb3b-4637-9082-c13623495380';
export function hasVisibleAssignment(rows){return rows.some(x=>x.id===assignmentId&&x.is_visible===true);}
export function galleryGroup(images,index){const group=images[index]?.group;return group?images.map((x,i)=>x.group===group?i:-1).filter(i=>i>=0):[];}
