const SortSelect = ({ sortBy, sortOrder, onChange, options }) => {
  return (
    <div className="sort-row">
      <label>
        Sort by
        <select value={sortBy} onChange={(event) => onChange({ sortBy: event.target.value })}>
          {options.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Order
        <select
          value={sortOrder}
          onChange={(event) => onChange({ sortOrder: event.target.value })}
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </label>
    </div>
  );
};

export default SortSelect;
