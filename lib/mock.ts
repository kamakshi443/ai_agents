export const customers = [
  {
    id: "c1",
    name: "Kamakshi",
    status: "active",
    plan: "premium"
  },
  {
    id: "c2",
    name: "Manthan",
    status: "active",
    plan: "basic"
  }
];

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

export const payments = [
  {
    id: "p1",
    orderId: "o1",
    amount: 25000,
    status: "success"
  },
  {
    id: "p2",
    orderId: "o2",
    amount: 12000,
    status: "failed",
    reason: "Insufficient funds"
  }
];

export const supportTickets = [
  {
    id: "t1",
    customerId: "c2",
    priority: "high",
    issue: "Payment failed",
    status: "open"
  },
  {
    id: "t2",
    customerId: "c1",
    priority: "low",
    issue: "Login problem",
    status: "open"
  }
];