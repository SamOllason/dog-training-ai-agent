# 🎯 Example Scenarios

Try these scenarios to see the three pillars in action!

## ✅ Scenario 1: Happy Path (Autonomous Operation)

The agent handles everything without human intervention.

```bash
pnpm run train -- --type="recall" --mins=10 --energy="medium" --environment="garden"
```

**What happens:**
- ✅ Environment is safe (garden, fenced)
- ✅ No policy violations
- ✅ Agent creates plan autonomously
- ✅ No escalation needed

**Demonstrates:** Agent autonomy - the system handles the full workflow without human input.

---

## 🚨 Scenario 2: Escalation - Policy Violation

Agent detects unsafe conditions and escalates to human.

```bash
pnpm run train -- --type="recall" --mins=15 --energy="medium" --environment="unfenced_field"
```

**What happens:**
- ❌ Unfenced area detected
- ❌ Policy violation: OFF_LEAD_UNFENCED
- 🚨 ESCALATION REQUIRED (high severity)
- ⏸️  Agent pauses, awaits human approval

**Demonstrates:** Supervision - the agent knows its limits and asks for human judgment on risky scenarios.

---

## ⚠️ Scenario 3: Escalation - Tired Dog

Agent enforces guardrails for dog welfare.

```bash
pnpm run train -- --type="recall" --mins=20 --energy="tired" --environment="garden"
```

**What happens:**
- ❌ Training duration too long for tired dog
- ❌ Policy violation: EXCESSIVE_DURATION
- 🚨 ESCALATION REQUIRED
- 🛡️  Guardrails protect dog from overtraining

**Demonstrates:** Policy enforcement - safety rules that prevent harmful agent actions.

---

## 🧊 Scenario 4: Escalation - Unsafe Environment

Agent detects hazardous conditions.

```bash
pnpm run train -- --type="recall" --mins=10 --energy="medium" --environment="icy_garden"
```

**What happens:**
- ❌ Slippery surface detected
- ⚠️  Environment safety concerns
- 🚨 ESCALATION REQUIRED (medium severity)
- 🔍 Agent flags risk before proceeding

**Demonstrates:** Environmental awareness - the agent uses tools to check conditions before acting.

---

## 🎮 Scenario 5: Multiple Warnings

Agent escalates when multiple caution flags are raised.

```bash
pnpm run train -- --type="recall" --mins=10 --energy="low" --environment="park"
```

**What happens:**
- ⚠️  High distraction environment (park)
- ⚠️  Low energy dog
- ⚠️  Multiple concerns detected
- 🚨 ESCALATION REQUIRED (low severity)
- 🤔 Agent requests human review

**Demonstrates:** Intelligent escalation - the agent aggregates signals and escalates when uncertainty is high.

---

## 🏃 Scenario 6: Challenging but Safe

Agent handles difficult scenarios autonomously when safe.

```bash
pnpm run train -- --type="recall" --mins=15 --energy="high" --environment="park"
```

**What happens:**
- ⚠️  High energy + high distraction
- ⚠️  Warning issued but not blocking
- ✅ No policy violations
- ✅ Agent creates CHALLENGING difficulty plan
- ✅ Proceeds autonomously

**Demonstrates:** Adaptive planning - the agent adjusts difficulty based on context.

---

## 🛌 Scenario 7: Different Training Type - Sit/Stay

Try different training types!

```bash
pnpm run train -- --type="sit-stay" --mins=8 --energy="medium" --environment="garden"
```

**What happens:**
- 📋 Agent generates sit-stay specific plan
- 🎯 Different exercises chosen
- ✅ Autonomous operation

**Demonstrates:** Task-specific reasoning - the agent adapts its plan to different training goals.

---

## 🚶 Scenario 8: Leash Training

```bash
pnpm run train -- --type="leash" --mins=12 --energy="high" --environment="garden"
```

**What happens:**
- 📋 Leash training plan generated
- 🎯 Loose leash walking exercises
- ✅ Autonomous operation

---

## 📊 Understanding the Audit Log

After running any scenario, check `audit.log` to see:

- Every decision the agent made
- The reasoning behind each action
- Tool calls and their results
- Policy checks and outcomes
- Escalation triggers

This is **full observability** - you can trace exactly how the agent arrived at its decision.

---

## 🧪 Try Building Your Own

Modify the code to add:

1. **New policies** in `src/stacklets/policy.ts`
2. **New environment checks** in `src/stacklets/environment.ts`
3. **New training types** in `src/stacklets/plan.ts`
4. **Different escalation rules** in `src/stacklets/escalation.ts`

See how the agent behavior changes based on your rules!

---

## 💡 Discussion Points

These scenarios illustrate key questions:

1. **Guardrails**: What policies would you add for different workflows?
2. **Escalation**: When should agents escalate vs. proceed autonomously?
3. **Observability**: How would you make audit logs searchable/analyzable?
4. **Tools**: What external systems would agents need to integrate with?
5. **Reasoning**: Where would you use LLM reasoning vs deterministic logic?
