export const NOTICE_KEY: string;
export const NOTICE_VERSION: string;
export function hasAcknowledgedNotice(storage?: Pick<Storage, "getItem">): boolean;
export function acknowledgeNotice(storage?: Pick<Storage, "setItem">): boolean;
