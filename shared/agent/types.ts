// Core types for the agent system

export interface TrainingRequest {
  type: string;
  durationMinutes: number;
  energy: 'high' | 'medium' | 'low' | 'tired';
  environment: string;
}

export interface EnvironmentCheck {
  safe: boolean;
  distractionLevel: 'low' | 'medium' | 'high';
  footingSafe: boolean;
  fenced: boolean;
  concerns: string[];
}

export interface TrainingPlan {
  steps: TrainingStep[];
  totalDuration: number;
  difficulty: 'easy' | 'medium' | 'challenging';
}

export interface TrainingStep {
  name: string;
  durationMinutes: number;
  description: string;
}

export interface PolicyCheck {
  allowed: boolean;
  violations: string[];
  warnings: string[];
}

export interface Escalation {
  required: boolean;
  reason: string;
  severity: 'low' | 'medium' | 'high';
  humanQuestion: string;
}

export interface AuditEntry {
  timestamp: string;
  step: string;
  agent: string;
  action: string;
  decision: any;
  reasoning: string;
}

export interface AgentResult {
  success: boolean;
  plan?: TrainingPlan;
  escalation?: Escalation;
  auditLog: AuditEntry[];
  message: string;
}
