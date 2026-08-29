import { describe, it, expect, vi, beforeEach } from "vitest";

import { POST as agentPost, runAgentLoop } from "../app/api/agent/route";
import { createAgentState, executeTool } from "./tools";

const mockRunGemini = vi.fn();

vi.mock("@/lib/gemini", () => ({
  runGemini: (...args: unknown[]) => mockRunGemini(...args),
}));

describe("agent loop scenarios", () => {
  beforeEach(() => {
    mockRunGemini.mockReset();
  });

  it("returns a final answer when the model decides no more tools are needed", async () => {
    mockRunGemini.mockResolvedValue({
      type: "final",
      answer: "Here is the final summary.",
    });

    const req = {
      json: async () => ({ message: "Summarize the payment issues" }),
    } as any;

    const res = await agentPost(req);
    const body = await res.json();

    expect(body.answer).toBe("Here is the final summary.");
    expect(body.state.isComplete).toBe(true);
    expect(body.state.iteration).toBe(1);
    expect(body.state.toolResults).toEqual([]);
    expect(mockRunGemini).toHaveBeenCalledTimes(1);
  });

  it("executes a tool and loops until the model returns final", async () => {
    mockRunGemini
      .mockResolvedValueOnce({
        type: "tool",
        toolName: "getPayments",
        args: {},
      })
      .mockResolvedValueOnce({
        type: "final",
        answer: "Payment summary ready.",
      });

    const req = {
      json: async () => ({ message: "Show payment data" }),
    } as any;

    const res = await agentPost(req);
    const body = await res.json();

    expect(body.answer).toBe("Payment summary ready.");
    expect(body.state.iteration).toBe(2);
    expect(body.state.toolResults).toHaveLength(1);
    expect(body.state.toolResults[0].toolName).toBe("getPayments");
    expect(mockRunGemini).toHaveBeenCalledTimes(2);
  });

  it("prevents executing the same tool twice in the same loop", async () => {
    const state = createAgentState("Check customer records");
    state.toolResults.push({
      toolName: "getCustomers",
      args: {},
      result: [{ id: "c1" }],
    });

    mockRunGemini.mockResolvedValue({
      type: "tool",
      toolName: "getCustomers",
      args: {},
    });

    const result = await runAgentLoop({
      message: "Check customer records",
      initialState: state,
      runGeminiFn: mockRunGemini,
      executeToolFn: executeTool,
    });

    expect(result.answer).toContain("already used getCustomers");
    expect(result.state.isComplete).toBe(true);
    expect(mockRunGemini).toHaveBeenCalledTimes(1);
  });

  it("stops after the maximum allowed iterations", async () => {
    mockRunGemini.mockResolvedValue({
      type: "tool",
      toolName: "getSupportTickets",
      args: {},
    });

    const result = await runAgentLoop({
      message: "Look into support tickets",
      runGeminiFn: mockRunGemini,
      executeToolFn: executeTool,
    });

    expect(result.answer).toBe("The agent reached its maximum number of steps.");
    expect(result.state.iteration).toBe(5);
    expect(result.state.toolResults).toHaveLength(5);
    expect(mockRunGemini).toHaveBeenCalledTimes(5);
  });

  it("returns a validation error when the user message is missing", async () => {
    const req = {
      json: async () => ({ message: "" }),
    } as any;

    const res = await agentPost(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Message is required");
  });

  it("calls the correct tool implementation for each supported tool", async () => {
    const payments = await executeTool("getPayments");
    const customers = await executeTool("getCustomers");
    const tickets = await executeTool("getSupportTickets");

    expect(Array.isArray(payments)).toBe(true);
    expect(Array.isArray(customers)).toBe(true);
    expect(Array.isArray(tickets)).toBe(true);
  });
});
