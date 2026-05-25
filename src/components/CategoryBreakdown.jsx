import { formatCurrency } from "../utils/format";

const CategoryBreakdown = ({ title, items = [], tone = "expense" }) => {
  const total = items.reduce((acc, item) => acc + Number(item.total_amount || item.totalAmount || 0), 0);

  return (
    <section className="panel">
      <h3>{title}</h3>
      {items.length === 0 ? (
        <p className="muted">No category data yet.</p>
      ) : (
        <div className="bars">
          {items.map((item) => {
            const amount = Number(item.total_amount || item.totalAmount || 0);
            const percentage = total > 0 ? Math.round((amount / total) * 100) : 0;

            return (
              <div key={item.category} className="bar-row">
                <div className="bar-header">
                  <span>{item.category}</span>
                  <span>
                    {formatCurrency(amount)} ({percentage}%)
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${tone}`}
                    style={{ width: `${Math.max(6, percentage)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default CategoryBreakdown;
