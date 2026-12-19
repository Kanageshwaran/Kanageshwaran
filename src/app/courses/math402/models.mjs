export function taylor(x,degree){let term=1,total=1;for(let k=1;k<=degree;k++){term*=x/k;total+=term;}return total;}
export function probability(b){return b*b;}
export function motion(t){return {acceleration:2,velocity:1+2*t,position:t+t*t};}
export function lamina(k){const mass=1+k/2;return {mass,x:(1/2+k/3)/mass,y:.5};}
