import {
  type Model,
  type Context,
  complete,
  type ToolResultMessage,
  type ToolCall,
} from "@mariozechner/pi-ai";
import { searchTool, webSearch, type WebSearchArguments } from "./tools/search";

export const model: Model<"openai-completions"> = {
  api: "openai-completions",
  name: "qwen3-coder:30b",
  id: "qwen3-coder:30b",
  provider: "ollama",
  baseUrl: "http://localhost:11434/v1",
  reasoning: false,
  input: ["text"],
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
  contextWindow: 32768,
  maxTokens: 8192,
};

const context: Context = {
  messages: [],
  tools: [searchTool],
};

const toolExecutor = {
  search: webSearch,
};

export const runAgent = async (useMessage: string) => {
  context.messages.push({
    role: "user",
    content: useMessage,
    timestamp: Date.now(),
  });
  while (true) {
    const response = await complete(model, context);
    if (response.stopReason === "toolUse") {
      const toolCalls = response.content.filter(
        (c) => c.type === "toolCall",
      ) as ToolCall[];
      for (const toolCall of toolCalls) {
        const toolName = toolCall.name as keyof typeof toolExecutor;
        const result = await toolExecutor[toolName](
          toolCall.arguments as WebSearchArguments,
        );
        context.messages.push({
          role: "toolResult",
          toolCallId: toolCall.id,
          toolName: toolCall.name,
          content: [{ type: "text", text: JSON.stringify(result) }],
          isError: false,
          timestamp: Date.now(),
        });
      }
    } else {
      break;
    }
  }
};
