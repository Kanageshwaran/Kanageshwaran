export const MOTION_KEY: string;
export function readMotionPreference(storage?: Pick<Storage,"getItem">): boolean|null;
export function motionEnabled(preference:boolean|null,reduced:boolean): boolean;
export function saveMotionPreference(storage:Pick<Storage,"setItem">|undefined,enabled:boolean): void;
