#!/usr/bin/env node

import 'dotenv/config';
import { AgentOrchestrator } from './lib/orchestrator.js';
import { AIAgentOrchestrator } from './lib/ai-orchestrator.js';
import { TrainingRequest } from './types.js';

/**
 * CLI Interface for Obi's Training Assistant
 * 
 * Usage:
 *   Deterministic mode: pnpm run train -- --type="recall" --mins=10 --energy="low" --environment="garden"
 *   AI mode (structured): pnpm run train -- --ai --type="recall" --mins=10 --energy="low" --environment="garden"
 *   AI mode (natural):    pnpm run train -- --ai --prompt="plan a short training session focused on recall"
 */

interface ParsedArgs {
  request?: TrainingRequest;
  prompt?: string;
  useAI: boolean;
}

function parseArgs(): ParsedArgs {
  const args = process.argv.slice(2);
  
  const request: TrainingRequest = {
    type: 'recall',
    durationMinutes: 10,
    energy: 'medium',
    environment: 'garden'
  };

  let useAI = false;
  let prompt: string | undefined;

  for (const arg of args) {
    if (arg === '--ai') {
      useAI = true;
    } else if (arg.startsWith('--prompt=')) {
      // Remove leading/trailing quotes from prompt
      prompt = arg.substring(9).replace(/^["']|["']$/g, '');
    } else if (arg.startsWith('--type=')) {
      request.type = arg.split('=')[1].replace(/['"]/g, '');
    } else if (arg.startsWith('--mins=')) {
      request.durationMinutes = parseInt(arg.split('=')[1]);
    } else if (arg.startsWith('--energy=')) {
      const energy = arg.split('=')[1].replace(/['"]/g, '') as any;
      request.energy = energy;
    } else if (arg.startsWith('--environment=')) {
      request.environment = arg.split('=')[1].replace(/['"]/g, '');
    }
  }

  return { request: prompt ? undefined : request, prompt, useAI };
}

function printTrainingPlan(result: any): void {
  if (result.escalation) {
    console.log('╔════════════════════════════════════════════════════════════════╗');
    console.log('║                    🚨 ESCALATION REQUIRED 🚨                   ║');
    console.log('╚════════════════════════════════════════════════════════════════╝\n');
    console.log(`Severity: ${result.escalation.severity.toUpperCase()}`);
    console.log(`\n${result.escalation.humanQuestion}\n`);
    console.log('---\nThe agent has paused and is awaiting human review.');
    console.log('This demonstrates the SUPERVISION pillar of agentic workflows.\n');
    return;
  }

  if (!result.plan) {
    console.log('❌ No training plan generated\n');
    return;
  }

  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║                    🎯 TRAINING PLAN FOR OBI                    ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  console.log(`Difficulty: ${result.plan.difficulty.toUpperCase()}`);
  console.log(`Total Duration: ${result.plan.totalDuration} minutes\n`);

  console.log('📝 Training Steps:\n');
  result.plan.steps.forEach((step: any, index: number) => {
    console.log(`${index + 1}. ${step.name} (${step.durationMinutes} min)`);
    console.log(`   ${step.description}\n`);
  });

  console.log('---');
  console.log('✅ Plan approved! Ready to start training.\n');
}

function printAuditSummary(result: any): void {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║                    📊 OBSERVABILITY SUMMARY                    ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');
  
  console.log(`Total Actions Logged: ${result.auditLog.length}`);
  console.log(`Audit Trail: See audit.log for full details\n`);
  
  console.log('Agent Actions:');
  result.auditLog.forEach((entry: any, index: number) => {
    console.log(`  ${index + 1}. [${entry.step}] ${entry.action}`);
  });
  
  console.log('\n💡 This demonstrates the OBSERVABILITY pillar.');
  console.log('   Every decision is transparent and auditable.\n');
}

async function main() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('   🐕‍🦺 OBI\'S TRAINING ASSISTANT - AGENTIC WORKFLOW DEMO');
  console.log('═══════════════════════════════════════════════════════════════');

  const { request, prompt, useAI } = parseArgs();

  if (useAI) {
    console.log('   🤖 MODE: AI-POWERED (using GPT-4)');
    
    // Check for API key
    if (!process.env.OPENAI_API_KEY) {
      console.error('\n❌ Error: OPENAI_API_KEY not found in environment variables');
      console.error('\nTo use AI mode:');
      console.error('1. Copy .env.example to .env');
      console.error('2. Add your OpenAI API key to .env');
      console.error('3. Get a key from: https://platform.openai.com/api-keys\n');
      process.exit(1);
    }
  } else {
    console.log('   🔧 MODE: DETERMINISTIC (hardcoded logic)');
    if (prompt) {
      console.error('\n❌ Error: --prompt requires --ai flag');
      console.error('   Natural language input only works in AI mode\n');
      process.exit(1);
    }
  }
  console.log('═══════════════════════════════════════════════════════════════\n');

  try {
    let result;

    if (useAI) {
      const aiOrchestrator = new AIAgentOrchestrator(process.env.OPENAI_API_KEY!);
      
      if (prompt) {
        console.log('💬 Natural Language Mode');
        console.log(`   Your request: "${prompt}"\n`);
        result = await aiOrchestrator.executeNaturalLanguage(prompt);
      } else {
        result = await aiOrchestrator.execute(request!);
      }
    } else {
      const orchestrator = new AgentOrchestrator();
      result = await orchestrator.execute(request!);
    }
    
    // Print the training plan (or escalation)
    printTrainingPlan(result);
    
    // Print audit summary
    printAuditSummary(result);

    console.log('═══════════════════════════════════════════════════════════════');
    console.log('   ✨ THREE PILLARS DEMONSTRATED:');
    console.log('   1. EXECUTION - Agent planned and executed workflow');
    console.log('   2. OBSERVABILITY - All actions logged to audit.log');
    console.log('   3. SUPERVISION - Escalation when human judgment needed');
    console.log('═══════════════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Agent error:', error);
    process.exit(1);
  }
}

main();
