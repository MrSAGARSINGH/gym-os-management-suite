
/* =========================================================
   GYM OS — CORE BUSINESS UTILITIES
   Currency, Dates, Memberships & Financial Analytics
========================================================= */

const DAY_MS = 86400000;

/* ==================== CURRENCY FORMATTER ==================== */

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

/* ==================== FORMAT MONEY ==================== */

export function formatMoney(paise = 0) {
  return currencyFormatter.format(paise / 100);
}

/* ==================== CURRENT DATE (IST) ==================== */

export function getToday() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

/* ==================== ADD DAYS ==================== */

export function addDays(date, days) {
  const value = new Date(`${date}T00:00:00Z`);

  value.setUTCDate(
    value.getUTCDate() + days
  );

  return value.toISOString().slice(0, 10);
}

/* ==================== ADD MONTHS ==================== */

export function addMonths(date, months) {
  const value = new Date(`${date}T00:00:00Z`);

  const day = value.getUTCDate();

  value.setUTCDate(1);

  value.setUTCMonth(
    value.getUTCMonth() + months
  );

  const lastDay = new Date(
    Date.UTC(
      value.getUTCFullYear(),
      value.getUTCMonth() + 1,
      0
    )
  ).getUTCDate();

  value.setUTCDate(
    Math.min(day, lastDay)
  );

  return value.toISOString().slice(0, 10);
}

/* ==================== DAYS BETWEEN ==================== */

export function daysBetween(from, to) {
  return Math.round(
    (
      Date.parse(`${to}T00:00:00Z`) -
      Date.parse(`${from}T00:00:00Z`)
    ) / DAY_MS
  );
}

/* ==================== FORMAT DATE ==================== */

export function formatDate(date) {
  if (!date) return "—";

  const value = new Date(`${date}T00:00:00Z`);

  if (Number.isNaN(value.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(value);
}

/* ==================== MEMBERSHIP STATUS ==================== */

export function getMembershipStatus(
  membership,
  today
) {
  if (!membership) {
    return "inactive";
  }

  if (membership.startDate > today) {
    return "upcoming";
  }

  if (membership.endDate <= today) {
    return "expired";
  }

  return "active";
}

/* =========================================================
   DASHBOARD BUSINESS METRICS
========================================================= */

export function getDashboardMetrics(data, today) {
  const {
    memberships,
    payments,
    expenses,
  } = data;

  /* Exclude archived members from directory metrics */

  const members = data.members.filter(
    (member) => !member.archivedAt
  );

  const month = today.slice(0, 7);

  const latestMembership = new Map();

  const paidByMembership = new Map();

  /* ==================== PAYMENT INDEX ==================== */

  payments.forEach((payment) => {
    if (payment.date > today) return;

    const currentAmount =
      paidByMembership.get(
        payment.membershipId
      ) || 0;

    paidByMembership.set(
      payment.membershipId,
      currentAmount + payment.amount
    );
  });

  /* ==================== MEMBERSHIP INDEX ==================== */

  memberships.forEach((membership) => {
    /*
      Future memberships are not considered
      the currently active membership.
    */

    if (membership.startDate > today) {
      return;
    }

    const current = latestMembership.get(
      membership.memberId
    );

    if (
      !current ||
      membership.startDate >= current.startDate
    ) {
      latestMembership.set(
        membership.memberId,
        membership
      );
    }
  });

  /* ==================== MEMBER RECORDS ==================== */

  const memberRecords = members.map((member) => {
    const membership = latestMembership.get(
      member.id
    );

    const status = getMembershipStatus(
      membership,
      today
    );

    const daysRemaining = membership
      ? daysBetween(
          today,
          membership.endDate
        )
      : null;

    return {
      ...member,
      membership,
      status,
      daysRemaining,
    };
  });

  /* ==================== MONTHLY COLLECTION ==================== */

  const monthlyCollection = payments
    .filter(
      (payment) =>
        payment.date.startsWith(month) &&
        payment.date <= today
    )
    .reduce(
      (sum, payment) =>
        sum + payment.amount,
      0
    );

  /* ==================== MONTHLY EXPENSES ==================== */

  const monthlyExpenses = expenses
    .filter(
      (expense) =>
        expense.date.startsWith(month) &&
        expense.date <= today
    )
    .reduce(
      (sum, expense) =>
        sum + expense.amount,
      0
    );

  /* ==================== OUTSTANDING FEES ==================== */

  /*
    Includes unpaid amounts from:

    - Current memberships
    - Expired memberships
    - Advance renewal memberships

    Historical payments are preserved.
  */

  const pendingFees = memberships.reduce(
    (sum, membership) => {
      const paid =
        paidByMembership.get(
          membership.id
        ) || 0;

      const outstanding = Math.max(
        0,
        membership.fee - paid
      );

      return sum + outstanding;
    },
    0
  );

  /* ==================== SCHEDULED RENEWALS ==================== */

  const scheduledMemberIds = new Set(
    memberships
      .filter(
        (membership) =>
          membership.startDate > today
      )
      .map(
        (membership) =>
          membership.memberId
      )
  );

  /* ==================== UPCOMING RENEWALS ==================== */

  /*
    Members expiring within 7 days.

    Members who have already completed an
    advance renewal are excluded.
  */

  const renewals = memberRecords
    .filter(
      (member) =>
        member.status === "active" &&
        member.daysRemaining <= 7 &&
        !scheduledMemberIds.has(member.id)
    )
    .sort(
      (a, b) =>
        a.daysRemaining - b.daysRemaining
    );

  /* ==================== MEMBER COUNTS ==================== */

  const totalMembers = members.length;

  const activeMembers = memberRecords.filter(
    (member) =>
      member.status === "active"
  ).length;

  const expiredMembers = memberRecords.filter(
    (member) =>
      member.status === "expired"
  ).length;

  const inactiveMembers =
    totalMembers -
    activeMembers -
    expiredMembers;

  /* ==================== CASH SURPLUS ==================== */

  const netCashSurplus =
    monthlyCollection -
    monthlyExpenses;

  /* ==================== DASHBOARD RESPONSE ==================== */

  return {
    totalMembers,

    activeMembers,

    expiredMembers,

    inactiveMembers,

    monthlyCollection,

    monthlyExpenses,

    pendingFees,

    netCashSurplus,

    renewals,

    memberRecords,
  };
}

/* =========================================================
   REVENUE & EXPENSE ANALYTICS
========================================================= */

export function getRevenueHistory(
  data,
  today,
  months = 6
) {
  const { payments, expenses } = data;

  return Array.from(
    { length: months },
    (_, index) => {
      const date = addMonths(
        `${today.slice(0, 7)}-01`,
        index - months + 1
      );

      const month = date.slice(0, 7);

      const label = new Intl.DateTimeFormat(
        "en-IN",
        {
          month: "short",
          timeZone: "UTC",
        }
      ).format(
        new Date(`${date}T00:00:00Z`)
      );

      /* ==================== MONTHLY INCOME ==================== */

      const income = payments
        .filter(
          (payment) =>
            payment.date.startsWith(month) &&
            payment.date <= today
        )
        .reduce(
          (sum, payment) =>
            sum + payment.amount,
          0
        );

      /* ==================== MONTHLY EXPENSES ==================== */

      const monthlyExpenses = expenses
        .filter(
          (expense) =>
            expense.date.startsWith(month) &&
            expense.date <= today
        )
        .reduce(
          (sum, expense) =>
            sum + expense.amount,
          0
        );

      /* ==================== CHART DATA ==================== */

      return {
        month,

        label,

        income: income / 100,

        expenses: monthlyExpenses / 100,
      };
    }
  );
}

/* =========================================================
   END — GYM OS CORE BUSINESS UTILITIES
========================================================= */
