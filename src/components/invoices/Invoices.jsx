
"use client";

import { useState } from "react";

import Link from "next/link";

import {
  Receipt,
  CheckCircle2,
  Clock,
  IndianRupee,
  Download,
  Search,
  ArrowRight,
  FileText,
} from "lucide-react";

import { useGymData } from "@/store/useGymStore";

import {
  formatMoney,
  formatDate,
} from "@/lib/gym";

import { useGymToday } from "@/lib/memberships";
import { getFinanceRecords } from "@/lib/payments";
import { downloadInvoice } from "@/lib/invoicePdf";

import {
  FinanceStat,
  FinanceIdentity,
  FinancePagination,
  FinanceStatus,
} from "@/components/payments/Payments";

const PAGE_SIZE = 10;

export default function Invoices() {
  const data = useGymData();
  const today = useGymToday();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  async function handleDownload(invoice) {
    if (downloadingId) return;

    setDownloadingId(invoice.id);
    setError("");

    try {
      await downloadInvoice(invoice);
    } catch {
      setError(
        "Unable to generate invoice. Please retry."
      );
    } finally {
      setDownloadingId(null);
    }
  }

  if (!data || !today) {
    return (
      <main className="gym-finance" aria-busy="true">
        <p role="status">Loading invoices...</p>
        <div className="skeleton gym-fin-loading" />
      </main>
    );
  }

  const records = getFinanceRecords(data, today);

  const invoices = records.invoices;

  const paidInvoices = invoices.filter(
    (invoice) => invoice.status === "paid"
  );

  const pendingInvoices = invoices.filter(
    (invoice) => invoice.balance > 0
  );

  const totalBilled = invoices.reduce(
    (sum, invoice) => sum + invoice.fee,
    0
  );

  const totalReceived = invoices.reduce(
    (sum, invoice) => sum + invoice.paid,
    0
  );

  const filtered = invoices
    .filter((invoice) => {
      const searchable = [
        invoice.memberName,
        invoice.memberId,
        invoice.planName,
        invoice.invoiceId,
      ]
        .join(" ")
        .toLowerCase();

      return (
        searchable.includes(query.trim().toLowerCase()) &&
        (
          filter === "all" ||
          invoice.status === filter
        )
      );
    })
    .sort(
      (a, b) =>
        b.startDate.localeCompare(a.startDate)
    );

  const currentPage = Math.min(
    page,
    Math.max(
      1,
      Math.ceil(filtered.length / PAGE_SIZE)
    )
  );

  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <main className="gym-finance gym-invoices page-container">
      <section className="gym-fin-heading">
        <div>
          <span className="gym-fin-eyebrow">
            BILLING MANAGEMENT
          </span>

          <h1>Invoices</h1>

          <p>
            View membership billing records and download
            financial statements.
          </p>
        </div>

        <Link
          href="/payments"
          className="btn btn-primary"
        >
          Manage payments
          <ArrowRight size={17} />
        </Link>
      </section>

      <section className="gym-fin-stats">
        <FinanceStat
          label="Total invoices"
          value={invoices.length}
          icon={Receipt}
        />

        <FinanceStat
          label="Paid invoices"
          value={paidInvoices.length}
          icon={CheckCircle2}
          tone="green"
        />

        <FinanceStat
          label="Pending invoices"
          value={pendingInvoices.length}
          icon={Clock}
          tone="orange"
        />

        <FinanceStat
          label="Total billed (all time)"
          value={formatMoney(totalBilled)}
          icon={IndianRupee}
          tone="purple"
        />
      </section>

      {/* Overall billing summary */}

      <section className="gym-invoice-summary">
        <div>
          <span className="gym-invoice-summary-label">
            Total amount billed
          </span>

          <strong>{formatMoney(totalBilled)}</strong>

          <span>All membership records</span>
        </div>

        <div>
          <span className="gym-invoice-summary-label">
            Total payments received
          </span>

          <strong className="gym-fin-green">
            {formatMoney(totalReceived)}
          </strong>

          <span>All recorded membership payments</span>
        </div>

        <div>
          <span className="gym-invoice-summary-label">
            Total outstanding
          </span>

          <strong className="gym-fin-warning">
            {formatMoney(records.pendingFees)}
          </strong>

          <span>Remaining membership balances</span>
        </div>
      </section>

      {error && (
        <div className="gym-fin-error" role="alert">
          {error}
        </div>
      )}

      <section className="gym-fin-panel">
        <header className="gym-invoice-panel-heading">
          <div>
            <h2>Membership invoices</h2>

            <p>
              {filtered.length} matching billing records
            </p>
          </div>

          <FileText size={24} />
        </header>

        <div className="gym-fin-toolbar">
          <div className="search-box">
            <Search size={18} />

            <input
              type="search"
              aria-label="Search invoices"
              placeholder="Search member or invoice ID..."
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            className="form-select"
            aria-label="Invoice payment status"
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All invoices</option>
            <option value="paid">Paid</option>
            <option value="partial">Partially paid</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>

        {!visible.length ? (
          <div className="empty-state">
            <Receipt size={40} />

            <h3>No invoices found</h3>

            <p>
              Try changing your search or payment status.
            </p>
          </div>
        ) : (
          <div className="gym-invoice-grid">
            {visible.map((invoice) => (
              <article
                className="gym-invoice-card"
                key={invoice.id}
              >
                <header className="gym-invoice-card-header">
                  <div className="gym-invoice-icon">
                    <Receipt size={21} />
                  </div>

                  <FinanceStatus status={invoice.status} />
                </header>

                <FinanceIdentity
                  name={invoice.memberName}
                  description={invoice.memberId}
                />

                <div className="gym-invoice-reference">
                  <span>Invoice reference</span>

                  <strong title={invoice.invoiceId}>
                    {invoice.invoiceId}
                  </strong>
                </div>

                <div className="gym-invoice-period">
                  <strong>{invoice.planName}</strong>

                  <span>
                    {formatDate(invoice.startDate)}
                    {" — "}
                    {formatDate(invoice.endDate)}
                  </span>

                  {invoice.scheduled && (
                    <span>Advance renewal</span>
                  )}
                </div>

                <div className="gym-invoice-amounts">
                  <div>
                    <span>Total fee</span>
                    <strong>{formatMoney(invoice.fee)}</strong>
                  </div>

                  <div>
                    <span>Received</span>

                    <strong className="gym-fin-green">
                      {formatMoney(invoice.paid)}
                    </strong>
                  </div>

                  <div>
                    <span>Outstanding</span>

                    <strong className="gym-fin-warning">
                      {formatMoney(invoice.balance)}
                    </strong>
                  </div>
                </div>

                <div className="gym-invoice-progress">
                  <span>Payment completion</span>

                  <progress
                    max={Math.max(1, invoice.fee)}
                    value={Math.min(invoice.paid, invoice.fee)}
                    aria-label={`Payment completion for ${invoice.memberName}`}
                  />

                  <strong>
                    {invoice.fee > 0
                      ? Math.min(
                          100,
                          Math.round(
                            invoice.paid / invoice.fee * 100
                          )
                        )
                      : 100}
                    %
                  </strong>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-full"
                  disabled={Boolean(downloadingId)}
                  onClick={() => handleDownload(invoice)}
                >
                  <Download size={17} />

                  {downloadingId === invoice.id
                    ? "Generating PDF..."
                    : "Download invoice"}
                </button>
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

      <p className="gym-invoice-disclaimer">
        Membership invoices are internal fee statements
        generated from existing membership and payment records.
        They are not GST tax invoices.
      </p>
    </main>
  );
}
