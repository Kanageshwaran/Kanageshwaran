export const drop=(t,g=10)=>({velocity:g*t,distance:.5*g*t*t});
export const spring=(k,m,x)=>({energy:.5*k*x*x,speed:Math.abs(x)*Math.sqrt(k/m)});
export const lift=(tension,m,g=10)=>({weight:m*g,net:tension-m*g,acceleration:tension/m-g});
export const work=(pull,friction,d,m)=>({pull:pull*d,friction:-friction*d,net:(pull-friction)*d,speed:Math.sqrt(Math.max(0,2*(pull-friction)*d/m))});
export const torque=(force,r)=>force*r;
export const velocity=t=>t<=2?1.5*t:t<=4?3:t<=7?7-t:-(t-7);
export function graphMotion(t){const u=Math.max(0,Math.min(9,t));let displacement;if(u<=2)displacement=.75*u*u;else if(u<=4)displacement=3+3*(u-2);else if(u<=7){const s=u-4;displacement=9+3*s-.5*s*s;}else displacement=13.5-.5*(u-7)**2;return {velocity:velocity(u),displacement,distance:u<=7?displacement:13.5+.5*(u-7)**2};}
