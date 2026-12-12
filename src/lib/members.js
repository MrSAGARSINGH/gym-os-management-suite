
"use client";

/* =========================================================
   GYM OS — MEMBER MANAGEMENT SERVICE
   Registration, Validation, Payments & Membership History
========================================================= */

import { useGymStore } from "@/store/useGymStore";

import {
  getToday,
  addMonths,
  daysBetween,
  getMembershipStatus,
} from "@/lib/gym";

/* ==================== PAYMENT METHODS ==================== */

export const PAYMENT_METHODS = [
  "Cash",
  "UPI",
  "Card",
];

/* ==================== STORE ACCESS ==================== */

function getData() {
  const data = useGymStore.getState().data;

  if (!data) {
    throw new Error(
      "Member data is not ready."
    );
  }

  return data;
}

function saveData(data) {
  useGymStore.setState({ data });
}

/* =========================================================
   MONEY VALIDATION
========================================================= */

export function rupeesToPaise(value) {
  const input = String(
    value ?? ""
  ).trim();

  if (!/^\d{1,7}(\.\d{1,2})?$/.test(input)) {
    throw new Error(
      "Enter a valid amount."
    );
  }

  const amount = Math.round(
    Number(input) * 100
  );

  if (
    !Number.isSafeInteger(amount) ||
    amount < 0
  ) {
    throw new Error(
      "Invalid payment amount."
    );
  }

  return amount;
}

/* =========================================================
   DATE VALIDATION
========================================================= */

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(
    `${value}T00:00:00Z`
  );

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

/* =========================================================
   MEMBER VALIDATION
========================================================= */

function validateMember(
  input,
  members,
  memberId = null
) {
  const name = String(
    input.name ?? ""
  ).trim();

  const phone = String(
    input.phone ?? ""
  )
    .replace(/[\s-]/g, "")
    .replace(/^\+91(?=\d{10}$)/, "");

  const email = String(
    input.email ?? ""
  )
    .trim()
    .toLowerCase();

  /* ==================== NAME ==================== */

  if (
    name.length < 2 ||
    name.length > 80
  ) {
    throw new Error(
      "Enter a name between 2 and 80 characters."
    );
  }

  /* ==================== MOBILE ==================== */

  if (
    (!memberId || phone) &&
    !/^[6-9]\d{9}$/.test(phone)
  ) {
    throw new Error(
      "Enter a valid 10-digit Indian mobile number."
    );
  }

  /* ==================== EMAIL ==================== */

  if (
    email &&
    (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    )
  ) {
    throw new Error(
      "Enter a valid email address."
    );
  }

  /* ==================== DUPLICATE MEMBER ==================== */

  const duplicate = members.some(
    (member) =>
      member.id !== memberId &&
      phone &&
      member.phone === phone
  );

  if (duplicate) {
    throw new Error(
      "A member with this mobile number already exists."
    );
  }

  return {
    name,
    phone,
    email,
  };
}

/* =========================================================
   AUTOMATIC MEMBER ID GENERATION
========================================================= */

function generateMemberId(members) {
  const highest = members.reduce(
    (max, member) => {
      const match = /^GYM-(\d+)$/.exec(
        member.id
      );

      return match
        ? Math.max(
            max,
            Number(match[1])
          )
        : max;
    },
    0
  );

  return `GYM-${String(
    highest + 1
  ).padStart(3, "0")}`;
}

/* =========================================================
   MEMBER RECORDS & MEMBERSHIP ANALYTICS
========================================================= */

export function getMemberRecords(
  data,
  today
) {
  /* ==================== DATA INDEXES ==================== */

  const plans = new Map(
    data.plans.map(
      (plan) => [plan.id, plan]
    )
  );

  const membershipsByMember = new Map();

  const paymentsByMember = new Map();

  const paidByMembership = new Map();

  /* ==================== MEMBERSHIP INDEX ==================== */

  for (const membership of data.memberships) {
    const records =
      membershipsByMember.get(
        membership.memberId
      ) || [];

    records.push(membership);

    membershipsByMember.set(
      membership.memberId,
      records
    );
  }

  /* ==================== PAYMENT INDEX ==================== */

  for (const payment of data.payments) {
    if (payment.date > today) {
      continue;
    }

    const records =
      paymentsByMember.get(
        payment.memberId
      ) || [];

    records.push(payment);

    paymentsByMember.set(
      payment.memberId,
      records
    );

    const previousAmount =
      paidByMembership.get(
        payment.membershipId
      ) || 0;

    paidByMembership.set(
      payment.membershipId,
      previousAmount + payment.amount
    );
  }

  /* ==================== BUILD MEMBER RECORDS ==================== */

  return data.members.map((member) => {
    const memberships = [
      ...(
        membershipsByMember.get(member.id) || []
      ),
    ].sort(
      (a, b) =>
        b.startDate.localeCompare(
          a.startDate
        )
    );

    const payments = [
      ...(
        paymentsByMember.get(member.id) || []
      ),
    ].sort(
      (a, b) =>
        b.date.localeCompare(a.date)
    );

    /* ==================== CURRENT MEMBERSHIP ==================== */

    const membership = memberships.find(
      (item) => item.startDate <= today
    );

    /* ==================== SCHEDULED MEMBERSHIP ==================== */

    const scheduledMembership =
      memberships
        .filter(
          (item) => item.startDate > today
        )
        .sort(
          (a, b) =>
            a.startDate.localeCompare(
              b.startDate
            )
        )[0] || null;

    /* ==================== REMAINING DAYS ==================== */

    const daysRemaining = membership
      ? daysBetween(
          today,
          membership.endDate
        )
      : null;

    /* ==================== ACTUAL STATUS ==================== */

    const actualStatus =
      getMembershipStatus(
        membership,
        today
      );

    /* ==================== DISPLAY STATUS ==================== */

    let status = actualStatus;

    if (member.archivedAt) {
      status = "archived";
    } else if (
      actualStatus === "active" &&
      daysRemaining <= 7 &&
      !scheduledMembership
    ) {
      status = "expiring";
    }

    /* ==================== OUTSTANDING FEES ==================== */

    /*
      Includes pending balances from:

      1. Current memberships
      2. Expired memberships
      3. Advance renewal memberships

      Matches Dashboard calculations.
    */

    const pending = memberships.reduce(
      (sum, item) => {
        const paid =
          paidByMembership.get(
            item.id
          ) || 0;

        const outstanding = Math.max(
          0,
          item.fee - paid
        );

        return sum + outstanding;
      },
      0
    );

    /* ==================== TOTAL PAYMENTS ==================== */

    const totalPaid = payments.reduce(
      (sum, payment) =>
        sum + payment.amount,
      0
    );

    /* ==================== TOTAL MEMBERSHIP FEES ==================== */

    const totalFees = memberships.reduce(
      (sum, item) =>
        sum + item.fee,
      0
    );

    /* ==================== PLAN NAME ==================== */

    const planName = membership
      ? (
          plans.get(
            membership.planId
          )?.name || "Custom plan"
        )
      : "No membership";

    /* ==================== RETURN MEMBER RECORD ==================== */

    return {
      ...member,

      membership,

      memberships,

      payments,

      status,

      actualStatus,

      daysRemaining,

      pending,

      totalPaid,

      totalFees,

      planName,

      scheduledMembership,
    };
  });
}

/* =========================================================
   ADD NEW MEMBER
========================================================= */

export function addMember(input) {
  const data = getData();

  const today = getToday();

  /* ==================== PERSONAL DETAILS ==================== */

  const personal = validateMember(
    input,
    data.members
  );

  /* ==================== MEMBERSHIP PLAN ==================== */

  const plan = data.plans.find(
    (item) =>
      item.id === input.planId &&
      item.active
  );

  if (
    !plan ||
    !Number.isSafeInteger(plan.price) ||
    plan.price <= 0 ||
    !Number.isInteger(plan.durationMonths) ||
    plan.durationMonths < 1 ||
    plan.durationMonths > 36
  ) {
    throw new Error(
      "Select a valid membership plan."
    );
  }

  /* ==================== JOINING DATE ==================== */

  const startDate = String(
    input.startDate ?? ""
  );

  if (
    !isValidDate(startDate) ||
    startDate > today
  ) {
    throw new Error(
      "Select a valid joining date."
    );
  }

  /* ==================== AUTOMATIC EXPIRY ==================== */

  const endDate = addMonths(
    startDate,
    plan.durationMonths
  );

  if (endDate <= today) {
    throw new Error(
      "The selected membership has already expired."
    );
  }

  /* ==================== PAYMENT VALIDATION ==================== */

  const amount = rupeesToPaise(
    input.amount || "0"
  );

  if (amount > plan.price) {
    throw new Error(
      "Payment cannot exceed membership fees."
    );
  }

  if (
    amount > 0 &&
    !PAYMENT_METHODS.includes(input.method)
  ) {
    throw new Error(
      "Select a valid payment method."
    );
  }

  /* ==================== GENERATE IDS ==================== */

  const memberId = generateMemberId(
    data.members
  );

  const membershipId =
    `MEM-${crypto.randomUUID()}`;

  /* ==================== MEMBER OBJECT ==================== */

  const member = {
    id: memberId,

    ...personal,

    joinedAt: startDate,

    avatar: null,

    archivedAt: null,
  };

  /* ==================== MEMBERSHIP OBJECT ==================== */

  const membership = {
    id: membershipId,

    memberId,

    planId: plan.id,

    startDate,

    endDate,

    fee: plan.price,
  };

  /* ==================== PAYMENT OBJECT ==================== */

  const payment = {
    id: `PAY-${crypto.randomUUID()}`,

    memberId,

    membershipId,

    amount,

    method: input.method,

    date: today,
  };

  /* ==================== SAVE TO STORE ==================== */

  saveData({
    ...data,

    members: [
      member,
      ...data.members,
    ],

    memberships: [
      membership,
      ...data.memberships,
    ],

    payments:
      amount > 0
        ? [
            payment,
            ...data.payments,
          ]
        : data.payments,
  });

  return memberId;
}

/* =========================================================
   UPDATE MEMBER
========================================================= */

export function updateMember(
  memberId,
  input
) {
  const data = getData();

  const member = data.members.find(
    (item) => item.id === memberId
  );

  if (!member) {
    throw new Error(
      "Member not found."
    );
  }

  const personal = validateMember(
    input,
    data.members,
    memberId
  );

  saveData({
    ...data,

    members: data.members.map(
      (item) =>
        item.id === memberId
          ? {
              ...item,
              ...personal,
            }
          : item
    ),
  });
}

/* =========================================================
   ARCHIVE MEMBER
========================================================= */

export function archiveMember(memberId) {
  const data = getData();

  const today = getToday();

  const member = getMemberRecords(
    data,
    today
  ).find(
    (item) => item.id === memberId
  );

  if (!member) {
    throw new Error(
      "Member not found."
    );
  }

  /* Already archived */

  if (member.archivedAt) {
    return;
  }

  /* ==================== ACTIVE MEMBERSHIP CHECK ==================== */

  const hasValidMembership =
    member.memberships.some(
      (item) => item.endDate > today
    );

  if (hasValidMembership) {
    throw new Error(
      "A member with an active or future membership cannot be archived."
    );
  }

  /* ==================== PENDING FEES CHECK ==================== */

  if (member.pending > 0) {
    throw new Error(
      "Clear outstanding fees before archiving this member."
    );
  }

  /* ==================== ARCHIVE RECORD ==================== */

  saveData({
    ...data,

    members: data.members.map(
      (item) =>
        item.id === memberId
          ? {
              ...item,
              archivedAt: today,
            }
          : item
    ),
  });
}

/* =========================================================
   RESTORE ARCHIVED MEMBER
========================================================= */

export function restoreMember(memberId) {
  const data = getData();

  const member = data.members.find(
    (item) => item.id === memberId
  );

  if (!member) {
    throw new Error(
      "Member not found."
    );
  }

  if (!member.archivedAt) {
    return;
  }

  saveData({
    ...data,

    members: data.members.map(
      (item) =>
        item.id === memberId
          ? {
              ...item,
              archivedAt: null,
            }
          : item
    ),
  });
}

/* =========================================================
   END — GYM OS MEMBER MANAGEMENT SERVICE
========================================================= */
