
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Users,
  Wallet,
  CreditCard,
  RefreshCw,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  Plus,
  CalendarClock,
  UserX,
  TrendingUp,
  Banknote,
  CheckCircle2,
  Receipt,
  Activity,
  Dumbbell,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import { useGymData } from "@/store/useGymStore";

import {
  getToday,
  formatMoney,
  formatDate,
  getDashboardMetrics,
  getRevenueHistory,
} from "@/lib/gym";

/* ==================== METRIC CARD ==================== */

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "blue",
  href,
}) {
  return (
    <Link
      href={href}
      className={`gym-metric-card gym-tone-${tone}`}
    >
      <div className="gym-metric-top">
        <div className="gym-metric-icon">
          <Icon size={21} strokeWidth={1.8} />
        </div>

        <ArrowUpRight
          className="gym-metric-arrow"
          size={17}
        />
      </div>

      <p className="gym-metric-label">{title}</p>

      <strong className="gym-metric-value">
        {value}
      </strong>

      <span className="gym-metric-description">
        {description}
      </span>
    </Link>
  );
}

/* ==================== REVENUE CHART ==================== */

function RevenueAnalytics({ data, today }) {
  const [months, setMonths] = useState(6);

  const chartData = getRevenueHistory(
    data,
    today,
    months
  );

  const compactCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);

  return (
    <section className="gym-dash-panel gym-revenue-panel">
      <div className="gym-dash-panel-header">
        <div>
          <h2>Revenue analytics</h2>
          <p>Income and operational expenses</p>
        </div>

        <div
          className="gym-chart-switch"
          aria-label="Chart period"
        >
          {[3, 6].map((period) => (
            <button
              key={period}
              type="button"
              aria-pressed={months === period}
              className={
                months === period ? "is-active" : ""
              }
              onClick={() => setMonths(period)}
            >
              {period}M
            </button>
          ))}
        </div>
      </div>

      <div className="gym-chart-legend">
        <span>
          <i className="gym-chart-dot income" />
          Collection
        </span>

        <span>
          <i className="gym-chart-dot expense" />
          Expenses
        </span>
      </div>

      <div className="gym-revenue-chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{
              top: 12,
              right: 12,
              left: 0,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient
                id="gymIncomeGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#007AFF"
                  stopOpacity={0.22}
                />

                <stop
                  offset="100%"
                  stopColor="#007AFF"
                  stopOpacity={0.01}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="var(--border)"
              strokeDasharray="4 5"
            />

            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tickMargin={12}
              tick={{
                fill: "var(--text-muted)",
                fontSize: 11,
              }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={compactCurrency}
              width={48}
              tick={{
                fill: "var(--text-muted)",
                fontSize: 11,
              }}
            />

            <Tooltip
              formatter={(value, name) => [
                formatMoney(Math.round(Number(value) * 100)),
                name === "income"
                  ? "Collection"
                  : "Expenses",
              ]}
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 14,
                boxShadow: "var(--shadow-md)",
                fontSize: 12,
              }}
            />

            <Area
              type="monotone"
              dataKey="income"
              stroke="#007AFF"
              strokeWidth={2.8}
              fill="url(#gymIncomeGradient)"
              isAnimationActive={false}
            />

            <Area
              type="monotone"
              dataKey="expenses"
              stroke="#FF9500"
              strokeWidth={2}
              strokeDasharray="5 5"
              fill="transparent"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="gym-chart-caption">
        Current month includes transactions recorded to date.
      </p>
    </section>
  );
}

/* ==================== MEMBERSHIP OVERVIEW ==================== */

function MembershipOverview({ metrics }) {
  const total = metrics.totalMembers;

  const activePercent = total
    ? (metrics.activeMembers / total) * 100
    : 0;

  const expiredPercent = total
    ? (metrics.expiredMembers / total) * 100
    : 0;

  const segments = [
    {
      label: "Active members",
      value: metrics.activeMembers,
      color: "#007AFF",
    },
    {
      label: "Expired members",
      value: metrics.expiredMembers,
      color: "#FF9500",
    },
    {
      label: "Inactive members",
      value: metrics.inactiveMembers,
      color: "#B8BDC8",
    },
  ];

  return (
    <section className="gym-dash-panel gym-membership-panel">
      <div className="gym-dash-panel-header">
        <div>
          <h2>Membership overview</h2>
          <p>Current member distribution</p>
        </div>

        <Link
          href="/members"
          className="gym-panel-icon-link"
          aria-label="View all members"
        >
          <ArrowUpRight size={18} />
        </Link>
      </div>

      <div
        className="gym-membership-ring"
        style={{
          "--active-end": `${activePercent}%`,
          "--expired-end": `${
            activePercent + expiredPercent
          }%`,
        }}
        aria-hidden="true"
      >
        <div className="gym-membership-ring-center">
          <strong>{total}</strong>
          <span>Total members</span>
        </div>
      </div>

      <div className="gym-membership-legend">
        {segments.map((segment) => (
          <div key={segment.label}>
            <span>
              <i
                style={{
                  backgroundColor: segment.color,
                }}
              />

              {segment.label}
            </span>

            <strong>{segment.value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ==================== ACTION CENTER ==================== */

function ActionCenter({ metrics }) {
  const actions = [
    {
      title: "Pending payments",
      description: `${formatMoney(
        metrics.pendingFees
      )} outstanding`,
      icon: Wallet,
      tone: "orange",
      href: "/payments",
    },
    {
      title: "Upcoming renewals",
      description: `${metrics.renewals.length} in next 7 days`,
      icon: CalendarClock,
      tone: "blue",
      href: "/renewals",
    },
    {
      title: "Expired memberships",
      description: `${metrics.expiredMembers} expired members`,
      icon: UserX,
      tone: "red",
      href: "/renewals",
    },
  ];

  return (
    <section className="gym-dash-panel">
      <div className="gym-dash-panel-header">
        <div>
          <h2>Action center</h2>
          <p>Important tasks that need attention</p>
        </div>

        <Activity size={20} />
      </div>

      <div className="gym-action-list">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              href={action.href}
              key={action.title}
              className={`gym-action-item gym-tone-${action.tone}`}
            >
              <div className="gym-action-icon">
                <Icon size={20} strokeWidth={1.8} />
              </div>

              <div className="gym-action-text">
                <strong>{action.title}</strong>
                <span>{action.description}</span>
              </div>

              <ArrowRight size={17} />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/* ==================== RECENT PAYMENTS ==================== */

function RecentPayments({ data, today }) {
  const memberMap = new Map(
    data.members.map((member) => [
      member.id,
      member,
    ])
  );

  const recentPayments = [...data.payments]
    .filter((payment) => payment.date <= today)
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        b.id.localeCompare(a.id)
    )
    .slice(0, 5);

  return (
    <section className="gym-dash-panel">
      <div className="gym-dash-panel-header">
        <div>
          <h2>Recent payments</h2>
          <p>Latest membership transactions</p>
        </div>

        <Link
          href="/payments"
          className="gym-dash-text-link"
        >
          View all
          <ArrowRight size={14} />
        </Link>
      </div>

      {recentPayments.length === 0 ? (
        <div className="gym-dash-empty">
          <Receipt size={28} />
          <p>No payments recorded yet.</p>
        </div>
      ) : (
        <ul className="gym-recent-payments">
          {recentPayments.map((payment) => {
            const member = memberMap.get(
              payment.memberId
            );

            const name = member?.name || "Unknown member";

            const initials = name
              .split(" ")
              .slice(0, 2)
              .map((part) => part[0])
              .join("");

            return (
              <li
                className="gym-recent-payment"
                key={payment.id}
              >
                <div className="gym-payment-person">
                  <div
                    className="gym-payment-avatar"
                    aria-hidden="true"
                  >
                    {initials}
                  </div>

                  <div>
                    <strong>{name}</strong>
                    <span>{formatDate(payment.date)}</span>
                  </div>
                </div>

                <span className="gym-payment-method">
                  {payment.method}
                </span>

                <strong className="gym-payment-amount">
                  +{formatMoney(payment.amount)}
                </strong>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ==================== QUICK ACTIONS ==================== */

function QuickActions() {
  const actions = [
    {
      title: "Add member",
      icon: Users,
      href: "/members?new=1",
    },
    {
      title: "Payments",
      icon: Wallet,
      href: "/payments",
    },
    {
      title: "Expenses",
      icon: Banknote,
      href: "/expenses",
    },
    {
      title: "Renewals",
      icon: RefreshCw,
      href: "/renewals",
    },
  ];

  return (
    <section className="gym-dash-panel">
      <div className="gym-dash-panel-header">
        <div>
          <h2>Quick actions</h2>
          <p>Manage your daily operations</p>
        </div>
      </div>

      <div className="gym-quick-grid">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.href}
              href={action.href}
              className="gym-quick-action"
            >
              <div>
                <Icon size={21} strokeWidth={1.8} />
              </div>

              <strong>{action.title}</strong>
              <ArrowUpRight size={14} />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/* ==================== UPCOMING RENEWALS ==================== */

function UpcomingRenewals({ renewals }) {
  return (
    <section className="gym-dash-panel">
      <div className="gym-dash-panel-header">
        <div>
          <h2>Upcoming renewals</h2>
          <p>Memberships expiring within 7 days</p>
        </div>

        <Link
          href="/renewals"
          className="gym-dash-text-link"
        >
          View all
          <ArrowRight size={14} />
        </Link>
      </div>

      {renewals.length === 0 ? (
        <div className="gym-dash-empty">
          <CheckCircle2 size={28} />
          <p>No upcoming renewals.</p>
        </div>
      ) : (
        <div className="gym-renewal-list">
          {renewals.slice(0, 5).map((member) => (
            <div
              className="gym-renewal-item"
              key={member.id}
            >
              <div>
                <strong>{member.name}</strong>

                <span>
                  {formatDate(member.membership.endDate)}
                </span>
              </div>

              <span className="status-badge status-expiring">
                {member.daysRemaining}{" "}
                {member.daysRemaining === 1
                  ? "day"
                  : "days"} left
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ==================== MAIN DASHBOARD ==================== */

export default function Dashboard() {
  const data = useGymData();
  const [today, setToday] = useState("");

  useEffect(() => {
    const updateDate = () => setToday(getToday());

    updateDate();

    const timer = window.setInterval(
      updateDate,
      60000
    );

    return () => window.clearInterval(timer);
  }, []);

  if (!data || !today) {
    return (
      <main
        className="gym-dashboard"
        aria-busy="true"
      >
        <p role="status">Loading your dashboard...</p>

        <div className="gym-metrics-grid">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              className="skeleton gym-dashboard-skeleton"
              key={index}
            />
          ))}
        </div>
      </main>
    );
  }

  const metrics = getDashboardMetrics(data, today);

  const metricCards = [
    {
      title: "Monthly collection",
      value: formatMoney(metrics.monthlyCollection),
      description: "Collected this month",
      icon: Wallet,
      tone: "blue",
      href: "/payments",
    },
    {
      title: "Active members",
      value: metrics.activeMembers,
      description: `${metrics.totalMembers} registered members`,
      icon: Users,
      tone: "green",
      href: "/members",
    },
    {
      title: "Pending fees",
      value: formatMoney(metrics.pendingFees),
      description: "Total outstanding balance",
      icon: CreditCard,
      tone: "orange",
      href: "/payments",
    },
    {
      title: "Upcoming renewals",
      value: metrics.renewals.length,
      description: "Within the next 7 days",
      icon: RefreshCw,
      tone: "purple",
      href: "/renewals",
    },
  ];

  return (
    <main className="gym-dashboard page-container">
      {/* Welcome Section */}

      <section className="gym-dashboard-welcome">
        <div>
          <div className="gym-dashboard-eyebrow">
            <span />
            BUSINESS OVERVIEW
          </div>

          <h1>Welcome back, Admin.</h1>

          <p>
            Here's what's happening with your gym today.
          </p>
        </div>

        <Link
          href="/members?new=1"
          className="btn btn-primary gym-dashboard-add"
        >
          <Plus size={19} />
          Add Member
        </Link>
      </section>

      {/* Smart Briefing */}

      <section className="gym-dashboard-briefing">
        <div className="gym-briefing-content">
          <span className="gym-briefing-label">
            <Sparkles size={16} />
            SMART BUSINESS BRIEFING
          </span>

          <h2>Your business, under control.</h2>

          <p>
            You have{" "}
            <strong>
              {formatMoney(metrics.pendingFees)}
            </strong>{" "}
            in outstanding fees and{" "}
            <strong>
              {metrics.renewals.length} memberships
            </strong>{" "}
            due for renewal within the next seven days.
          </p>

          <Link href="/renewals">
            Review renewals
            <ArrowRight size={16} />
          </Link>
        </div>

        <div
          className="gym-briefing-art"
          aria-hidden="true"
        >
          <div className="gym-briefing-orbit orbit-one" />
          <div className="gym-briefing-orbit orbit-two" />

          <div className="gym-briefing-art-icon">
            <Dumbbell size={48} strokeWidth={1.6} />
          </div>
        </div>
      </section>

      {/* Key Metrics */}

      <section
        className="gym-metrics-grid"
        aria-label="Key business metrics"
      >
        {metricCards.map((metric) => (
          <MetricCard
            key={metric.title}
            {...metric}
          />
        ))}
      </section>

      {/* Revenue & Membership Distribution */}

      <div className="gym-dashboard-analytics">
        <RevenueAnalytics data={data} today={today} />

        <MembershipOverview metrics={metrics} />
      </div>

      {/* Financial Summary */}

      <section
        className="gym-finance-summary"
        aria-label="Monthly financial summary"
      >
        <MetricCard
          title="Monthly expenses"
          value={formatMoney(metrics.monthlyExpenses)}
          description="Recorded operating expenses"
          icon={Banknote}
          tone="red"
          href="/expenses"
        />

        <MetricCard
          title="Net cash surplus"
          value={formatMoney(metrics.netCashSurplus)}
          description="Collections minus expenses"
          icon={TrendingUp}
          tone={
            metrics.netCashSurplus >= 0
              ? "green"
              : "red"
          }
          href="/reports"
        />

        <MetricCard
          title="Expired memberships"
          value={metrics.expiredMembers}
          description="Members requiring renewal"
          icon={UserX}
          tone="purple"
          href="/renewals"
        />
      </section>

      {/* Business Operations */}

      <div className="gym-dashboard-grid">
        <ActionCenter metrics={metrics} />

        <UpcomingRenewals renewals={metrics.renewals} />

        <RecentPayments data={data} today={today} />

        <QuickActions />
      </div>

      <footer className="gym-dashboard-footer">
        <span>
          GYM OS — Intelligent Gym Management
        </span>

        <span>Demo Workspace</span>
      </footer>
    </main>
  );
}
