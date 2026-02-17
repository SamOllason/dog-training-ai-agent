# 🐕‍🦺 Obi's Training Assistant — A Minimal Agentic Workflow

This project is a tiny, easy-to-understand **working example** of how an AI Agent works — the same core ideas used by enterprise agent systems, which operate autonomously to automate workflows end-to-end while staying transparent, supervised, and auditable.

Agents structure work into steps, execute them, apply guardrails, and log every action with full observability. This repo recreates those ideas in a lightweight, dog-training scenario.

**✨ Two modes:**
- **Deterministic Mode** — Hardcoded logic showing the architecture
- **AI Mode** — Real GPT-4 reasoning with tool calling

> **🚀 Ready to run it?** See [QUICKSTART.md](./QUICKSTART.md) to get started in 2 minutes!
>
> **🎯 Want examples?** See [EXAMPLES.md](./EXAMPLES.md) for 8+ scenarios to try!

---

## 🎯 What This Example Shows

This project demonstrates the three pillars of safe, autonomous agents:

### 1. Execution
The agent breaks down a dog-training request into steps and carries them out — planning the session, checking the environment, enforcing rules.

### 2. Observability
Every step, decision, and piece of context is logged to an audit log, ensuring full transparency and reviewability.

### 3. Supervision
If something looks risky (e.g., unsafe training surface, too much distraction), the agent escalates to you for approval before continuing — just like production agents escalate high-risk items to human reviewers.

---

## 🐶 Theme: Obi's Training Assistant

You are the trainer. This AI Agent is your junior assistant.

You say:

> "Run a 10-minute recall training session with Obi."

The agent:
1. Understands the training goal
2. Plans structured steps using its reasoning engine
3. Checks conditions (distraction level, surface safety, Obi's energy)
4. Applies training safety rules
5. Logs everything
6. Escalates anything unusual to you
7. Outputs a clean, safe training plan

---

## 🧠 Two Modes: Deterministic vs AI

### 🔧 Deterministic Mode (Default)
Uses **hardcoded if/else logic** to demonstrate the agent architecture without requiring an API key. Perfect for understanding how agents are structured.

```bash
pnpm run train -- --type="recall" --mins=10 --environment="garden"
```

### 🤖 AI Mode (GPT-4)
Uses **real LLM reasoning** where GPT-4 decides which tools to call and when. Requires an OpenAI API key.

```bash
# Setup (one time)
cp .env.example .env
# Add your API key to .env

# Structured input (like deterministic mode)
pnpm run train -- --ai --type="recall" --mins=10 --environment="garden"

# 🎯 Natural language input (AI advantage!)
pnpm run train -- --ai --prompt="plan a short training session focused on recall"
pnpm run train -- --ai --prompt="Obi needs practice coming when called, he's pretty energetic today"
pnpm run train -- --ai --prompt="quick 10 minute session in the garden"
```

**Why natural language is powerful:**
- LLM interprets intent ("focused on recall" → recall training)
- Infers missing details (duration, environment, energy level)
- Adapts to conversational requests
- Makes the agent more user-friendly

In **AI mode**, the LLM acts as the **reasoning component**:

- It understands natural language requests
- It decides which tools to call and when
- It reasons about tool results
- It adapts to unexpected situations

But the LLM is **not** the agent. The agent is the full system:

- **LLM = Brain** — reasoning and decision-making
- **Orchestrator = Nervous System** — coordinates everything
- **Tools (stacklets) = Body Parts** — do the actual work
- **Policies = Reflexes** — automatic safety checks
- **Audit Log = Memory** — records all actions

### 🔑 Key Difference: Who Decides the Workflow?

**Deterministic Mode:**
```typescript
// YOU decide the workflow (hardcoded)
1. ALWAYS check environment
2. ALWAYS enforce policy  
3. ALWAYS check escalation
4. ALWAYS generate plan
// → Fixed order, every time
```

**AI Mode:**
```typescript
// LLM decides the workflow (adaptive)
while (not_done) {
  Ask LLM: "What should I do next?"
  LLM chooses which tool to call
  Execute tool → Tell LLM result
  LLM adapts based on results
}
// → Dynamic order, adapts per request
```

**What This Means:**

| Capability | Deterministic | AI Mode |
|------------|--------------|---------|
| Exact input format | ✅ Required | ✅ Optional |
| Natural language | ❌ No | ✅ Yes ("quick session for Obi") |
| Adaptive reasoning | ❌ Fixed logic | ✅ Context-aware decisions |
| Multi-step planning | ❌ Pre-programmed | ✅ Dynamic |
| New tools | ⚠️ Requires code changes | ✅ Auto-available |

**Real benefit:** LLM interprets intent AND decides which tools to use based on context. It's the decision-making brain, while your code does the actual work.

### Want to Understand How LLMs Connect to Tools?

See **[AGENT-ARCHITECTURE.md](./AGENT-ARCHITECTURE.md)** for a complete technical walkthrough showing:
- How LLM function calling works
- How tool definitions map to your code
- The request/response loop step-by-step
- What the "router" is and how it bridges LLM to code

### Want to See Enterprise-Grade Rule Management?

See **[RULE-ENGINE.md](./RULE-ENGINE.md)** for details on the data-driven policy system:
- How rules are stored and managed by non-developers
- When to use hardcoded vs data-driven approaches
- Real-world examples (Flank, Airbnb, Stripe)
- How SMEs update business logic via UI

---

## 🧩 Project Structure

```
shared/
  agent/
    stacklets/
      environment.ts   # 🔧 HARDCODED: Technical tool (rarely changes)
      plan.ts          # Generates step-by-step session plan
      policy.ts        # 📋 DATA-DRIVEN: Business rules (SME-managed)
      escalation.ts    # Human approval for risky scenarios
      audit.ts         # Logs every action
    lib/
      orchestrator.ts     # Deterministic agent (hardcoded logic)
      ai-orchestrator.ts  # AI agent (LLM reasoning)
      llm.ts             # OpenAI GPT-4 integration
      tools.ts           # Tool definitions & router (LLM ↔ code bridge)
      rule-engine.ts     # Enterprise rule evaluation system
    config/
      training-rules.json # Safety rules (simulates database)
    run.ts             # CLI interface
    types.ts           # TypeScript type definitions
```

**Two Approaches Demonstrated:**
- **environment.ts** = Hardcoded tool logic (developer-managed, technical)
- **policy.ts** = Data-driven rules (SME-managed via config/UI, business logic)

Both patterns are used in real enterprise systems depending on what changes frequently!

---

## 🚀 How It Works (Workflow)

```mermaid
flowchart TD
    Start([User Request]) --> Intake[📥 1. Intake<br/>Parse request & log]
    Intake --> Audit1[Audit Log]
    
    Intake --> EnvCheck[🔍 2. Environment Check<br/>Check distractions, footing, fencing]
    EnvCheck --> Audit2[Audit Log]
    
    EnvCheck --> Policy[🛡️ 3. Policy Enforcement<br/>Apply safety rules & guardrails]
    Policy --> Audit3[Audit Log]
    
    Policy --> Escalate{🚨 4. Escalation Check<br/>Risk assessment}
    Escalate --> Audit4[Audit Log]
    
    Escalate -->|High Risk| Human[👤 Human Approval Required]
    Human --> Stop([⏸️ Pause & Wait])
    
    Escalate -->|Safe to Proceed| Plan[📋 5. Generate Plan<br/>AI reasoning creates steps]
    Plan --> Audit5[Audit Log]
    
    Plan --> Deliver[✅ 6. Deliver Training Plan<br/>Output structured session]
    Deliver --> Audit6[Audit Log]
    Deliver --> End([✨ Complete])
    
    Audit1 & Audit2 & Audit3 & Audit4 & Audit5 & Audit6 --> AuditLog[(📝 Full Audit Trail)]
    
    style Start fill:#e1f5ff
    style End fill:#d4edda
    style Stop fill:#fff3cd
    style Human fill:#fff3cd
    style Escalate fill:#ffe5e5
    style AuditLog fill:#f0f0f0
    style Intake fill:#e3f2fd
    style EnvCheck fill:#e8f5e9
    style Policy fill:#fff8e1
    style Plan fill:#f3e5f5
    style Deliver fill:#e0f2f1
```

### 1. Intake
You provide:
- Training type (e.g., recall)
- Duration
- Obi's state (energy level)
- Environment (garden, field, park)

### 2. Agent Planning
In AI mode, GPT-4 reasoning is used to:
- Suggest warm-up steps
- Break recall training into stages
- Determine difficulty progression

### 3. Environment Check
The agent checks:
- Noise/distraction levels
- Footing (mud, ice, hazards)
- Safety (fencing / off-lead suitability)

### 4. Policy Enforcement
Rules like:
- No off-lead recall in unfenced areas
- Lower difficulty if the dog is tired
- Avoid sessions in hazardous conditions

### 5. Escalation
If something needs human judgment:

> "Surface looks slippery — continue with recall training anyway?"

### 6. Output
A final training plan, e.g.:
- 2 minutes: warm-up engagement
- 3 minutes: short-distance recall
- 3 minutes: medium-distance recall with mild distractions
- 2 minutes: fun end-of-session game

### 7. Audit Log
Every step recorded to `audit.log`.

---

## 🛠 Running the Example

### Deterministic Mode (No API Key Needed)

```bash
pnpm install

# Basic training session
pnpm run train -- --type="recall" --mins=10 --energy="low" --environment="garden"

# Try triggering escalation
pnpm run train -- --type="recall" --mins=20 --energy="tired" --environment="unfenced_field"
```

### AI Mode (Requires OpenAI API Key)

```bash
# One-time setup
cp .env.example .env
# Edit .env and add your OpenAI API key from https://platform.openai.com/api-keys

# Structured input (like deterministic mode)
pnpm run train -- --ai --type="recall" --mins=10 --energy="medium" --environment="garden"

# 🌟 Natural language input (showcases LLM power!)
pnpm run train -- --ai --prompt="plan a short training session focused on recall"
pnpm run train -- --ai --prompt="Obi needs help coming when called"
pnpm run train -- --ai --prompt="quick 10 minute session in the garden"

# AI mode with escalation scenario
pnpm run train -- --ai --type="recall" --mins=20 --energy="tired" --environment="unfenced_field"
```

**What's different in AI mode?**
- GPT-4 decides which tools to call and when
- ✨ **Natural language understanding** - no rigid format needed
- Adaptive reasoning based on tool results
- Infers missing parameters (duration, environment, etc.)
- See the LLM's decision-making process in real-time

### Development Mode

**CLI Watch Mode** (auto-reloads on file changes):
```bash
pnpm run dev -- --ai --type="recall" --mins=10 --energy="medium" --environment="garden"
```

### Running Tests

**Run all tests:**
```bash
pnpm test
```

**Watch mode (auto-reruns on changes):**
```bash
pnpm run test:watch
```

### Testing Strategy (3 Levels)

This repo demonstrates **production-quality testing** for AI agents:

#### **Level 1: Unit Tests (15 tests)** ✅
Tests individual components **without** LLM calls:
- Environment checker logic
- Policy enforcement rules
- Escalation decisions
- Audit logging
- End-to-end deterministic agent

**Why:** Fast (~800ms), free, deterministic, tests your code logic

#### **Level 2: Mocked LLM Integration Tests (5 tests)** ✅
Tests AI orchestrator **with fake LLM responses**:
- Tool calling loop logic
- Conversation history management
- Natural language parameter extraction
- Integration with tool router
- Max iteration limits

**Why:** Tests agent architecture without API costs, still fast and reliable

#### **Level 3: Real LLM Tests** (Not included)
Would test with **real OpenAI API** in staging/CI:
- LLM output quality (using GPT-4 as judge)
- Natural language understanding
- Edge case handling
- Token usage tracking

**Why:** Expensive (~$0.01-0.05 per test), slow, only for critical paths

### Production Testing Best Practices

**Pyramid approach:**
- 🟩 90% Unit tests (no LLM, fast, free)
- 🟨 9% Mocked integration tests (no LLM, fast, free)
- 🟥 1% Real LLM tests (expensive, run in CI only)

**What to test:**
- ✅ Your code logic (unit tests)
- ✅ Integration points (mocked tests)
- ✅ Critical user flows (real LLM tests, sparingly)

**What NOT to test with real LLM:**
- ❌ Basic functionality (use mocks)
- ❌ Every edge case (too expensive)
- ❌ In local development (use CI/staging)

---

## ✨ Why This Is a Great Interview/Learning Demo

- It shows you understand **agentic architecture**, not just LLMs.
- It mirrors enterprise features: autonomy, escalation, safety, auditability.
- It's fun, memorable, and clearly themed without being odd.
- It demonstrates **end-to-end workflow automation** — the core value of production agent systems.
- **It actually runs!** No mocked responses - real code demonstrating real patterns.

---

## ✅ What This Repo Covers

This project demonstrates **core agent concepts** you need to understand:

### Architecture & Design
- ✅ **Agent orchestration** - Coordinating workflow steps
- ✅ **Tool/function calling** - LLM → code bridge (the "router")
- ✅ **Deterministic vs AI modes** - Hardcoded logic vs LLM reasoning
- ✅ **Natural language interface** - LLM interprets user intent

### Three Pillars of Production Agents
- ✅ **Execution** - Breaking down tasks and carrying them out
- ✅ **Observability** - Full audit logging of decisions
- ✅ **Supervision** - Human-in-the-loop escalation

### Best Practices
- ✅ **Policy enforcement** - Data-driven rule engine
- ✅ **Guardrails** - Safety checks before execution
- ✅ **Structured logging** - Transparent decision-making
- ✅ **Type safety** - TypeScript for reliability
- ✅ **Separation of concerns** - Tools, orchestration, policies separate

### What You Can Say in Interviews
- "I understand how LLMs integrate with tool calling"
- "I've built an agent with proper escalation patterns"
- "I know the difference between the LLM (brain) and the full agent system"
- "I've implemented data-driven policy engines similar to Stripe/Airbnb"
- "I understand audit logging and observability requirements"

---

## 🚀 What Production Agents Need (Beyond This Repo)

This repo demonstrates **concepts**. Production agents at companies like Flank need:

### 1. **Error Handling & Resilience**
```typescript
// Retry with exponential backoff
async retryWithBackoff(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i === maxRetries - 1) throw e;
      await sleep(2 ** i * 1000); // 1s, 2s, 4s
    }
  }
}
```
**Why:** LLM APIs timeout, rate-limit, or fail. Must handle gracefully.

### 2. **Cost Management & Budget Controls**
```typescript
// Track token usage and cost per request
const cost = (tokens.input * $0.01 + tokens.output * $0.03) / 1000;
await db.incrementMonthlySpend(userId, cost);
if (await db.getMonthlySpend(userId) > budget) escalate();
```
**Why:** Runaway agents = thousands in API bills. Track and limit spending.

### 3. **Comprehensive Testing & Evaluation**
```typescript
// Test expected behaviors
describe('Agent', () => {
  test('escalates unsafe environment', async () => {
    const result = await agent.execute({
      type: 'recall',
      environment: 'unfenced_field'
    });
    expect(result.escalation).toBeDefined();
  });
});
```
**Why:** LLMs are non-deterministic. Need automated quality checks.

### 4. **Production Monitoring & Alerts**
```typescript
// Metrics and alerting
metrics.increment('agent.executions.success');
metrics.histogram('agent.latency', duration);
if (errorRate > 0.05) alert.page('oncall-team');
```
**Why:** Need real-time visibility into agent health and performance.

### 5. **Structured Logging & Tracing**
```typescript
// Distributed tracing with correlation IDs
logger.info('llm_call', {
  trace_id, request_id, user_id,
  model, tokens, latency, tools_called,
  timestamp: Date.now()
});
```
**Why:** When things break in production, you need to debug quickly.

### 6. **Security & Input Validation**
```typescript
// Prevent prompt injection and data leakage
if (containsPII(input)) return error('no_pii_allowed');
if (detectsPromptInjection(input)) return error('suspicious_input');
const sanitized = sanitizeInput(input);
```
**Why:** Agents can be manipulated or leak sensitive data.

### 7. **Rate Limiting & Throttling**
```typescript
// Prevent abuse
const requests = await redis.incr(`user:${userId}:requests:${hour}`);
if (requests > 100) return error('rate_limit_exceeded');
```
**Why:** Protect infrastructure and manage API costs.

### 8. **Database & State Management**
```typescript
// Persistent storage
await db.saveAgentRun({
  id, userId, input, output,
  tokensUsed, cost, duration,
  status, escalated, timestamp
});
```
**Why:** Track all agent executions for compliance and analysis.

### 9. **Multi-tenancy & RBAC**
```typescript
// Role-based access control
if (!user.hasPermission('agent.execute')) forbid();
const rules = await db.getRulesForTenant(tenantId);
```
**Why:** Enterprise agents serve multiple customers with different rules.

### 10. **Prompt Versioning & A/B Testing**
```typescript
// Test prompt improvements
const prompt = await getPromptVersion(experimentId);
const result = await llm.call(prompt);
await recordExperimentResult(experimentId, result);
```
**Why:** Iterate on agent behavior without breaking production.

---

## 🧪 Extend It (Optional Ideas)

- Add a second agent: Treat Budget Agent
- Add training progression memory across days
- Add a React UI timeline viewer
- Add real environment sensors (weather API, noise estimation)
- Multi-agent collaboration
- Voice input/output integration
- Image analysis (upload photo of training environment)

---

## 📚 Resources

- [Agentic Workflows (Andrew Ng)](https://www.youtube.com/watch?v=sal78ACtGTc)
- [LangChain Agents](https://python.langchain.com/docs/modules/agents/)
- [OpenAI Function Calling](https://platform.openai.com/docs/guides/function-calling)

---

## 📝 License

MIT
