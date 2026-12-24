export const coursePath='/course/comm325';
export function resolveStudio(slug,items){if(!slug||slug==='explore')return {kind:'home'};const work=items.find(x=>x.id===slug);return work?{kind:'practice',work}:{kind:'missing'};}
export function choiceAt(work,index){if(!Number.isInteger(index)||index<0||index>=work.choices.length)return null;return work.choices[index];}
export function filterInventory(records,format='all'){return records.filter(x=>format==='all'||x.format===format);}
export function publicAsset(){return null;}
// Async lifetime helper: cleanup is synchronous and safe across StrictMode setup/cleanup/setup.
export function startCourseLoad(load,onSuccess,onError){let active=true;Promise.resolve().then(load).then(value=>{if(active)onSuccess(value);},error=>{if(active)onError(error);});return ()=>{active=false;};}
