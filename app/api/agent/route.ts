import { NextResponse } from "next/server";
import type { ToolUnion } from "@google/genai";

import { ai } from "@/lib/gemini";

import {
  agentTools,
  getCustomers,
  getOrders,
  getPayments,
  getSupportTickets,
} from "@/lib/tools";

const MODEL = "gemini-3.5-flash-lite";

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    const response = await ai.models.generateContent({
      model: MODEL,

      contents: [
        {
          role: "user",
          parts: [
            {
              text: message,
            },
          ],
        },
      ],

      config: {
        tools: agentTools as ToolUnion[],
        systemInstruction: `
You are an AI Business Operations Agent.

You can access:

1. Customers
2. Orders
3. Payments
4. Support Tickets

Rules:

- For data requests, use the relevant tools.
- For a business summary, collect data from ALL FOUR sources.
- Never invent numbers or data.
- If you need multiple data sources, call the required tools.
- For create_support_ticket, DO NOT claim the ticket is created.
- Instead, call the tool so the application can ask
  the user for approval.
`,
      },
    });

    const functionCalls = response.functionCalls;

    // Normal text response
    if (!functionCalls || functionCalls.length === 0) {
      return NextResponse.json({
        type: "message",
        message: response.text,
      });
    }

    // Check if AI wants to perform an action
    const actionCall = functionCalls.find(
      (call) => call.name === "create_support_ticket"
    );

    if (actionCall) {
      return NextResponse.json({
        type: "approval_required",
        action: {
          tool: actionCall.name,
          arguments: actionCall.args,
        },
      });
    }

    // Execute READ-ONLY tools
    const results: Record<string, unknown> = {};

    for (const call of functionCalls) {
      switch (call.name) {
        case "get_customers":
          results.customers = await getCustomers();
          break;

        case "get_orders":
          results.orders = await getOrders();
          break;

        case "get_payments":
          results.payments = await getPayments();
          break;

        case "get_support_tickets":
          results.supportTickets = await getSupportTickets();
          break;
      }
    }

    // SECOND GEMINI CALL:
    // Give the collected data back to Gemini
    // so it can create the final summary.

    const summaryResponse = await ai.models.generateContent({
      model: MODEL,

      contents: [
        {
          role: "user",
          parts: [
            {
              text: `
The user originally asked:

"${message}"

Here is the data collected from the company systems:

${JSON.stringify(results, null, 2)}

Analyze this data.

Return:

1. Executive summary
2. Important numbers
3. Problems or risks
4. Recommended actions

Never invent data.
Use only the provided data.
`,
            },
          ],
        },
      ],
    });

    return NextResponse.json({
      type: "summary",
      message: summaryResponse.text,
      data: results,
    });
  } catch (error) {
    console.error("Agent error:", error);

    return NextResponse.json(
      {
        type: "error",
        message: "Something went wrong while processing your request.",
      },
      {
        status: 500,
      }
    );
  }
}
