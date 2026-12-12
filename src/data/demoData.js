import {
  addDays,
  addMonths,
  getToday,
} from "@/lib/gym";

const NAMES = [
  "Rahul Sharma",
  "Aman Singh",
  "Priya Verma",
  "Rohit Jain",
  "Neha Gupta",
  "Vikram Singh",
  "Arjun Rathore",
  "Anjali Sharma",
  "Karan Mehta",
  "Pooja Yadav",
  "Aditya Singh",
  "Riya Kapoor",
  "Mohit Verma",
  "Simran Kaur",
  "Yash Agarwal",
  "Deepak Kumar",
  "Sneha Joshi",
  "Abhishek Jain",
  "Manish Singh",
  "Nisha Sharma",
  "Akash Gupta",
  "Ritika Mehta",
  "Varun Joshi",
  "Harsh Yadav",
  "Ravi Kumar",
  "Megha Jain",
  "Ankit Sharma",
  "Sakshi Verma",
  "Nitin Singh",
  "Ishita Gupta",
];

export const DEMO_PLANS = [
  {
    id: "PLAN-001",
    name: "Basic Monthly",
    durationMonths: 1,
    price: 150000,
    active: true,
  },
  {
    id: "PLAN-002",
    name: "Premium Monthly",
    durationMonths: 1,
    price: 250000,
    active: true,
  },
  {
    id: "PLAN-003",
    name: "Quarterly",
    durationMonths: 3,
    price: 400000,
    active: true,
  },
  {
    id: "PLAN-004",
    name: "Half Yearly",
    durationMonths: 6,
    price: 750000,
    active: true,
  },
  {
    id: "PLAN-005",
    name: "Annual",
    durationMonths: 12,
    price: 1400000,
    active: true,
  },
];

export function generateDemoData(today = getToday()) {
  const plans = DEMO_PLANS.map((plan) => ({ ...plan }));

  const members = [];
  const memberships = [];
  const payments = [];
  const expenses = [];

  const paymentMethods = ["UPI", "Cash", "Card"];

  NAMES.forEach((name, index) => {
    const memberId = `GYM-${String(index + 1).padStart(3, "0")}`;

    const plan = index % 4 === 0
      ? plans[1]
      : plans[0];

    const daysAgo =
      index < 5
        ? 24 + index
        : index < 24
          ? 3 + ((index * 7) % 24)
          : 35 + (index % 5);

    const latestStart = addDays(today, -daysAgo);
    const previousMonths = Math.min(5, 1 + (index % 5));

    const joinedAt = addMonths(
      latestStart,
      -previousMonths
    );

    members.push({
      id: memberId,
      name,
      phone: "",
      email: "",
      joinedAt,
      avatar: null,
    });

    for (let period = previousMonths; period >= 0; period--) {
      const startDate = addMonths(latestStart, -period);

      const endDate =
        period === 0
          ? addMonths(latestStart, 1)
          : addMonths(latestStart, 1 - period);

      const membershipId = `${memberId}-M${period}`;

      memberships.push({
        id: membershipId,
        memberId,
        planId: plan.id,
        startDate,
        endDate,
        fee: plan.price,
      });

      let amount = plan.price;

      if (period === 0) {
        if (index % 7 === 0) {
          amount = 0;
        } else if (index % 5 === 0) {
          amount = Math.floor(plan.price / 2);
        }
      }

      if (amount > 0) {
        payments.push({
          id: `PAY-${memberId}-${period}`,
          memberId,
          membershipId,
          amount,
          method: paymentMethods[index % 3],
          date: startDate,
        });
      }
    }
  });

  for (let index = 5; index >= 0; index--) {
    const date = addMonths(
      `${today.slice(0, 7)}-01`,
      -index
    );

    expenses.push(
      {
        id: `EXP-RENT-${date}`,
        title: "Gym Rent",
        category: "Rent",
        amount: 1200000,
        date,
      },
      {
        id: `EXP-ELEC-${date}`,
        title: "Electricity",
        category: "Utilities",
        amount: 350000 + (index * 15000),
        date,
      },
      {
        id: `EXP-MAINT-${date}`,
        title: "Equipment Maintenance",
        category: "Maintenance",
        amount: 180000,
        date,
      }
    );
  }

  return {
    members,
    plans,
    memberships,
    payments,
    expenses,
    trainers: [],
    salaries: [],
    notifications: [],
  };
}