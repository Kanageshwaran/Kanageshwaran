import test from "node:test";
import assert from "node:assert/strict";
import {portfolioTone,tones} from "./portfolioTheme.mjs";
test("featured project destinations inherit their matching homepage palette",()=>{
 assert.equal(portfolioTone("/project/sol"),"navy");
 assert.equal(portfolioTone("/course/csc133/assignment/game-of-life"),"mint");
 assert.equal(portfolioTone("/course/csc163/assignment/convolution"),"amber");
 assert.equal(portfolioTone("/course/csc148"),"violet");
});
test("every route has a stable, supported palette, including unknown paths",()=>{
 for(const p of ["/","/about","/contact","/privacy","/settings","/academic-work","/activities","/subject/physics","/subject/computer_science","/subject/art_photography","/course/artph300","/course/math401/assignment/series","/missing"])assert.ok(tones.includes(portfolioTone(p)));
 assert.equal(portfolioTone("/course/csc148/assignment/restocking"),portfolioTone("/course/csc148"));
 assert.equal(portfolioTone("/course/csc133"),portfolioTone("/course/csc133/assignment/ping-pong"));
});
import {readFileSync} from 'node:fs';
const stylesheet=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const relativeLuminance=hex=>hex.match(/[0-9a-f]{2}/gi).map(s=>parseInt(s,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((n,c,i)=>n+c*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>{const x=relativeLuminance(a),y=relativeLuminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
test("all four exhibition palettes have at least 4.5:1 selected-button contrast in light and dark mode",()=>{
 const css=stylesheet("../styles/portfolio-exhibition.css");
 const rules=[...css.matchAll(/\.portfolio-shell\[data-portfolio-tone(?:="(?:mint|amber|violet)")?\]\s*\{([^}]+)\}/g)].map(m=>m[1]).filter(s=>s.includes("--ex-bg:")&&s.includes("--ex-surface:"));
 assert.equal(rules.length,4);
 for(const rule of rules){
   const token=name=>rule.match(new RegExp("--ex-"+name+":(#[a-f0-9]{6})","i"))?.[1];
   assert.ok(contrast(token("link"),token("surface"))>=4.5);
   assert.ok(contrast(token("accent"),token("bg"))>=4.5);
 }
});
test("shared hover and touch feedback must not overwrite component button foregrounds",()=>{
 const css=stylesheet("./inspectable/inspectable.css");
 const hover=css.match(/\.ins-page button:hover:not\(:disabled\)\{([^}]+)\}/)?.[1];
 assert.ok(hover);
 assert.doesNotMatch(hover,/(^|;)\s*color\s*:/);
 assert.doesNotMatch(css.match(/\.ins-page a:hover\{([^}]+)\}/)?.[1]??"",/(^|;)\s*color\s*:/);
 const capstone=stylesheet("./courses/capstone/capstone.css");
 assert.match(capstone,/\.ins-page \.sol-choice button\[aria-pressed=true\][^{]*\{background:var\(--blue\);color:var\(--blue-on\)/);
});
