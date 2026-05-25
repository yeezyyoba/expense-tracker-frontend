import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  createIncome,
  deleteIncome,
  getIncome,
  getIncomeById,
  updateIncome
} from "../api/incomeApi";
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
  maxAmount: ""
};

const mapIncome = (item) => ({
  id: item.id,
  title: item.title || item.source || "",
  description: item.description || item.notes || "",
  category: item.category || "",
  amount: Number(item.amount || 0),
  date: item.date || item.income_date || ""
});

const mapPayload = (values) => ({
  source: values.title,
  category: values.category,
  amount: values.amount,
  income_date: values.date,
  notes: values.description
});

const IncomePage = () => {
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

  const fetchIncome = async () => {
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

      const data = await getIncome(cleanFilterValues(filters));
      setItems(Array.isArray(data) ? data.map(mapIncome) : []);
    } catch (fetchError) {
      setError(fetchError.message || "Could not fetch income data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncome();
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
        await updateIncome(editItem.id, mapPayload(values));
        setSuccessMessage("Income entry updated.");
      } else {
        await createIncome(mapPayload(values));
        setSuccessMessage("Income entry created.");
      }

      setModalOpen(false);
      setEditItem(null);
      fetchIncome();
    } catch (actionError) {
      setError(actionError.message || "Could not save income entry.");
    }
  };

  const handleView = async (id) => {
    try {
      const data = await getIncomeById(id);
      setDetailItem(mapIncome(data));
      setDetailOpen(true);
    } catch (actionError) {
      setError(actionError.message || "Could not load income details.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteIncome(deleteTarget.id);
      setDeleteTarget(null);
      setSuccessMessage("Income entry deleted.");
      fetchIncome();
    } catch (actionError) {
      setError(actionError.message || "Could not delete income entry.");
    }
  };

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h2>Income</h2>
          <p className="muted">Keep track of salary, freelance, and side income.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditItem(null);
            setModalOpen(true);
          }}
        >
          Add Income
        </button>
      </header>

      <SearchBar
        value={filters.query}
        onChange={(value) => updateFilter("query", value)}
        onSubmit={applyFilters}
        placeholder="Search income by source, category, or note"
      />

      <FilterPanel
        filters={filters}
        onChange={(field, value) => updateFilter(field, value)}
        onApply={applyFilters}
        onReset={resetFilters}
        categories={categories}
      />

      {successMessage ? <div className="alert alert-success">{successMessage}</div> : null}
      <ErrorMessage message={error} />

      {loading ? (
        <LoadingSpinner label="Loading income..." />
      ) : items.length === 0 ? (
        <EmptyState
          title="No income entries found"
          message="Add your first income source to start balancing expenses."
          action={
            <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
              Create income
            </button>
          }
        />
      ) : (
        <div className="panel">
          <ul className="list">
            {items.map((income) => (
              <li key={income.id} className="list-item">
                <div>
                  <p className="list-title">{income.title}</p>
                  <p className="muted">
                    <span className="chip income-chip">{income.category}</span> • {formatDate(income.date)}
                  </p>
                </div>
                <div className="list-meta">
                  <strong>{formatCurrency(income.amount)}</strong>
                  <div className="item-actions">
                    <button type="button" className="btn btn-tertiary" onClick={() => handleView(income.id)}>
                      View
                    </button>
                    <button
                      type="button"
                      className="btn btn-tertiary"
                      onClick={() => {
                        setEditItem(income);
                        setModalOpen(true);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-soft"
                      onClick={() => setDeleteTarget(income)}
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
        title={editItem ? "Update Income Entry" : "Create Income Entry"}
        onClose={() => {
          setModalOpen(false);
          setEditItem(null);
        }}
      >
        <TransactionForm
          mode={editItem ? "edit" : "create"}
          initialValues={editItem || undefined}
          onSubmit={handleCreateOrUpdate}
          kind="income"
        />
      </Modal>

      <Modal open={detailOpen} title="Income Details" onClose={() => setDetailOpen(false)}>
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
        title="Delete income entry?"
        message={`This will permanently delete "${deleteTarget?.title || "this entry"}".`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </section>
  );
};

export default IncomePage;
