import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  createRecurringExpense,
  deleteRecurringExpense,
  getDueRecurringExpenses,
  getRecurringExpenseById,
  getRecurringExpenses,
  recordRecurringExpense,
  updateRecurringExpense
} from "../api/recurringExpensesApi";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import FilterPanel from "../components/FilterPanel";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import RecurringExpenseForm from "../components/RecurringExpenseForm";
import SearchBar from "../components/SearchBar";
import { cleanFilterValues, parseSearchParams } from "../utils/filters";
import { formatCurrency, formatDate } from "../utils/format";

const defaultFilters = {
  query: "",
  category: "",
  frequency: "",
  minAmount: "",
  maxAmount: "",
  startDate: "",
  endDate: ""
};

const mapRecurring = (item) => ({
  id: item.id,
  title: item.title || "",
  description: item.description || item.notes || "",
  category: item.category || "",
  amount: Number(item.amount || 0),
  frequency: item.frequency || "monthly",
  nextDueDate: item.nextDueDate || item.next_due_date || "",
  isActive: item.isActive ?? item.is_active ?? true
});

const mapPayload = (values) => ({
  title: values.title,
  description: values.description,
  category: values.category,
  amount: values.amount,
  frequency: values.frequency,
  nextDueDate: values.nextDueDate,
  next_due_date: values.nextDueDate,
  isActive: Boolean(values.isActive),
  is_active: Boolean(values.isActive)
});

const RecurringExpensesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [dueItems, setDueItems] = useState([]);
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

  const fetchRecurringData = async () => {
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

      const [listData, dueData] = await Promise.all([
        getRecurringExpenses(cleanFilterValues(filters)),
        getDueRecurringExpenses()
      ]);

      setItems(Array.isArray(listData) ? listData.map(mapRecurring) : []);
      setDueItems(Array.isArray(dueData) ? dueData.map(mapRecurring) : []);
    } catch (fetchError) {
      setError(fetchError.message || "Could not fetch recurring expenses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecurringData();
  }, [searchParams.toString()]);

  const updateFilter = (key, value) => {
    const next = {
      ...filters,
      [key]: value
    };
    setSearchParams(cleanFilterValues(next));
  };

  const applyFilters = () => setSearchParams(cleanFilterValues(filters));
  const resetFilters = () => setSearchParams(cleanFilterValues(defaultFilters));

  const handleCreateOrUpdate = async (values) => {
    try {
      if (editItem) {
        await updateRecurringExpense(editItem.id, mapPayload(values));
        setSuccessMessage("Recurring expense updated.");
      } else {
        await createRecurringExpense(mapPayload(values));
        setSuccessMessage("Recurring expense created.");
      }

      setModalOpen(false);
      setEditItem(null);
      fetchRecurringData();
    } catch (actionError) {
      setError(actionError.message || "Could not save recurring expense.");
    }
  };

  const handleView = async (id) => {
    try {
      const data = await getRecurringExpenseById(id);
      setDetailItem(mapRecurring(data));
      setDetailOpen(true);
    } catch (actionError) {
      setError(actionError.message || "Could not load recurring expense details.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecurringExpense(deleteTarget.id);
      setDeleteTarget(null);
      setSuccessMessage("Recurring expense deleted.");
      fetchRecurringData();
    } catch (actionError) {
      setError(actionError.message || "Could not delete recurring expense.");
    }
  };

  const handleRecord = async (id) => {
    try {
      await recordRecurringExpense(id);
      setSuccessMessage("Recurring expense recorded and due date advanced.");
      fetchRecurringData();
    } catch (actionError) {
      setError(actionError.message || "Could not record recurring expense.");
    }
  };

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h2>Recurring Expenses</h2>
          <p className="muted">Manage subscriptions and recurring bills with one-click recording.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditItem(null);
            setModalOpen(true);
          }}
        >
          Add Recurring Expense
        </button>
      </header>

      <SearchBar
        value={filters.query}
        onChange={(value) => updateFilter("query", value)}
        onSubmit={applyFilters}
        placeholder="Search recurring expenses"
      />

      <FilterPanel
        filters={filters}
        onChange={(field, value) => updateFilter(field, value)}
        onApply={applyFilters}
        onReset={resetFilters}
        categories={categories}
        includeFrequency
      />

      {successMessage ? <div className="alert alert-success">{successMessage}</div> : null}
      <ErrorMessage message={error} />

      {loading ? (
        <LoadingSpinner label="Loading recurring expenses..." />
      ) : items.length === 0 ? (
        <EmptyState
          title="No recurring expenses found"
          message="Add recurring bills to stay ahead of upcoming payments."
          action={
            <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
              Create recurring expense
            </button>
          }
        />
      ) : (
        <div className="panel">
          <ul className="list">
            {items.map((item) => {
              const isDue = dueItems.some((due) => due.id === item.id);
              return (
                <li key={item.id} className={`list-item ${isDue ? "highlight-warning" : ""}`}>
                  <div>
                    <p className="list-title">{item.title}</p>
                    <p className="muted">
                      <span className="chip expense-chip">{item.category}</span> •{" "}
                      <span className="chip frequency-chip">{item.frequency}</span> • Next due{" "}
                      {formatDate(item.nextDueDate)}
                    </p>
                  </div>
                  <div className="list-meta">
                    <strong>{formatCurrency(item.amount)}</strong>
                    <div className="item-actions">
                      <button type="button" className="btn btn-tertiary" onClick={() => handleView(item.id)}>
                        View
                      </button>
                      <button
                        type="button"
                        className="btn btn-tertiary"
                        onClick={() => {
                          setEditItem(item);
                          setModalOpen(true);
                        }}
                      >
                        Edit
                      </button>
                      <button type="button" className="btn btn-primary-soft" onClick={() => handleRecord(item.id)}>
                        Record
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-soft"
                        onClick={() => setDeleteTarget(item)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <section className="panel">
        <h3>Due right now</h3>
        {dueItems.length === 0 ? (
          <p className="muted">No recurring expenses are currently due.</p>
        ) : (
          <ul className="list compact">
            {dueItems.map((due) => (
              <li key={due.id} className="list-item highlight-warning">
                <div>
                  <p className="list-title">{due.title}</p>
                  <p className="muted">Due {formatDate(due.nextDueDate)}</p>
                </div>
                <strong>{formatCurrency(due.amount)}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal
        open={modalOpen}
        title={editItem ? "Update Recurring Expense" : "Create Recurring Expense"}
        onClose={() => {
          setModalOpen(false);
          setEditItem(null);
        }}
      >
        <RecurringExpenseForm
          mode={editItem ? "edit" : "create"}
          initialValues={editItem || undefined}
          onSubmit={handleCreateOrUpdate}
        />
      </Modal>

      <Modal open={detailOpen} title="Recurring Expense Details" onClose={() => setDetailOpen(false)}>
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
              <strong>Frequency:</strong> {detailItem.frequency}
            </p>
            <p>
              <strong>Next due date:</strong> {formatDate(detailItem.nextDueDate)}
            </p>
            <p>
              <strong>Status:</strong> {detailItem.isActive ? "Active" : "Inactive"}
            </p>
            <p>
              <strong>Description:</strong> {detailItem.description || "--"}
            </p>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete recurring expense?"
        message={`This will permanently delete "${deleteTarget?.title || "this recurring expense"}".`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </section>
  );
};

export default RecurringExpensesPage;
