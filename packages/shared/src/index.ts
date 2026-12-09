export type AuditStatus =
  | 'queued'
  | 'running'
  | 'awaiting_approval'
  | 'pr_created'
  | 'failed';

export type FindingLayer = 'axe_core' | 'keyboard_sim' | 'vision_semantic';
export type FindingSeverity = 'critical' | 'warning' | 'info';

export interface AgentTraceStep {
  id: string;
  stepOrder: number;
  phase: 'plan' | 'tool_call' | 'sandbox_verify' | 'hitl';
  toolName: string;
  message: string;
  status: 'running' | 'passed' | 'flagged';
  timestamp: string;
}

export interface Finding {
  id: string;
  layer: FindingLayer;
  severity: FindingSeverity;
  title: string;
  selector: string;
  wcagRule: string;
  filePath: string;
  srTextBefore: string;
  srTextAfter: string;
  codeBefore: string;
  codeAfter: string;
  pin: { x: number; y: number; label: string };
  approved: boolean;
}

export interface AuditRecord {
  id: string;
  targetUrl: string;
  repoUrl?: string;
  status: AuditStatus;
  scoreBefore: number;
  scoreAfter: number;
  prUrl?: string;
  createdAt: string;
  traces: AgentTraceStep[];
  findings: Finding[];
}
