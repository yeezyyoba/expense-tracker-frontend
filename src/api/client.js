import axios from "axios";

export const AUTH_TOKEN_KEY = "spendwise_token";
export const AUTH_USER_KEY = "spendwise_user";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:3000",
  headers: {
    "Content-Type": "application/json"
  }
});

const toApiError = (error) => {
  const responseData = error.response?.data;
  const message =
    responseData?.message ||
    responseData?.error ||
    (Array.isArray(responseData?.errors) && responseData.errors[0]?.message) ||
    error.message ||
    "Something went wrong. Please try again.";

  return {
    message,
    status: error.response?.status,
    details: responseData?.errors || null
  };
};

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      if (!window.location.pathname.startsWith("/auth")) {
        window.location.assign("/auth");
      }
    }

    return Promise.reject(toApiError(error));
  }
);

export default client;
