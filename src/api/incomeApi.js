import client from "./client";

const BASE = "/api/income";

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

export const getIncome = async (params = {}) => {
  const { data } = await client.get(BASE, { params: toBackendParams(params) });
  return data;
};

export const getIncomeById = async (id) => {
  const { data } = await client.get(`${BASE}/${id}`);
  return data;
};

export const createIncome = async (payload) => {
  const { data } = await client.post(BASE, payload);
  return data;
};

export const updateIncome = async (id, payload) => {
  const { data } = await client.put(`${BASE}/${id}`, payload);
  return data;
};

export const deleteIncome = async (id) => {
  const { data } = await client.delete(`${BASE}/${id}`);
  return data;
};

export const getIncomeSummary = async () => {
  const { data } = await client.get(`${BASE}/summary`);
  return data;
};
