// Fictional portfolio interaction. No production application, credentials or network calls.
export const initialInventory=()=>({
  item:{label:'Projector stand',stock:3,available:true},
  request:'none',
});
export function transitionInventory(state,action,role){
  if(!['member','admin'].includes(role))return {state,message:'Choose a fictional role.'};
  const reject=(message)=>({state,message});
  if(action==='reset')return {state:initialInventory(),message:'Fictional example reset.'};
  if(action==='request'){
    if(role!=='member')return reject('Only the fictional member can request an item.');
    if(state.request!=='none'&&state.request!=='declined'&&state.request!=='returned')return reject('A request already exists.');
    if(!state.item.available||state.item.stock<1)return reject('This item is unavailable.');
    return {state:{...state,request:'pending'},message:'Request pending. Stock has not changed.'};
  }
  if(role!=='admin')return reject('Only the fictional administrator can review inventory.');
  if(action==='toggle'){
    if(state.request==='pending'||state.request==='approved')return reject('Complete the active request before changing availability.');
    return {state:{...state,item:{...state.item,available:!state.item.available}},message:'Availability changed without changing quantity.'};
  }
  if(action==='approve'){
    if(state.request!=='pending')return reject('Only a pending request can be approved.');
    if(!state.item.available||state.item.stock<1)return reject('Cannot approve an unavailable item.');
    return {state:{request:'approved',item:{...state.item,stock:state.item.stock-1}},message:'Request approved. Fictional stock decreased by one.'};
  }
  if(action==='decline'){
    if(state.request!=='pending')return reject('Only a pending request can be declined.');
    return {state:{...state,request:'declined'},message:'Request declined. Stock has not changed.'};
  }
  if(action==='return'){
    if(state.request!=='approved')return reject('Only an approved request can be returned.');
    return {state:{request:'returned',item:{...state.item,stock:state.item.stock+1}},message:'Item returned. Fictional stock restored.'};
  }
  return reject('Unknown action.');
}
