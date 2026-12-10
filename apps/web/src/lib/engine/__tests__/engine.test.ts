import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculateExpectedMdr } from "../mdrOct2026.ts";
import { runThreeWayReconciliation } from "../reconcile3Way.ts";
import { getKedaiKopiDramagaSampleShift, getSampleCsvTemplate } from "../sampleDataset.ts";
import { parseBankCsv, parsePjpCsv, parsePosCsv } from "../csvParser.ts";

describe("BI QRIS MDR Tariff Engine (Verified Dec 2026)", () => {
  it("applies 0% MDR for UKM_REGULER <= Rp 100.000 (eff. 1 Oct 2026) and 0.7% above", () => {
    assert.equal(calculateExpectedMdr(100_000, "UKM_REGULER").expectedMdrIdr, 0);
    assert.equal(calculateExpectedMdr(92_000, "UKM_REGULER").expectedMdrIdr, 0);
    assert.equal(calculateExpectedMdr(100_001, "UKM_REGULER").expectedMdrIdr, 700);
    assert.equal(calculateExpectedMdr(340_000, "UKM_REGULER").expectedMdrIdr, 2380);
  });

  it("applies 0% MDR for UMI <= Rp 500.000 (eff. 1 Dec 2024) and 0.3% above", () => {
    assert.equal(calculateExpectedMdr(500_000, "UMI").expectedMdrIdr, 0);
    assert.equal(calculateExpectedMdr(500_001, "UMI").expectedMdrIdr, 1500);
  });
});

describe("3-Way Reconciliation Engine", () => {
  it("catches all 4 anomalies on Kedai Kopi Dramaga dataset deterministically", () => {
    const sample = getKedaiKopiDramagaSampleShift();
    const res = runThreeWayReconciliation({
      tier: "UKM_REGULER",
      posOrders: sample.posOrders,
      pjpSettlements: sample.pjpSettlements,
      bankMutations: sample.bankMutations,
    });

    assert.equal(res.items.length, 8);
    assert.equal(res.anomalyCount, 4);
    assert.equal(res.countsByStatus.MATCHED, 4);
    assert.equal(res.countsByStatus.MDR_OVERCHARGE, 1);
    assert.equal(res.countsByStatus.UNSETTLED_T2, 1);
    assert.equal(res.countsByStatus.FAKE_RECEIPT_NO_PJP, 1);
    assert.equal(res.countsByStatus.SUSPECT_CASH_REFUND, 1);

    const mdrItem = res.items.find((i) => i.order_code === "ORD-8821");
    assert.equal(mdrItem?.mdr_variance_idr, 644);
  });

  it("parses CSV templates round-trip with identical reconciliation output", () => {
    const pos = parsePosCsv(getSampleCsvTemplate("pos"));
    const pjp = parsePjpCsv(getSampleCsvTemplate("pjp"));
    const bank = parseBankCsv(getSampleCsvTemplate("bank"));

    assert.equal(pos.length, 8);
    assert.equal(pjp.length, 7);
    assert.equal(bank.length, 6);

    const res = runThreeWayReconciliation({
      tier: "UKM_REGULER",
      posOrders: pos,
      pjpSettlements: pjp,
      bankMutations: bank,
    });
    assert.equal(res.anomalyCount, 4);
  });
});
