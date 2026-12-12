
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import Link from "next/link";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  Users,
  UserCheck,
  UserX,
  Wallet,
  Plus,
  Search,
  Eye,
  Pencil,
  X,
  Archive,
  ArchiveRestore,
  CheckCircle2,
  CalendarDays,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  Receipt,
  SearchX,
} from "lucide-react";

import { useGymData } from "@/store/useGymStore";

import {
  getToday,
  addMonths,
  formatDate,
  formatMoney,
} from "@/lib/gym";

import {
  PAYMENT_METHODS,
  rupeesToPaise,
  getMemberRecords,
  addMember,
  updateMember,
  archiveMember,
  restoreMember,
} from "@/lib/members";

const PAGE_SIZE = 10;

const FILTERS = [
  ["all", "All members"],
  ["active", "Active"],
  ["expiring", "Expiring soon"],
  ["expired", "Expired"],
  ["inactive", "Inactive"],
  ["archived", "Archived"],
];

const STATUS_LABELS = {
  active: "Active",
  expiring: "Expiring",
  expired: "Expired",
  inactive: "Inactive",
  archived: "Archived",
};

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

/* ==================== MEMBER STATUS ==================== */

function MemberStatus({ status }) {
  return (
    <span
      className={`status-badge status-${
        status === "archived" ? "inactive" : status
      }`}
    >
      {STATUS_LABELS[status] || "Inactive"}
    </span>
  );
}

/* ==================== SUMMARY CARD ==================== */

function SummaryCard({
  title,
  value,
  icon: Icon,
  tone,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`gym-member-stat tone-${tone}`}
    >
      <div className="gym-member-stat-icon">
        <Icon size={21} strokeWidth={1.8} />
      </div>

      <span>{title}</span>
      <strong>{value}</strong>
    </button>
  );
}

/* ==================== NATIVE DIALOG ==================== */

function MemberDialog({ title, subtitle, onClose, children }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="gym-member-dialog"
      aria-labelledby="gym-member-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="gym-member-dialog-header">
        <div>
          <h2 id="gym-member-dialog-title">
            {title}
          </h2>

          <p>{subtitle}</p>
        </div>

        <button
          type="button"
          className="icon-btn"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>

      {children}
    </dialog>
  );
}

/* ==================== ADD / EDIT FORM ==================== */

function MemberForm({
  member,
  plans,
  today,
  onClose,
  onSuccess,
}) {
  const editing = Boolean(member);

  const availablePlans = plans.filter(
    (plan) => plan.active
  );

  const [form, setForm] = useState(() => ({
    name: member?.name || "",
    phone: member?.phone || "",
    email: member?.email || "",
    planId: availablePlans[0]?.id || "",
    startDate: today,
    amount: availablePlans[0]
      ? String(availablePlans[0].price / 100)
      : "0",
    method: "UPI",
  }));

  const [error, setError] = useState("");

  const selectedPlan = availablePlans.find(
    (plan) => plan.id === form.planId
  );

  let expiryDate = "—";

  if (selectedPlan && form.startDate) {
    try {
      expiryDate = formatDate(
        addMonths(
          form.startDate,
          selectedPlan.durationMonths
        )
      );
    } catch {
      expiryDate = "—";
    }
  }

  let paidAmount = 0;

  try {
    paidAmount = rupeesToPaise(form.amount || "0");
  } catch {
    paidAmount = 0;
  }

  const pendingAmount = Math.max(
    0,
    (selectedPlan?.price || 0) - paidAmount
  );

  function updateField(key, value) {
    setError("");

    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function changePlan(planId) {
    const plan = availablePlans.find(
      (item) => item.id === planId
    );

    setError("");

    setForm((previous) => ({
      ...previous,
      planId,
      amount: plan
        ? String(plan.price / 100)
        : "0",
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      if (editing) {
        updateMember(member.id, form);
        onSuccess("Member details updated.");
      } else {
        const id = addMember(form);

        onSuccess(
          `Member ${id} registered successfully.`
        );
      }

      onClose();
    } catch (error) {
      setError(error.message || "Unable to save member.");
    }
  }

  return (
    <MemberDialog
      title={editing ? "Edit member" : "Register new member"}
      subtitle={
        editing
          ? "Update personal information"
          : "Create a membership and record the initial payment"
      }
      onClose={onClose}
    >
      <form
        className="gym-member-form"
        onSubmit={handleSubmit}
      >
        <div className="gym-member-form-section">
          <h3>Personal information</h3>

          <div className="form-grid">
            <label className="form-group">
              <span className="form-label">
                Full name *
              </span>

              <input
                className="form-input"
                value={form.name}
                onChange={(event) =>
                  updateField("name", event.target.value)
                }
                placeholder="Enter full name"
                minLength={2}
                maxLength={80}
                required
                autoComplete="off"
              />
            </label>

            <label className="form-group">
              <span className="form-label">
                Mobile number {!editing && "*"}
              </span>

              <input
                type="tel"
                className="form-input"
                value={form.phone}
                onChange={(event) =>
                  updateField("phone", event.target.value)
                }
                placeholder="10-digit mobile number"
                maxLength={16}
                required={!editing}
                autoComplete="off"
              />
            </label>

            <label className="form-group gym-member-full-field">
              <span className="form-label">
                Email address
              </span>

              <input
                type="email"
                className="form-input"
                value={form.email}
                onChange={(event) =>
                  updateField("email", event.target.value)
                }
                placeholder="Optional email address"
                maxLength={254}
                autoComplete="off"
              />
            </label>
          </div>
        </div>

        {!editing && (
          <>
            <div className="gym-member-form-section">
              <h3>Membership details</h3>

              <div className="form-grid">
                <label className="form-group">
                  <span className="form-label">
                    Membership plan *
                  </span>

                  <select
                    className="form-select"
                    value={form.planId}
                    onChange={(event) =>
                      changePlan(event.target.value)
                    }
                    required
                  >
                    {!availablePlans.length && (
                      <option value="">
                        No active plans
                      </option>
                    )}

                    {availablePlans.map((plan) => (
                      <option
                        key={plan.id}
                        value={plan.id}
                      >
                        {plan.name} — {formatMoney(plan.price)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="form-group">
                  <span className="form-label">
                    Joining date *
                  </span>

                  <input
                    type="date"
                    className="form-input"
                    value={form.startDate}
                    max={today}
                    onChange={(event) =>
                      updateField(
                        "startDate",
                        event.target.value
                      )
                    }
                    required
                  />
                </label>
              </div>

              <div className="gym-member-expiry-preview">
                <CalendarDays size={19} />

                <div>
                  <span>Calculated expiry date</span>
                  <strong>{expiryDate}</strong>
                </div>
              </div>
            </div>

            <div className="gym-member-form-section">
              <h3>Initial payment</h3>

              <div className="form-grid">
                <label className="form-group">
                  <span className="form-label">
                    Amount received (₹)
                  </span>

                  <input
                    type="number"
                    inputMode="decimal"
                    className="form-input"
                    min="0"
                    step="0.01"
                    max={
                      selectedPlan
                        ? selectedPlan.price / 100
                        : 0
                    }
                    value={form.amount}
                    onChange={(event) =>
                      updateField(
                        "amount",
                        event.target.value
                      )
                    }
                    required
                  />
                </label>

                <label className="form-group">
                  <span className="form-label">
                    Payment method
                  </span>

                  <select
                    className="form-select"
                    value={form.method}
                    onChange={(event) =>
                      updateField("method", event.target.value)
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

              <div className="gym-member-fee-summary">
                <div>
                  <span>Total membership fee</span>
                  <strong>
                    {formatMoney(selectedPlan?.price || 0)}
                  </strong>
                </div>

                <div>
                  <span>Amount received</span>
                  <strong className="text-success">
                    {formatMoney(paidAmount)}
                  </strong>
                </div>

                <div>
                  <span>Outstanding balance</span>
                  <strong className="text-warning">
                    {formatMoney(pendingAmount)}
                  </strong>
                </div>
              </div>
            </div>
          </>
        )}

        {error && (
          <div className="gym-member-error" role="alert">
            {error}
          </div>
        )}

        <div className="gym-member-dialog-footer">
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
            disabled={!editing && !availablePlans.length}
          >
            <CheckCircle2 size={17} />

            {editing ? "Save changes" : "Register member"}
          </button>
        </div>
      </form>
    </MemberDialog>
  );
}

/* ==================== MEMBER PROFILE ==================== */

function MemberProfile({
  member,
  plans,
  onClose,
  onEdit,
  onSuccess,
}) {
  const [error, setError] = useState("");
  const [confirmArchive, setConfirmArchive] = useState(false);

  function handleArchive() {
    try {
      if (member.archivedAt) {
        restoreMember(member.id);
        onSuccess("Member restored successfully.");
      } else {
        archiveMember(member.id);
        onSuccess("Member archived successfully.");
      }

      onClose();
    } catch (error) {
      setError(error.message);
      setConfirmArchive(false);
    }
  }

  return (
    <MemberDialog
      title="Member profile"
      subtitle={member.id}
      onClose={onClose}
    >
      <div className="gym-member-profile-body">
        <div className="gym-member-profile-hero">
          <div className="gym-member-profile-avatar">
            {getInitials(member.name)}
          </div>

          <div>
            <h2>{member.name}</h2>
            <MemberStatus status={member.status} />
          </div>

          <button
            type="button"
            className="icon-btn"
            aria-label="Edit member details"
            onClick={onEdit}
          >
            <Pencil size={18} />
          </button>
        </div>

        <div className="gym-member-profile-info">
          <div>
            <Phone size={17} />
            <span>Mobile</span>
            <strong>{member.phone || "Not provided"}</strong>
          </div>

          <div>
            <Mail size={17} />
            <span>Email</span>
            <strong>{member.email || "Not provided"}</strong>
          </div>

          <div>
            <CalendarDays size={17} />
            <span>Joined</span>
            <strong>{formatDate(member.joinedAt)}</strong>
          </div>

          <div>
            <Wallet size={17} />
            <span>Outstanding fees</span>
            <strong className="text-warning">
              {formatMoney(member.pending)}
            </strong>
          </div>
        </div>

        <section className="gym-member-history">
          <h3>Membership history</h3>

          {!member.memberships.length && (
            <p>No membership records.</p>
          )}

          {member.memberships.map((membership) => (
            <div
              className="gym-member-history-row"
              key={membership.id}
            >
              <div>
                <strong>
                  {plans.find(
                    (plan) => plan.id === membership.planId
                  )?.name || "Membership"}
                </strong>

                <span>
                  {formatDate(membership.startDate)}
                  {" — "}
                  {formatDate(membership.endDate)}
                </span>
              </div>

              <strong>{formatMoney(membership.fee)}</strong>
            </div>
          ))}
        </section>

        <section className="gym-member-history">
          <h3>Payment history</h3>

          {!member.payments.length && (
            <p>No payments recorded.</p>
          )}

          {member.payments.map((payment) => (
            <div
              className="gym-member-history-row"
              key={payment.id}
            >
              <Receipt size={18} />

              <div>
                <strong>{payment.method}</strong>
                <span>{formatDate(payment.date)}</span>
              </div>

              <strong className="text-success">
                {formatMoney(payment.amount)}
              </strong>
            </div>
          ))}
        </section>

        {error && (
          <div className="gym-member-error" role="alert">
            {error}
          </div>
        )}

        {confirmArchive && (
          <div className="gym-member-archive-confirm">
            <p>
              Archive this member? Membership and financial
              history will be preserved.
            </p>

            <button
              type="button"
              className="btn btn-danger"
              onClick={handleArchive}
            >
              Confirm archive
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setConfirmArchive(false)}
            >
              Cancel
            </button>
          </div>
        )}

        <div className="gym-member-dialog-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
          >
            Close
          </button>

          {member.archivedAt ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleArchive}
            >
              <ArchiveRestore size={17} />
              Restore member
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmArchive(true)}
            >
              <Archive size={17} />
              Archive member
            </button>
          )}
        </div>
      </div>
    </MemberDialog>
  );
}

/* ==================== MAIN MEMBERS PAGE ==================== */

export default function Members() {
  const data = useGymData();

  const router = useRouter();
  const searchParams = useSearchParams();

  const [today, setToday] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");

  const creating = searchParams.get("new") === "1";

  useEffect(() => {
    const updateDate = () => setToday(getToday());

    updateDate();

    const timer = window.setInterval(updateDate, 60000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(
      () => setNotice(""),
      4000
    );

    return () => window.clearTimeout(timer);
  }, [notice]);

  function closeDialog() {
    setDialog(null);

    if (creating) {
      router.replace("/members", { scroll: false });
    }
  }

  function selectFilter(value) {
    setFilter(value);
    setPage(1);
  }

  if (!data || !today) {
    return (
      <main className="gym-members" aria-busy="true">
        <p role="status">Loading member records...</p>

        <div className="skeleton gym-members-loading" />
      </main>
    );
  }

  const records = getMemberRecords(data, today);

  const visibleRecords = records.filter(
    (member) => !member.archivedAt
  );

  const activeCount = visibleRecords.filter(
    (member) => member.actualStatus === "active"
  ).length;

  const expiredCount = visibleRecords.filter(
    (member) => member.status === "expired"
  ).length;

  const pendingFees = records.reduce(
    (sum, member) => sum + member.pending,
    0
  );

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = records.filter((member) => {
    const searchableText = [
      member.name,
      member.id,
      member.phone,
      member.email,
      member.planName,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(
      normalizedQuery
    );

    let matchesStatus;

    if (filter === "all") {
      matchesStatus = !member.archivedAt;
    } else if (filter === "active") {
      matchesStatus =
        !member.archivedAt &&
        member.actualStatus === "active";
    } else {
      matchesStatus = member.status === filter;
    }

    return matchesSearch && matchesStatus;
  });

  const pageCount = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, pageCount);

  const pageMembers = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const selectedMember = records.find(
    (member) => member.id === dialog?.memberId
  );

  function showNotice(message) {
    setNotice(message);
  }

  return (
    <main className="gym-members page-container">
      {/* Page heading */}

      <section className="gym-members-heading">
        <div>
          <span className="gym-members-eyebrow">
            MEMBER MANAGEMENT
          </span>

          <h1>Members</h1>

          <p>
            Manage memberships, personal details and fee records.
          </p>
        </div>

        <Link
          href="/members?new=1"
          scroll={false}
          className="btn btn-primary"
        >
          <Plus size={19} />
          Add member
        </Link>
      </section>

      {/* Summary cards */}

      <section
        className="gym-member-stats"
        aria-label="Member statistics"
      >
        <SummaryCard
          title="Total members"
          value={visibleRecords.length}
          icon={Users}
          tone="blue"
          onClick={() => selectFilter("all")}
        />

        <SummaryCard
          title="Active members"
          value={activeCount}
          icon={UserCheck}
          tone="green"
          onClick={() => selectFilter("active")}
        />

        <SummaryCard
          title="Expired memberships"
          value={expiredCount}
          icon={UserX}
          tone="red"
          onClick={() => selectFilter("expired")}
        />

        <Link
          href="/payments"
          className="gym-member-stat tone-orange"
        >
          <div className="gym-member-stat-icon">
            <Wallet size={21} />
          </div>

          <span>Pending fees</span>
          <strong>{formatMoney(pendingFees)}</strong>
        </Link>
      </section>

      {/* Member directory */}

      <section className="gym-member-directory">
        <div className="gym-member-directory-heading">
          <div>
            <h2>Member directory</h2>

            <p>
              {filtered.length} matching member records
            </p>
          </div>
        </div>

        <div className="gym-member-toolbar">
          <div className="search-box">
            <Search size={18} />

            <input
              type="search"
              value={query}
              placeholder="Search name, ID or mobile..."
              aria-label="Search members"
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />

            {query && (
              <button
                type="button"
                className="gym-member-clear-search"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          <select
            className="form-select"
            value={filter}
            aria-label="Filter members by status"
            onChange={(event) =>
              selectFilter(event.target.value)
            }
          >
            {FILTERS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {pageMembers.length === 0 ? (
          <div className="empty-state">
            <SearchX size={40} />

            <h3>No members found</h3>

            <p>Try changing your search or filters.</p>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setQuery("");
                selectFilter("all");
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop table */}

            <div className="gym-member-table-wrap">
              <table className="data-table gym-member-table">
                <thead>
                  <tr>
                    <th scope="col">Member</th>
                    <th scope="col">Membership</th>
                    <th scope="col">Expiry date</th>
                    <th scope="col">Pending fees</th>
                    <th scope="col">Status</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {pageMembers.map((member) => (
                    <tr key={member.id}>
                      <td>
                        <div className="gym-member-identity">
                          <div className="gym-member-avatar">
                            {getInitials(member.name)}
                          </div>

                          <div>
                            <strong>{member.name}</strong>

                            <span>
                              {member.id}
                              {member.phone
                                ? ` · ${member.phone}`
                                : ""}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>{member.planName}</td>

                      <td>
                        {formatDate(
                          member.membership?.endDate
                        )}
                      </td>

                      <td>
                        <strong
                          className={
                            member.pending
                              ? "text-warning"
                              : "text-success"
                          }
                        >
                          {formatMoney(member.pending)}
                        </strong>
                      </td>

                      <td>
                        <MemberStatus status={member.status} />
                      </td>

                      <td>
                        <div className="gym-member-actions">
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`View ${member.name}`}
                            title="View profile"
                            onClick={() =>
                              setDialog({
                                type: "view",
                                memberId: member.id,
                              })
                            }
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`Edit ${member.name}`}
                            title="Edit member"
                            onClick={() =>
                              setDialog({
                                type: "edit",
                                memberId: member.id,
                              })
                            }
                          >
                            <Pencil size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}

            <div className="gym-member-mobile-list">
              {pageMembers.map((member) => (
                <article
                  key={member.id}
                  className="gym-member-mobile-card"
                >
                  <div className="gym-member-mobile-top">
                    <div className="gym-member-identity">
                      <div className="gym-member-avatar">
                        {getInitials(member.name)}
                      </div>

                      <div>
                        <strong>{member.name}</strong>
                        <span>{member.id}</span>
                      </div>
                    </div>

                    <MemberStatus status={member.status} />
                  </div>

                  <div className="gym-member-mobile-details">
                    <div>
                      <span>Membership</span>
                      <strong>{member.planName}</strong>
                    </div>

                    <div>
                      <span>Expiry date</span>
                      <strong>
                        {formatDate(
                          member.membership?.endDate
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>Mobile</span>
                      <strong>{member.phone || "—"}</strong>
                    </div>

                    <div>
                      <span>Pending fees</span>
                      <strong className="text-warning">
                        {formatMoney(member.pending)}
                      </strong>
                    </div>
                  </div>

                  <div className="gym-member-mobile-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() =>
                        setDialog({
                          type: "view",
                          memberId: member.id,
                        })
                      }
                    >
                      <Eye size={17} />
                      View profile
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() =>
                        setDialog({
                          type: "edit",
                          memberId: member.id,
                        })
                      }
                    >
                      <Pencil size={17} />
                      Edit
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}

        <div className="gym-member-pagination">
          <span>
            {filtered.length
              ? (currentPage - 1) * PAGE_SIZE + 1
              : 0}
            {"–"}
            {Math.min(
              currentPage * PAGE_SIZE,
              filtered.length
            )}
            {" of "}
            {filtered.length} members
          </span>

          <div>
            <button
              type="button"
              className="icon-btn"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              <ChevronLeft size={18} />
            </button>

            <span>
              {currentPage} / {pageCount}
            </span>

            <button
              type="button"
              className="icon-btn"
              aria-label="Next page"
              disabled={currentPage === pageCount}
              onClick={() => setPage(currentPage + 1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Add member dialog */}

      {creating && (
        <MemberForm
          key="create-member"
          plans={data.plans}
          today={today}
          onClose={closeDialog}
          onSuccess={showNotice}
        />
      )}

      {/* Edit member dialog */}

      {!creating &&
        dialog?.type === "edit" &&
        selectedMember && (
          <MemberForm
            key={`edit-${selectedMember.id}`}
            member={selectedMember}
            plans={data.plans}
            today={today}
            onClose={closeDialog}
            onSuccess={showNotice}
          />
        )}

      {/* Member profile dialog */}

      {!creating &&
        dialog?.type === "view" &&
        selectedMember && (
          <MemberProfile
            key={`view-${selectedMember.id}`}
            member={selectedMember}
            plans={data.plans}
            onClose={closeDialog}
            onSuccess={showNotice}
            onEdit={() =>
              setDialog({
                type: "edit",
                memberId: selectedMember.id,
              })
            }
          />
        )}

      {/* Success notification */}

      {notice && (
        <div className="gym-member-toast" role="status">
          <CheckCircle2 size={23} />
          <span>{notice}</span>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotice("")}
          >
            <X size={17} />
          </button>
        </div>
      )}
    </main>
  );
}
