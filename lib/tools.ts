import {
  getCustomers,
  getPayments,
  getSupportTickets
} from "./mock";

export async function executeTool(
  toolName: string,
  args?: Record<string, unknown>
) {
  switch (toolName) {
    case "getPayments":
      return await getPayments();

    case "getCustomers":
      return await getCustomers();

    case "getSupportTickets":
      return await getSupportTickets();

    default:
      throw new Error(
        `Unknown tool: ${toolName}`
      );
  }
}
export const agentTools = [
  {
    functionDeclarations: [
      {
        name: "get_customers",
        description: "Get all customer data",
        parameters: {
          type: "OBJECT",
          properties: {}
        }
      },
      {
        name: "get_orders",
        description: "Get all order data",
        parameters: {
          type: "OBJECT",
          properties: {}
        }
      },
      {
        name: "get_payments",
        description: "Get all payment data",
        parameters: {
          type: "OBJECT",
          properties: {}
        }
      },
      {
        name: "get_support_tickets",
        description: "Get all support ticket data",
        parameters: {
          type: "OBJECT",
          properties: {}
        }
      },
      {
        name: "create_support_ticket",
        description:
          "Create a support ticket. This is a sensitive action and MUST require user approval before actual execution.",
        parameters: {
          type: "OBJECT",
          properties: {
            customerId: {
              type: "STRING",
              description: "Customer ID"
            },
            issue: {
              type: "STRING",
              description: "Description of the issue"
            },
            priority: {
              type: "STRING",
              enum: ["low", "medium", "high"]
            }
          },
          required: [
            "customerId",
            "issue",
            "priority"
          ]
        }
      }
    ]
  }
];

export type AgentToolResult = {
  toolName: string;
  args?: Record<string, unknown>;
  result: unknown;
};

export type AgentState = {
  userMessage: string;
  toolResults: AgentToolResult[];
  iteration: number;
  maxIterations: number;
  isComplete: boolean;
};

export function createAgentState(
  userMessage: string
): AgentState {
  return {
    userMessage,
    toolResults: [],
    iteration: 0,
    maxIterations: 5,
    isComplete: false,
  };
}