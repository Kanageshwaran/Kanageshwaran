export function fit(points:number[][]):{slope:number;intercept:number;r2:number;slopeSE:number};
export function vectors(a:number,b:number):{ax:number;ay:number;bx:number;by:number;x:number;y:number;magnitude:number;angle:number;equilibrantAngle:number};
export function collision(ratio:number,e:number,u?:number):{v1:number;v2:number;pInitial:number;pFinal:number;kInitial:number;kFinal:number};
export function rotation(ro:number,wi?:number):{Id:number;Ir:number;wf:number;Li:number;Lf:number;Ki:number;Kf:number};
