const FilterPanel = ({
  filters,
  onChange,
  onApply,
  onReset,
  categories = [],
  includeSort = false,
  sortFields = [],
  includeFrequency = false
}) => {
  const handleInput = (field) => (event) => onChange(field, event.target.value);

  const hasCustomCategories = categories.length > 0;

  return (
    <form
      className="panel filters-grid"
      onSubmit={(event) => {
        event.preventDefault();
        onApply();
      }}
    >
      <label>
        Category
        <select value={filters.category} onChange={handleInput("category")}>
          <option value="">All categories</option>
          {hasCustomCategories
            ? categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))
            : null}
        </select>
      </label>

      <label>
        Start date
        <input type="date" value={filters.startDate} onChange={handleInput("startDate")} />
      </label>

      <label>
        End date
        <input type="date" value={filters.endDate} onChange={handleInput("endDate")} />
      </label>

      <label>
        Min amount
        <input
          type="number"
          min="0"
          step="0.01"
          value={filters.minAmount}
          onChange={handleInput("minAmount")}
        />
      </label>

      <label>
        Max amount
        <input
          type="number"
          min="0"
          step="0.01"
          value={filters.maxAmount}
          onChange={handleInput("maxAmount")}
        />
      </label>

      {includeFrequency ? (
        <label>
          Frequency
          <select value={filters.frequency} onChange={handleInput("frequency")}>
            <option value="">All frequencies</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </label>
      ) : null}

      {includeSort ? (
        <>
          <label>
            Sort by
            <select value={filters.sortBy} onChange={handleInput("sortBy")}>
              {sortFields.map((field) => (
                <option key={field.value} value={field.value}>
                  {field.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Sort order
            <select value={filters.sortOrder} onChange={handleInput("sortOrder")}>
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </label>
        </>
      ) : null}

      <div className="filter-actions">
        <button type="submit" className="btn btn-primary">
          Apply
        </button>
        <button type="button" className="btn btn-secondary" onClick={onReset}>
          Reset
        </button>
      </div>
    </form>
  );
};

export default FilterPanel;
