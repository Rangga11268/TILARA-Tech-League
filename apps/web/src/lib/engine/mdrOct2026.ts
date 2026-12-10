import type { MerchantTier } from "../../../../../packages/shared/src";

export interface MdrCalculationResult {
  expectedMdrIdr: number;
  ratePct: number;
  biRuleLabel: string;
}

/**
 * Deterministic Bank Indonesia QRIS MDR Tariff Engine (Verified Dec 2026):
 * - UMI (Usaha Mikro): 0% for <= Rp 500.000 (eff. 1 Dec 2024), 0.3% above Rp 500.000.
 * - ALL OTHER MERCHANTS (UKM_REGULER / PENDIDIKAN / SPBU):
 *   0% for <= Rp 100.000 (eff. 1 Oct 2026);
 *   above Rp 100.000: UKM_REGULER 0.7%, PENDIDIKAN 0.6%, SPBU 0.4%.
 */
export function calculateExpectedMdr(
  amountIdr: number,
  tier: MerchantTier
): MdrCalculationResult {
  const safeAmount = Math.max(0, Math.round(amountIdr));

  if (tier === "UMI") {
    if (safeAmount <= 500_000) {
      return {
        expectedMdrIdr: 0,
        ratePct: 0,
        biRuleLabel: "BI UMi 0% (<= Rp 500.000, eff. 1 Des 2024)",
      };
    }
    return {
      expectedMdrIdr: Math.round(safeAmount * 0.003),
      ratePct: 0.3,
      biRuleLabel: "BI UMi 0,3% (> Rp 500.000)",
    };
  }

  if (safeAmount <= 100_000) {
    return {
      expectedMdrIdr: 0,
      ratePct: 0,
      biRuleLabel: "BI 0% Semua Merchant (<= Rp 100.000, eff. 1 Okt 2026)",
    };
  }

  if (tier === "PENDIDIKAN") {
    return {
      expectedMdrIdr: Math.round(safeAmount * 0.006),
      ratePct: 0.6,
      biRuleLabel: "BI Pendidikan 0,6% (> Rp 100.000)",
    };
  }

  if (tier === "SPBU") {
    return {
      expectedMdrIdr: Math.round(safeAmount * 0.004),
      ratePct: 0.4,
      biRuleLabel: "BI SPBU 0,4% (> Rp 100.000)",
    };
  }

  return {
    expectedMdrIdr: Math.round(safeAmount * 0.007),
    ratePct: 0.7,
    biRuleLabel: "BI Reguler 0,7% (> Rp 100.000)",
  };
}
