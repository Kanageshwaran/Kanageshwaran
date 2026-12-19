export const family=(s,t)=>[30-2*t,s,t];
export const rrefCases=[[[1,-1,7,8],[0,1,3,-6]],[[1,0,0,6],[0,0,1,9],[0,1,0,-3]],[[3,0,3,9],[0,8,0,15]],[[1,0,1,15],[0,1,5,-3]],[[1,0,0,-1/3],[0,1,0,2.9],[0,0,0,1]],[[1,0,9,4],[0,0,0,0],[0,1,5,25]]];
export function rrefRules(a){const lead=a.map(row=>row.findIndex(v=>Math.abs(v)>1e-10));let zero=false,ordered=true,last=-1,bottom=true,ones=true,clear=true;lead.forEach((p,i)=>{if(p<0){zero=true;return;}if(zero)bottom=false;if(p<=last)ordered=false;last=p;if(Math.abs(a[i][p]-1)>1e-10)ones=false;for(let j=0;j<a.length;j++)if(j!==i&&Math.abs(a[j][p])>1e-10)clear=false;});return [bottom,ones,ordered,clear];}
export const transpose=a=>a[0].map((_,j)=>a.map(row=>row[j]));
export function multiply(a,b){if(a[0].length!==b.length)throw Error('Incompatible dimensions');return a.map(row=>b[0].map((_,j)=>row.reduce((s,v,k)=>s+v*b[k][j],0)));}
export const rowStart=[[0,5,-1,2,4,-3,11],[0,0,0,1,-2,4,6],[0,0,0,3,4,4,5],[0,1,0,4,3,-1,4]];
export const rowOps=[{kind:'scale',row:0,factor:1/5,label:'R₁ ÷ 5'},{kind:'add',row:3,source:0,factor:-1,label:'R₄ − R₁'},{kind:'swap',row:1,source:3,label:'Swap R₂ and R₄'}];
export const elementaryStart=[[3,-1,8],[1,2,5]];
export const elementaryOps=[{kind:'scale',row:0,factor:1/3,label:'R₁ ÷ 3'},{kind:'add',row:1,source:0,factor:-1,label:'R₂ − R₁'},{kind:'scale',row:1,factor:3/7,label:'3R₂ ÷ 7'},{kind:'add',row:0,source:1,factor:1/3,label:'R₁ + R₂/3'}];
export function elementaryMatrix(n,op){const e=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));if(op.kind==='scale')e[op.row][op.row]=op.factor;else if(op.kind==='add')e[op.row][op.source]=op.factor;else [e[op.row],e[op.source]]=[e[op.source],e[op.row]];return e;}
export function replay(a,ops){const states=[a.map(row=>[...row])];for(const op of ops)states.push(multiply(elementaryMatrix(a.length,op),states.at(-1)));return states;}
export function transformation(t){const a=[[1+4*t,3*t],[0,1+t]];return {matrix:a,point:multiply(a,[[2],[1]]).map(r=>r[0]),determinant:(1+4*t)*(1+t)};}
export function gram(b){const z=[[1,b],[-3,-2]];return {z,transpose:transpose(z),gram:multiply(transpose(z),z)};}
export function determinant(a){if(a.length!==a[0].length)throw Error('Square matrix required');if(a.length===1)return a[0][0];return a[0].reduce((s,v,j)=>s+(j%2?-1:1)*v*determinant(a.slice(1).map(row=>row.filter((_,k)=>k!==j))),0);}
export const cramerA=[[3,2,-1],[1,-1,5],[2,1,0]],cramerB=[1,10,1];
export function cramer(column){const a=cramerA.map((row,i)=>row.map((v,j)=>j===column?cramerB[i]:v));return {matrix:a,denominator:determinant(cramerA),numerator:determinant(a),value:determinant(a)/determinant(cramerA)};}
export function projection(x1){const x=[x1,-4],a=[2,-3],factor=(2*x1+12)/13,p=a.map(v=>v*factor),residual=x.map((v,i)=>v-p[i]);return {x,a,factor,point:p,residual,orthogonality:residual[0]*2+residual[1]*(-3)};}
export const determinantFacts=[{label:'Aᵀ',value:-5,factors:[1],reason:'Transposition preserves the determinant.'},{label:'Rows × (5,−2,−1)',value:-50,factors:[5,-2,-1],reason:'Each row scaling contributes one factor: −5 × 5 × (−2) × (−1) = −50.'},{label:'AᵀA',value:25,factors:[-5],reason:'det(AᵀA)=det(Aᵀ)det(A)=(−5)²=25.'},{label:'−2A',value:40,factors:[-2,-2,-2],reason:'All three rows scale by −2, so det(−2A)=(−2)³(−5)=40.'}];
