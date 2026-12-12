"use client";

import { useGymStore } from "@/store/useGymStore";

import {
  getToday,
  formatDate,
  formatMoney,
} from "@/lib/gym";

import { getRenewalRecords } from "@/lib/memberships";
import { getFinanceRecords } from "@/lib/payments";
import { getExpenseRecords, getPayrollRecords } from "@/lib/operations";

/* ==================== WORKSPACE SETTINGS ==================== */

export const DEFAULT_SETTINGS = {
  gymName: "GYM OS",
  phone: "",
  address: "",
  email: "",
  renewalReminders: true,
  expiredReminders: true,
  paymentReminders: true,
  birthdayReminders: true,
};

const REMINDER_TYPE = "gym-reminder-handled";

function getData() {
  const data = useGymStore.getState().data;

  if (!data) {
    throw new Error("Workspace data is not ready.");
  }

  return data;
}

function saveData(data) {
  useGymStore.setState({ data });
}

export function getWorkspaceSettings(data) {
  return {
    ...DEFAULT_SETTINGS,
    ...data.workspaceSettings,
  };
}

function normalizePhone(value) {
  return String(value ?? "")
    .replace(/[\s-]/g, "")
    .replace(/^\+91(?=\d{10}$)/, "");
}

export function saveWorkspaceSettings(input) {
  const data = getData();

  const gymName = String(input.gymName ?? "").trim();
  const phone = normalizePhone(input.phone);
  const email = String(input.email ?? "").trim();
  const address = String(input.address ?? "").trim();

  if (gymName.length < 2 || gymName.length > 80) {
    throw new Error("Gym name must contain 2–80 characters.");
  }

  if (phone && !/^[6-9]\d{9}$/.test(phone)) {
    throw new Error("Enter a valid Indian mobile number.");
  }

  if (
    email &&
    (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    )
  ) {
    throw new Error("Enter a valid email address.");
  }

  if (address.length > 250) {
    throw new Error("Address must not exceed 250 characters.");
  }

  saveData({
    ...data,

    workspaceSettings: {
      gymName,
      phone,
      email,
      address,

      renewalReminders: Boolean(input.renewalReminders),
      expiredReminders: Boolean(input.expiredReminders),
      paymentReminders: Boolean(input.paymentReminders),
      birthdayReminders: Boolean(input.birthdayReminders),
    },
  });
}

/* ==================== OPTIONAL BIRTHDAY ==================== */

export function saveMemberBirthday(memberId, value) {
  const data = getData();

  const member = data.members.find(
    (item) => item.id === memberId && !item.archivedAt
  );

  if (!member) {
    throw new Error("Active directory member not found.");
  }

  const birthday = String(value ?? "").trim();

  if (birthday) {
    if (!/^\d{2}-\d{2}$/.test(birthday)) {
      throw new Error("Enter birthday in MM-DD format.");
    }

    const parsed = new Date(`2000-${birthday}T00:00:00Z`);

    if (
      Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(5, 10) !== birthday
    ) {
      throw new Error("Enter a valid birthday.");
    }
  }

  saveData({
    ...data,

    members: data.members.map((item) =>
      item.id === memberId
        ? { ...item, birthday: birthday || null }
        : item
    ),
  });
}

/* ==================== REMINDER HISTORY ==================== */

export function getReminderHistory(data) {
  return data.notifications
    .filter((item) => item.type === REMINDER_TYPE)
    .sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
}

/* ==================== REMINDER ENGINE ==================== */

export function getAutomationRecords(data, today) {
  const settings = getWorkspaceSettings(data);

  const members = new Map(
    data.members.map((member) => [member.id, member])
  );

  const handled = new Set(
    getReminderHistory(data).map((item) => item.reminderId)
  );

  const reminders = [];

  function addReminder({
    id,
    type,
    member,
    title,
    description,
    message,
  }) {
    reminders.push({
      id,
      type,

      memberId: member.id,
      memberName: member.name,
      phone: member.phone || "",

      title,
      description,
      message,

      handled: handled.has(id),
    });
  }

  /* ==================== RENEWALS ==================== */

  const renewalRecords = getRenewalRecords(data, today);

  for (const member of renewalRecords) {
    if (
      settings.renewalReminders &&
      member.renewalStatus === "upcoming"
    ) {
      const expiry = formatDate(member.membership.endDate);

      addReminder({
        id: `renewal:${member.id}:${member.membership.id}`,

        type: "renewal",

        member,

        title: "Membership renewal",

        description:
          `${member.daysRemaining} days remaining · ${expiry}`,

        message:
          `Hi ${member.name}, your membership at ${settings.gymName} ` +
          `is due for renewal on ${expiry}. ` +
          `Please renew to continue your fitness journey without interruption. Thank you!`,
      });
    }

    if (
      settings.expiredReminders &&
      member.renewalStatus === "expired"
    ) {
      addReminder({
        id: `expired:${member.id}:${member.membership.id}`,

        type: "expired",

        member,

        title: "Membership expired",

        description:
          `Expired on ${formatDate(member.membership.endDate)}`,

        message:
          `Hi ${member.name}, your membership at ${settings.gymName} ` +
          `has expired. We would be happy to welcome you back. ` +
          `Please contact us to renew your membership.`,
      });
    }
  }

  /* ==================== PENDING PAYMENTS ==================== */

  if (settings.paymentReminders) {
    const finance = getFinanceRecords(data, today);

    for (const invoice of finance.outstanding) {
      const member = members.get(invoice.memberId);

      if (!member || member.archivedAt) continue;

      addReminder({
        id: `payment:${invoice.id}:${invoice.balance}`,

        type: "payment",

        member,

        title: "Outstanding membership fees",

        description:
          `${formatMoney(invoice.balance)} outstanding · ${invoice.planName}`,

        message:
          `Hi ${member.name}, this is a payment reminder from ${settings.gymName}. ` +
          `Your ${invoice.planName} membership has an outstanding balance of ` +
          `${formatMoney(invoice.balance)}. Kindly arrange payment. Thank you!`,
      });
    }
  }

  /* ==================== BIRTHDAYS ==================== */

  if (settings.birthdayReminders) {
    const monthDay = today.slice(5);
    const year = today.slice(0, 4);

    for (const member of data.members) {
      if (
        member.archivedAt ||
        member.birthday !== monthDay
      ) {
        continue;
      }

      addReminder({
        id: `birthday:${member.id}:${year}`,

        type: "birthday",

        member,

        title: "Birthday wishes",

        description: "Member's birthday today",

        message:
          `Happy Birthday, ${member.name}! ` +
          `The entire ${settings.gymName} team wishes you a healthy, ` +
          `happy and successful year ahead.`,
      });
    }
  }

  const priority = {
    expired: 0,
    renewal: 1,
    payment: 2,
    birthday: 3,
  };

  return reminders.sort(
    (a, b) =>
      Number(a.handled) - Number(b.handled) ||
      priority[a.type] - priority[b.type]
  );
}

/* ==================== MARK HANDLED ==================== */

export function markReminderHandled(reminderId) {
  const data = getData();
  const today = getToday();

  const reminder = getAutomationRecords(data, today).find(
    (item) => item.id === reminderId
  );

  if (!reminder) {
    throw new Error("Reminder is no longer available.");
  }

  if (reminder.handled) return;

  saveData({
    ...data,

    notifications: [
      {
        id: `NTF-${crypto.randomUUID()}`,

        type: REMINDER_TYPE,

        reminderId: reminder.id,
        reminderType: reminder.type,

        memberId: reminder.memberId,

        title: reminder.title,

        createdAt: new Date().toISOString(),
      },
      ...data.notifications,
    ],
  });
}

export function reopenReminder(reminderId) {
  const data = getData();

  saveData({
    ...data,

    notifications: data.notifications.filter(
      (item) =>
        !(
          item.type === REMINDER_TYPE &&
          item.reminderId === reminderId
        )
    ),
  });
}

/* ==================== WHATSAPP ==================== */

export function getWhatsAppUrl(phone, message) {
  const mobile = normalizePhone(phone);

  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return null;
  }

  return `https://wa.me/91${mobile}?text=${encodeURIComponent(message)}`;
}

/* ==================== MONTHLY REPORT ==================== */

export function getMonthlyReport(data, today, month) {
  if (
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
    month > today.slice(0, 7)
  ) {
    throw new Error("Invalid report month.");
  }

  const expenses = getExpenseRecords(
    data,
    today,
    month
  );

  const payroll = getPayrollRecords(data, month);

  const payments = data.payments.filter(
    (payment) =>
      payment.date.startsWith(month) &&
      payment.date <= today
  );

  const paymentMethods = new Map();

  for (const payment of payments) {
    const method = payment.method || "Unknown";

    paymentMethods.set(
      method,
      (paymentMethods.get(method) || 0) + payment.amount
    );
  }

  const newMembers = data.members.filter(
    (member) =>
      member.joinedAt.startsWith(month) &&
      member.joinedAt <= today
  ).length;

  return {
    month,

    collection: expenses.collection,

    totalExpenses: expenses.totalExpenses,

    salaryExpenses: expenses.salaryExpenses,

    cashSurplus: expenses.cashSurplus,

    payrollPending: payroll.pending,

    newMembers,

    transactionCount: payments.length,

    expenseBreakdown: expenses.breakdown,

    paymentBreakdown: [...paymentMethods.entries()].map(
      ([name, amount]) => ({ name, amount })
    ),

    payments,

    expenses: expenses.expenses,
  };
}

/* ==================== FILE DOWNLOAD ==================== */

function downloadFile(content, type, filename) {
  const blob = new Blob([content], { type });

  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;

  document.body.appendChild(anchor);

  anchor.click();
  anchor.remove();

  window.setTimeout(
    () => URL.revokeObjectURL(url),
    1000
  );
}

/* ==================== SAFE CSV ==================== */

function csvCell(value) {
  let text = String(value ?? "");

  // Prevent spreadsheet formula injection from user text.
  if (
    typeof value === "string" &&
    /^[\s\uFEFF]*[=+\-@]/.test(text)
  ) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export function downloadMonthlyReport(data, today, month) {
  const report = getMonthlyReport(data, today, month);

  const settings = getWorkspaceSettings(data);

  const rows = [
    ["Gym", settings.gymName],
    ["Report month", month],
    ["As of date", today],
    ["Currency", "INR"],
    [],
    ["Metric", "Value"],
    ["Total collection", report.collection / 100],
    ["Total expenses", report.totalExpenses / 100],
    ["Salary expenses (included above)", report.salaryExpenses / 100],
    ["Cash surplus", report.cashSurplus / 100],
    ["Pending payroll for selected month", report.payrollPending / 100],
    ["New member registrations", report.newMembers],
    ["Payment transactions", report.transactionCount],
    [],
    ["Payment method", "Amount (INR)"],
    ...report.paymentBreakdown.map((item) => [
      item.name,
      item.amount / 100,
    ]),
    [],
    ["Expense category", "Amount (INR)"],
    ...report.expenseBreakdown.map((item) => [
      item.name,
      item.amount / 100,
    ]),
    [],
    ["Payment ID", "Member ID", "Date", "Method", "Amount (INR)"],
    ...report.payments.map((payment) => [
      payment.id,
      payment.memberId,
      payment.date,
      payment.method,
      payment.amount / 100,
    ]),
    [],
    ["Expense ID", "Title", "Category", "Date", "Amount (INR)"],
    ...report.expenses.map((expense) => [
      expense.id,
      expense.title,
      expense.category,
      expense.date,
      expense.amount / 100,
    ]),
  ];

  const csv = rows
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");

  downloadFile(
    "\uFEFF" + csv,
    "text/csv;charset=utf-8",
    `gym-os-report-${month}.csv`
  );
}

/* ==================== WORKSPACE BACKUP ==================== */

export function downloadWorkspaceBackup() {
  const data = getData();

  const backup = {
    application: "GYM OS",
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };

  downloadFile(
    JSON.stringify(backup, null, 2),
    "application/json",
    `gym-os-backup-${getToday()}.json`
  );
}