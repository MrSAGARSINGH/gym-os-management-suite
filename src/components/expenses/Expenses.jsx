"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Plus,
  Wallet,
  Banknote,
  Users,
  TrendingUp,
  Search,
  Pencil,
  Trash2,
  Lock,
  CheckCircle2,
} from "lucide-react";

import { useGymData } from "@/store/useGymStore";
import { useGymToday } from "@/lib/memberships";

import {
  formatMoney,
  formatDate,
} from "@/lib/gym";

import { PAYMENT_METHODS } from "@/lib/members";

import {
  EXPENSE_CATEGORIES,
  addExpense,
  updateExpense,
  deleteExpense,
  isSalaryExpense,
  getExpenseRecords,
} from "@/lib/operations";

import {
  OpsHeader,
  OpsStat,
  OpsDialog,
  OpsError,
  OpsNotice,
  OpsEmpty,
  OpsLoading,
  OpsMonth,
} from "@/components/operations/OperationsUI";

/* ==================== EXPENSE FORM ==================== */

function ExpenseForm({
  expense,
  today,
  onClose,
  onSuccess,
}) {
  const existingCategory = EXPENSE_CATEGORIES.find(
    (category) =>
      category.toLowerCase() ===
      expense?.category?.toLowerCase()
  );

  const [form, setForm] = useState({
    title: expense?.title || "",
    category: existingCategory || (expense ? "Other" : "Rent"),

    amount: expense
      ? String(expense.amount / 100)
      : "",

    date: expense?.date || today,

    method: PAYMENT_METHODS.includes(expense?.method)
      ? expense.method
      : "Cash",
  });

  const [error, setError] = useState("");

  function change(key, value) {
    setError("");

    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function submit(event) {
    event.preventDefault();

    try {
      if (expense) {
        updateExpense(expense.id, form);
        onSuccess("Expense updated successfully.");
      } else {
        addExpense(form);
        onSuccess("Expense recorded successfully.");
      }

      onClose();
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <OpsDialog
      title={expense ? "Edit expense" : "Record expense"}
      description="Record money actually spent by the gym."
      onClose={onClose}
    >
      <form className="gym-ops-form" onSubmit={submit}>
        <label className="form-group">
          <span className="form-label">Expense title</span>

          <input
            className="form-input"
            value={form.title}
            minLength={2}
            maxLength={100}
            required
            placeholder="e.g. Monthly gym rent"
            onChange={(event) =>
              change("title", event.target.value)
            }
          />
        </label>

        <div className="gym-ops-form-grid">
          <label className="form-group">
            <span className="form-label">Category</span>

            <select
              className="form-select"
              value={form.category}
              onChange={(event) =>
                change("category", event.target.value)
              }
            >
              {EXPENSE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="form-group">
            <span className="form-label">Amount (₹)</span>

            <input
              type="number"
              inputMode="decimal"
              className="form-input"
              min="0.01"
              step="0.01"
              max="9999999.99"
              required
              value={form.amount}
              onChange={(event) =>
                change("amount", event.target.value)
              }
            />
          </label>

          <label className="form-group">
            <span className="form-label">Expense date</span>

            <input
              type="date"
              className="form-input"
              value={form.date}
              max={today}
              required
              onChange={(event) =>
                change("date", event.target.value)
              }
            />
          </label>

          <label className="form-group">
            <span className="form-label">Payment method</span>

            <select
              className="form-select"
              value={form.method}
              onChange={(event) =>
                change("method", event.target.value)
              }
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </label>
        </div>

        <OpsError message={error} />

        <footer className="gym-ops-form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
          >
            Cancel
          </button>

          <button type="submit" className="btn btn-primary">
            <CheckCircle2 size={17} />
            {expense ? "Save changes" : "Record expense"}
          </button>
        </footer>
      </form>
    </OpsDialog>
  );
}

/* ==================== MAIN EXPENSES PAGE ==================== */

export default function Expenses() {
  const data = useGymData();
  const today = useGymToday();

  const [month, setMonth] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const [editor, setEditor] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  if (!data || !today) {
    return <OpsLoading />;
  }

  const currentMonth = today.slice(0, 7);
  const selectedMonth = month || currentMonth;

  const records = getExpenseRecords(
    data,
    today,
    selectedMonth
  );

  const categories = records.breakdown.map(
    (item) => item.name
  );

  const visible = records.expenses.filter((expense) => {
    const name = isSalaryExpense(expense)
      ? "Salary"
      : expense.category || "Other";

    const matchesSearch = [
      expense.title,
      name,
      expense.method,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase());

    return (
      matchesSearch &&
      (
        category === "all" ||
        name.toLowerCase() === category.toLowerCase()
      )
    );
  });

  const selectedExpense = data.expenses.find(
    (item) => item.id === editor?.id
  );

  function handleDelete(expense) {
    if (
      !window.confirm(
        `Delete "${expense.title}"? This changes your financial totals.`
      )
    ) {
      return;
    }

    setError("");

    try {
      deleteExpense(expense.id);
      setNotice("Manual expense removed.");
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <main className="gym-operations page-container">
      <OpsHeader
        eyebrow="OPERATING FINANCES"
        title="Expenses"
        description="Monitor your gym's operating costs and cash flow."
      >
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setEditor({ type: "create" })}
        >
          <Plus size={19} />
          Add expense
        </button>
      </OpsHeader>

      <section className="gym-ops-toolbar">
        <OpsMonth
          value={selectedMonth}
          max={currentMonth}
          onChange={(value) => {
            setMonth(value);
            setCategory("all");
          }}
        />
      </section>

      <section className="gym-ops-stats">
        <OpsStat
          label="Monthly collection"
          value={formatMoney(records.collection)}
          icon={Wallet}
        />

        <OpsStat
          label="Monthly expenses"
          value={formatMoney(records.totalExpenses)}
          icon={Banknote}
          tone="orange"
        />

        <OpsStat
          label="Salary expenses"
          value={formatMoney(records.salaryExpenses)}
          icon={Users}
          tone="purple"
        />

        <OpsStat
          label="Cash surplus"
          value={formatMoney(records.cashSurplus)}
          icon={TrendingUp}
          tone={
            records.cashSurplus >= 0
              ? "green"
              : "red"
          }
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
            <h2>Expense breakdown</h2>
            <p>Operating costs by category.</p>
          </div>
        </header>

        {!records.breakdown.length ? (
          <OpsEmpty
            title="No expenses recorded"
            description="Add an expense to view your cost breakdown."
          />
        ) : (
          <div className="gym-ops-breakdown">
            {records.breakdown.map((item) => (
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
                  max={Math.max(1, records.totalExpenses)}
                  aria-label={`${item.name} expense share`}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="gym-ops-panel">
        <header className="gym-ops-panel-header">
          <div>
            <h2>Expense history</h2>
            <p>{visible.length} matching records</p>
          </div>

          <Link href="/salaries" className="btn btn-secondary">
            Manage salaries
          </Link>
        </header>

        <div className="gym-ops-toolbar">
          <div className="search-box">
            <Search size={18} />

            <input
              type="search"
              aria-label="Search expenses"
              placeholder="Search expenses..."
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
            />
          </div>

          <select
            className="form-select"
            value={category}
            aria-label="Expense category"
            onChange={(event) =>
              setCategory(event.target.value)
            }
          >
            <option value="all">All categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {!visible.length ? (
          <OpsEmpty
            title="No matching expenses"
            description="Try another month or filter."
          />
        ) : (
          <div className="gym-ops-list">
            {visible.map((expense) => (
              <article
                className="gym-ops-row"
                key={expense.id}
              >
                <div className="gym-ops-identity">
                  <div className="gym-ops-avatar">
                    <Banknote size={20} />
                  </div>

                  <div>
                    <strong>{expense.title}</strong>
                    <span>{expense.category}</span>
                  </div>
                </div>

                <div className="gym-ops-cell">
                  <span>Expense date</span>
                  <strong>{formatDate(expense.date)}</strong>
                  <span>{expense.method || "Not recorded"}</span>
                </div>

                <div className="gym-ops-cell">
                  <span>Amount spent</span>

                  <strong className="gym-ops-warning">
                    {formatMoney(expense.amount)}
                  </strong>
                </div>

                <div className="gym-ops-row-actions">
                  {isSalaryExpense(expense) ? (
                    <span className="gym-ops-locked">
                      <Lock size={15} />
                      Payroll
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Edit ${expense.title}`}
                        onClick={() =>
                          setEditor({
                            type: "edit",
                            id: expense.id,
                          })
                        }
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        className="icon-btn gym-ops-delete"
                        aria-label={`Delete ${expense.title}`}
                        onClick={() => handleDelete(expense)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {editor && (
        <ExpenseForm
          key={editor.id || "new"}
          expense={selectedExpense}
          today={today}
          onClose={() => setEditor(null)}
          onSuccess={setNotice}
        />
      )}
    </main>
  );
}