export function fit(points:number[][]):{slope:number;intercept:number;r2:number;slopeSE:number};
export function trajectory(speed:number,angle:number,g?:number):{range:number;time:number;height:number};
export function buoyancy(rho:number,volume:number,fraction:number,g?:number):number;
export function springFromInverseSlope(s:number,m:number):{k:number;period:number};
