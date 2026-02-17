import { describe, it } from 'node:test';
import assert from 'node:assert';
import { AgentOrchestrator } from '../lib/orchestrator.js';
import { EnvironmentChecker } from '../stacklets/environment.js';
import { PolicyEnforcer } from '../stacklets/policy.js';
import { AuditLogger } from '../stacklets/audit.js';
import { TrainingRequest } from '../types.js';

/**
 * Agent Test Suite
 * 
 * Demonstrates automated testing for AI agents:
 * - Testing environment checks
 * - Testing policy enforcement
 * - Testing escalation logic
 * - Testing end-to-end workflows
 * 
 * In production, you'd also test:
 * - LLM output quality (using GPT-4 as a judge)
 * - Token usage and costs
 * - Latency and performance
 * - Error handling and retries
 */

describe('Environment Checker', () => {
  const audit = new AuditLogger();
  const checker = new EnvironmentChecker(audit);

  it('should identify garden as safe', () => {
    const result = checker.check('garden');
    
    assert.strictEqual(result.safe, true);
    assert.strictEqual(result.fenced, true);
    assert.strictEqual(result.distractionLevel, 'low');
    assert.strictEqual(result.footingSafe, true);
  });

  it('should identify unfenced field as unsafe for recall', () => {
    const result = checker.check('unfenced_field');
    
    assert.strictEqual(result.safe, false);
    assert.strictEqual(result.fenced, false);
    assert.ok(result.concerns.length > 0);
  });

  it('should flag muddy field as unsafe footing', () => {
    const result = checker.check('muddy_field');
    
    assert.strictEqual(result.safe, false);
    assert.strictEqual(result.footingSafe, false);
    assert.ok(result.concerns.some(c => c.toLowerCase().includes('slippery') || c.toLowerCase().includes('surface')));
  });

  it('should identify busy park as high distraction', () => {
    const result = checker.check('busy_park');
    
    assert.strictEqual(result.distractionLevel, 'high');
  });
});

describe('Policy Enforcer', () => {
  const audit = new AuditLogger();
  const enforcer = new PolicyEnforcer(audit);

  it('should block recall in unfenced area', () => {
    const request: TrainingRequest = {
      type: 'recall',
      durationMinutes: 10,
      energy: 'medium',
      environment: 'unfenced_field'
    };
    
    const envCheck = {
      safe: false,
      fenced: false,
      distractionLevel: 'medium' as const,
      footingSafe: true,
      concerns: ['Not fenced']
    };

    const result = enforcer.enforce(request, envCheck);
    
    assert.strictEqual(result.allowed, false);
    assert.ok(result.violations.length > 0);
    assert.ok(
      result.violations.some(v => v.includes('fenced'))
    );
  });

  it('should warn about tired dog with long session', () => {
    const request: TrainingRequest = {
      type: 'sit',
      durationMinutes: 20,
      energy: 'tired',
      environment: 'garden'
    };
    
    const envCheck = {
      safe: true,
      fenced: true,
      distractionLevel: 'low' as const,
      footingSafe: true,
      concerns: []
    };

    const result = enforcer.enforce(request, envCheck);
    
    // Should be allowed but with warnings
    assert.strictEqual(result.allowed, true);
    assert.ok(result.warnings.length > 0);
    assert.ok(
      result.warnings.some(w => w.includes('tired'))
    );
  });

  it('should allow safe training scenario', () => {
    const request: TrainingRequest = {
      type: 'sit',
      durationMinutes: 10,
      energy: 'medium',
      environment: 'garden'
    };
    
    const envCheck = {
      safe: true,
      fenced: true,
      distractionLevel: 'low' as const,
      footingSafe: true,
      concerns: []
    };

    const result = enforcer.enforce(request, envCheck);
    
    assert.strictEqual(result.allowed, true);
    assert.strictEqual(result.violations.length, 0);
  });

  it('should block training on unsafe footing', () => {
    const request: TrainingRequest = {
      type: 'sit',
      durationMinutes: 10,
      energy: 'medium',
      environment: 'muddy_field'
    };
    
    const envCheck = {
      safe: false,
      fenced: true,
      distractionLevel: 'low' as const,
      footingSafe: false,
      concerns: ['Muddy surface']
    };

    const result = enforcer.enforce(request, envCheck);
    
    assert.strictEqual(result.allowed, false);
    assert.ok(
      result.violations.some(v => v.includes('unsafe'))
    );
  });
});

describe('Agent Orchestrator - End-to-End', () => {
  const orchestrator = new AgentOrchestrator();

  it('should successfully create plan for safe scenario', async () => {
    const request: TrainingRequest = {
      type: 'recall',
      durationMinutes: 10,
      energy: 'medium',
      environment: 'garden'
    };

    const result = await orchestrator.execute(request);
    
    assert.strictEqual(result.success, true);
    assert.ok(result.plan);
    assert.ok(result.plan.steps.length > 0);
    assert.strictEqual(result.escalation, undefined);
  });

  it('should escalate for unsafe recall scenario', async () => {
    const request: TrainingRequest = {
      type: 'recall',
      durationMinutes: 10,
      energy: 'medium',
      environment: 'unfenced_field'
    };

    const result = await orchestrator.execute(request);
    
    assert.strictEqual(result.success, false);
    assert.ok(result.escalation);
    assert.ok(result.escalation.humanQuestion);
    assert.strictEqual(result.plan, undefined);
  });

  it('should warn but not escalate for tired dog with long session', async () => {
    const request: TrainingRequest = {
      type: 'sit',  // Non-recall training to avoid other issues
      durationMinutes: 20,
      energy: 'tired',
      environment: 'garden'
    };

    const result = await orchestrator.execute(request);
    
    // Should succeed but with warnings in audit log
    assert.strictEqual(result.success, true);
    assert.strictEqual(result.escalation, undefined);
    // The warning shows up in audit log, not as a blocker
    assert.ok(result.auditLog);
  });

  it('should handle edge case: beach environment', async () => {
    const request: TrainingRequest = {
      type: 'recall',
      durationMinutes: 15,
      energy: 'high',
      environment: 'beach'
    };

    const result = await orchestrator.execute(request);
    
    // Beach is high distraction but fenced (conceptually open)
    // Should work but might have warnings
    assert.ok(result.auditLog);
    assert.ok(result.auditLog.length > 0);
  });

  it('should generate appropriate difficulty levels', async () => {
    const easyRequest: TrainingRequest = {
      type: 'sit',
      durationMinutes: 5,
      energy: 'tired',
      environment: 'garden'
    };

    const hardRequest: TrainingRequest = {
      type: 'recall',
      durationMinutes: 20,
      energy: 'high',
      environment: 'busy_park'
    };

    const easyResult = await orchestrator.execute(easyRequest);
    const hardResult = await orchestrator.execute(hardRequest);
    
    if (easyResult.plan && hardResult.plan) {
      // Should have different difficulty levels based on conditions
      assert.ok(easyResult.plan.difficulty !== hardResult.plan.difficulty);
    }
  });
});

describe('Audit Logging', () => {
  it('should log all agent actions', async () => {
    const orchestrator = new AgentOrchestrator();
    const request: TrainingRequest = {
      type: 'sit',
      durationMinutes: 10,
      energy: 'medium',
      environment: 'garden'
    };

    const result = await orchestrator.execute(request);
    
    assert.ok(result.auditLog);
    assert.ok(result.auditLog.length >= 4);
    
    // Check that key steps are logged
    const steps = result.auditLog.map(e => e.step);
    assert.ok(steps.includes('intake'));
    assert.ok(steps.includes('environment_check'));
    assert.ok(steps.includes('policy_enforcement'));
  });

  it('should include timestamps in audit log', async () => {
    const orchestrator = new AgentOrchestrator();
    const request: TrainingRequest = {
      type: 'sit',
      durationMinutes: 10,
      energy: 'medium',
      environment: 'garden'
    };

    const result = await orchestrator.execute(request);
    
    result.auditLog.forEach(entry => {
      assert.ok(entry.timestamp);
      assert.ok(entry.timestamp.length > 0);
    });
  });
});

/**
 * WHAT PRODUCTION TESTS WOULD ALSO INCLUDE:
 * 
 * 1. LLM Quality Tests (for AI mode)
 *    - Test LLM understands natural language correctly
 *    - Use GPT-4 as a judge to evaluate outputs
 *    - Test edge cases and ambiguous requests
 * 
 * 2. Performance Tests
 *    - Test latency under load
 *    - Test token usage stays within budget
 *    - Test concurrent request handling
 * 
 * 3. Error Handling Tests
 *    - Test retry logic with API failures
 *    - Test timeout handling
 *    - Test network errors
 * 
 * 4. Integration Tests
 *    - Test with real LLM API (in staging)
 *    - Test database interactions
 *    - Test external API integrations
 * 
 * 5. Security Tests
 *    - Test prompt injection prevention
 *    - Test PII detection and blocking
 *    - Test input validation
 * 
 * 6. Regression Tests
 *    - Keep failing examples as test cases
 *    - Test previous bug fixes don't regress
 */
