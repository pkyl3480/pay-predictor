export type Criticality = "Low" | "Medium" | "High";
export type Proficiency = 1 | 2 | 3 | 4 | 5;

export interface PayBand {
  currency: string;
  currencySymbol: string;
  min: number;
  max: number;
  proficiency_min: number;
  proficiency_max: number;
  recommended_min: number;
  recommended_max: number;
}

export interface CountryConfig {
  name: string;
  currency: string;
  currencySymbol: string;
  levels: string[];
}

export const countries: CountryConfig[] = [
  { name: "Denmark", currency: "DKK", currencySymbol: "kr", levels: ["L1", "L2", "L3", "L4", "L5", "L6"] },
  { name: "United Kingdom", currency: "GBP", currencySymbol: "\u00a3", levels: ["L1", "L2", "L3", "L4", "L5", "L6"] },
  { name: "Germany", currency: "EUR", currencySymbol: "\u20ac", levels: ["L1", "L2", "L3", "L4", "L5", "L6"] },
  { name: "United States", currency: "USD", currencySymbol: "$", levels: ["L1", "L2", "L3", "L4", "L5", "L6"] },
  { name: "Sweden", currency: "SEK", currencySymbol: "kr", levels: ["L1", "L2", "L3", "L4", "L5", "L6"] },
];

// Base pay by country and level (monthly, local currency)
const basePay: Record<string, Record<string, number>> = {
  Denmark:          { L1: 28000, L2: 35000, L3: 44000, L4: 55000, L5: 70000, L6: 90000 },
  "United Kingdom": { L1: 2200,  L2: 2800,  L3: 3600,  L4: 4600,  L5: 5800,  L6: 7500 },
  Germany:          { L1: 2800,  L2: 3500,  L3: 4400,  L4: 5600,  L5: 7000,  L6: 9200 },
  "United States":  { L1: 3500,  L2: 4500,  L3: 5800,  L4: 7200,  L5: 9200,  L6: 12000 },
  Sweden:           { L1: 26000, L2: 32000, L3: 40000, L4: 50000, L5: 64000, L6: 82000 },
};

// Proficiency multiplier: centers the proficiency zone within the band
const proficiencyMultiplier: Record<Proficiency, number> = {
  1: 0.85,
  2: 0.92,
  3: 1.0,
  4: 1.08,
  5: 1.16,
};

// Criticality selects a tertile within the proficiency range
const criticalityTertile: Record<Criticality, [number, number]> = {
  Low: [0, 1 / 3],
  Medium: [1 / 3, 2 / 3],
  High: [2 / 3, 1],
};

export function getPayBand(
  country: string,
  level: string,
  proficiency: Proficiency,
  criticality: Criticality
): PayBand | null {
  const countryConfig = countries.find((c) => c.name === country);
  if (!countryConfig) return null;

  const base = basePay[country]?.[level];
  if (base == null) return null;

  // Layer 1: Level band (+/- 20% from base)
  const bandWidth = 0.40;
  const min = Math.round(base * (1 - bandWidth / 2));
  const max = Math.round(base * (1 + bandWidth / 2));

  // Layer 2: Proficiency range (narrower zone within the band)
  const scale = proficiencyMultiplier[proficiency];
  const profMid = base * scale;
  const profWidth = 0.14; // +/- 7% from proficiency midpoint
  const proficiency_min = Math.round(profMid * (1 - profWidth / 2));
  const proficiency_max = Math.round(profMid * (1 + profWidth / 2));

  // Layer 3: Criticality selects a tertile within the proficiency range
  const [tStart, tEnd] = criticalityTertile[criticality];
  const profRange = proficiency_max - proficiency_min;
  const recommended_min = Math.round(proficiency_min + profRange * tStart);
  const recommended_max = Math.round(proficiency_min + profRange * tEnd);

  return {
    currency: countryConfig.currency,
    currencySymbol: countryConfig.currencySymbol,
    min: Math.min(min, proficiency_min),
    max: Math.max(max, proficiency_max),
    proficiency_min,
    proficiency_max,
    recommended_min,
    recommended_max,
  };
}

export function formatCurrency(value: number, symbol: string): string {
  const formatted = value.toLocaleString("en-US");
  if (symbol === "kr") return `${formatted} ${symbol}`;
  return `${symbol}${formatted}`;
}
