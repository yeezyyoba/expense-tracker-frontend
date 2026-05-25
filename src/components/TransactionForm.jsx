import { useMemo, useState } from "react";
import { toInputDate } from "../utils/format";

const emptyValues = {
  title: "",
  description: "",
  category: "",
  amount: "",
  date: ""
};

const TransactionForm = ({
  mode = "create",
  initialValues = emptyValues,
  onSubmit,
  submitLabel,
  kind = "expense"
}) => {
  const [values, setValues] = useState({
    title: initialValues.title || "",
    description: initialValues.description || "",
    category: initialValues.category || "",
    amount: initialValues.amount || "",
    date: initialValues.date ? toInputDate(initialValues.date) : ""
  });
  const [errors, setErrors] = useState({});

  const label = useMemo(() => (kind === "income" ? "income" : "expense"), [kind]);

  const setField = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!values.title.trim()) nextErrors.title = "Title is required.";
    if (!values.category.trim()) nextErrors.category = "Category is required.";
    if (!values.date) nextErrors.date = "Date is required.";

    const amount = Number(values.amount);
    if (!values.amount || Number.isNaN(amount) || amount <= 0) {
      nextErrors.amount = "Amount must be greater than 0.";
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
      date: values.date
    });
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <label>
        Title
        <input
          value={values.title}
          onChange={(event) => setField("title", event.target.value)}
          placeholder={`e.g. ${label === "income" ? "Salary" : "Groceries"}`}
        />
        {errors.title ? <small className="field-error">{errors.title}</small> : null}
      </label>

      <label>
        Description
        <textarea
          rows={3}
          value={values.description}
          onChange={(event) => setField("description", event.target.value)}
          placeholder="Optional notes"
        />
      </label>

      <label>
        Category
        <input
          value={values.category}
          onChange={(event) => setField("category", event.target.value)}
          placeholder={label === "income" ? "Job, Freelance..." : "Food, Travel..."}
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
          placeholder="0.00"
        />
        {errors.amount ? <small className="field-error">{errors.amount}</small> : null}
      </label>

      <label>
        Date
        <input type="date" value={values.date} onChange={(event) => setField("date", event.target.value)} />
        {errors.date ? <small className="field-error">{errors.date}</small> : null}
      </label>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {submitLabel || (mode === "edit" ? `Update ${label}` : `Create ${label}`)}
        </button>
      </div>
    </form>
  );
};

export default TransactionForm;
