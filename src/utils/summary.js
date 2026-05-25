export const toNumber = (value) => Number(value || 0);

export const normalizeSummary = (summary, opts = {}) => {
  const totalKey = opts.totalKey || "total_amount";
  const avgKey = opts.averageKey || "average_amount";
  const countKey = opts.countKey || "total_expenses";

  return {
    count: toNumber(summary?.[countKey]),
    totalAmount: toNumber(summary?.[totalKey]),
    averageAmount: toNumber(summary?.[avgKey]),
    byCategory: summary?.by_category || summary?.byCategory || []
  };
};
