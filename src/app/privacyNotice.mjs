// This marker records acknowledgement only; it is not an identity or consent token.
export const NOTICE_KEY = "portfolio-notice-ack";
export const NOTICE_VERSION = "2026-12-29-v1";

export function hasAcknowledgedNotice(storage) {
  try { return storage?.getItem(NOTICE_KEY) === NOTICE_VERSION; }
  catch { return false; }
}
export function acknowledgeNotice(storage) {
  try {
    if (!storage) return false;
    storage.setItem(NOTICE_KEY, NOTICE_VERSION);
    return true;
  } catch { return false; }
}
