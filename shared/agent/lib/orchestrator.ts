import { TrainingRequest, AgentResult } from '../types.js';
import { AuditLogger } from '../stacklets/audit.js';
import { EnvironmentChecker } from '../stacklets/environment.js';
import { TrainingPlanner } from '../stacklets/plan.js';
import { PolicyEnforcer } from '../stacklets/policy.js';
import { EscalationHandler } from '../stacklets/escalation.js';

/**
 * Agent Orchestrator - The State Machine
 * 
 * Coordinates the agent workflow:
 * 1. Intake → 2. Environment Check → 3. Policy Check → 4. Planning → 5. Escalation → 6. Delivery
 * 
 * This demonstrates how agents combine multiple tools, reasoning, guardrails,
 * and supervision into a cohesive autonomous system.
 */

export class AgentOrchestrator {
  private audit: AuditLogger;
  private environmentChecker: EnvironmentChecker;
  private trainingPlanner: TrainingPlanner;
  private policyEnforcer: PolicyEnforcer;
  private escalationHandler: EscalationHandler;

  constructor() {
    // Initialize all agent components
    this.audit = new AuditLogger();
    this.environmentChecker = new EnvironmentChecker(this.audit);
    this.trainingPlanner = new TrainingPlanner(this.audit);
    this.policyEnforcer = new PolicyEnforcer(this.audit);
    this.escalationHandler = new EscalationHandler(this.audit);
  }

  /**
   * Main agent workflow execution
   */
  async execute(request: TrainingRequest): Promise<AgentResult> {
    console.log('\n🐕‍🦺 Obi\'s Training Assistant Agent Starting...\n');

    // STEP 1: Intake
    this.audit.log(
      'intake',
      'orchestrator',
      'receive_request',
      request,
      `Training request received: ${request.type} for ${request.durationMinutes} minutes`
    );

    console.log('📥 Step 1: Intake');
    console.log(`   Request: ${request.type} training`);
    console.log(`   Duration: ${request.durationMinutes} minutes`);
    console.log(`   Obi's Energy: ${request.energy}`);
    console.log(`   Environment: ${request.environment}\n`);

    // STEP 2: Environment Check (Tool execution)
    console.log('🔍 Step 2: Environment Check');
    const envCheck = this.environmentChecker.check(request.environment);
    console.log(`   Safe: ${envCheck.safe ? '✅' : '⚠️'}`);
    console.log(`   Distraction Level: ${envCheck.distractionLevel}`);
    console.log(`   Footing: ${envCheck.footingSafe ? 'Safe' : 'Unsafe'}`);
    console.log(`   Fenced: ${envCheck.fenced ? 'Yes' : 'No'}`);
    if (envCheck.concerns.length > 0) {
      console.log(`   ⚠️  Concerns: ${envCheck.concerns.join(', ')}`);
    }
    console.log('');

    // STEP 3: Policy Enforcement (Guardrails)
    console.log('🛡️  Step 3: Policy Enforcement');
    const policyCheck = this.policyEnforcer.enforce(request, envCheck);
    console.log(`   Allowed: ${policyCheck.allowed ? '✅' : '❌'}`);
    if (policyCheck.violations.length > 0) {
      console.log(`   ❌ Violations: ${policyCheck.violations.length}`);
      policyCheck.violations.forEach(v => console.log(`      • ${v}`));
    }
    if (policyCheck.warnings.length > 0) {
      console.log(`   ⚠️  Warnings: ${policyCheck.warnings.length}`);
      policyCheck.warnings.forEach(w => console.log(`      • ${w}`));
    }
    console.log('');

    // STEP 4: Escalation Check (Supervision)
    console.log('🚨 Step 4: Escalation Check');
    const escalation = this.escalationHandler.evaluate(policyCheck, envCheck);
    
    if (escalation) {
      console.log(`   ⚠️  ESCALATION REQUIRED (${escalation.severity} severity)`);
      console.log(`   Reason: ${escalation.reason}\n`);
      
      return {
        success: false,
        escalation,
        auditLog: this.audit.getEntries(),
        message: 'Human approval required before proceeding'
      };
    } else {
      console.log('   ✅ No escalation needed - agent proceeding autonomously\n');
    }

    // STEP 5: Training Plan Generation (Reasoning/Planning)
    console.log('📋 Step 5: Generate Training Plan');
    const plan = this.trainingPlanner.createPlan(request, envCheck.distractionLevel);
    console.log(`   Difficulty: ${plan.difficulty}`);
    console.log(`   Total Duration: ${plan.totalDuration} minutes`);
    console.log(`   Steps: ${plan.steps.length}\n`);

    // STEP 6: Delivery
    console.log('✅ Step 6: Delivery - Training Plan Complete!\n');
    
    return {
      success: true,
      plan,
      auditLog: this.audit.getEntries(),
      message: 'Training plan created successfully'
    };
  }

  getAuditLog() {
    return this.audit.getEntries();
  }
}
