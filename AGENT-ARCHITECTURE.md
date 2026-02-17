# 🏗️ Agent Architecture: How LLMs + Tools Work Together

This guide explains **how a real AI agent works** when you integrate an actual LLM (like GPT-4, Claude, etc.) into this framework.

> **Note:** The current code in this repo is deterministic (hardcoded if/else logic). This document explains how you would transform it into a true AI agent by adding LLM integration.

---

## Table of Contents

1. [The Body Analogy](#the-body-analogy)
2. [Complete Flow Example](#complete-flow-example)
3. [What is the Router?](#what-is-the-router)
4. [Key Insights](#key-insights)

---

## The Body Analogy

Think of an AI agent like a human body:

- **LLM = Brain** — provides reasoning, understanding, and decision-making
- **Orchestrator = Nervous System** — coordinates signals between brain and body parts
- **Tools (stacklets) = Body Parts** — hands that check environment, eyes that read policies
- **Policies = Reflexes** — automatic safety responses that don't need brain approval
- **Audit Log = Memory** — records everything that happened

**Key Point:** The LLM alone can't do anything physical. It needs the body to act, reflexes to stay safe, and a nervous system to coordinate it all.

The LLM never directly accesses your database, reads files, or checks the weather. It just says "I think we should check the weather" and your tools do the actual work.

---

## Complete Flow Example

Let's walk through a **complete real example** from start to finish:

### User Says:
> "Plan a 10-minute recall session for Obi in the garden"

---

### Step 1: You Send Initial Message to LLM

```typescript
// Your code defines available tools (JSON schemas)
const tools = [
  {
    name: "check_environment",
    description: "Checks if training location is safe",
    parameters: {
      location: { type: "string", description: "Location like garden, park, field" }
    }
  },
  {
    name: "create_training_plan",
    description: "Creates structured training steps",
    parameters: {
      type: { type: "string" },
      durationMinutes: { type: "number" },
      distractionLevel: { type: "string" }
    }
  }
];

// Initial API call to LLM
const response = await openai.chat.completions.create({
  model: "gpt-4",
  messages: [
    { role: "system", content: "You are a dog training assistant. Always check environment safety before planning." },
    { role: "user", content: "Plan a 10-minute recall session for Obi in the garden" }
  ],
  tools: tools  // ← LLM can see these tool definitions
});
```

---

### Step 2: LLM Responds (First Time)

The LLM thinks: *"I need to check if the garden is safe before planning"*

**LLM returns (JSON):**
```json
{
  "role": "assistant",
  "content": null,
  "tool_calls": [
    {
      "id": "call_abc123",
      "type": "function",
      "function": {
        "name": "check_environment",
        "arguments": "{\"location\": \"garden\"}"
      }
    }
  ]
}
```

**Important:** This is **NOT running your code yet** — it's just the LLM saying "Hey, I want to call this function with this argument"

---

### Step 3: Your Router Executes the Tool

This is the **"router"** — it takes the LLM's request and runs your actual TypeScript code:

```typescript
// Parse what the LLM wants
const toolCall = response.choices[0].message.tool_calls[0];
const functionName = toolCall.function.name;  // "check_environment"
const args = JSON.parse(toolCall.function.arguments);  // { location: "garden" }

// THE ROUTER: Map LLM's function name to your actual code
function executeToolCall(functionName: string, args: any) {
  switch(functionName) {
    case "check_environment":
      // NOW your actual if/else code runs!
      return environmentChecker.check(args.location);
    case "create_training_plan":
      return trainingPlanner.createPlan(args.type, args.durationMinutes, args.distractionLevel);
    default:
      throw new Error(`Unknown function: ${functionName}`);
  }
}

// Execute it
const toolResult = executeToolCall(functionName, args);
// toolResult = { safe: true, distractions: "low", fenced: true, footingSafe: true }
```

**Inside `environmentChecker.check("garden")`**, your existing if/else runs:
```typescript
// In environment.ts
check(location: string) {
  if (location === 'garden') {
    return { safe: true, distractions: 'low', fenced: true };  // ← This runs!
  }
  // ... more if/else logic
}
```

---

### Step 4: Send Tool Result Back to LLM

```typescript
// Add the tool result to conversation history
const messages = [
  { role: "system", content: "You are a dog training assistant..." },
  { role: "user", content: "Plan a 10-minute recall session for Obi in the garden" },
  { role: "assistant", content: null, tool_calls: [toolCall] },  // LLM's request
  { 
    role: "tool", 
    tool_call_id: "call_abc123",
    content: JSON.stringify(toolResult)  // ← Your code's response
  }
];

// Ask LLM again: "Here's what the tool returned, now what?"
const response2 = await openai.chat.completions.create({
  model: "gpt-4",
  messages: messages,
  tools: tools
});
```

---

### Step 5: LLM Responds (Second Time)

The LLM sees the tool result and thinks: *"Garden is safe! Now I can create the plan"*

**LLM returns:**
```json
{
  "role": "assistant",
  "content": null,
  "tool_calls": [
    {
      "id": "call_xyz789",
      "type": "function",
      "function": {
        "name": "create_training_plan",
        "arguments": "{\"type\":\"recall\",\"durationMinutes\":10,\"distractionLevel\":\"low\"}"
      }
    }
  ]
}
```

---

### Step 6: Router Executes Second Tool

```typescript
const toolCall2 = response2.choices[0].message.tool_calls[0];
const result2 = executeToolCall("create_training_plan", {
  type: "recall",
  durationMinutes: 10,
  distractionLevel: "low"
});

// Your plan.ts if/else logic runs here!
// result2 = { steps: [...], totalDuration: 10, difficulty: "easy" }
```

---

### Step 7: Send Second Result Back, LLM Responds with Final Answer

```typescript
messages.push(
  { role: "assistant", content: null, tool_calls: [toolCall2] },
  { role: "tool", tool_call_id: "call_xyz789", content: JSON.stringify(result2) }
);

const finalResponse = await openai.chat.completions.create({
  model: "gpt-4",
  messages: messages,
  tools: tools
});

// This time LLM returns actual text (no more tool calls)
console.log(finalResponse.choices[0].message.content);
// "Great! I've created a 10-minute recall training plan for Obi in the garden.
//  The garden is safe with low distractions. Here's your plan: ..."
```

---

## The Complete Loop

```
User Input
    ↓
[1] Send to LLM with tool definitions
    ↓
[2] LLM: "I want to call check_environment"
    ↓
[3] YOUR ROUTER: Run environmentChecker.check("garden")
    ↓
[4] YOUR IF/ELSE: Returns { safe: true, ... }
    ↓
[5] Send result back to LLM
    ↓
[6] LLM: "Got it! Now call create_training_plan"
    ↓
[7] YOUR ROUTER: Run trainingPlanner.createPlan(...)
    ↓
[8] YOUR IF/ELSE: Returns { steps: [...] }
    ↓
[9] Send result back to LLM
    ↓
[10] LLM: "Here's the final plan!" (text response)
    ↓
User sees final answer
```

---

## What is the Router?

**The Router** is simply a function that maps LLM tool names to your actual code:

```typescript
function executeToolCall(functionName: string, args: any) {
  switch(functionName) {
    case "check_environment":
      return environmentChecker.check(args.location);
    case "enforce_policy":
      return policyEnforcer.enforce(args.request, args.envCheck);
    case "create_plan":
      return trainingPlanner.createPlan(args.type, args.durationMinutes, args.distractionLevel);
    default:
      throw new Error(`Unknown function: ${functionName}`);
  }
}
```

It's the **bridge** between:
- What the LLM wants to do (JSON function calls)
- Your actual TypeScript code that does the work

---

## Key Insights

### 1. The LLM Never Sees Your Code

The LLM doesn't know about your if/else statements, your business logic, or your data structures. It only:
- Sees tool definitions (names, descriptions, parameters)
- Requests tools by name with arguments
- Receives JSON results back
- Decides what to do next based on those results

### 2. Your Code is the Source of Truth

All the actual facts, data, and logic live in your TypeScript:
- `environment.ts` knows garden is safe (hardcoded or from sensors)
- `policy.ts` knows the safety rules
- `plan.ts` generates the training steps

The LLM just orchestrates *when* to call each tool.

### 3. Tools Provide Guardrails

By only exposing specific tools, you limit what the LLM can do:
- It can't access your database directly (no SQL injection risk)
- It can't make arbitrary API calls
- It must go through your controlled functions

This is a key security/safety pattern.

### 4. The Agent Loop

The back-and-forth is a loop:
```
LLM → "Call tool X"
You → Run tool X → Return result
LLM → "Based on result, call tool Y"
You → Run tool Y → Return result
LLM → "I'm done, here's the answer"
```

This continues until the LLM decides it has enough information to give a final response.

---

## Comparison: Deterministic vs LLM Agent

### Current Code (Deterministic)

```typescript
// User must provide exact structured input
const request = { type: "recall", durationMinutes: 10, environment: "garden" };

// Code follows predefined path
if (type === "recall") {
  if (difficulty === "easy") {
    return hardcodedEasyPlan;
  }
}
```

**Limitations:**
- Can't handle natural language
- Can't adapt to unexpected scenarios
- Fixed decision tree

### With LLM Integration

```typescript
// User can use natural language
"Obi keeps ignoring me at the dog park, how do I fix this?"

// LLM reasons about approach
- Understands this is about recall training
- Recognizes dog park = high distraction
- Decides to check environment first
- Calls tools in smart order
- Adapts based on results
- Generates custom plan
```

**Benefits:**
- Natural language understanding
- Flexible reasoning
- Adapts to context
- Can handle edge cases

---

## Next Steps

To transform this project into a real AI agent:

1. **Add LLM API integration** (OpenAI, Anthropic, etc.)
2. **Define tool schemas** matching your stacklet functions
3. **Implement the router** to map tool calls to code
4. **Create the agent loop** that handles tool execution
5. **Keep the same structure** (orchestrator, policies, audit, escalation)

The beauty is: **the architecture stays the same**. You're just replacing the hardcoded orchestrator logic with LLM reasoning.

---

## Resources

- [OpenAI Function Calling Documentation](https://platform.openai.com/docs/guides/function-calling)
- [Anthropic Claude Tools](https://docs.anthropic.com/claude/docs/tool-use)
- [LangChain Agents](https://python.langchain.com/docs/modules/agents/)

**Happy Building! 🚀**
