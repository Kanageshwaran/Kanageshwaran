export const M={Mg:24.305,O:15.999,Cu:63.546,Ag:107.8682,water:18.01528,hydrate:244.25756};
export function oxide(){const mg=32.034-31.766,product=32.185-31.766,o=product-mg,nMg=mg/M.Mg,nO=o/M.O;return{mg,product,o,nMg,nO,ratio:nMg/nO};}
export function silver(){const cu=(70.081-69.054)-(64.833-63.850),ag=69.197-69.054,nCu=cu/M.Cu,nAg=ag/M.Ag,theoretical=2*nCu*M.Ag;return{cu,ag,nCu,nAg,ratio:nAg/nCu,theoretical,yield:ag/theoretical*100};}
export function mixture(){const total=65.980-63.835,water=65.980-65.815,waterMol=water/M.water,hydrateMol=waterMol/2,hydrate=hydrateMol*M.hydrate,sand=103.536-101.100-1.289,heating=hydrate/total*100,filtration=(total-sand)/total*100;return{total,water,waterMol,hydrateMol,hydrate,sand,heating,filtration,difference:heating-filtration};}
export function balance(h,o,w){const left={H:2*h,O:2*o},right={H:2*w,O:w};return{left,right,balanced:h>0&&o>0&&w>0&&left.H===right.H&&left.O===right.O,simplest:h===2&&o===1&&w===2};}
export function gas(volume){if(!Number.isFinite(volume)||volume<=0)throw Error('Volume must be positive.');return 10/volume;}
export function fraction(solute,solvent){if(solute<0||solvent<0||solute+solvent<=0)throw Error('A positive total mass is required.');return solute/(solute+solvent)*100;}
export function neutralization(baseMl){const baseMol=.190*baseMl/1000,acidMol=.005,residual=acidMol-baseMol;return{baseMol,acidMol,residual,remainingAcid:Math.max(0,residual),excessBase:Math.max(0,-residual),equivalenceMl:acidMol/.190*1000};}
