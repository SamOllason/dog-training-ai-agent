import OpenAI from 'openai';
import { ChatCompletionMessageParam, ChatCompletionTool } from 'openai/resources/chat/completions';

/**
 * LLM Integration - The "Brain" of the Agent
 * 
 * This module handles communication with OpenAI's GPT-4.
 * It sends messages, tool definitions, and receives back either:
 * - Tool calls (LLM wants to execute a function)
 * - Text responses (LLM has the final answer)
 */

export class LLMClient {
  private client: OpenAI;
  private model: string = 'gpt-4-turbo-preview';

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  /**
   * Send a message to the LLM with available tools
   * Returns the LLM's response (could be tool calls or text)
   */
  async chat(
    messages: ChatCompletionMessageParam[],
    tools: ChatCompletionTool[]
  ): Promise<OpenAI.Chat.Completions.ChatCompletion> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages,
      tools,
      tool_choice: 'auto', // Let LLM decide when to use tools
    });

    return response;
  }

  /**
   * Helper to check if LLM wants to call tools
   */
  hasToolCalls(response: OpenAI.Chat.Completions.ChatCompletion): boolean {
    const message = response.choices[0].message;
    return !!(message.tool_calls && message.tool_calls.length > 0);
  }

  /**
   * Helper to get the final text response
   */
  getTextResponse(response: OpenAI.Chat.Completions.ChatCompletion): string {
    return response.choices[0].message.content || '';
  }
}
