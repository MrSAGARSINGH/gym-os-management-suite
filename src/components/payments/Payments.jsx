
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Wallet,
  IndianRupee,
  CalendarDays,
  Clock,
  Search,
  Download,
  CreditCard,
  CheckCircle2,
  X,
  Receipt,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useGymData } from "@/store/useGymStore";

import {
  formatMoney,
  formatDate,
} from "@/lib/gym";

import {
  PAYMENT_METHODS,
  rupeesToPaise,
} from "@/lib/members";

import { useGymToday } from "@/lib/memberships";

import {
  getFinanceRecords,
  collectPayment,
} from "@/lib/payments";

import { downloadReceipt } from "@/lib/invoicePdf";

const PAGE_SIZE = 10;

/* ==================== SHARED COMPONENTS ==================== */

export function FinanceStat({
  label,
  value,
  icon: Icon,
  tone = "blue",
}) {
  return (
    <article className={`gym-fin-stat tone-${tone}`}>
      <div className="gym-fin-icon">
        <Icon size={21} strokeWidth={1.8} />
      </div>

      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

export function FinancePagination({
  total,
  page,
  onChange,
}) {
  const pages = Math.max(
    1,
    Math.ceil(total / PAGE_SIZE)
  );

  return (
    <div className="gym-fin-pagination">
      <span>{total} records</span>

      <div>
        <button
          type="button"
          className="icon-btn"
          disabled={page <= 1}
          aria-label="Previous page"
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft size={18} />
        </button>

        <span>{page} / {pages}</span>

        <button
          type="button"
          className="icon-btn"
          disabled={page >= pages}
          aria-label="Next page"
          onClick={() => onChange(page + 1)}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

export function FinanceIdentity({
  name,
  description,
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <div className="gym-fin-identity">
      <div className="gym-fin-avatar">
        {initials}
      </div>

      <div>
        <strong>{name}</strong>
        <span>{description}</span>
      </div>
    </div>
  );
}

export function FinanceStatus({ status }) {
  const labels = {
    paid: "Paid",
    partial: "Partial",
    unpaid: "Unpaid",
  };

  const classes = {
    paid: "status-paid",
    partial: "status-pending",
    unpaid: "status-unpaid",
  };

  return (
    <span
      className={`status-badge ${classes[status] || ""}`}
    >
      {labels[status] || status}
    </span>
  );
}

/* ==================== PAYMENT DIALOG ==================== */

function CollectDialog({
  invoice,
  onClose,
  onSuccess,
}) {
  const dialogRef = useRef(null);
  const submittingRef = useRef(false);

  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("UPI");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  let received = 0;

  try {
    received = rupeesToPaise(amount || "0");
  } catch {
    received = 0;
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (submittingRef.current) return;

    submittingRef.current = true;
    setError("");

    try {
      const payment = collectPayment({
        membershipId: invoice.id,
        amount,
        method,
        reference,
      });

      onSuccess(payment);
      onClose();
    } catch (error) {
      submittingRef.current = false;
      setError(error.message || "Unable to record payment.");
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="gym-fin-dialog"
      aria-labelledby="gym-collect-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="gym-fin-dialog-heading">
        <div>
          <h2 id="gym-collect-title">
            Collect payment
          </h2>

          <p>Record a received membership payment.</p>
        </div>

        <button
          type="button"
          className="icon-btn"
          aria-label="Close payment form"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </header>

      <div className="gym-fin-dialog-person">
        <FinanceIdentity
          name={invoice.memberName}
          description={`${invoice.memberId} · ${invoice.planName}`}
        />

        <span>
          {formatDate(invoice.startDate)}
          {" — "}
          {formatDate(invoice.endDate)}
        </span>
      </div>

      <form
        className="gym-fin-form"
        onSubmit={handleSubmit}
      >
        <div className="gym-fin-balance">
          <span>Outstanding balance</span>

          <strong>
            {formatMoney(invoice.balance)}
          </strong>
        </div>

        <label className="form-group">
          <span className="form-label">
            Amount received (₹)
          </span>

          <input
            type="number"
            inputMode="decimal"
            className="form-input"
            min="0.01"
            max={invoice.balance / 100}
            step="0.01"
            required
            value={amount}
            placeholder="Enter received amount"
            onChange={(event) => {
              setAmount(event.target.value);
              setError("");
            }}
          />
        </label>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() =>
            setAmount(String(invoice.balance / 100))
          }
        >
          Use full outstanding amount
        </button>

        <label className="form-group">
          <span className="form-label">
            Payment method
          </span>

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

        <label className="form-group">
          <span className="form-label">
            Transaction reference (optional)
          </span>

          <input
            className="form-input"
            maxLength={80}
            value={reference}
            placeholder="UPI reference or receipt reference"
            onChange={(event) => {
              setReference(event.target.value);
              setError("");
            }}
          />
        </label>

        <div className="gym-fin-summary">
          <div>
            <span>Membership fee</span>
            <strong>{formatMoney(invoice.fee)}</strong>
          </div>

          <div>
            <span>Previously received</span>
            <strong>{formatMoney(invoice.paid)}</strong>
          </div>

          <div>
            <span>New payment</span>
            <strong>{formatMoney(received)}</strong>
          </div>

          <div>
            <span>Remaining balance</span>

            <strong>
              {formatMoney(
                Math.max(0, invoice.balance - received)
              )}
            </strong>
          </div>
        </div>

        <label className="gym-fin-confirm">
          <input type="checkbox" required />

          <span>
            I confirm that this amount has actually been
            received from the member.
          </span>
        </label>

        {error && (
          <div className="gym-fin-error" role="alert">
            {error}
          </div>
        )}

        <footer className="gym-fin-form-actions">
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
            disabled={invoice.balance <= 0}
          >
            <CheckCircle2 size={17} />
            Record payment
          </button>
        </footer>
      </form>
    </dialog>
  );
}

/* ==================== MAIN PAYMENTS PAGE ==================== */

export default function Payments() {
  const data = useGymData();
  const today = useGymToday();

  const [tab, setTab] = useState("outstanding");
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState("all");
  const [method, setMethod] = useState("all");
  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] = useState(null);
  const [lastPayment, setLastPayment] = useState(null);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  async function handleDownload(payment) {
    if (downloading) return;

    setDownloading(true);
    setError("");

    try {
      await downloadReceipt(payment);
    } catch {
      setError("Unable to generate receipt. Please retry.");
    } finally {
      setDownloading(false);
    }
  }

  function changeTab(value) {
    setTab(value);
    setPage(1);
    setQuery("");
  }

  if (!data || !today) {
    return (
      <main className="gym-finance" aria-busy="true">
        <p role="status">Loading payments...</p>
        <div className="skeleton gym-fin-loading" />
      </main>
    );
  }

  const records = getFinanceRecords(data, today);

  const selected = records.invoices.find(
    (invoice) => invoice.id === selectedId
  );

  const source =
    tab === "outstanding"
      ? records.outstanding
      : records.transactions;

  const filtered = source.filter((item) => {
    const searchable = [
      item.memberName,
      item.memberId,
      item.planName,
      item.reference,
      item.id,
    ]
      .join(" ")
      .toLowerCase();

    if (
      !searchable.includes(query.trim().toLowerCase())
    ) {
      return false;
    }

    if (tab === "outstanding") return true;

    if (method !== "all" && item.method !== method) {
      return false;
    }

    if (period === "today") {
      return item.date === today;
    }

    if (period === "month") {
      return item.date.startsWith(today.slice(0, 7));
    }

    return true;
  });

  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  );

  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <main className="gym-finance page-container">
      <section className="gym-fin-heading">
        <div>
          <span className="gym-fin-eyebrow">
            FINANCIAL MANAGEMENT
          </span>

          <h1>Payments</h1>

          <p>
            Manage fee collection and outstanding balances.
          </p>
        </div>
      </section>

      <section className="gym-fin-stats">
        <FinanceStat
          label="Today's collection"
          value={formatMoney(records.dailyCollection)}
          icon={Wallet}
        />

        <FinanceStat
          label="Monthly collection"
          value={formatMoney(records.monthlyCollection)}
          icon={CalendarDays}
          tone="green"
        />

        <FinanceStat
          label="Outstanding fees"
          value={formatMoney(records.pendingFees)}
          icon={IndianRupee}
          tone="orange"
        />

        <FinanceStat
          label="Pending memberships"
          value={records.outstanding.length}
          icon={Clock}
          tone="purple"
        />
      </section>

      {lastPayment && (
        <div className="gym-fin-success" role="status">
          <CheckCircle2 size={22} />

          <div>
            <strong>Payment recorded successfully</strong>

            <span>
              {formatMoney(lastPayment.amount)}
              {" · "}
              {lastPayment.memberName}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            disabled={downloading}
            onClick={() => handleDownload(lastPayment)}
          >
            <Download size={16} />
            Receipt
          </button>

          <button
            type="button"
            className="icon-btn"
            aria-label="Dismiss success message"
            onClick={() => setLastPayment(null)}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="gym-fin-error" role="alert">
          {error}
        </div>
      )}

      <section className="gym-fin-panel">
        <div
          className="gym-fin-tabs"
          aria-label="Payment record views"
        >
          <button
            type="button"
            aria-pressed={tab === "outstanding"}
            className={tab === "outstanding" ? "is-active" : ""}
            onClick={() => changeTab("outstanding")}
          >
            <Clock size={17} />
            Outstanding fees
          </button>

          <button
            type="button"
            aria-pressed={tab === "history"}
            className={tab === "history" ? "is-active" : ""}
            onClick={() => changeTab("history")}
          >
            <Receipt size={17} />
            Transaction history
          </button>
        </div>

        <div className="gym-fin-toolbar">
          <div className="search-box">
            <Search size={18} />

            <input
              type="search"
              aria-label="Search payment records"
              placeholder="Search name, member ID or reference..."
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </div>

          {tab === "history" && (
            <>
              <select
                className="form-select"
                aria-label="Payment date range"
                value={period}
                onChange={(event) => {
                  setPeriod(event.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All dates</option>
                <option value="today">Today</option>
                <option value="month">This month</option>
              </select>

              <select
                className="form-select"
                aria-label="Payment method filter"
                value={method}
                onChange={(event) => {
                  setMethod(event.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All methods</option>

                {PAYMENT_METHODS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>

        {!visible.length ? (
          <div className="empty-state">
            <CreditCard size={40} />
            <h3>No payment records found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          <div className="gym-fin-list">
            {visible.map((item) => (
              <article
                className="gym-fin-row"
                key={item.id}
              >
                <FinanceIdentity
                  name={item.memberName}
                  description={`${item.memberId} · ${item.planName}`}
                />

                {tab === "outstanding" ? (
                  <>
                    <div className="gym-fin-cell">
                      <span>Membership period</span>

                      <strong>
                        {formatDate(item.startDate)}
                        {" — "}
                        {formatDate(item.endDate)}
                      </strong>

                      {item.scheduled && (
                        <span>Advance renewal</span>
                      )}
                    </div>

                    <div className="gym-fin-cell">
                      <span>Outstanding</span>

                      <strong className="gym-fin-warning">
                        {formatMoney(item.balance)}
                      </strong>

                      <FinanceStatus status={item.status} />
                    </div>

                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setSelectedId(item.id)}
                    >
                      <Wallet size={16} />
                      Collect
                    </button>
                  </>
                ) : (
                  <>
                    <div className="gym-fin-cell">
                      <span>Payment date</span>
                      <strong>{formatDate(item.date)}</strong>
                      <span>{item.method}</span>
                    </div>

                    <div className="gym-fin-cell">
                      <span>Received amount</span>

                      <strong className="gym-fin-green">
                        {formatMoney(item.amount)}
                      </strong>
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={downloading}
                      onClick={() => handleDownload(item)}
                    >
                      <Download size={16} />
                      Receipt
                    </button>
                  </>
                )}
              </article>
            ))}
          </div>
        )}

        <FinancePagination
          total={filtered.length}
          page={currentPage}
          onChange={setPage}
        />
      </section>

      {selected && (
        <CollectDialog
          key={selected.id}
          invoice={selected}
          onClose={() => setSelectedId(null)}
          onSuccess={(payment) => {
            setLastPayment(payment);
            setPage(1);
          }}
        />
      )}
    </main>
  );
}
