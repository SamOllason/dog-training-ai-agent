import { describe, it, mock } from 'node:test';
import assert from 'node:assert';
import { AIAgentOrchestrator } from '../lib/ai-orchestrator.js';
import { LLMClient } from '../lib/llm.js';
import { TrainingRequest } from '../types.js';
import OpenAI from 'openai';

/**
 * AI Orchestrator Integration Tests (with Mocked LLM)
 * 
 * These tests verify the AI orchestrator works correctly WITHOUT making real API calls.
 * We mock the LLM responses to test:
 * - Tool calling loop logic
 * - Tool router integration
 * - Conversation history management
 * - Response parsing
 * 
 * Benefits:
 * - Fast (no network calls)
 * - Free (no API costs)
 * - Deterministic (same results every time)
 * - Tests agent logic, not LLM quality
 * 
 * In production, you'd also have:
 * - Real LLM tests (expensive, run in CI only)
 * - LLM quality evaluation (using GPT-4 as a judge)
 */

describe('AI Orchestrator - Mocked LLM Integration', () => {
  
  /**
   * Helper to create a mock LLM client
   */
  function createMockLLM(responses: OpenAI.Chat.Completions.ChatCompletion[]) {
    let callIndex = 0;
    
    return {
      chat: mock.fn(async () => {
        const response = responses[callIndex];
        callIndex++;
        return response;
      }),
      hasToolCalls: (response: OpenAI.Chat.Completions.ChatCompletion) => {
        return !!(response.choices[0].message.tool_calls?.length);
      },
      getTextResponse: (response: OpenAI.Chat.Completions.ChatCompletion) => {
        return response.choices[0].message.content || '';
      }
    };
  }

  /**
   * Helper to create mock tool call responses
   */
  function createToolCallResponse(toolName: string, args: any): OpenAI.Chat.Completions.ChatCompletion {
    return {
      id: 'chatcmpl-mock',
      object: 'chat.completion',
      created: Date.now(),
      model: 'gpt-4',
      choices: [
        {
          index: 0,
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [
              {
                id: `call_${Math.random()}`,
                type: 'function',
                function: {
                  name: toolName,
                  arguments: JSON.stringify(args)
                }
              }
            ]
          },
          finish_reason: 'tool_calls',
          logprobs: null
        }
      ],
      usage: {
        prompt_tokens: 100,
        completion_tokens: 50,
        total_tokens: 150
      }
    };
  }

  /**
   * Helper to create mock text response
   */
  function createTextResponse(content: string): OpenAI.Chat.Completions.ChatCompletion {
    return {
      id: 'chatcmpl-mock',
      object: 'chat.completion',
      created: Date.now(),
      model: 'gpt-4',
      choices: [
        {
          index: 0,
          message: {
            role: 'assistant',
            content: content
          },
          finish_reason: 'stop',
          logprobs: null
        }
      ],
      usage: {
        prompt_tokens: 100,
        completion_tokens: 50,
        total_tokens: 150
      }
    };
  }

  it('should call check_environment tool first', async () => {
    // Mock LLM to request environment check
    const mockResponses = [
      createToolCallResponse('check_environment', { location: 'garden' }),
      createToolCallResponse('create_training_plan', {
        trainingType: 'recall',
        durationMinutes: 10,
        distractionLevel: 'low',
        energy: 'medium'
      }),
      createTextResponse('Great! I\'ve created a safe training plan.')
    ];

    const mockLLM = createMockLLM(mockResponses);
    
    // Inject mock into orchestrator
    const orchestrator = new AIAgentOrchestrator('fake-key');
    (orchestrator as any).llm = mockLLM;

    const request: TrainingRequest = {
      type: 'recall',
      durationMinutes: 10,
      energy: 'medium',
      environment: 'garden'
    };

    const result = await orchestrator.execute(request);

    // Verify LLM was called multiple times
    assert.strictEqual(mockLLM.chat.mock.calls.length, 3);
    
    // Verify result
    assert.strictEqual(result.success, true);
    assert.ok(result.plan);
  });

  it('should handle natural language input', async () => {
    const mockResponses = [
      createToolCallResponse('check_environment', { location: 'garden' }),
      createToolCallResponse('create_training_plan', {
        trainingType: 'recall',
        durationMinutes: 10,
        distractionLevel: 'low',
        energy: 'medium'
      }),
      createTextResponse('I\'ve created a 10-minute recall training plan.')
    ];

    const mockLLM = createMockLLM(mockResponses);
    const orchestrator = new AIAgentOrchestrator('fake-key');
    (orchestrator as any).llm = mockLLM;

    const result = await orchestrator.executeNaturalLanguage(
      'plan a short training session focused on recall'
    );

    // Should infer parameters and create plan
    assert.strictEqual(result.success, true);
    assert.ok(result.plan);
    assert.strictEqual(mockLLM.chat.mock.calls.length, 3);
  });

  it('should handle multiple tool calls in sequence', async () => {
    const mockResponses = [
      createToolCallResponse('check_environment', { location: 'park' }),
      createToolCallResponse('create_training_plan', {
        trainingType: 'sit',
        durationMinutes: 15,
        distractionLevel: 'high',
        energy: 'high'
      }),
      createTextResponse('Training plan created successfully.')
    ];

    const mockLLM = createMockLLM(mockResponses);
    const orchestrator = new AIAgentOrchestrator('fake-key');
    (orchestrator as any).llm = mockLLM;

    const request: TrainingRequest = {
      type: 'sit',
      durationMinutes: 15,
      energy: 'high',
      environment: 'park'
    };

    const result = await orchestrator.execute(request);

    // Should handle full workflow
    assert.strictEqual(result.success, true);
    assert.ok(result.plan);
    assert.ok(result.auditLog);
  });

  it('should stop after max iterations', async () => {
    // Create infinite loop scenario - LLM keeps calling tools
    const infiniteResponses = Array(15).fill(null).map(() => 
      createToolCallResponse('check_environment', { location: 'garden' })
    );

    const mockLLM = createMockLLM(infiniteResponses);
    const orchestrator = new AIAgentOrchestrator('fake-key');
    (orchestrator as any).llm = mockLLM;

    const request: TrainingRequest = {
      type: 'recall',
      durationMinutes: 10,
      energy: 'medium',
      environment: 'garden'
    };

    const result = await orchestrator.execute(request);

    // Should stop at maxIterations (10)
    assert.ok(mockLLM.chat.mock.calls.length <= 10);
  });

  it('should escalate when policy violations detected', async () => {
    const mockResponses = [
      createToolCallResponse('check_environment', { location: 'unfenced_field' }),
      createToolCallResponse('create_training_plan', {
        trainingType: 'recall',
        durationMinutes: 10,
        distractionLevel: 'medium',
        energy: 'medium'
      }),
      createTextResponse('Plan created.')
    ];

    const mockLLM = createMockLLM(mockResponses);
    const orchestrator = new AIAgentOrchestrator('fake-key');
    (orchestrator as any).llm = mockLLM;

    const request: TrainingRequest = {
      type: 'recall',
      durationMinutes: 10,
      energy: 'medium',
      environment: 'unfenced_field'
    };

    const result = await orchestrator.execute(request);

    // Should escalate due to policy violation
    assert.strictEqual(result.success, false);
    assert.ok(result.escalation);
    assert.strictEqual(result.escalation.severity, 'high');
  });
});

/**
 * WHAT THESE TESTS DEMONSTRATE:
 * 
 * 1. Tool Calling Loop
 *    - LLM requests tools, we execute, send results back
 *    - Conversation history management
 *    - Multiple iterations
 * 
 * 2. Natural Language Processing
 *    - LLM can infer missing parameters
 *    - Flexible input handling
 * 
 * 3. Integration Points
 *    - LLM ↔ Tool Router
 *    - Policy enforcement still runs
 *    - Escalation logic works
 * 
 * 4. Edge Cases
 *    - Infinite loops (max iterations)
 *    - Policy violations
 * 
 * WHAT WE'RE NOT TESTING:
 * - LLM output quality (would need real LLM + GPT-4 judge)
 * - Token usage/costs (would need real API calls)
 * - Latency/performance (would need real network calls)
 * - Prompt injection/security (would need adversarial testing)
 * 
 * Those require real LLM tests, which are expensive and should
 * only run in CI/staging, not locally.
 */
