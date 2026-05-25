export const cleanFilterValues = (filters) => {
  const output = {};

  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    output[key] = value;
  });

  return output;
};

export const parseSearchParams = (searchParams, defaults) => {
  const values = { ...defaults };
  Object.keys(defaults).forEach((key) => {
    const value = searchParams.get(key);
    if (value !== null) {
      values[key] = value;
    }
  });
  return values;
};
