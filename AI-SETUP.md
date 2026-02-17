# 🚀 AI Mode Setup Guide

This guide will help you set up the AI-powered mode using OpenAI's GPT-4.

## Step 1: Get an OpenAI API Key

1. Go to [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Click "Create new secret key"
4. Give it a name (e.g., "Obi Training Agent")
5. Copy the key (starts with `sk-...`)

**Important:** You'll need to add billing information and have credits. API calls cost money (but very little for this demo - usually a few cents).

## Step 2: Configure Your Environment

```bash
# Copy the example file
cp .env.example .env

# Edit .env and paste your API key
# Change this line:
#   OPENAI_API_KEY=your_api_key_here
# To:
#   OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx
```

On Windows PowerShell:
```powershell
Copy-Item .env.example .env
notepad .env  # Paste your key
```

## Step 3: Test It!

### Basic Test (Safe Environment)
```bash
pnpm run train -- --ai --type="recall" --mins=10 --energy="medium" --environment="garden"
```

**What you'll see:**
1. 🧠 GPT-4 reasoning in action
2. 🔧 Tool calls being executed (check_environment, create_training_plan)
3. 📋 AI-generated training plan
4. 📊 Full audit log

### Test Escalation
```bash
pnpm run train -- --ai --type="recall" --mins=20 --energy="tired" --environment="unfenced_field"
```

**Expected:** The AI will check the environment, see it's unsafe, and the policy enforcer will escalate for human review.

## Understanding the Output

### Sample AI Mode Output

```
═══════════════════════════════════════════════════════════════
   🐕‍🦺 OBI'S TRAINING ASSISTANT - AGENTIC WORKFLOW DEMO
   🤖 MODE: AI-POWERED (using GPT-4)
═══════════════════════════════════════════════════════════════

🤖 AI-Powered Training Assistant Starting...

🧠 Using GPT-4 for reasoning and decision-making

📥 Step 1: Intake
   Request: recall training
   Duration: 10 minutes
   Obi's Energy: medium
   Environment: garden

🧠 Step 2: AI Agent Loop (LLM decides what to do)

   🔄 Agent iteration 1
   🤖 LLM wants to call 1 tool(s)

🔧 Executing tool: check_environment
   Args: {
     "location": "garden"
   }
   ✅ Tool executed: check_environment

   🔄 Agent iteration 2
   🤖 LLM wants to call 1 tool(s)

🔧 Executing tool: create_training_plan
   Args: {
     "trainingType": "recall",
     "durationMinutes": 10,
     "distractionLevel": "low",
     "energy": "medium"
   }
   ✅ Tool executed: create_training_plan

   🎉 LLM has completed the task!

───────────────────────────────────────────
I've created a 10-minute recall training plan for Obi in the garden.
The garden is safe with low distractions and good footing, making it
an excellent environment for training.

[Plan details follow...]
───────────────────────────────────────────
```

## Key Differences: Deterministic vs AI

| Feature | Deterministic Mode | AI Mode |
|---------|-------------------|---------|
| **Decision Making** | Hardcoded if/else | GPT-4 reasoning |
| **Tool Selection** | Predefined order | LLM decides |
| **Natural Language** | Limited | Full understanding |
| **Adaptation** | Fixed logic | Context-aware |
| **Cost** | Free | ~$0.01-0.05 per run |
| **Speed** | Instant | 2-5 seconds |

## Troubleshooting

### Error: "OPENAI_API_KEY not found"
- Make sure you created `.env` file (not `.env.example`)
- Check that the file contains your actual API key
- Restart your terminal after editing `.env`

### Error: "Incorrect API key provided"
- Verify your key from OpenAI dashboard
- Make sure there are no extra spaces in `.env`
- Key should start with `sk-`

### Error: "You exceeded your current quota"
- Add billing information at [https://platform.openai.com/account/billing](https://platform.openai.com/account/billing)
- Add credits ($5-10 is plenty for testing)

### Slow Response
- First API call can take 3-5 seconds (normal)
- GPT-4 thinks through the problem, calls tools, and reasons about results
- This is much slower than deterministic mode, but provides real AI reasoning

## Cost Estimates

Approximate costs per run:
- **Simple session** (garden, recall): ~$0.01
- **Complex session** (many tools): ~$0.02-0.03
- **With escalation**: ~$0.01-0.02

GPT-4 pricing (as of 2024):
- Input: $10 per 1M tokens
- Output: $30 per 1M tokens

Each run uses roughly 500-1500 tokens total, so costs are minimal for testing.

## Next Steps

Once you have AI mode working:

1. **Try different requests** - See how GPT-4 adapts
2. **Compare outputs** - Run same request in both modes
3. **Test edge cases** - Try unusual environments or conditions
4. **Read AGENT-ARCHITECTURE.md** - Understand the technical details

Enjoy your AI-powered dog training assistant! 🐕‍🦺🤖
