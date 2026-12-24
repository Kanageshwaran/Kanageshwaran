export function drop(t:number,g?:number):{velocity:number;distance:number};
export function spring(k:number,m:number,x:number):{energy:number;speed:number};
export function lift(tension:number,m:number,g?:number):{weight:number;net:number;acceleration:number};
export function work(pull:number,friction:number,d:number,m:number):{pull:number;friction:number;net:number;speed:number};
export function torque(force:number,r:number):number;
export function velocity(t:number):number;
export function graphMotion(t:number):{velocity:number;displacement:number;distance:number};
