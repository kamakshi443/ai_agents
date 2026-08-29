import { type NextRequest, NextResponse } from "next/server";

import { type AgentResponse, runGemini } from "@/lib/gemini";
import { createAgentState, executeTool, type AgentState } from "@/lib/tools";

export async function runAgentLoop({
  message,
  initialState,
  runGeminiFn = runGemini,
  executeToolFn = executeTool,
}: {
  message: string;
  initialState?: AgentState;
  runGeminiFn?: typeof runGemini;
  executeToolFn?: typeof executeTool;
}) {
  const state = initialState ?? createAgentState(message);

  while (
    !state.isComplete &&
    state.iteration < state.maxIterations
  ) {
    state.iteration += 1;

    console.log(
      `Agent iteration: ${state.iteration}`
    );

    const response: AgentResponse =
      await runGeminiFn({
        message: state.userMessage,
        toolResults: state.toolResults,
      });

    console.log(
      "Agent decision:",
      response
    );

    // =========================
    // FINAL ANSWER
    // =========================

    if (response.type === "final") {
      state.isComplete = true;

      return {
        type: "final",
        answer: response.answer,
        state,
      };
    }

    // =========================
    // TOOL CALL
    // =========================

    if (response.type === "tool") {
      const alreadyExecuted =
        state.toolResults.some(
          (item) =>
            item.toolName ===
            response.toolName
        );

      if (alreadyExecuted) {
        state.isComplete = true;

        return {
          type: "final",
          answer:
            `The agent already executed ${response.toolName}. ` +
            `No additional tool call is required.`,
          state,
        };
      }

      const toolResult =
        await executeToolFn(
          response.toolName,
          response.args
        );

      console.log(
        "Tool result:",
        toolResult
      );

      state.toolResults.push({
        toolName: response.toolName,
        args: response.args,
        result: toolResult,
      });

      continue;
    }
  }

  // =========================
  // MAX ITERATIONS
  // =========================

  state.isComplete = true;

  return {
    type: "final",
    answer:
      "I reached the maximum number of agent steps before completing the request.",
    state,
  };
}

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    if (!message) {
      return NextResponse.json(
        {
          error: "Message is required",
        },
        {
          status: 400,
        }
      );
    }

    const result = await runAgentLoop({ message });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Agent error:", error);

    const message =
      error instanceof Error && error.message.includes("GEMINI_API_KEY")
        ? "Gemini API key is missing or invalid. Set GEMINI_API_KEY in .env.local and restart the app."
        : "Something went wrong while running the agent.";

    return NextResponse.json(
      {
        error: message,
      },
      {
        status:
          error instanceof Error && error.message.includes("GEMINI_API_KEY")
            ? 401
            : 500,
      }
    );
  }
}
