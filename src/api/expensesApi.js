import client from "./client";

const BASE = "/api/expenses";

const sortFieldMap = {
  date: "expense_date",
  amount: "amount",
  title: "title",
  category: "category"
};

const toBackendParams = (params = {}) => {
  const output = { ...params };

  if (output.query) {
    output.q = output.query;
    delete output.query;
  }

  if (output.startDate) {
    output.from = output.startDate;
    delete output.startDate;
  }

  if (output.endDate) {
    output.to = output.endDate;
    delete output.endDate;
  }

  if (output.sortBy) {
    output.sortBy = sortFieldMap[output.sortBy] || output.sortBy;
  }

  if (output.sortOrder) {
    output.order = output.sortOrder;
    delete output.sortOrder;
  }

  return output;
};

export const getExpenses = async (params = {}) => {
  const { data } = await client.get(BASE, { params: toBackendParams(params) });
  return data;
};

export const getExpenseById = async (id) => {
  const { data } = await client.get(`${BASE}/${id}`);
  return data;
};

export const createExpense = async (payload) => {
  const { data } = await client.post(BASE, payload);
  return data;
};

export const updateExpense = async (id, payload) => {
  const { data } = await client.put(`${BASE}/${id}`, payload);
  return data;
};

export const deleteExpense = async (id) => {
  const { data } = await client.delete(`${BASE}/${id}`);
  return data;
};

export const getExpenseSummary = async () => {
  const { data } = await client.get(`${BASE}/summary`);
  return data;
};
