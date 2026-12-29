// Store only an explicit visitor choice; otherwise default on unless the device requests reduced motion.
export const MOTION_KEY = "portfolio-reel-motion-v1";
export function readMotionPreference(storage) {
  try {
    const value = storage?.getItem(MOTION_KEY);
    return value === "on" ? true : value === "off" ? false : null;
  } catch { return null; }
}
export function motionEnabled(preference, reduced) {
  return preference ?? !reduced;
}
export function saveMotionPreference(storage, enabled) {
  try { storage?.setItem(MOTION_KEY, enabled ? "on" : "off"); }
  catch { /* Keep the current-tab choice when browser storage is blocked. */ }
}
