import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

/**
 * Rule Engine - Enterprise-Grade Policy Evaluation
 * 
 * THIS IS A PSEUDO-REALISTIC EXAMPLE OF HOW REAL SYSTEMS WORK:
 * 
 * In production systems (like Flank, Airbnb, Stripe, etc.):
 * - Rules are stored in a DATABASE (PostgreSQL, MongoDB), not JSON files
 * - SMEs (legal, compliance, ops teams) edit rules via a WEB UI
 * - Rules go through APPROVAL WORKFLOWS before going live
 * - Full VERSION HISTORY and audit trail of all changes
 * - Rules can be A/B tested and rolled back instantly
 * - No developer needed to change business logic!
 * 
 * This simplified version uses a JSON file to demonstrate the pattern
 * without requiring database setup.
 */

// ===== TYPE DEFINITIONS =====

interface RuleCondition {
  field: string;           // e.g., "trainingType", "environment.fenced"
  operator: string;        // e.g., "equals", "greaterThan", "lessThan", "contains"
  value: any;              // The value to compare against
}

interface PolicyRule {
  id: string;
  name: string;
  description: string;
  severity: 'violation' | 'warning' | 'info';
  enabled: boolean;
  owner: string;           // Who owns/manages this rule (email of SME)
  conditions: RuleCondition[];
  message: string;         // Message shown when rule triggers
  metadata: {
    category: string;
    created: string;
    lastModified: string;
    approvedBy: string;
  };
}

interface RuleConfig {
  version: string;
  lastUpdated: string;
  description: string;
  rules: PolicyRule[];
}

export interface RuleEvaluationResult {
  violations: string[];
  warnings: string[];
  triggeredRules: {
    id: string;
    name: string;
    severity: string;
    message: string;
  }[];
}

// ===== RULE ENGINE =====

export class RuleEngine {
  private rules: PolicyRule[] = [];
  private configPath: string;

  constructor() {
    // In production, this would be:
    // - A database connection (PostgreSQL, MongoDB)
    // - A cache layer (Redis) for performance
    // - Real-time updates via pub/sub when rules change
    
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    this.configPath = join(__dirname, '..', 'config', 'training-rules.json');
  }

  /**
   * Load rules from configuration
   * 
   * In production:
   * - This would be: SELECT * FROM policy_rules WHERE enabled = true
   * - Cached in Redis with TTL
   * - Automatically refreshes when rules updated via admin UI
   */
  loadRules(): void {
    try {
      const configData = readFileSync(this.configPath, 'utf-8');
      const config: RuleConfig = JSON.parse(configData);
      
      // Only load enabled rules
      this.rules = config.rules.filter(rule => rule.enabled);
      
      console.log(`   📋 Loaded ${this.rules.length} active rules from config`);
      console.log(`   💡 In production: Rules would be loaded from database`);
      
    } catch (error) {
      console.error('   ⚠️  Failed to load rules, using no rules:', error);
      this.rules = [];
    }
  }

  /**
   * Evaluate all rules against the given context
   * 
   * Context = all the data available for rule evaluation
   * (training request + environment check + any other relevant data)
   */
  evaluate(context: any): RuleEvaluationResult {
    const violations: string[] = [];
    const warnings: string[] = [];
    const triggeredRules: any[] = [];

    console.log(`   🔍 Evaluating ${this.rules.length} rules...`);

    for (const rule of this.rules) {
      if (this.matchesAllConditions(rule.conditions, context)) {
        // Rule matched! Record it
        console.log(`   ⚡ Rule triggered: ${rule.name} (${rule.severity})`);
        
        triggeredRules.push({
          id: rule.id,
          name: rule.name,
          severity: rule.severity,
          message: rule.message,
        });

        // Add to appropriate list
        if (rule.severity === 'violation') {
          violations.push(rule.message);
        } else if (rule.severity === 'warning') {
          warnings.push(rule.message);
        }
      }
    }

    return {
      violations,
      warnings,
      triggeredRules,
    };
  }

  /**
   * Check if ALL conditions in a rule are met (AND logic)
   * 
   * In enterprise systems, this would support:
   * - Complex boolean logic (AND, OR, NOT)
   * - Nested condition groups
   * - Custom functions (e.g., "dateIsBefore", "userHasRole")
   * - Machine learning model calls for risk scoring
   */
  private matchesAllConditions(conditions: RuleCondition[], context: any): boolean {
    // All conditions must be true (AND logic)
    return conditions.every(condition => 
      this.evaluateCondition(condition, context)
    );
  }

  /**
   * Evaluate a single condition against the context
   */
  private evaluateCondition(condition: RuleCondition, context: any): boolean {
    // Get the actual value from context using the field path
    // e.g., "environment.fenced" -> context.environment.fenced
    const actualValue = this.getNestedValue(context, condition.field);

    // Apply the operator
    return this.applyOperator(actualValue, condition.operator, condition.value);
  }

  /**
   * Get a value from nested object using dot notation
   * e.g., "environment.fenced" returns context.environment.fenced
   */
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      return current?.[key];
    }, obj);
  }

  /**
   * Apply comparison operator
   * 
   * In enterprise systems, this would include:
   * - Many more operators (contains, startsWith, regex, etc.)
   * - Type-safe comparisons
   * - Custom operator plugins
   */
  private applyOperator(actual: any, operator: string, expected: any): boolean {
    switch (operator) {
      case 'equals':
        return actual === expected;
      
      case 'notEquals':
        return actual !== expected;
      
      case 'greaterThan':
        return actual > expected;
      
      case 'lessThan':
        return actual < expected;
      
      case 'greaterThanOrEqual':
        return actual >= expected;
      
      case 'lessThanOrEqual':
        return actual <= expected;
      
      case 'contains':
        return typeof actual === 'string' && actual.includes(expected);
      
      case 'in':
        return Array.isArray(expected) && expected.includes(actual);
      
      default:
        console.warn(`Unknown operator: ${operator}`);
        return false;
    }
  }

  /**
   * Get count of loaded rules (for logging/debugging)
   */
  getRuleCount(): number {
    return this.rules.length;
  }

  /**
   * Get all rules (for inspection/debugging)
   */
  getRules(): PolicyRule[] {
    return this.rules;
  }
}
