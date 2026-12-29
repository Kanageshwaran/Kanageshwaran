import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {initialInventory,transitionInventory} from './inventory-model.mjs';
test('member request remains pending until admin approval; return restores stock',()=>{
 const initial=initialInventory();
 const pending=transitionInventory(initial,'request','member').state;
 assert.equal(pending.request,'pending');assert.equal(pending.item.stock,3);
 const approved=transitionInventory(pending,'approve','admin').state;
 assert.equal(approved.request,'approved');assert.equal(approved.item.stock,2);
 const returned=transitionInventory(approved,'return','admin').state;
 assert.equal(returned.request,'returned');assert.equal(returned.item.stock,3);
 assert.equal(initial.request,'none');assert.equal(initial.item.stock,3);
});
test('wrong-role actions, duplicate requests and duplicate approvals fail unchanged',()=>{
 const initial=initialInventory();
 assert.equal(transitionInventory(initial,'approve','member').state,initial);
 const pending=transitionInventory(initial,'request','member').state;
 assert.equal(transitionInventory(pending,'request','member').state,pending);
 assert.equal(transitionInventory(pending,'approve','member').state,pending);
 const approved=transitionInventory(pending,'approve','admin').state;
 assert.equal(transitionInventory(approved,'approve','admin').state,approved);
 assert.equal(transitionInventory(approved,'return','member').state,approved);
});
test('availability remains separate from quantity; unavailable requests cannot proceed',()=>{
 const initial=initialInventory();
 const hidden=transitionInventory(initial,'toggle','admin').state;
 assert.equal(hidden.item.available,false);assert.equal(hidden.item.stock,3);
 assert.equal(transitionInventory(hidden,'request','member').state,hidden);
 assert.equal(transitionInventory(hidden,'toggle','member').state,hidden);
 const pending=transitionInventory(initial,'request','member').state;
 assert.equal(transitionInventory(pending,'toggle','admin').state,pending);
});
test('decline preserves quantity, reset creates a clean example',()=>{
 const pending=transitionInventory(initialInventory(),'request','member').state;
 const declined=transitionInventory(pending,'decline','admin').state;
 assert.equal(declined.request,'declined');assert.equal(declined.item.stock,3);
 assert.deepEqual(transitionInventory(declined,'reset','member').state,initialInventory());
});
