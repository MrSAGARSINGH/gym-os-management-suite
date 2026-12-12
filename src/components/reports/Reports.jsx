"use client";

import { useState } from "react";

import {
  Wallet,
  Banknote,
  TrendingUp,
  UserPlus,
  Download,
  BarChart3,
  Receipt,
  Clock,
  CreditCard,
} from "lucide-react";

import { useGymData } from "@/store/useGymStore";
import { useGymToday } from "@/lib/memberships";

import {
  formatMoney,
  getRevenueHistory,
} from "@/lib/gym";

import {
  getMonthlyReport,
  downloadMonthlyReport,
} from "@/lib/automation";

import {
  OpsHeader,
  OpsStat,
  OpsMonth,
  OpsError,
  OpsEmpty,
  OpsLoading,
} from "@/components/operations/OperationsUI";

/* ==================== BREAKDOWN PANEL ==================== */

function Breakdown({ title, items, total, icon: Icon }) {
  return (
    <section className="gym-ops-panel">
      <header className="gym-ops-panel-header">
        <div>
          <h2>{title}</h2>
          <p>Selected month breakdown</p>
        </div>

        <Icon size={22} />
      </header>

      {!items.length ? (
        <OpsEmpty
          title="No records"
          description="No transactions for this period."
        />
      ) : (
        <div className="gym-report-breakdown">
          {items.map((item) => (
            <div
              className="gym-ops-breakdown-row"
              key={item.name}
            >
              <div>
                <span>{item.name}</span>
                <strong>{formatMoney(item.amount)}</strong>
              </div>

              <progress
                value={item.amount}
                max={Math.max(1, total)}
                aria-label={`${item.name} share`}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ==================== SIX MONTH TREND ==================== */

function RevenueTrend({ history }) {
  const maximum = Math.max(
    1,
    ...history.flatMap((item) => [
      item.income,
      item.expenses,
    ])
  );

  return (
    <section className="gym-ops-panel">
      <header className="gym-ops-panel-header">
        <div>
          <h2>Revenue and expense trend</h2>
          <p>Last six months, including the selected month.</p>
        </div>

        <BarChart3 size={23} />
      </header>

      <div className="gym-report-legend">
        <span>
          <i className="income" />
          Collection
        </span>

        <span>
          <i className="expense" />
          Expenses
        </span>
      </div>

      <div className="gym-report-chart">
        {history.map((item) => (
          <div
            className="gym-report-month-row"
            key={item.month}
          >
            <strong>{item.label}</strong>

            <div className="gym-report-month-bars">
              <div>
                <progress
                  className="income"
                  max={maximum}
                  value={item.income}
                  aria-label={`${item.month} collection`}
                />

                <span>
                  {formatMoney(Math.round(item.income * 100))}
                </span>
              </div>

              <div>
                <progress
                  className="expense"
                  max={maximum}
                  value={item.expenses}
                  aria-label={`${item.month} expenses`}
                />

                <span>
                  {formatMoney(Math.round(item.expenses * 100))}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function getReportEnd(today, month) {
  if (today.startsWith(month)) return today;

  const [year, monthNumber] = month.split("-").map(Number);

  const lastDay = new Date(
    Date.UTC(year, monthNumber, 0)
  ).getUTCDate();

  return `${month}-${String(lastDay).padStart(2, "0")}`;
}

/* ==================== MAIN REPORTS PAGE ==================== */

export default function Reports() {
  const data = useGymData();
  const today = useGymToday();

  const [month, setMonth] = useState("");
  const [error, setError] = useState("");

  if (!data || !today) {
    return <OpsLoading />;
  }

  const currentMonth = today.slice(0, 7);
  const selectedMonth = month || currentMonth;

  const report = getMonthlyReport(
    data,
    today,
    selectedMonth
  );

  const history = getRevenueHistory(
    data,
    getReportEnd(today, selectedMonth),
    6
  );

  const surplusPercentage =
    report.collection > 0
      ? (
          report.cashSurplus /
          report.collection *
          100
        ).toFixed(1)
      : null;

  function exportReport() {
    setError("");

    try {
      downloadMonthlyReport(
        data,
        today,
        selectedMonth
      );
    } catch (error) {
      setError(error.message || "Unable to export report.");
    }
  }

  return (
    <main className="gym-operations gym-reports page-container">
      <OpsHeader
        eyebrow="BUSINESS INTELLIGENCE"
        title="Reports & analytics"
        description="Understand your gym's financial performance."
      >
        <button
          type="button"
          className="btn btn-primary"
          onClick={exportReport}
        >
          <Download size={18} />
          Export CSV
        </button>
      </OpsHeader>

      <section className="gym-ops-toolbar">
        <OpsMonth
          value={selectedMonth}
          max={currentMonth}
          onChange={setMonth}
        />
      </section>

      <OpsError message={error} />

      <section className="gym-ops-stats">
        <OpsStat
          label="Total collection"
          value={formatMoney(report.collection)}
          icon={Wallet}
        />

        <OpsStat
          label="Total expenses"
          value={formatMoney(report.totalExpenses)}
          icon={Banknote}
          tone="orange"
        />

        <OpsStat
          label="Cash surplus"
          value={formatMoney(report.cashSurplus)}
          icon={TrendingUp}
          tone={report.cashSurplus >= 0 ? "green" : "red"}
        />

        <OpsStat
          label="New registrations"
          value={report.newMembers}
          icon={UserPlus}
          tone="purple"
        />
      </section>

      <section className="gym-ops-briefing">
        <div>
          <span>MONTHLY FINANCIAL INSIGHT</span>

          <h2>
            {report.cashSurplus >= 0
              ? "Positive cash balance"
              : "Operating cash deficit"}
          </h2>

          <p>
            Recorded collections of {formatMoney(report.collection)}
            {" and expenses of "}
            {formatMoney(report.totalExpenses)}
            {" resulted in a net cash flow of "}
            <strong>{formatMoney(report.cashSurplus)}</strong>.
          </p>

          {surplusPercentage !== null && (
            <p>
              Cash surplus is {surplusPercentage}% of collections.
            </p>
          )}
        </div>

        <div className="gym-ops-briefing-icon">
          <BarChart3 size={35} />
        </div>
      </section>

      <RevenueTrend history={history} />

      <div className="gym-report-panels">
        <Breakdown
          title="Expense distribution"
          items={report.expenseBreakdown}
          total={report.totalExpenses}
          icon={Banknote}
        />

        <Breakdown
          title="Payment methods"
          items={report.paymentBreakdown}
          total={report.collection}
          icon={CreditCard}
        />
      </div>

      <section className="gym-report-extra">
        <OpsStat
          label="Payment transactions"
          value={report.transactionCount}
          icon={Receipt}
        />

        <OpsStat
          label="Salary cash expenses"
          value={formatMoney(report.salaryExpenses)}
          icon={Wallet}
          tone="purple"
        />

        <OpsStat
          label="Selected month's unpaid payroll"
          value={formatMoney(report.payrollPending)}
          icon={Clock}
          tone="orange"
        />
      </section>

      <p className="gym-ops-hint">
        Reports use recorded cash transactions. Salary expenses
        are already included in total expenses. Unpaid payroll
        reflects the current payment status for the selected
        payroll month. Cash surplus is not accounting profit.
      </p>
    </main>
  );
}