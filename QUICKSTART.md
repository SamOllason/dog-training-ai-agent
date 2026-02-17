# 🚀 Quick Start Guide

Get up and running in 2 minutes!

## Step 1: Install Dependencies

```bash
pnpm install
```

*Don't have pnpm? Install it with: `npm install -g pnpm`*

---

## Step 2: Run Your First Agent Workflow

```bash
pnpm run train -- --type="recall" --mins=10 --energy="medium" --environment="garden"
```

You should see:
- ✅ The agent executing its workflow
- 📋 A training plan generated for Obi
- 📊 An audit log summary
- 📄 A new `audit.log` file created

---

## Step 3: Trigger an Escalation

```bash
pnpm run train -- --type="recall" --mins=20 --energy="tired" --environment="unfenced_field"
```

Now you'll see:
- 🚨 The agent detects policy violations
- ⏸️  It pauses and asks for human approval
- 💡 This demonstrates **supervision** - the agent knows when it needs you!

---

## Step 4: Explore the Audit Log

Open `audit.log` to see every decision the agent made:

```
=== Obi's Training Assistant - Audit Log ===

[2026-02-12T10:30:00Z] intake | orchestrator | receive_request
  Decision: {"type":"recall","durationMinutes":10,...}
  Reasoning: Training request received: recall for 10 minutes

[2026-02-12T10:30:01Z] environment_check | environment_checker | analyze_conditions
  Decision: {"safe":true,"distractionLevel":"low",...}
  Reasoning: Evaluated garden for training suitability

...
```

This is **full observability** - every action is transparent and auditable!

---

## 🎯 What You Just Saw

### The Three Pillars in Action:

1. **🎬 EXECUTION**
   - Agent broke down your request into steps
   - Checked environment conditions
   - Generated a structured training plan
   - Did it all autonomously

2. **👁️ OBSERVABILITY**
   - Every decision logged with reasoning
   - Full audit trail in `audit.log`
   - Transparent decision-making process

3. **🛡️ SUPERVISION**
   - Agent applied safety policies
   - Detected violations and escalated
   - Knew when to ask for human judgment

---

## 📚 Next Steps

1. **Try more scenarios**: See [EXAMPLES.md](./EXAMPLES.md)
2. **Read the code**: Start with `src/run.ts` and follow the flow
3. **Modify it**: Add your own policies, training types, or escalation rules
4. **Understand the patterns**: This is how enterprise agents work!

---

## 🗂️ Project Structure Reminder

```
src/
├── stacklets/          ← Individual agent skills/tools
│   ├── environment.ts  ← Checks training environment
│   ├── plan.ts         ← Creates training plans (reasoning)
│   ├── policy.ts       ← Enforces safety rules (guardrails)
│   ├── escalation.ts   ← Decides when human needed (supervision)
│   └── audit.ts        ← Logs everything (observability)
│
├── lib/
│   └── orchestrator.ts ← Coordinates the workflow (state machine)
│
└── run.ts              ← CLI entry point
```

---

## 💡 Understanding the Core Concepts

Key points to understand:

1. **This is more than just an LLM call**
   - It's a system of tools, policies, and supervision
   - The LLM is just one component (the reasoning engine)

2. **How this maps to enterprise use cases**
   - Replace "training plan" → "contract draft"
   - Replace "environment check" → "compliance check"
   - Replace "policy rules" → "legal guardrails"

3. **What makes it "agentic"**
   - Autonomous execution within boundaries
   - Knows its limitations (escalates)
   - Full observability and auditability

---

**Ready to explore!** 🐕‍🦺
