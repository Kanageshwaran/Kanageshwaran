import test from "node:test";
import assert from "node:assert/strict";
import { NOTICE_KEY, NOTICE_VERSION, hasAcknowledgedNotice, acknowledgeNotice } from "./privacyNotice.mjs";

test("first visit and stale notice version require acknowledgement", () => {
  const values = new Map([[NOTICE_KEY, "old-version"]]);
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  assert.equal(hasAcknowledgedNotice(storage), false);
  values.clear();
  assert.equal(hasAcknowledgedNotice(storage), false);
  assert.equal(acknowledgeNotice(storage), true);
  assert.deepEqual([...values], [[NOTICE_KEY, NOTICE_VERSION]]);
  assert.equal(hasAcknowledgedNotice(storage), true);
  values.clear();
  assert.equal(hasAcknowledgedNotice(storage), false);
});
test("blocked storage does not prevent browsing", () => {
  const blocked = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
  assert.equal(hasAcknowledgedNotice(blocked), false);
  assert.equal(acknowledgeNotice(blocked), false);
  assert.equal(hasAcknowledgedNotice(undefined), false);
  assert.equal(acknowledgeNotice(undefined), false);
});
