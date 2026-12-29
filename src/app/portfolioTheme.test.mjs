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
