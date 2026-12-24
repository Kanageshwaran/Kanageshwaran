export function photon(nm){if(!Number.isFinite(nm)||nm<=0)throw Error('Wavelength must be positive.');const frequency=299792458/(nm*1e-9),joules=6.62607015e-34*frequency;return{frequency,joules,kjMol:joules*6.02214076e23/1000};}
export function calibration(absorbance){return(absorbance-.019)/.9897;}
export function freezing(){const calibrationMolality=(.500/122.13)/.003,Kf=5.6/calibrationMolality,unknownMolality=6.7/Kf,molarMass=.6101/(unknownMolality*.0025023);return{calibrationMolality,Kf,unknownMolality,molarMass};}
export function hess(a=-401,b=-115,water=-286){return a+water-b;}
export function gasLedger(unknown=false){const empty=unknown?415.6:415.8,full=unknown?598.3:860.3,printed=unknown?146.7:444.5,mass=full-empty,pressure=unknown?741.276:751.585,temperature=unknown?296.35:295.95,sample=unknown?1.523:1.595,volume=mass/1000,moles=(pressure/760)*volume/(.08205736608*temperature),percent=moles*(2/3)*122.55/sample*100;return{empty,full,printed,mass,pressure,temperature,sample,volume,moles,percent};}
export function stats(values){if(!values.length)throw Error('Values required.');const mean=values.reduce((a,b)=>a+b,0)/values.length,ss=values.reduce((a,b)=>a+(b-mean)**2,0);return{mean,population:Math.sqrt(ss/values.length),sample:values.length>1?Math.sqrt(ss/(values.length-1)):null};}
export function derivative(points){return points.slice(1).map((b,i)=>{const a=points[i];if(b[0]<=a[0])throw Error('Increasing volumes required.');return[(a[0]+b[0])/2,(b[1]-a[1])/(b[0]-a[0])];});}
export function backTitration(baseMl){return .1081*.04212-.1589*baseMl/1000;}
export function thickness(mass,area){if(mass<0||area<=0)throw Error('Nonnegative mass and positive area required.');return mass/(2.70*area)*10000;}
export function cone(diameter=6.95,height=10.29){return Math.PI*(diameter/2)**2*height/3;}
