import { EnvironmentCheck } from '../types.js';
import { AuditLogger } from './audit.js';

/**
 * Environment Checker - Execution Pillar (Tool/Skill)
 * 
 * HARDCODED APPROACH (Technical Tool Logic):
 * This module uses traditional if/else logic because it's a TOOL, not a POLICY.
 * 
 * Evaluates the training environment for safety and suitability.
 * Simulates checking: distractions, footing, fencing.
 * 
 * WHY HARDCODED (Not using Rule Engine)?
 * ─────────────────────────────────────────────────────────
 * Tools = Technical implementations, rarely change
 * - How to check if a surface is slippery
 * - How to measure distraction levels
 * - How to detect if an area is fenced
 * 
 * These are TECHNICAL DECISIONS that need:
 * - Complex logic (if/else, algorithms)
 * - Integration with sensors/APIs
 * - Performance optimization
 * - Developer expertise
 * 
 * Changes infrequently: Maybe once per quarter
 * 
 * 
 * CONTRAST WITH policy.ts (Rule Engine):
 * ─────────────────────────────────────────────────────────
 * Policies = Business rules, change frequently
 * - "What training is allowed in unfenced areas?"
 * - "How long can tired dogs train?"
 * - "What risk level requires escalation?"
 * 
 * These are BUSINESS DECISIONS that need:
 * - No-code editing by SMEs
 * - Quick iteration (minutes, not days)
 * - A/B testing
 * - Approval workflows
 * 
 * Changes frequently: Weekly or even daily
 * 
 * 
 * BOTH APPROACHES ARE VALID:
 * ─────────────────────────────────────────────────────────
 * - Tools/skills → Hardcoded (developer-managed)
 * - Policies/rules → Data-driven (SME-managed)
 * 
 * Real enterprise agents use BOTH patterns depending on the need!
 */

export class EnvironmentChecker {
  private audit: AuditLogger;

  constructor(audit: AuditLogger) {
    this.audit = audit;
  }

  check(environment: string): EnvironmentCheck {
    // Simulate environment analysis
    const result = this.analyzeEnvironment(environment);

    this.audit.log(
      'environment_check',
      'environment_checker',
      'analyze_conditions',
      result,
      `Evaluated ${environment} for training suitability`
    );

    return result;
  }

  private analyzeEnvironment(env: string): EnvironmentCheck {
    const envLower = env.toLowerCase();
    
    // Muddy/slippery conditions (check FIRST - more specific than general location)
    if (envLower.includes('muddy') || envLower.includes('wet') || envLower.includes('icy')) {
      return {
        safe: false,
        distractionLevel: 'low',
        footingSafe: false,
        fenced: true,
        concerns: ['Slippery surface - injury risk']
      };
    }
    
    // Garden - controlled environment
    if (envLower.includes('garden')) {
      return {
        safe: true,
        distractionLevel: 'low',
        footingSafe: true,
        fenced: true,
        concerns: []
      };
    }
    
    // Park - moderate distractions
    if (envLower.includes('park')) {
      return {
        safe: true,
        distractionLevel: 'high',
        footingSafe: true,
        fenced: false,
        concerns: ['High distraction environment', 'Other dogs present']
      };
    }
    
    // Field - check if fenced
    if (envLower.includes('field')) {
      const fenced = !envLower.includes('unfenced');
      return {
        safe: fenced,
        distractionLevel: 'medium',
        footingSafe: true,
        fenced,
        concerns: fenced ? [] : ['No fencing - off-lead risk']
      };
    }
    
    // Default unknown environment
    return {
      safe: true,
      distractionLevel: 'medium',
      footingSafe: true,
      fenced: false,
      concerns: ['Unknown environment - proceed with caution']
    };
  }
}
