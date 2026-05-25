import client from "./client";

const BASE = "/api/recurring-expenses";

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

  return output;
};

export const getRecurringExpenses = async (params = {}) => {
  const { data } = await client.get(BASE, { params: toBackendParams(params) });
  return data;
};

export const getDueRecurringExpenses = async () => {
  const { data } = await client.get(`${BASE}/due`);
  return data;
};

export const getRecurringExpenseById = async (id) => {
  const { data } = await client.get(`${BASE}/${id}`);
  return data;
};

export const createRecurringExpense = async (payload) => {
  const { data } = await client.post(BASE, payload);
  return data;
};

export const updateRecurringExpense = async (id, payload) => {
  const { data } = await client.put(`${BASE}/${id}`, payload);
  return data;
};

export const deleteRecurringExpense = async (id) => {
  const { data } = await client.delete(`${BASE}/${id}`);
  return data;
};

export const recordRecurringExpense = async (id) => {
  const { data } = await client.post(`${BASE}/${id}/record`);
  return data;
};
