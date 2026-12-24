import test from 'node:test';
import assert from 'node:assert/strict';
import {safeHttpsUrl} from './publicUrl.mjs';
test('allows only absolute credential-free HTTPS URLs',()=>{
  for (const invalid of [undefined,null,{},'javascript:alert(1)','data:text/html,test','https://user:pass@example.com','http://example.com','//example.com','https://example.com/a\nfoo',' https://example.com','https://example.com/a b']) assert.equal(safeHttpsUrl(invalid),undefined);
  assert.equal(safeHttpsUrl('https://example.com/path?q=2'),'https://example.com/path?q=2');
});
