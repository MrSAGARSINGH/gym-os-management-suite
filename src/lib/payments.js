
"use client";

import { useGymStore } from "@/store/useGymStore";
import { getToday } from "@/lib/gym";

import {
  PAYMENT_METHODS,
  rupeesToPaise,
} from "@/lib/members";

/* ==================== FINANCIAL RECORDS ==================== */

export function getFinanceRecords(data, today) {
  const members = new Map(
    data.members.map((member) => [member.id, member])
  );

  const plans = new Map(
    data.plans.map((plan) => [plan.id, plan])
  );

  const payments = data.payments
    .filter((payment) => payment.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date));

  const paidByMembership = new Map();

  for (const payment of payments) {
    paidByMembership.set(
      payment.membershipId,
      (paidByMembership.get(payment.membershipId) || 0) +
        payment.amount
    );
  }

  const invoices = data.memberships.map((membership) => {
    const member = members.get(membership.memberId);
    const plan = plans.get(membership.planId);

    const paid =
      paidByMembership.get(membership.id) || 0;

    const balance = Math.max(
      0,
      membership.fee - paid
    );

    const status =
      balance === 0
        ? "paid"
        : paid > 0
          ? "partial"
          : "unpaid";

    return {
      ...membership,

      invoiceId: `INV-${membership.id}`,

      memberName: member?.name || "Unknown member",

      phone: member?.phone || "",

      planName: plan?.name || "Membership",

      paid,

      balance,

      status,

      scheduled: membership.startDate > today,
    };
  });

  const invoicesById = new Map(
    invoices.map((invoice) => [invoice.id, invoice])
  );

  const transactions = payments.map((payment) => {
    const invoice = invoicesById.get(payment.membershipId);

    return {
      ...payment,

      receiptId: `RCT-${payment.id}`,

      memberName:
        members.get(payment.memberId)?.name ||
        "Unknown member",

      planName: invoice?.planName || "Membership",
    };
  });

  const outstanding = invoices
    .filter((invoice) => invoice.balance > 0)
    .sort((a, b) => a.endDate.localeCompare(b.endDate));

  const month = today.slice(0, 7);

  const dailyCollection = payments
    .filter((payment) => payment.date === today)
    .reduce((sum, payment) => sum + payment.amount, 0);

  const monthlyCollection = payments
    .filter((payment) => payment.date.startsWith(month))
    .reduce((sum, payment) => sum + payment.amount, 0);

  const pendingFees = outstanding.reduce(
    (sum, invoice) => sum + invoice.balance,
    0
  );

  return {
    invoices,
    transactions,
    outstanding,
    dailyCollection,
    monthlyCollection,
    pendingFees,
  };
}

/* ==================== RECORD PAYMENT ==================== */

export function collectPayment(input) {
  const data = useGymStore.getState().data;

  if (!data) {
    throw new Error("Gym data is not ready.");
  }

  const today = getToday();

  const membership = data.memberships.find(
    (item) => item.id === input.membershipId
  );

  if (!membership) {
    throw new Error("Membership not found.");
  }

  const member = data.members.find(
    (item) => item.id === membership.memberId
  );

  if (!member) {
    throw new Error("Member not found.");
  }

  const paid = data.payments
    .filter(
      (payment) =>
        payment.membershipId === membership.id &&
        payment.date <= today
    )
    .reduce(
      (sum, payment) => sum + payment.amount,
      0
    );

  const balance = Math.max(
    0,
    membership.fee - paid
  );

  if (balance === 0) {
    throw new Error(
      "This membership is already fully paid."
    );
  }

  const amount = rupeesToPaise(input.amount);

  if (amount <= 0) {
    throw new Error(
      "Payment amount must be greater than zero."
    );
  }

  if (amount > balance) {
    throw new Error(
      "Payment cannot exceed outstanding fees."
    );
  }

  if (!PAYMENT_METHODS.includes(input.method)) {
    throw new Error("Invalid payment method.");
  }

  const reference = String(
    input.reference ?? ""
  ).trim();

  if (
    reference.length > 80 ||
    /[\x00-\x1F\x7F]/.test(reference)
  ) {
    throw new Error("Invalid payment reference.");
  }

  if (
    reference &&
    data.payments.some(
      (payment) =>
        payment.method === input.method &&
        payment.reference === reference
    )
  ) {
    throw new Error(
      "This payment reference already exists."
    );
  }

  const payment = {
    id: `PAY-${crypto.randomUUID()}`,

    memberId: member.id,

    membershipId: membership.id,

    amount,

    method: input.method,

    reference,

    date: today,

    createdAt: new Date().toISOString(),
  };

  useGymStore.setState({
    data: {
      ...data,

      payments: [
        payment,
        ...data.payments,
      ],
    },
  });

  return {
    ...payment,

    receiptId: `RCT-${payment.id}`,

    memberName: member.name,

    planName:
      data.plans.find(
        (plan) => plan.id === membership.planId
      )?.name || "Membership",
  };
}
