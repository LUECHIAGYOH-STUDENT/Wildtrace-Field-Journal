import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

export function getMessage(error) {
  return (
    error.response?.data?.message ??
    "Could not reach the server. Check that both project services are running."
  );
}

export default api;
