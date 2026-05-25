import { useEffect, useMemo, useState } from "react";
import { getExpenseSummary } from "../api/expensesApi";
import { getIncomeSummary } from "../api/incomeApi";
import { getDueRecurringExpenses } from "../api/recurringExpensesApi";
import CategoryBreakdown from "../components/CategoryBreakdown";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import SummaryCard from "../components/SummaryCard";
import { useAuth } from "../context/AuthContext";
import { formatCurrency, formatDate } from "../utils/format";
import { normalizeSummary } from "../utils/summary";

const Dashboard = () => {
  const { user } = useAuth();
  const [expenseSummary, setExpenseSummary] = useState(null);
  const [incomeSummary, setIncomeSummary] = useState(null);
  const [dueRecurring, setDueRecurring] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [expenseData, incomeData, dueData] = await Promise.all([
          getExpenseSummary(),
          getIncomeSummary(),
          getDueRecurringExpenses()
        ]);

        if (!isMounted) return;
        setExpenseSummary(expenseData);
        setIncomeSummary(incomeData);
        setDueRecurring(Array.isArray(dueData) ? dueData : []);
      } catch (fetchError) {
        if (!isMounted) return;
        setError(fetchError.message || "Could not load dashboard right now.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const normalizedExpenses = useMemo(
    () => normalizeSummary(expenseSummary, { countKey: "total_expenses" }),
    [expenseSummary]
  );

  const normalizedIncome = useMemo(
    () =>
      normalizeSummary(incomeSummary, {
        countKey: "total_income_entries"
      }),
    [incomeSummary]
  );

  const netBalance = normalizedIncome.totalAmount - normalizedExpenses.totalAmount;

  if (loading) {
    return <LoadingSpinner label="Loading your finance snapshot..." />;
  }

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h2>Hello, {user?.name || "there"}.</h2>
          <p className="muted">Here is your financial overview for today.</p>
        </div>
      </header>

      <ErrorMessage message={error} />

      <div className="summary-grid">
        <SummaryCard
          title="Total Expenses"
          value={normalizedExpenses.count}
          helper={formatCurrency(normalizedExpenses.totalAmount)}
          tone="expense"
        />
        <SummaryCard
          title="Average Expense"
          value={formatCurrency(normalizedExpenses.averageAmount)}
          tone="expense"
        />
        <SummaryCard
          title="Total Income"
          value={normalizedIncome.count}
          helper={formatCurrency(normalizedIncome.totalAmount)}
          tone="income"
        />
        <SummaryCard
          title="Average Income"
          value={formatCurrency(normalizedIncome.averageAmount)}
          tone="income"
        />
        <SummaryCard
          title="Net Balance"
          value={formatCurrency(netBalance)}
          tone={netBalance >= 0 ? "income" : "expense"}
          helper={netBalance >= 0 ? "You are in the positive." : "You are spending more than earning."}
        />
      </div>

      <div className="dashboard-grid">
        <CategoryBreakdown
          title="Expense Categories"
          items={normalizedExpenses.byCategory}
          tone="expense"
        />
        <CategoryBreakdown
          title="Income Categories"
          items={normalizedIncome.byCategory}
          tone="income"
        />
      </div>

      <section className="panel">
        <h3>Upcoming / Due Recurring Expenses</h3>
        {dueRecurring.length === 0 ? (
          <EmptyState
            title="No due recurring expenses"
            message="Everything looks up to date. Nice work."
          />
        ) : (
          <ul className="list">
            {dueRecurring.map((item) => (
              <li key={item.id} className="list-item highlight-warning">
                <div>
                  <p className="list-title">{item.title}</p>
                  <p className="muted">
                    {item.category} • {item.frequency}
                  </p>
                </div>
                <div className="list-meta">
                  <strong>{formatCurrency(item.amount)}</strong>
                  <span className="due-chip">Due {formatDate(item.nextDueDate || item.next_due_date)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
};

export default Dashboard;
