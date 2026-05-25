const SearchBar = ({ value, onChange, placeholder = "Search...", onSubmit }) => {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit?.();
  };

  return (
    <form className="searchbar" onSubmit={handleSubmit}>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
      <button type="submit" className="btn btn-secondary">
        Search
      </button>
    </form>
  );
};

export default SearchBar;
