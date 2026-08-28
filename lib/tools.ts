import {
  customers,
  orders,
  payments,
  supportTickets
} from "./mock";

export async function getCustomers() {
  return customers;
}

export async function getOrders() {
  return orders;
}

export async function getPayments() {
  return payments;
}

export async function getSupportTickets() {
  return supportTickets;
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