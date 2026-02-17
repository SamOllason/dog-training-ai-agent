# 🎯 Rule Engine Implementation

This document explains the **enterprise-grade rule engine** implementation that powers the policy enforcement system.

## 📚 What Was Built

### Two Different Approaches Demonstrated

This project now shows **BOTH** approaches used in real enterprise systems:

#### 1. **Hardcoded Tools** ([environment.ts](src/stacklets/environment.ts))
```typescript
// Technical logic - developer managed
if (location === 'garden') {
  return { safe: true, distractions: 'low', fenced: true };
}
```
- ✅ Simple, fast, deterministic
- ✅ Perfect for technical tools that rarely change
- ❌ Requires developer + deployment to change

#### 2. **Data-Driven Rules** ([policy.ts](src/stacklets/policy.ts) + [rule-engine.ts](src/lib/rule-engine.ts))
```json
// Business rules - SME managed via UI/config
{
  "conditions": [
    { "field": "trainingType", "operator": "equals", "value": "recall" },
    { "field": "environment.fenced", "operator": "equals", "value": false }
  ],
  "message": "Off-lead recall requires fenced area"
}
```
- ✅ No-code editing by SMEs (legal, ops, compliance)
- ✅ Change rules in minutes, not days
- ✅ A/B testing, versioning, rollback
- ⚠️ More complex initial setup

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│  training-rules.json                                │
│  (Simulates database)                               │
│                                                     │
│  In production: PostgreSQL/MongoDB                  │
│  Edited by: Legal/Ops team via web UI              │
└──────────────────┬──────────────────────────────────┘
                   │
                   │ loadRules()
                   ↓
┌─────────────────────────────────────────────────────┐
│  RuleEngine (rule-engine.ts)                        │
│  • Loads rules from config/database                 │
│  • Evaluates conditions against context             │
│  • Returns violations & warnings                    │
└──────────────────┬──────────────────────────────────┘
                   │
                   │ evaluate(context)
                   ↓
┌─────────────────────────────────────────────────────┐
│  PolicyEnforcer (policy.ts)                         │
│  • Builds context from request + environment        │
│  • Calls rule engine                                │
│  • Returns policy check result                      │
└─────────────────────────────────────────────────────┘
```

---

## 📋 Rule Structure

Each rule in `src/config/training-rules.json`:

```json
{
  "id": "rule-001",
  "name": "No off-lead recall in unfenced areas",
  "description": "Safety rule explaining why this matters",
  "severity": "violation",  // or "warning", "info"
  "enabled": true,
  "owner": "sarah.trainer@company.com",  // Who manages this rule
  "conditions": [
    {
      "field": "trainingType",        // Dot notation: "environment.fenced"
      "operator": "equals",           // equals, greaterThan, lessThan, etc.
      "value": "recall"
    }
  ],
  "message": "Message shown to user when rule triggers",
  "metadata": {
    "category": "safety",
    "created": "2026-01-15",
    "lastModified": "2026-02-10",
    "approvedBy": "jane.manager@company.com"
  }
}
```

---

## 🔄 How It Works (Step by Step)

### 1. Agent receives training request

```typescript
{
  type: "recall",
  durationMinutes: 10,
  energy: "medium",
  environment: "unfenced_field"
}
```

### 2. Environment checker runs (hardcoded tool)

```typescript
environmentChecker.check("unfenced_field")
// Returns: { fenced: false, safe: false, distractionLevel: "medium" }
```

### 3. Policy enforcer builds context

```typescript
const context = {
  trainingType: "recall",
  durationMinutes: 10,
  energy: "medium",
  environment: {
    fenced: false,  // ← This will trigger rule-001
    safe: false,
    distractionLevel: "medium"
  }
};
```

### 4. Rule engine loads rules

```typescript
ruleEngine.loadRules();
// Loads 5 enabled rules from training-rules.json
// In production: SELECT * FROM policy_rules WHERE enabled = true
```

### 5. Rule engine evaluates each rule

```typescript
For rule-001:
  Condition 1: trainingType === "recall" ✓
  Condition 2: environment.fenced === false ✓
  → Rule matched! Add violation
```

### 6. Returns result

```typescript
{
  allowed: false,
  violations: ["Off-lead recall training requires a fenced area for safety"],
  warnings: []
}
```

### 7. Agent escalates to human

Because violations exist, the agent pauses and asks for human approval.

---

## 🎛️ Rule Operators

The rule engine supports these operators:

| Operator | Example | Description |
|----------|---------|-------------|
| `equals` | `{ field: "energy", operator: "equals", value: "tired" }` | Exact match |
| `notEquals` | `{ field: "energy", operator: "notEquals", value: "high" }` | Not equal |
| `greaterThan` | `{ field: "durationMinutes", operator: "greaterThan", value: 15 }` | Numeric > |
| `lessThan` | `{ field: "durationMinutes", operator: "lessThan", value: 5 }` | Numeric < |
| `greaterThanOrEqual` | `{ field: "age", operator: "greaterThanOrEqual", value: 18 }` | Numeric >= |
| `lessThanOrEqual` | `{ field: "age", operator: "lessThanOrEqual", value: 65 }` | Numeric <= |
| `contains` | `{ field: "trainingType", operator: "contains", value: "recall" }` | String includes |
| `in` | `{ field: "status", operator: "in", value: ["pending", "active"] }` | In array |

---

## 🌟 Real-World Examples

### How This Would Work in Production Systems

#### Flank (Legal Contract Review)
```json
{
  "name": "High-value indemnity escalation",
  "conditions": [
    { "field": "clauseType", "operator": "equals", "value": "indemnity" },
    { "field": "liabilityAmount", "operator": "greaterThan", "value": 10000000 }
  ],
  "severity": "violation",
  "message": "Indemnity clauses >$10M require legal counsel review"
}
```

**Managed by:** Legal Ops team via admin dashboard  
**Changed:** Weekly as risk thresholds evolve  
**Developer involvement:** Zero

#### Airbnb (Trust & Safety)
```json
{
  "name": "High cancellation rate block",
  "conditions": [
    { "field": "cancellationsLast30Days", "operator": "greaterThan", "value": 3 },
    { "field": "accountAge", "operator": "lessThan", "value": 90 }
  ],
  "severity": "violation",
  "message": "Account temporarily blocked due to cancellation pattern"
}
```

**Managed by:** Trust & Safety team  
**Changed:** Daily to respond to fraud patterns  
**Developer involvement:** Zero

#### Healthcare (Prior Authorization)
```json
{
  "name": "High-cost procedure requires auth",
  "conditions": [
    { "field": "procedureCost", "operator": "greaterThan", "value": 5000 },
    { "field": "priorAuthStatus", "operator": "notEquals", "value": "approved" }
  ],
  "severity": "violation",
  "message": "Procedures >$5000 require prior authorization from insurance"
}
```

**Managed by:** Compliance officers  
**Changed:** Monthly as regulations update  
**Developer involvement:** Zero

---

## 🚀 How SMEs Would Use This

### In Production: Web UI for Rule Management

```
╔══════════════════════════════════════════════════════╗
║  Training Safety Rules - Admin Dashboard            ║
╠══════════════════════════════════════════════════════╣
║  [+ New Rule]  [Import]  [Export]  [Audit Log]      ║
╠══════════════════════════════════════════════════════╣
║                                                      ║
║  Rule: No off-lead recall in unfenced areas   [Edit]║
║  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ║
║  Status: ● Active    Severity: Violation            ║
║  Owner: Sarah Johnson      Modified: 2 days ago     ║
║                                                      ║
║  When ALL of these conditions are met:              ║
║  ┌──────────────────────────────────────────────┐   ║
║  │ Training Type  [equals ▼]  [recall ▼]       │   ║
║  │       AND                                     │   ║
║  │ Environment Fenced  [equals ▼]  [No ▼]      │   ║
║  └──────────────────────────────────────────────┘   ║
║                                                      ║
║  Then show this message:                            ║
║  ┌──────────────────────────────────────────────┐   ║
║  │ Off-lead recall training requires a fenced   │   ║
║  │ area for safety                               │   ║
║  └──────────────────────────────────────────────┘   ║
║                                                      ║
║  [Test Rule]  [Save Draft]  [Request Approval]     ║
║                                                      ║
╚══════════════════════════════════════════════════════╝
```

### Workflow

1. **Sarah (Training SME)**: Edits rule in UI, clicks "Request Approval"
2. **System**: Creates change request, tracks in audit log
3. **Jane (Manager)**: Reviews change, approves via UI
4. **System**: Activates new rule version, deactivates old
5. **Agent**: Immediately starts using new rule (no deployment!)

Time from idea to production: **Minutes**

---

## 🎓 Key Learnings

### When to Use Each Approach

| Type | Approach | Example | Change Frequency |
|------|----------|---------|------------------|
| **Technical Tools** | Hardcoded | Environment checker, API integrations | Quarterly |
| **Business Rules** | Data-driven | Safety policies, compliance rules | Weekly-Daily |
| **Algorithms** | Hardcoded | ML models, complex calculations | Monthly |
| **Thresholds** | Data-driven | Risk scores, approval amounts | Daily |

### Benefits of Rule Engine Approach

✅ **Business Agility** - Change rules without developers  
✅ **Faster Iteration** - Test and deploy in minutes  
✅ **A/B Testing** - Run multiple rule versions  
✅ **Audit Trail** - Full history of who changed what  
✅ **Rollback** - Instantly revert problematic changes  
✅ **No Downtime** - Update rules without redeployment  
✅ **Governance** - Approval workflows for changes  

### Trade-offs

⚖️ **Initial Complexity** - More setup required  
⚖️ **Performance** - Slight overhead vs hardcoded  
⚖️ **Testing** - Need good test coverage for rule evaluation  
⚖️ **Schema Management** - Context structure becomes API contract  

---

## 🔧 Extending the Rule Engine

### Add New Operators

```typescript
// In rule-engine.ts, add to applyOperator():
case 'startsWith':
  return typeof actual === 'string' && actual.startsWith(expected);

case 'matches':
  return new RegExp(expected).test(actual);

case 'between':
  return actual >= expected.min && actual <= expected.max;
```

### Add Complex Logic (AND/OR/NOT)

```json
{
  "conditions": [
    {
      "logic": "OR",
      "group": [
        { "field": "energy", "operator": "equals", "value": "tired" },
        { "field": "energy", "operator": "equals", "value": "low" }
      ]
    }
  ]
}
```

### Add ML Model Integration

```typescript
// In rule-engine.ts
case 'riskScoreAbove':
  const riskScore = await mlModel.predict(context);
  return riskScore > expected;
```

---

## 📊 Testing

```bash
# Test with safe scenario (no violations)
pnpm run train -- --type="sit" --mins=10 --environment="garden"

# Test with violation (unfenced recall)
pnpm run train -- --type="recall" --mins=10 --environment="unfenced_field"

# Test with warning (tired dog, long session)
pnpm run train -- --type="recall" --mins=20 --energy="tired" --environment="garden"
```

Watch the console output for:
- "📋 Loaded X active rules from config"
- "🔍 Evaluating X rules..."
- "⚡ Rule triggered: [rule name]"

---

## 🎯 Interview Talking Points

This demonstrates you understand:

1. **Enterprise Architecture Patterns**
   - Both hardcoded and data-driven approaches
   - When to use each pattern
   - Trade-offs and benefits

2. **Operational Reality**
   - How non-technical teams need to update business logic
   - The importance of rapid iteration
   - Governance and approval workflows

3. **Real-World Examples**
   - Can discuss how Flank, Airbnb, Stripe do this
   - Understand the business value (speed, autonomy)
   - Recognize the engineering challenges

4. **System Design Skills**
   - Separation of concerns (tools vs policies)
   - Extensibility and maintainability
   - Performance vs flexibility trade-offs

---

## 📚 Next Steps

To make this production-ready:

1. **Database Integration**
   - Replace JSON file with PostgreSQL
   - Add proper migrations
   - Implement caching (Redis)

2. **Admin UI**
   - Build web interface for rule management
   - Add approval workflows
   - Implement version history viewer

3. **Testing Infrastructure**
   - Add rule testing sandbox
   - Historical data replay
   - A/B testing framework

4. **Monitoring**
   - Track rule triggers
   - Measure impact of rule changes
   - Alerting for unexpected patterns

---

**Questions?** Check out:
- [AGENT-ARCHITECTURE.md](./AGENT-ARCHITECTURE.md) - How AI agents work
- [README.md](./README.md) - Project overview
- Code comments in [rule-engine.ts](src/lib/rule-engine.ts) and [policy.ts](src/stacklets/policy.ts)
