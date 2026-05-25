import { useState } from "react";
import { toInputDate } from "../utils/format";

const RecurringExpenseForm = ({
  mode = "create",
  initialValues = {},
  onSubmit,
  submitLabel
}) => {
  const [values, setValues] = useState({
    title: initialValues.title || "",
    description: initialValues.description || "",
    category: initialValues.category || "",
    amount: initialValues.amount || "",
    frequency: initialValues.frequency || "monthly",
    nextDueDate: initialValues.nextDueDate ? toInputDate(initialValues.nextDueDate) : "",
    isActive: initialValues.isActive ?? true
  });
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!values.title.trim()) nextErrors.title = "Title is required.";
    if (!values.category.trim()) nextErrors.category = "Category is required.";
    if (!values.nextDueDate) nextErrors.nextDueDate = "Next due date is required.";

    const amount = Number(values.amount);
    if (!values.amount || Number.isNaN(amount) || amount <= 0) {
      nextErrors.amount = "Amount must be greater than 0.";
    }

    if (!["daily", "weekly", "monthly", "yearly"].includes(values.frequency)) {
      nextErrors.frequency = "Frequency must be daily, weekly, monthly, or yearly.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      category: values.category.trim(),
      amount: Number(values.amount),
      frequency: values.frequency,
      nextDueDate: values.nextDueDate,
      isActive: Boolean(values.isActive)
    });
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <label>
        Title
        <input value={values.title} onChange={(event) => setField("title", event.target.value)} />
        {errors.title ? <small className="field-error">{errors.title}</small> : null}
      </label>

      <label>
        Description
        <textarea
          rows={3}
          value={values.description}
          onChange={(event) => setField("description", event.target.value)}
        />
      </label>

      <label>
        Category
        <input
          value={values.category}
          onChange={(event) => setField("category", event.target.value)}
        />
        {errors.category ? <small className="field-error">{errors.category}</small> : null}
      </label>

      <label>
        Amount
        <input
          type="number"
          min="0"
          step="0.01"
          value={values.amount}
          onChange={(event) => setField("amount", event.target.value)}
        />
        {errors.amount ? <small className="field-error">{errors.amount}</small> : null}
      </label>

      <label>
        Frequency
        <select
          value={values.frequency}
          onChange={(event) => setField("frequency", event.target.value)}
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </select>
        {errors.frequency ? <small className="field-error">{errors.frequency}</small> : null}
      </label>

      <label>
        Next due date
        <input
          type="date"
          value={values.nextDueDate}
          onChange={(event) => setField("nextDueDate", event.target.value)}
        />
        {errors.nextDueDate ? <small className="field-error">{errors.nextDueDate}</small> : null}
      </label>

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={values.isActive}
          onChange={(event) => setField("isActive", event.target.checked)}
        />
        Active
      </label>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {submitLabel || (mode === "edit" ? "Update recurring expense" : "Create recurring expense")}
        </button>
      </div>
    </form>
  );
};

export default RecurringExpenseForm;
