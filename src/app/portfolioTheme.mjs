// Route palettes complement the homepage's four approved project scenes.
export const tones = Object.freeze(["navy", "mint", "amber", "violet"]);
const amberCourses = new Set(["csc163","cisp310","csc60","csc137","csc139","csc154","ciss310","cisn300"]);
const mintCourses = new Set(["csc133","csc131","csc193a","cisp300","cisp360","cisp401","csc138","cisp430","cisp440","csc130","csc134","csc135"]);
const navyCourses = new Set(["csc190","csc191"]);
export function portfolioTone(pathname) {
 const [section="",id=""] = pathname.toLowerCase().split("/").filter(Boolean);
 if(section==="project") return "navy";
 if(section==="exhibit") return id==="gpu"||id==="photography"?"amber":id==="sql"?"mint":"navy";
 if(section==="academic-work"||section==="activities") return "violet";
 if(section==="subject"){
  if(["computer_science","electrical_engineering"].includes(id)) return "mint";
  if(["physics","chemistry","art_photography","journalism"].includes(id)) return "amber";
  if(["mathematics","statistics","business_finance","communication","english","english_esl"].includes(id)) return "violet";
  return "navy";
 }
 if(section==="course"){
  if(amberCourses.has(id)||/^(art|phys|chem|eee|cpe)/.test(id)) return "amber";
  if(mintCourses.has(id)) return "mint";
  if(navyCourses.has(id)) return "navy";
  if(/^(math|stat|comm|esl|engl|csc148)/.test(id)) return "violet";
 }
 return "navy";
}
