export type DemoRole='member'|'admin';
export type RequestStatus='none'|'pending'|'approved'|'declined'|'returned';
export type DemoState={item:{label:string,stock:number,available:boolean},request:RequestStatus};
export type DemoAction='request'|'approve'|'decline'|'return'|'toggle'|'reset';
export function initialInventory():DemoState;
export function transitionInventory(state:DemoState,action:DemoAction,role:DemoRole):{state:DemoState,message:string};
