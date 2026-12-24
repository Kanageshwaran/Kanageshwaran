export const M:Record<string,number>;
export function oxide():{mg:number;product:number;o:number;nMg:number;nO:number;ratio:number};
export function silver():{cu:number;ag:number;nCu:number;nAg:number;ratio:number;theoretical:number;yield:number};
export function mixture():{total:number;water:number;waterMol:number;hydrateMol:number;hydrate:number;sand:number;heating:number;filtration:number;difference:number};
export function balance(h:number,o:number,w:number):{left:{H:number;O:number};right:{H:number;O:number};balanced:boolean;simplest:boolean};
export function gas(volume:number):number;
export function fraction(solute:number,solvent:number):number;
export function neutralization(baseMl:number):{baseMol:number;acidMol:number;residual:number;remainingAcid:number;excessBase:number;equivalenceMl:number};
