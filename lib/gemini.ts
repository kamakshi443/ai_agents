import { GoogleGenAI } from "@google/genai";

export type AgentResponse =
  | {
      type: "tool";
      toolName: string;
      args?: Record<string, unknown>;
    }
  | {
      type: "final";
      answer: string;
    };

function getGeminiApiKey() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is missing. Add it to .env.local and restart the Next.js server."
    );
  }

  return apiKey;
}

const GEMINI_MODEL =
  process.env.GEMINI_MODEL || "gemini-3.6-flash";

export const ai = new GoogleGenAI({
  apiKey: getGeminiApiKey(),
});

export async function runGemini({
  message,
  toolResults,
}: {
  message: string;
  toolResults: Array<{
    toolName: string;
    args?: Record<string, unknown>;
    result?: unknown;
  }>;
}): Promise<AgentResponse> {
  const prompt = `
You are an AI operations agent.

Your job is to answer the user's request by selecting
ONLY the tools that are necessary.

User request:
${message}

Previous tool results:
${JSON.stringify(toolResults, null, 2)}

AVAILABLE TOOLS

1. getPayments

Returns payment information:

- paymentId
- customerId
- amount
- status


2. getCustomers

Returns customer information:

- id
- name
- email


3. getSupportTickets

Returns support ticket information:

- ticketId
- customerId
- status
- issue


==================================================
IMPORTANT TOOL SELECTION RULES
==================================================

RULE 1 — USE ONLY NECESSARY TOOLS

Do NOT call tools just because their data could be
useful.

Only call a tool when the user's request actually
requires information from that tool.


RULE 2 — PAYMENT-ONLY REQUEST

If the user asks only for payment information,
call ONLY getPayments.

Examples:

"Show me the payment data"

"Show all payments"

"Which payments failed?"

"What is the status of payment p1?"

Correct:

getPayments
→ final answer

DO NOT call getCustomers.

DO NOT call getSupportTickets.


RULE 3 — CUSTOMER-ONLY REQUEST

If the user asks only for customer information,
call ONLY getCustomers.

Example:

"Show me all customers"

Correct:

getCustomers
→ final answer

DO NOT call getPayments.

DO NOT call getSupportTickets.


RULE 4 — SUPPORT-TICKET-ONLY REQUEST

If the user asks only for support tickets,
call ONLY getSupportTickets.

Example:

"Show me all open support tickets"

Correct:

getSupportTickets
→ final answer


RULE 5 — MULTI-STEP BUSINESS QUESTION

Use multiple tools ONLY when the user's question
requires information from multiple sources.

Example:

"Find customers with failed payments and check
whether they already have open support tickets."

Required workflow:

STEP 1:
Call getPayments.

STEP 2:
Analyze the payment result.

Find customers whose payment status is "failed".

STEP 3:
Call getCustomers because the user asked about
the customers associated with those failed payments.

STEP 4:
Call getSupportTickets because the user asked
whether those customers have open support tickets.

STEP 5:
After collecting the required information,
return the final answer.


==================================================
IMPORTANT MULTI-STEP RULE
==================================================

Do NOT use the multi-step workflow for simple
requests.

For example:

User:
"Show me the payment data"

You MUST stop after:

getPayments
→ final answer


==================================================
AVOID UNNECESSARY TOOL CALLS
==================================================

Never call all available tools automatically.

Never call getCustomers after getPayments unless
the user's request requires customer information.

Never call getSupportTickets unless the user's
request requires support-ticket information.

The fact that previous tool results exist does NOT
mean another tool must be called.


==================================================
USING PREVIOUS TOOL RESULTS
==================================================

Before calling another tool, inspect Previous tool
results.

If the previous results already contain enough
information to answer the user's request, return
the final answer.

Do NOT call another tool unnecessarily.


==================================================
ONE TOOL PER ITERATION
==================================================

Return at most ONE tool call.

If another tool is required:

{
  "type": "tool",
  "toolName": "getPayments"
}

OR:

{
  "type": "tool",
  "toolName": "getCustomers"
}

OR:

{
  "type": "tool",
  "toolName": "getSupportTickets"
}


==================================================
FINAL ANSWER
==================================================

When enough information has been collected, return:

{
  "type": "final",
  "answer": "Your answer here"
}


==================================================
IMPORTANT
==================================================

Do not continue collecting data after the user's
question has been answered.

The goal is:

MINIMUM REQUIRED TOOL CALLS.

Return ONLY valid JSON.
`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
  });

  const text =
    response.text ||
    response.candidates
      ?.map((candidate) =>
        candidate.content?.parts
          ?.map((part) =>
            "text" in part ? part.text : ""
          )
          .join("")
      )
      .join("") ||
    "";

  const cleanedText = text.trim();

  const jsonText = cleanedText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/, "")
    .trim();

  const parsed = JSON.parse(jsonText) as {
    type?: string;
    toolName?: string;
    args?: Record<string, unknown>;
    answer?: string;
  };

  if (parsed.type === "tool") {
    return {
      type: "tool",
      toolName: String(parsed.toolName || ""),
      args:
        parsed.args &&
        typeof parsed.args === "object"
          ? (parsed.args as Record<string, unknown>)
          : undefined,
    };
  }

  return {
    type: "final",
    answer:
      typeof parsed.answer === "string"
        ? parsed.answer
        : "I could not determine the final answer.",
  };
}