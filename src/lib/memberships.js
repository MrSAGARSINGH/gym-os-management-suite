"use client";

import { useEffect, useState } from "react";
import { useGymStore } from "@/store/useGymStore";

import {
  getToday,
  addMonths,
} from "@/lib/gym";

import {
  getMemberRecords,
  rupeesToPaise,
  PAYMENT_METHODS,
} from "@/lib/members";

/* ==================== STORE ==================== */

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

/* ==================== DATE HOOK ==================== */

export function useGymToday() {
  const [today, setToday] = useState("");

  useEffect(() => {
    const update = () => setToday(getToday());

    update();

    const timer = window.setInterval(update, 60000);

    return () => window.clearInterval(timer);
  }, []);

  return today;
}

/* ==================== PLAN VALIDATION ==================== */

function validatePlan(input, plans, planId = null) {
  const name = String(input.name ?? "").trim();

  const durationMonths = Number(
    input.durationMonths
  );

  const price = rupeesToPaise(input.price);

  if (name.length < 2 || name.length > 60) {
    throw new Error(
      "Plan name must contain 2–60 characters."
    );
  }

  if (
    !Number.isInteger(durationMonths) ||
    durationMonths < 1 ||
    durationMonths > 36
  ) {
    throw new Error(
      "Membership duration must be between 1 and 36 months."
    );
  }

  if (price <= 0) {
    throw new Error(
      "Membership price must be greater than zero."
    );
  }

  const duplicate = plans.some(
    (plan) =>
      plan.id !== planId &&
      plan.name.trim().toLowerCase() ===
        name.toLowerCase()
  );

  if (duplicate) {
    throw new Error(
      "A membership plan with this name already exists."
    );
  }

  return {
    name,
    durationMonths,
    price,
  };
}

/* ==================== CREATE PLAN ==================== */

export function createPlan(input) {
  const data = getData();

  const values = validatePlan(
    input,
    data.plans
  );

  const plan = {
    id: `PLAN-${crypto.randomUUID()}`,
    ...values,
    active: true,
  };

  saveData({
    ...data,
    plans: [...data.plans, plan],
  });

  return plan.id;
}

/* ==================== UPDATE PLAN ==================== */

export function updatePlan(planId, input) {
  const data = getData();

  const plan = data.plans.find(
    (item) => item.id === planId
  );

  if (!plan) {
    throw new Error("Membership plan not found.");
  }

  const values = validatePlan(
    input,
    data.plans,
    planId
  );

  const hasMemberships = data.memberships.some(
    (item) => item.planId === planId
  );

  if (hasMemberships && values.name !== plan.name) {
    throw new Error(
      "A plan with membership history cannot be renamed. Create a new plan instead."
    );
  }

  saveData({
    ...data,

    plans: data.plans.map((item) =>
      item.id === planId
        ? { ...item, ...values }
        : item
    ),
  });
}

/* ==================== PLAN STATUS ==================== */

export function togglePlanStatus(planId) {
  const data = getData();

  const plan = data.plans.find(
    (item) => item.id === planId
  );

  if (!plan) {
    throw new Error("Membership plan not found.");
  }

  saveData({
    ...data,

    plans: data.plans.map((item) =>
      item.id === planId
        ? {
            ...item,
            active: !item.active,
          }
        : item
    ),
  });
}

/* ==================== RENEWAL RECORDS ==================== */

export function getRenewalRecords(data, today) {
  return getMemberRecords(data, today)
    .filter((member) => !member.archivedAt)
    .map((member) => {
      const scheduledMembership =
        member.memberships
          .filter((item) => item.startDate > today)
          .sort((a, b) =>
            a.startDate.localeCompare(b.startDate)
          )[0] || null;

      let renewalStatus = "active";

      if (scheduledMembership) {
        renewalStatus = "scheduled";
      } else if (member.actualStatus === "expired") {
        renewalStatus = "expired";
      } else if (member.actualStatus === "inactive") {
        renewalStatus = "inactive";
      } else if (member.daysRemaining <= 7) {
        renewalStatus = "upcoming";
      }

      return {
        ...member,
        scheduledMembership,
        renewalStatus,
      };
    })
    .sort((a, b) => {
      const priorities = {
        expired: 0,
        upcoming: 1,
        inactive: 2,
        active: 3,
        scheduled: 4,
      };

      return (
        priorities[a.renewalStatus] -
          priorities[b.renewalStatus] ||
        (a.daysRemaining ?? 9999) -
          (b.daysRemaining ?? 9999)
      );
    });
}

/* ==================== RENEWAL PERIOD ==================== */

export function getRenewalPeriod(
  member,
  plan,
  today
) {
  const latestEnd = member.memberships.reduce(
    (latest, item) =>
      item.endDate > latest
        ? item.endDate
        : latest,
    today
  );

  return {
    startDate: latestEnd,

    endDate: addMonths(
      latestEnd,
      plan.durationMonths
    ),
  };
}

/* ==================== RENEW MEMBERSHIP ==================== */

export function renewMembership(input) {
  const data = getData();
  const today = getToday();

  const member = getRenewalRecords(
    data,
    today
  ).find(
    (item) => item.id === input.memberId
  );

  if (!member) {
    throw new Error(
      "Member not found or archived."
    );
  }

  if (member.scheduledMembership) {
    throw new Error(
      "This member already has a scheduled renewal."
    );
  }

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
      "Select a valid active membership plan."
    );
  }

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

  const period = getRenewalPeriod(
    member,
    plan,
    today
  );

  const membershipId =
    `MEM-${crypto.randomUUID()}`;

  const membership = {
    id: membershipId,
    memberId: member.id,
    planId: plan.id,

    startDate: period.startDate,
    endDate: period.endDate,

    fee: plan.price,
  };

  const payment = {
    id: `PAY-${crypto.randomUUID()}`,
    memberId: member.id,
    membershipId,
    amount,
    method: input.method,
    date: today,
  };

  saveData({
    ...data,

    memberships: [
      membership,
      ...data.memberships,
    ],

    payments:
      amount > 0
        ? [payment, ...data.payments]
        : data.payments,
  });

  return membership;
}