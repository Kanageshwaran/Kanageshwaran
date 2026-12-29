export type PortfolioTone = "navy" | "mint" | "amber" | "violet";
export const tones: readonly PortfolioTone[];
export function portfolioTone(pathname: string): PortfolioTone;
