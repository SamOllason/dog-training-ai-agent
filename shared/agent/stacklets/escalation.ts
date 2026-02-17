import { Escalation, PolicyCheck, EnvironmentCheck } from '../types.js';
import { AuditLogger } from './audit.js';

/**
 * Escalation Handler - Supervision Pillar
 * 
 * Decides when human review is required.
 * The agent knows its limitations and escalates appropriately.
 */

export class EscalationHandler {
  private audit: AuditLogger;

  constructor(audit: AuditLogger) {
    this.audit = audit;
  }

  evaluate(policyCheck: PolicyCheck, envCheck: EnvironmentCheck): Escalation | null {
    // High severity: Policy violations require human approval
    if (policyCheck.violations.length > 0) {
      const escalation: Escalation = {
        required: true,
        severity: 'high',
        reason: `Policy violations detected: ${policyCheck.violations.join('; ')}`,
        humanQuestion: `The training plan violates safety policies:\n${policyCheck.violations.map(v => `  • ${v}`).join('\n')}\n\nDo you want to override and proceed anyway? (Not recommended)`
      };

      this.audit.log(
        'escalation',
        'escalation_handler',
        'require_human_approval',
        escalation,
        'Policy violations require human decision'
      );

      return escalation;
    }

    // Medium severity: Unsafe environment needs confirmation
    if (!envCheck.safe) {
      const escalation: Escalation = {
        required: true,
        severity: 'medium',
        reason: `Environment safety concerns: ${envCheck.concerns.join('; ')}`,
        humanQuestion: `Environment check flagged safety concerns:\n${envCheck.concerns.map(c => `  • ${c}`).join('\n')}\n\nProceed with modified training plan?`
      };

      this.audit.log(
        'escalation',
        'escalation_handler',
        'require_human_approval',
        escalation,
        'Environment safety requires human judgment'
      );

      return escalation;
    }

    // Low severity: Multiple warnings suggest caution
    if (policyCheck.warnings.length >= 2) {
      const escalation: Escalation = {
        required: true,
        severity: 'low',
        reason: `Multiple training warnings: ${policyCheck.warnings.length} concerns detected`,
        humanQuestion: `Agent detected ${policyCheck.warnings.length} caution flags:\n${policyCheck.warnings.map(w => `  • ${w}`).join('\n')}\n\nReview and approve training plan?`
      };

      this.audit.log(
        'escalation',
        'escalation_handler',
        'flag_for_review',
        escalation,
        'Multiple warnings suggest human review'
      );

      return escalation;
    }

    // No escalation needed - agent can proceed autonomously
    this.audit.log(
      'escalation',
      'escalation_handler',
      'autonomous_approval',
      { escalation: 'none' },
      'No escalation triggers detected. Agent proceeding autonomously.'
    );

    return null;
  }
}
