// Editorial categories, not changes to academic records. Future rows fall back to Coursework.
const fieldGroups: Record<string,string> = {
 computer_science:"Engineering",statistics:"Engineering",mathematics:"Engineering",physics:"Engineering",chemistry:"Engineering",electrical_engineering:"Engineering",
 art_photography:"Creative practice",journalism:"Creative practice",english:"Creative practice",
 english_esl:"Humanities & personal growth",communication:"Humanities & personal growth",political_science:"Humanities & personal growth",fitness:"Humanities & personal growth",history:"Humanities & personal growth",business_finance:"Humanities & personal growth",anthropology:"Humanities & personal growth",ethnic_studies:"Humanities & personal growth",philosophy:"Humanities & personal growth"
};
const groups: Record<string,string>={cisp300:"Foundations",cisp360:"Foundations",csc192:"Foundations",cisp310:"Systems & architecture",csc60:"Systems & architecture",csc137:"Systems & architecture",csc139:"Systems & architecture",csc163:"Systems & architecture",cisp430:"Data & algorithms",cisp440:"Data & algorithms",csc130:"Data & algorithms",csc134:"Data & algorithms",csc135:"Data & algorithms",csc148:"Data & algorithms",cisp401:"Software & web",csc131:"Software & web",csc133:"Software & web",csc193a:"Software & web",csc138:"Networks & security",csc154:"Networks & security",ciss310:"Networks & security",csc190:"Capstone",csc191:"Capstone",math120:"Foundations",math372:"Foundations",math373:"Foundations",math400:"Calculus",math401:"Calculus",math402:"Calculus",math410:"Applied mathematics",math420:"Applied mathematics",stat300:"Applied mathematics",artph300:"Film",artnm328:"Digital imagery",artph360:"Studio",comm301:"Speaking & debate",comm311:"Speaking & debate",comm321:"Relationships & culture",comm325:"Relationships & culture",fitns332:"Conditioning",fitns344:"Conditioning",fitns380:"Strength",fitns381:"Strength",pact310:"Badminton",pact311:"Badminton",esl55:"Reading & writing",esl315:"Reading & writing",esl325:"Reading & writing",esl350:"Reading & writing",eslr50:"Reading & writing",eslw40:"Reading & writing",eslw340:"Reading & writing",esll40:"Listening & speaking",esll310:"Listening & speaking",esll325:"Listening & speaking",esllab44:"Language lab",esllab54:"Language lab",esllab94:"Language lab"};
export const familyFor=(id:string)=>fieldGroups[id]??"Other studies";
export const groupFor=(id:string)=>groups[id]??"Coursework";
export const families=["Engineering","Creative practice","Humanities & personal growth","Other studies"];
export function courseName(name:string,id:string){
 const i=name.indexOf(" - ");
 return i<0?{code:id.toUpperCase(),title:name}:{code:name.slice(0,i),title:name.slice(i+3)};
}
