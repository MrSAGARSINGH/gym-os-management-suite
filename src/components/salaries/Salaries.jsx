"use client";

import { useState, useRef } from "react";
import Link from "next/link";

import {
  CalendarDays,
  Wallet,
  CheckCircle2,
  Clock,
  Users,
  Search,
  Plus,
  Banknote,
  ArrowRight,
} from "lucide-react";

import { useGymData } from "@/store/useGymStore";
import { useGymToday } from "@/lib/memberships";

import {
  formatMoney,
  formatDate,
} from "@/lib/gym";

import { PAYMENT_METHODS } from "@/lib/members";

import {
  generatePayroll,
  paySalary,
  getPayrollRecords,
} from "@/lib/operations";

import {
  OpsHeader,
  OpsStat,
  OpsDialog,
  OpsError,
  OpsNotice,
  OpsIdentity,
  OpsEmpty,
  OpsLoading,
  OpsMonth,
} from "@/components/operations/OperationsUI";

function formatMonth(month) {
  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(
    new Date(`${month}-01T00:00:00Z`)
  );
}

/* ==================== SALARY PAYMENT DIALOG ==================== */

function SalaryPayment({
  salary,
  onClose,
  onSuccess,
}) {
  const [method, setMethod] = useState("UPI");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");

  const submitting = useRef(false);

  function submit(event) {
    event.preventDefault();

    if (submitting.current || !confirmed) return;

    submitting.current = true;

    try {
      paySalary(salary.id, method);

      onSuccess(
        `${formatMoney(salary.amount)} salary recorded for ${salary.trainerName}.`
      );

      onClose();
    } catch (error) {
      submitting.current = false;
      setError(error.message);
    }
  }

  return (
    <OpsDialog
      title="Record salary payment"
      description="Confirm the staff salary has been paid."
      onClose={onClose}
    >
      <form className="gym-ops-form" onSubmit={submit}>
        <div className="gym-ops-payment-person">
          <OpsIdentity
            name={salary.trainerName}
            description={salary.role}
          />
        </div>

        <div className="gym-ops-payment-amount">
          <span>
            Salary for {formatMonth(salary.month)}
          </span>

          <strong>
            {formatMoney(salary.amount)}
          </strong>
        </div>

        <label className="form-group">
          <span className="form-label">Payment method</span>

          <select
            className="form-select"
            value={method}
            onChange={(event) => {
              setMethod(event.target.value);
              setError("");
            }}
          >
            {PAYMENT_METHODS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <div className="gym-ops-info">
          <Banknote size={20} />

          <p>
            This payment will automatically create a salary
            expense and update the dashboard cash surplus.
          </p>
        </div>

        <label className="gym-ops-confirm">
          <input
            type="checkbox"
            checked={confirmed}
            required
            onChange={(event) =>
              setConfirmed(event.target.checked)
            }
          />

          <span>
            I confirm that this salary has actually been paid.
          </span>
        </label>

        <OpsError message={error} />

        <footer className="gym-ops-form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={!confirmed}
          >
            <CheckCircle2 size={17} />
            Confirm payment
          </button>
        </footer>
      </form>
    </OpsDialog>
  );
}

/* ==================== MAIN SALARIES PAGE ==================== */

export default function Salaries() {
  const data = useGymData();
  const today = useGymToday();

  const [month, setMonth] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const [selectedId, setSelectedId] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  if (!data || !today) {
    return <OpsLoading />;
  }

  const currentMonth = today.slice(0, 7);
  const selectedMonth = month || currentMonth;

  const payroll = getPayrollRecords(
    data,
    selectedMonth
  );

  const existingIds = new Set(
    data.salaries
      .filter((item) => item.month === currentMonth)
      .map((item) => item.trainerId)
  );

  const eligibleCount = data.trainers.filter(
    (trainer) =>
      trainer.active &&
      trainer.joinedAt <= today &&
      !existingIds.has(trainer.id)
  ).length;

  const visible = payroll.records.filter((salary) => {
    const matchesSearch = [
      salary.trainerName,
      salary.role,
      salary.id,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase());

    return (
      matchesSearch &&
      (
        filter === "all" ||
        salary.status === filter
      )
    );
  });

  const selectedSalary = data.salaries.find(
    (item) => item.id === selectedId
  );

  function handleGenerate() {
    setError("");
    setNotice("");

    try {
      const count = generatePayroll();

      setMonth(currentMonth);
      setFilter("all");
      setQuery("");

      setNotice(
        count
          ? `${count} monthly salary records generated.`
          : "Current month payroll is already up to date."
      );
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <main className="gym-operations page-container">
      <OpsHeader
        eyebrow="STAFF PAYROLL"
        title="Salaries"
        description="Generate monthly payroll and track staff payments."
      >
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleGenerate}
          disabled={eligibleCount === 0}
        >
          <Plus size={19} />
          Generate payroll
        </button>
      </OpsHeader>

      <section className="gym-ops-briefing">
        <div>
          <span>CURRENT PAYROLL CYCLE</span>

          <h2>{formatMonth(currentMonth)}</h2>

          <p>
            {eligibleCount > 0
              ? `${eligibleCount} staff members are ready for payroll generation.`
              : "No additional staff payroll records need to be generated."}
          </p>

          <Link
            href="/trainers"
            className="gym-ops-text-link"
          >
            Manage staff
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="gym-ops-briefing-icon">
          <CalendarDays size={36} />
        </div>
      </section>

      <section className="gym-ops-toolbar">
        <OpsMonth
          value={selectedMonth}
          max={currentMonth}
          onChange={setMonth}
        />
      </section>

      <section className="gym-ops-stats">
        <OpsStat
          label="Total payroll"
          value={formatMoney(payroll.total)}
          icon={Wallet}
        />

        <OpsStat
          label="Paid salaries"
          value={formatMoney(payroll.paid)}
          icon={CheckCircle2}
          tone="green"
        />

        <OpsStat
          label="Pending salaries"
          value={formatMoney(payroll.pending)}
          icon={Banknote}
          tone="orange"
        />

        <OpsStat
          label="Pending payments"
          value={payroll.pendingCount}
          icon={Clock}
          tone="purple"
        />
      </section>

      <OpsNotice
        message={notice}
        onClose={() => setNotice("")}
      />

      <OpsError message={error} />

      <section className="gym-ops-panel">
        <header className="gym-ops-panel-header">
          <div>
            <h2>Payroll records</h2>

            <p>
              {formatMonth(selectedMonth)}
              {" · "}
              {visible.length} records
            </p>
          </div>

          <Link
            href="/expenses"
            className="btn btn-secondary"
          >
            View expenses
          </Link>
        </header>

        <div className="gym-ops-toolbar">
          <div className="search-box">
            <Search size={18} />

            <input
              type="search"
              value={query}
              aria-label="Search salary records"
              placeholder="Search staff member..."
              onChange={(event) =>
                setQuery(event.target.value)
              }
            />
          </div>

          <select
            className="form-select"
            value={filter}
            aria-label="Salary payment status"
            onChange={(event) =>
              setFilter(event.target.value)
            }
          >
            <option value="all">All salaries</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
          </select>
        </div>

        {!visible.length ? (
          <OpsEmpty
            title="No salary records found"
            description={
              selectedMonth === currentMonth
                ? "Generate current month payroll or change your filters."
                : "No matching payroll records exist for this month."
            }
          >
            {!data.trainers.length && (
              <Link
                href="/trainers"
                className="btn btn-primary"
              >
                <Users size={17} />
                Add staff
              </Link>
            )}
          </OpsEmpty>
        ) : (
          <div className="gym-ops-list">
            {visible.map((salary) => (
              <article
                className="gym-ops-row"
                key={salary.id}
              >
                <OpsIdentity
                  name={salary.trainerName}
                  description={salary.role}
                />

                <div className="gym-ops-cell">
                  <span>Monthly salary</span>
                  <strong>{formatMoney(salary.amount)}</strong>

                  <span>{formatMonth(salary.month)}</span>
                </div>

                <div className="gym-ops-cell">
                  <span
                    className={`status-badge ${
                      salary.status === "paid"
                        ? "status-paid"
                        : "status-pending"
                    }`}
                  >
                    {salary.status === "paid"
                      ? "Paid"
                      : "Pending"}
                  </span>

                  {salary.paidAt && (
                    <span>
                      {formatDate(salary.paidAt)}
                      {" · "}
                      {salary.method}
                    </span>
                  )}
                </div>

                <div className="gym-ops-row-actions">
                  {salary.status === "pending" ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() =>
                        setSelectedId(salary.id)
                      }
                    >
                      <Wallet size={16} />
                      Pay salary
                    </button>
                  ) : (
                    <span className="gym-ops-paid">
                      <CheckCircle2 size={17} />
                      Recorded
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedSalary && (
        <SalaryPayment
          key={selectedSalary.id}
          salary={selectedSalary}
          onClose={() => setSelectedId(null)}
          onSuccess={setNotice}
        />
      )}

      <p className="gym-ops-hint">
        Payroll is generated for active staff at their configured
        monthly salary. Existing payroll amounts remain unchanged
        when staff salaries are updated.
      </p>
    </main>
  );
}