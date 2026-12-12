"use client";

import { useGymStore } from "@/store/useGymStore";
import { getToday } from "@/lib/gym";

import {
  rupeesToPaise,
  PAYMENT_METHODS,
} from "@/lib/members";

export const EXPENSE_CATEGORIES = [
  "Rent",
  "Electricity",
  "Equipment",
  "Maintenance",
  "Utilities",
  "Marketing",
  "Cleaning",
  "Other",
];

export const TRAINER_ROLES = [
  "Head Trainer",
  "Fitness Trainer",
  "Personal Trainer",
  "Yoga Instructor",
  "Receptionist",
  "Support Staff",
];

function getData() {
  const data = useGymStore.getState().data;

  if (!data) {
    throw new Error("Gym data is not ready.");
  }

  return data;
}

function saveData(data) {
  useGymStore.setState({ data });
}

function validateText(value, label, max = 100) {
  const text = String(value ?? "").trim();

  if (text.length < 2 || text.length > max) {
    throw new Error(
      `${label} must contain 2–${max} characters.`
    );
  }

  return text;
}

function validateAmount(value) {
  const amount = rupeesToPaise(value);

  if (amount <= 0) {
    throw new Error("Amount must be greater than zero.");
  }

  return amount;
}

function validateDate(value) {
  const date = String(value ?? "");

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Select a valid date.");
  }

  const parsed = new Date(`${date}T00:00:00Z`);

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date ||
    date > getToday()
  ) {
    throw new Error("Invalid or future date.");
  }

  return date;
}

function validateMethod(method) {
  if (!PAYMENT_METHODS.includes(method)) {
    throw new Error("Select a valid payment method.");
  }

  return method;
}

/* ==================== EXPENSES ==================== */

function validateExpense(input) {
  const title = validateText(
    input.title,
    "Expense title"
  );

  const category = String(input.category ?? "");

  if (!EXPENSE_CATEGORIES.includes(category)) {
    throw new Error("Select a valid expense category.");
  }

  return {
    title,
    category,
    amount: validateAmount(input.amount),
    date: validateDate(input.date),
    method: validateMethod(input.method),
  };
}

export function addExpense(input) {
  const data = getData();

  const expense = {
    id: `EXP-${crypto.randomUUID()}`,

    ...validateExpense(input),

    source: "manual",

    createdAt: new Date().toISOString(),
  };

  saveData({
    ...data,
    expenses: [expense, ...data.expenses],
  });

  return expense;
}

export function isSalaryExpense(expense) {
  return (
    expense.source === "salary" ||
    Boolean(expense.salaryId) ||
    expense.category?.toLowerCase() === "salary"
  );
}

export function updateExpense(expenseId, input) {
  const data = getData();

  const expense = data.expenses.find(
    (item) => item.id === expenseId
  );

  if (!expense) {
    throw new Error("Expense not found.");
  }

  if (isSalaryExpense(expense)) {
    throw new Error("Payroll expenses cannot be edited manually.");
  }

  const values = validateExpense(input);

  saveData({
    ...data,

    expenses: data.expenses.map((item) =>
      item.id === expenseId
        ? { ...item, ...values }
        : item
    ),
  });
}

export function deleteExpense(expenseId) {
  const data = getData();

  const expense = data.expenses.find(
    (item) => item.id === expenseId
  );

  if (!expense) {
    throw new Error("Expense not found.");
  }

  if (isSalaryExpense(expense)) {
    throw new Error("Payroll expenses cannot be deleted manually.");
  }

  saveData({
    ...data,

    expenses: data.expenses.filter(
      (item) => item.id !== expenseId
    ),
  });
}

/* ==================== EXPENSE ANALYTICS ==================== */

export function getExpenseRecords(data, today, month) {
  const expenses = data.expenses
    .filter(
      (item) =>
        item.date <= today &&
        item.date.startsWith(month)
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  const collection = data.payments
    .filter(
      (payment) =>
        payment.date <= today &&
        payment.date.startsWith(month)
    )
    .reduce(
      (sum, payment) => sum + payment.amount,
      0
    );

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  const salaryExpenses = expenses
    .filter(isSalaryExpense)
    .reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

  const categories = new Map();

  for (const expense of expenses) {
    const category = isSalaryExpense(expense)
      ? "Salary"
      : expense.category || "Other";

    const key = category.toLowerCase();

    const existing = categories.get(key);

    categories.set(key, {
      name: existing?.name || category,
      amount: (existing?.amount || 0) + expense.amount,
    });
  }

  const breakdown = [...categories.values()].sort(
    (a, b) => b.amount - a.amount
  );

  return {
    expenses,
    collection,
    totalExpenses,
    salaryExpenses,
    cashSurplus: collection - totalExpenses,
    breakdown,
  };
}

/* ==================== TRAINER VALIDATION ==================== */

function validateTrainer(input, trainers, trainerId = null) {
  const name = validateText(
    input.name,
    "Staff name",
    80
  );

  const phone = String(input.phone ?? "")
    .replace(/[\s-]/g, "")
    .replace(/^\+91(?=\d{10}$)/, "");

  if (phone && !/^[6-9]\d{9}$/.test(phone)) {
    throw new Error("Enter a valid Indian mobile number.");
  }

  if (
    phone &&
    trainers.some(
      (item) =>
        item.id !== trainerId &&
        item.phone === phone
    )
  ) {
    throw new Error("This mobile number already exists.");
  }

  if (!TRAINER_ROLES.includes(input.role)) {
    throw new Error("Select a valid staff role.");
  }

  return {
    name,
    phone,
    role: input.role,
    salary: validateAmount(input.salary),
  };
}

/* ==================== ADD TRAINER ==================== */

export function addTrainer(input) {
  const data = getData();

  const trainer = {
    id: `TRN-${crypto.randomUUID()}`,

    ...validateTrainer(input, data.trainers),

    joinedAt: validateDate(input.joinedAt),

    active: true,
  };

  saveData({
    ...data,
    trainers: [trainer, ...data.trainers],
  });

  return trainer;
}

/* ==================== UPDATE TRAINER ==================== */

export function updateTrainer(trainerId, input) {
  const data = getData();

  if (!data.trainers.some((item) => item.id === trainerId)) {
    throw new Error("Trainer not found.");
  }

  const values = validateTrainer(
    input,
    data.trainers,
    trainerId
  );

  saveData({
    ...data,

    trainers: data.trainers.map((item) =>
      item.id === trainerId
        ? { ...item, ...values }
        : item
    ),
  });
}

/* ==================== TRAINER STATUS ==================== */

export function toggleTrainerStatus(trainerId) {
  const data = getData();

  const trainer = data.trainers.find(
    (item) => item.id === trainerId
  );

  if (!trainer) {
    throw new Error("Trainer not found.");
  }

  saveData({
    ...data,

    trainers: data.trainers.map((item) =>
      item.id === trainerId
        ? { ...item, active: !item.active }
        : item
    ),
  });
}

/* ==================== OPTIONAL DEMO STAFF ==================== */

export function loadDemoStaff() {
  const data = getData();

  if (data.trainers.length) {
    throw new Error("Staff records already exist.");
  }

  const today = getToday();

  const samples = [
    ["Rahul Sharma", "Head Trainer", 1500000],
    ["Aman Singh", "Fitness Trainer", 1200000],
    ["Vikram Jain", "Personal Trainer", 900000],
  ];

  const trainers = samples.map(
    ([name, role, salary]) => ({
      id: `TRN-${crypto.randomUUID()}`,
      name,
      role,
      salary,
      phone: "",
      joinedAt: today,
      active: true,
    })
  );

  saveData({
    ...data,
    trainers,
  });

  return trainers.length;
}

/* ==================== PAYROLL GENERATION ==================== */

export function generatePayroll() {
  const data = getData();

  const today = getToday();

  const month = today.slice(0, 7);

  const existing = new Set(
    data.salaries
      .filter((item) => item.month === month)
      .map((item) => item.trainerId)
  );

  const eligible = data.trainers.filter(
    (trainer) =>
      trainer.active &&
      trainer.joinedAt <= today &&
      !existing.has(trainer.id)
  );

  const records = eligible.map((trainer) => {
    if (
      !Number.isSafeInteger(trainer.salary) ||
      trainer.salary <= 0
    ) {
      throw new Error(
        `Invalid salary configured for ${trainer.name}.`
      );
    }

    return {
      id: `SAL-${crypto.randomUUID()}`,

      trainerId: trainer.id,

      trainerName: trainer.name,

      role: trainer.role,

      month,

      amount: trainer.salary,

      status: "pending",

      paidAt: null,

      method: null,

      expenseId: null,

      createdAt: new Date().toISOString(),
    };
  });

  if (!records.length) {
    return 0;
  }

  saveData({
    ...data,

    salaries: [
      ...records,
      ...data.salaries,
    ],
  });

  return records.length;
}

/* ==================== SALARY PAYMENT ==================== */

export function paySalary(salaryId, paymentMethod) {
  const data = getData();

  const method = validateMethod(paymentMethod);

  const salary = data.salaries.find(
    (item) => item.id === salaryId
  );

  if (!salary) {
    throw new Error("Salary record not found.");
  }

  if (
    salary.status !== "pending" ||
    salary.paidAt ||
    salary.expenseId ||
    data.expenses.some(
      (expense) => expense.salaryId === salaryId
    )
  ) {
    throw new Error("This salary has already been processed.");
  }

  if (
    !Number.isSafeInteger(salary.amount) ||
    salary.amount <= 0
  ) {
    throw new Error("Invalid salary amount.");
  }

  const today = getToday();

  const expenseId = `EXP-${crypto.randomUUID()}`;

  const expense = {
    id: expenseId,

    title: `${salary.trainerName} — Salary (${salary.month})`,

    category: "Salary",

    amount: salary.amount,

    date: today,

    method,

    source: "salary",

    salaryId: salary.id,

    trainerId: salary.trainerId,

    createdAt: new Date().toISOString(),
  };

  saveData({
    ...data,

    salaries: data.salaries.map((item) =>
      item.id === salaryId
        ? {
            ...item,
            status: "paid",
            paidAt: today,
            method,
            expenseId,
          }
        : item
    ),

    expenses: [
      expense,
      ...data.expenses,
    ],
  });

  return expense;
}

/* ==================== PAYROLL ANALYTICS ==================== */

export function getPayrollRecords(data, month) {
  const records = data.salaries
    .filter((item) => item.month === month)
    .sort((a, b) =>
      a.trainerName.localeCompare(b.trainerName)
    );

  const total = records.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const paid = records
    .filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + item.amount, 0);

  return {
    records,
    total,
    paid,
    pending: total - paid,
    pendingCount: records.filter(
      (item) => item.status === "pending"
    ).length,
  };
}