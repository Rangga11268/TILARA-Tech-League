export type MerchantTier = "UMI" | "UKM_REGULER" | "PENDIDIKAN" | "SPBU";

export type PjpProvider = "GoPay" | "BCA" | "DANA" | "ShopeePay" | "BRI" | "OVO";

export type ReconciliationStatus =
  | "MATCHED"
  | "MDR_OVERCHARGE"
  | "UNSETTLED_T2"
  | "FAKE_RECEIPT_NO_PJP"
  | "SUSPECT_CASH_REFUND"
  | "AMOUNT_MISMATCH";

export type ShiftStatus = "OPEN" | "PENDING_APPROVAL" | "APPROVED";

export type CashierVerdict =
  | "VALID_MATCHED"
  | "FAKE_RECEIPT_NO_RRN"
  | "AMOUNT_MISMATCH"
  | "UNREADABLE_IMAGE";

export interface MerchantProfile {
  id: string;
  name: string;
  city: string;
  tier: MerchantTier;
  nmid: string;
  bank_name: string;
  bank_account_masked: string;
  created_at: string;
}

export interface PosOrderInput {
  order_code: string;
  occurred_at: string;
  cashier_name: string;
  pjp_provider: PjpProvider;
  amount_idr: number;
  cash_refund_idr?: number;
  refund_approved_by?: string | null;
}

export interface PjpSettlementInput {
  rrn: string;
  order_code?: string | null;
  settled_at: string;
  pjp_provider: PjpProvider;
  gross_amount_idr: number;
  mdr_deducted_idr: number;
  net_amount_idr: number;
}

export interface BankMutationInput {
  mutation_ref: string;
  credited_at: string;
  pjp_provider: PjpProvider;
  rrn?: string | null;
  credited_amount_idr: number;
  description: string;
}

export interface ReconciliationItem {
  id: string;
  shift_id: string;
  order_code: string;
  occurred_at: string;
  cashier_name: string;
  pjp_provider: PjpProvider;
  rrn: string | null;
  pos_amount_idr: number;
  pjp_gross_idr: number;
  expected_mdr_idr: number;
  actual_mdr_idr: number;
  mdr_variance_idr: number;
  bank_settled_idr: number;
  shortfall_idr: number;
  cash_refund_idr: number;
  status: ReconciliationStatus;
  explanation: string;
  bi_rule_applied: string;
}

export interface AgentTraceStep {
  step: number;
  tool: string;
  status: "completed" | "flagged" | "awaiting_hitl";
  duration_ms: number;
  summary: string;
  metrics?: Record<string, string | number | boolean>;
}

export interface ShiftSummary {
  id: string;
  merchant_id: string;
  shift_label: string;
  shift_date: string;
  status: ShiftStatus;
  total_pos_idr: number;
  total_expected_net_idr: number;
  total_bank_settled_idr: number;
  total_shortfall_idr: number;
  anomaly_count: number;
  ai_executive_summary: string | null;
  agent_trace: AgentTraceStep[];
  approved_at: string | null;
  approved_by: string | null;
  created_at: string;
}

export interface CashierCheckRecord {
  id: string;
  merchant_id: string;
  cashier_name: string;
  extracted_rrn: string | null;
  extracted_amount_idr: number | null;
  extracted_pjp: string | null;
  extracted_time: string | null;
  verdict: CashierVerdict;
  confidence: number;
  visual_warnings: string[];
  matched_pjp_amount_idr: number | null;
  quishing_alert: boolean;
  consecutive_unmatched: number;
  explanation: string;
  created_at: string;
}

export interface DisputeRecord {
  id: string;
  merchant_id: string;
  shift_id: string;
  order_code: string;
  rrn: string | null;
  pjp_provider: PjpProvider;
  dispute_type: "UNSETTLED_T2" | "MDR_OVERCHARGE" | "FAKE_RECEIPT_INCIDENT" | "CASH_REFUND_HOLD";
  claim_amount_idr: number;
  status: "READY_TO_SEND" | "SENT" | "RESOLVED";
  summary: string;
  bi_reference: string;
  created_at: string;
}

export interface AuditLogRecord {
  id: string;
  merchant_id: string;
  shift_id: string | null;
  action: string;
  actor: string;
  detail: string;
  created_at: string;
}
