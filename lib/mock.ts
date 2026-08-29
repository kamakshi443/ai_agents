export async function getCustomers() {
  return [
    {
      id: "c1",
      name: "Kamakshi Kumar",
      email: "kamakshi@example.com",
    },
    {
      id: "c2",
      name: "Rahul Sharma",
      email: "rahul@example.com",
    },
    {
      id: "c3",
      name: "Priya Singh",
      email: "priya@example.com",
    },
  ];
}

export const orders = [
  {
    id: "o1",
    customerId: "c1",
    amount: 25000,
    status: "completed"
  },
  {
    id: "o2",
    customerId: "c2",
    amount: 12000,
    status: "pending"
  }
];

export async function getPayments() {
  return [
    {
      paymentId: "p1",
      customerId: "c1",
      amount: 5000,
      status: "failed",
    },
    {
      paymentId: "p2",
      customerId: "c2",
      amount: 3000,
      status: "success",
    },
    {
      paymentId: "p3",
      customerId: "c3",
      amount: 7000,
      status: "failed",
    },
  ];
}

export async function getSupportTickets() {
  return [
    {
      ticketId: "T-101",
      customerId: "c1",
      status: "open",
      issue: "Payment failed",
    },
    {
      ticketId: "T-102",
      customerId: "c2",
      status: "closed",
      issue: "Login problem",
    },
  ];
}