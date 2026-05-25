import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  createExpense,
  deleteExpense,
  getExpenseById,
  getExpenses,
  updateExpense
} from "../api/expensesApi";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import FilterPanel from "../components/FilterPanel";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import SearchBar from "../components/SearchBar";
import TransactionForm from "../components/TransactionForm";
import { cleanFilterValues, parseSearchParams } from "../utils/filters";
import { formatCurrency, formatDate } from "../utils/format";

const defaultFilters = {
  query: "",
  category: "",
  startDate: "",
  endDate: "",
  minAmount: "",
  maxAmount: "",
  sortBy: "date",
  sortOrder: "desc"
};

const sortFields = [
  { value: "date", label: "Date" },
  { value: "amount", label: "Amount" },
  { value: "title", label: "Title" },
  { value: "category", label: "Category" }
];

const mapPayload = (values) => ({
  title: values.title,
  category: values.category,
  amount: values.amount,
  expense_date: values.date,
  notes: values.description
});

const mapExpense = (item) => ({
  id: item.id,
  title: item.title || "",
  description: item.description || item.notes || "",
  category: item.category || "",
  amount: Number(item.amount || 0),
  date: item.date || item.expense_date || ""
});

const ExpensesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filters = useMemo(
    () => parseSearchParams(searchParams, defaultFilters),
    [searchParams]
  );

  const categories = useMemo(
    () => Array.from(new Set(items.map((item) => item.category))).filter(Boolean),
    [items]
  );

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      setError("");

      if (filters.minAmount && filters.maxAmount) {
        if (Number(filters.minAmount) > Number(filters.maxAmount)) {
          setError("Min amount cannot be greater than max amount.");
          setItems([]);
          return;
        }
      }

      const data = await getExpenses(cleanFilterValues(filters));
      setItems(Array.isArray(data) ? data.map(mapExpense) : []);
    } catch (fetchError) {
      setError(fetchError.message || "Could not fetch expenses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [searchParams.toString()]);

  const updateFilter = (key, value) => {
    const next = {
      ...filters,
      [key]: value
    };
    setSearchParams(cleanFilterValues(next));
  };

  const applyFilters = () => {
    setSearchParams(cleanFilterValues(filters));
  };

  const resetFilters = () => {
    setSearchParams(cleanFilterValues(defaultFilters));
  };

  const handleOpenCreate = () => {
    setEditItem(null);
    setModalOpen(true);
  };

  const handleCreateOrUpdate = async (values) => {
    try {
      if (editItem) {
        await updateExpense(editItem.id, mapPayload(values));
        setSuccessMessage("Expense updated successfully.");
      } else {
        await createExpense(mapPayload(values));
        setSuccessMessage("Expense created successfully.");
      }

      setModalOpen(false);
      setEditItem(null);
      fetchExpenses();
    } catch (actionError) {
      setError(actionError.message || "Unable to save expense.");
    }
  };

  const handleView = async (id) => {
    try {
      const data = await getExpenseById(id);
      setDetailItem(mapExpense(data));
      setDetailOpen(true);
    } catch (actionError) {
      setError(actionError.message || "Could not load expense details.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteExpense(deleteTarget.id);
      setSuccessMessage("Expense deleted.");
      setDeleteTarget(null);
      fetchExpenses();
    } catch (actionError) {
      setError(actionError.message || "Could not delete expense.");
    }
  };

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h2>Expenses</h2>
          <p className="muted">Track spending with clean filters and quick edits.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
          Add Expense
        </button>
      </header>

      <SearchBar
        value={filters.query}
        onChange={(value) => updateFilter("query", value)}
        onSubmit={applyFilters}
        placeholder="Search by title, notes, or category"
      />

      <FilterPanel
        filters={filters}
        onChange={(field, value) => updateFilter(field, value)}
        onApply={applyFilters}
        onReset={resetFilters}
        categories={categories}
        includeSort
        sortFields={sortFields}
      />

      {successMessage ? <div className="alert alert-success">{successMessage}</div> : null}
      <ErrorMessage message={error} />

      {loading ? (
        <LoadingSpinner label="Loading expenses..." />
      ) : items.length === 0 ? (
        <EmptyState
          title="No expenses found"
          message="Try adjusting filters or add your first expense."
          action={
            <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
              Create expense
            </button>
          }
        />
      ) : (
        <div className="panel">
          <ul className="list">
            {items.map((expense) => (
              <li key={expense.id} className="list-item">
                <div>
                  <p className="list-title">{expense.title}</p>
                  <p className="muted">
                    <span className="chip expense-chip">{expense.category}</span> • {formatDate(expense.date)}
                  </p>
                </div>
                <div className="list-meta">
                  <strong>{formatCurrency(expense.amount)}</strong>
                  <div className="item-actions">
                    <button type="button" className="btn btn-tertiary" onClick={() => handleView(expense.id)}>
                      View
                    </button>
                    <button
                      type="button"
                      className="btn btn-tertiary"
                      onClick={() => {
                        setEditItem(expense);
                        setModalOpen(true);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-soft"
                      onClick={() => setDeleteTarget(expense)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editItem ? "Update Expense" : "Create Expense"}
        onClose={() => {
          setModalOpen(false);
          setEditItem(null);
        }}
      >
        <TransactionForm
          mode={editItem ? "edit" : "create"}
          initialValues={editItem || undefined}
          onSubmit={handleCreateOrUpdate}
          kind="expense"
        />
      </Modal>

      <Modal open={detailOpen} title="Expense Details" onClose={() => setDetailOpen(false)}>
        {detailItem ? (
          <div className="details-grid">
            <p>
              <strong>Title:</strong> {detailItem.title}
            </p>
            <p>
              <strong>Category:</strong> {detailItem.category}
            </p>
            <p>
              <strong>Amount:</strong> {formatCurrency(detailItem.amount)}
            </p>
            <p>
              <strong>Date:</strong> {formatDate(detailItem.date)}
            </p>
            <p>
              <strong>Description:</strong> {detailItem.description || "--"}
            </p>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete expense?"
        message={`This will permanently delete "${deleteTarget?.title || "this expense"}".`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </section>
  );
};

export default ExpensesPage;
