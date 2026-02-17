import { TrainingRequest, AgentResult } from '../types.js';
import { AuditLogger } from '../stacklets/audit.js';
import { PolicyEnforcer } from '../stacklets/policy.js';
import { EscalationHandler } from '../stacklets/escalation.js';
import { LLMClient } from './llm.js';
import { ToolRouter, TOOLS } from './tools.js';
import { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

/**
 * AI-Powered Agent Orchestrator
 * 
 * This version uses a real LLM (GPT-4) as the "brain" to:
 * - Understand natural language requests
 * - Decide which tools to call and when
 * - Reason about tool results
 * - Generate final training plans
 * 
 * The LLM coordinates the workflow, while your code (tools) does the actual work.
 */

export class AIAgentOrchestrator {
  private audit: AuditLogger;
  private llm: LLMClient;
  private toolRouter: ToolRouter;
  private policyEnforcer: PolicyEnforcer;
  private escalationHandler: EscalationHandler;

  constructor(openaiApiKey: string) {
    this.audit = new AuditLogger();
    this.llm = new LLMClient(openaiApiKey);
    this.toolRouter = new ToolRouter(this.audit);
    this.policyEnforcer = new PolicyEnforcer(this.audit);
    this.escalationHandler = new EscalationHandler(this.audit);
  }

  /**
   * Execute with natural language prompt (LLM extracts parameters)
   */
  async executeNaturalLanguage(prompt: string): Promise<AgentResult> {
    console.log('\n🤖 AI-Powered Training Assistant Starting...\n');
    console.log('🧠 Using GPT-4 to interpret your request\n');

    const conversationHistory: ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: `You are Obi's dog training assistant. Your job is to:
1. Understand the user's natural language request
2. Infer reasonable defaults for any missing information (duration, energy level, environment)
3. ALWAYS check if the environment is safe using check_environment
4. Then create a training plan using create_training_plan
5. Provide a friendly summary of the plan

If the user doesn't specify:
- Duration: assume 10-15 minutes (short session)
- Energy level: assume "medium"
- Environment: assume "garden" (safe default)
- Training type: extract from context (recall, sit, stay, leash training)

Safety is critical - always check environment before planning.
Be concise and helpful in your responses.`,
      },
      {
        role: 'user',
        content: prompt,
      },
    ];

    return this.executeAgentLoop(conversationHistory, undefined);
  }

  /**
   * Main AI agent workflow execution (structured input)
   */
  async execute(request: TrainingRequest): Promise<AgentResult> {
    console.log('\n🤖 AI-Powered Training Assistant Starting...\n');
    console.log('🧠 Using GPT-4 for reasoning and decision-making\n');

    // STEP 1: Intake
    this.audit.log(
      'intake',
      'ai_orchestrator',
      'receive_request',
      request,
      `AI Agent received: ${request.type} training for ${request.durationMinutes} minutes`
    );

    console.log('📥 Step 1: Intake');
    console.log(`   Request: ${request.type} training`);
    console.log(`   Duration: ${request.durationMinutes} minutes`);
    console.log(`   Obi's Energy: ${request.energy}`);
    console.log(`   Environment: ${request.environment}\n`);

    // STEP 2: LLM Agent Loop
    console.log('🧠 Step 2: AI Agent Loop (LLM decides what to do)\n');

    const conversationHistory: ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: `You are Obi's dog training assistant. Your job is to:
1. First, ALWAYS check if the environment is safe using check_environment
2. Then create a training plan using create_training_plan
3. Provide a friendly summary of the plan

Safety is critical - always check environment before planning.
Be concise and helpful in your responses.`,
      },
      {
        role: 'user',
        content: `Please create a ${request.type} training plan for Obi.
Duration: ${request.durationMinutes} minutes
Obi's energy level: ${request.energy}
Environment: ${request.environment}`,
      },
    ];

    return this.executeAgentLoop(conversationHistory, request);
  }

  /**
   * Core agent loop - handles tool calling iteration
   */
  private async executeAgentLoop(
    conversationHistory: ChatCompletionMessageParam[],
    request?: TrainingRequest
  ): Promise<AgentResult> {
    let envCheck: any = null;
    let trainingPlan: any = null;
    let iterations = 0;
    const maxIterations = 10; // Prevent infinite loops

    // The Agent Loop: LLM requests tools → We execute → Send results back → Repeat
    while (iterations < maxIterations) {
      iterations++;

      console.log(`   🔄 Agent iteration ${iterations}`);

      // Ask LLM what to do next
      const response = await this.llm.chat(conversationHistory, TOOLS);
      const message = response.choices[0].message;

      console.log(`   🤖 Agent response ${message}`);

      // Add LLM's response to conversation history
      conversationHistory.push(message);

      // Check if LLM wants to call tools
      if (this.llm.hasToolCalls(response)) {
        const toolCalls = message.tool_calls!;

        console.log(`   🤖 LLM wants to call ${toolCalls.length} tool(s)\n`);

        // Execute each tool call
        for (const toolCall of toolCalls) {
          // Type guard to ensure we have a function tool call
          if (toolCall.type !== 'function') continue;
          
          const functionName = toolCall.function.name;
          const args = JSON.parse(toolCall.function.arguments);

          // Execute the tool through our router
          const result = this.toolRouter.execute(functionName, args);

          // Store results for later use
          if (functionName === 'check_environment') {
            envCheck = result;
          } else if (functionName === 'create_training_plan') {
            trainingPlan = result;
          }

          // Add tool result to conversation history
          conversationHistory.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify(result, null, 2),
          });

          console.log(`   ✅ Tool executed: ${functionName}`);
          console.log(`      Result: ${JSON.stringify(result, null, 2).substring(0, 100)}...\n`);
        }
      } else {
        // LLM has given a final text response (no more tool calls)
        const finalResponse = this.llm.getTextResponse(response);
        console.log('   🎉 LLM has completed the task!\n');
        console.log('───────────────────────────────────────────');
        console.log(finalResponse);
        console.log('───────────────────────────────────────────\n');
        break;
      }
    }

    if (iterations >= maxIterations) {
      console.log('   ⚠️  Max iterations reached\n');
    }

    // STEP 3: Policy Enforcement (Guardrails - still hardcoded for safety)
    if (envCheck && trainingPlan && request) {
      console.log('🛡️  Step 3: Policy Enforcement (Safety Checks)');
      const policyCheck = this.policyEnforcer.enforce(request, envCheck);
      console.log(`   Allowed: ${policyCheck.allowed ? '✅' : '❌'}`);

      if (policyCheck.violations.length > 0) {
        console.log(`   ❌ Violations: ${policyCheck.violations.length}`);
        policyCheck.violations.forEach((v) => console.log(`      • ${v}`));
      }
      if (policyCheck.warnings.length > 0) {
        console.log(`   ⚠️  Warnings: ${policyCheck.warnings.length}`);
        policyCheck.warnings.forEach((w) => console.log(`      • ${w}`));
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
          message: 'Human approval required before proceeding',
        };
      } else {
        console.log('   ✅ No escalation needed - AI agent proceeding autonomously\n');
      }
    }

    // STEP 5: Delivery
    console.log('✅ Step 5: Delivery - AI Training Plan Complete!\n');

    return {
      success: true,
      plan: trainingPlan,
      auditLog: this.audit.getEntries(),
      message: 'AI-generated training plan created successfully',
    };
  }

  getAuditLog() {
    return this.audit.getEntries();
  }
}
