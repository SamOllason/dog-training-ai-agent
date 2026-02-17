import { PolicyCheck, TrainingRequest, EnvironmentCheck } from '../types.js';
import { AuditLogger } from './audit.js';
import { RuleEngine } from '../lib/rule-engine.js';

/**
 * Policy Enforcer - Execution Pillar (Guardrails)
 * 
 * ENTERPRISE-GRADE APPROACH:
 * Instead of hardcoded if/else statements, this uses a Rule Engine that:
 * - Loads rules from configuration (JSON file simulating a database)
 * - Evaluates rules at runtime against current context
 * - Allows non-technical SMEs to update rules without code changes
 * 
 * CONTRAST WITH environment.ts:
 * - environment.ts = Hardcoded tool logic (simple, deterministic)
 * - policy.ts = Data-driven rules (flexible, SME-manageable)
 * 
 * WHY DIFFERENT APPROACHES?
 * - Tools (environment checker) = Technical logic, rarely changes
 * - Policies (safety rules) = Business logic, changes frequently
 * 
 * IN PRODUCTION:
 * - Rules stored in PostgreSQL/MongoDB
 * - Legal/Ops team edits via web UI (no developers needed!)
 * - Approval workflow before rules go live
 * - Full audit trail of rule changes
 * - A/B testing capabilities
 * - Instant rollback if issues arise
 */

export class PolicyEnforcer {
  private audit: AuditLogger;
  private ruleEngine: RuleEngine;

  constructor(audit: AuditLogger) {
    this.audit = audit;
    
    // Initialize the rule engine
    // In production: This would connect to a database
    this.ruleEngine = new RuleEngine();
  }

  /**
   * Enforce training policies using the rule engine
   * 
   * This method:
   * 1. Loads the latest rules (from config/database)
   * 2. Builds a context object with all available data
   * 3. Evaluates all rules against the context
   * 4. Returns violations and warnings
   */
  enforce(request: TrainingRequest, envCheck: EnvironmentCheck): PolicyCheck {
    console.log('\n🛡️  Policy Enforcement (Data-Driven Rule Engine):');
    console.log('   💡 In production: Rules loaded from database, managed by SMEs via UI');
    
    // STEP 1: Load latest rules
    // In production: SELECT * FROM policy_rules WHERE enabled = true
    this.ruleEngine.loadRules();

    // STEP 2: Build context object
    // This contains ALL data that rules can reference
    // SMEs define rules against these fields via the UI
    const context = {
      // Top-level request fields
      trainingType: request.type.toLowerCase(),
      durationMinutes: request.durationMinutes,
      energy: request.energy,
      
      // Nested environment data
      environment: {
        safe: envCheck.safe,
        distractionLevel: envCheck.distractionLevel,
        fenced: envCheck.fenced,
        footingSafe: envCheck.footingSafe,
        concerns: envCheck.concerns,
      },
      
      // In production, this context might also include:
      // - user: { role, permissions, history }
      // - historical: { pastSessions, successRate }
      // - external: { weather, timeOfDay, dogAge }
      // - mlModel: { riskScore, recommendedDuration }
    };

    console.log('   📦 Context built with training request + environment data');

    // STEP 3: Evaluate all rules
    const evaluation = this.ruleEngine.evaluate(context);

    // STEP 4: Build result
    const result: PolicyCheck = {
      allowed: evaluation.violations.length === 0,
      violations: evaluation.violations,
      warnings: evaluation.warnings,
    };

    // Log for audit trail
    this.audit.log(
      'policy_enforcement',
      'rule_engine',
      'evaluate_rules',
      {
        rulesEvaluated: this.ruleEngine.getRuleCount(),
        triggeredRules: evaluation.triggeredRules,
        violations: evaluation.violations.length,
        warnings: evaluation.warnings.length,
      },
      `Rule engine evaluated ${this.ruleEngine.getRuleCount()} rules. ` +
      `Triggered: ${evaluation.triggeredRules.length}, ` +
      `Violations: ${evaluation.violations.length}, ` +
      `Warnings: ${evaluation.warnings.length}`
    );

    console.log(`   ✅ Evaluation complete: ${result.allowed ? 'ALLOWED' : 'BLOCKED'}`);
    console.log('');

    return result;
  }
}

/**
 * KEY DIFFERENCES FROM HARDCODED APPROACH:
 * 
 * BEFORE (Hardcoded):
 * ─────────────────────────────────────────────────────────
 * if (request.type === 'recall' && !envCheck.fenced) {
 *   violations.push('Cannot train without fence');
 * }
 * 
 * To change: Need developer, code review, deployment
 * Time to change: Days
 * Who can change: Only developers
 * 
 * 
 * NOW (Rule Engine):
 * ─────────────────────────────────────────────────────────
 * Rule stored in database/JSON:
 * {
 *   conditions: [
 *     { field: "trainingType", operator: "equals", value: "recall" },
 *     { field: "environment.fenced", operator: "equals", value: false }
 *   ],
 *   message: "Cannot train without fence"
 * }
 * 
 * To change: SME edits in web UI, clicks "Save"
 * Time to change: Minutes
 * Who can change: Legal, Ops, Training team
 * 
 * 
 * REAL-WORLD EXAMPLES:
 * ─────────────────────────────────────────────────────────
 * 
 * Flank (Legal Automation):
 * - Legal team updates contract review rules via admin UI
 * - "Flag any liability clause > $10M for manual review"
 * - No engineering team needed for policy changes
 * 
 * Airbnb (Trust & Safety):
 * - Trust team manages listing rules via internal tools
 * - "Block listings with >3 cancellations in 30 days"
 * - Rules updated daily based on fraud patterns
 * 
 * Stripe (Payments):
 * - Risk team tunes fraud detection rules
 * - "Hold transactions >$10k from new users in high-risk countries"
 * - Rules A/B tested and optimized automatically
 */

