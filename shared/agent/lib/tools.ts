import { ChatCompletionTool } from 'openai/resources/chat/completions';
import { EnvironmentChecker } from '../stacklets/environment.js';
import { TrainingPlanner } from '../stacklets/plan.js';
import { AuditLogger } from '../stacklets/audit.js';

/**
 * Tool Definitions and Router
 * 
 * This is the bridge between LLM function calls and your actual code.
 * 
 * 1. Tool definitions (JSON schemas) tell the LLM what functions exist
 * 2. The router maps LLM function names to actual TypeScript code
 */

// ===== TOOL DEFINITIONS (What the LLM sees) =====

export const TOOLS: ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'check_environment',
      description: 'Checks if a training location is safe and suitable. Analyzes distraction levels, footing safety, and whether the area is fenced. Always call this before creating a training plan.',
      parameters: {
        type: 'object',
        properties: {
          location: {
            type: 'string',
            description: 'The training location. Examples: garden, park, field, beach, unfenced_field, muddy_field, busy_park',
          },
        },
        required: ['location'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_training_plan',
      description: 'Creates a structured training plan with specific steps and timing. Call this after checking the environment to ensure safety.',
      parameters: {
        type: 'object',
        properties: {
          trainingType: {
            type: 'string',
            description: 'Type of training: recall, sit, stay, leash, or other',
          },
          durationMinutes: {
            type: 'number',
            description: 'Total duration in minutes',
          },
          distractionLevel: {
            type: 'string',
            description: 'Based on environment check: low, medium, or high',
            enum: ['low', 'medium', 'high'],
          },
          energy: {
            type: 'string',
            description: "Obi's energy level: low, medium, high, or tired",
            enum: ['low', 'medium', 'high', 'tired'],
          },
        },
        required: ['trainingType', 'durationMinutes', 'distractionLevel', 'energy'],
      },
    },
  },
];

// ===== TOOL ROUTER (Maps LLM calls to actual code) =====

export class ToolRouter {
  private environmentChecker: EnvironmentChecker;
  private trainingPlanner: TrainingPlanner;
  private audit: AuditLogger;

  constructor(audit: AuditLogger) {
    this.audit = audit;
    this.environmentChecker = new EnvironmentChecker(audit);
    this.trainingPlanner = new TrainingPlanner(audit);
  }

  /**
   * Execute a tool call from the LLM
   * This is THE BRIDGE - maps function names to actual code
   */
  execute(functionName: string, args: any): any {
    console.log(`\n🔧 Executing tool: ${functionName}`);
    console.log(`   Args: ${JSON.stringify(args, null, 2)}`);

    switch (functionName) {
      case 'check_environment':
        return this.environmentChecker.check(args.location);

      case 'create_training_plan':
        return this.trainingPlanner.createPlan(
          {
            type: args.trainingType,
            durationMinutes: args.durationMinutes,
            energy: args.energy,
            environment: '', // Not needed for planner
          },
          args.distractionLevel
        );

      default:
        throw new Error(`Unknown tool: ${functionName}`);
    }
  }
}
